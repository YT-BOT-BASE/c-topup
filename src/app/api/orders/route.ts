import { NextResponse } from "next/server";
import { z } from "zod";
import { generateOrderId } from "@/lib/utils";
import { PACKAGES } from "@/lib/data";

const createSchema = z.object({
  playerUid: z.string().regex(/^\d{8,12}$/),
  playerNickname: z.string().optional(),
  packageId: z.string(),
  guestEmail: z.string().email().optional(),
  guestPhone: z.string().optional(),
  receiptBase64: z.string().optional(), // mock
});

export async function POST(req: Request){
  try{
    const body = await req.json();
    const data = createSchema.parse(body);
    const pkg = PACKAGES.find(p=>p.id===data.packageId);
    if (!pkg) return NextResponse.json({ error:"Package not found" },{status:404});

    const orderId = generateOrderId();
    const order = {
      orderId,
      playerUid: data.playerUid,
      playerNickname: data.playerNickname,
      packageId: pkg.id,
      packageName: pkg.name,
      priceLkr: pkg.priceLkr,
      totalLkr: pkg.priceLkr,
      paymentStatus: "VERIFICATION",
      status: "PAYMENT_VERIFICATION",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // In production: prisma.order.create with transaction + receipt upload to S3 + audit log
    // For demo, return order; frontend also persists to localStorage
    return NextResponse.json({ success:true, order }, { status:201 });
  }catch(e:any){
    return NextResponse.json({ error: e.message || "Invalid" }, {status:400});
  }
}

export async function GET(req: Request){
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("orderId");
  if (!id) return NextResponse.json({ error:"orderId required" },{status:400});
  // In production: prisma.order.findUnique + auth check so users can't see others' orders
  return NextResponse.json({ error:"Use client localStorage or DB lookup — not found in demo without DB", id },{status:404});
}
