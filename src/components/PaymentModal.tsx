'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, MessageCircle, X } from 'lucide-react';
import type { PaymentSheetData } from '@/types';
import {
  formatRupiah,
  formatThousands,
  parseNumericInput,
} from '@/utils/format';

interface PaymentModalProps {
  isOpen: boolean;
  initialData: PaymentSheetData | null;
  onClose: () => void;
}

const VIRTUAL_ACCOUNTS = [
  {
    bank: 'Bank Syariah Indonesia (BSI)',
    number: '7189 0004 2026 001',
    accountName: 'BAZNAS Kota Makassar â€” Zakat (Simulasi)',
  },
  {
    bank: 'Bank Sulselbar Syariah',
    number: '5100 0200 2026 882',
    accountName: 'BAZNAS Kota Makassar â€” Zakat (Simulasi)',
  },
  {
    bank: 'Bank Mandiri',
    number: '8891 2026 0004 115',
    accountName: 'BAZNAS Kota Makassar â€” Zakat (Simulasi)',
  },
];

const PAYMENT_CATEGORIES = [
  'Zakat Penghasilan',
  'Zakat Fitrah',
  'Zakat Maal',
  'Infaq / Sedekah',
];

export function PaymentModal({
  isOpen,
  initialData,
  onClose,
}: PaymentModalProps) {
  const [method, setMethod] = useState<'qris' | 'va'>('qris');
  const [category, setCategory] = useState('Zakat Penghasilan');
  const [amount, setAmount] = useState(300_000);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !initialData) return;
    const id = setTimeout(() => {
      setCategory(initialData.zakatTypeLabel || 'Zakat Penghasilan');
      setAmount(initialData.amount > 0 ? Math.round(initialData.amount) : 300_000);
    }, 0);
    return () => clearTimeout(id);
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  async function handleCopy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  }

  const confirmText = encodeURIComponent(
    `Assalamu'alaikum Admin BAZNAS Kota Makassar, saya ingin konfirmasi pembayaran ${category} sebesar ${formatRupiah(amount)} untuk penerbitan Bukti Setor Zakat (BSZ).`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#121A16]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#D4DDD7] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E7ECE9] px-6 py-4">
          <div>
            <h3
              id="payment-modal-title"
              className="font-display text-[18px] font-semibold text-[#151D19]"
            >
              Pembayaran Zakat & Infaq
            </h3>
            <p className="mt-0.5 text-[12.5px] text-[#526059]">
              Simulasi antarmuka pembayaran prototipe â€” belum terhubung transaksi asli.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-1.5 text-[#526059] hover:bg-[#EEF1EE] hover:text-[#151D19]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[78vh] overflow-y-auto p-6">
          {/* Category & Amount */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[12.5px] font-medium text-[#35423B]">
                Peruntukan
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-[#CFD8D2] bg-white px-3 py-2 text-[13.5px] text-[#151D19] focus:border-[#0D5C3B] focus:outline-none"
              >
                {PAYMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                {!PAYMENT_CATEGORIES.includes(category) && (
                  <option value={category}>{category}</option>
                )}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[12.5px] font-medium text-[#35423B]">
                Nominal Pembayaran
              </label>
              <div className="flex items-center overflow-hidden rounded-lg border border-[#CFD8D2] bg-white focus-within:border-[#0D5C3B]">
                <span className="border-r border-[#E6ECE8] bg-[#F6F7F5] px-2.5 py-2 text-[13px] text-[#526059]">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatThousands(amount)}
                  onChange={(e) => setAmount(parseNumericInput(e.target.value))}
                  className="w-full px-3 py-2 font-mono text-[14px] tabular-nums text-[#151D19] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Method tabs */}
          <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg bg-[#EEF1EE] p-1">
            <button
              type="button"
              onClick={() => setMethod('qris')}
              className={`rounded-md py-2 text-[13px] font-medium transition-colors ${
                method === 'qris'
                  ? 'bg-white text-[#151D19] shadow-xs'
                  : 'text-[#4E5B54] hover:text-[#151D19]'
              }`}
            >
              QRIS Nasional
            </button>
            <button
              type="button"
              onClick={() => setMethod('va')}
              className={`rounded-md py-2 text-[13px] font-medium transition-colors ${
                method === 'va'
                  ? 'bg-white text-[#151D19] shadow-xs'
                  : 'text-[#4E5B54] hover:text-[#151D19]'
              }`}
            >
              Virtual Account
            </button>
          </div>

          {method === 'qris' ? (
            <div className="mt-5 flex flex-col items-center rounded-xl border border-[#E2E8E4] bg-[#FAFBF9] p-5 text-center">
              <p className="font-display text-[13px] font-semibold tracking-wide text-[#151D19]">
                QRIS BAZNAS KOTA MAKASSAR
              </p>
              <p className="mt-0.5 font-mono text-[11.5px] text-[#6C7A72]">
                NMID: ID1026000000000 (CONTOH PROTOTIPE)
              </p>

              {/* Clean geometric QRIS placeholder illustration (inline SVG) */}
              <div className="my-4 rounded-xl border border-[#DCE2DE] bg-white p-3.5">
                <QrisGraphic />
              </div>

              <p className="font-mono text-[20px] font-semibold tabular-nums text-[#0D5C3B]">
                {formatRupiah(amount)}
              </p>
              <p className="mt-1.5 max-w-xs text-[12.5px] leading-relaxed text-[#526059]">
                Buka mobile banking atau dompet digital Anda, pilih menu pindai QRIS, lalu sesuaikan nominal di atas.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-2.5">
              {VIRTUAL_ACCOUNTS.map((va) => {
                const rawDigits = va.number.replace(/\s/g, '');
                const copied = copiedKey === rawDigits;
                return (
                  <div
                    key={va.bank}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8E4] bg-[#FAFBF9] p-4"
                  >
                    <div>
                      <p className="text-[13px] font-medium text-[#151D19]">
                        {va.bank}
                      </p>
                      <p className="mt-1 font-mono text-[16px] font-semibold tracking-wide tabular-nums text-[#0D5C3B]">
                        {va.number}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-[#6C7A72]">
                        a.n. {va.accountName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(rawDigits, rawDigits)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD8D2] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#151D19] transition-colors hover:bg-[#EEF1EE]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#0D5C3B]" />
                          <span>Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#526059]" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* BSZ confirmation footer */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7ECE9] pt-4">
            <p className="max-w-[260px] text-[12px] leading-snug text-[#526059]">
              Setelah menunaikan zakat, konfirmasi ke admin untuk penerbitan Bukti Setor Zakat (BSZ).
            </p>
            <a
              href={`https://wa.me/6281144401234?text=${confirmText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D5C3B] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#09442B] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Konfirmasi BSZ</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Ilustrasi pola QR geometris non-fungsional untuk keperluan simulasi prototipe.
 */
function QrisGraphic() {
  const modules = [
    [0, 0, 1, 1, 1, 0, 0],
    [0, 1, 0, 1, 0, 1, 0],
    [1, 0, 1, 0, 1, 0, 1],
    [1, 1, 0, 1, 0, 1, 1],
    [0, 1, 1, 0, 1, 1, 0],
    [1, 0, 0, 1, 0, 0, 1],
    [0, 0, 1, 1, 1, 0, 1],
  ];

  return (
    <svg
      width="160"
      height="160"
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Ilustrasi kode QRIS simulasi"
    >
      {/* Finder top-left */}
      <rect x="8" y="8" width="42" height="42" rx="4" stroke="#151D19" strokeWidth="6" />
      <rect x="20" y="20" width="18" height="18" rx="2" fill="#0D5C3B" />
      {/* Finder top-right */}
      <rect x="110" y="8" width="42" height="42" rx="4" stroke="#151D19" strokeWidth="6" />
      <rect x="122" y="20" width="18" height="18" rx="2" fill="#0D5C3B" />
      {/* Finder bottom-left */}
      <rect x="8" y="110" width="42" height="42" rx="4" stroke="#151D19" strokeWidth="6" />
      <rect x="20" y="122" width="18" height="18" rx="2" fill="#0D5C3B" />
      {/* Center pattern */}
      {modules.map((row, r) =>
        row.map((val, c) =>
          val === 1 ? (
            <rect
              key={`${r}-${c}`}
              x={56 + c * 11}
              y={56 + r * 11}
              width="8"
              height="8"
              rx="1.5"
              fill={r === 3 && c === 3 ? '#0D5C3B' : '#1E2823'}
            />
          ) : null
        )
      )}
      {/* Extra structural accents */}
      <rect x="60" y="12" width="8" height="8" rx="1.5" fill="#1E2823" />
      <rect x="76" y="12" width="8" height="8" rx="1.5" fill="#1E2823" />
      <rect x="92" y="24" width="8" height="8" rx="1.5" fill="#1E2823" />
      <rect x="68" y="34" width="8" height="8" rx="1.5" fill="#1E2823" />
      <rect x="12" y="64" width="8" height="8" rx="1.5" fill="#1E2823" />
      <rect x="28" y="76" width="8" height="8" rx="1.5" fill="#1E2823" />
      <rect x="12" y="88" width="8" height="8" rx="1.5" fill="#1E2823" />
      <rect x="38" y="64" width="8" height="8" rx="1.5" fill="#1E2823" />
      <rect x="136" y="64" width="10" height="10" rx="1.5" fill="#1E2823" />
      <rect x="136" y="88" width="10" height="10" rx="1.5" fill="#1E2823" />
      <rect x="136" y="112" width="10" height="10" rx="1.5" fill="#1E2823" />
      <rect x="136" y="136" width="10" height="10" rx="1.5" fill="#0D5C3B" />
    </svg>
  );
}


