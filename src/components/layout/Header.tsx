"use client";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { ShoppingBag, Search, Menu, X, Globe, Shield, User } from "lucide-react";
import { useState } from "react";

export function Header() {
  const { locale, setLocale, t } = useLang();
  const [mobileOpen, setMobileOpen] = useState(false);

  const nav = [
    { href: "/", label: t.nav.home },
    { href: "/topup", label: t.nav.topup },
    { href: "/track", label: t.nav.track },
    { href: "/contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-50 glass-strong border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="h-9 w-9 rounded-xl bg-brand-gradient flex items-center justify-center font-black text-white text-lg neon-glow">C</div>
            <div className="leading-tight">
              <div className="font-black tracking-widest text-white text-[15px]">C TOPUP</div>
              <div className="text-[10px] tracking-[0.18em] text-[#a78bfa] -mt-1">TRUSTED STORE</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {nav.map(i => (
              <Link key={i.href} href={i.href} className="px-3 py-2 rounded-lg text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition">
                {i.label}
              </Link>
            ))}
            <Link href="/orders" className="px-3 py-2 rounded-lg text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition">
              {t.nav.orders}
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {/* Language switcher */}
            <div className="hidden sm:flex items-center rounded-full bg-white/10 p-1 border border-white/10">
              <button onClick={() => setLocale("si")} className={`px-3 py-1 rounded-full text-xs font-bold transition ${locale === "si" ? "bg-white text-[#1e1b4b]" : "text-white/70 hover:text-white"}`}>සිංහල</button>
              <button onClick={() => setLocale("en")} className={`px-3 py-1 rounded-full text-xs font-bold transition ${locale === "en" ? "bg-white text-[#1e1b4b]" : "text-white/70 hover:text-white"}`}>EN</button>
            </div>

            <Link href="/login" className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-semibold px-4 py-2 border border-white/10 transition">
              <User size={16} /> {t.nav.login}
            </Link>
            <Link href="/admin" className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-brand-gradient text-white text-xs font-bold px-3 py-2 neon-glow">
              <Shield size={14} /> {t.nav.admin}
            </Link>

            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg bg-white/10 text-white">
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-1 border-t border-white/10 mt-2 pt-3">
            {nav.map(i => (
              <Link key={i.href} href={i.href} onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-lg text-white/90 hover:bg-white/10 font-medium">
                {i.label}
              </Link>
            ))}
            <Link href="/orders" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-lg text-white/90 hover:bg-white/10 font-medium">{t.nav.orders}</Link>
            <div className="flex gap-2 pt-2">
              <button onClick={() => setLocale("si")} className={`flex-1 py-2 rounded-lg text-sm font-bold border ${locale==="si"?"bg-white text-black border-white":"bg-white/10 text-white border-white/20"}`}>සිංහල</button>
              <button onClick={() => setLocale("en")} className={`flex-1 py-2 rounded-lg text-sm font-bold border ${locale==="en"?"bg-white text-black border-white":"bg-white/10 text-white border-white/20"}`}>English</button>
            </div>
            <Link href="/login" onClick={() => setMobileOpen(false)} className="block text-center py-2.5 rounded-lg bg-brand-gradient text-white font-bold mt-2">{t.nav.login} / {t.nav.register}</Link>
          </div>
        )}
      </div>
    </header>
  );
}
