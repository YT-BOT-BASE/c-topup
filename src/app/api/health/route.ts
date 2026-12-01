import { NextResponse } from "next/server";
import { getSupplierAdapter } from "@/lib/supplier";
export async function GET(){
  const supplier = getSupplierAdapter().name;
  const mode = process.env.SUPPLIER_MODE || "manual";
  return NextResponse.json({ status:"ok", service:"C TOPUP", time: new Date().toISOString(), version:"1.0.0", payment:"bank_transfer", supplier, mode, region: process.env.TOPUPKIT_REGION || "SG" });
}
