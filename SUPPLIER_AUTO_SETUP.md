# C TOPUP — Auto Delivery (Option 2) Setup

You chose **Option 2: Full Auto like Tharustore**.

### What was built
`src/lib/supplier.ts` now has 3 extra adapters:

- `SmileOneSupplier` — for smile.one (when you have SmileOne reseller account)
- `GenericAutoSupplier` — for ANY supplier (SEAGM, MooGold, Codashop reseller, ELITE, etc.) via a single URL

Admin still clicks `Mark Delivered` — but now `/api/deliver` will call the real supplier instead of creating a fake `C-TOPUP-...` TxID.

---

### How to enable Auto (1 minute in Vercel)

1. Go to Vercel → Project `c-topup` → Settings → Environment Variables
2. Add ONE of these sets and Redeploy:

#### A) SmileOne (recommended for Free Fire SG)
```
SUPPLIER_MODE=smileone
SMILEONE_UID=your_smileone_uid
SMILEONE_EMAIL=your_smileone_email@example.com
SMILEONE_KEY=your_smileone_api_key
SMILEONE_PRODUCT=optional_default_sku
```
Get these from https://www.smile.one → Partner / Merchant → API. Product SKU must match your Package IDs (e.g. `FF_100` → 100 diamonds).

#### B) Generic (SEAGM / MooGold / ANY)
For any supplier that gives you a single HTTP endpoint:
```
SUPPLIER_MODE=auto
SUPPLIER_API_URL=https://your-supplier.com/api/topup
SUPPLIER_API_KEY=your_api_key
# optional:
SUPPLIER_STATUS_URL=https://your-supplier.com/api/status
```
C TOPUP will POST JSON to your URL:
```json
{
  "playerUid": "3099526006",
  "uid": "3099526006",
  "packageSku": "FF_100",
  "orderId": "CTP-XXXX",
  "game": "freefire",
  "region": "SG"
}
```
Your API must return (any of these is accepted):
```json
{ "success": true, "order_id": "SUPPLIER-123", "status": "success" }
{ "status": "success", "data": { "transactionId": "123" } }
{ "code": 0, "order_id": "123" }
```

3. Vercel will auto-redeploy. Then test:
```
POST https://c-topup.vercel.app/api/deliver
{ "orderId":"CTP-TEST", "playerUid":"3099526006", "packageSku":"FF_100" }
→ { "supplierTxId": "SMILEONE-.../AUTO-...", "status":"completed" }
```
Admin panel will now show real TxID (e.g. `SMILEONE-...` or your supplier's ID) instead of `C-TOPUP-...`, and diamonds will actually be credited.

---

### Without keys (current state)
`SUPPLIER_MODE` is still `manual` (default). Deliver creates `C-TOPUP-...` internal ID only — diamonds NOT auto-credited (honest message). This prevents fake "Delivered" confusion.

### Need help mapping packages?
Your packages: `FF_25`, `FF_50`, `FF_100`, etc. Tell me your supplier's product IDs and I will add mapping table in `supplier.ts`:

```ts
const SKU_MAP = { "FF_100": "smileone_product_123", ... }
```

Send me your SmileOne/SEAGM API docs screenshot and I will wire exact signature.
