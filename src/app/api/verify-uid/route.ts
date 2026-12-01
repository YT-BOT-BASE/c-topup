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

    // Strict validation - same as frontend (Tharustore-like)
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

    // Real Garena verified (GoPay ID)
    if (result.valid && result.verified && result.nickname) {
      return NextResponse.json({ 
        valid:true, 
        verified: true,
        pending: false,
        uid, 
        nickname: result.nickname, 
        region: result.region || "ID",
        source: result.source,
        message: `Verified via Garena — ${result.nickname}`,
        messageSi: `Garena මගින් Verified — ${result.nickname}`
      });
    }

    // Rate limited — Tharustore 20/10min exceeded, retry in ~1 min (do not treat as not-found)
    if (result.pending && result.source === "tharustore-ratelimit") {
      return NextResponse.json({
        valid: true,
        verified: false,
        pending: true,
        uid,
        region: "SG",
        source: "tharustore-ratelimit",
        message: `Too many checks — please wait 60 seconds and try again (Tharustore rate limit 20/10min)`,
        messageSi: `වැඩිපුර Check කළා — තප්පර 60ක් ඉඳලා නැවත Try කරන්න`,
        nickname: null,
      });
    }

    // Pending manual verification (SG Sri Lanka) — NOT fake, admin will verify via Garena Friends
    if (result.pending || (result.valid && !result.verified)) {
      // For demo whitelist we may have nickname
      if (result.nickname) {
        return NextResponse.json({
          valid: true,
          verified: false,
          pending: true,
          uid,
          nickname: result.nickname,
          region: result.region || "SG",
          source: result.source,
          message: `Format OK — manual Garena check pending (Admin will verify via Friends → Add)`,
          messageSi: `Format හරි — Admin Garena Friends හරහා Manual Check කරනු ඇත`,
        });
      }
      // Generic pending — format OK, awaiting manual Garena Friends verification
      return NextResponse.json({
        valid: true,
        verified: false,
        pending: true,
        uid,
        region: "SG",
        source: "manual-pending",
        message: `UID format OK — Admin will manually verify via Garena (Friends → Add) before delivery. This is 100% accurate.`,
        messageSi: `UID Format හරි — Admin Garena App එකේ Friends → Add හරහා Manual Verify කරනු ඇත. 100% නිවැරදියි.`,
        nickname: null,
      });
    }

    // Real check returned invalid (definitive not found on ID server, but for SG we treat as pending above)
    // If we reach here with valid:false and no pending, it's definitive invalid
    return NextResponse.json({ 
      valid:false, 
      uid,
      pending: false,
      message:"UID not found on Garena — please double-check your Free Fire Profile UID (SG Server)",
      messageSi:"UID එක Garena හි හමු නොවුණි — Free Fire Profile එකේ UID එක (SG Server) නැවත Check කරන්න"
    }, { status:404 });

  }catch(e:any){
    return NextResponse.json({ valid:false, error: e.message || "Invalid request", messageSi: "වැරදි ඉල්ලීමක්" }, { status:400 });
  }
}
