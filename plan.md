# Plan Eksekusi — BAZNAS AI Assistant (`baznas-chatbot`)

> Basis: `prd.md` (BAZNAS AI Assistant) + referensi implementasi `bima-baznas-makassar-ai-assistant/`.
> Target stack PRD: **Next.js (frontend)** + **FastAPI (backend)** + **Ollama (Qwen2.5 lokal)** + **ChromaDB/pgvector** + **PostgreSQL**.
> Keputusan eksekusi (dikonfirmasi user): chat LLM **ditunda** sampai Ollama siap (1b), venv Python **3.13** (2 ok), **SQLite** dev fallback dengan switch Postgres via env (3 ok), **Next.js rewrite `/api/*` → FastAPI** (4 ok).

## Status awal (saat plan disusun)
- Frontend scaffold: Next.js 16 + Tailwind 4 + shadcn (`src/components/ui/*`).
- Komponen referensi ter-port: `LandingView, ChatView, CalculatorView, KnowledgeView, LogsView, PaymentModal, ZakatResultCard, HandoffCard, RichText, BrandMark`.
- Types/util: `src/types/index.ts`, `src/utils/format.ts`.
- Struktur backend kosong: `backend/app/{api,core,models,services,tools}` + `scripts/`, `test/`.
- Kontrak endpoint yang dipakai komponen: `POST /api/chat` (SSE), `POST /api/calculate`, `GET /api/knowledge`, `GET/DELETE /api/logs`, `POST /api/logs/feedback`, `GET /api/download-doc`.

## Keputusan implementasi (kunci)
1. **Nama produk**: `BAZNAS AI Assistant` (bukan BIMA) di UI, prompt, log, dokumen.
2. **Sumber kebenaran hitung zakat**: rumus/nisab deterministik di backend Python (`zakatEngine.py`); LLM hanya ekstraksi intent/parameter + perangkai jawaban.
3. **Integrasi FE-BE**: FastAPI `:8000`, Next.js `:3000`; Next mem-proxy `/api/:path*` → FastAPI via `next.config.ts` rewrites (SSE header `no-cache`, `X-Accel-Buffering: no`).
4. **RAG**: ChromaDB lokal persisten + embedding deterministik offline (`token-hash`), retrieval hibrida Chroma + keyword, sitasi `docId/section/page/excerpt`.
5. **LLM lokal**: Ollama + `qwen2.5:7b` (env-configurable) — **Fase 4 ditunda** sampai Ollama terpasang.
6. **Data/privasi**: tanpa PII; log anonim tersanitasi di SQLite dev (`DATABASE_URL` bisa diarahkan ke Postgres).

## Fase 0 — Fondasi & konfigurasi ✅
**Tujuan:** proyek bisa dijalankan lokal konsisten.
- [x] `backend/requirements.txt` berisi deps FastAPI, uvicorn, pydantic-settings, httpx, chromadb, sqlalchemy, aiosqlite, pytest.
- [x] `backend/.env.example` + `backend/.env` (APP_ENV, CORS_ORIGINS, OLLAMA_*, CHROMA_*, DATABASE_URL, GOLD_PRICE_PER_GRAM, kontak admin); root `.env.example`.
- [x] `README.md` runbook singkat; `backend/.gitignore` (venv, data, env, cache).
- [x] `npm run dev` (Next) dan `uvicorn app.main:app` (FastAPI) jalan & terhubung lewat proxy.
- **Done when:** kedua server start tanpa error import. ✅

## Fase 1 — Backend core (FastAPI skeleton) ✅
**Tujuan:** API sehat, config terpusat, CORS siap untuk Next.
- [x] `backend/app/core/config.py`: settings (pydantic-settings) baca `.env`.
- [x] `backend/app/main.py`: lifespan, CORS, include router v1, `/health`.
- [x] Router: `backend/app/api/v1/{chat,calc,knowledge,logs}.py`.
- [x] `backend/app/models/{chat,zakat}.py`: schema request/response sesuai kontrak FE.
- **Done when:** `GET /health` 200; OpenAPI tampil. ✅

## Fase 2 — Mesin zakat deterministik ✅
**Tujuan:** hitung zakat akurat di Python, teruji.
- [x] `backend/app/tools/zakatEngine.py`: fitrah, penghasilan bruto/neto, maal emas/tabungan/perdagangan, nisab 85g, 2,5%, haul, breakdown, disclaimer, rekomendasi — parity field dengan `src/types/index.ts`.
- [x] `backend/app/tools/zakatTools.py`: tool/function schema untuk LLM + dispatcher `execute_tool` (termasuk `eskalasi_ke_admin`).
- [x] `backend/app/api/v1/calc.py`: `POST /api/calculate` + validasi input.
- [x] `backend/test/testZakatEngine.py`: 9 unit test (nisab, di bawah nisab, haul, neto/bruto, fitrah, maal).
- **Done when:** test lulus; endpoint mengembalikan breakdown+disclaimer sesuai referensi. ✅

