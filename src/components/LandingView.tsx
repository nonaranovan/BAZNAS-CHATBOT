'use client';

import { useRef, useState } from 'react';
import {
  ArrowUp,
  Calculator,
  FileCheck2,
  GraduationCap,
  MessageCircle,
  Scale,
  Wallet,
} from 'lucide-react';

interface LandingViewProps {
  onStartChatWithPrompt: (prompt: string) => void;
  onNavigate: (view: 'chat' | 'calculator') => void;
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


      {/* Main Hero â€” Soft Gemini-style centered welcome + live prompt bar */}
      <main className="flex flex-1 flex-col">
        <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 pt-12 pb-16 text-center sm:pt-16 sm:pb-20">
          <p className="mb-4 text-[13.5px] font-medium text-[#526259]">
            Asisten Digital Layanan Zakat BAZNAS Kota Makassar
          </p>

          <h1 className="baznas-gradient-text font-display text-[clamp(2.2rem,5vw,3.6rem)] font-semibold leading-[1.12] tracking-[-0.025em]">
            Assalamu&apos;alaikum.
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
      </main>

      {/* Serene Footer */}
      <footer className="border-t border-[#E5ECE7] bg-white px-6 py-7 sm:px-10">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 text-[13px] text-[#5C6B63] sm:flex-row sm:items-center">
          <div>
            <p className="font-medium text-[#17211C]">
              BAZNAS Kota Makassar Prototipe Asisten Digital BAZNAS AI Assistant
            </p>
            <p className="mt-0.5">
              Jl. Teduh Bersinar No. 5, Rappocini, Makassar, Senin-Jumat, 08.00-6.00 WITA
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
