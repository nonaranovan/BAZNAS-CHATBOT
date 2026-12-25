from __future__ import annotations
from pydantic import BaseModel
from typing import Any, Literal, Optional, List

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

class CalcResponse(BaseModel):
    result: dict[str, Any]
