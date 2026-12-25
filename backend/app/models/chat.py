from __future__ import annotations
from pydantic import BaseModel, Field
from typing import Any, Literal, Optional, List

class ChatHistoryItem(BaseModel):
    role: Literal["user", "assistant"]
    content: str

class ChatRequest(BaseModel):
    message: str = Field(min_length=1)
    history: List[ChatHistoryItem] = Field(default_factory=list)

class FeedbackRequest(BaseModel):
    logId: str
    feedback: Literal["up", "down"]
