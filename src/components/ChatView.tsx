'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  Calculator,
  Check,
  Copy,
  FileCheck2,
  GraduationCap,
  Scale,
  ThumbsDown,
  ThumbsUp,
  Wallet,
  X,
} from 'lucide-react';
import type {
  ChatMessage,
  Citation,
  PaymentSheetData,
} from '@/types';
import { BrandMark } from '@/components/BrandMark';
import { HandoffCard } from '@/components/HandoffCard';
import { RichText } from '@/components/RichText';
import { ZakatResultCard } from '@/components/ZakatResultCard';

interface ChatViewProps {
  messages: ChatMessage[];
  isLoading: boolean;
  loadingStage: string;
  onSendMessage: (text: string) => void;
  onFeedback: (messageId: string, logId: string, feedback: 'up' | 'down') => void;
  onOpenPayment: (data?: PaymentSheetData) => void;
  onOpenCalculator: () => void;
  onOpenDocument: (docId: string) => void;
}

const STARTER_PROMPTS = [
  {
    icon: GraduationCap,
    title: 'Program Beasiswa',
    subtitle: 'Info Makassar Cerdas & jadwal daftar',
    prompt: 'Program beasiswa BAZNAS Makassar apa saja?',
  },
  {
    icon: Wallet,
    title: 'Zakat Penghasilan',
    subtitle: 'Hitung dari gaji 12 juta per bulan',
    prompt: 'Gaji saya 12 juta per bulan, hitung zakat penghasilan saya.',
  },
  {
    icon: FileCheck2,
    title: 'Syarat Mustahik',
    subtitle: 'Dokumen pengajuan bantuan sosial',
    prompt: 'Saya mau daftar bantuan BAZNAS, syaratnya apa?',
  },
  {
    icon: Scale,
    title: 'Konsultasi Warisan',
    subtitle: 'Hubungi tim syariah untuk kasus khusus',
    prompt: 'Saya mau konsultasi kasus zakat warisan keluarga yang cukup kompleks.',
  },
];

const FOLLOW_UP_SUGGESTIONS = [
  'Berapa nisab zakat emas tahun ini?',
  'Cara dapat Bukti Setor Zakat (BSZ)',
  'Hitung zakat fitrah 4 jiwa',
];

