"use client";
import { useLang } from "@/lib/i18n";

export function FloatingSupport() {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3">
      <a href="https://wa.me/94724389699?text=Hi%20C%20TOPUP%20-%20I%20need%20help%20with%20my%20order" target="_blank" rel="noopener"
        className="h-14 w-14 rounded-full bg-[#25D366] flex items-center justify-center shadow-xl hover:scale-105 transition neon-glow-blue group"
        aria-label="WhatsApp Support">
        <span className="text-white font-black text-xl">W</span>
        <span className="absolute right-[60px] bg-black text-white text-xs font-bold px-3 py-2 rounded-full whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none">WhatsApp</span>
      </a>
      <a href="https://t.me/ctopup_support" target="_blank" rel="noopener"
        className="h-14 w-14 rounded-full bg-[#229ED9] flex items-center justify-center shadow-xl hover:scale-105 transition"
        aria-label="Telegram Support">
        <span className="text-white font-black text-xl">T</span>
      </a>
    </div>
  );
}
