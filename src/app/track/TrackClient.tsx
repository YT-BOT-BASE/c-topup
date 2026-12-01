"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { formatLkr } from "@/lib/data";
import { Search, Package, Clock, CheckCircle, XCircle, AlertTriangle, Copy } from "lucide-react";

type Order = any;
const statusMeta: Record<string, { labelSi: string; labelEn: string; color: string; icon: any }> = {
  PENDING_PAYMENT: { labelSi: "ගෙවීම Pending", labelEn: "Pending Payment", color: "bg-amber-500", icon: Clock },
  PAYMENT_VERIFICATION: { labelSi: "ගෙවීම Verify වෙමින්", labelEn: "Payment Verification", color: "bg-blue-500", icon: Clock },
  PAYMENT_REJECTED: { labelSi: "ගෙවීම Rejected", labelEn: "Payment Rejected", color: "bg-red-500", icon: XCircle },
  PAID: { labelSi: "ගෙවීම Confirmed", labelEn: "Paid", color: "bg-blue-600", icon: CheckCircle },
  PROCESSING: { labelSi: "සකසමින්", labelEn: "Processing", color: "bg-violet-600", icon: Clock },
  COMPLETED: { labelSi: "සම්පූර්ණයි", labelEn: "Completed", color: "bg-emerald-500", icon: CheckCircle },
  FAILED: { labelSi: "Failed", labelEn: "Failed", color: "bg-red-600", icon: XCircle },
  CANCELLED: { labelSi: "Cancelled", labelEn: "Cancelled", color: "bg-gray-500", icon: XCircle },
};

