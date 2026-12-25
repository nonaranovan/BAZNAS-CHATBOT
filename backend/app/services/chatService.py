"""Orkestrasi chat (RAG + tool-calling zakat + guardrail + SSE).

Sesuai keputusan 1b, implementasi LLM/Ollama ditunda sampai Ollama terpasang.
Komponen yang sudah siap dipakai nanti:
- ``app.services.ragService.retrieve_relevant_chunks`` (sitasi dokumen)
- ``app.tools.zakatTools.TOOL_DEFS`` / ``execute_tool`` (hitung zakat & eskalasi)
- ``app.services.logStore.add_anonymous_log`` (log anonim tersanitasi)
"""
