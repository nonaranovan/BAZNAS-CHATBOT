# BAZNAS AI Assistant (`baznas-chatbot`)

Aplikasi asisten digital BAZNAS Kota Makassar berdasarkan `../prd.md`.
Frontend Next.js + shadcn/ui, backend FastAPI + Ollama (lokal) + ChromaDB + SQLite/PostgreSQL.

## Status implementasi
- **Frontend**: landing, chat (SSE), kalkulator, basis pengetahuan, monitoring log anonim, modal pembayaran — sudah di-wire ke backend lewat rewrite `/api/*`.
- **Backend**:
  - Mesin zakat deterministik (`backend/app/tools/zakatEngine.py`) + `POST /api/calculate`.
  - Basis pengetahuan + RAG hibrida ChromaDB/keyword (`backend/app/services/ragService.py`) + `GET /api/knowledge`.
  - Ingest ke Chroma lokal: `backend/scripts/ingest.py`.
  - Log anonim tersanitasi PII di SQLite (`backend/app/services/logStore.py`) + `GET/DELETE /api/logs`, `POST /api/logs/feedback`.
  - `POST /api/chat` (SSE): **placeholder jujur** — LLM/Ollama belum diaktifkan (Ollama belum terpasang di mesin dev). RAG & tool zakat sudah siap disambungkan pada Fase 4.

## Jalankan (dev)

### Persiapan sekali saja
```powershell
# Backend: venv + dependensi + env + ingest ke Chroma
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
Copy-Item .env.example .env
$env:PYTHONPATH='.'
.\.venv\Scripts\python -m scripts.ingest
cd ..

# Frontend
npm.cmd install
```

### Satu perintah untuk keduanya (direkomendasikan)
```powershell
npm.cmd run dev
```
Perintah ini menjalankan **backend FastAPI di `:8000`** dan **frontend Next.js di `:3000`** sekaligus lewat `scripts/dev.mjs` (Ctrl+C mematikan keduanya).

Buka http://localhost:3000. Next.js mem-proxy `/api/*` ke `http://127.0.0.1:8000` (override lewat `BACKEND_URL`).

### Alternatif terpisah (jika perlu)
```powershell
npm.cmd run dev:api   # terminal 1: FastAPI :8000
npm.cmd run dev:web   # terminal 2: Next.js :3000
```

## Test
```powershell
cd backend
$env:PYTHONPATH='.'
.\.venv\Scripts\python -m pytest -q
```
