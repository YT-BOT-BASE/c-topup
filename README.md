# C TOPUP 💎 — Free Fire Diamond Top-Up Store (Sri Lanka)
**Tagline:** Your Trusted Gaming Top-Up Store  
**Brand:** Dark Purple #5b21b6 + Neon Blue #00d9ff + Black #05010d  
**Market:** Sri Lanka • Currency LKR • Languages Sinhala (default) 🇱🇰 + English 🇬🇧  
**Payment:** Bank Transfer (Manual Verification) • Future: PayHere / LankaQR / Card  
**Delivery:** Manual now, auto-ready via SupplierAdapter (Matrix, SmileOne, etc.)  
**Contact:** WhatsApp +94 72 438 9699 • Telegram @ctopup_support

---

## ✨ Features Implemented
- Premium dark gaming UI: glassmorphism, neon glow, rounded-2xl cards, Sinhala-first i18n
- Hero with **Free Fire characters** (Alok, Kelly, Chrono, etc.) — `public/images/ff-characters.png` + `ff-hero.png` generated
- 18 packages (25–11,500 diamonds, weekly/monthly/VIP, Level-Up Pass, EVO) — 8-12% cheaper than market
- Full checkout: UID verify → package → review → bank info → receipt upload (5MB, JPG/PNG/PDF) → OrderID CTP-XXXX
- Order tracking by OrderID, My Orders, Contact (WhatsApp/Telegram), Auth (local demo → bcrypt in prod)
- Admin dashboard `/admin` (demo pass `admin123`): stats, order management (Pending→Verification→Paid→Processing→Completed/Failed), package price edit, bank details edit, supplier layer, audit logs
- Bank details: Commercial Bank • C TOPUP (PVT) LTD • 8001234567 • Maharagama
- Supplier modular adapter (`ManualSupplier`, `MockSupplier`, extend to Matrix): never exposes keys to frontend
- Security: Zod validation, MIME+size checks, duplicate ref guard, RBAC schema, audit logs, no Garena password ever
- PostgreSQL + Prisma schema (18 models, indexes, relations) — ready for `prisma migrate deploy`
- SEO: titles, meta, OG, sitemap-ready, responsive, accessible

## 🚀 Quick Start
```bash
cd c-topup
cp .env.example .env
# edit DATABASE_URL if you have Postgres; otherwise localStorage mock works without DB
npm install
npx prisma generate
npm run dev      # http://localhost:3000
npm run build    # production build
```

### Without DB (demo)
App works with localStorage — no Postgres needed for demo. For prod:
```bash
# set DATABASE_URL in .env
npx prisma migrate dev --name init
npx prisma db seed   # after you create seed.ts
```

## 📦 Project Structure
```
src/app/page.tsx          # Homepage (Hero, Packages, HowItWorks, Why, Reviews, FAQ)
src/app/topup/page.tsx    # Full checkout
src/app/track/            # Order tracking
src/app/admin/page.tsx    # Admin dashboard
src/components/Hero.tsx   # Free Fire characters hero
src/lib/data.ts           # Packages + bank details (edit here or via admin)
src/lib/i18n.tsx          # SI/EN dictionaries
src/lib/supplier.ts       # Manual/Mock adapter
prisma/schema.prisma      # Full DB schema
public/images/ff-*.png    # Generated Free Fire characters
```

## 🔒 Important Notes
- Uploading receipt ≠ auto-confirm. Admin must verify real bank transaction.
- No fake success: order stays `PAYMENT_VERIFICATION` until admin approves.
- "Official Garena API" does not exist publicly — we use reseller adapter pattern, manual first.
- Replace demo auth (`localStorage`, `admin123`) with bcrypt + NextAuth + 2FA before live.

## 📄 Docs
- `TECHNICAL_RESEARCH_REPORT.md` (in repo root one level up) — market prices, UI patterns, supplier findings
- `DEPLOYMENT_GUIDE.md` — VPS + Cloudflare + Vercel + Postgres steps
- `TESTING_REPORT.md` — 25 test cases
- `.env.example` — all env vars

## 📞 Support
WhatsApp: https://wa.me/94724389699 • Telegram: https://t.me/ctopup_support
