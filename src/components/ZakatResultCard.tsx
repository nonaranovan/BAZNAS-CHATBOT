import { useState } from 'react';
import { ArrowUpRight, Check, CheckCircle2, Copy, Info } from 'lucide-react';
import type { PaymentSheetData, ZakatResult } from '@/types';
import { formatRupiah } from '@/utils/format';

interface ZakatResultCardProps {
  result: ZakatResult;
  onPay: (data: PaymentSheetData) => void;
  compact?: boolean;
}

export function ZakatResultCard({
  result,
  onPay,
  compact = false,
}: ZakatResultCardProps) {
  const [copied, setCopied] = useState(false);

  const progressRatio =
    result.nisabAmount > 0
      ? Math.min(100, Math.round((result.baseAmount / result.nisabAmount) * 100))
      : 100;

  async function handleCopy() {
    const lines = [
      `Rincian ${result.title} â€” BAZNAS Kota Makassar`,
      `Status: ${result.statusLabel}`,
      ...result.breakdown.map((b) => `- ${b.label}: ${b.value}`),
      `Total Zakat: ${formatRupiah(result.totalZakat)}`,
      `Rumus: ${result.formulaUsed}`,
      `Catatan: ${result.disclaimer}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked in restricted contexts
    }
  }

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-[#DCE5DF] bg-white shadow-[0_2px_12px_rgba(13,92,59,0.04)]">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EBF0EC] bg-[#F6F9F7] px-5 py-4">
        <div>
          <p className="text-[12px] font-medium text-[#526059]">
            Hasil Perhitungan Tervalidasi
          </p>
          <h4 className="mt-0.5 font-display text-[17px] font-semibold text-[#17211C]">
            {result.title}
          </h4>
        </div>
        <div
          className={`flex items-center gap-1.5 text-[13px] font-medium ${
            result.isWajibZakat ? 'text-[#0D5C3B]' : 'text-[#8A6518]'
          }`}
        >
          {result.isWajibZakat ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <Info className="h-4 w-4 shrink-0" />
          )}
          <span>{result.statusLabel}</span>
        </div>
      </div>

      {/* Nisab progress indicator when nisab applies */}
      {result.nisabAmount > 0 && (
        <div className="border-b border-[#EBF0EC] px-5 py-3.5">
          <div className="mb-1.5 flex items-center justify-between text-[12px] text-[#526059]">
            <span>Posisi terhadap nisab ({result.nisabPeriodLabel})</span>
            <span className="font-mono font-medium tabular-nums text-[#17211C]">
              {progressRatio}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8EFEA]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                result.baseAmount >= result.nisabAmount
                  ? 'bg-[#0D5C3B]'
                  : 'bg-[#8A6518]'
              }`}
              style={{ width: `${progressRatio}%` }}
            />
          </div>
        </div>
      )}

      {/* Breakdown ledger */}
      <div className={compact ? 'px-5 py-3' : 'px-5 py-4'}>
        <dl className="divide-y divide-[#F0F4F1]">
          {result.breakdown.map((row, index) => (
            <div
              key={index}
              className="flex items-baseline justify-between gap-4 py-2.5 text-[14px]"
            >
              <dt
                className={
                  row.emphasis
                    ? 'font-medium text-[#17211C]'
                    : 'text-[#4E5D55]'
                }
              >
                {row.label}
              </dt>
              <dd
                className={`shrink-0 text-right tabular-nums ${
                  row.mono ? 'font-mono text-[13.5px]' : ''
                } ${
                  row.emphasis
                    ? 'font-semibold text-[#17211C]'
                    : 'text-[#24302A]'
                }`}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Total Row */}
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3 rounded-xl bg-[#EBF3EE] px-4 py-3.5">
          <div>
            <p className="text-[12px] font-medium text-[#2A5844]">
              {result.isWajibZakat
                ? 'Total Zakat yang Ditunaikan'
                : 'Kewajiban Zakat Saat Ini'}
            </p>
            <p className="mt-0.5 text-[12px] text-[#4E5D55]">
              {result.formulaUsed}
            </p>
          </div>
          <div className="font-mono text-[24px] font-semibold leading-none tracking-tight tabular-nums text-[#0D5C3B]">
            {formatRupiah(result.totalZakat)}
          </div>
        </div>

        {/* Recommendation & disclaimer */}
        {result.recommendation && (
          <p className="mt-3 text-[13.5px] leading-relaxed text-[#35423B]">
            {result.recommendation}
          </p>
        )}

        <p className="mt-2.5 text-[12px] leading-relaxed text-[#6E7D75]">
          {result.disclaimer} Â· Rujukan: {result.referenceDoc}
        </p>
      </div>

      {/* Action footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EBF0EC] bg-[#F6F9F7] px-5 py-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium text-[#4E5D55] transition-colors hover:bg-[#E7EFEA] hover:text-[#17211C] whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#0D5C3B]" />
              <span>Rincian Disalin</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Salin Rincian</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() =>
            onPay({
              zakatTypeLabel: result.isWajibZakat
                ? result.title
                : 'Infaq / Sedekah',
              amount: result.isWajibZakat ? result.totalZakat : 50_000,
              note: result.isWajibZakat
                ? result.statusLabel
                : 'Belum mencapai nisab â€” dialihkan ke opsi infaq/sedekah sukarela.',
            })
          }
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0D5C3B] px-5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#09442B] whitespace-nowrap shrink-0"
        >
          <span>
            {result.isWajibZakat ? 'Bayar Sekarang' : 'Tunaikan Infaq'}
          </span>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

