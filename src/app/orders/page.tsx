"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { formatLkr } from "@/lib/data";
import { Package, Clock, Search } from "lucide-react";

export default function OrdersPage() {
  const { locale } = useLang();
  const [orders, setOrders] = useState<any[]>([]);
  useEffect(()=>{ setOrders(JSON.parse(localStorage.getItem("c-topup-orders")||"[]")); }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-black text-white">{locale==="si"?"මගේ ඇණවුම්":"My Orders"}</h1>
      <p className="text-sm text-white/60 mt-1">{locale==="si"?"ඔබගේ සියලු ඇණවුම් මෙහි දිස් වේ (Guest checkout — local storage)":"All your orders (guest — stored locally)"}</p>

      {orders.length===0 ? (
        <div className="mt-8 glass rounded-2xl p-8 text-center">
          <Package size={32} className="mx-auto text-white/20 mb-3" />
          <p className="text-white/60 text-sm">No orders yet</p>
          <Link href="/topup" className="inline-block mt-4 rounded-full bg-brand-gradient text-white px-6 py-2.5 text-sm font-bold">Go to Top-Up</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {orders.map((o:any)=>(
            <Link key={o.orderId} href={`/track?id=${o.orderId}`} className="block glass rounded-2xl p-4 hover:bg-white/10 transition">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-mono font-black text-white tracking-widest text-sm">{o.orderId}</div>
                  <div className="text-xs text-white/50">{o.packageName} • UID {o.playerUid} {o.playerNickname?`• ${o.playerNickname}`:""}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-white text-sm">{formatLkr(o.totalLkr||o.priceLkr)}</div>
                  <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block ${o.status==="COMPLETED"?"bg-emerald-500 text-white":o.status==="PAYMENT_VERIFICATION"?"bg-blue-500 text-white":"bg-amber-500 text-white"}`}>{o.status}</div>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-1 text-xs text-white/40"><Clock size={12} /> {new Date(o.createdAt).toLocaleString()}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
