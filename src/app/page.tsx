"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, BookOpen, Calculator, Home as HomeIcon, Menu, MessageCircle, MessageSquare, PanelLeftClose, Plus, Trash2, X } from "lucide-react";
import type { ChatMessage, ChatThread, PaymentSheetData } from "@/types";
import { BrandMark } from "@/components/BrandMark";
import { CalculatorView } from "@/components/CalculatorView";
import { ChatView } from "@/components/ChatView";
import { KnowledgeView } from "@/components/KnowledgeView";
import { LandingView } from "@/components/LandingView";
import { LogsView } from "@/components/LogsView";
import { PaymentModal } from "@/components/PaymentModal";

type AppView = "landing" | "chat" | "calculator" | "knowledge" | "logs";

const UTILITY_NAV: Array<{ id: Exclude<AppView, "landing" | "chat">; label: string; pageTitle: string; icon: typeof Calculator; }> = [
  { id: "calculator", label: "Kalkulator Zakat", pageTitle: "Kalkulator Zakat", icon: Calculator },
  { id: "knowledge", label: "Basis Pengetahuan", pageTitle: "Basis Pengetahuan", icon: BookOpen },
  { id: "logs", label: "Log Anonim", pageTitle: "Log Anonim", icon: Activity },
];

const THREADS_STORAGE_KEY = "baznas_ai_threads_v1";

function makeThreadTitle(text: string): string {
  const clean = text.trim().replace(/\s+/g, " ");
  return clean.length > 36 ? `${clean.slice(0, 36).trim()}...` : clean;
}

