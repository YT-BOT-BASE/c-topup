"use client";
import { useLang } from "@/lib/i18n";
import { MessageCircle, Send, Mail, MapPin, Clock } from "lucide-react";
import { useState } from "react";

export default function ContactPage() {
  const { locale } = useLang();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", message: "" });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-black text-white text-center">{locale==="si" ? "අප අමතන්න" : "Contact Us"}</h1>
      <p className="text-sm text-white/60 text-center mt-1">{locale==="si" ? "ඕනෑම ප්‍රශ්නයක් සඳහා අප හා සම්බන්ධ වන්න" : "Reach us for any questions"}</p>

      <div className="grid md:grid-cols-2 gap-6 mt-8">
        <div className="space-y-4">
          <div className="glass rounded-2xl p-5">
            <h3 className="font-bold text-white flex items-center gap-2"><MessageCircle size={16} className="text-[#25D366]" /> WhatsApp Support</h3>
            <p className="text-sm text-white/60 mt-1">{locale==="si" ? "වේගවත්ම ප්‍රතිචාර — 24/7" : "Fastest response — 24/7"}</p>
            <a href="https://wa.me/94724389699" target="_blank" className="mt-3 inline-flex rounded-full bg-[#25D366] text-white px-5 py-2.5 text-sm font-bold">Chat on WhatsApp • +94 72 438 9699</a>
          </div>
          <div className="glass rounded-2xl p-5">
            <h3 className="font-bold text-white flex items-center gap-2"><Send size={16} className="text-[#229ED9]" /> Telegram</h3>
            <a href="https://t.me/ctopup_support" target="_blank" className="mt-3 inline-flex rounded-full bg-[#229ED9] text-white px-5 py-2.5 text-sm font-bold">@ctopup_support</a>
          </div>
          <div className="glass rounded-2xl p-5 space-y-2 text-sm text-white/70">
            <div className="flex gap-2"><Mail size={14} className="mt-1 shrink-0" /> support@ctopup.lk</div>
            <div className="flex gap-2"><MapPin size={14} className="mt-1 shrink-0" /> Maharagama, Western Province, Sri Lanka</div>
            <div className="flex gap-2"><Clock size={14} className="mt-1 shrink-0" /> 24/7 • {locale==="si" ? "සෑම දිනකම" : "Every day"}</div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h3 className="font-bold text-white mb-4">{locale==="si" ? "පණිවිඩයක් එවන්න" : "Send a Message"}</h3>
          {sent ? (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-4 text-sm text-emerald-300 text-center">
              ✓ {locale==="si" ? "පණිවිඩය යවන ලදී! අපි ඉක්මනින් සම්බන්ධ වෙමු." : "Message sent! We'll get back to you soon."}
              <div className="mt-3"><a href="https://wa.me/94724389699" className="text-white font-bold underline">Or chat on WhatsApp →</a></div>
            </div>
          ) : (
            <div className="space-y-3">
              <input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} placeholder={locale==="si" ? "ඔබේ නම" : "Your Name"} className="w-full rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-[#7c3aed]" />
              <input value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} placeholder="07X XXX XXXX" className="w-full rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-[#7c3aed]" />
              <textarea value={form.message} onChange={e=>setForm({...form, message:e.target.value})} placeholder={locale==="si" ? "ඔබේ පණිවිඩය" : "Your message"} rows={4} className="w-full rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-[#7c3aed]" />
              <button onClick={()=>setSent(true)} className="w-full rounded-xl bg-brand-gradient text-white font-bold py-3">{locale==="si" ? "යවන්න" : "Send Message"}</button>
              <p className="text-xs text-white/40 text-center">{locale==="si" ? "හෝ WhatsApp හරහා සෘජුවම අමතන්න" : "Or contact us directly on WhatsApp"}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
