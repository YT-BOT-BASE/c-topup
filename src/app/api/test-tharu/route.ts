import { NextResponse } from "next/server";
export async function GET(req: Request){
  const { searchParams } = new URL(req.url);
  const uid = searchParams.get("uid") || "3099526006";
  const token = process.env.THARUSTORE_TOKEN || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjBlN2UwOTNjZDA4MGZhY2E4ZGY2YmQiLCJpc0FkbWluIjpmYWxzZSwiaXNNb2RlcmF0b3IiOmZhbHNlLCJpYXQiOjE3OTYxMTE5MjksImV4cCI6MTc5NjcxNjcyOX0.Cy9b5G5hm7PhQHrNgAU8mGzRJ5F5uwQJY_1yXVApt_c";
  const hosts = [
    "https://api.tharustore.com/transact/checkFFUsername",
    "https://game-reseller-production.up.railway.app/transact/checkFFUsername",
    "https://api.tharustore.com/api/ff-promo/check-uid",
    "https://game-reseller-production.up.railway.app/api/ff-promo/check-uid",
  ];
  const results:any[]=[];
  for(const url of hosts){
    try{
      const res = await fetch(url, {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization":`Bearer ${token}`,
          "User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
          "Origin":"https://tharustore.com",
          "Referer":"https://tharustore.com/",
          "Accept":"application/json",
        },
        body: JSON.stringify({playerId: uid, uid: uid, playerId2: uid }),
        cache:"no-store",
      });
      const text = await res.text();
      results.push({url, status: res.status, ok: res.ok, body: text.slice(0,2000)});
    }catch(e:any){
      results.push({url, error: e.message});
    }
  }
  // also try GET variant
  return NextResponse.json({uid, tokenPrefix: token.slice(0,20), results});
}
