'use client';

import { useEffect, useMemo, useState } from 'react';
import { FileText, MessageSquare, Search } from 'lucide-react';
import type { KnowledgeDocument } from '@/types';

interface KnowledgeViewProps {
  initialDocId?: string | null;
  onAskAboutDoc: (prompt: string) => void;
}

const CATEGORIES = [
  'Semua',
  'Program',
  'Layanan & SOP',
  'Fatwa & Zakat',
  'Pembayaran',
  'FAQ',
] as const;

export function KnowledgeView({
  initialDocId,
  onAskAboutDoc,
}: KnowledgeViewProps) {
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Semua');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/knowledge');
        const data = await res.json();
        if (!active) return;
        const docs: KnowledgeDocument[] = data.documents ?? [];
        setDocuments(docs);
        if (initialDocId && docs.some((d) => d.id === initialDocId)) {
          setSelectedId(initialDocId);
        } else if (docs[0]) {
          setSelectedId(docs[0].id);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [initialDocId]);

  const resolvedSelectedId = useMemo(() => {
    if (initialDocId && documents.some((d) => d.id === initialDocId)) return initialDocId;
    if (selectedId && documents.some((d) => d.id === selectedId)) return selectedId;
    return documents[0]?.id ?? '';
  }, [initialDocId, documents, selectedId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((doc) => {
      const catMatch = category === 'Semua' || doc.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.code.toLowerCase().includes(q) ||
        doc.chunks.some(
          (c) =>
            c.section.toLowerCase().includes(q) ||
            c.content.toLowerCase().includes(q)
        )
      );
    });
  }, [documents, query, category]);

  const activeDoc =
    filtered.find((d) => d.id === resolvedSelectedId) ?? filtered[0] ?? null;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-[26px] font-semibold tracking-tight text-[#151D19]">
              Basis Pengetahuan Resmi
            </h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[#4E5B54]">
              Arsip dokumen sumber yang digunakan BIMA untuk menjawab pertanyaan layanan secara terverifikasi (RAG) lengkap dengan rujukan halaman.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6C7A72]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari dokumen atau pasalâ€¦"
              className="w-full rounded-lg border border-[#CFD8D2] bg-white py-2 pr-3 pl-9 text-[14px] text-[#151D19] placeholder:text-[#7A8780] focus:border-[#0D5C3B] focus:outline-none"
            />
          </div>
        </div>

        {/* Filter bar */}
        <div className="mt-5 flex flex-wrap items-center gap-1.5 border-b border-[#DFE4E0] pb-4">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0D5C3B] text-white'
                    : 'bg-[#EEF1EE] text-[#4E5B54] hover:bg-[#E2E7E3] hover:text-[#151D19]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-4">
              {[1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="h-24 animate-pulse rounded-xl bg-[#E8ECE9]"
                />
              ))}
            </div>
            <div className="h-80 animate-pulse rounded-xl bg-[#E8ECE9] lg:col-span-8" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[#DCE2DE] bg-white p-10 text-center">
            <p className="font-display text-[16px] font-semibold text-[#151D19]">
              Dokumen tidak ditemukan
            </p>
            <p className="mt-1 text-[14px] text-[#526059]">
              Coba kata kunci lain atau ubah kategori filter.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Document List */}
            <div className="space-y-2.5 lg:col-span-4">
              {filtered.map((doc) => {
                const isSelected = activeDoc?.id === doc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedId(doc.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-[#0D5C3B]/50 bg-[#ECF4EF]/65'
                        : 'border-[#DCE2DE] bg-white hover:border-[#C0CBC4]'
                    }`}
                  >
                    <p className="font-mono text-[11px] text-[#6C7A72]">
                      {doc.code}
                    </p>
                    <h3 className="mt-1 font-display text-[14.5px] font-semibold leading-snug text-[#151D19]">
                      {doc.title}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#526059]">
                      <span>{doc.category}</span>
                      <span aria-hidden="true">Â·</span>
                      <span className="tabular-nums">{doc.pages} hlm</span>
                      <span aria-hidden="true">Â·</span>
                      <span className="tabular-nums">{doc.chunks.length} segmen</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Reader pane */}
            {activeDoc && (
              <div className="rounded-xl border border-[#DCE2DE] bg-white p-6 sm:p-7 lg:col-span-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7ECE9] pb-5">
                  <div>
                    <p className="font-mono text-[12px] text-[#6C7A72]">
                      {activeDoc.code} Â· Diperbarui {activeDoc.updatedAt}
                    </p>
                    <h3 className="mt-1 font-display text-[21px] font-semibold leading-snug text-[#151D19]">
                      {activeDoc.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#4E5B54]">
                      {activeDoc.summary}
                    </p>
                    <p className="mt-2 text-[12.5px] text-[#5C6B63]">
                      Otoritas: {activeDoc.authority}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onAskAboutDoc(
                        `Ringkas poin penting dari dokumen ${activeDoc.title}.`
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0D5C3B] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#09442B] whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>Tanyakan ke Asisten</span>
                  </button>
                </div>

                {/* Indexed Chunks */}
                <div className="mt-6 space-y-6">
                  {activeDoc.chunks.map((chunk, idx) => (
                    <article
                      key={chunk.id}
                      className="border-b border-[#EFF3F0] pb-6 last:border-b-0 last:pb-0"
                    >
                      <div className="mb-2 flex items-baseline justify-between gap-4">
                        <h4 className="inline-flex items-center gap-2 font-display text-[15.5px] font-semibold text-[#151D19]">
                          <FileText className="h-4 w-4 shrink-0 text-[#0D5C3B]" />
                          <span>
                            {String(idx + 1).padStart(2, '0')}. {chunk.section}
                          </span>
                        </h4>
                        <span className="font-mono text-[12px] text-[#6C7A72] whitespace-nowrap shrink-0 tabular-nums">
                          hlm. {chunk.page}
                        </span>
                      </div>
                      <p className="max-w-[68ch] text-[14.5px] leading-[1.72] text-[#26332C]">
                        {chunk.content}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}