export function TrackClient(){
  const { t, locale } = useLang();
  const params = useSearchParams();
  const initial = params.get("id") || "";
  const [id, setId] = useState(initial);
  const [order, setOrder] = useState<Order | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  const doSearch = () => {
    setNotFound(false); setOrder(null);
    if (!id.trim()) return;
    const orders: Order[] = JSON.parse(localStorage.getItem("c-topup-orders") || "[]");
    const found = orders.find((o: any) => o.orderId.toLowerCase() === id.trim().toLowerCase()) || null;
    if (found) setOrder(found); else setNotFound(true);
  };
  useEffect(() => { if (initial) doSearch(); }, []);

  const meta = order ? statusMeta[order.status] || statusMeta.PENDING_PAYMENT : null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-black text-white text-center">{t.track.title}</h1>
      <p className="text-sm text-white/60 text-center mt-1">{locale === "si" ? "ඔබේ Order ID එකෙන් ඇණවුමේ තත්ත්වය බලන්න" : "Track your order status with your Order ID"}</p>
      <div className="mt-6 glass rounded-2xl p-5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input value={id} onChange={e => setId(e.target.value)} onKeyDown={e => e.key === "Enter" && doSearch()} placeholder={t.track.placeholder}
              className="w-full pl-9 pr-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-[#7c3aed]" />
          </div>
          <button onClick={doSearch} className="rounded-xl bg-brand-gradient text-white font-bold px-6 py-3">{t.track.btn}</button>
        </div>
        {notFound && <div className="mt-4 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-300 flex items-center gap-2"><AlertTriangle size={16} /> {t.track.notFound} — "{id}"</div>}
        {order && meta && (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl bg-[#0a0520] border border-white/10 p-5">
              <div className="flex items-center justify-between">
                <div className="text-xs tracking-widest text-white/50 uppercase">Order ID</div>
                <button onClick={() => { navigator.clipboard.writeText(order.orderId); setCopied(true); setTimeout(()=>setCopied(false),1500); }} className="text-xs text-white/60 flex items-center gap-1 hover:text-white"><Copy size={12} /> {copied ? "Copied!" : "Copy"}</button>
              </div>
              <div className="text-xl font-black tracking-widest text-white mt-1">{order.orderId}</div>
              <div className={`mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white ${meta.color}`}>
                <meta.icon size={14} /> {locale === "si" ? meta.labelSi : meta.labelEn}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="glass rounded-xl p-3"><div className="text-xs text-white/50">Player UID</div><div className="font-mono font-bold text-white">{order.playerUid}</div>{order.playerNickname && <div className="text-xs text-emerald-400">{order.playerNickname}</div>}</div>
              <div className="glass rounded-xl p-3"><div className="text-xs text-white/50">Package</div><div className="font-bold text-white">{order.packageName}</div><div className="text-xs text-white/60">{formatLkr(order.totalLkr ?? order.priceLkr)}</div></div>
              <div className="glass rounded-xl p-3"><div className="text-xs text-white/50">Payment</div><div className="font-bold text-white">{order.paymentStatus}</div><div className="text-xs text-white/50">Bank Transfer</div>{order.supplierTxId && <div className="text-[10px] font-mono text-violet-300 mt-1">Tx: {order.supplierTxId}</div>}</div>
              <div className="glass rounded-xl p-3"><div className="text-xs text-white/50">Date</div><div className="font-bold text-white">{new Date(order.createdAt).toLocaleString(locale === "si" ? "si-LK" : "en-GB")}</div>{order.deliveredAt && <div className="text-[10px] text-emerald-300 mt-1">Delivered: {new Date(order.deliveredAt).toLocaleString()}</div>}</div>
            </div>
            {order.supplierTxId && (
              <div className={`glass rounded-xl p-4 ${order.status==="COMPLETED" ? "bg-emerald-500/5 border-emerald-500/20" : "bg-amber-500/5 border-amber-500/20"}`}>
                <div className="text-xs font-bold uppercase tracking-widest" style={{color: order.status==="COMPLETED"?"#6ee7b7":"#fcd34d"}}>{order.status==="COMPLETED"?"Order Marked Completed (Manual)":"Processing"}</div>
                <div className="mt-2 text-sm text-white">✓ <span className="font-bold">{order.playerNickname || order.playerUid}</span> — {order.packageName} — <span className={order.status==="COMPLETED"?"text-emerald-300":"text-amber-300"}>{order.status==="COMPLETED"?"Admin confirmed":"Pending admin"}</span></div>
                <div className="text-xs font-mono text-white/60 mt-1">TxID: {order.supplierTxId} {order.supplier && `• ${order.supplier}`}</div>
                <div className="text-[11px] text-amber-200/70 mt-2">⚠️ {order.status==="COMPLETED"?"Admin Garena/Codashop එකෙන් Diamond දැමූ බව සලකුණු කළා. Game එකේ නොපෙනේ නම් WhatsApp කරන්න.":"Admin තාම Diamond දමමින්"}</div>
              </div>
            )}
            <div className="glass rounded-xl p-4">
              <h4 className="font-bold text-white text-sm mb-3 flex items-center gap-2"><Package size={16} /> Timeline</h4>
              <div className="space-y-2 text-sm">
                {[
                  { k: "PENDING_PAYMENT", done: true, label: locale==="si"?"ඇණවුම නිර්මාණය කරන ලදී":"Order Created" },
                  { k: "PAYMENT_VERIFICATION", done: ["PAYMENT_VERIFICATION","PAID","PROCESSING","COMPLETED"].includes(order.status), label: locale==="si"?"ගෙවීම Verify වෙමින් — Admin බලමින්":"Payment Verification — admin checking bank" },
                  { k: "PAID", done: ["PAID","PROCESSING","COMPLETED"].includes(order.status), label: locale==="si"?"ගෙවීම Confirmed":"Payment Confirmed" },
                  { k: "PROCESSING", done: ["PROCESSING","COMPLETED"].includes(order.status), label: locale==="si"?"Diamonds සකසමින්":"Processing diamonds" },
                  { k: "COMPLETED", done: order.status==="COMPLETED", label: locale==="si"?"සම්පූර්ණයි — Admin Delivered ලෙස සලකුණු කළා":"Completed — Admin marked as delivered" },
                ].map(step => (
                  <div key={step.k} className="flex items-center gap-3">
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 ${step.done ? "bg-emerald-500 text-white" : "bg-white/10 text-white/40 border border-white/10"}`}>
                      {step.done ? <CheckCircle size={12} /> : <Clock size={12} />}
                    </div>
                    <span className={`text-sm ${step.done ? "text-white font-medium" : "text-white/40"}`}>{step.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-xs text-white/40 text-center">Need help? <a href="https://wa.me/94724389699" className="text-[#25D366] font-bold">WhatsApp +94 72 438 9699</a></div>
          </div>
        )}
        {!order && !notFound && (
          <div className="mt-8 text-center">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
              <Package size={24} className="text-white/30" />
            </div>
            <p className="text-sm text-white/50">{locale==="si" ? "ඔබේ Order ID එක ඇතුළත් කර Track කරන්න" : "Enter your Order ID to track"}</p>
            <a href="/topup" className="inline-block mt-3 rounded-full bg-white/10 border border-white/15 text-white px-5 py-2 text-sm font-bold">Go to Top-Up →</a>
          </div>
        )}
      </div>
    </div>
  );
}
