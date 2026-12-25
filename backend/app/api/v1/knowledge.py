from __future__ import annotations
from fastapi import APIRouter
from app.services.knowledgeBase import get_all_documents
from app.tools.zakatEngine import DEFAULT_GOLD_PRICE_PER_GRAM

router = APIRouter()

@router.get("/knowledge")
def get_knowledge():
    return {"documents": get_all_documents(), "goldPricePerGram": DEFAULT_GOLD_PRICE_PER_GRAM}
