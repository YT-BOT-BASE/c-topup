"use client";
import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { Mail, Lock, User, Phone } from "lucide-react";

export default function LoginPage() {
  const { locale } = useLang();
  const [mode, setMode] = useState<"login"|"register">("login");
  const [form, setForm] = useState({ name:"", email:"", phone:"", password:"" });
  const [msg, setMsg] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode==="register") {
      if (!form.email || !form.password || !form.name) { setMsg(locale==="si"?"සියලු ක්ෂේත්‍ර පුරවන්න":"Fill all fields"); return; }
      const users = JSON.parse(localStorage.getItem("c-topup-users")||"[]");
      if (users.find((u:any)=>u.email===form.email)) { setMsg("Email already registered"); return; }
      users.push({ ...form, id: Date.now().toString() });
      localStorage.setItem("c-topup-users", JSON.stringify(users));
      localStorage.setItem("c-topup-session", JSON.stringify({ email: form.email, name: form.name }));
      setMsg(locale==="si"?"ලියාපදිංචිය සාර්ථකයි!":"Registration successful!");
      setTimeout(()=> window.location.href="/", 1000);
    } else {
      const users = JSON.parse(localStorage.getItem("c-topup-users")||"[]");
      const u = users.find((x:any)=>x.email===form.email && x.password===form.password);
      if (!u) { setMsg(locale==="si"?"Email හෝ Password වැරදියි":"Invalid credentials"); return; }
      localStorage.setItem("c-topup-session", JSON.stringify({ email: u.email, name: u.name }));
      setMsg(locale==="si"?"පිවිසීම සාර්ථකයි":"Login successful");
      setTimeout(()=> window.location.href="/", 800);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="glass-strong rounded-[24px] p-6">
        <div className="text-center mb-6">
          <div className="mx-auto h-12 w-12 rounded-xl bg-brand-gradient flex items-center justify-center font-black text-white mb-3">C</div>
          <h1 className="text-xl font-black text-white">{mode==="login" ? (locale==="si"?"පිවිසෙන්න":"Login") : (locale==="si"?"ලියාපදිංචි වන්න":"Register")}</h1>
          <p className="text-xs text-white/50 mt-1">{locale==="si"?"Guest checkout ද කළ හැක — නමුත් Account එකෙන් Orders Track කිරීම පහසුයි":"Guest checkout available — but account makes tracking easier"}</p>
        </div>

        <div className="flex rounded-full bg-white/10 p-1 mb-5">
          <button onClick={()=>{setMode("login"); setMsg("");}} className={`flex-1 py-2 rounded-full text-sm font-bold ${mode==="login"?"bg-white text-black":"text-white/70"}`}>{locale==="si"?"පිවිසෙන්න":"Login"}</button>
          <button onClick={()=>{setMode("register"); setMsg("");}} className={`flex-1 py-2 rounded-full text-sm font-bold ${mode==="register"?"bg-white text-black":"text-white/70"}`}>{locale==="si"?"ලියාපදිංචි වන්න":"Register"}</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode==="register" && (
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} placeholder={locale==="si"?"නම":"Full Name"} className="w-full pl-9 pr-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-[#7c3aed]" />
            </div>
          )}
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input value={form.email} onChange={e=>setForm({...form, email:e.target.value})} placeholder="Email" type="email" className="w-full pl-9 pr-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-[#7c3aed]" />
          </div>
          {mode==="register" && (
            <div className="relative">
              <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} placeholder="Phone (07X...)" className="w-full pl-9 pr-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-[#7c3aed]" />
            </div>
          )}
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input value={form.password} onChange={e=>setForm({...form, password:e.target.value})} placeholder={locale==="si"?"මුරපදය":"Password"} type="password" className="w-full pl-9 pr-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-[#7c3aed]" />
          </div>
          {msg && <div className="text-xs text-center py-2 rounded-lg bg-white/10 text-white">{msg}</div>}
          <button type="submit" className="w-full rounded-xl bg-brand-gradient text-white font-black py-3.5 neon-glow">
            {mode==="login" ? (locale==="si"?"පිවිසෙන්න":"Login") : (locale==="si"?"ලියාපදිංචි වන්න":"Register")}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-white/40">
          Guest? <Link href="/topup" className="text-white font-bold underline">Continue without account →</Link>
        </div>
        <div className="mt-3 text-center text-xs text-white/30">
          Demo auth — stored locally. Production uses bcrypt + PostgreSQL + secure sessions.
        </div>
      </div>
    </div>
  );
}
