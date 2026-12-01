import { NextResponse } from "next/server";
export async function GET(req: Request){
  const { searchParams } = new URL(req.url);
  const uid = searchParams.get("uid") || "1234567890";
  const token = process.env.THARUSTORE_TOKEN || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjBlN2UwOTNjZDA4MGZhY2E4ZGY2YmQiLCJpc0FkbWluIjpmYWxzZSwiaXNNb2RlcmF0b3IiOmZhbHNlLCJpYXQiOjE3OTYxMTE5MjksImV4cCI6MTc5NjcxNjcyOX0.Cy9b5G5hm7PhQHrNgAU8mGzRJ5F5uwQJY_1yXVApt_c";
  try{
    const controller = new AbortController();
    const t = setTimeout(()=>controller.abort(), 8000);
    const res = await fetch("https://api.tharustore.com/transact/checkFFUsername", {
      method:"POST",
      headers:{
        "Content-Type":"application/json",
        "Authorization":`Bearer ${token}`,
        "User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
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
    return NextResponse.json({uid, status: res.status, ok: res.ok, body: text.slice(0,3000), headers: Object.fromEntries(res.headers.entries())});
  }catch(e:any){
    return NextResponse.json({uid, error: e.message, stack: e.stack?.slice(0,1000)});
  }
}
