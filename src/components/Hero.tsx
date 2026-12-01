"use client";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { Zap, ShieldCheck, Clock3, Users, ArrowRight, Sparkles, Gamepad2 } from "lucide-react";

export function Hero() {
  const { t, locale } = useLang();
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-brand-dark" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#5b21b6]/25 via-transparent to-[#00d9ff]/15" />
      <div className="absolute -top-32 -right-32 h-[560px] w-[560px] rounded-full bg-[#7c3aed]/20 blur-[90px]" />
      <div className="absolute -bottom-32 -left-32 h-[420px] w-[420px] rounded-full bg-[#00d9ff]/12 blur-[80px]" />

      {/* TharuStore-style Banner */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        <div className="relative rounded-[20px] overflow-hidden border border-white/10 shadow-2xl">
          <img src="/images/ff-hero.png" alt="Free Fire Banner" className="w-full h-[180px] sm:h-[240px] lg:h-[280px] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05010d] via-[#05010d]/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#5b21b6]/60 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur border border-white/20 px-3 py-1 text-xs font-bold text-white">
              <span className="h-2 w-2 rounded-full bg-[#00ff88] animate-pulse shadow-[0_0_8px_#00ff88]" />
              {locale === "si" ? "ශ්‍රී ලංකාවේ #1 Free Fire Store" : "Sri Lanka's #1 Free Fire Store"}
              <Sparkles size={12} className="text-[#ffd700]" />
            </div>
            <h1 className="mt-3 text-2xl sm:text-4xl font-black leading-tight text-white drop-shadow-lg">
              {locale === "si" ? "Free Fire Diamonds" : "Free Fire Diamonds"} <span className="text-gradient"> {locale === "si" ? "ක්ෂණිකව" : "Instant"}</span>
            </h1>
            <p className="mt-1 text-sm sm:text-[15px] text-white/80 max-w-xl">{locale === "si" ? "UID එකෙන් පමණයි — ලාබම මිල, තත්පර 2 Delivery, 100% Secure" : "UID Only — Cheapest Price, 2-Second Delivery, 100% Secure"}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/topup" className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-6 py-2.5 text-sm font-black text-white neon-glow hover:opacity-95 transition">
                {t.hero.cta} <ArrowRight size={16} />
              </Link>
              <a href="#games" className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur border border-white/20 px-6 py-2.5 text-sm font-bold text-white hover:bg-white/25 transition">
                <Gamepad2 size={16} /> {locale === "si" ? "Games බලන්න" : "View Games"}
              </a>
            </div>
          </div>
          <div className="absolute top-4 right-4 hidden sm:flex glass rounded-full px-3 py-1.5 items-center gap-1.5 text-xs font-bold text-white border border-white/15">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" /> {locale === "si" ? "Online • Auto" : "Online • Auto"}
          </div>
        </div>
      </div>

      {/* Game Selection like TharuStore */}
      <div id="games" className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl sm:text-2xl font-black text-white">{locale === "si" ? "Select your Game to Top up" : "Select your Game to Top up"}</h2>
          <span className="text-xs font-bold tracking-widest text-white/40 uppercase">C TOPUP • SRI LANKA</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Free Fire SG — main like TharuStore */}
          <Link href="/topup" className="group relative rounded-[20px] overflow-hidden border border-white/10 bg-white/5 hover:bg-white/10 hover:border-[#7c3aed]/40 transition-all hover:scale-[1.02] shadow-xl">
            <div className="relative h-48 overflow-hidden">
              <img src="/images/ff-characters.png" alt="Free Fire SG" className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute top-3 left-3 bg-[#00ff88] text-black text-[11px] font-black px-2.5 py-1 rounded-full">● SG SERVER • MOST POPULAR</div>
              <div className="absolute top-3 right-3 h-8 w-8 rounded-xl bg-brand-gradient flex items-center justify-center text-white font-black">C</div>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-black text-white leading-none">Free Fire SG</div>
                  <div className="text-xs text-white/50 mt-1">UID Top-Up • Diamonds • Membership</div>
                </div>
                <span className="rounded-full bg-brand-gradient text-white text-xs font-black px-4 py-2 group-hover:opacity-90 transition">Top Up →</span>
              </div>
              <div className="mt-3 flex gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold bg-white/10 border border-white/10 text-white/70 px-2 py-1 rounded-full">25💎 Rs.79</span>
                <span className="text-[11px] font-bold bg-white/10 border border-white/10 text-white/70 px-2 py-1 rounded-full">100💎 Rs.299</span>
                <span className="text-[11px] font-bold bg-brand-gradient text-white px-2 py-1 rounded-full">Weekly Rs.499</span>
              </div>
            </div>
          </Link>

          {/* Level Up Pass card like TharuStore Free Fire Level Up Pass */}
          <Link href="/topup?filter=pass" className="group relative rounded-[20px] overflow-hidden border border-white/10 bg-white/5 hover:bg-white/10 hover:border-[#00d9ff]/40 transition-all hover:scale-[1.02] shadow-xl">
            <div className="relative h-48 overflow-hidden bg-gradient-to-br from-[#0f0a33] to-[#1a1033] flex items-center justify-center">
              <img src="/images/ff-hero.png" alt="Level Up Pass" className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute top-3 left-3 bg-[#00d9ff] text-black text-[11px] font-black px-2.5 py-1 rounded-full">LEVEL UP PASS</div>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-black text-white leading-none">Free Fire — Level Up Pass</div>
                  <div className="text-xs text-white/50 mt-1">Pass • EVO Access • Value Packs</div>
                </div>
                <span className="rounded-full bg-white text-black text-xs font-black px-4 py-2">Top Up →</span>
              </div>
              <div className="mt-3 flex gap-1.5">
                <span className="text-[11px] font-bold bg-white/10 border border-white/10 text-white/70 px-2 py-1 rounded-full">Lvl 6 Rs.109</span>
                <span className="text-[11px] font-bold bg-white/10 border border-white/10 text-white/70 px-2 py-1 rounded-full">Lvl 30 Rs.299</span>
              </div>
            </div>
          </Link>

          {/* Info card */}
          <div className="rounded-[20px] border border-white/10 bg-gradient-to-br from-[#1a1033]/80 to-[#0f0a2e]/80 p-5 flex flex-col justify-between">
            <div>
              <div className="h-10 w-10 rounded-xl bg-brand-gradient flex items-center justify-center text-white text-lg">🛡️</div>
              <h3 className="mt-3 font-black text-white">UID Only • No Password</h3>
              <p className="mt-1 text-sm leading-relaxed text-white/60">
                {locale === "si" ? "Free Fire Profile එකේ UID එක පමණක් ඇතුළත් කරන්න. Password කිසිවක් අවශ්‍ය නැත. තත්පර 2න් Verify වේ." : "Just enter your Free Fire Profile UID. No password needed. Verifies in 2 seconds."}
              </p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-white/10 border border-white/10 p-2.5 text-center">
                <div className="font-black text-white">BOC Bank</div><div className="text-white/50 text-[11px]">0095229259</div>
              </div>
              <div className="rounded-xl bg-[#F3BA2F]/15 border border-[#F3BA2F]/20 p-2.5 text-center">
                <div className="font-black text-white">Binance Pay</div><div className="text-white/50 text-[11px]">1191726489</div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs font-bold text-white/50">
              <ShieldCheck size={14} className="text-[#a78bfa]" /> Secure • Manual + Auto Ready • 24/7
            </div>
          </div>
        </div>

        {/* Trust bar like Tharustore clean */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: Users, label: locale === "si" ? "10,000+ විශ්වාසවන්ත" : "10,000+ Trusted" },
            { icon: Clock3, label: locale === "si" ? "තත්පර 2 Delivery" : "2-Second Delivery" },
            { icon: ShieldCheck, label: locale === "si" ? "100% ආරක්ෂිත" : "100% Secure" },
            { icon: Zap, label: locale === "si" ? "24/7 සහාය" : "24/7 Support" },
          ].map((i) => (
            <div key={i.label} className="glass rounded-xl px-3 py-3 flex items-center gap-2">
              <i.icon size={16} className="text-[#a78bfa] shrink-0" />
              <span className="text-[11px] font-semibold text-white/80 leading-tight">{i.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
