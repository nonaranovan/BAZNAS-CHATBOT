'use client';

import { useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Calculator,
  FileCheck2,
  FileDown,
  GraduationCap,
  Lock,
  MessageCircle,
  Scale,
  Wallet,
} from 'lucide-react';
import type { PaymentSheetData } from '@/types';
import { BrandMark } from '@/components/BrandMark';

interface LandingViewProps {
  onStartChatWithPrompt: (prompt: string) => void;
  onNavigate: (view: 'chat' | 'calculator' | 'knowledge' | 'logs') => void;
  onOpenPayment: (data?: PaymentSheetData) => void;
}

const STARTER_CARDS = [
  {
    icon: GraduationCap,
    title: 'Program Beasiswa',
    subtitle: 'Makassar Cerdas untuk pelajar & mahasiswa',
    prompt: 'Program beasiswa BAZNAS Makassar apa saja?',
  },
  {
    icon: Wallet,
    title: 'Hitung Zakat Gaji',
    subtitle: 'Rumus penghasilan bulanan & nisab terkini',
    prompt: 'Gaji saya 12 juta per bulan, hitung zakat penghasilan saya.',
  },
  {
    icon: FileCheck2,
    title: 'Syarat Mustahik',
    subtitle: 'Daftar berkas & alur pengajuan bantuan',
    prompt: 'Saya mau daftar bantuan BAZNAS, syaratnya apa?',
  },
  {
    icon: Scale,
    title: 'Konsultasi Warisan',
    subtitle: 'Panduan eskalasi kasus khusus ke amil',
    prompt: 'Saya mau konsultasi kasus zakat warisan keluarga yang cukup kompleks.',
  },
];

