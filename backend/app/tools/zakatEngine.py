from __future__ import annotations

from typing import Any, Literal

ZakatType = Literal["penghasilan", "fitrah", "maal_emas", "maal_tabungan", "maal_perdagangan"]

DEFAULT_GOLD_PRICE_PER_GRAM = 1_550_000
NISAB_GOLD_GRAMS = 85
ZAKAT_RATE = 0.025

FITRAH_TARIFF_TIERS = {
    "standar": {"label": "Beras Standar / Medium", "tarifPerJiwa": 40_000, "kgPerJiwa": 2.5},
    "premium": {"label": "Beras Premium (Rekomendasi Kota Makassar)", "tarifPerJiwa": 45_000, "kgPerJiwa": 2.5},
    "utama": {"label": "Beras Utama / Super", "tarifPerJiwa": 55_000, "kgPerJiwa": 2.5},
}

OFFICIAL_DISCLAIMER = "Estimasi berdasarkan ketentuan umum BAZNAS. Konsultasikan dengan amil untuk kepastian."


def format_rupiah(amount: float | int) -> str:
    safe = int(max(0, round(float(amount))))
    s = f"{safe:,}".replace(",", ".")
    return f"Rp {s}"


def clamp_non_negative(n: Any) -> float:
    try:
        val = float(n)
    except (TypeError, ValueError):
        return 0.0
    if val != val or val in (float("inf"), float("-inf")) or val < 0:
        return 0.0
    return val


def _row(label: str, value: str, mono: bool = True, emphasis: bool = False) -> dict[str, Any]:
    row: dict[str, Any] = {"label": label, "value": value}
    if mono:
        row["mono"] = True
    if emphasis:
        row["emphasis"] = True
    return row


def _fmt_num(n: float) -> str:
    # format number with Indonesian decimal comma, trim trailing zeros
    if n == int(n):
        return f"{int(n):,}".replace(",", ".")
    s = f"{n:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    return s.rstrip("0").rstrip(",")


def calculate_zakat_penghasilan(*, gajiBulanan: Any = 0, pendapatanLain: Any = 0, hutangJatuhTempo: Any = 0, hargaEmasPerGram: Any = None, metode: str = "bruto") -> dict[str, Any]:
    gaji = clamp_non_negative(gajiBulanan)
    lain = clamp_non_negative(pendapatanLain)
    hutang = clamp_non_negative(hutangJatuhTempo)
    harga_emas = clamp_non_negative(hargaEmasPerGram) or DEFAULT_GOLD_PRICE_PER_GRAM
    metode_norm = "neto" if metode == "neto" else "bruto"
    total_bruto = gaji + lain
    dasar_hitung = max(0.0, total_bruto - hutang) if metode_norm == "neto" else total_bruto
    nisab_tahunan = NISAB_GOLD_GRAMS * harga_emas
    nisab_bulanan = round(nisab_tahunan / 12)
    is_wajib = dasar_hitung >= nisab_bulanan
    total_zakat = round(dasar_hitung * ZAKAT_RATE) if is_wajib else 0
    breakdown: list[dict[str, Any]] = [_row("Gaji pokok / penghasilan utama", format_rupiah(gaji))]
    if lain > 0:
        breakdown.append(_row("Pendapatan lain (bonus, tunjangan, dll.)", format_rupiah(lain)))
    if metode_norm == "neto" and hutang > 0:
        breakdown.append(_row("Pengurang kebutuhan pokok / hutang jatuh tempo", f"- {format_rupiah(hutang)}"))
    breakdown.append(_row("Penghasilan bersih (neto) per bulan" if metode_norm == "neto" else "Total penghasilan (bruto) per bulan", format_rupiah(dasar_hitung), emphasis=True))
    breakdown.extend([
        _row(f"Nisab bulanan (85 g x {format_rupiah(harga_emas)} / 12)", format_rupiah(nisab_bulanan)),
        _row("Tarif zakat penghasilan", "2,5%"),
    ])
    return {
        "type": "penghasilan",
        "title": "Zakat Penghasilan (Profesi)",
        "isWajibZakat": is_wajib,
        "statusLabel": "Wajib Zakat - Mencapai Nisab" if is_wajib else "Belum Wajib Zakat - Di Bawah Nisab",
        "baseAmount": dasar_hitung,
        "nisabAmount": nisab_bulanan,
        "nisabPeriodLabel": "per bulan",
        "haulRequired": False,
        "haulMet": True,
        "haulNote": "Dikeluarkan setiap menerima penghasilan tanpa menunggu haul 1 tahun.",
        "ratePercent": 2.5,
        "totalZakat": total_zakat,
        "goldPricePerGram": harga_emas,
        "breakdown": breakdown,
        "formulaUsed": "(Gaji + Pendapatan Lain - Kebutuhan/Hutang) x 2,5%" if metode_norm == "neto" else "(Gaji + Pendapatan Lain) x 2,5%",
        "referenceDoc": "Ketentuan & Fatwa Perhitungan Zakat (MUI No. 3/2003 & SK BAZNAS) - hlm. 4",
        "disclaimer": OFFICIAL_DISCLAIMER,
        "recommendation": (
            f"Anda dapat menunaikan zakat sebesar {format_rupiah(total_zakat)} per bulan melalui kanal resmi BAZNAS Kota Makassar."
            if is_wajib else
            f"Penghasilan bulan ini belum mencapai nisab bulanan ({format_rupiah(nisab_bulanan)}). Anda tetap dianjurkan menunaikan infaq atau sedekah sesuai kemampuan."
        ),
    }


