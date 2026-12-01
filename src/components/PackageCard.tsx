"use client";
import { Package, formatLkr } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { Gem, Crown, Zap, Star } from "lucide-react";

export function PackageCard({ pkg, selected, onSelect }: { pkg: Package; selected?: boolean; onSelect?: () => void }) {
  const { locale, t } = useLang();
  const isMembership = pkg.category === "membership";
  const isPass = pkg.category === "pass" || pkg.category === "evo";

  return (
    <div
      onClick={onSelect}
      className={`relative group rounded-2xl p-[1px] cursor-pointer transition-all duration-300 ${
        selected ? "bg-brand-gradient neon-glow" : "bg-white/10 hover:bg-white/15"
      }`}
    >
      <div className={`relative rounded-2xl p-4 h-full flex flex-col ${selected ? "bg-[#1a1033]" : "bg-[#130a33] group-hover:bg-[#1a1040]"} transition`}>
        {pkg.popular && (
          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-brand-gradient text-white text-[10px] font-black tracking-widest px-3 py-1 rounded-full whitespace-nowrap">
            {t.packages.popular} ★
          </span>
        )}
        {pkg.originalPriceLkr && pkg.originalPriceLkr > pkg.priceLkr && (
          <span className="absolute top-2 right-2 bg-[#ff3b30] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            -{Math.round(((pkg.originalPriceLkr - pkg.priceLkr) / pkg.originalPriceLkr) * 100)}%
          </span>
        )}

        <div className="flex items-start justify-between mb-3 mt-1">
          <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${isMembership ? "bg-gradient-to-br from-amber-500 to-orange-600" : isPass ? "bg-gradient-to-br from-emerald-500 to-teal-600" : "bg-brand-gradient"}`}>
            {isMembership ? <Crown size={20} className="text-white" /> : isPass ? <Zap size={20} className="text-white" /> : <Gem size={20} className="text-white" />}
          </div>
          {pkg.diamonds && <span className="text-xs font-bold text-[#a78bfa] tracking-widest">{pkg.diamonds.toLocaleString()} {t.packages.diamonds}</span>}
        </div>

        <h3 className="font-bold text-white text-sm leading-tight mb-1">{locale === "si" ? pkg.nameSi : pkg.name}</h3>
        {isMembership && <p className="text-[11px] text-white/50 mb-2">Subscription • Instant</p>}
        {isPass && <p className="text-[11px] text-white/50 mb-2">Pass • UID Delivery</p>}

        <div className="mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-white">{formatLkr(pkg.priceLkr)}</span>
            {pkg.originalPriceLkr && <span className="text-xs line-through text-white/40">{formatLkr(pkg.originalPriceLkr)}</span>}
          </div>
          <button
            className={`mt-3 w-full rounded-xl py-2.5 text-sm font-bold transition flex items-center justify-center gap-1.5 ${
              selected ? "bg-white text-[#5b21b6]" : "bg-brand-gradient text-white group-hover:neon-glow"
            }`}
          >
            <Star size={14} fill={selected ? "#5b21b6" : "white"} />
            {t.packages.select}
          </button>
        </div>
      </div>
    </div>
  );
}
