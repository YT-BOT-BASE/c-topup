import { NextResponse } from "next/server";
export async function GET(){
  const urls = [
    "https://tharustore.com/assets/index-BnpvMSJQ.js",
    "https://tharustore.com/assets/vendor-C9ZIMZvc.js",
    "https://tharustore.com/assets/GameDetail-B0m1F2hK.js",
  ];
  const out:any[]=[];
  for(const url of urls){
    try{
      const r=await fetch(url,{cache:"no-store"});
      const t=await r.text();
      const idx=t.indexOf("createsingleorder");
      const snippet = idx>=0 ? t.slice(Math.max(0,idx-2000), idx+3000) : t.slice(0,2000);
      // also find transact
      const idx2=t.indexOf("transact/");
      const snippet2 = idx2>=0 ? t.slice(Math.max(0,idx2-1000), idx2+2000) : "";
      out.push({ url, status:r.status, hasCreate: idx>=0, snippet: snippet.slice(0,4000), snippet2: snippet2.slice(0,2000) });
    }catch(e:any){ out.push({url, error:e.message}); }
  }
  // also try to list categories from api
  try{
    const token = process.env.THARUSTORE_TOKEN || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjBlN2UwOTNjZDA4MGZhY2E4ZGY2YmQiLCJpc0FkbWluIjpmYWxzZSwiaXNNb2RlcmF0b3IiOmZhbHNlLCJpYXQiOjE3OTYxMTE5MjksImV4cCI6MTc5NjcxNjcyOX0.Cy9b5G5hm7PhQHrNgAU8mGzRJ5F5uwQJY_1yXVApt_c";
    const h = {"Authorization":`Bearer ${token}`,"Content-Type":"application/json","Origin":"https://tharustore.com","Referer":"https://tharustore.com/","Accept":"application/json"};
    const r2=await fetch("https://api.tharustore.com/category/list",{headers:h,cache:"no-store"});
    const t2=await r2.text();
    out.push({url:"category/list", status:r2.status, body:t2.slice(0,2000)});
    const r3=await fetch("https://api.tharustore.com/game/list",{headers:h,cache:"no-store"});
    const t3=await r3.text();
    out.push({url:"game/list", status:r3.status, body:t3.slice(0,2000)});
    const r4=await fetch("https://api.tharustore.com/product/list",{headers:h,cache:"no-store"});
    const t4=await r4.text();
    out.push({url:"product/list", status:r4.status, body:t4.slice(0,3000)});
  }catch(e:any){ out.push({error:e.message}); }
  return NextResponse.json(out);
}
