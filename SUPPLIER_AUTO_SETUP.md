# C TOPUP — Auto Delivery Setup (Internet Research Done 2026-12-01)

You asked me to research the internet and fill `SUPPLIER_MODE` etc. — done. Here is what I found and what you must put in **Vercel → c-topup → Settings → Environment Variables**.

---

## 1) Why 3 options exist (research summary)

| Provider | Docs found | What it does | Best for |
|---|---|---|---|
| **TopUpKit** (recommended) | https://topupkit.com/en/api-docs + https://github.com/topup-team/free-fire-mlbb-topup-api | Wrapper that **uses YOUR own Garena Shell / Smile Coin account** to top up. You create API key at topupkit.com, connect account, then `POST https://topupkit.com/api/orders {item:"freefire-SG-100", playerId:"3099526006"}` → diamonds credited. No need to be official SmileOne merchant. Supports SG, MY, KH, PH, VN, TW + MLBB. | **You — Sri Lanka SG Free Fire shop**. Fastest to live (5 min). |
| **SmileOne Direct (reseller)** | https://docs.smile.one/game-order-api + https://docs.smile.one/encrypted-string-sign + NeoStore example https://github.com/pupsb/Neostore | Official merchant flow where **SmileOne calls YOUR server** (`/api/game-order` with uid/productid/sign = md5(md5(sorted_keys+key))). To *send* diamonds you POST to `https://api.smile.one/ph/v1/pay` with email/uid/sign (MD5). Requires merchant approval + MKEY from SmileOne technical staff. | Large stores with direct SmileOne merchant contract |
| **SEAGM** | https://doc.openapi.seagm.io/ | SEAGM open API — `uid/timestamp/signature` with secret, endpoints `/v1/recharge-categories`, `/v1/order`. Requires SEAGM reseller account. | If you already buy from SEAGM |

**Tharustore token in your code** is only for **nickname verification** (`transact/checkFFUsername`). It does NOT have balance to create orders — so we keep it for Verify, but use TopUpKit/SmileOne/SEAGM for Auto Top-Up.

**Code now in `src/lib/supplier.ts`:**
- `TopUpKitSupplier` (new, primary)
- `SmileOneSupplier` (for direct SmileOne)
- `GenericAutoSupplier` (for SEAGM/MooGold/any URL)
- `ManualSupplier` (fallback — honest `C-TOPUP-...` internal only)

Select with `SUPPLIER_MODE` env.

---

## 2) Option A — TopUpKit (DO THIS for SG Auto, 5 min)

**Step 1 — Create accounts**
1. Go to https://topupkit.com → Sign up (Google)
2. Go to https://topupkit.com/en/api-keys → **Create API Key** → Copy it (shown once!) — this is `TOPUPKIT_API_KEY`
3. Go to https://topupkit.com/en/garena?tab=top-up — Add your **Garena SG account** (shop.garena.sg login). It must have Shell balance to pay orders. Click **"Use for API orders"** and set as default for SG.
   - Garena needs ONE account per region — SG = one SG Garena Shell account
   - Top up Shell there via Garena itself first (you need balance)
4. (Optional MLBB) https://topupkit.com/en/smileone — same for SmileOne Smile Coin if selling MLBB

**Step 2 — Get item codes (what we mapped)**
Your C TOPUP SKUs → TopUpKit item (SG):
```
FF_25  → freefire-SG-25
FF_50  → freefire-SG-50
FF_100 → freefire-SG-100
FF_210 → freefire-SG-210
FF_310 → freefire-SG-310
FF_520 → freefire-SG-520
FF_1060 → freefire-SG-1060
FF_2180 → freefire-SG-2180
FF_5600 → freefire-SG-5600
FF_WEEKLY → freefire-SG-weekly_membership
FF_MONTHLY → freefire-SG-monthly_membership
```
Verify live anytime: `curl "https://topupkit.com/api/items?game=freefire&region=SG" -H "Authorization: Bearer YOUR_KEY"`

**Step 3 — Put in Vercel**
Vercel Dashboard → Project `c-topup` → Settings → Environment Variables → Add:
```
SUPPLIER_MODE=topupkit
TOPUPKIT_API_KEY=tk_live_... (from step 2)
TOPUPKIT_REGION=SG
```
Save → Redeploy (Vercel auto redeploys on push, or click Redeploy).

**Step 4 — Test**
Admin → new test order `3099526006` + `FF_100` → Approve → `Mark Delivered` → now calls `POST https://topupkit.com/api/orders {item:"freefire-SG-100", playerId:"3099526006"}` with `Idempotency-Key: CTP-...`
- Success → `{"ok":true,"data":{"id":"uuid","status":"pending","providerReference":"garena-tx"...}}` → polls `GET /api/orders/{id}` → `success` → Track shows **real** `providerReference` (Garena Tx), not `C-TOPUP-...`
- Fail reasons are honest: `player_not_found`, `insufficient_shell` (load Shell), `player_region_not_allowed` (use correct SG account)

Callbacks: TopUpKit can sign webhooks (HMAC-SHA256) if you set callback URL — C TOPUP polls for now, no extra setup needed.

**Cost:** TopUpKit is free software — you pay only Garena Shell (your Shell balance). Bulk discounts come from Garena Shell resellers, not TopUpKit.

---

## 3) Option B — SmileOne Direct (if you have merchant MKEY)

1. Contact SmileOne technical staff via https://www.smile.one → Merchant Center → request **MKEY** + permission to call `https://api.smile.one/ph/v1/pay`
2. Get: `UID` (numeric, dashboard top), `Email` (login email), `MKEY` (32-char key)
3. Vercel Env:
```
SUPPLIER_MODE=smileone
SMILEONE_UID=123456
SMILEONE_EMAIL=you@example.com
SMILEONE_KEY=your_mkey
SMILEONE_PRODUCT=optional_default
```
Sign is `md5(md5("uid=xxx&email=yyy&product=zzz + MKEY"))` — code already does double-MD5 per https://docs.smile.one/encrypted-string-sign

---

## 4) Option C — SEAGM / MooGold / Generic

If you buy cheap diamonds from SEAGM reseller API:

1. Create SEAGM reseller at https://www.seagm.com → API https://doc.openapi.seagm.io/ → get `uid`, `secret`
2. Vercel Env:
```
SUPPLIER_MODE=auto
SUPPLIER_API_URL=https://api.seagm.com/v1/direct-topup
SUPPLIER_API_KEY=your_secret
SUPPLIER_STATUS_URL=https://api.seagm.com/v1/order-status
```
C TOPUP POSTs `{playerUid, packageSku, orderId}` to your URL. Map packages in `TOPUPKIT_SKU_MAP` or add `SEAGM_TYPE_MAP`.

---

## 5) Current state after this deploy

- Build passes, `SUPPLIER_MODE` defaults to `manual` (honest message) until you set vars
- Admin `Mark Delivered` will now auto-route to TopUpKit/SmileOne when env is set — no code change needed
- Verify still via Tharustore (real nickname like Tharustore.com)

**What you must do now:** Choose **TopUpKit** (easiest), create the 2 keys above, paste in Vercel, tell me `FF_100` price test, I will verify live order `3099526006`.

Docs I used: docs.smile.one/game-order-api, docs.smile.one/encrypted-string-sign, topupkit.com/en/api-docs, github.com/pupsb/Neostore (SmileOne example), doc.openapi.seagm.io