def calculate_zakat_fitrah(*, jumlahJiwa: Any = 1, kualitas: str = "premium", tarifCustomPerJiwa: Any = None) -> dict[str, Any]:
    jiwa = max(1, int(clamp_non_negative(jumlahJiwa) or 1))
    tier_key = kualitas if kualitas in FITRAH_TARIFF_TIERS else "premium"
    tier = FITRAH_TARIFF_TIERS[tier_key]
    custom = clamp_non_negative(tarifCustomPerJiwa)
    tarif_per_jiwa = custom if custom > 0 else float(tier["tarifPerJiwa"])
    total_zakat = round(jiwa * tarif_per_jiwa)
    total_kg = round(jiwa * float(tier["kgPerJiwa"]), 2)
    kg_str = str(total_kg).replace(".", ",")
    return {
        "type": "fitrah",
        "title": "Zakat Fitrah",
        "isWajibZakat": True,
        "statusLabel": "Wajib Zakat - Kewajiban Setiap Jiwa",
        "baseAmount": tarif_per_jiwa,
        "nisabAmount": 0,
        "nisabPeriodLabel": "tidak berlaku nisab",
        "haulRequired": False,
        "haulMet": True,
        "haulNote": "Wajib bagi setiap muslim yang memiliki kelebihan makanan pokok pada malam hingga pagi Idul Fitri.",
        "ratePercent": 0,
        "totalZakat": total_zakat,
        "goldPricePerGram": DEFAULT_GOLD_PRICE_PER_GRAM,
        "riceInfo": {"jumlahJiwa": jiwa, "kgPerJiwa": tier["kgPerJiwa"], "totalKg": total_kg, "tarifPerJiwa": tarif_per_jiwa, "kualitas": tier["label"]},
        "breakdown": [
            _row("Jumlah jiwa ditanggung", f"{jiwa} jiwa"),
            _row("Kategori beras acuan", str(tier["label"]), mono=False),
            _row("Setara beras (2,5 kg / jiwa)", f"{kg_str} kg"),
            _row("Tarif uang per jiwa", format_rupiah(tarif_per_jiwa)),
        ],
        "formulaUsed": "Jumlah Jiwa x Tarif Zakat Fitrah per Jiwa",
        "referenceDoc": "Ketentuan & Fatwa Perhitungan Zakat (SK BAZNAS Kota Makassar) - hlm. 2",
        "disclaimer": OFFICIAL_DISCLAIMER,
        "recommendation": f"Tunaikan sebelum salat Idul Fitri sebesar {format_rupiah(total_zakat)} (atau setara {kg_str} kg beras) agar penyaluran tepat waktu kepada mustahik.",
    }


