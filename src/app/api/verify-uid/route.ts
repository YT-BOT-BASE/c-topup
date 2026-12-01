import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupplierAdapter } from "@/lib/supplier";

const schema = z.object({ uid: z.string().regex(/^\d{8,12}$/, "UID must be 8-12 digits") });

export async function POST(req: Request){
  try{
    const body = await req.json();
    const { uid } = schema.parse(body);
    const adapter = getSupplierAdapter();
    const result = await adapter.verifyPlayer(uid);
    if (!result.valid) return NextResponse.json({ valid:false, message:"UID not found" }, { status:404 });
    return NextResponse.json({ valid:true, nickname: result.nickname, uid });
  }catch(e:any){
    return NextResponse.json({ valid:false, error: e.message || "Invalid request" }, { status:400 });
  }
}