export function ChatView({
  messages,
  isLoading,
  loadingStage,
  onSendMessage,
  onFeedback,
  onOpenPayment,
  onOpenCalculator,
  onOpenDocument,
}: ChatViewProps) {
  const [input, setInput] = useState('');
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    onSendMessage(trimmed);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 152)}px`;
  }

  async function handleCopyAnswer(msgId: string, content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(msgId);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="relative flex h-full min-h-0 flex-1 overflow-hidden bg-[#FBFCFB]">
      {/* Main soft conversation canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Scrollable message area */}
        <div className="flex-1 overflow-y-auto">
          {isEmpty ? (
            <div className="mx-auto flex min-h-full w-full max-w-[760px] flex-col justify-center px-6 py-10">
              <div className="mb-10">
                <h2 className="baznas-gradient-text font-display text-[clamp(2rem,3.6vw,2.8rem)] font-semibold leading-[1.16] tracking-[-0.02em]">
                  Assalamuâ€™alaikum, Sahabat Zakat
                </h2>
                <p className="mt-2 font-display text-[clamp(1.35rem,2.4vw,1.9rem)] font-medium leading-[1.28] text-[#7D8C84]">
                  Ada yang bisa dibantu hari ini?
                </p>
              </div>

              {/* Soft Gemini-style suggestion cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {STARTER_PROMPTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => onSendMessage(item.prompt)}
                      className="group flex min-h-[142px] flex-col justify-between rounded-2xl bg-[#F2F6F3] p-4 text-left transition-all duration-150 hover:bg-[#E7F0EA]"
                    >
                      <p className="text-[13.5px] leading-snug text-[#1D2822]">
                        <span className="block font-display font-semibold">
                          {item.title}
                        </span>
                        <span className="mt-1 block text-[12.5px] text-[#586860]">
                          {item.subtitle}
                        </span>
                      </p>
                      <div className="mt-4 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0D5C3B] transition-transform duration-150 group-hover:scale-105">
                        <Icon className="h-4 w-4" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-[780px] space-y-8 px-5 pt-6 pb-10 sm:px-6">
              {messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[82%] rounded-[22px] rounded-tr-md bg-[#EBF3EE] px-5 py-3 text-[15px] leading-[1.6] text-[#17211C] sm:max-w-[72%]">
                        {msg.content}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex items-start gap-4">
                    <div className="mt-1 shrink-0">
                      <BrandMark size={26} />
                    </div>
                    <div className="min-w-0 flex-1">
                      {msg.isError ? (
                        <div className="rounded-2xl bg-[#FBEFED] px-4 py-3 text-[14.5px] text-[#8E2A22]">
                          {msg.content}
                        </div>
                      ) : (
                        <RichText content={msg.content} />
                      )}

                      {/* Deterministic Zakat Calculation Result */}
                      {msg.zakatResult && (
                        <ZakatResultCard
                          result={msg.zakatResult}
                          onPay={onOpenPayment}
                        />
                      )}

                      {/* Human Handoff */}
                      {msg.handoff && <HandoffCard handoff={msg.handoff} />}

                      {/* Soft citation footnotes */}
                      {msg.citations && msg.citations.length > 0 && (
                        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[12.5px] text-[#56655D]">
                          <span className="inline-flex items-center gap-1 font-medium text-[#36443C]">
                            <BookOpen className="h-3.5 w-3.5 text-[#0D5C3B]" />
                            Rujukan:
                          </span>
                          {msg.citations.map((cit, idx) => (
                            <span
                              key={`${cit.docId}-${cit.page}`}
                              className="inline-flex items-center gap-2"
                            >
                              {idx > 0 && (
                                <span aria-hidden="true" className="text-[#BCC6C0]">
                                  Â·
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => setActiveCitation(cit)}
                                className="rounded-md bg-[#F2F6F3] px-2 py-0.5 text-left text-[12px] text-[#2F4338] transition-colors hover:bg-[#E4EFE8] hover:text-[#0D5C3B]"
                              >
                                {cit.docTitle}, hlm. {cit.page}
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Subtle Gemini-like action bar (copy + thumbs up/down) */}
                      {!msg.isError && (
                        <div className="mt-2.5 flex items-center gap-1">
                          {msg.logId && (
                            <>
                              <button
                                type="button"
                                onClick={() => onFeedback(msg.id, msg.logId!, 'up')}
                                aria-label="Jawaban membantu"
                                title="Jawaban membantu"
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                                  msg.feedback === 'up'
                                    ? 'bg-[#E6F1EA] text-[#0D5C3B]'
                                    : 'text-[#6E7D75] hover:bg-[#EFF3F0] hover:text-[#17211C]'
                                }`}
                              >
                                <ThumbsUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onFeedback(msg.id, msg.logId!, 'down')}
                                aria-label="Jawaban kurang sesuai"
                                title="Jawaban kurang sesuai"
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                                  msg.feedback === 'down'
                                    ? 'bg-[#FBEFED] text-[#9A3429]'
                                    : 'text-[#6E7D75] hover:bg-[#EFF3F0] hover:text-[#17211C]'
                                }`}
                              >
                                <ThumbsDown className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopyAnswer(msg.id, msg.content)}
                            aria-label="Salin jawaban"
                            title="Salin jawaban"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#6E7D75] transition-colors hover:bg-[#EFF3F0] hover:text-[#17211C]"
                          >
                            {copiedId === msg.id ? (
                              <Check className="h-3.5 w-3.5 text-[#0D5C3B]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                          {msg.feedback && (
                            <span className="ml-1 text-[12px] text-[#6E7D75]">
                              Terima kasih atas masukannya.
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Soft Gemini thinking shimmer indicator */}
              {isLoading && (
                <div className="flex items-start gap-4">
                  <div className="mt-1 shrink-0">
                    <BrandMark size={26} />
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="text-[14px] text-[#4E5D55]">
                      {loadingStage || 'Memproses pertanyaan Andaâ€¦'}
                    </p>
                    <div className="mt-3 max-w-md space-y-2.5" aria-hidden="true">
                      <div className="h-3 w-11/12 animate-pulse rounded-full bg-gradient-to-r from-[#E4EFE8] via-[#F2F6F3] to-[#E4EFE8]" />
                      <div className="h-3 w-8/12 animate-pulse rounded-full bg-gradient-to-r from-[#E4EFE8] via-[#F2F6F3] to-[#E4EFE8]" />
                    </div>
                  </div>
                </div>
              )}

              {/* Subtle follow-up buttons */}
              {!isLoading && messages.length >= 2 && (
                <div className="flex flex-wrap items-center gap-2 pt-2 pl-10">
                  {FOLLOW_UP_SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onSendMessage(s)}
                      className="rounded-full bg-[#F2F6F3] px-3.5 py-1.5 text-[12.5px] text-[#2F4338] transition-colors hover:bg-[#E4EFE8] hover:text-[#0D5C3B]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Floating soft bottom prompt composer (Gemini-style) */}
        <div className="px-4 pt-2 pb-4 sm:px-6">
          <div className="mx-auto w-full max-w-[760px]">
            <form
              onSubmit={handleSubmit}
              className="baznas-composer-shadow rounded-[28px] border border-[#DCE5DF] bg-white px-5 pt-3.5 pb-2.5 transition-all duration-200 focus-within:border-[#0D5C3B]/45"
            >
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                placeholder="Tanyakan seputar zakat, program BAZNAS, atau hitung nominalâ€¦"
                className="max-h-36 min-h-[28px] w-full resize-none bg-transparent text-[15px] leading-relaxed text-[#17211C] placeholder:text-[#7D8C84] focus:outline-none disabled:opacity-60"
              />
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onOpenCalculator}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F6F3] px-3 py-1.5 text-[12.5px] font-medium text-[#2F4338] transition-colors hover:bg-[#E4EFE8] hover:text-[#0D5C3B] whitespace-nowrap shrink-0"
                  >
                    <Calculator className="h-3.5 w-3.5 text-[#0D5C3B]" />
                    <span>Kalkulator</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPayment()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F6F3] px-3 py-1.5 text-[12.5px] font-medium text-[#2F4338] transition-colors hover:bg-[#E4EFE8] hover:text-[#0D5C3B] whitespace-nowrap shrink-0"
                  >
                    <Wallet className="h-3.5 w-3.5 text-[#0D5C3B]" />
                    <span>Bayar</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Kirim pesan"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0D5C3B] text-white transition-all hover:bg-[#09442B] disabled:cursor-not-allowed disabled:bg-[#CFD8D2]"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
            </form>
            <p className="mt-2.5 text-center text-[11.5px] text-[#6E7D75]">
              Asisten dapat keliru â€” hindari mengirim data pribadi sensitif dan konfirmasikan hasil penting kepada amil BAZNAS Kota Makassar.
            </p>
          </div>
        </div>
      </div>

      {/* Soft citation preview panel */}
      {activeCitation && (
        <aside className="hidden w-[320px] shrink-0 flex-col border-l border-[#E2E8E4] bg-white lg:flex">
          <div className="flex items-center justify-between px-5 py-4">
            <h3 className="font-display text-[14px] font-semibold text-[#17211C]">
              Kutipan Dokumen
            </h3>
            <button
              type="button"
              onClick={() => setActiveCitation(null)}
              aria-label="Tutup kutipan"
              className="rounded-full p-1.5 text-[#526059] hover:bg-[#F2F6F3] hover:text-[#17211C]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 pb-6">
            <p className="font-mono text-[11px] text-[#6E7D75]">
              {activeCitation.docCode}
            </p>
            <h4 className="mt-1 font-display text-[16px] font-semibold leading-snug text-[#17211C]">
              {activeCitation.docTitle}
            </h4>
            <p className="mt-1 text-[12.5px] text-[#526059]">
              {activeCitation.section} Â· Halaman {activeCitation.page}
            </p>

            <div className="mt-4 rounded-2xl bg-[#F4F7F5] p-4 text-[13.5px] leading-relaxed text-[#24302A]">
              {activeCitation.excerpt}
            </div>

            <button
              type="button"
              onClick={() => {
                onOpenDocument(activeCitation.docId);
                setActiveCitation(null);
              }}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4DFD8] bg-white px-4 py-2 text-[13px] font-medium text-[#17211C] transition-colors hover:bg-[#F2F6F3]"
            >
              <BookOpen className="h-4 w-4 text-[#0D5C3B]" />
              <span>Buka Dokumen Lengkap</span>
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}

