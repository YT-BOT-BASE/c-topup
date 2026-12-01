import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupplierAdapter } from "@/lib/supplier";

const schema = z.object({
  orderId: z.string().min(1),
  playerUid: z.string().regex(/^\d{8,12}$/),
  packageSku: z.string().min(1),
  packageName: z.string().optional(),
});

export async function POST(req: Request){
  try{
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if(!parsed.success){
      return NextResponse.json({ error: "Invalid payload", details: parsed.error.flatten() }, { status: 400 });
    }
    const { orderId, playerUid, packageSku } = parsed.data;
    const adapter = getSupplierAdapter();
    const result = await adapter.submitOrder({ uid: playerUid, packageSku, orderId });
    // also check status immediately
    const status = await adapter.checkStatus(result.supplierTxId).catch(()=> result.status);
    return NextResponse.json({
      success: true,
      orderId,
      supplier: adapter.name,
      supplierTxId: result.supplierTxId,
      status: status || result.status,
      raw: result.raw,
      message: status === "completed" ? "Order marked COMPLETED (Manual) — Admin must top-up diamonds manually in Garena/Codashop" : "Processing — supplier accepted",
      messageSi: status === "completed" ? "Order COMPLETED ලෙස සලකුණු කළා (Manual) — Admin Garena/Codashop එකෙන් Diamond දාන්න ඕන" : "සකසමින් — Supplier පිළිගත්තා",
      warning: "NO_AUTO_TOPUP — This TxID is internal only. Diamonds are NOT auto-credited to Free Fire until admin tops up manually or connects SmileOne/SEAGM API.",
      warningSi: "AUTO නොවේ — මේ TxID එක C TOPUP ඇතුළත පමණයි. Admin අතින් Garena එකේ Diamond දැමුවොත් විතරයි game එකට වැටෙන්නේ",
    });
  }catch(e:any){
    return NextResponse.json({ success:false, error: e.message || "Delivery failed", messageSi: "Delivery අසාර්ථකයි" }, { status: 500 });
  }
}
