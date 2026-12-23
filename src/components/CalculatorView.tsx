'use client';

import { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import type { PaymentSheetData, ZakatResult, ZakatType } from '@/types';
import {
  formatRupiah,
  formatThousands,
  parseNumericInput,
} from '@/utils/format';
import { ZakatResultCard } from '@/components/ZakatResultCard';

interface CalculatorViewProps {
  onPay: (data: PaymentSheetData) => void;
  onAskAssistant: (prompt: string) => void;
}

const CALCULATOR_TABS: Array<{ id: ZakatType; label: string }> = [
  { id: 'penghasilan', label: 'Penghasilan' },
  { id: 'fitrah', label: 'Fitrah' },
  { id: 'maal_emas', label: 'Emas' },
  { id: 'maal_tabungan', label: 'Tabungan' },
  { id: 'maal_perdagangan', label: 'Perdagangan' },
];

export function CalculatorView({
  onPay,
  onAskAssistant,
}: CalculatorViewProps) {
  const [activeType, setActiveType] = useState<ZakatType>('penghasilan');
  const [goldPrice, setGoldPrice] = useState(1_550_000);

  // Penghasilan
  const [gajiBulanan, setGajiBulanan] = useState(12_000_000);
  const [pendapatanLain, setPendapatanLain] = useState(0);
  const [hutangBulanan, setHutangBulanan] = useState(0);
  const [metode, setMetode] = useState<'bruto' | 'neto'>('bruto');

  // Fitrah
  const [jumlahJiwa, setJumlahJiwa] = useState(4);
  const [kualitasBeras, setKualitasBeras] = useState<'standar' | 'premium' | 'utama'>('premium');

  // Emas
  const [beratEmas, setBeratEmas] = useState(100);
  const [haulEmas, setHaulEmas] = useState(true);

  // Tabungan
  const [saldoTabungan, setSaldoTabungan] = useState(160_000_000);
  const [hutangTabungan, setHutangTabungan] = useState(0);
  const [haulTabungan, setHaulTabungan] = useState(true);

  // Perdagangan
  const [modalDanStok, setModalDanStok] = useState(180_000_000);
  const [piutangTertagih, setPiutangTertagih] = useState(25_000_000);
  const [labaBersih, setLabaBersih] = useState(30_000_000);
  const [hutangUsaha, setHutangUsaha] = useState(15_000_000);
  const [haulUsaha, setHaulUsaha] = useState(true);

  const [result, setResult] = useState<ZakatResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsCalculating(true);
      try {
        let payload: Record<string, unknown> = {
          type: activeType,
          hargaEmasPerGram: goldPrice,
        };
        if (activeType === 'penghasilan') {
          payload = {
            ...payload,
            gajiBulanan,
            pendapatanLain,
            hutangJatuhTempo: hutangBulanan,
            metode,
          };
        } else if (activeType === 'fitrah') {
          payload = {
            ...payload,
            jumlahJiwa,
            kualitas: kualitasBeras,
          };
        } else if (activeType === 'maal_emas') {
          payload = {
            ...payload,
            beratGram: beratEmas,
            sudahHaul: haulEmas,
          };
        } else if (activeType === 'maal_tabungan') {
          payload = {
            ...payload,
            saldoTabungan,
            hutangJatuhTempo: hutangTabungan,
            sudahHaul: haulTabungan,
          };
        } else if (activeType === 'maal_perdagangan') {
          payload = {
            ...payload,
            modalDanStok,
            piutangTertagih,
            labaBersih,
            hutangUsaha,
            sudahHaul: haulUsaha,
          };
        }

        const res = await fetch('/api/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        setResult(data.result);
      } catch {
        // Ignore abort errors
      } finally {
        setIsCalculating(false);
      }
    }, 120);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    activeType,
    goldPrice,
    gajiBulanan,
    pendapatanLain,
    hutangBulanan,
    metode,
    jumlahJiwa,
    kualitasBeras,
    beratEmas,
    haulEmas,
    saldoTabungan,
    hutangTabungan,
    haulTabungan,
    modalDanStok,
    piutangTertagih,
    labaBersih,
    hutangUsaha,
    haulUsaha,
  ]);

  function buildAssistantPrompt(): string {
    switch (activeType) {
      case 'penghasilan':
        return `Tolong jelaskan dasar ketentuan zakat penghasilan untuk gaji ${formatRupiah(gajiBulanan)}${pendapatanLain > 0 ? ` ditambah pendapatan lain ${formatRupiah(pendapatanLain)}` : ''} dengan metode ${metode}.`;
      case 'fitrah':
        return `Tolong jelaskan ketentuan waktu dan tata cara zakat fitrah untuk ${jumlahJiwa} jiwa kategori beras ${kualitasBeras}.`;
      case 'maal_emas':
        return `Saya memiliki emas ${beratEmas} gram (${haulEmas ? 'sudah' : 'belum'} genap 1 tahun Hijriah). Tolong jelaskan ketentuan zakatnya.`;
      case 'maal_tabungan':
        return `Saldo tabungan saya ${formatRupiah(saldoTabungan)} (${haulTabungan ? 'sudah' : 'belum'} haul 1 tahun). Tolong jelaskan perhitungan zakat dan catatan bunga bank.`;
      case 'maal_perdagangan':
        return `Usaha dagang saya memiliki modal dan stok ${formatRupiah(modalDanStok)}, piutang ${formatRupiah(piutangTertagih)}, laba ${formatRupiah(labaBersih)}, dan hutang jatuh tempo ${formatRupiah(hutangUsaha)} (${haulUsaha ? 'sudah' : 'belum'} haul). Tolong jelaskan ketentuan zakatnya.`;
    }
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-[26px] font-semibold tracking-tight text-[#151D19]">
            Kalkulator Zakat Tervalidasi
          </h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-[#4E5B54]">
            Gunakan rumus baku yang sama dengan mesin Function Calling asisten. Seluruh perhitungan dijalankan secara deterministik di backend sesuai rujukan BAZNAS dan Fatwa MUI.
          </p>
        </div>

        {/* Segmented tabs */}
        <div
          role="tablist"
          aria-label="Jenis zakat"
          className="mt-6 inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-[#DCE2DE] bg-[#EEF1EE] p-1"
        >
          {CALCULATOR_TABS.map((tab) => {
            const active = activeType === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveType(tab.id)}
                className={`rounded-lg px-4 py-2 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#151D19] shadow-xs'
                    : 'text-[#4E5B54] hover:text-[#151D19]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Form Column */}
          <div className="rounded-xl border border-[#DCE2DE] bg-white p-6 lg:col-span-6">
            <h3 className="font-display text-[16px] font-semibold text-[#151D19]">
              Data Perhitungan
            </h3>
            <p className="mt-1 text-[13px] text-[#5C6B63]">
              Masukkan nominal perkiraan. Data tidak dikirim ke log pribadi atau disimpan sebagai PII.
            </p>

            <div className="mt-6 space-y-5">
              {activeType === 'penghasilan' && (
                <>
                  <div>
                    <label className="mb-1.5 block text-[13.5px] font-medium text-[#151D19]">
                      Metode Perhitungan
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['bruto', 'neto'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMetode(m)}
                          className={`rounded-lg border px-3.5 py-2.5 text-left text-[13px] transition-colors ${
                            metode === m
                              ? 'border-[#0D5C3B] bg-[#ECF4EF] font-medium text-[#0D5C3B]'
                              : 'border-[#DCE2DE] bg-white text-[#4E5B54] hover:bg-[#F7F9F7]'
                          }`}
                        >
                          {m === 'bruto' ? 'Bruto (Penghasilan Kotor)' : 'Neto (Setelah Kebutuhan)'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <CurrencyField
                    label="Gaji pokok / penghasilan utama per bulan"
                    value={gajiBulanan}
                    onChange={setGajiBulanan}
                  />
                  <CurrencyField
                    label="Pendapatan tambahan rutin (bonus, tunjangan)"
                    value={pendapatanLain}
                    onChange={setPendapatanLain}
                    hint="Opsional. Isi 0 jika tidak ada."
                  />
                  {metode === 'neto' && (
                    <CurrencyField
                      label="Pengurang kebutuhan pokok / hutang jatuh tempo"
                      value={hutangBulanan}
                      onChange={setHutangBulanan}
                    />
                  )}
                </>
              )}

              {activeType === 'fitrah' && (
                <>
                  <div>
                    <label className="mb-1.5 block text-[13.5px] font-medium text-[#151D19]">
                      Jumlah jiwa yang wajib dizakati
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setJumlahJiwa((j) => Math.max(1, j - 1))}
                        className="h-10 w-10 rounded-lg border border-[#CFD8D2] bg-white text-[18px] text-[#151D19] hover:bg-[#F2F5F3]"
                        aria-label="Kurangi jiwa"
                      >
                        âˆ’
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={jumlahJiwa}
                        onChange={(e) =>
                          setJumlahJiwa(Math.max(1, Math.min(50, Number(e.target.value) || 1)))
                        }
                        className="h-10 w-24 rounded-lg border border-[#CFD8D2] bg-white px-3 text-center font-mono text-[15px] tabular-nums text-[#151D19] focus:border-[#0D5C3B] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setJumlahJiwa((j) => Math.min(50, j + 1))}
                        className="h-10 w-10 rounded-lg border border-[#CFD8D2] bg-white text-[18px] text-[#151D19] hover:bg-[#F2F5F3]"
                        aria-label="Tambah jiwa"
                      >
                        +
                      </button>
                      <span className="text-[13.5px] text-[#526059]">jiwa</span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[13.5px] font-medium text-[#151D19]">
                      Kategori kualitas beras acuan (2,5 kg / jiwa)
                    </label>
                    <div className="space-y-2">
                      {(
                        [
                          { id: 'standar', title: 'Beras Standar / Medium', price: 'Rp 40.000 / jiwa' },
                          { id: 'premium', title: 'Beras Premium (Rekomendasi Makassar)', price: 'Rp 45.000 / jiwa' },
                          { id: 'utama', title: 'Beras Utama / Super', price: 'Rp 55.000 / jiwa' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setKualitasBeras(opt.id)}
                          className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-[13.5px] transition-colors ${
                            kualitasBeras === opt.id
                              ? 'border-[#0D5C3B] bg-[#ECF4EF] text-[#0D5C3B]'
                              : 'border-[#DCE2DE] bg-white text-[#24302A] hover:bg-[#F7F9F7]'
                          }`}
                        >
                          <span className="font-medium">{opt.title}</span>
                          <span className="font-mono text-[13px] tabular-nums">{opt.price}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeType === 'maal_emas' && (
                <>
                  <div>
                    <label className="mb-1.5 block text-[13.5px] font-medium text-[#151D19]">
                      Berat total emas simpanan (gram)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      value={beratEmas}
                      onChange={(e) => setBeratEmas(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-[#CFD8D2] bg-white px-3.5 py-2.5 font-mono text-[15px] tabular-nums text-[#151D19] focus:border-[#0D5C3B] focus:outline-none"
                    />
                    <p className="mt-1 text-[12px] text-[#6C7A72]">
                      Nisab emas murni adalah 85 gram.
                    </p>
                  </div>
                  <HaulToggle
                    checked={haulEmas}
                    onChange={setHaulEmas}
                    label="Emas telah dimiliki minimal 1 tahun Hijriah (haul)"
                  />
                </>
              )}

              {activeType === 'maal_tabungan' && (
                <>
                  <CurrencyField
                    label="Total saldo tabungan & deposito"
                    value={saldoTabungan}
                    onChange={setSaldoTabungan}
                    hint="Pisahkan unsur bunga bank konvensional bila ada."
                  />
                  <CurrencyField
                    label="Hutang jatuh tempo saat haul"
                    value={hutangTabungan}
                    onChange={setHutangTabungan}
                  />
                  <HaulToggle
                    checked={haulTabungan}
                    onChange={setHaulTabungan}
                    label="Saldo telah mengendap minimal 1 tahun Hijriah (haul)"
                  />
                </>
              )}

              {activeType === 'maal_perdagangan' && (
                <>
                  <CurrencyField
                    label="Modal berputar & nilai stok barang dagangan"
                    value={modalDanStok}
                    onChange={setModalDanStok}
                  />
                  <CurrencyField
                    label="Piutang dagang yang dapat ditagih"
                    value={piutangTertagih}
                    onChange={setPiutangTertagih}
                  />
                  <CurrencyField
                    label="Laba / kas usaha lancar"
                    value={labaBersih}
                    onChange={setLabaBersih}
                  />
                  <CurrencyField
                    label="Hutang dagang jatuh tempo"
                    value={hutangUsaha}
                    onChange={setHutangUsaha}
                  />
                  <HaulToggle
                    checked={haulUsaha}
                    onChange={setHaulUsaha}
                    label="Usaha telah berjalan minimal 1 tahun Hijriah (haul)"
                  />
                </>
              )}

              {activeType !== 'fitrah' && (
                <div className="border-t border-[#E6ECE8] pt-4">
                  <CurrencyField
                    label="Harga acuan emas murni per gram"
                    value={goldPrice}
                    onChange={(v) => setGoldPrice(v || 1_550_000)}
                    hint={`Nisab tahunan saat ini (85 g): ${formatRupiah(goldPrice * 85)}`}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Live result column */}
          <div className="lg:col-span-6">
            <div className="sticky top-6">
              {result ? (
                <ZakatResultCard result={result} onPay={onPay} />
              ) : (
                <div className="rounded-xl border border-[#DCE2DE] bg-white p-8 text-center text-[14px] text-[#526059]">
                  {isCalculating ? 'Menghitungâ€¦' : 'Masukkan nominal untuk melihat hasil perhitungan.'}
                </div>
              )}

              <button
                type="button"
                onClick={() => onAskAssistant(buildAssistantPrompt())}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#CFD8D2] bg-white px-4 py-3 text-[13.5px] font-medium text-[#151D19] transition-colors hover:border-[#0D5C3B]/45 hover:text-[#0D5C3B]"
              >
                <MessageSquare className="h-4 w-4 text-[#0D5C3B]" />
                <span>Tanyakan Penjelasan Syariah ke Asisten</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CurrencyFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  hint?: string;
}

function CurrencyField({ label, value, onChange, hint }: CurrencyFieldProps) {
  return (
    <div>
      <label className="mb-1.5 block text-[13.5px] font-medium text-[#151D19]">
        {label}
      </label>
      <div className="flex items-center overflow-hidden rounded-lg border border-[#CFD8D2] bg-white transition-colors focus-within:border-[#0D5C3B]">
        <span className="border-r border-[#E6ECE8] bg-[#F6F7F5] px-3 py-2.5 text-[13.5px] font-medium text-[#526059]">
          Rp
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={formatThousands(value)}
          onChange={(e) => onChange(parseNumericInput(e.target.value))}
          placeholder="0"
          className="w-full px-3.5 py-2.5 font-mono text-[15px] tabular-nums text-[#151D19] focus:outline-none"
        />
      </div>
      {hint && <p className="mt-1 text-[12px] text-[#6C7A72]">{hint}</p>}
    </div>
  );
}

interface HaulToggleProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}

function HaulToggle({ checked, onChange, label }: HaulToggleProps) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E2E8E4] bg-[#F9FAF9] p-3.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-[#B7C2BB] accent-[#0D5C3B]"
      />
      <span className="text-[13.5px] leading-snug text-[#24302A]">{label}</span>
    </label>
  );
}

