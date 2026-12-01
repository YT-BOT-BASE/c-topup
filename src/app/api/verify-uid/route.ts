import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupplierAdapter } from "@/lib/supplier";
import { normalizeUid, isValidUid } from "@/lib/utils";

const schema = z.object({ uid: z.string().min(1) });

export async function POST(req: Request){
  try{
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if(!parsed.success){
      return NextResponse.json({ valid:false, message:"UID required", messageSi:"UID එක අවශ්‍යයි" }, { status:400 });
    }
    let uid = normalizeUid(String(parsed.data.uid));

    // Strict validation - same as frontend
    if(!isValidUid(uid)){
      let msg = "UID must be 8-12 digits, cannot start with 0";
      let msgSi = "UID එක 8-12 ඉලක්කම් විය යුතුයි, 0 න් ආරම්භ විය නොහැක";
      if(uid.length < 8) { msg = "UID too short (8-12 digits)"; msgSi = "UID එක කෙටියි (8-12)"; }
      else if(uid.length > 12) { msg = "UID too long (8-12 digits)"; msgSi = "UID එක දිගයි (8-12)"; }
      else if(uid.startsWith("0")) { msg = "UID cannot start with 0"; msgSi = "UID 0 න් ආරම්භ විය නොහැක"; }
      else if(!/^\d+$/.test(uid)) { msg = "UID must be digits only"; msgSi = "UID ඉලක්කම් පමණයි"; }
      return NextResponse.json({ valid:false, message: msg, messageSi: msgSi, uid }, { status:400 });
    }

    const adapter = getSupplierAdapter();
    const result = await adapter.verifyPlayer(uid);

    if (!result.valid) {
      return NextResponse.json({ 
        valid:false, 
        uid,
        message:"UID not found — please double-check your Free Fire Profile UID",
        messageSi:"UID එක හමු නොවුණි — Free Fire Profile එකේ UID එක නැවත Check කරන්න"
      }, { status:404 });
    }

    return NextResponse.json({ 
      valid:true, 
      uid, 
      nickname: result.nickname, 
      region: "SG",
      message: "UID verified",
      messageSi: "UID එක Verified"
    });
  }catch(e:any){
    return NextResponse.json({ valid:false, error: e.message || "Invalid request", messageSi: "වැරදි ඉල්ලීමක්" }, { status:400 });
  }
}
