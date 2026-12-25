from __future__ import annotations

from fastapi import APIRouter
from app.models.chat import FeedbackRequest
from app.services import logStore

router = APIRouter()


@router.get("/logs")
def get_logs():
    return logStore.get_logs_snapshot()


@router.post("/logs/feedback")
def post_feedback(req: FeedbackRequest):
    logStore.set_log_feedback(req.logId, req.feedback)
    return logStore.get_logs_snapshot()


@router.delete("/logs")
def clear_logs():
    logStore.clear_all_logs()
    return logStore.get_logs_snapshot()
