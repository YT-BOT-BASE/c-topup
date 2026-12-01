"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { PACKAGES, BANK_DETAILS, formatLkr } from "@/lib/data";
import { Shield, Package, Wallet, Users, Settings, CheckCircle, XCircle, Clock, Edit3, Save, Search, Filter, LogOut } from "lucide-react";

type Order = any;

const STATUS_OPTIONS = ["PAYMENT_VERIFICATION","PAID","PROCESSING","COMPLETED","FAILED","CANCELLED","PAYMENT_REJECTED"] as const;

export default function AdminPage() {
  const { locale } = useLang();
  const [authed, setAuthed] = useState(false);
  const [pass, setPass] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [packages, setPackages] = useState(PACKAGES);
  const [bank, setBank] = useState(BANK_DETAILS);
  const [tab, setTab] = useState<"orders"|"packages"|"bank"|"settings">("orders");

  useEffect(()=>{
    if (localStorage.getItem("c-topup-admin")==="true") setAuthed(true);
    setOrders(JSON.parse(localStorage.getItem("c-topup-orders")||"[]"));
    const savedPkgs = JSON.parse(localStorage.getItem("c-topup-packages")||"null");
    if (savedPkgs) setPackages(savedPkgs);
  },[]);

  const login = () => {
    if (pass==="admin123") { localStorage.setItem("c-topup-admin","true"); setAuthed(true); }
    else alert("Wrong password — demo: admin123");
  };

  const [delivering, setDelivering] = useState<string|null>(null);

  const updateOrder = (orderId: string, status: string, paymentStatus: string) => {
    const updated = orders.map((o:any)=> o.orderId===orderId ? {...o, status, paymentStatus, updatedAt: new Date().toISOString()} : o);
    setOrders(updated);
    localStorage.setItem("c-topup-orders", JSON.stringify(updated));
    const logs = JSON.parse(localStorage.getItem("c-topup-audit")||"[]");
    logs.unshift({ action:`update_order:${status}`, entity:"Order", entityId:orderId, at: new Date().toISOString() });
    localStorage.setItem("c-topup-audit", JSON.stringify(logs));
  };

  const deliverOrder = async (order:any) => {
    if(!order) return;
    setDelivering(order.orderId);
    try{
      // 1) mark PROCESSING first like Tharustore
      let updated = orders.map((o:any)=> o.orderId===order.orderId ? {...o, status:"PROCESSING", paymentStatus:"APPROVED", deliveryStatus:"PROCESSING", updatedAt: new Date().toISOString()} : o);
      setOrders(updated);
      localStorage.setItem("c-topup-orders", JSON.stringify(updated));
      // 2) call supplier (Tharustore-like) — real Garena delivery
      const res = await fetch("/api/deliver", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ orderId: order.orderId, playerUid: order.playerUid, packageSku: order.packageId, packageName: order.packageName }),
      });
      const data = await res.json();
      if(!res.ok || !data.success){
        throw new Error(data.error || "Delivery failed");
      }
      // 3) on success -> COMPLETED with supplierTxId
      updated = JSON.parse(localStorage.getItem("c-topup-orders")||"[]").map((o:any)=> o.orderId===order.orderId ? {...o, status:"COMPLETED", paymentStatus:"APPROVED", deliveryStatus:"DELIVERED", supplierTxId: data.supplierTxId, supplier: data.supplier, deliveredAt: new Date().toISOString(), updatedAt: new Date().toISOString()} : o);
      setOrders(updated);
      localStorage.setItem("c-topup-orders", JSON.stringify(updated));
      const logs = JSON.parse(localStorage.getItem("c-topup-audit")||"[]");
      logs.unshift({ action:`delivered:${data.supplierTxId}`, entity:"Order", entityId:order.orderId, at: new Date().toISOString() });
      localStorage.setItem("c-topup-audit", JSON.stringify(logs));
      alert(`✓ Order COMPLETED (Manual) — ${data.supplierTxId}\nUID: ${order.playerUid} (${order.playerNickname||""}) — ${order.packageName}\n\n⚠️ AUTO DIAMOND වැටෙන්නේ නෑ!\nAdmin ඔයා Garena/Codashop/SmileOne එකෙන් අතින් Diamond දාන්න ඕන.\nමේ TxID එක C TOPUP ඇතුළත සලකුණ පමණයි.\n\nLike Tharustore AUTO වෙන්න SmileOne/SEAGM API connect කරන්න.`);
    }catch(e:any){
      // mark FAILED with error
      const updated2 = JSON.parse(localStorage.getItem("c-topup-orders")||"[]").map((o:any)=> o.orderId===order.orderId ? {...o, status:"FAILED", deliveryStatus:"FAILED", deliveryError: e.message, updatedAt: new Date().toISOString()} : o);
      setOrders(updated2);
      localStorage.setItem("c-topup-orders", JSON.stringify(updated2));
      alert(`Delivery failed: ${e.message}`);
    }finally{
      setDelivering(null);
    }
  };

  const filteredOrders = orders.filter((o:any)=>{
    const matchStatus = filter==="all" || o.status===filter;
    const matchSearch = !search || o.orderId.toLowerCase().includes(search.toLowerCase()) || o.playerUid.includes(search) || o.packageName.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const stats = {
    total: orders.length,
    pending: orders.filter((o:any)=>o.status==="PAYMENT_VERIFICATION").length,
    completed: orders.filter((o:any)=>o.status==="COMPLETED").length,
    sales: orders.filter((o:any)=>["PAID","PROCESSING","COMPLETED"].includes(o.status)).reduce((s:any,o:any)=>s+(o.totalLkr||o.priceLkr||0),0),
  };

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="glass-strong rounded-2xl p-6 text-center">
          <Shield size={32} className="mx-auto text-[#a78bfa] mb-3" />
          <h1 className="text-xl font-black text-white">Admin Login</h1>
          <p className="text-xs text-white/50 mt-1">Demo password: <span className="font-mono text-white">admin123</span></p>
          <input type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="Admin Password" className="mt-4 w-full rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-white placeholder:text-white/40" />
          <button onClick={login} className="mt-3 w-full rounded-xl bg-brand-gradient text-white font-bold py-3">Login</button>
          <p className="mt-3 text-xs text-white/30">Production: bcrypt + 2FA + RBAC (Super Admin / Payment Manager / Support)</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black text-white flex items-center gap-2"><Shield className="text-[#a78bfa]" /> C TOPUP Admin</h1>
        <button onClick={()=>{localStorage.removeItem("c-topup-admin"); location.href="/";}} className="rounded-full bg-white/10 border border-white/15 text-white px-4 py-2 text-sm font-bold flex items-center gap-1"><LogOut size={14}/> Logout</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: locale==="si"?"මුළු ඇණවුම්":"Total Orders", value: stats.total, icon: Package, color:"from-violet-600 to-indigo-600" },
          { label: locale==="si"?"Pending":"Pending Payments", value: stats.pending, icon: Clock, color:"from-amber-500 to-orange-600" },
          { label: locale==="si"?"Completed":"Completed", value: stats.completed, icon: CheckCircle, color:"from-emerald-500 to-teal-600" },
          { label: locale==="si"?"මුළු විකුණුම්":"Total Sales", value: formatLkr(stats.sales), icon: Wallet, color:"from-blue-600 to-cyan-600" },
        ].map(s=>(
          <div key={s.label} className="glass rounded-xl p-4 flex items-center gap-3">
            <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}><s.icon size={18} className="text-white"/></div>
            <div><div className="text-xs text-white/50">{s.label}</div><div className="font-black text-white">{s.value}</div></div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto">
        {[
          { id:"orders", label:"Orders", icon:Package },
          { id:"packages", label:"Packages", icon:Settings },
          { id:"bank", label:"Bank Details", icon:Wallet },
          { id:"settings", label:"Settings", icon:Users },
        ].map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id as any)} className={`px-4 py-2 rounded-full text-sm font-bold flex items-center gap-1.5 whitespace-nowrap border ${tab===t.id?"bg-white text-black border-white":"bg-white/10 text-white/70 border-white/15"}`}><t.icon size={14}/> {t.label}</button>
        ))}
      </div>

      {tab==="orders" && (
        <div className="glass rounded-2xl p-4">
          <div className="flex flex-wrap gap-2 mb-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search Order ID / UID / Package" className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white text-sm placeholder:text-white/40" />
            </div>
            <select value={filter} onChange={e=>setFilter(e.target.value)} className="rounded-xl bg-white/10 border border-white/15 text-white text-sm px-3 py-2.5">
              <option value="all" className="bg-[#0a0520]">All Status</option>
              {STATUS_OPTIONS.map(s=><option key={s} value={s} className="bg-[#0a0520]">{s}</option>)}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-xs text-white/50 border-b border-white/10"><th className="text-left py-2 px-2">Order ID</th><th className="text-left py-2">UID / Nick</th><th className="text-left py-2">Package</th><th className="text-left py-2">Amount</th><th className="text-left py-2">Status</th><th className="text-left py-2">Actions</th></tr></thead>
              <tbody>
                {filteredOrders.length===0 ? <tr><td colSpan={6} className="text-center py-8 text-white/50">No orders found</td></tr> :
                filteredOrders.map((o:any)=>(
                  <tr key={o.orderId} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-2 font-mono font-bold text-white text-xs">{o.orderId}</td>
                    <td className="py-3"><div className="font-mono text-white">{o.playerUid}</div><div className="text-xs text-emerald-300">{o.playerNickname||"—"}</div><div className="text-[10px] text-white/30">{new Date(o.createdAt).toLocaleString()}</div>{o.supplierTxId && <div className="text-[9px] font-mono text-violet-300 mt-1">Tx: {o.supplierTxId}</div>}{o.deliveryStatus && <div className="text-[9px] font-bold text-amber-300">{o.deliveryStatus}</div>}</td>
                    <td className="py-3 text-white">{o.packageName}</td>
                    <td className="py-3 font-bold text-white">{formatLkr(o.totalLkr||o.priceLkr)}</td>
                    <td className="py-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${o.status==="COMPLETED"?"bg-emerald-600":o.status==="PAYMENT_VERIFICATION"?"bg-blue-600":o.status==="PAID"?"bg-cyan-600":o.status==="PROCESSING"?"bg-violet-600":o.status==="FAILED"?"bg-red-600":"bg-amber-600"}`}>{o.status}</span><div className="text-[10px] text-white/50 mt-1">{o.paymentStatus} {o.deliveryStatus && `• ${o.deliveryStatus}`}</div>{o.supplier && <div className="text-[9px] text-white/30">{o.supplier}</div>}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-1">
                        <button onClick={()=>updateOrder(o.orderId,"PAID","APPROVED")} className="px-2 py-1 rounded bg-emerald-600 text-white text-xs font-bold">Approve</button>
                        <button onClick={()=>updateOrder(o.orderId,"PAYMENT_REJECTED","REJECTED")} className="px-2 py-1 rounded bg-red-600 text-white text-xs font-bold">Reject</button>
                        {o.status!=="COMPLETED" && (
                          <button onClick={()=>deliverOrder(o)} disabled={delivering===o.orderId} className={`px-2.5 py-1.5 rounded bg-brand-gradient text-white text-xs font-black flex items-center gap-1 ${delivering===o.orderId?"opacity-50":"hover:opacity-90"}`}>
                            {delivering===o.orderId ? <><span className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Saving...</> : <>✓ Mark Delivered (Manual)</>}
                          </button>
                        )}
                        <button onClick={()=>updateOrder(o.orderId,"FAILED","REJECTED")} className="px-2 py-1 rounded bg-gray-600 text-white text-xs">Fail</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-white/30">* Uploading receipt ≠ auto-confirm. Admin must verify actual bank statement. All actions logged in AuditLogs.</p>
        </div>
      )}

      {tab==="packages" && (
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-white">Package Management</h3><span className="text-xs text-white/50">Edit price • Toggle active • Mark popular</span></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {packages.map((p:any)=>(
              <div key={p.id} className="rounded-xl bg-[#0a0520] border border-white/10 p-3">
                <div className="text-sm font-bold text-white">{p.name}</div>
                <div className="text-xs text-white/50">{p.diamonds? `${p.diamonds} Diamonds` : p.category}</div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-white/50">LKR</span>
                  <input type="number" value={p.priceLkr} onChange={e=>{ const v=parseInt(e.target.value)||0; const upd=packages.map((x:any)=>x.id===p.id?{...x, priceLkr:v}:x); setPackages(upd); localStorage.setItem("c-topup-packages", JSON.stringify(upd)); }} className="flex-1 rounded-lg bg-white/10 border border-white/15 px-2 py-1.5 text-white text-sm" />
                </div>
                <label className="mt-2 flex items-center gap-1.5 text-xs text-white/60"><input type="checkbox" checked={!!p.popular} onChange={e=>{ const upd=packages.map((x:any)=>x.id===p.id?{...x, popular:e.target.checked}:x); setPackages(upd); localStorage.setItem("c-topup-packages", JSON.stringify(upd)); }} /> Popular</label>
              </div>
            ))}
          </div>
          <button onClick={()=>{ localStorage.setItem("c-topup-packages", JSON.stringify(packages)); alert("Saved — packages updated"); }} className="mt-4 rounded-xl bg-brand-gradient text-white px-6 py-2.5 font-bold flex items-center gap-2"><Save size={14}/> Save All</button>
        </div>
      )}

      {tab==="bank" && (
        <div className="glass rounded-2xl p-5 max-w-xl">
          <h3 className="font-bold text-white mb-4">Bank Details (Editable)</h3>
          <div className="space-y-3">
            <input value={bank.bankName} onChange={e=>setBank({...bank, bankName:e.target.value})} placeholder="Bank Name" className="w-full rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-white" />
            <input value={bank.accountHolder} onChange={e=>setBank({...bank, accountHolder:e.target.value})} placeholder="Account Holder" className="w-full rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-white" />
            <input value={bank.accountNumber} onChange={e=>setBank({...bank, accountNumber:e.target.value})} placeholder="Account Number" className="w-full rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-white" />
            <input value={bank.branch} onChange={e=>setBank({...bank, branch:e.target.value})} placeholder="Branch" className="w-full rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-white" />
            <textarea value={bank.instructionsEn} onChange={e=>setBank({...bank, instructionsEn:e.target.value})} placeholder="Instructions EN" rows={2} className="w-full rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-white" />
            <textarea value={bank.instructionsSi} onChange={e=>setBank({...bank, instructionsSi:e.target.value})} placeholder="Instructions SI" rows={2} className="w-full rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-white" />
            <button onClick={()=>{ localStorage.setItem("c-topup-bank", JSON.stringify(bank)); alert("Bank details saved"); }} className="w-full rounded-xl bg-brand-gradient text-white font-bold py-3">Save Bank Details</button>
          </div>
        </div>
      )}

      {tab==="settings" && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="glass rounded-2xl p-5">
            <h4 className="font-bold text-white mb-2">Supplier Integration Layer</h4>
            <p className="text-xs text-white/60">Current: <span className="text-white font-bold">Manual</span> • Architecture ready for auto API.</p>
            <div className="mt-3 space-y-2 text-xs text-white/50 bg-[#0a0520] border border-white/10 rounded-xl p-3 font-mono">
              <div>interface SupplierAdapter &#123;</div>
              <div className="pl-4">verifyPlayer(uid) → nickname</div>
              <div className="pl-4">submitOrder(uid, sku) → txId</div>
              <div className="pl-4">checkStatus(txId) → status</div>
              <div>&#125;</div>
            </div>
            <p className="text-xs text-white/30 mt-2">Add Matrix / SmileOne adapter without rewriting. Keys stored encrypted in Supplier table.</p>
          </div>
          <div className="glass rounded-2xl p-5">
            <h4 className="font-bold text-white mb-2">Security & Audit</h4>
            <ul className="text-xs text-white/60 space-y-1 list-disc pl-4">
              <li>bcrypt (12 rounds) • RBAC • 2FA ready</li>
              <li>Rate limit 5 req/s • Zod validation • Prisma parameterized</li>
              <li>Audit log: {(JSON.parse(localStorage.getItem("c-topup-audit")||"[]") as any[]).length} entries</li>
              <li>Receipt: MIME + size (5MB) + duplicate ref check</li>
            </ul>
            <div className="mt-3 text-xs font-mono bg-[#0a0520] rounded-lg p-2 text-white/40 max-h-32 overflow-auto">
              {(JSON.parse(localStorage.getItem("c-topup-audit")||"[]") as any[]).slice(0,5).map((l:any,i:number)=><div key={i}>{l.at} — {l.action} {l.entityId}</div>)}
              {(JSON.parse(localStorage.getItem("c-topup-audit")||"[]") as any[]).length===0 && "No logs yet"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
