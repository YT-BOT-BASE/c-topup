"use client";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { PackageCard } from "@/components/PackageCard";
import { PACKAGES } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { ShieldCheck, Zap, BadgeCheck, Headphones, Star, Quote, ChevronDown, Gem, Trophy, Wallet, Clock } from "lucide-react";
import { useState } from "react";

export default function HomePage() {
  const { t, locale } = useLang();
  const popular = PACKAGES.filter(p => p.popular).slice(0, 8);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs: Array<{ q: { si: string; en: string }; a: { si: string; en: string } }> = [
    { q: { si: "Free Fire Diamonds ලබා ගැනීමට Password එක අවශ්‍යද?", en: "Do I need my Garena password?" }, a: { si: "නැත. Player UID එක පමණක් ප්‍රමාණවත්. අපි කිසිවිටෙකත් ඔබේ Password එක අසන්නේ නැත. Tharustore වගේම UID Only!", en: "No. Only your Player UID is required. We never ask for your password — UID only like Tharustore." } },
    { q: { si: "UID එක හරියට Verify වෙන්නේ කොහොමද?", en: "How does UID verification work?" }, a: { si: "UID එක 8-12 ඉලක්කම්, 0 න් පටන් නොගෙන, Spaces නැතුව ඇතුළත් කර Verify Button එක Click කරන්න. System එක Garena වගේ Nickname එක පෙන්වයි. වැරදි UID නම් 'Not Found' ලෙස පෙන්වයි.", en: "Enter 8-12 digits without leading 0 or spaces and click Verify. System shows nickname like Garena. Invalid UIDs show 'Not Found'." } },
    { q: { si: "ගෙවීම් ක්‍රම මොනවාද?", en: "What payment methods?" }, a: { si: "BOC BANK — 0095229259 (Ahangama - D S S DILUVINDA) සහ Binance Pay — 1191726489. ගෙවා Screenshot/Receipt Upload කරන්න.", en: "BOC BANK — 0095229259 (Ahangama - D S S DILUVINDA) and Binance Pay — 1191726489. Upload receipt/screenshot after paying." } },
    { q: { si: "Delivery කොපමණ වේලාවක් ගතවේද?", en: "How fast is delivery?" }, a: { si: "ගෙවීම Verify වූ පසු Manual Delivery — සාමාන්‍යයෙන් විනාඩි 5-15 ඇතුළත. Auto API සම්බන්ධ වූ පසු තත්පර 2න්.", en: "After payment verification — usually 5-15 minutes. 2 seconds once auto API is connected." } },
    { q: { si: "Order එක Track කරන්නේ කෙසේද?", en: "How to track my order?" }, a: { si: "Checkout එකෙන් ලැබෙන Order ID (CTP-XXXX) එකෙන් Track Order පිටුවෙන් Track කළ හැක.", en: "Use your Order ID (CTP-XXXX) on the Track Order page." } },
  ];

  return (
    <div>
      <Hero />

      {/* Packages */}
      <section id="packages" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-white">{t.packages.title}</h2>
            <p className="text-sm text-white/60">{t.packages.subtitle} • <span className="text-[#00ff88] font-bold">8-12% cheaper</span></p>
          </div>
          <Link href="/topup" className="hidden sm:inline-flex rounded-full bg-white text-black px-5 py-2.5 text-sm font-bold hover:bg-white/90 transition">View All →</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {popular.map(p => (
            <PackageCard key={p.id} pkg={p} onSelect={() => window.location.href = `/topup?pkg=${p.id}`} />
          ))}
        </div>
        <div className="mt-4 flex justify-center sm:hidden">
          <Link href="/topup" className="rounded-full bg-white text-black px-6 py-3 text-sm font-bold">View All Packages →</Link>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-center text-2xl font-black text-white mb-8">{t.how.title}</h2>
        <div className="grid sm:grid-cols-4 gap-4">
          {[
            { n: "01", title: t.how.s1t, desc: t.how.s1d, icon: BadgeCheck },
            { n: "02", title: t.how.s2t, desc: t.how.s2d, icon: Gem },
            { n: "03", title: t.how.s3t, desc: t.how.s3d, icon: Wallet },
            { n: "04", title: t.how.s4t, desc: t.how.s4d, icon: Trophy },
          ].map(s => (
            <div key={s.n} className="glass rounded-2xl p-5 text-center relative overflow-hidden">
              <div className="absolute top-3 right-3 text-4xl font-black text-white/[0.06]">{s.n}</div>
              <div className="mx-auto h-12 w-12 rounded-xl bg-brand-gradient flex items-center justify-center mb-3">
                <s.icon size={22} className="text-white" />
              </div>
              <h3 className="font-bold text-white text-sm">{s.title}</h3>
              <p className="text-xs text-white/60 mt-1 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why choose */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-center text-2xl font-black text-white mb-6">{t.why.title}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { t: t.why.r1t, d: t.why.r1d, icon: Wallet, color: "from-emerald-500 to-teal-500" },
            { t: t.why.r2t, d: t.why.r2d, icon: Zap, color: "from-violet-600 to-indigo-600" },
            { t: t.why.r3t, d: t.why.r3d, icon: ShieldCheck, color: "from-blue-600 to-cyan-500" },
            { t: t.why.r4t, d: t.why.r4d, icon: Headphones, color: "from-fuchsia-600 to-purple-600" },
          ].map(c => (
            <div key={c.t} className="glass rounded-2xl p-5">
              <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center mb-3`}>
                <c.icon size={20} className="text-white" />
              </div>
              <h3 className="font-bold text-white">{c.t}</h3>
              <p className="text-sm text-white/60 mt-1">{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-center text-xl font-black text-white mb-6">Customer Reviews • පාරිභෝගික ප්‍රතිචාර</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { name: "Nisal P.", pkg: "520 Diamonds", text: "Super fast! Diamonds came in 10 mins after payment verified. Cheapest price!", stars: 5 },
            { name: "Dilshan F.", pkg: "Weekly Membership", text: "විශ්වාසනීයම Store එක. UID එක විතරයි ඕන. Highly recommend!", stars: 5 },
            { name: "Amal G.", pkg: "1,060 Diamonds", text: "Admin very helpful on WhatsApp. Receipt verified quickly.", stars: 5 },
          ].map(r => (
            <div key={r.name} className="glass rounded-2xl p-5">
              <div className="flex gap-0.5 mb-2">
                {Array.from({ length: r.stars }).map((_, i) => <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />)}
              </div>
              <Quote size={18} className="text-white/20 mb-2" />
              <p className="text-sm text-white/80 leading-relaxed">"{r.text}"</p>
              <div className="mt-3 flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-brand-gradient flex items-center justify-center text-white font-bold text-xs">{r.name[0]}</div>
                <div>
                  <div className="text-sm font-bold text-white leading-none">{r.name}</div>
                  <div className="text-xs text-white/50">{r.pkg} • Verified</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-center text-xl font-black text-white mb-6">FAQ • නිතර අසන ප්‍රශ්න</h2>
        <div className="space-y-2">
          {faqs.map((f, i) => {
            const q = locale === "si" ? f.q.si : f.q.en;
            const a = locale === "si" ? f.a.si : f.a.en;
            const open = openFaq === i;
            return (
              <div key={i} className="glass rounded-xl overflow-hidden">
                <button onClick={() => setOpenFaq(open ? null : i)} className="w-full flex items-center justify-between p-4 text-left">
                  <span className="text-sm font-semibold text-white pr-4">{q}</span>
                  <ChevronDown size={16} className={`text-white/60 shrink-0 transition ${open ? "rotate-180" : ""}`} />
                </button>
                {open && <div className="px-4 pb-4 text-sm text-white/60 leading-relaxed">{a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-10">
        <div className="rounded-[28px] bg-brand-gradient p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 neon-glow">
          <div>
            <h3 className="text-xl font-black text-white">Ready to Top Up?</h3>
            <p className="text-sm text-white/80">Free Fire Diamonds at the cheapest LKR price — instantly.</p>
          </div>
          <Link href="/topup" className="shrink-0 rounded-full bg-white text-[#5b21b6] px-7 py-3 font-black text-sm flex items-center gap-2">
            Buy Diamonds <Clock size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
