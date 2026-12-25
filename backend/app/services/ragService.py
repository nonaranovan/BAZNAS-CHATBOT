"""Retrieval untuk RAG: ChromaDB lokal bila terisi, fallback keyword scorer."""

from __future__ import annotations

import re
from typing import Any

from app.core import vectorDb
from app.services.knowledgeBase import get_all_documents

STOPWORDS = set(
    """
    yang dan di ke dari untuk apa saja bagaimana cara saya aku mau ingin ada ini itu
    bisa tidak dengan pada atau juga sudah belum apakah kalau jika ya kah dong min kak pak bu
    tolong tanya info baznas makassar kota
    """.split()
)
_MIN_VECTOR_SCORE = 0.08


def _tokenize(text: str) -> list[str]:
    return [t for t in re.split(r"[^\w]+", (text or "").lower(), flags=re.UNICODE) if len(t) >= 2]


def _retrieve_by_keyword(query: str, top_k: int = 6) -> list[dict[str, Any]]:
    raw = _tokenize(query)
    meaningful = [t for t in raw if t not in STOPWORDS]
    ql = (query or "").lower()
    if not meaningful and not raw:
        return []
    scored: list[dict[str, Any]] = []
    for doc in get_all_documents():
        for chunk in doc.get("chunks", []):
            score = 0.0
            content_lower = (chunk.get("content") or "").lower()
            section_lower = (chunk.get("section") or "").lower()
            keywords = chunk.get("keywords", [])
            for kw in keywords:
                if kw in ql:
                    score += 6 if " " in kw else 3.5
            for tok in meaningful:
                if any(tok in kw for kw in keywords):
                    score += 2.2
                if tok in section_lower:
                    score += 2.0
                if tok in content_lower:
                    score += 1.0
            if score >= 1.5:
                content = chunk.get("content") or ""
                excerpt = (content[:260].strip() + "...") if len(content) > 260 else content
                scored.append(
                    {
                        "docId": doc["id"],
                        "docTitle": doc["title"],
                        "docCode": doc["code"],
                        "category": doc["category"],
                        "section": chunk["section"],
                        "page": chunk["page"],
                        "excerpt": excerpt,
                        "score": round(score, 2),
                    }
                )
    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:top_k]


def retrieve_relevant_chunks(query: str, top_k: int = 3) -> list[dict[str, Any]]:
    """Ambil top-k sitasi relevan dengan skor hibrida (Chroma + keyword)."""
    keyword_hits = _retrieve_by_keyword(query)
    vector_hits: list[dict[str, Any]] = []
    try:
        if vectorDb.count_chunks() > 0:
            vector_hits = [
                h for h in vectorDb.query_chunks(query, top_k=6)
                if h["score"] >= _MIN_VECTOR_SCORE
            ]
    except Exception:
        # Chroma belum siap / gagal dibaca -> tetap layani dengan retrieval keyword
        pass

    if not vector_hits:
        return keyword_hits[:top_k]
    if not keyword_hits:
        return [
            {k: v for k, v in h.items() if k != "chunkId"}
            for h in vector_hits[:top_k]
        ]

    merged: dict[tuple[str, str], dict[str, Any]] = {}
    key_of = lambda h: (h.get("docId", ""), h.get("section", ""))
    for h in vector_hits:
        base = {k: v for k, v in h.items() if k != "chunkId"}
        base["score"] = round(float(h["score"]) * 2.0, 4)
        merged[key_of(h)] = base
    for h in keyword_hits:
        key = key_of(h)
        bonus = round(float(h["score"]) / 12.0, 4)
        if key in merged:
            merged[key]["score"] = round(merged[key]["score"] + bonus, 4)
        else:
            entry = dict(h)
            entry["score"] = bonus
            merged[key] = entry

    return sorted(merged.values(), key=lambda x: x["score"], reverse=True)[:top_k]
