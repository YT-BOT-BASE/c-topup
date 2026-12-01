import { NextResponse } from "next/server";
export async function GET(){
  const token = process.env.THARUSTORE_TOKEN || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjBlN2UwOTNjZDA4MGZhY2E4ZGY2YmQiLCJpc0FkbWluIjpmYWxzZSwiaXNNb2RlcmF0b3IiOmZhbHNlLCJpYXQiOjE3OTYxMTE5MjksImV4cCI6MTc5NjcxNjcyOX0.Cy9b5G5hm7PhQHrNgAU8mGzRJ5F5uwQJY_1yXVApt_c";
  const h:any = {"Authorization":`Bearer ${token}`,"Content-Type":"application/json","Origin":"https://tharustore.com","Referer":"https://tharustore.com/","Accept":"application/json"};
  const urls = [
    "https://tharustore.com/assets/categoryService-BOq-Tl3T.js",
  ];
  const out:any[]=[];
  for(const url of urls){
    try{
      const r=await fetch(url,{cache:"no-store"});
      const t=await r.text();
      out.push({url, status:r.status, snippet: t.slice(0,6000)});
    }catch(e:any){ out.push({url, error:e.message});}
  }
  // try to brute force order creation to see error
  const orderPayloads = [
    { items:[{playerId:"3099526006", quantity:1, price:79, gameName:"Free Fire"}] },
    { items:[{playerId:"3099526006", serverId:"", quantity:1, price:79, game:"freefire", productId:"freefire-100"}] },
  ];
  for(const payload of orderPayloads){
    try{
      const r=await fetch("https://api.tharustore.com/transact/createsingleorder-wallet",{method:"POST", headers:h, body:JSON.stringify(payload), cache:"no-store"});
      const t=await r.text();
      out.push({test:"wallet", payload, status:r.status, body:t.slice(0,1500)});
    }catch(e:any){ out.push({test:"wallet", payload, error:e.message});}
  }
  try{
    const r=await fetch("https://api.tharustore.com/transact/createsingleorder",{method:"POST", headers:h, body:JSON.stringify({items:[{playerId:"3099526006", quantity:1, price:79}], paymentMethod:"wallet"}), cache:"no-store"});
    const t=await r.text();
    out.push({test:"createsingleorder-wallet-via-main", status:r.status, body:t.slice(0,1500)});
  }catch(e:any){ out.push({test:"main", error:e.message});}
  // try get wallet balance
  try{
    const r=await fetch("https://api.tharustore.com/wallet/balance",{headers:h, cache:"no-store"});
    const t=await r.text();
    out.push({url:"wallet/balance", status:r.status, body:t.slice(0,1000)});
  }catch(e:any){ out.push({url:"wallet/balance", error:e.message});}
  try{
    const r=await fetch("https://api.tharustore.com/user/me",{headers:h, cache:"no-store"});
    const t=await r.text();
    out.push({url:"user/me", status:r.status, body:t.slice(0,1500)});
  }catch(e:any){ out.push({url:"user/me", error:e.message});}
  return NextResponse.json(out);
}
