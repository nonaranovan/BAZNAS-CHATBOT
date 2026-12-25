"""Penyimpanan log percakapan anonim (SQLite dev, switchable ke Postgres).

Sanitasi PII dilakukan sebelum insert sesuai prinsip minimalisasi data UU PDP
(UU No. 27/2022): email, nomor HP/WA, NIK 16 digit, dan nomor rekening panjang
tidak pernah disimpan.
"""

from __future__ import annotations

import json
import re
import sqlite3
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Literal

from app.core.config import settings

ModuleType = Literal["RAG", "Kalkulator", "Eskalasi", "Guardrail"]
FeedbackType = Literal["up", "down"] | None

_EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
_PHONE_RE = re.compile(r"(\+62|62|0)8[1-9][0-9\s-]{6,12}")
_NIK_RE = re.compile(r"\b\d{16}\b")
_LONGNUM_RE = re.compile(r"\b\d{10,15}\b")


def sanitize_pii(text: str) -> str:
    cleaned = _EMAIL_RE.sub("[email disamarkan]", text or "")
    cleaned = _PHONE_RE.sub("[nomor telepon disamarkan]", cleaned)
    cleaned = _NIK_RE.sub("[NIK disamarkan]", cleaned)
    cleaned = _LONGNUM_RE.sub("[nomor disamarkan]", cleaned)
    return cleaned.replace("\x00", "")


def _sanitize(text: str) -> str:
    return sanitize_pii(text).strip()[:180]


def _db_path() -> Path:
    url = settings.database_url
    if not url.startswith("sqlite"):
        raise RuntimeError("LogStore saat ini hanya mendukung DATABASE_URL SQLite")
    # sqlite+aiosqlite:///./data/app.db -> ./data/app.db
    raw = url.split("///", 1)[-1]
    path = Path(raw)
    if not path.is_absolute():
        # relatif terhadap folder backend (tempat .env dibaca)
        path = Path(__file__).resolve().parents[2] / path
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(_db_path(), timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def _init_db() -> None:
    with _connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS conversation_logs (
                id TEXT PRIMARY KEY,
                timestamp TEXT NOT NULL,
                topic TEXT NOT NULL,
                module TEXT NOT NULL,
                sanitized_prompt TEXT NOT NULL,
                resolved_autonomously INTEGER NOT NULL,
                feedback TEXT,
                reference_count INTEGER NOT NULL,
                source TEXT NOT NULL
            )
            """
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON conversation_logs(timestamp DESC)"
        )


def seed_sample_logs_if_empty() -> None:
    """Isi contoh log sekali saat DB kosong supaya panel monitoring tidak hampa."""
    _init_db()
    with _connect() as conn:
        if conn.execute("SELECT COUNT(*) FROM conversation_logs").fetchone()[0] > 0:
            return
    now = datetime.now(timezone.utc)
    samples = [
        ("Program BAZNAS", "RAG", "Program beasiswa BAZNAS Makassar untuk mahasiswa apa saja?", True, "up", 2, 140),
        ("Zakat Penghasilan", "Kalkulator", "Gaji pokok 12 juta per bulan, berapa zakat penghasilannya?", True, "up", 1, 95),
        ("Syarat Mustahik", "RAG", "Dokumen apa saja yang dibutuhkan untuk mendaftar bantuan mustahik?", True, "up", 2, 70),
        ("Konsultasi Kompleks", "Eskalasi", "Ingin konsultasi pembagian zakat atas harta warisan keluarga.", False, "up", 1, 48),
        ("Pembayaran & BSZ", "RAG", "Apakah zakat di BAZNAS bisa jadi pengurang pajak penghasilan?", True, None, 2, 22),
    ]
    for topic, module, prompt, resolved, feedback, refs, minutes_ago in samples:
        ts = (now - timedelta(minutes=minutes_ago)).isoformat()
        with _connect() as conn:
            conn.execute(
                """
                INSERT INTO conversation_logs
                (id, timestamp, topic, module, sanitized_prompt, resolved_autonomously, feedback, reference_count, source)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'contoh')
                """,
                (f"sample-{uuid.uuid4().hex[:6]}", ts, topic, module, prompt, int(resolved), feedback, refs),
            )


def add_anonymous_log(
    *, topic: str, module: ModuleType, raw_prompt: str,
    resolved_autonomously: bool, reference_count: int,
) -> dict[str, Any]:
    _init_db()
    entry = {
        "id": f"log-{uuid.uuid4().hex[:8]}",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "topic": topic,
        "module": module,
        "sanitizedPrompt": _sanitize(raw_prompt),
        "resolvedAutonomously": bool(resolved_autonomously),
        "feedback": None,
        "referenceCount": reference_count,
        "source": "live",
    }
    with _connect() as conn:
        conn.execute(
            """
            INSERT INTO conversation_logs
            (id, timestamp, topic, module, sanitized_prompt, resolved_autonomously, feedback, reference_count, source)
            VALUES (:id, :timestamp, :topic, :module, :sanitizedPrompt, :resolved, :feedback, :referenceCount, :source)
            """,
            {**entry, "resolved": int(entry["resolvedAutonomously"])},
        )
        # Batasi retensi 120 entri terbaru
        conn.execute(
            """
            DELETE FROM conversation_logs WHERE id NOT IN (
                SELECT id FROM conversation_logs ORDER BY timestamp DESC LIMIT 120
            )
            """
        )
    return entry


def set_log_feedback(log_id: str, feedback: FeedbackType) -> bool:
    _init_db()
    with _connect() as conn:
        cur = conn.execute(
            "UPDATE conversation_logs SET feedback = ? WHERE id = ?",
            (feedback, log_id),
        )
        return cur.rowcount > 0


def clear_all_logs() -> None:
    _init_db()
    with _connect() as conn:
        conn.execute("DELETE FROM conversation_logs")


def get_logs_snapshot() -> dict[str, Any]:
    _init_db()
    with _connect() as conn:
        rows = conn.execute("SELECT * FROM conversation_logs ORDER BY timestamp DESC LIMIT 120").fetchall()
    logs = [
        {
            "id": r["id"],
            "timestamp": r["timestamp"],
            "topic": r["topic"],
            "module": r["module"],
            "sanitizedPrompt": r["sanitized_prompt"],
            "resolvedAutonomously": bool(r["resolved_autonomously"]),
            "feedback": r["feedback"],
            "referenceCount": r["reference_count"],
            "source": r["source"],
        }
        for r in rows
    ]
    total = len(logs)
    autonomous = sum(1 for l in logs if l["resolvedAutonomously"])
    rated = [l for l in logs if l["feedback"] in ("up", "down")]
    positive = sum(1 for l in rated if l["feedback"] == "up")

    def distribution(key: str) -> list[dict[str, Any]]:
        counts: dict[str, int] = {}
        for l in logs:
            counts[l[key]] = counts.get(l[key], 0) + 1
        return [{key: k, "count": v} for k, v in sorted(counts.items(), key=lambda x: -x[1])]

    return {
        "logs": logs,
        "summary": {
            "totalConversations": total,
            "autonomousRate": round(autonomous / total * 100) if total else 0,
            "positiveSatisfactionRate": round(positive / len(rated) * 100) if rated else 0,
            "feedbackCount": len(rated),
            "topTopic": distribution("topic")[0]["topic"] if distribution("topic") else "Belum ada data",
            "topicDistribution": distribution("topic"),
            "moduleDistribution": distribution("module"),
        },
    }
