from __future__ import annotations

from pathlib import Path

import pytest

from app.core import runtimeDb
from app.core.config import settings


@pytest.fixture
def temp_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    db_file = tmp_path / "runtime.db"
    monkeypatch.setattr(settings, "database_url", f"sqlite:///{db_file}")
    runtimeDb.init_db()
    return db_file


def test_init_db_idempoten_dan_membuat_tabel_operasional(temp_db: Path) -> None:
    runtimeDb.init_db()
    with runtimeDb.connect() as conn:
        tables = {
            row[0]
            for row in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")
        }
    expected = {
        "users",
        "consents",
        "sessions",
        "conversations",
        "messages",
        "log_outbox",
        "registration_outbox",
        "oauth_states",
    }
    assert expected <= tables


def test_log_outbox_tidak_menyimpan_identitas_akun(temp_db: Path) -> None:
    with runtimeDb.connect() as conn:
        cols = {
            row["name"]
            for row in conn.execute("PRAGMA table_info(log_outbox)")
        }
    forbidden = {
        "user_id",
        "google_sub",
        "session_hash",
        "registration_ref",
        "email",
        "name",
    }
    assert not (cols & forbidden)


def test_penghapusan_user_menghapus_data_terkait_dan_outbox_delete_tetap_ada(
    temp_db: Path,
) -> None:
    now = runtimeDb.utc_now_iso()
    with runtimeDb.connect() as conn:
        conn.execute(
            """
            INSERT INTO users
            (id, google_sub, name, email, email_verified, locale, picture_url, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            ("reg-1", "google-sub-1", "Nama", "nama@example.com", 1, "id-ID", None, now, now),
        )
        conn.execute(
            """
            INSERT INTO consents
            (id, user_id, purpose, granted, policy_version, granted_at, revoked_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            ("consent-1", "reg-1", "baznas_user_registry", 1, "privasi-2026-12-25", now, None),
        )
        conn.execute(
            """
            INSERT INTO sessions
            (session_hash, user_id, created_at, last_seen_at, expires_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            ("hash-1", "reg-1", now, now, now),
        )
        conn.execute(
            """
            INSERT INTO conversations (id, user_id, title, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            ("conv-1", "reg-1", "Pertanyaan", now, now),
        )
        conn.execute(
            """
            INSERT INTO messages (id, conversation_id, role, content, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            ("msg-1", "conv-1", "user", "Halo", now),
        )
        conn.execute(
            """
            INSERT INTO registration_outbox
            (event_id, registration_ref, action, payload_json, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            ("evt-1", "reg-1", "delete", "{}", now),
        )

    with runtimeDb.connect() as conn:
        conn.execute("DELETE FROM users WHERE id = ?", ("reg-1",))

    with runtimeDb.connect() as conn:
        for table in ("users", "consents", "sessions", "conversations", "messages"):
            assert conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0] == 0
        # Event delete ke Core harus tetap bertahan sampai terkirim.
        assert conn.execute(
            "SELECT COUNT(*) FROM registration_outbox WHERE action = 'delete'"
        ).fetchone()[0] == 1
