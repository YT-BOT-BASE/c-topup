import { NextResponse } from "next/server";
import { PACKAGES } from "@/lib/data";
export async function GET(){
  return NextResponse.json({ packages: PACKAGES.filter(p=>p.isActive) });
}
