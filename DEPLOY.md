# Credit Finance — Permanent 24×7 Deployment Guide

This project is pre-configured for **Node 24 + SQLite (`node:sqlite`)** using:
- `Dockerfile` (works on **Railway**, **Render**, **Fly.io**, **DigitalOcean**, or any **VPS**)
- `render.yaml` (Render Blueprint with persistent `/app/data` disk)
- `railway.toml` (Railway Docker build & healthcheck)

---

## Option A: Deploy on Railway (Fastest — ~3 mins)
1. Push this repository to **GitHub**.
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**.
3. Railway automatically detects `Dockerfile` + `railway.toml`.
4. Add environment variable:
   - `ADMIN_JWT_SECRET` = any random 32+ character string
5. *(Recommended)* Add a **Volume** mounted at `/app/data` so your SQLite database (`credit_finance.db`) persists across redeploys.
6. Click **Generate Domain** under Settings → Networking to get your live `https://...up.railway.app` URL.

---

## Option B: Deploy on Render (Blueprint)
1. Push this repository to **GitHub**.
2. Go to [render.com](https://render.com) → **New** → **Blueprint** → select your GitHub repo.
3. Render reads `render.yaml`, builds the `Dockerfile`, auto-generates `ADMIN_JWT_SECRET`, and attaches a persistent disk at `/app/data`.
4. Once live, copy your `https://credit-finance.onrender.com` URL.

---

## Option C: Deploy on Any Linux VPS (Ubuntu + Docker)
```bash
git clone <your-github-repo-url> credit-finance
cd credit-finance
docker build -t credit-finance .
docker run -d --name credit-finance \
  -p 3000:3000 \
  -e ADMIN_JWT_SECRET="your-strong-secret-key" \
  -v $(pwd)/data:/app/data \
  --restart unless-stopped \
  credit-finance
```

---

## Email Template (Ready to Send After Deploy)
**Subject:** Credit Finance — Dynamic Multi-Page Platform & Admin CMS Demo

Hi [Name],

Please find the live link for the **Credit Finance** dynamic multi-page web platform:
- **Website Home:** `https://<your-live-domain>/`
- **Free CIBIL Score & Offer Matching Funnel:** `https://<your-live-domain>/cibil-score`
- **Credit Cards / Loans / Insurance:** `/credit-cards`, `/loans`, `/insurance`, `/calculators`
- **Application Tracker:** `https://<your-live-domain>/track-application`

**Full Admin CMS & Leads CRM:**
- **Admin URL:** `https://<your-live-domain>/admin`
- **Email:** `admin@creditfinance.in`
- **Password:** `Admin@123`

From `/admin`, you can manage all homepage content, services, credit cards, loans, insurance plans, partners, testimonials, FAQs, and view/export CIBIL checks & product leads.