## Fase 3 — Knowledge base & RAG ✅
**Tujuan:** jawaban berbasis dokumen resmi + sitasi.
- [x] `backend/app/services/knowledgeBase.py`: 5 dokumen resmi port dari referensi (16 chunk + keyword + halaman).
- [x] `backend/app/core/vectorDb.py`: Chroma persisten + embedding offline deterministik, upsert/query/reset.
- [x] `backend/app/services/ragService.py`: retrieval hibrida (Chroma cosine + keyword scorer) + metadata sitasi.
- [x] `backend/scripts/ingest.py`: ingest 16 chunk ke Chroma (`python -m scripts.ingest`).
- [x] `GET /api/knowledge` untuk `KnowledgeView`; `backend/test/tesRagService.py`.
- **Done when:** query “program beasiswa”, “syarat mustahik”, “QRIS/BSZ”, “pengurang pajak” mengembalikan chunk tepat + sitasi. ✅

## Fase 4 — Orkestrasi chat + Ollama + guardrail ⏸️ (ditunda sesuai 1b)
**Tujuan:** chat SSE end-to-end dengan RAG + function calling zakat.
- [ ] `backend/app/core/ollamaClient.py`: wrapper generate/stream ke Ollama (modul placeholder, config siap).
- [ ] `backend/app/services/chatService.py`: alur persona/guardrail/RAG/tool-calling/SSE (modul placeholder).
- [x] `backend/app/api/v1/chat.py`: endpoint SSE `POST /api/chat` + batas panjang pesan + pesan jujur bahwa LLM belum aktif.
- [ ] Tool calling zakat/handoff + guardrail out-of-scope aktif saat Ollama tersedia (`TOOL_DEFS` & `execute_tool` sudah siap).
- [x] Logging anonim tersanitasi PII: `backend/app/services/logStore.py` + `GET/DELETE /api/logs`, `POST /api/logs/feedback` + `backend/test/testLogStore.py`.
- **Done when (tersisa):** skenario PRD lulus manual setelah Ollama terpasang.

## Fase 5 — Wiring frontend (Next.js) ✅
**Tujuan:** UI ter-port hidup terhubung ke backend.
- [x] `next.config.ts`: rewrite `/api/:path*` → FastAPI (env `BACKEND_URL`), header anti-buffer SSE di BE.
- [x] `src/app/layout.tsx`: metadata “BAZNAS AI Assistant”, font Plus Jakarta Sans/DM Sans/IBM Plex Mono, `lang="id"`.
- [x] `src/app/page.tsx`: shell app (landing, sidebar, riwayat thread lokal, chat/calculator/knowledge/logs, payment modal, SSE parser).
- [x] Route `chat/`, `calculator/`, `admin/` di-redirect ke `/` (satu shell SPA seperti referensi).
- [x] Field SSE/JSON FE ↔ BE cocok (`reply/citations/zakatResult/handoff/outOfScope/topic/logId`, `result`, `documents`, `logs/summary`).
- [x] Perbaikan lint/TS: `src/types/index.ts` UTF-8, efek React di `KnowledgeView/LogsView/PaymentModal`.
- [ ] `GET /api/download-doc`: panduan static/proxy (belum ada; tautan di `LandingView` masih mengarah ke endpoint ini).
- **Done when:** landing → kalkulator (hasil nyata) → knowledge → logs jalan; chat menunggu Fase 4. ✅ (kecuali download-doc)

## Fase 6 — Hardening, QA, dan ops (berjalan)
- [x] Validasi input & error handling ramah (400 kalkulator, 1000 char chat, error SSE informatif).
- [x] Batas panjang pesan chat; retensi 120 log anonim; sanitasi PII email/HP/NIK/rekening.
- [x] Test: 13 pytest lulus (zakat, RAG, sanitasi PII); smoke test FE→BE via proxy 3000→8000.
- [x] `npm run lint` + `npx tsc --noEmit` + `npm run build` lulus.
- [ ] Dockerfile backend + frontend + `docker-compose.yml` (ollama, chroma/persist, postgres opsional).
- [x] README runbook (dev, env, ingest).

## Urutan eksekusi (progres)
1. ✅ Fase 0-1 (skeleton jalan)
2. ✅ Fase 2 (zakat engine + test)
3. ✅ Fase 5 sebagian (wire kalkulator ke `/api/calculate`)
4. ✅ Fase 3 (ingest + RAG hibrida)
5. ⏸️ Fase 4 (chat SSE + Ollama + tool calling) — menunggu Ollama
6. ✅ Fase 5 sisa (chat shell/knowledge/logs/landing)
7. ▶️ Fase 6 (download-doc, Docker, hardening lanjutan)

## Risiko / cek saat eksekusi
- Ollama belum terpasang → sesuai keputusan 1b, **tidak** dibuat mock; `/api/chat` mengembalikan pesan error informatif.
- Kontrak FE camelCase vs BE snake_case → disepakati JSON API camelCase; DB internal snake_case.
- SSE lewat proxy Next bisa buffering → header `no-cache, no-transform` + `X-Accel-Buffering: no` (terverifikasi smoke test).
- `plan.md` awal ditulis via PowerShell here-string sehingga backtick rusak → sudah diperbaiki di versi ini.
