from __future__ import annotations
import json
from typing import Any

from app.tools.zakatEngine import calculate_zakat_by_type

TOOL_DEFS = [
    {
        "type": "function",
        "function": {
            "name": "hitung_zakat_penghasilan",
            "description": "Menghitung zakat penghasilan/profesi bulanan (backend deterministic).",
            "parameters": {
                "type": "object",
                "properties": {
                    "gajiBulanan": {"type": "number"},
                    "pendapatanLain": {"type": "number"},
                    "hutangJatuhTempo": {"type": "number"},
                    "metode": {"type": "string", "enum": ["bruto", "neto"]},
                },
                "required": ["gajiBulanan"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "hitung_zakat_fitrah",
            "description": "Menghitung zakat fitrah berdasarkan jumlah jiwa dan kualitas beras.",
            "parameters": {
                "type": "object",
                "properties": {"jumlahJiwa": {"type": "number"}, "kualitas": {"type": "string", "enum": ["standar", "premium", "utama"]}},
                "required": ["jumlahJiwa"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "hitung_zakat_maal_emas",
            "description": "Menghitung zakat maal emas (nisab 85 gram, haul).",
            "parameters": {"type": "object", "properties": {"beratGram": {"type": "number"}, "sudahHaul": {"type": "boolean"}}, "required": ["beratGram", "sudahHaul"]},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "hitung_zakat_maal_tabungan",
            "description": "Menghitung zakat maal tabungan/deposito.",
            "parameters": {"type": "object", "properties": {"saldoTabungan": {"type": "number"}, "hutangJatuhTempo": {"type": "number"}, "sudahHaul": {"type": "boolean"}}, "required": ["saldoTabungan", "sudahHaul"]},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "hitung_zakat_maal_perdagangan",
            "description": "Menghitung zakat maal perdagangan/usaha.",
            "parameters": {"type": "object", "properties": {"modalDanStok": {"type": "number"}, "piutangTertagih": {"type": "number"}, "labaBersih": {"type": "number"}, "hutangUsaha": {"type": "number"}, "sudahHaul": {"type": "boolean"}}, "required": ["modalDanStok", "sudahHaul"]},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "eskalasi_ke_admin",
            "description": "Eskalasi ke admin/amil untuk kasus kompleks (warisan/faraidh, perusahaan besar, sengketa, darurat).",
            "parameters": {"type": "object", "properties": {"alasan": {"type": "string"}, "kategori": {"type": "string"}}, "required": ["alasan", "kategori"]},
        },
    },
]


def execute_tool(name: str, args: dict[str, Any]) -> dict[str, Any]:
    if name == "hitung_zakat_penghasilan":
        return {"result": calculate_zakat_by_type("penghasilan", args)}
    if name == "hitung_zakat_fitrah":
        return {"result": calculate_zakat_by_type("fitrah", args)}
    if name == "hitung_zakat_maal_emas":
        return {"result": calculate_zakat_by_type("maal_emas", args)}
    if name == "hitung_zakat_maal_tabungan":
        return {"result": calculate_zakat_by_type("maal_tabungan", args)}
    if name == "hitung_zakat_maal_perdagangan":
        return {"result": calculate_zakat_by_type("maal_perdagangan", args)}
    if name == "eskalasi_ke_admin":
        return {"handoff": {"reason": args.get("alasan", ""), "category": args.get("kategori", "Konsultasi")}}
    return {"error": f"Tool tidak dikenal: {name}"}
