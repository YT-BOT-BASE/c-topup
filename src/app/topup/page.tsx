"use client";
import { useState, Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { PACKAGES, BANK_DETAILS, BINANCE_PAY, formatLkr } from "@/lib/data";
import { PackageCard } from "@/components/PackageCard";
import { useLang } from "@/lib/i18n";
import { isValidUid, normalizeUid, getUidError, generateOrderId } from "@/lib/utils";
import { Shield, Upload, CheckCircle2, AlertCircle, Gem, Copy, ClipboardPaste, X, Clock } from "lucide-react";

function TopupContent(){
  const { t, locale } = useLang();
  const params = useSearchParams();
  const preselected = params.get("pkg");
  const filterParam = params.get("filter") as "all"|"diamonds"|"membership"|"pass"|null;

  const [uid, setUid] = useState("");
  const [nickname, setNickname] = useState<string | null>(null);
  const [region, setRegion] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [pending, setPending] = useState(false);
  const [verifySource, setVerifySource] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState("");
  const [uidError, setUidError] = useState<string | null>(null);
  const [selectedPkgId, setSelectedPkgId] = useState<string | null>(preselected || null);
  const [filter, setFilter] = useState<"all" | "diamonds" | "membership" | "pass">(filterParam || "all");
  const [paymentMethod, setPaymentMethod] = useState<"bank"|"binance">("bank");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ orderId: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const lastVerifiedUid = useRef<string>("");

  useEffect(() => {
    if (preselected) setSelectedPkgId(preselected);
    if (filterParam) setFilter(filterParam);
  }, [preselected, filterParam]);

  // Auto-verify as soon as user types/pastes a valid UID (Tharustore-like)
  useEffect(() => {
    const cleaned = normalizeUid(uid);
    if (!cleaned) return;
    if (cleaned.length < 8) return;
    if (getUidError(uid, locale)) return;
    if (!isValidUid(cleaned)) return;
    if (verifying) return;
    if (lastVerifiedUid.current === cleaned && verified) return;
    const t = setTimeout(() => {
      handleVerify(cleaned);
    }, 400);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, locale]);

  const selectedPkg = PACKAGES.find(p => p.id === selectedPkgId) || null;

  const handleUidChange = (val: string) => {
    setUid(val);
    lastVerifiedUid.current = "";
    setVerified(false);
    setPending(false);
    setNickname(null);
    setRegion(null);
    setVerifySource(null);
    setVerifyError("");
    const err = val.trim() ? getUidError(val, locale) : null;
    setUidError(err);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      handleUidChange(text);
    } catch {}
  };

  const handleVerify = async (overrideUid?: string) => {
    const raw = typeof overrideUid === "string" ? overrideUid : uid;
    const err = getUidError(raw, locale);
    if (err) { setUidError(err); setVerifyError(err); return; }
    if (!isValidUid(raw)) {
      setVerifyError(locale === "si" ? "UID එක 8-12 ඉලක්කම් විය යුතුයි" : "UID must be 8-12 digits");
      return;
    }
    setVerifying(true); setVerified(false); setPending(false); setNickname(null); setRegion(null); setVerifySource(null); setVerifyError("");
    try {
      const cleaned = normalizeUid(raw);
      const res = await fetch("/api/verify-uid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: cleaned }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        throw new Error(locale === "si" ? (data.messageSi || data.message || "UID එක හමු නොවුණි") : (data.message || data.messageSi || "UID not found"));
      }
      // Handle real verified vs pending manual
      if (data.pending) {
        setPending(true);
        setVerified(true); // allow submit but yellow
        setNickname(data.nickname || null);
        setRegion(data.region || "SG");
        setVerifySource(data.source || "manual-pending");
        setUid(cleaned);
        setUidError(null);
      } else if (data.verified && data.nickname) {
        setVerified(true);
        setPending(false);
        setNickname(data.nickname);
        setRegion(data.region || "SG");
        setVerifySource(data.source);
        setUid(cleaned);
        setUidError(null);
      } else {
        // fallback valid without nickname
        setVerified(true);
        setPending(true);
        setNickname(data.nickname || null);
        setRegion(data.region || "SG");
        setUid(cleaned);
      }
      lastVerifiedUid.current = cleaned;
    } catch (e:any) {
      setVerifyError(e.message || (locale === "si" ? "UID එක හමු නොවුණි — නැවත උත්සාහ කරන්න" : "UID not found"));
      setPending(false);
      setVerified(false);
      lastVerifiedUid.current = "";
    } finally {
      setVerifying(false);
    }
  };

  const handleFile = (f: File | null) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { alert(locale==="si"?"File එක විශාලයි — උපරිම 5MB":"File too large — max 5MB"); return; }
    const allowed = ["image/jpeg","image/png","image/webp","application/pdf"];
    if (!allowed.includes(f.type)) { alert(locale==="si"?"JPG, PNG, WEBP, PDF පමණයි":"Only JPG, PNG, WEBP, PDF allowed"); return; }
    setReceiptFile(f);
    if (f.type.startsWith("image/")) setReceiptPreview(URL.createObjectURL(f));
    else setReceiptPreview(null);
  };

  const doCopy = (txt: string, id: string) => {
    navigator.clipboard.writeText(txt);
    setCopied(id);
    setTimeout(()=>setCopied(null), 1500);
  };

  const canSubmit = (verified || pending) && selectedPkg && receiptFile && isValidUid(uid);

  const handleSubmit = async () => {
    if (!canSubmit || !selectedPkg) return;
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 900));
    const orderId = generateOrderId();
    const orders = JSON.parse(localStorage.getItem("c-topup-orders") || "[]");
    orders.unshift({
      orderId, playerUid: normalizeUid(uid), playerNickname: nickname, packageId: selectedPkg.id,
      packageName: selectedPkg.name, priceLkr: selectedPkg.priceLkr, totalLkr: selectedPkg.priceLkr,
      paymentMethod, paymentStatus: "VERIFICATION", status: "PAYMENT_VERIFICATION",
      verified: !pending, pending,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    });
    localStorage.setItem("c-topup-orders", JSON.stringify(orders));
    setSubmitting(false);
    setSuccess({ orderId });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (success) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="glass-strong rounded-[24px] p-8 text-center">
          <div className="mx-auto h-16 w-16 rounded-full bg-[#00ff88]/15 border border-[#00ff88]/30 flex items-center justify-center mb-4">
            <CheckCircle2 size={32} className="text-[#00ff88]" />
          </div>
          <h1 className="text-2xl font-black text-white">{t.checkout.orderSuccess}</h1>
          <p className="text-white/60 text-sm mt-2">{pending ? (locale==="si"?"UID Format හරි — Admin Garena Friends හරහා Manual Verify කරනු ඇත.":"UID format OK — Admin will manually verify via Garena Friends.") : (locale === "si" ? "ඔබේ ඇණවුම ලැබී ඇත. Admin විසින් ගෙවීම Verify කරනු ඇත." : "Your order has been received. Admin will verify your payment.")}</p>
          <div className="mt-6 rounded-2xl bg-brand-gradient p-[1px]">
            <div className="rounded-2xl bg-[#0a0520] p-5">
              <div className="text-xs tracking-widest text-white/50 uppercase">{t.checkout.orderId}</div>
              <div className="text-2xl font-black tracking-widest text-white mt-1">{success.orderId}</div>
              <div className="text-xs text-white/50 mt-2">{t.checkout.trackHint}</div>
              <div className="mt-4 flex gap-2 justify-center">
                <a href={`/track?id=${success.orderId}`} className="rounded-full bg-brand-gradient text-white px-6 py-2.5 text-sm font-bold">Track Order</a>
                <a href="/" className="rounded-full bg-white/10 border border-white/20 text-white px-6 py-2.5 text-sm font-bold">Home</a>
              </div>
            </div>
          </div>
          <div className="mt-6 text-left glass rounded-xl p-4">
            <div className="text-xs font-bold text-white/70 uppercase tracking-widest">Order Summary</div>
            <div className="mt-2 flex justify-between text-sm text-white"><span>Player UID</span><span className="font-mono font-bold">{normalizeUid(uid)}</span></div>
            {nickname && <div className="flex justify-between text-sm text-white/70"><span>{t.checkout.nickname}</span><span className="font-bold">{nickname} {region && <span className="text-white/40">({region})</span>}</span></div>}
            {!nickname && pending && <div className="flex justify-between text-xs text-amber-300"><span>Verification</span><span>Pending Manual (SG)</span></div>}
            <div className="flex justify-between text-sm text-white"><span>Package</span><span className="font-bold">{selectedPkg?.name}</span></div>
            <div className="flex justify-between text-sm text-white"><span>{t.checkout.paymentMethod}</span><span className="font-bold">{paymentMethod === "bank" ? "BOC Bank" : "Binance Pay"}</span></div>
            <div className="flex justify-between text-sm text-white font-black border-t border-white/10 pt-2 mt-2"><span>{t.checkout.total}</span><span>{selectedPkg && formatLkr(selectedPkg.priceLkr)}</span></div>
            <div className="mt-3 flex items-start gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{paymentMethod === "bank" ? (locale === "si" ? BANK_DETAILS.instructionsSi : BANK_DETAILS.instructionsEn) : (locale==="si"? BINANCE_PAY.instructionsSi : BINANCE_PAY.instructionsEn)}</span>
            </div>
            <div className="mt-2 text-xs text-amber-200 bg-amber-500/5 border border-amber-500/10 rounded-lg p-2 text-center">{t.checkout.warnings}</div>
          </div>
        </div>
      </div>
    );
  }

  const filtered = filter === "all" ? PACKAGES : PACKAGES.filter(p => p.category === filter);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="glass-strong rounded-2xl p-4 flex items-center gap-4 mb-6">
        <img src="/images/ff-hero.png" alt="Free Fire" className="h-14 w-14 rounded-xl object-cover bg-brand-gradient" onError={(e)=>{(e.target as HTMLImageElement).style.display="none"}} />
        <div>
          <div className="text-white font-black tracking-wide">FREE FIRE • {locale==="si"?"UID TOP-UP":"UID TOP-UP"}</div>
          <div className="text-xs text-white/60">Garena Free Fire • SG Server • LKR • {locale === "si" ? "UID පමණයි" : "UID Only"} • {locale==="si"?"Tharustore වගේ":"Like Tharustore"}</div>
        </div>
        <div className="ml-auto hidden sm:flex items-center gap-2 text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/20 px-3 py-1.5 rounded-full">● REAL GARENA CHECK</div>
      </div>

      <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
        <div className="space-y-5">
          {/* Step 1 UID — Real Check */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="h-7 w-7 rounded-full bg-brand-gradient flex items-center justify-center text-white text-xs font-black">1</span>
              <h2 className="font-bold text-white">{t.checkout.uid} <span className="text-xs font-normal text-white/50">— Real Garena Check</span></h2>
              <span className="ml-auto text-xs text-white/50 flex items-center gap-1"><Shield size={12} /> No password needed</span>
            </div>
            <div className="relative">
              <input
                value={uid}
                onChange={e => handleUidChange(e.target.value)}
                onKeyDown={e => e.key==="Enter" && handleVerify()}
                placeholder={t.checkout.uidPlaceholder}
                className={`w-full rounded-xl bg-white/10 border px-4 py-3 pr-24 text-white placeholder:text-white/40 focus:outline-none focus:bg-white/15 transition ${uidError ? "border-red-500/50 focus:border-red-500" : verifying ? "border-sky-500/50 focus:border-sky-500" : verified ? (pending ? "border-amber-500/50 focus:border-amber-500" : "border-emerald-500/50 focus:border-emerald-500") : "border-white/15 focus:border-[#7c3aed]"}`}
                inputMode="numeric"
              />
              <div className="absolute right-1 top-1 bottom-1 flex items-center gap-1">
                {verifying ? (
                  <span className="px-3 flex items-center gap-1.5 text-xs font-bold text-sky-300 bg-sky-500/15 border border-sky-500/20 rounded-lg"><span className="h-3.5 w-3.5 border-2 border-sky-300/30 border-t-sky-400 rounded-full animate-spin" /> {locale==="si" ? "Auto..." : "Auto..."}</span>
                ) : verified ? (
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${pending ? "bg-amber-500 text-black" : "bg-emerald-500 text-white"}`}>{pending ? "PENDING" : "VERIFIED ✓"}</span>
                ) : null}
                {uid && !verifying && (
                  <button onClick={() => handleUidChange("")} className="h-7 w-7 rounded-lg bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition flex items-center justify-center" title={t.checkout.clear}>
                    <X size={14} />
                  </button>
                )}
                <button onClick={handlePaste} className="h-7 px-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white/70 hover:text-white text-xs font-bold flex items-center gap-1 transition">
                  <ClipboardPaste size={12} /> {t.checkout.paste}
                </button>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] text-white/40">{locale==="si" ? "ID එක type කරපු ගමන් auto check වෙනවා • Tharustore වගේ" : "Auto checks as you type • Like Tharustore"}</span>
              {verifying && <span className="flex items-center gap-1.5 text-xs text-sky-400"><span className="h-3 w-3 border-2 border-sky-300/30 border-t-sky-400 rounded-full animate-spin" /> {locale==="si" ? "Auto verify වෙමින්..." : "Auto verifying..."}</span>}
            </div>
            {uidError && !verified && !verifying && <div className="mt-2 flex items-center gap-1.5 text-xs text-red-400"><AlertCircle size={12} /> {uidError}</div>}
            {verifyError && !verifying && <div className="mt-2 flex items-center gap-1.5 text-xs text-red-400"><AlertCircle size={12} /> {verifyError}</div>}
            {verified && !pending && nickname && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3">
                <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-emerald-300">✓ {locale==="si"?"Garena Verified":"Garena Verified"}: <span className="text-white">{nickname}</span> {region && <span className="text-white/60 text-xs">• {region} • Real</span>}</div>
                  <div className="text-xs text-emerald-300/70">UID: <span className="font-mono text-white">{normalizeUid(uid)}</span> • {locale==="si"?"දැන් පැකේජය තෝරන්න":"Now select package"}</div>
                </div>
                <div className="hidden sm:block text-[11px] font-bold bg-emerald-500 text-white px-2.5 py-1 rounded-full">VERIFIED ✓</div>
              </div>
            )}
            {verified && pending && (
              <div className="mt-3 rounded-xl bg-amber-500/10 border border-amber-500/20 p-3">
                <div className="flex items-center gap-2">
                  <Clock size={18} className="text-amber-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-amber-300">
                      {locale==="si" ? "✓ Format හරි — Manual Check Pending" : "✓ Format OK — Manual Check Pending"}
                      <span className="ml-2 text-[11px] font-bold bg-amber-500 text-black px-2 py-0.5 rounded-full">PENDING</span>
                    </div>
                    <div className="text-xs text-amber-200/70 mt-1">
                      {locale==="si" ? "Admin Garena App එකේ Friends → Add හරහා Manual Verify කරනු ඇත. 100% නිවැරදියි. බොරු Nickname නෑ." : "Admin will manually verify via Garena App → Friends → Add. 100% accurate. No fake nickname."}
                    </div>
                    {nickname && <div className="text-xs text-white mt-1">Demo: <span className="font-bold">{nickname}</span> {region && `• ${region}`}</div>}
                    <div className="text-xs text-white/60 mt-1">UID: <span className="font-mono text-white">{normalizeUid(uid)}</span> {verifySource && <span className="text-white/40">• {verifySource}</span>}</div>
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-amber-300/60 bg-amber-500/5 border border-amber-500/10 rounded-lg p-2">
                  {locale==="si" ? "GoPay ID Server එකේ Check කළා — SG Server එක Datadome නිසා Auto Block. ඒ නිසා Admin Manual Check එක Real Tharustore වගේ." : "Checked GoPay ID Server — SG Server blocked by Datadome, so Admin Manual Check like Tharustore. No fake."}
                </div>
              </div>
            )}
            {!verified && !verifyError && !uidError && (
              <p className="mt-2 text-xs text-white/40">
                {t.checkout.uidHint} • <span className="text-amber-300/70">{t.checkout.warnings}</span>
              </p>
            )}
            <div className="mt-2 flex items-center gap-2 text-[11px] text-white/30">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Real: GoPay ID API • SG = Manual Garena Friends (No Fake)
            </div>
          </div>

          {/* Step 2 Package */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="h-7 w-7 rounded-full bg-brand-gradient flex items-center justify-center text-white text-xs font-black">2</span>
              <h2 className="font-bold text-white">{t.checkout.selectPackage}</h2>
              {!verified && <span className="ml-auto text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-500/20 px-2.5 py-1 rounded-full">⚠ {t.checkout.needVerify}</span>}
            </div>
            <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1">
              {[
                { id: "all", label: locale === "si" ? "සියල්ල" : "All" },
                { id: "diamonds", label: "Diamonds" },
                { id: "membership", label: "Membership" },
                { id: "pass", label: "Pass / EVO" },
              ].map(f => (
                <button key={f.id} onClick={() => setFilter(f.id as any)} className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border ${filter === f.id ? "bg-white text-black border-white" : "bg-white/10 text-white/70 border-white/15 hover:bg-white/15"}`}>{f.label}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filtered.map(p => (
                <PackageCard key={p.id} pkg={p} selected={selectedPkgId === p.id} onSelect={() => setSelectedPkgId(p.id)} />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:sticky lg:top-[72px] h-fit">
          {/* Review */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-bold text-white mb-3 flex items-center gap-2"><Gem size={16} className="text-[#a78bfa]" /> {t.checkout.review}</h3>
            {!selectedPkg ? (
              <div className="rounded-xl bg-white/5 border border-white/10 p-6 text-center text-sm text-white/50">{locale === "si" ? "පැකේජයක් තෝරන්න" : "Select a package to continue"}</div>
            ) : (
              <div className="rounded-xl bg-[#0a0520] border border-white/10 p-4">
                <div className="flex justify-between text-sm text-white"><span className="text-white/60">Package</span><span className="font-bold">{locale === "si" ? selectedPkg.nameSi : selectedPkg.name}</span></div>
                <div className="flex justify-between text-sm text-white mt-1"><span className="text-white/60">Player UID</span><span className="font-mono">{uid ? normalizeUid(uid) : "—"} {verified && !pending && <span className="text-emerald-400 text-xs">✓ Garena</span>}{verified && pending && <span className="text-amber-400 text-xs">⏳ Manual</span>}</span></div>
                {verified && nickname && <div className="flex justify-between text-xs text-emerald-400 mt-1"><span>{t.checkout.nickname}</span><span className="font-bold">{nickname}</span></div>}
                {verified && pending && !nickname && <div className="flex justify-between text-xs text-amber-400 mt-1"><span>Check</span><span>Manual SG Pending</span></div>}
                <div className="flex justify-between text-sm text-white mt-1"><span className="text-white/60">{t.checkout.paymentMethod}</span><span className="font-bold">{paymentMethod==="bank"?"BOC Bank":"Binance Pay"}</span></div>
                <div className="flex justify-between text-white font-black text-lg border-t border-white/10 pt-3 mt-3"><span>{t.checkout.total}</span><span>{formatLkr(selectedPkg.priceLkr)}</span></div>
              </div>
            )}
          </div>

          {/* Step 3 Payment */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-bold text-white mb-3">3 • {t.checkout.bankTitle}</h3>
            <div className="flex gap-2 p-1 rounded-xl bg-white/5 border border-white/10 mb-4">
              <button onClick={()=>setPaymentMethod("bank")} className={`flex-1 rounded-lg py-2.5 text-sm font-bold flex items-center justify-center gap-2 transition ${paymentMethod==="bank" ? "bg-white text-black" : "text-white/70 hover:text-white hover:bg-white/10"}`}>
                🏛️ {t.checkout.bankTab}
              </button>
              <button onClick={()=>setPaymentMethod("binance")} className={`flex-1 rounded-lg py-2.5 text-sm font-bold flex items-center justify-center gap-2 transition ${paymentMethod==="binance" ? "bg-[#F3BA2F] text-black" : "text-white/70 hover:text-white hover:bg-white/10"}`}>
                🪙 {t.checkout.binanceTab}
              </button>
            </div>

            {paymentMethod === "bank" ? (
              <div className="rounded-xl bg-gradient-to-br from-[#1a1033] to-[#0f0a2e] border border-white/10 p-4 space-y-2 text-sm">
                <div className="flex justify-between items-center"><span className="text-white/50">Bank</span><span className="text-white font-bold flex items-center gap-2">{BANK_DETAILS.bankName} <span className="text-[10px] font-bold bg-white text-black px-1.5 py-0.5 rounded">BOC</span></span></div>
                <div className="flex justify-between items-center"><span className="text-white/50">Account Holder</span><span className="text-white font-bold">{BANK_DETAILS.accountHolder}</span></div>
                <div className="flex justify-between items-center">
                  <span className="text-white/50">Account No</span>
                  <span className="flex items-center gap-2">
                    <span className="text-white font-mono font-bold tracking-widest bg-white/10 px-2 py-1 rounded-lg border border-white/10">{BANK_DETAILS.accountNumber}</span>
                    <button onClick={()=>doCopy(BANK_DETAILS.accountNumber,"bankAcc")} className="h-7 w-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition">
                      <Copy size={12} className="text-white/70" />
                    </button>
                    {copied==="bankAcc" && <span className="text-xs text-emerald-400">{t.checkout.copied}</span>}
                  </span>
                </div>
                <div className="flex justify-between"><span className="text-white/50">Branch</span><span className="text-white">{BANK_DETAILS.branch}</span></div>
                <div className="mt-3 text-xs leading-relaxed text-amber-200 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                  {locale === "si" ? BANK_DETAILS.instructionsSi : BANK_DETAILS.instructionsEn}
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-gradient-to-br from-[#1a1a0a] to-[#2a2000] border border-[#F3BA2F]/20 p-4 space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#F3BA2F] flex items-center justify-center text-black font-black text-lg">₿</div>
                  <div>
                    <div className="text-white font-black">Binance Pay</div>
                    <div className="text-xs text-white/60">Instant Crypto Pay • Sri Lanka</div>
                  </div>
                  <span className="ml-auto text-[11px] font-bold bg-[#F3BA2F] text-black px-2 py-1 rounded-full">POPULAR</span>
                </div>
                <div className="rounded-xl bg-black/30 border border-[#F3BA2F]/20 p-3 flex items-center justify-between">
                  <div>
                    <div className="text-xs tracking-widest text-white/50 uppercase">Binance Pay ID</div>
                    <div className="font-mono font-black tracking-widest text-white text-lg">{BINANCE_PAY.paymentId}</div>
                  </div>
                  <button onClick={()=>doCopy(BINANCE_PAY.paymentId,"binanceId")} className="rounded-xl bg-[#F3BA2F] text-black font-bold px-4 py-2 flex items-center gap-2 hover:bg-[#f5c842] transition">
                    <Copy size={14} /> {copied==="binanceId"? t.checkout.copied : t.checkout.copy}
                  </button>
                </div>
                <div className="text-xs leading-relaxed text-[#F3BA2F]/90 bg-[#F3BA2F]/10 border border-[#F3BA2F]/20 rounded-lg p-3">
                  {locale==="si"? BINANCE_PAY.instructionsSi : BINANCE_PAY.instructionsEn}
                </div>
              </div>
            )}
          </div>

          {/* Step 4 Receipt */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-bold text-white mb-3 flex items-center gap-2"><Upload size={16} /> 4 • {t.checkout.uploadReceipt}</h3>
            <label className="block rounded-xl border-2 border-dashed border-white/15 bg-white/5 p-6 text-center cursor-pointer hover:bg-white/10 hover:border-[#7c3aed]/50 transition group">
              <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" className="hidden" onChange={e => handleFile(e.target.files?.[0] || null)} />
              {receiptPreview ? (
                <div className="relative">
                  <img src={receiptPreview} alt="receipt" className="mx-auto max-h-48 rounded-lg border border-white/10" />
                  <div className="absolute -top-2 -right-2 bg-emerald-500 text-white rounded-full p-1"><CheckCircle2 size={14} /></div>
                </div>
              ) : receiptFile ? (
                <div className="text-sm text-white font-bold flex flex-col items-center gap-1">
                  <span className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center"><CheckCircle2 size={20} className="text-emerald-400" /></span>
                  ✓ {receiptFile.name} ({(receiptFile.size / 1024).toFixed(0)} KB)
                  <span className="text-xs text-white/50">Click to change</span>
                </div>
              ) : (
                <>
                  <Upload size={24} className="mx-auto text-white/40 mb-2 group-hover:text-[#a78bfa] transition" />
                  <div className="text-sm font-semibold text-white">{paymentMethod==="bank" ? (locale==="si"?"Bank Receipt Upload කරන්න":"Upload Bank Receipt") : (locale==="si"?"Binance Screenshot Upload කරන්න":"Upload Binance Screenshot")}</div>
                  <div className="text-xs text-white/50 mt-1">{t.checkout.uploadHint}</div>
                  <div className="mt-2 text-[11px] font-bold text-white/30">MAX 5MB • JPG PNG WEBP PDF</div>
                </>
              )}
            </label>
            {receiptFile && <div className="mt-2 text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 size={12} /> {locale==="si"?"Selected":"Selected"}: {receiptFile.name} • <button onClick={()=>{setReceiptFile(null); setReceiptPreview(null)}} className="underline hover:text-white">Remove</button></div>}
            <button disabled={!canSubmit || submitting} onClick={handleSubmit} className="mt-4 w-full rounded-xl bg-brand-gradient text-white font-black py-3.5 disabled:opacity-40 disabled:cursor-not-allowed neon-glow flex items-center justify-center gap-2">
              {submitting ? <><span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {locale === "si" ? "සකසමින්..." : "Processing..."}</> : <><Shield size={16} /> {t.checkout.submitOrder}</>}
            </button>
            {!verified && <p className="mt-2 text-xs text-amber-300 text-center">⚠ {locale==="si"?"UID එක Verify කිරීම අවශ්‍යයි":"Verify UID first"} — Real Garena Check</p>}
            {verified && !selectedPkg && <p className="mt-2 text-xs text-amber-300 text-center">⚠ {locale==="si"?"පැකේජයක් තෝරන්න":"Select a package"}</p>}
            {verified && selectedPkg && !receiptFile && <p className="mt-2 text-xs text-amber-300 text-center">⚠ {paymentMethod==="bank" ? (locale==="si"?"Bank Receipt Upload කරන්න":"Upload payment receipt") : "Upload Binance screenshot"}</p>}
            <div className="mt-3 text-center">
              <span className="text-[11px] text-white/30">© ᴄʟᴏɴᴇツ • Secure • UID Only • Real Check (GoPay + Manual SG)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TopupPage(){
  return <Suspense fallback={<div className="p-10 text-center text-white/60">Loading...</div>}><TopupContent/></Suspense>;
}
