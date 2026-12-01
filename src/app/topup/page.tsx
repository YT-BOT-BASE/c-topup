"use client";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PACKAGES, BANK_DETAILS, formatLkr } from "@/lib/data";
import { PackageCard } from "@/components/PackageCard";
import { useLang } from "@/lib/i18n";
import { isValidUid, mockVerifyUid, generateOrderId } from "@/lib/utils";
import { Shield, Upload, CheckCircle2, AlertCircle, Gem } from "lucide-react";

function TopupContent(){
  const { t, locale } = useLang();
  const params = useSearchParams();
  const preselected = params.get("pkg");

  const [uid, setUid] = useState("");
  const [nickname, setNickname] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [selectedPkgId, setSelectedPkgId] = useState<string | null>(preselected || null);
  const [filter, setFilter] = useState<"all" | "diamonds" | "membership" | "pass">("all");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ orderId: string } | null>(null);

  const selectedPkg = PACKAGES.find(p => p.id === selectedPkgId) || null;

  const handleVerify = async () => {
    setVerifyError("");
    if (!isValidUid(uid)) { setVerifyError(t.checkout.uidError); return; }
    setVerifying(true); setVerified(false); setNickname(null);
    const res = await mockVerifyUid(uid);
    setVerifying(false);
    if (res.valid) { setVerified(true); setNickname(res.nickname || null); }
    else setVerifyError(t.checkout.notFound);
  };

  const handleFile = (f: File | null) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { alert("File too large — max 5MB"); return; }
    const allowed = ["image/jpeg","image/png","image/webp","application/pdf"];
    if (!allowed.includes(f.type)) { alert("Only JPG, PNG, WEBP, PDF allowed"); return; }
    setReceiptFile(f);
    if (f.type.startsWith("image/")) setReceiptPreview(URL.createObjectURL(f));
    else setReceiptPreview(null);
  };

  const canSubmit = verified && selectedPkg && receiptFile && isValidUid(uid);

  const handleSubmit = async () => {
    if (!canSubmit || !selectedPkg) return;
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1200));
    const orderId = generateOrderId();
    const orders = JSON.parse(localStorage.getItem("c-topup-orders") || "[]");
    orders.unshift({
      orderId, playerUid: uid, playerNickname: nickname, packageId: selectedPkg.id,
      packageName: selectedPkg.name, priceLkr: selectedPkg.priceLkr, totalLkr: selectedPkg.priceLkr,
      paymentStatus: "VERIFICATION", status: "PAYMENT_VERIFICATION",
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
          <p className="text-white/60 text-sm mt-2">{locale === "si" ? "ඔබේ ඇණවුම ලැබී ඇත. Admin විසින් බැංකු ගෙවීම Verify කරනු ඇත." : "Your order has been received. Admin will verify your bank payment."}</p>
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
            <div className="mt-2 flex justify-between text-sm text-white"><span>Player UID</span><span className="font-mono font-bold">{uid}</span></div>
            {nickname && <div className="flex justify-between text-sm text-white/70"><span>Nickname</span><span>{nickname}</span></div>}
            <div className="flex justify-between text-sm text-white"><span>Package</span><span className="font-bold">{selectedPkg?.name}</span></div>
            <div className="flex justify-between text-sm text-white font-black border-t border-white/10 pt-2 mt-2"><span>Total</span><span>{selectedPkg && formatLkr(selectedPkg.priceLkr)}</span></div>
            <div className="mt-3 flex items-start gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{locale === "si" ? BANK_DETAILS.instructionsSi : BANK_DETAILS.instructionsEn}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filtered = filter === "all" ? PACKAGES : PACKAGES.filter(p => p.category === filter);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
      <div className="glass-strong rounded-2xl p-4 flex items-center gap-4 mb-6">
        <img src="/images/ff-hero.png" alt="Free Fire" className="h-14 w-14 rounded-xl object-cover bg-brand-gradient" onError={(e)=>{(e.target as HTMLImageElement).src=""}} />
        <div>
          <div className="text-white font-black">FREE FIRE • UID TOP-UP</div>
          <div className="text-xs text-white/60">Garena Free Fire • Sri Lanka • LKR • {locale === "si" ? "UID පමණයි" : "UID Only"}</div>
        </div>
        <div className="ml-auto hidden sm:flex items-center gap-2 text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/20 px-3 py-1.5 rounded-full">● MANUAL + AUTO READY</div>
      </div>

      <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
        <div className="space-y-5">
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="h-7 w-7 rounded-full bg-brand-gradient flex items-center justify-center text-white text-xs font-black">1</span>
              <h2 className="font-bold text-white">{t.checkout.uid}</h2>
              <span className="ml-auto text-xs text-white/50 flex items-center gap-1"><Shield size={12} /> No password needed</span>
            </div>
            <div className="flex gap-2">
              <input value={uid} onChange={e => { setUid(e.target.value); setVerified(false); setNickname(null); setVerifyError(""); }} placeholder={t.checkout.uidPlaceholder}
                className="flex-1 rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-[#7c3aed] focus:bg-white/15" />
              <button onClick={handleVerify} disabled={verifying} className="rounded-xl bg-brand-gradient text-white font-bold px-6 py-3 disabled:opacity-50 shrink-0">
                {verifying ? t.checkout.verifying : t.checkout.verify}
              </button>
            </div>
            {verifyError && <div className="mt-2 flex items-center gap-1.5 text-xs text-red-400"><AlertCircle size={12} /> {verifyError}</div>}
            {verified && nickname && <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400"><CheckCircle2 size={12} /> {t.checkout.verified}: <span className="font-bold text-white">{nickname}</span></div>}
            {!verified && !verifyError && <p className="mt-2 text-xs text-white/40">{locale === "si" ? "UID එක 8-12 ඉලක්කම් — Profile එකේ UID Copy කර Paste කරන්න" : "8-12 digit UID — copy from your Free Fire profile"}</p>}
          </div>

          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="h-7 w-7 rounded-full bg-brand-gradient flex items-center justify-center text-white text-xs font-black">2</span>
              <h2 className="font-bold text-white">{t.checkout.selectPackage}</h2>
            </div>
            <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1">
              {[
                { id: "all", label: locale === "si" ? "සියල්ල" : "All" },
                { id: "diamonds", label: "Diamonds" },
                { id: "membership", label: "Membership" },
                { id: "pass", label: "Pass / EVO" },
              ].map(f => (
                <button key={f.id} onClick={() => setFilter(f.id as any)} className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border ${filter === f.id ? "bg-white text-black border-white" : "bg-white/10 text-white/70 border-white/15"}`}>{f.label}</button>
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
          <div className="glass rounded-2xl p-5">
            <h3 className="font-bold text-white mb-3 flex items-center gap-2"><Gem size={16} className="text-[#a78bfa]" /> {t.checkout.review}</h3>
            {!selectedPkg ? (
              <div className="rounded-xl bg-white/5 border border-white/10 p-6 text-center text-sm text-white/50">{locale === "si" ? "පැකේජයක් තෝරන්න" : "Select a package to continue"}</div>
            ) : (
              <div className="rounded-xl bg-[#0a0520] border border-white/10 p-4">
                <div className="flex justify-between text-sm text-white"><span className="text-white/60">Package</span><span className="font-bold">{locale === "si" ? selectedPkg.nameSi : selectedPkg.name}</span></div>
                <div className="flex justify-between text-sm text-white mt-1"><span className="text-white/60">Player UID</span><span className="font-mono">{uid || "—"}</span></div>
                {verified && nickname && <div className="flex justify-between text-xs text-emerald-400 mt-1"><span>Nickname</span><span>{nickname}</span></div>}
                <div className="flex justify-between text-white font-black text-lg border-t border-white/10 pt-3 mt-3"><span>{t.checkout.total}</span><span>{formatLkr(selectedPkg.priceLkr)}</span></div>
              </div>
            )}
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="font-bold text-white mb-3">3 • {t.checkout.bankTitle}</h3>
            <div className="rounded-xl bg-gradient-to-br from-[#1a1033] to-[#0f0a2e] border border-white/10 p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-white/50">Bank</span><span className="text-white font-bold">{BANK_DETAILS.bankName}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Account Holder</span><span className="text-white font-bold">{BANK_DETAILS.accountHolder}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Account No</span><span className="text-white font-mono font-bold tracking-widest">{BANK_DETAILS.accountNumber}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Branch</span><span className="text-white">{BANK_DETAILS.branch}</span></div>
              <div className="mt-3 text-xs leading-relaxed text-amber-200 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">{locale === "si" ? BANK_DETAILS.instructionsSi : BANK_DETAILS.instructionsEn}</div>
            </div>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="font-bold text-white mb-3 flex items-center gap-2"><Upload size={16} /> 4 • {t.checkout.uploadReceipt}</h3>
            <label className="block rounded-xl border-2 border-dashed border-white/15 bg-white/5 p-6 text-center cursor-pointer hover:bg-white/10 hover:border-[#7c3aed]/50 transition">
              <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" className="hidden" onChange={e => handleFile(e.target.files?.[0] || null)} />
              {receiptPreview ? (
                <img src={receiptPreview} alt="receipt" className="mx-auto max-h-48 rounded-lg" />
              ) : receiptFile ? (
                <div className="text-sm text-white font-bold">✓ {receiptFile.name} ({(receiptFile.size / 1024).toFixed(0)} KB)</div>
              ) : (
                <>
                  <Upload size={24} className="mx-auto text-white/40 mb-2" />
                  <div className="text-sm font-semibold text-white">{t.checkout.uploadReceipt}</div>
                  <div className="text-xs text-white/50 mt-1">{t.checkout.uploadHint}</div>
                </>
              )}
            </label>
            {receiptFile && <div className="mt-2 text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 size={12} /> Selected: {receiptFile.name}</div>}
            <button disabled={!canSubmit || submitting} onClick={handleSubmit} className="mt-4 w-full rounded-xl bg-brand-gradient text-white font-black py-3.5 disabled:opacity-40 disabled:cursor-not-allowed neon-glow">
              {submitting ? (locale === "si" ? "සකසමින්..." : "Processing...") : t.checkout.submitOrder}
            </button>
            {!verified && <p className="mt-2 text-xs text-amber-300 text-center">⚠ Verify UID first</p>}
            {verified && !selectedPkg && <p className="mt-2 text-xs text-amber-300 text-center">⚠ Select a package</p>}
            {verified && selectedPkg && !receiptFile && <p className="mt-2 text-xs text-amber-300 text-center">⚠ Upload payment receipt</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TopupPage(){
  return <Suspense fallback={<div className="p-10 text-center text-white/60">Loading...</div>}><TopupContent/></Suspense>;
}
