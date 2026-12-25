"""ChromaDB vector store lokal untuk basis pengetahuan BAZNAS AI Assistant.

Menggunakan embedding deterministik berbasis token-hash (offline, tanpa unduhan
model, tanpa biaya API) agar sesuai prinsip kedaulatan data PRD. Saat Ollama
embedding tersedia di kemudian hari, fungsi ``embed_text`` dapat diganti tanpa
mengubah caller.
"""

from __future__ import annotations

import hashlib
import math
import re
from typing import Any

from app.core.config import settings

_EMBED_DIM = 256
_TOKEN_RE = re.compile(r"[^\w]+", flags=re.UNICODE)


def _tokens(text: str) -> list[str]:
    return [t for t in _TOKEN_RE.split((text or "").lower()) if len(t) >= 2]


def embed_text(text: str, dim: int = _EMBED_DIM) -> list[float]:
    """Buat vektor ternormalisasi dari teks secara deterministik & offline."""
    vec = [0.0] * dim
    tokens = _tokens(text)
    features = list(tokens)
    # Bigram menangkap frasa seperti "beasiswa mahasiswa" atau "syarat mustahik"
    features.extend(f"{a}_{b}" for a, b in zip(tokens, tokens[1:]))
    for feat in features:
        digest = hashlib.md5(feat.encode("utf-8")).digest()
        idx = int.from_bytes(digest[:2], "big") % dim
        sign = 1.0 if digest[2] % 2 == 0 else -1.0
        weight = 2.0 if "_" in feat else 1.0
        vec[idx] += sign * weight
    norm = math.sqrt(sum(v * v for v in vec))
    if norm == 0:
        return vec
    return [v / norm for v in vec]


def get_collection():
    import chromadb

    client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
    return client.get_or_create_collection(
        name=settings.chroma_collection,
        metadata={"hnsw:space": "cosine"},
    )


def upsert_chunks(chunks: list[dict[str, Any]]) -> int:
    """Simpan chunk (dengan metadata sitasi) ke Chroma. Idempoten per chunk id."""
    if not chunks:
        return 0
    collection = get_collection()
    ids: list[str] = []
    documents: list[str] = []
    metadatas: list[dict[str, Any]] = []
    embeddings: list[list[float]] = []
    for chunk in chunks:
        content = chunk["content"]
        ids.append(chunk["id"])
        documents.append(content)
        metadatas.append(
            {
                "docId": chunk["docId"],
                "docTitle": chunk["docTitle"],
                "docCode": chunk["docCode"],
                "category": chunk["category"],
                "section": chunk["section"],
                "page": int(chunk["page"]),
                "keywords": ", ".join(chunk.get("keywords", [])),
            }
        )
        # Sertakan judul & seksi agar pencarian judul/beasiswa lebih tajam
        embeddings.append(
            embed_text(f"{chunk['docTitle']} {chunk['section']} {content} {chunk.get('keywords', [])}")
        )
    collection.upsert(
        ids=ids,
        documents=documents,
        metadatas=metadatas,
        embeddings=embeddings,
    )
    return len(chunks)


def query_chunks(query: str, top_k: int = 3) -> list[dict[str, Any]]:
    """Kembalikan chunk paling relevan beserta skor cosine similarity."""
    collection = get_collection()
    if collection.count() == 0:
        return []
    results = collection.query(
        query_embeddings=[embed_text(query)],
        n_results=min(top_k, collection.count()),
        include=["documents", "metadatas", "distances"],
    )
    ids = (results.get("ids") or [[]])[0]
    docs = (results.get("documents") or [[]])[0]
    metas = (results.get("metadatas") or [[]])[0]
    dists = (results.get("distances") or [[]])[0]
    out: list[dict[str, Any]] = []
    for chunk_id, content, meta, dist in zip(ids, docs, metas, dists):
        meta = meta or {}
        excerpt = (content[:260].strip() + "...") if len(content or "") > 260 else (content or "")
        out.append(
            {
                "docId": meta.get("docId", ""),
                "docTitle": meta.get("docTitle", ""),
                "docCode": meta.get("docCode", ""),
                "category": meta.get("category", ""),
                "section": meta.get("section", ""),
                "page": int(meta.get("page", 0)),
                "excerpt": excerpt,
                "score": round(max(0.0, 1.0 - float(dist)), 4),
                "chunkId": chunk_id,
            }
        )
    return out


def count_chunks() -> int:
    return get_collection().count()


def reset_collection() -> None:
    import chromadb

    client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
    try:
        client.delete_collection(settings.chroma_collection)
    except Exception:
        pass
