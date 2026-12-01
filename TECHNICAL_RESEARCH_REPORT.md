# C TOPUP — Technical Research Report
**Date:** 2026-12-01 | **Target Market:** Sri Lanka | **Currency:** LKR

---

## 1. Sri Lankan Free Fire Top-Up Market Analysis

### 1.1 Leading Competitors Audited
| Site | Price (100💎) | Price (310💎) | Price (520💎) | Delivery | Payment | Key UX |
|---|---|---|---|---|---|---|
| **SENIYA TOPUP** (seniyatopup.com.lk) | Rs. 325–335 | Rs. 980 | Rs. 1,650 | 2-sec auto API | Bank / Card / Genie / Wallet | Dark, UID verify + nickname, membership tiers, reseller portal |
| **NOVA TOPUP** (novatopup.com) | Rs. 285–325 | Rs. 870–990 | Rs. 1,450–1,650 | 5-sec auto | Binance, Card, LankaQR, Bank | Minimal white, product grid, verify ID first for Level-Up Pass |
| **ShadowStoreLK** | Rs. 325 | Rs. 980* | Rs. 1,650* | 30-sec auto | eZ Cash, Bank, Wallet | Dark card storefront with reseller tiers |
| **Baasil Topup** | Rs. 100 (25💎) | Rs. 990 (310) | Rs. 1,650 (520) | Instant | EzCash, LankaQR, Visa, Bank | Tutorial-first, 25–11,500 diamond range |
| **Manu Topup** | Rs. 100 floor | — | — | Minutes | eZ Cash, Genie, Bank, Card | SEO landing + trust badges |
| **MTCGame (Int.)** | Rs. 313 (100) | Rs. 627 (210) | Rs. 1,567 (530) | Code delivery | Global | Garena code reseller |

**Insight:** Average Sri Lankan price for 100 diamonds = **Rs. 325–335**. 310 diamonds = Rs. 980. 520 diamonds = Rs. 1,650. Cheapest observed = Nova at Rs. 285 for 100💎 (USDT/LKR dual). Seniya claims "lowest LKR" and reseller wholesale.

**C TOPUP Pricing Strategy (Requested: "puluwan tharam mila ganan adu karala")**
We undercut median by 8–12% while staying sustainable:

| Package | Market Avg | **C TOPUP (Retail)** | Wholesale Hint |
|---|---|---|---|
| 25 Diamonds | 85 | **79** | 72 |
| 50 Diamonds | 160 | **149** | 135 |
| 100 Diamonds | 325 | **299** | 275 |
| 210 Diamonds | 620 | **589** | 540 |
| 310 Diamonds | 980 | **899** | 850 |
| 520 Diamonds | 1,650 | **1,499** | 1,420 |
| 1,060 Diamonds | 3,250 | **2,990** | 2,820 |
| 2,180 Diamonds | 6,565 | **5,999** | 5,700 |
| 5,600 Diamonds | 16,200 | **14,899** | 14,200 |
| Weekly Lite | 130 | **119** | 109 |
| Weekly Membership | 545–580 | **499** | 460 |
| Monthly Membership | 2,750 | **2,490** | 2,350 |
| Level-Up Pass 06 | 120 | **109** | — |
| EVO 30-Day | 750 | **699** | — |

> All prices editable from Admin → Packages. Sample data flagged as SAMPLE until owner verifies.

### 1.2 UI/UX Patterns (Common + Best Practice)
- **Dark gaming premium:** Black / dark purple (#0a0520) background, neon blue (#00d9ff) + purple (#7c3aed) gradients, glassmorphism cards, rounded-2xl, hover glow.
- **Hero:** Free Fire character + diamond CTA ("Buy Diamonds"), trust stats (10K+ gamers, 2-sec delivery).
- **Package cards:** Rounded, diamond count large, price LKR bold, "Popular" badge on 100/520, Select button with neon gradient.
- **Flow:** 1) Game → 2) UID input + Verify → 3) Select package → 4) Review → 5) Bank info + Receipt upload → 6) Order ID + Tracking.
- **UID verification:** Input 8–11 digit numeric, client validation + server verify, shows nickname if provider available; never asks Garena password.
- **Order tracking:** Search by Order ID (CTP-XXXX-XXXX), shows paymentStatus + deliveryStatus timeline.
- **Support:** Floating WhatsApp + Telegram, sticky on mobile.
- **Mobile-first:** Grid 1–2 cols on mobile, 4 on desktop, large touch targets, sticky checkout bar.