def calculate_zakat_maal_emas(*, beratGram: Any = 0, hargaEmasPerGram: Any = None, sudahHaul: Any = True) -> dict[str, Any]:
    gram = clamp_non_negative(beratGram)
    harga_emas = clamp_non_negative(hargaEmasPerGram) or DEFAULT_GOLD_PRICE_PER_GRAM
    haul_met = bool(sudahHaul) if sudahHaul is not None else True
    nilai_emas = round(gram * harga_emas)
    nisab_nilai = round(NISAB_GOLD_GRAMS * harga_emas)
    mencapai_nisab = gram >= NISAB_GOLD_GRAMS
    is_wajib = mencapai_nisab and haul_met
    total_zakat = round(nilai_emas * ZAKAT_RATE) if is_wajib else 0
    return {
        "type": "maal_emas",
        "title": "Zakat Maal - Emas",
        "isWajibZakat": is_wajib,
        "statusLabel": "Wajib Zakat - Mencapai Nisab & Haul" if is_wajib else ("Belum Wajib Zakat - Di Bawah 85 Gram" if not mencapai_nisab else "Belum Wajib Zakat - Haul Belum Genap 1 Tahun"),
        "baseAmount": nilai_emas,
        "nisabAmount": nisab_nilai,
        "nisabPeriodLabel": "setara 85 gram emas",
        "haulRequired": True,
        "haulMet": haul_met,
        "haulNote": "Kepemilikan telah mencapai 1 tahun Hijriah (12 bulan)." if haul_met else "Kepemilikan emas belum mencapai 1 tahun Hijriah (haul).",
        "ratePercent": 2.5,
        "totalZakat": total_zakat,
        "goldPricePerGram": harga_emas,
        "breakdown": [
            _row("Berat emas dimiliki", f"{_fmt_num(gram)} gram"),
            _row("Harga emas acuan per gram", format_rupiah(harga_emas)),
            _row("Total nilai emas", format_rupiah(nilai_emas), emphasis=True),
            _row("Nisab emas (85 gram)", format_rupiah(nisab_nilai)),
            _row("Status haul (1 tahun Hijriah)", "Terpenuhi" if haul_met else "Belum terpenuhi", mono=False),
            _row("Tarif zakat maal", "2,5%"),
        ],
        "formulaUsed": "(Berat Emas x Harga Emas/gram) x 2,5% jika >= 85 g & haul 1 tahun",
        "referenceDoc": "Ketentuan & Fatwa Perhitungan Zakat - hlm. 6",
        "disclaimer": OFFICIAL_DISCLAIMER,
        "recommendation": (
            f"Zakat emas dapat dibayarkan tunai sebesar {format_rupiah(total_zakat)} (setara {(gram * ZAKAT_RATE):.2f} gram emas)."
            if is_wajib else (
                f"Berat emas ({_fmt_num(gram)} g) masih di bawah nisab 85 gram."
                if not mencapai_nisab else "Catat tanggal mulai kepemilikan mencapai 85 gram dan tunaikan zakat setelah genap 1 tahun Hijriah."
            )
        ),
    }


