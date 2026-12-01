import { NextResponse } from "next/server";
export async function GET(){
  const token = process.env.THARUSTORE_TOKEN || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjBlN2UwOTNjZDA4MGZhY2E4ZGY2YmQiLCJpc0FkbWluIjpmYWxzZSwiaXNNb2RlcmF0b3IiOmZhbHNlLCJpYXQiOjE3OTYxMTE5MjksImV4cCI6MTc5NjcxNjcyOX0.Cy9b5G5hm7PhQHrNgAU8mGzRJ5F5uwQJY_1yXVApt_c";
  const headers = {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json",
    "User-Agent": "Mozilla/5.0",
    "Origin": "https://tharustore.com",
    "Referer": "https://tharustore.com/",
    "Accept": "application/json",
  };
  const tries: any[] = [];
  const urls = [
    "https://api.tharustore.com/api/packages",
    "https://api.tharustore.com/api/products",
    "https://api.tharustore.com/transact/products",
    "https://api.tharustore.com/api/game/products",
    "https://api.tharustore.com/api/ff-promo/packages",
    "https://tharustore.com/api/packages",
  ];
  for(const url of urls){
    try{
      const r = await fetch(url, { headers, cache:"no-store" });
      const t = await r.text();
      tries.push({ url, status: r.status, body: t.slice(0,1200) });
    }catch(e:any){
      tries.push({ url, error: e.message });
    }
  }
  // also try GameDetail JS
  try{
    const r = await fetch("https://tharustore.com/assets/GameDetail-B0m1F2hK.js", { cache:"no-store" });
    const t = await r.text();
    tries.push({ url: "GameDetail.js", status: r.status, body: t.slice(0,3000) });
  }catch(e:any){ tries.push({ url:"GameDetail.js", error:e.message }); }
  return NextResponse.json({ tries });
}