export default function Home() {
  const [activeView, setActiveView] = useState<AppView>("landing");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [threads, setThreads] = useState<ChatThread[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem(THREADS_STORAGE_KEY);
      if (saved) { const parsed = JSON.parse(saved); if (Array.isArray(parsed)) return parsed; }
    } catch {}
    return [];
  });
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  const [logRefreshToken, setLogRefreshToken] = useState(0);
  const [focusedDocId, setFocusedDocId] = useState<string | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentData, setPaymentData] = useState<PaymentSheetData | null>(null);

  const threadsRef = useRef<ChatThread[]>(threads);
  useEffect(() => { threadsRef.current = threads; try { localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads.slice(0, 24))); } catch {} }, [threads]);

  const activeThread = useMemo(() => threads.find((t) => t.id === activeThreadId) ?? null, [threads, activeThreadId]);
  const activeMessages = activeThread?.messages ?? [];

  const handleNewChat = useCallback(() => { setActiveThreadId(null); setActiveView("chat"); setMobileMenuOpen(false); }, []);
  const handleSelectThread = useCallback((id: string) => { setActiveThreadId(id); setActiveView("chat"); setMobileMenuOpen(false); }, []);
  const handleDeleteThread = useCallback((e: React.MouseEvent, id: string) => { e.stopPropagation(); setThreads((prev) => prev.filter((t) => t.id !== id)); if (activeThreadId === id) setActiveThreadId(null); }, [activeThreadId]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    let targetThreadId = activeThreadId;
    const nowIso = new Date().toISOString();
    const userMsg: ChatMessage = { id: `user-${Date.now()}`, role: "user", content: trimmed, timestamp: nowIso };
    let historyPayload: Array<{ role: "user" | "assistant"; content: string }> = [];

    if (!targetThreadId || !threadsRef.current.some((t) => t.id === targetThreadId)) {
      targetThreadId = `thread-${Date.now()}`;
      const newThread: ChatThread = { id: targetThreadId, title: makeThreadTitle(trimmed), updatedAt: nowIso, messages: [userMsg] };
      setThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(targetThreadId);
    } else {
      const existing = threadsRef.current.find((t) => t.id === targetThreadId);
      historyPayload = (existing?.messages ?? []).filter((m) => !m.isError).slice(-8).map((m) => ({ role: m.role, content: m.content }));
      setThreads((prev) => prev.map((t) => t.id === targetThreadId ? { ...t, updatedAt: nowIso, messages: [...t.messages, userMsg] } : t).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    }

    setActiveView("chat"); setMobileMenuOpen(false); setIsChatLoading(true); setLoadingStage("Mencari rujukan di dokumen resmi BAZNAS Makassar...");
    const appendAssistantMessage = (assistantMsg: ChatMessage) => {
      setThreads((prev) => prev.map((t) => t.id === targetThreadId ? { ...t, updatedAt: assistantMsg.timestamp, messages: [...t.messages, assistantMsg] } : t));
    };

    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: trimmed, history: historyPayload }) });
      if (!res.ok) { const errBody = await res.json().catch(() => null); throw new Error(errBody?.error || "Gagal menghubungi layanan asisten. Silakan coba lagi."); }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("text/event-stream") || !res.body) throw new Error("Respons server tidak menggunakan format aliran SSE yang diharapkan.");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = ""; let receivedResult = false;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n"); buffer = chunks.pop() ?? "";
        for (const chunk of chunks) {
          const lines = chunk.split("\n"); let eventName = "message"; let dataRaw = "";
          for (const line of lines) { if (line.startsWith("event:")) eventName = line.slice(6).trim(); else if (line.startsWith("data:")) dataRaw += line.slice(5).trim(); }
          if (!dataRaw) continue;
          const payload = JSON.parse(dataRaw);
          if (eventName === "stage") { setLoadingStage(payload.label || "Memproses..."); }
          else if (eventName === "result") {
            receivedResult = true;
            appendAssistantMessage({ id: `asst-${Date.now()}`, role: "assistant", content: payload.reply, timestamp: new Date().toISOString(), citations: payload.citations, zakatResult: payload.zakatResult ?? undefined, handoff: payload.handoff ?? undefined, outOfScope: payload.outOfScope, topic: payload.topic, logId: payload.logId, feedback: null });
            setLogRefreshToken((n) => n + 1);
          } else if (eventName === "error") { throw new Error(payload.error || "Terjadi gangguan pada layanan AI."); }
        }
      }
      if (!receivedResult) throw new Error("Aliran respons selesai tanpa hasil. Silakan ulangi pertanyaan.");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Maaf, terjadi gangguan saat memproses pertanyaan Anda.";
      appendAssistantMessage({ id: `err-${Date.now()}`, role: "assistant", content: msg, timestamp: new Date().toISOString(), isError: true });
    } finally { setIsChatLoading(false); setLoadingStage(""); }
  }, [activeThreadId]);

  async function handleFeedback(messageId: string, logId: string, feedback: "up" | "down") {
    setThreads((prev) => prev.map((t) => t.id === activeThreadId ? { ...t, messages: t.messages.map((m) => m.id === messageId ? { ...m, feedback } : m) } : t));
    try { await fetch("/api/logs/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ logId, feedback }) }); setLogRefreshToken((n) => n + 1); } catch {}
  }

  function handleOpenPayment(data?: PaymentSheetData) { setPaymentData(data ?? { zakatTypeLabel: "Zakat Penghasilan", amount: 300000 }); setPaymentModalOpen(true); }
  function handleOpenDocument(docId: string) { setFocusedDocId(docId); setActiveView("knowledge"); }

  if (activeView === "landing") {
    return (<>
      <LandingView onStartChatWithPrompt={(text) => sendMessage(text)} onNavigate={(view) => setActiveView(view === "chat" ? "chat" : view)} onOpenPayment={handleOpenPayment} />
      <PaymentModal isOpen={paymentModalOpen} initialData={paymentData} onClose={() => setPaymentModalOpen(false)} />
    </>);
  }

  const activeTitle = activeView === "chat" ? (activeThread?.title || "Asisten BAZNAS") : (UTILITY_NAV.find((n) => n.id === activeView)?.pageTitle || "BAZNAS AI Assistant");

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#FBFCFB] text-[#17211C]">
      {mobileMenuOpen && <div className="fixed inset-0 z-30 bg-[#121A16]/35 backdrop-blur-[1px] lg:hidden" onClick={() => setMobileMenuOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-[#F2F6F3] transition-all duration-200 lg:static ${mobileMenuOpen ? "w-[272px] translate-x-0 shadow-xl" : sidebarOpen ? "w-[268px] -translate-x-full lg:translate-x-0" : "w-0 -translate-x-full overflow-hidden lg:w-0 lg:translate-x-0"}`}>
        <div className="flex h-14 shrink-0 items-center justify-between px-4">
          <button type="button" onClick={() => { setActiveView("landing"); setMobileMenuOpen(false); }} className="flex items-center gap-2 rounded-lg px-1 py-1 text-left transition-colors hover:bg-[#E5EEE8]" title="Kembali ke Beranda">
            <BrandMark size={24} /><span className="font-display text-[15px] font-bold tracking-tight text-[#17211C]">BAZNAS AI</span>
          </button>
          <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Sembunyikan sidebar" className="hidden rounded-full p-2 text-[#4E5D55] transition-colors hover:bg-[#E5EEE8] hover:text-[#17211C] lg:inline-flex"><PanelLeftClose className="h-4 w-4" /></button>
          <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Tutup menu" className="rounded-full p-2 text-[#4E5D55] hover:bg-[#E5EEE8] lg:hidden"><X className="h-4 w-4" /></button>
        </div>
        <div className="px-3 pt-1 pb-3">
          <button type="button" onClick={handleNewChat} className="flex w-full items-center gap-2.5 rounded-full bg-[#E3EDE6] px-4 py-2.5 text-[13.5px] font-medium text-[#17211C] transition-colors hover:bg-[#D7E6DC] whitespace-nowrap"><Plus className="h-4 w-4 text-[#0D5C3B]" /><span>Percakapan baru</span></button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-1">
          <p className="px-3 pb-2 text-[12px] font-medium text-[#5F6E66]">Riwayat</p>
          {threads.length === 0 ? <p className="px-3 py-2 text-[12.5px] leading-relaxed text-[#728279]">Percakapan Anda akan muncul di sini secara lokal pada perangkat ini.</p> : (
            <ul className="space-y-0.5">{threads.map((thread) => { const isSelected = activeView === "chat" && thread.id === activeThreadId; return (
              <li key={thread.id} className="group relative">
                <button type="button" onClick={() => handleSelectThread(thread.id)} className={`flex w-full items-center gap-2.5 rounded-full py-2 pr-8 pl-3 text-left text-[13.5px] transition-colors ${isSelected ? "bg-[#DDEAE1] font-medium text-[#0D5C3B]" : "text-[#2D3B33] hover:bg-[#E7F0EA]"}`}>
                  <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-75" /><span className="truncate">{thread.title}</span>
                </button>
                <button type="button" onClick={(e) => handleDeleteThread(e, thread.id)} aria-label="Hapus percakapan" className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-[#6E7D75] opacity-0 transition-opacity hover:bg-[#D3E1D8] hover:text-[#8E2A22] group-hover:opacity-100 focus:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
              </li>
            ); })}</ul>
          )}
        </div>
        <div className="space-y-0.5 border-t border-[#E1E9E3] p-3">
          {UTILITY_NAV.map((item) => { const Icon = item.icon; const active = activeView === item.id; return (
            <button key={item.id} type="button" onClick={() => { setActiveView(item.id); setMobileMenuOpen(false); }} className={`flex w-full items-center gap-3 rounded-full px-3 py-2 text-[13.5px] font-medium transition-colors whitespace-nowrap ${active ? "bg-[#DDEAE1] text-[#0D5C3B]" : "text-[#3B4A42] hover:bg-[#E7F0EA] hover:text-[#17211C]"}`}>
              <Icon className="h-4 w-4 shrink-0" /><span>{item.label}</span>
            </button>
          ); })}
          <button type="button" onClick={() => { setActiveView("landing"); setMobileMenuOpen(false); }} className="flex w-full items-center gap-3 rounded-full px-3 py-2 text-[13.5px] font-medium text-[#3B4A42] transition-colors hover:bg-[#E7F0EA] hover:text-[#17211C] whitespace-nowrap"><HomeIcon className="h-4 w-4 shrink-0" /><span>Beranda</span></button>
          <a href="https://wa.me/6281144401234?text=Assalamu%27alaikum%20Admin%20BAZNAS%20Kota%20Makassar%2C%20saya%20memerlukan%20informasi%20layanan%20zakat." target="_blank" rel="noopener noreferrer" className="flex w-full items-center gap-3 rounded-full px-3 py-2 text-[13.5px] font-medium text-[#3B4A42] transition-colors hover:bg-[#E7F0EA] hover:text-[#0D5C3B] whitespace-nowrap"><MessageCircle className="h-4 w-4 shrink-0 text-[#0D5C3B]" /><span>Hubungi Admin</span></a>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#FBFCFB]">
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {!sidebarOpen && <button type="button" onClick={() => setSidebarOpen(true)} aria-label="Tampilkan sidebar" className="hidden rounded-full p-2 text-[#4E5D55] transition-colors hover:bg-[#EEF3F0] hover:text-[#17211C] lg:inline-flex"><Menu className="h-5 w-5" /></button>}
            <button type="button" onClick={() => setMobileMenuOpen(true)} aria-label="Buka menu" className="rounded-full p-2 text-[#4E5D55] hover:bg-[#EEF3F0] lg:hidden"><Menu className="h-5 w-5" /></button>
            <div className="min-w-0"><h1 className="truncate font-display text-[15.5px] font-semibold text-[#17211C]">{activeTitle}</h1>{activeView === "chat" && <p className="hidden text-[11.5px] text-[#6E7D75] sm:block">BAZNAS Kota Makassar</p>}</div>
          </div>
          <button type="button" onClick={() => handleOpenPayment()} className="rounded-full bg-[#0D5C3B] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#09442B] whitespace-nowrap shrink-0">Bayar Zakat</button>
        </header>
        <main className="min-h-0 flex-1 overflow-hidden">
          {activeView === "chat" && <ChatView messages={activeMessages} isLoading={isChatLoading} loadingStage={loadingStage} onSendMessage={sendMessage} onFeedback={handleFeedback} onOpenPayment={handleOpenPayment} onOpenCalculator={() => setActiveView("calculator")} onOpenDocument={handleOpenDocument} />}
          {activeView === "calculator" && <CalculatorView onPay={handleOpenPayment} onAskAssistant={sendMessage} />}
          {activeView === "knowledge" && <KnowledgeView initialDocId={focusedDocId} onAskAboutDoc={sendMessage} />}
          {activeView === "logs" && <LogsView refreshToken={logRefreshToken} onStartChat={handleNewChat} />}
        </main>
      </div>

      <PaymentModal isOpen={paymentModalOpen} initialData={paymentData} onClose={() => setPaymentModalOpen(false)} />
    </div>
  );
}
