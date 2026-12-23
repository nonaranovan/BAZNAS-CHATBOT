import { Mail, MapPin, MessageCircle, Clock } from 'lucide-react';
import type { HandoffInfo } from '@/types';

interface HandoffCardProps {
  handoff: HandoffInfo;
}

export function HandoffCard({ handoff }: HandoffCardProps) {
  return (
    <div className="mt-4 rounded-2xl bg-[#F4F7F5] p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2">
        <h4 className="font-display text-[15px] font-semibold text-[#17211C]">
          Lanjutkan Konsultasi dengan Admin & Tim Syariah
        </h4>
        <span className="text-[12px] font-medium text-[#8A6518]">
          {handoff.category}
        </span>
      </div>

      <p className="text-[13.5px] leading-relaxed text-[#35423B]">
        {handoff.reason}
      </p>

      <div className="mt-4 flex flex-wrap gap-2.5">
        <a
          href={handoff.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#0D5C3B] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#09442B] whitespace-nowrap shrink-0"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Hubungi via WhatsApp</span>
        </a>

        <a
          href={`mailto:${handoff.email}?subject=${encodeURIComponent(
            `Konsultasi BAZNAS Makassar â€” ${handoff.category}`
          )}`}
          className="inline-flex items-center gap-2 rounded-full border border-[#D4DFD8] bg-white px-4 py-2 text-[13px] font-medium text-[#17211C] transition-colors hover:bg-[#ECF3EE] whitespace-nowrap shrink-0"
        >
          <Mail className="h-4 w-4 text-[#4E5D55]" />
          <span>{handoff.email}</span>
        </a>
      </div>

      <div className="mt-4 flex flex-col gap-1.5 border-t border-[#E2E9E4] pt-3 text-[12.5px] text-[#526059] sm:flex-row sm:items-center sm:gap-5">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6E7D75]" />
          <span>{handoff.officeAddress}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
          <Clock className="h-3.5 w-3.5 shrink-0 text-[#6E7D75]" />
          <span>{handoff.officeHours}</span>
        </span>
      </div>
    </div>
  );
}

