import { NextResponse } from "next/server";
export async function GET(){
  return NextResponse.json({ status:"ok", service:"C TOPUP", time: new Date().toISOString(), version:"1.0.0", payment:"bank_transfer", supplier:"manual" });
}