def calculate_zakat_maal_tabungan(*, saldoTabungan: Any = 0, hutangJatuhTempo: Any = 0, hargaEmasPerGram: Any = None, sudahHaul: Any = True) -> dict[str, Any]:
    saldo = clamp_non_negative(saldoTabungan)
    hutang = clamp_non_negative(hutangJatuhTempo)
    harga_emas = clamp_non_negative(hargaEmasPerGram) or DEFAULT_GOLD_PRICE_PER_GRAM
    haul_met = bool(sudahHaul) if sudahHaul is not None else True
    saldo_bersih = max(0.0, saldo - hutang)
    nisab_nilai = round(NISAB_GOLD_GRAMS * harga_emas)
    mencapai_nisab = saldo_bersih >= nisab_nilai
    is_wajib = mencapai_nisab and haul_met
    total_zakat = round(saldo_bersih * ZAKAT_RATE) if is_wajib else 0
    breakdown: list[dict[str, Any]] = [_row("Total saldo tabungan & deposito", format_rupiah(saldo))]
    if hutang > 0:
        breakdown.append(_row("Hutang jatuh tempo saat haul", f"- {format_rupiah(hutang)}"))
    breakdown.extend([
        _row("Saldo bersih dikenai zakat", format_rupiah(saldo_bersih), emphasis=True),
        _row("Nisab tahunan (85 g emas)", format_rupiah(nisab_nilai)),
        _row("Status haul (1 tahun Hijriah)", "Terpenuhi" if haul_met else "Belum terpenuhi", mono=False),
        _row("Tarif zakat tabungan", "2,5%"),
    ])
    return {
        "type": "maal_tabungan",
        "title": "Zakat Maal - Tabungan & Deposito",
        "isWajibZakat": is_wajib,
        "statusLabel": "Wajib Zakat - Mencapai Nisab & Haul" if is_wajib else ("Belum Wajib Zakat - Di Bawah Nisab" if not mencapai_nisab else "Belum Wajib Zakat - Haul Belum Genap 1 Tahun"),
        "baseAmount": saldo_bersih,
        "nisabAmount": nisab_nilai,
        "nisabPeriodLabel": "setara 85 gram emas",
        "haulRequired": True,
        "haulMet": haul_met,
        "haulNote": "Saldo telah mengendap selama minimal 1 tahun Hijriah." if haul_met else "Saldo belum mengendap selama 1 tahun Hijriah.",
        "ratePercent": 2.5,
        "totalZakat": total_zakat,
        "goldPricePerGram": harga_emas,
        "breakdown": breakdown,
        "formulaUsed": "(Saldo Tabungan - Hutang Jatuh Tempo) x 2,5%",
        "referenceDoc": "Ketentuan & Fatwa Perhitungan Zakat - hlm. 8",
        "disclaimer": OFFICIAL_DISCLAIMER,
        "recommendation": (
            "Catatan: jika terdapat bunga bank konvensional, pisahkan terlebih dahulu dari pokok tabungan sebelum menghitung zakat."
            if is_wajib else (
                f"Saldo bersih belum mencapai nisab {format_rupiah(nisab_nilai)}." if not mencapai_nisab else "Tunggu hingga genap 1 tahun Hijriah sejak saldo mencapai nisab."
            )
        ),
    }


