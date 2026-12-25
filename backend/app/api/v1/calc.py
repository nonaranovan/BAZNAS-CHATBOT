from __future__ import annotations
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Any, Literal, Optional
from app.tools.zakatEngine import calculate_zakat_by_type, DEFAULT_GOLD_PRICE_PER_GRAM

router = APIRouter()

ZakatType = Literal["penghasilan", "fitrah", "maal_emas", "maal_tabungan", "maal_perdagangan"]

class CalcRequest(BaseModel):
    type: ZakatType
    gajiBulanan: Optional[float] = None
    pendapatanLain: Optional[float] = None
    hutangJatuhTempo: Optional[float] = None
    metode: Optional[Literal["bruto", "neto"]] = None
    jumlahJiwa: Optional[float] = None
    kualitas: Optional[Literal["standar", "premium", "utama"]] = None
    tarifCustomPerJiwa: Optional[float] = None
    beratGram: Optional[float] = None
    saldoTabungan: Optional[float] = None
    modalDanStok: Optional[float] = None
    piutangTertagih: Optional[float] = None
    labaBersih: Optional[float] = None
    hutangUsaha: Optional[float] = None
    sudahHaul: Optional[bool] = None
    hargaEmasPerGram: Optional[float] = None


@router.post("/calculate")
def calculate(req: CalcRequest):
    try:
        result = calculate_zakat_by_type(req.type, req.model_dump(exclude_none=True))
        return {"result": result}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        raise HTTPException(status_code=400, detail="Gagal menghitung zakat. Periksa angka yang dimasukkan.")
