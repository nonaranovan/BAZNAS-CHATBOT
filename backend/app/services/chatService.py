"""Orkestrasi chat (RAG + tool-calling zakat + guardrail + SSE).

Sesuai keputusan 1b, implementasi LLM/Ollama ditunda sampai Ollama terpasang.
Basis pengetahuan, RAG, dan log anonim sudah dikeluarkan dari Runtime dan
diarsipkan; pada tahap berikutnya RAG dan log akan disuplai oleh Core/CRM.

Komponen lokal yang masih tersedia:
- ``app.tools.zakatTools.TOOL_DEFS`` / ``execute_tool`` (hitung zakat & eskalasi)
"""