def calculate_zakat_maal_perdagangan(*, modalDanStok: Any = 0, piutangTertagih: Any = 0, labaBersih: Any = 0, hutangUsaha: Any = 0, hargaEmasPerGram: Any = None, sudahHaul: Any = True) -> dict[str, Any]:
    modal = clamp_non_negative(modalDanStok)
    piutang = clamp_non_negative(piutangTertagih)
    laba = clamp_non_negative(labaBersih)
    hutang = clamp_non_negative(hutangUsaha)
    harga_emas = clamp_non_negative(hargaEmasPerGram) or DEFAULT_GOLD_PRICE_PER_GRAM
    haul_met = bool(sudahHaul) if sudahHaul is not None else True
    total_aset_lancar = modal + piutang + laba
    harta_bersih = max(0.0, total_aset_lancar - hutang)
    nisab_nilai = round(NISAB_GOLD_GRAMS * harga_emas)
    mencapai_nisab = harta_bersih >= nisab_nilai
    is_wajib = mencapai_nisab and haul_met
    total_zakat = round(harta_bersih * ZAKAT_RATE) if is_wajib else 0
    breakdown: list[dict[str, Any]] = [_row("Modal berputar & nilai stok barang", format_rupiah(modal))]
    if piutang > 0:
        breakdown.append(_row("Piutang dagang yang dapat ditagih", format_rupiah(piutang)))
    if laba > 0:
        breakdown.append(_row("Keuntungan / kas usaha lancar", format_rupiah(laba)))
    if hutang > 0:
        breakdown.append(_row("Hutang dagang jatuh tempo", f"- {format_rupiah(hutang)}"))
    breakdown.extend([
        _row("Aset bersih wajib zakat", format_rupiah(harta_bersih), emphasis=True),
        _row("Nisab tahunan (85 g emas)", format_rupiah(nisab_nilai)),
        _row("Status haul (1 tahun Hijriah)", "Terpenuhi" if haul_met else "Belum terpenuhi", mono=False),
        _row("Tarif zakat perdagangan", "2,5%"),
    ])
    return {
        "type": "maal_perdagangan",
        "title": "Zakat Maal - Perdagangan",
        "isWajibZakat": is_wajib,
        "statusLabel": "Wajib Zakat - Mencapai Nisab & Haul" if is_wajib else ("Belum Wajib Zakat - Di Bawah Nisab" if not mencapai_nisab else "Belum Wajib Zakat - Haul Belum Genap 1 Tahun"),
        "baseAmount": harta_bersih,
        "nisabAmount": nisab_nilai,
        "nisabPeriodLabel": "setara 85 gram emas",
        "haulRequired": True,
        "haulMet": haul_met,
        "haulNote": "Usaha telah berjalan selama 1 tahun Hijriah." if haul_met else "Usaha belum mencapai haul 1 tahun Hijriah.",
        "ratePercent": 2.5,
        "totalZakat": total_zakat,
        "goldPricePerGram": harga_emas,
        "breakdown": breakdown,
        "formulaUsed": "(Modal Berputar + Stok + Piutang Tertagih + Laba - Hutang Jatuh Tempo) x 2,5%",
        "referenceDoc": "Ketentuan & Fatwa Perhitungan Zakat - hlm. 10",
        "disclaimer": OFFICIAL_DISCLAIMER,
        "recommendation": (
            "Nilai aset lancar tidak termasuk aset tetap seperti gedung kantor, kendaraan operasional, atau rak toko."
            if is_wajib else (
                f"Aset bersih perdagangan belum mencapai nisab {format_rupiah(nisab_nilai)}." if not mencapai_nisab else "Tunaikan zakat perdagangan ketika periode usaha mencapai 1 tahun Hijriah."
            )
        ),
    }


def calculate_zakat_by_type(zakat_type: str, payload: dict[str, Any]) -> dict[str, Any]:
    p = payload or {}
    if zakat_type == "penghasilan":
        return calculate_zakat_penghasilan(gajiBulanan=p.get("gajiBulanan", 0), pendapatanLain=p.get("pendapatanLain", 0), hutangJatuhTempo=p.get("hutangJatuhTempo", 0), hargaEmasPerGram=p.get("hargaEmasPerGram"), metode=p.get("metode", "bruto"))
    if zakat_type == "fitrah":
        return calculate_zakat_fitrah(jumlahJiwa=p.get("jumlahJiwa", 1), kualitas=p.get("kualitas", "premium"), tarifCustomPerJiwa=p.get("tarifCustomPerJiwa"))
    if zakat_type == "maal_emas":
        return calculate_zakat_maal_emas(beratGram=p.get("beratGram", 0), hargaEmasPerGram=p.get("hargaEmasPerGram"), sudahHaul=p.get("sudahHaul", True))
    if zakat_type == "maal_tabungan":
        return calculate_zakat_maal_tabungan(saldoTabungan=p.get("saldoTabungan", 0), hutangJatuhTempo=p.get("hutangJatuhTempo", 0), hargaEmasPerGram=p.get("hargaEmasPerGram"), sudahHaul=p.get("sudahHaul", True))
    if zakat_type == "maal_perdagangan":
        return calculate_zakat_maal_perdagangan(modalDanStok=p.get("modalDanStok", 0), piutangTertagih=p.get("piutangTertagih", 0), labaBersih=p.get("labaBersih", 0), hutangUsaha=p.get("hutangUsaha", 0), hargaEmasPerGram=p.get("hargaEmasPerGram"), sudahHaul=p.get("sudahHaul", True))
    raise ValueError(f"Jenis zakat tidak valid: {zakat_type}")
