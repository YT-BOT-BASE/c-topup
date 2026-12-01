# C TOPUP — Deployment Guide

## 1. VPS + Domain + Cloudflare (Production Ready)

### Prerequisites
- Ubuntu 22.04 VPS (2vCPU / 4GB RAM minimum)
- Domain not yet purchased — choose short memorable: `ctopup.lk`, `ctopup.com`, `ctopup.store`
- Cloudflare account (free)

### Steps
1. **Buy Domain** (Namecheap / GoDaddy / LK Domain Registry)
   - Search `ctopup.lk` — register for 1 year + auto-renew.
   - Set nameservers to Cloudflare (copy from Cloudflare dashboard → DNS).

2. **Cloudflare**
   - Add site → Cloudflare scans DNS.
   - Add A record: `@` → `YOUR_VPS_IP` (Proxied ON — orange cloud)
   - Add CNAME: `www` → `ctopup.lk` (Proxied ON)
   - SSL/TLS → Full (Strict) → Edge Certificates → Always Use HTTPS ON.

3. **VPS Setup**
```bash
ssh root@YOUR_VPS_IP
apt update && apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs nginx postgresql certbot python3-certbot-nginx
node -v # 20.x
npm i -g pm2 pnpm
```

4. **PostgreSQL**
```bash
sudo -u postgres psql
CREATE USER ctopup WITH PASSWORD 'StrongPass123!';
CREATE DATABASE ctopup OWNER ctopup;
\q
# test
psql "postgresql://ctopup:StrongPass123!@localhost:5432/ctopup" -c "select 1"
```

5. **Deploy App**
```bash
git clone YOUR_REPO /var/www/ctopup
cd /var/www/ctopup
cp .env.example .env
# edit .env: DATABASE_URL, AUTH_SECRET, SITE_URL=https://ctopup.lk
npm ci
npx prisma migrate deploy
npx prisma generate
npm run build
pm2 start npm --name c-topup -- start
pm2 save && pm2 startup
```

6. **Nginx Reverse Proxy**
```nginx
# /etc/nginx/sites-available/ctopup
server {
  server_name ctopup.lk www.ctopup.lk;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
ln -s /etc/nginx/sites-available/ctopup /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

7. **SSL (if not using Cloudflare strictly, also run certbot)**
```bash
certbot --nginx -d ctopup.lk -d www.ctopup.lk
```

8. **Backups (cron daily 2AM)**
```bash
crontab -e
0 2 * * * pg_dump "postgresql://ctopup:StrongPass123!@localhost:5432/ctopup" | gzip > /backups/ctopup-$(date +\%F).sql.gz
# retain 7 days
0 3 * * * find /backups -name "*.gz" -mtime +7 -delete
```

### Vercel Alternative (Fastest)
- Push to GitHub → Import in Vercel → Framework: Next.js → Add env vars from `.env.example` → Deploy.
- Add domain in Vercel → copy DNS records to Cloudflare → SSL auto.
- For Postgres use Vercel Postgres / Neon / Supabase — set `DATABASE_URL` pooled.

## 2. Environment Checklist
- [ ] `DATABASE_URL` correct + `npx prisma migrate deploy` succeeds
- [ ] `AUTH_SECRET` 32+ chars, `NEXT_PUBLIC_SITE_URL` = https domain
- [ ] `NEXT_PUBLIC_WHATSAPP=94724389699`, `TELEGRAM=ctopup_support` — no invented numbers
- [ ] Test UID verify, package select, receipt upload, order tracking, admin login (`admin123` → change in prod)

## 3. When Domain is Bought
- Update `NEXT_PUBLIC_SITE_URL` env → redeploy.
- Cloudflare SSL → Full Strict, HSTS, Auto HTTPS.
- Test health: `https://ctopup.lk/api/health` → `{status:"ok"}`

## 4. Supplier Auto API — When Ready
- Contract provider (Matrix/SmileOne/Codashop reseller) → verify business, region SG/MY, price/diamond, refund terms.
- Add `Supplier` row → encrypted `apiKey`, `apiBaseUrl`, `isActive=true`.
- Implement adapter `MatrixSupplier` extending `SupplierAdapter`.
- Set `SUPPLIER_MODE=mock` → test with sandbox → then `matrix` → monitor `SupplierTransaction` + webhook HMAC.

