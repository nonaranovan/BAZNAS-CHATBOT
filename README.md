# BAZNAS AI Assistant (`baznas-chatbot`)

Aplikasi asisten digital BAZNAS Kota Makassar berdasarkan `../prdnew.md`.
Frontend Next.js + shadcn/ui, backend FastAPI + Ollama (lokal).

Runtime ini adalah **Public Runtime murni**. Basis pengetahuan, konfigurasi resmi, log, dan data manajerial akan berasal dari Core/CRM (belum terhubung pada tahap ini).

## Status implementasi
- **Frontend**: landing, chat (SSE), dan kalkulator zakat. Riwayat guest **ephemeral** (hanya di memori browser, hilang saat reload/tutup halaman). Fitur pembayaran, Basis Pengetahuan publik, dan Log Anonim sudah **dihapus dari Runtime**.
- **Backend**:
  - Mesin zakat deterministik (`backend/app/tools/zakatEngine.py`) + `POST /api/calculate`.
  - `POST /api/chat` (SSE): **placeholder jujur** - LLM/Ollama belum diaktifkan (Ollama belum terpasang di mesin dev).
  - Fondasi DB operasional (`backend/app/core/runtimeDb.py`): tabel `users`, `consents`, `sessions`, `conversations`, `messages`, `log_outbox`, `registration_outbox`, `oauth_states`. **Masih kosong** dan belum dipakai endpoint/fitur apa pun sampai integrasi Core/CRM dan login Google (M1/M3). `log_outbox` sengaja tidak memiliki kolom identitas akun.
- **Diarsipkan (tidak dimuat aplikasi)**: `../arsip-runtime/2026-12-25-log-kb-pembayaran/` berisi data log anonim, basis pengetahuan (dokumen + indeks Chroma), kode lama yang terkait, dan komponen pembayaran. Lihat `README.md` di folder arsip untuk manifes dan checksum.

## Jalankan (dev)

### Persiapan sekali saja
```powershell
# Backend: venv + dependensi + env
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
Copy-Item .env.example .env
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
.\.venv\Scripts\python -m pytest -q
```

> Catatan: `plan.md` adalah catatan historis sebelum pemisahan Runtime/Core dan masih menyebut fitur yang sudah diarsipkan. Acuan arsitektur terkini adalah `../prdnew.md` dan `README.md` ini.
