from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.services.logStore import seed_sample_logs_if_empty
from app.api.v1.calc import router as calc_router
from app.api.v1.chat import router as chat_router
from app.api.v1.knowledge import router as knowledge_router
from app.api.v1.logs import router as logs_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        seed_sample_logs_if_empty()
    except Exception:
        # DB belum siap / non-SQLite: log tetap bisa diakses kosong
        pass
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
    app.include_router(knowledge_router, prefix=api, tags=["knowledge"])
    app.include_router(logs_router, prefix=api, tags=["logs"])
    return app


app = create_app()
