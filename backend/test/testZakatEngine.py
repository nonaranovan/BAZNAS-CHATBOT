from app.tools.zakatEngine import (
    calculate_zakat_penghasilan,
    calculate_zakat_fitrah,
    calculate_zakat_maal_emas,
    calculate_zakat_maal_tabungan,
    calculate_zakat_maal_perdagangan,
)


def test_penghasilan_bruto_wajib():
    r = calculate_zakat_penghasilan(gajiBulanan=12_000_000)
    assert r["isWajibZakat"] is True
    assert r["totalZakat"] == 300000
    assert r["nisabAmount"] == 10979167


def test_penghasilan_di_bawah_nisab():
    r = calculate_zakat_penghasilan(gajiBulanan=5_000_000)
    assert r["isWajibZakat"] is False
    assert r["totalZakat"] == 0


def test_penghasilan_neto():
    r = calculate_zakat_penghasilan(gajiBulanan=12_000_000, pendapatanLain=1_000_000, hutangJatuhTempo=2_000_000, metode="neto")
    assert r["baseAmount"] == 11_000_000
    assert r["totalZakat"] == 275000


def test_fitrah_premium_4_jiwa():
    r = calculate_zakat_fitrah(jumlahJiwa=4, kualitas="premium")
    assert r["totalZakat"] == 180000
    assert r["isWajibZakat"] is True


def test_emas_below_nisab():
    r = calculate_zakat_maal_emas(beratGram=80, sudahHaul=True)
    assert r["isWajibZakat"] is False
    assert r["totalZakat"] == 0


def test_emas_wajib():
    r = calculate_zakat_maal_emas(beratGram=100, sudahHaul=True, hargaEmasPerGram=1_550_000)
    assert r["isWajibZakat"] is True
    assert r["totalZakat"] == round(100 * 1_550_000 * 0.025)


def test_emas_belum_haul():
    r = calculate_zakat_maal_emas(beratGram=100, sudahHaul=False)
    assert r["isWajibZakat"] is False


def test_tabungan_wajib():
    r = calculate_zakat_maal_tabungan(saldoTabungan=160_000_000, hutangJatuhTempo=0, sudahHaul=True, hargaEmasPerGram=1_550_000)
    assert r["isWajibZakat"] is True
    assert r["totalZakat"] == round(160_000_000 * 0.025)


def test_perdagangan_bersih():
    r = calculate_zakat_maal_perdagangan(modalDanStok=180_000_000, piutangTertagih=25_000_000, labaBersih=30_000_000, hutangUsaha=15_000_000, sudahHaul=True, hargaEmasPerGram=1_550_000)
    assert r["baseAmount"] == 220_000_000
    assert r["totalZakat"] == round(220_000_000 * 0.025)
