# VYORA Studio — Free Internet Hosting Guide

You can host **VYORA Studio** on the public internet at **\$0/month** using free cloud tiers.

> **Important Note on Cross-Domain Cookies:**  
> Admin authentication uses `HttpOnly` cookies (`vyora_sid` and `vyora_csrf`). To keep cookies first-party (`SameSite=Lax`), proxy `/api/:path*` from your frontend host to your backend API host so both share the same frontend origin.

---

## Recommended \$0/Month Stack

1. **GitHub** (Free private/public repository for source code)
2. **Render** (Free Docker Web Service via [render.yaml](file:///c:/Users/kumar/OneDrive/Desktop/VIVORA%20stdio/render.yaml) + Free PostgreSQL — or **Neon.tech** Free Postgres for persistent non-expiring free DB)
3. **Upstash** (Free Serverless Redis — paste `REDIS_URL` into Render API env vars)
4. **Vercel** (Free Frontend hosting for `apps/web` with `/api/*` rewrite proxy to Render API)

---

## Step-by-Step Setup

### 1. Push Code to GitHub
Never commit `.env` (already excluded in `.gitignore`):
```powershell
git init
git add .
git commit -m "Initial VYORA Studio platform"
git branch -M main
# Create a repo on github.com, then:
git remote add origin https://github.com/<your-username>/vyora-studio.git
git push -u origin main
```

### 2. Deploy Backend + Database on Render
1. Sign in at https://dashboard.render.com -> **New -> Blueprint** -> select your `vyora-studio` GitHub repo (uses `render.yaml`).
2. Wait for `vyora-studio-api` to get its public URL, e.g. `https://vyora-studio-api.onrender.com`.
3. *(Optional)* Create a free Redis DB on https://upstash.com and copy `rediss://...` into Render's `REDIS_URL`.
4. *(Recommended for persistent free Postgres beyond Render's 30-day free DB expiry)*: Create a free PostgreSQL database on https://neon.tech and set its `DATABASE_URL` in Render.

### 3. Deploy Frontend on Vercel (Same-Origin Proxy)
1. Update root [vercel.json](file:///c:/Users/kumar/OneDrive/Desktop/VIVORA%20stdio/vercel.json) to proxy `/api/` to your Render API URL before SPA fallback:
   ```json
   {
     "installCommand": "npm install",
     "buildCommand": "npm run build --workspace=@vyora/shared-types && npm run build --workspace=@vyora/web",
     "outputDirectory": "apps/web/dist",
     "rewrites": [
       { "source": "/api/(.*)", "destination": "https://vyora-studio-api.onrender.com/api/$1" },
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
2. Import the repo on https://vercel.com:
   - **Root Directory**: `.` (monorepo root)
   - **Environment Variable**: `VITE_API_BASE_URL=/api/v1`
3. Deploy and note your live Vercel URL, e.g. `https://vyora-studio.vercel.app`.

### 4. Connect Google OAuth & Owner Bootstrap for Live URL
1. In Render -> `vyora-studio-api` -> **Environment**, set:
   - `WEB_URL=https://vyora-studio.vercel.app`
   - `API_URL=https://vyora-studio.vercel.app`
   - `CORS_ORIGINS=https://vyora-studio.vercel.app`
   - `GOOGLE_CALLBACK_URL=https://vyora-studio.vercel.app/api/v1/auth/google/callback`
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SMTP_PASS` (rotate new secrets for production)
2. In **Google Cloud Console -> Clients**:
   - Add `https://vyora-studio.vercel.app` to **Authorized JavaScript origins**
   - Add `https://vyora-studio.vercel.app/api/v1/auth/google/callback` to **Authorized redirect URIs**
3. In Render **Shell** (for `vyora-studio-api`), run Owner bootstrap once:
   ```sh
   OWNER_EMAIL="vivorastdio@gmail.com" node apps/api/dist/scripts/bootstrap-owner.js
   ```

> **Free Tier Note:** Render Free web services spin down after 15 minutes of inactivity (~30–50s cold start on first request). For permanent zero-sleep free hosting, consider **Oracle Cloud Always Free VM** running `docker compose -f docker-compose.prod.yml up -d`.
