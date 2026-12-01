"use client";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { Copy } from "lucide-react";
import { BANK_DETAILS, BINANCE_PAY } from "@/lib/data";
import { useState } from "react";

export function Footer() {
  const { t, locale } = useLang();
  const [copied, setCopied] = useState<string | null>(null);
  const doCopy = (txt: string, id: string) => {
    navigator.clipboard.writeText(txt);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <footer className="border-t border-white/10 bg-[#080114] mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-9 w-9 rounded-xl bg-brand-gradient flex items-center justify-center font-black text-white">C</div>
              <span className="font-black tracking-widest text-white">C TOPUP</span>
            </div>
            <p className="text-sm text-white/60 leading-relaxed">{t.footer.tagline}<br/>Free Fire Diamond Top-Up • Sri Lanka<br/><span className="text-white/40">WhatsApp: +94 72 438 9699</span></p>
            <div className="flex gap-2 mt-4">
              <a href="https://wa.me/94724389699" target="_blank" rel="noopener" className="h-9 w-9 rounded-full bg-[#25D366] flex items-center justify-center text-white font-bold text-sm">W</a>
              <a href="https://t.me/ctopup_support" target="_blank" rel="noopener" className="h-9 w-9 rounded-full bg-[#229ED9] flex items-center justify-center text-white font-bold text-sm">T</a>
            </div>
            <div className="mt-4 text-xs text-white/40">Not affiliated with Garena. Free Fire is a trademark of Garena.</div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 text-sm tracking-widest uppercase">{t.footer.quick}</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/" className="hover:text-white">{t.nav.home}</Link></li>
              <li><Link href="/topup" className="hover:text-white">{t.nav.topup}</Link></li>
              <li><Link href="/track" className="hover:text-white">{t.nav.track}</Link></li>
              <li><Link href="/contact" className="hover:text-white">{t.nav.contact}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 text-sm tracking-widest uppercase">Payment Method💸</h4>
            <div className="space-y-3 text-sm">
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="text-xs font-bold tracking-widest text-white/50 uppercase mb-1">🏛️ Bank</div>
                <div className="text-white font-bold">{BANK_DETAILS.bankName}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-mono font-bold text-white tracking-widest">{BANK_DETAILS.accountNumber}</span>
                  <button onClick={() => doCopy(BANK_DETAILS.accountNumber, "bank")} className="h-6 w-6 rounded bg-white/10 flex items-center justify-center hover:bg-white/20 transition">
                    <Copy size={10} className="text-white/60" />
                  </button>
                  {copied === "bank" && <span className="text-[11px] text-emerald-400">Copied!</span>}
                </div>
                <div className="text-xs text-white/60">{BANK_DETAILS.branch} — {BANK_DETAILS.accountHolder}</div>
              </div>
              <div className="rounded-xl bg-[#F3BA2F]/10 border border-[#F3BA2F]/20 p-3">
                <div className="text-xs font-bold tracking-widest text-[#F3BA2F]/80 uppercase mb-1">🪙 Binance Pay</div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-white tracking-widest">{BINANCE_PAY.paymentId}</span>
                  <button onClick={() => doCopy(BINANCE_PAY.paymentId, "binance")} className="h-6 w-6 rounded bg-white/10 flex items-center justify-center hover:bg-white/20 transition">
                    <Copy size={10} className="text-white/60" />
                  </button>
                  {copied === "binance" && <span className="text-[11px] text-emerald-400">Copied!</span>}
                </div>
                <div className="text-xs text-white/50">Binance Pay ID</div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 text-sm tracking-widest uppercase">{t.footer.legal}</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/terms" className="hover:text-white">{t.footer.terms}</Link></li>
              <li><Link href="/privacy" className="hover:text-white">{t.footer.privacy}</Link></li>
              <li><Link href="/refund" className="hover:text-white">{t.footer.refund}</Link></li>
              <li className="text-white/40 text-xs pt-2">Secure • UID Only • No Password</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/40">
          <span>© ᴄʟᴏɴᴇツ • 2026 C TOPUP — {t.footer.rights}</span>
          <span className="flex items-center gap-2">Made with <span className="text-[#a78bfa]">♥</span> for Sri Lankan Gamers • LKR • SI / EN</span>
        </div>
      </div>
    </footer>
  );
}
