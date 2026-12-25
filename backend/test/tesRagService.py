from __future__ import annotations
import re
from typing import Any

from app.services.ragService import retrieve_relevant_chunks


def test_rag_program_beasiswa():
    chunks = retrieve_relevant_chunks("Program beasiswa BAZNAS Makassar apa saja?", top_k=3)
    assert chunks
    assert any("Makassar Cerdas" in c["section"] for c in chunks)
    assert chunks[0]["docTitle"]


def test_rag_syarat_mustahik():
    chunks = retrieve_relevant_chunks("Syarat dokumen untuk daftar bantuan mustahik", top_k=3)
    assert chunks
    assert any(c["docId"] == "doc-sop-mustahik" for c in chunks)


def test_rag_pembayaran():
    chunks = retrieve_relevant_chunks("Cara bayar zakat QRIS dan BSZ", top_k=3)
    assert chunks
    assert any(c["docId"] == "doc-pembayaran-kontak" for c in chunks)
