'use client';

import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import type { ConversationLogEntry, LogSummaryStats } from '@/types';
import { formatDateTimeShort } from '@/utils/format';

interface LogsViewProps {
  refreshToken: number;
  onStartChat: () => void;
}

const MODULE_FILTERS = ['Semua', 'RAG', 'Kalkulator', 'Eskalasi', 'Guardrail'] as const;

export function LogsView({ refreshToken, onStartChat }: LogsViewProps) {
  const [logs, setLogs] = useState<ConversationLogEntry[]>([]);
  const [summary, setSummary] = useState<LogSummaryStats | null>(null);
  const [moduleFilter, setModuleFilter] = useState<(typeof MODULE_FILTERS)[number]>('Semua');
  const [confirmClear, setConfirmClear] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  async function fetchLogs() {
    setIsLoading(true);
    try {
      const res = await fetch('/api/logs');
      const data = await res.json();
      setLogs(data.logs ?? []);
      setSummary(data.summary ?? null);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const id = setTimeout(() => { void fetchLogs(); }, 0);
    return () => clearTimeout(id);
  }, [refreshToken]);

  async function handleClearAll() {
    try {
      const res = await fetch('/api/logs', { method: 'DELETE' });
      const data = await res.json();
      setLogs(data.logs ?? []);
      setSummary(data.summary ?? null);
      setConfirmClear(false);
    } catch {
      setConfirmClear(false);
    }
  }

  const filteredLogs = useMemo(() => {
    if (moduleFilter === 'Semua') return logs;
    return logs.filter((l) => l.module === moduleFilter);
  }, [logs, moduleFilter]);

  const maxTopicCount = Math.max(
    1,
    ...(summary?.topicDistribution.map((t) => t.count) ?? [1])
  );

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-[26px] font-semibold tracking-tight text-[#151D19]">
              Monitoring & Log Percakapan Anonim
            </h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[#4E5B54]">
              Ringkasan aktivitas layanan tanpa menyimpan nama, NIK, nomor rekening, atau nomor telepon sesuai prinsip minimalisasi data UU PDP (UU No. 27/2022).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={fetchLogs}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD8D2] bg-white px-3.5 py-2 text-[13px] font-medium text-[#151D19] transition-colors hover:bg-[#F2F5F3] whitespace-nowrap shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#526059]" />
              <span>Muat Ulang</span>
            </button>

            {logs.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3C8C5] bg-white px-3.5 py-2 text-[13px] font-medium text-[#8E2A22] transition-colors hover:bg-[#FDF5F4] whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus Semua Log</span>
              </button>
            )}

            {confirmClear && (
              <div className="flex items-center gap-2 rounded-lg border border-[#E3C8C5] bg-[#FDF5F4] px-3 py-1.5">
                <span className="text-[12.5px] font-medium text-[#8E2A22]">
                  Yakin hapus seluruh log?
                </span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="rounded bg-[#8E2A22] px-2.5 py-1 text-[12px] font-medium text-white hover:bg-[#72211A]"
                >
                  Ya, Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded px-2 py-1 text-[12px] font-medium text-[#4E5B54] hover:text-[#151D19]"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Unboxed 4-column KPI strip with hairline rules */}
        <div className="mt-7 grid grid-cols-2 divide-y divide-[#DFE4E0] border-y border-[#DFE4E0] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <MetricBlock
            label="Total Percakapan"
            value={String(summary?.totalConversations ?? 0)}
            detail="Log sesi tersanitasi"
          />
          <MetricBlock
            label="Resolusi Mandiri"
            value={`${summary?.autonomousRate ?? 0}%`}
            detail="Selesai tanpa eskalasi admin"
          />
          <MetricBlock
            label="Kepuasan Pengguna"
            value={
              summary && summary.feedbackCount > 0
                ? `${summary.positiveSatisfactionRate}%`
                : 'â€”'
            }
            detail={
              summary && summary.feedbackCount > 0
                ? `Dari ${summary.feedbackCount} penilaian`
                : 'Belum ada penilaian'
            }
          />
          <MetricBlock
            label="Topik Paling Dicari"
            value={summary?.topTopic ?? 'â€”'}
            detail="Distribusi sesi tercatat"
            isText
          />
        </div>

        {/* Topic Distribution Chart (clean inline bars) */}
        {summary && summary.topicDistribution.length > 0 && (
          <div className="mt-7 rounded-xl border border-[#DCE2DE] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-[15.5px] font-semibold text-[#151D19]">
                Distribusi Topik Pertanyaan
              </h3>
              <span className="inline-flex items-center gap-1.5 text-[12px] text-[#526059]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0D5C3B]" />
                <span>PII otomatis disamarkan sebelum disimpan</span>
              </span>
            </div>

            <div className="mt-5 space-y-3.5">
              {summary.topicDistribution.map((row) => {
                const widthPct = Math.max(4, Math.round((row.count / maxTopicCount) * 100));
                return (
                  <div
                    key={row.topic}
                    className="grid grid-cols-12 items-center gap-3 text-[13.5px]"
                  >
                    <span className="col-span-5 truncate text-[#24302A] sm:col-span-3">
                      {row.topic}
                    </span>
                    <div className="col-span-5 sm:col-span-8">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EEF1EE]">
                        <div
                          className="h-full rounded-full bg-[#0D5C3B] transition-all duration-300"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                    <span className="col-span-2 text-right font-mono text-[13px] tabular-nums text-[#151D19] sm:col-span-1">
                      {row.count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Filter & Log Table */}
        <div className="mt-7 overflow-hidden rounded-xl border border-[#DCE2DE] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7ECE9] px-5 py-3.5">
            <h3 className="font-display text-[15px] font-semibold text-[#151D19]">
              Riwayat Audit Anonim
            </h3>
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EEF1EE] p-1">
              {MODULE_FILTERS.map((mod) => (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setModuleFilter(mod)}
                  className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    moduleFilter === mod
                      ? 'bg-white text-[#151D19] shadow-xs'
                      : 'text-[#4E5B54] hover:text-[#151D19]'
                  }`}
                >
                  {mod}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-[14px] text-[#526059]">
              Memuat log percakapanâ€¦
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display text-[15.5px] font-semibold text-[#151D19]">
                {logs.length === 0
                  ? 'Belum ada log percakapan'
                  : 'Tidak ada log untuk filter ini'}
              </p>
              <p className="mt-1 text-[13.5px] text-[#526059]">
                {logs.length === 0
                  ? 'Seluruh riwayat telah dihapus atau Anda belum memulai percakapan baru.'
                  : 'Pilih filter modul lain untuk melihat catatan percakapan.'}
              </p>
              {logs.length === 0 && (
                <button
                  type="button"
                  onClick={onStartChat}
                  className="mt-4 rounded-lg bg-[#0D5C3B] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#09442B]"
                >
                  Mulai Percakapan Baru
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-[#E7ECE9] bg-[#F9FAF9] text-[12px] font-medium text-[#526059]">
                    <th className="px-5 py-3 whitespace-nowrap">Waktu</th>
                    <th className="px-4 py-3 whitespace-nowrap">Topik</th>
                    <th className="px-4 py-3 whitespace-nowrap">Modul</th>
                    <th className="px-4 py-3">Ringkasan Pesan (Anonim)</th>
                    <th className="px-4 py-3 whitespace-nowrap">Status</th>
                    <th className="px-5 py-3 text-right whitespace-nowrap">Penilaian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F0]">
                  {filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="transition-colors hover:bg-[#FAFBF9]"
                    >
                      <td className="px-5 py-3 font-mono text-[12px] text-[#5C6B63] whitespace-nowrap tabular-nums">
                        {formatDateTimeShort(log.timestamp)}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#151D19] whitespace-nowrap">
                        {log.topic}
                      </td>
                      <td className="px-4 py-3 text-[#4E5B54] whitespace-nowrap">
                        {log.module}
                      </td>
                      <td className="max-w-[360px] truncate px-4 py-3 text-[#26332C]">
                        {log.sanitizedPrompt}
                        {log.source === 'contoh' && (
                          <span className="ml-2 text-[11.5px] text-[#7A8780]">
                            (contoh awal)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={
                            log.resolvedAutonomously
                              ? 'text-[#0D5C3B]'
                              : 'text-[#8A6518]'
                          }
                        >
                          {log.resolvedAutonomously ? 'Mandiri' : 'Eskalasi Admin'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right text-[12.5px] text-[#526059] whitespace-nowrap">
                        {log.feedback === 'up'
                          ? 'Membantu'
                          : log.feedback === 'down'
                            ? 'Kurang sesuai'
                            : 'â€”'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface MetricBlockProps {
  label: string;
  value: string;
  detail: string;
  isText?: boolean;
}

function MetricBlock({ label, value, detail, isText = false }: MetricBlockProps) {
  return (
    <div className="px-5 py-5">
      <p className="text-[12.5px] font-medium text-[#526059]">{label}</p>
      <p
        className={`mt-1.5 font-semibold tracking-tight text-[#151D19] ${
          isText
            ? 'font-display text-[19px] leading-snug'
            : 'font-mono text-[26px] leading-none tabular-nums'
        }`}
      >
        {value}
      </p>
      <p className="mt-1.5 text-[12px] text-[#6C7A72]">{detail}</p>
    </div>
  );
}


