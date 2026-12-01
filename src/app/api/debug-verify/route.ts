import { NextResponse } from "next/server";
export async function GET(req: Request){
  const { searchParams } = new URL(req.url);
  const uid = searchParams.get("uid") || "3099526006";
  const tokenEnv = process.env.THARUSTORE_TOKEN || "";
  const fallback = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjBlN2UwOTNjZDA4MGZhY2E4ZGY2YmQiLCJpc0FkbWluIjpmYWxzZSwiaXNNb2RlcmF0b3IiOmZhbHNlLCJpYXQiOjE3OTYxMTE5MjksImV4cCI6MTc5NjcxNjcyOX0.Cy9b5G5hm7PhQHrNgAU8mGzRJ5F5uwQJY_1yXVApt_c";
  const token = tokenEnv || fallback;
  const info = {
    uid,
    tokenEnvExists: !!tokenEnv,
    tokenEnvPrefix: tokenEnv ? tokenEnv.slice(0,30) : "NONE",
    tokenEnvLength: tokenEnv ? tokenEnv.length : 0,
    tokenUsedPrefix: token.slice(0,30),
    tokenUsedLength: token.length,
  };
  let tharuRaw:any = null;
  try{
    const controller = new AbortController();
    const t=setTimeout(()=>controller.abort(),8000);
    const res = await fetch("https://api.tharustore.com/transact/checkFFUsername", {
      method:"POST",
      headers:{
        "Content-Type":"application/json",
        "Authorization":`Bearer ${token}`,
        "User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        "Origin":"https://tharustore.com",
        "Referer":"https://tharustore.com/",
        "Accept":"application/json",
      },
      body: JSON.stringify({playerId: uid}),
      signal: controller.signal,
      cache:"no-store",
    });
    clearTimeout(t);
    const text = await res.text();
    tharuRaw = {status: res.status, ok: res.ok, text: text.slice(0,3000), headers: Object.fromEntries(res.headers.entries())};
  }catch(e:any){
    tharuRaw = {error: e.message};
  }
  // also try gopay
  let gopayRaw:any = null;
  try{
    const controller = new AbortController();
    const t=setTimeout(()=>controller.abort(),7000);
    const res = await fetch(`https://gopay.co.id/games/v1/order/prepare/FREEFIRE?userId=${encodeURIComponent(uid)}`, {
      signal: controller.signal,
      headers: { "User-Agent":"C-TOPUP/1.0", "Accept":"application/json"},
      cache:"no-store",
    });
    clearTimeout(t);
    const data = await res.text();
    gopayRaw = {status: res.status, ok: res.ok, body: data.slice(0,2000)};
  }catch(e:any){ gopayRaw={error:e.message} }

  return NextResponse.json({info, tharuRaw, gopayRaw});
}