export function LandingView({
  onStartChatWithPrompt,
  onNavigate,
  onOpenPayment,
}: LandingViewProps) {
  const [prompt, setPrompt] = useState('');
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed) {
      onNavigate('chat');
      return;
    }
    setPrompt('');
    onStartChatWithPrompt(trimmed);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setPrompt(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }

  return (
    <div className="baznas-soft-aura flex min-h-dvh flex-col text-[#17211C]">
      {/* Clean 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-8 px-6 backdrop-blur-md bg-[#FBFCFB]/75 sm:px-10">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
        >
          <BrandMark size={28} />
          <span className="font-display text-[17px] font-bold tracking-tight text-[#17211C]">
            BIMA
          </span>
        </button>

        {/* Zone 2: 4 calm single-line nav links */}
        <nav className="hidden items-center gap-7 text-[14px] font-medium text-[#4E5D55] md:flex">
          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className="transition-colors hover:text-[#0D5C3B] whitespace-nowrap shrink-0"
          >
            Asisten
          </button>
          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="transition-colors hover:text-[#0D5C3B] whitespace-nowrap shrink-0"
          >
            Kalkulator
          </button>
          <button
            type="button"
            onClick={() => onNavigate('knowledge')}
            className="transition-colors hover:text-[#0D5C3B] whitespace-nowrap shrink-0"
          >
            Dokumen
          </button>
          <button
            type="button"
            onClick={() => onNavigate('logs')}
            className="transition-colors hover:text-[#0D5C3B] whitespace-nowrap shrink-0"
          >
            Log Anonim
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className="rounded-full bg-[#0D5C3B] px-5 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-[#09442B] whitespace-nowrap shrink-0"
          >
            Mulai Chat
          </button>
        </div>
      </header>

      {/* Main Hero â€” Soft Gemini-style centered welcome + live prompt bar */}
      <main className="flex flex-1 flex-col">
        <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 pt-12 pb-16 text-center sm:pt-16 sm:pb-20">
          <p className="mb-4 text-[13.5px] font-medium text-[#526259]">
            Asisten Digital Layanan Zakat Â· BAZNAS Kota Makassar
          </p>

          <h1 className="baznas-gradient-text font-display text-[clamp(2.2rem,5vw,3.6rem)] font-semibold leading-[1.12] tracking-[-0.025em]">
            Assalamuâ€™alaikum.
            <br />
            Ada yang bisa dibantu hari ini?
          </h1>

          <p className="mt-5 max-w-xl text-[16px] leading-[1.65] text-[#4E5D55]">
            Tanyakan informasi program resmi, syarat mustahik, atau hitung zakat Anda secara akurat bersama asisten digital BAZNAS Kota Makassar.
          </p>

          {/* Iconic Floating Soft Prompt Composer */}
          <form
            onSubmit={handleSubmit}
            className="baznas-composer-shadow mt-10 w-full max-w-[680px] rounded-[28px] border border-[#DDE5DF] bg-white px-5 pt-4 pb-3 text-left transition-all duration-200 focus-within:border-[#0D5C3B]/45"
          >
            <textarea
              ref={inputRef}
              rows={2}
              value={prompt}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Tanyakan seputar zakat, program beasiswa, atau sebutkan gaji Andaâ€¦"
              className="w-full resize-none bg-transparent text-[15.5px] leading-relaxed text-[#17211C] placeholder:text-[#7D8C84] focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F6F3] px-3 py-1.5 text-[12.5px] font-medium text-[#2F4338] transition-colors hover:bg-[#E5EFE8] hover:text-[#0D5C3B] whitespace-nowrap shrink-0"
                >
                  <Calculator className="h-3.5 w-3.5 text-[#0D5C3B]" />
                  <span>Kalkulator</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPayment()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F6F3] px-3 py-1.5 text-[12.5px] font-medium text-[#2F4338] transition-colors hover:bg-[#E5EFE8] hover:text-[#0D5C3B] whitespace-nowrap shrink-0"
                >
                  <Wallet className="h-3.5 w-3.5 text-[#0D5C3B]" />
                  <span>Bayar Zakat</span>
                </button>
              </div>

              <button
                type="submit"
                aria-label="Kirim pertanyaan"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0D5C3B] text-white transition-transform duration-150 hover:scale-[1.03] hover:bg-[#09442B]"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
            </div>
          </form>

          {/* Soft Suggested Prompt Tiles */}
          <div className="mt-6 grid w-full max-w-[760px] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STARTER_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => onStartChatWithPrompt(card.prompt)}
                  className="group flex flex-col items-start justify-between rounded-2xl bg-[#F2F6F3]/85 p-4 text-left transition-all duration-150 hover:bg-[#E7F0EA]"
                >
                  <Icon className="h-4 w-4 text-[#0D5C3B]" />
                  <div className="mt-5">
                    <p className="font-display text-[13.5px] font-semibold text-[#17211C]">
                      {card.title}
                    </p>
                    <p className="mt-1 text-[12.5px] leading-snug text-[#56655D]">
                      {card.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Quiet 3-pillar Capabilities Section (Whitespace over heavy cards) */}
        <section className="border-t border-[#E5ECE7] bg-white/75">
          <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF3EE] text-[#0D5C3B]">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h2 className="font-display text-[17px] font-semibold text-[#17211C]">
                  Jawaban Berbasis Dokumen
                </h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[#4E5D55]">
                  Setiap informasi program, SOP mustahik, dan ketentuan zakat dirujuk langsung dari dokumen resmi lengkap dengan halaman sumbernya.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('knowledge')}
                  className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#0D5C3B] transition-colors hover:text-[#09442B]"
                >
                  <span>Lihat Arsip Dokumen</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF3EE] text-[#0D5C3B]">
                  <Calculator className="h-5 w-5" />
                </div>
                <h2 className="font-display text-[17px] font-semibold text-[#17211C]">
                  Kalkulator Tervalidasi
                </h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[#4E5D55]">
                  Perhitungan Zakat Fitrah, Penghasilan, Emas, Tabungan, dan Perdagangan dieksekusi dengan rumus baku di backend agar tetap akurat.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#0D5C3B] transition-colors hover:text-[#09442B]"
                >
                  <span>Buka Kalkulator Zakat</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF3EE] text-[#0D5C3B]">
                  <Lock className="h-5 w-5" />
                </div>
                <h2 className="font-display text-[17px] font-semibold text-[#17211C]">
                  Privasi & Eskalasi Aman
                </h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[#4E5D55]">
                  Log percakapan disamarkan tanpa data pribadi sesuai UU PDP. Untuk kasus khusus seperti zakat warisan, Anda diarahkan langsung ke admin.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('logs')}
                  className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#0D5C3B] transition-colors hover:text-[#09442B]"
                >
                  <span>Tinjau Log Anonim</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Serene Footer */}
      <footer className="border-t border-[#E5ECE7] bg-white px-6 py-7 sm:px-10">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 text-[13px] text-[#5C6B63] sm:flex-row sm:items-center">
          <div>
            <p className="font-medium text-[#17211C]">
              BAZNAS Kota Makassar â€” Prototipe Asisten Digital BAZNAS AI Assistant
            </p>
            <p className="mt-0.5">
              Jl. Teduh Bersinar No. 5, Rappocini, Makassar Â· Seninâ€“Jumat, 08.00â€“16.00 WITA
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/api/download-doc"
              download="Panduan_Fitur_BAZNAS_AI_Assistant.docx"
              className="inline-flex items-center gap-2 rounded-full border border-[#D4DFD8] bg-white px-4 py-2 text-[13px] font-medium text-[#17211C] transition-colors hover:bg-[#F2F6F3] whitespace-nowrap shrink-0"
            >
              <FileDown className="h-4 w-4 text-[#0D5C3B]" />
              <span>Unduh Dokumentasi (DOCX)</span>
            </a>

            <a
              href="https://wa.me/6281144401234?text=Assalamu%27alaikum%20Admin%20BAZNAS%20Kota%20Makassar%2C%20saya%20memerlukan%20informasi%20layanan%20zakat."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#D4DFD8] bg-white px-4 py-2 text-[13px] font-medium text-[#17211C] transition-colors hover:bg-[#F2F6F3] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-4 w-4 text-[#0D5C3B]" />
              <span>Hubungi Admin</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

