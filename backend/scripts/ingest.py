"""Ingest basis pengetahuan BAZNAS ke ChromaDB lokal.

Jalankan dari folder backend:
    $env:PYTHONPATH='.'
    .\\.venv\\Scripts\\python -m scripts.ingest
"""

from __future__ import annotations

from pathlib import Path

from app.core import vectorDb
from app.core.config import settings
from app.services.knowledgeBase import KNOWLEDGE_DOCUMENTS


def build_chunks() -> list[dict]:
    chunks: list[dict] = []
    for doc in KNOWLEDGE_DOCUMENTS:
        for chunk in doc["chunks"]:
            chunks.append(
                {
                    "id": chunk["id"],
                    "docId": doc["id"],
                    "docTitle": doc["title"],
                    "docCode": doc["code"],
                    "category": doc["category"],
                    "section": chunk["section"],
                    "page": chunk["page"],
                    "content": chunk["content"],
                    "keywords": chunk.get("keywords", []),
                }
            )
    return chunks


def main(reset: bool = False) -> None:
    if reset:
        vectorDb.reset_collection()
    chunks = build_chunks()
    written = vectorDb.upsert_chunks(chunks)
    print(
        f"Ingest selesai: {written} chunk dari {len(KNOWLEDGE_DOCUMENTS)} dokumen "
        f"-> {settings.chroma_persist_dir} (collection: {settings.chroma_collection})"
    )


if __name__ == "__main__":
    import sys

    main(reset="--reset" in sys.argv)
