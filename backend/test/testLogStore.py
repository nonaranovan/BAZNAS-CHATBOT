from app.services.logStore import sanitize_pii


def test_sanitize_pii_menghapus_kontak_dan_nik():
    raw = (
        "Hubungi saya di budi@example.com atau 0812-3456-7890, "
        "NIK 1234567890123456, rekening 123456789012345."
    )
    cleaned = sanitize_pii(raw)
    assert "budi@example.com" not in cleaned
    assert "0812-3456-7890" not in cleaned
    assert "1234567890123456" not in cleaned
    assert "123456789012345" not in cleaned
    assert "[email disamarkan]" in cleaned
    assert "[NIK disamarkan]" in cleaned
