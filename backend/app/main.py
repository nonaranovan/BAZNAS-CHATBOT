from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.runtimeDb import init_db
from app.api.v1.calc import router as calc_router
from app.api.v1.chat import router as chat_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        init_db()
    except Exception as exc:
        # Guest tetap dapat memakai kalkulator/chat bila DB belum siap;
        # fitur akun dan outbox menunggu DB operasional.
        print(f"[runtimeDb] inisialisasi gagal: {exc}")
    yield


def create_app() -> FastAPI:
    app = FastAPI(title=settings.app_name, lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health")
    def health():
        return {"status": "ok", "service": settings.app_name}

    api = settings.api_prefix.rstrip("/")
    app.include_router(calc_router, prefix=api, tags=["calc"])
    app.include_router(chat_router, prefix=api, tags=["chat"])
    return app


app = create_app()
