from __future__ import annotations

import json

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.models.chat import ChatRequest

router = APIRouter()

MAX_MESSAGE_LENGTH = 1000


def _sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


@router.post("/chat")
async def chat(req: ChatRequest):
    def gen():
        # Fase 4 (LLM/Ollama) ditunda sesuai keputusan 1b.
        # Basis pengetahuan dan log anonim sudah dikeluarkan dari Runtime
        # (lihat arsip-runtime) dan akan digantikan layanan Core/CRM.
        if len(req.message.strip()) > MAX_MESSAGE_LENGTH:
            yield _sse("error", {"error": "Pertanyaan terlalu panjang (maksimal 1000 karakter)."})
            return
        yield _sse("stage", {"stage": "init", "label": "Menyiapkan layanan..."})
        yield _sse(
            "error",
            {
                "error": (
                    "Layanan chat AI belum dikonfigurasi (Ollama/LLM belum aktif). "
                    "Kalkulator Zakat tetap dapat digunakan."
                )
            },
        )

    return StreamingResponse(
        gen(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