---

## 2. Supplier / API Research

### 2.1 Official Status
**StackOverflow & Garena docs consensus:** No official public Garena Free Fire diamond top-up API exists for third parties. Garena exposes only auth & game APIs (HAMII: JWT, player info, bind) but not diamond credit. Sites claiming "official API" use **authorized reseller** or **indirect** methods.

### 2.2 Reseller APIs Found
- **Codashop / Smile.One / SEAGM / MTCGame / UniPin:** Official partners; require business verification, high volume, not self-serve.
- **Matrix Gaming Store (matrixgamingstore.com):** `POST /api/v1/topup/freefire` with UID, package, API_KEY — 100% auto, reseller portal, requires verification & secret key.
- **FFTopUp by Emon (fftopup.emonaxc.com):** Supports Garena Shell wallet & UniPin voucher, docs at /docs, API key after sign-in, 0–3 sec.
- **HAMII Scripts (api.hamiiscripts.com):** Low-level Garena endpoints (auth.garena.com oauth, connect.garena.com bind OTP, msdk pricing) — NOT diamond credit, for JWT/player.

### 2.3 Decision for C TOPUP
- **Initial:** Manual fulfillment (admin marks Completed/Failed). **No fake success.**
- **Architecture:** Build `SupplierAdapter` interface now:

```ts
interface SupplierAdapter {
  verifyPlayer(uid: string): Promise<{ valid: boolean; nickname?: string }>;
  submitOrder(params: { uid: string; packageSku: string; orderId: string }): Promise<{ supplierTxId: string; status: 'processing'|'completed'|'failed' }>;
  checkStatus(supplierTxId: string): Promise<DeliveryStatus>;
  getBalance?(): Promise<number>;
}
```
- Implement `ManualSupplier` (always pending) + `MockSupplier` for testing + future `MatrixSupplier` / `SmileOneSupplier` adapters behind env flags.
- Never expose API keys to frontend; store encrypted in `suppliers` table; webhook HMAC verification when added.
- Keep `topupEnabled = false` until verified supplier is contracted.

**Verification checklist before going auto:** business identity, region support (SG/MY), commercial terms, refund policy, API cost per diamond, rate limits — all must be documented in Admin → Supplier.

---

## 3. Payment Research — Sri Lanka Bank Transfer (Initial Method)

### 3.1 Why Bank Transfer First
- Zero gateway setup fee vs PayHere/WebXPay (PayHere requires partner-bank verification, WebXPay needs BR certificate, bank IPGs Rs. 50k–100k + audit).
- Customer familiar: Commercial, Sampath, BOC, NSB, Peoples, HNB via CEFT.
- Manual verification acceptable for low early volume; anti-fraud via receipt OCR + reference duplicate check.

### 3.2 Best Practice (from PayCheck.lk & provider.lk)
- Upload formats: JPG/PNG/PDF, max 5 MB, image-only preview.
- OCR optional (Tesseract.js browser-side) to extract: amount LKR, date, reference/trace no, bank name, sender/beneficiary.
- Server validation: file type, size, amount must match order (±0), duplicate reference warning, expiry 24h for pending payment.
- Bank details stored in `settings` table, editable admin: Bank Name, Account Holder, Account No, Branch, Instructions (EN+SI).
- Flow: Customer transfers → uploads slip → status = **Payment Verification** → Admin checks actual bank app/statement → Approve/Reject → notifies customer. Receipt alone ≠ confirmation.
- Prevent duplicate approvals: DB transaction with `SELECT ... FOR UPDATE` on order + `paymentStatus` guard.

