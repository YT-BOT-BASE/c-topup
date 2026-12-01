"use client";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { Zap, ShieldCheck, Clock3, Users, ArrowRight, Sparkles } from "lucide-react";

export function Hero() {
  const { t } = useLang();
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-brand-dark" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#5b21b6]/30 via-transparent to-[#00d9ff]/20" />
      <div className="absolute -top-32 -right-32 h-[480px] w-[480px] rounded-full bg-[#7c3aed]/25 blur-[90px]" />
      <div className="absolute -bottom-32 -left-32 h-[420px] w-[420px] rounded-full bg-[#00d9ff]/15 blur-[80px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-[#00ff88] animate-glow-pulse shadow-[0_0_8px_#00ff88]" />
              {t.hero.badge}
              <Sparkles size={12} className="text-[#a78bfa]" />
            </div>

            <h1 className="mt-5 text-4xl sm:text-5xl font-black leading-[0.95] tracking-tight">
              <span className="text-white">{t.hero.title1}</span>
              <br />
              <span className="text-gradient">{t.hero.title2}</span>
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-white/70 max-w-xl">{t.hero.subtitle}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/topup" className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-7 py-3.5 text-sm font-black text-white neon-glow hover:opacity-95 transition">
                {t.hero.cta} <ArrowRight size={16} />
              </Link>
              <a href="#packages" className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-7 py-3.5 text-sm font-bold text-white hover:bg-white/15 transition">
                {t.hero.cta2}
              </a>
            </div>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: Users, label: t.hero.trusted },
                { icon: Clock3, label: t.hero.delivery },
                { icon: ShieldCheck, label: t.hero.secure },
                { icon: Zap, label: t.hero.support },
              ].map((i) => (
                <div key={i.label} className="glass rounded-xl px-3 py-3 flex items-center gap-2">
                  <i.icon size={16} className="text-[#a78bfa] shrink-0" />
                  <span className="text-[11px] font-semibold text-white/80 leading-tight">{i.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Free Fire Characters Visual */}
          <div className="relative flex items-center justify-center">
            <div className="relative w-full max-w-[520px]">
              <div className="absolute inset-0 bg-brand-gradient rounded-[28px] blur-2xl opacity-20" />
              {/* Main characters image */}
              <div className="relative rounded-[28px] overflow-hidden border border-white/10 shadow-2xl">
                <img src="/images/ff-characters.png" alt="Free Fire Characters - Alok Kelly Chrono" className="w-full h-[380px] lg:h-[440px] object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#05010d] via-transparent to-transparent" />
                {/* Overlay card */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <div className="glass-strong rounded-2xl p-4 flex items-center gap-3">
                    <img src="/images/ff-hero.png" alt="Free Fire" className="h-12 w-12 rounded-xl object-cover bg-brand-gradient border border-white/20" />
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-black leading-none text-sm">FREE FIRE • UID TOP-UP</div>
                      <div className="text-[11px] text-white/60 tracking-widest">GARENA • SRI LANKA • LKR</div>
                    </div>
                    <div className="shrink-0 bg-[#00ff88]/15 text-[#00ff88] text-[10px] font-bold px-2.5 py-1 rounded-full border border-[#00ff88]/20">● INSTANT</div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {[
                      { d: "100💎", p: "Rs.299", pop: true },
                      { d: "520💎", p: "Rs.1,499", pop: true },
                      { d: "Weekly", p: "Rs.499", pop: false },
                    ].map((x) => (
                      <div key={x.d} className={`rounded-xl p-2.5 text-center border text-xs ${x.pop ? "bg-brand-gradient border-white/20 text-white font-bold" : "bg-white/10 border-white/10 text-white/90"}`}>
                        <div className="font-black">{x.d}</div>
                        <div className="text-[10px] opacity-80">{x.p}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-3 -left-3 glass rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xl border border-white/10">
                <div className="h-10 w-10 rounded-xl bg-brand-gradient flex items-center justify-center text-white font-black text-lg">💎</div>
                <div>
                  <div className="text-sm font-black text-white leading-none">Cheapest in SL</div>
                  <div className="text-xs text-white/60">8% cheaper than market avg</div>
                </div>
              </div>
              <div className="absolute -top-3 -right-3 glass rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs font-bold text-white border border-white/10">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" /> Free Fire Characters
              </div>
            </div>
          </div>
        </div>

        {/* Character strip */}
        <div className="mt-10 glass rounded-2xl p-3 flex items-center gap-3 overflow-x-auto">
          <img src="/images/ff-hero.png" alt="Free Fire hero strip" className="h-20 w-32 rounded-xl object-cover shrink-0 border border-white/10" />
          <div className="text-sm text-white/70 min-w-0">
            <span className="font-bold text-white">Alok • Kelly • Chrono • Hayato • Moco</span> — Free Fire හි ජනප්‍රියම Charactersලා සමඟ ඔබේ Diamonds ක්ෂණිකව ලබාගන්න. UID එක පමණයි!
          </div>
          <Link href="/topup" className="shrink-0 rounded-full bg-white text-black px-5 py-2 text-xs font-black">Top Up Now →</Link>
        </div>
      </div>
    </section>
  );
}