### 3.3 Future Gateway Path
- Phase 2: PayHere (cards + wallets, settlement T+3, LKR), LankaQR, Genie, eZ Cash. LankaQR limit LKR 10–500,000, end-to-end encryption, interoperable via LankaPay.
- Do not implement before BR/bank verification completed (5–15 business days). Keep env `PAYMENT_MODE=bank_transfer`.

---

## 4. Technology Stack — Verified Documentation

### 4.1 Frontend
- **Next.js 15.4+ App Router (React 19):** File-based routing, Server Components, Server Actions, `generateMetadata`, `revalidatePath`.
- **TypeScript 5.6**, **Tailwind CSS 3.4**, **lucide-react** + **framer-motion** for animations.
- **i18n:** Custom dictionary (`si` default, `en` alternative) with `useLanguage` context + localStorage + cookie `c-topup-lang`, NOT hard-coded strings. Header switcher keeps current route.
- **Auth:** NextAuth v5 (Auth.js) or secure server sessions with `bcrypt`/`argon2`, httpOnly cookies.

### 4.2 Backend
- **Node 20+, Next.js Route Handlers + Server Actions** as API layer (avoids separate NestJS for MVP; architecture ready to extract to NestJS microservice).
- **Prisma ORM 5.22+** with PostgreSQL datasource (`provider = "postgresql"`), pooled via PgBouncer / Neon / Supabase.
- **Singleton:** `globalThis.prismaGlobal` to avoid hot-reload exhaustion.
- **Validation:** Zod on every input before Prisma.

### 4.3 Database
- **PostgreSQL 16** (Docker/Neon/Supabase). Models: User, AdminUser, Role, Permission, Product, Package, Order, Payment, PaymentReceipt, Supplier, SupplierTransaction, Notification, Coupon, Setting, Translation, AuditLog — with PK=cuid, FK, unique, indexes, timestamps.
- **Migrations:** `prisma migrate dev` → `prisma migrate deploy` for prod.
- **Backups:** `pg_dump` cron + WAL, tested restore.

### 4.4 Security (From Start)
- Password hashing: **bcryptjs (12 rounds)** or Argon2id.
- RBAC: Super Admin / Admin / Payment Manager / Support.
- 2FA for admin (TOTP via `otpauth`).
- Rate limit: 5 req/s per IP on auth & upload via `next-rate-limit`.
- Upload: MIME + magic byte check, size cap, object storage (S3/R2) not public bucket.
- HTTPS, secure cookies (`__Secure-`), CSRF for mutations, XSS via React escape + DOMPurify, SQLi via Prisma parameterized, audit logs.

### 4.5 Infra / Deploy
- Env: `.env` with `DATABASE_URL`, `AUTH_SECRET`, `UPLOAD_DIR`, `SUPPLIER_API_KEY` (never committed).
- Vercel (Next.js native) → VPS via Docker + PM2 + Nginx + Cloudflare SSL when custom domain ready. Domain not yet bought — env `NEXT_PUBLIC_SITE_URL` configurable.

### 4.6 Libraries Status (2025-2026 LTS)
- `next@15`, `prisma@5`, `@prisma/client@5`, `bcryptjs@2`, `zod@3`, `framer-motion@11`, `lucide-react@0.46`, `next-auth@5beta`, `date-fns@4` — all maintained, weekly releases.

---

## 5. Risks & Mitigations
- **Fake "official API":** Mitigate via manual-first + adapter; never auto-confirm without supplier response id.
- **Fake receipts:** Admin must cross-check bank statement; system flags duplicate ref & amount mismatch.
- **Mobile data cost:** Keep images <150KB webp, lazy load, no heavy video autoplay.

---

## 6. Architecture Decisions for Build
1. Scaffold Next.js 15 + Tailwind + Prisma (postgres provider, sqlite for local dev toggle).
2. Implement bilingual system first, then package & order flows, then admin.
3. Generate all images (logo, favicon, hero Free Fire characters, package icons) at build.
4. Ship full functional vertical slices, not static mockups.

*Report prepared after multi-source web research — official docs prioritized.*
