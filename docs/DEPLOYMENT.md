# TESSERA — Production Deployment Guide

This guide covers deploying the **TESSERA** React SPA on **Vercel** and the **FastAPI + PostgreSQL** backend on **Render** (with **Render PostgreSQL** or **Neon PostgreSQL**).

### Live Deployed URLs

- **Frontend (Vercel)**: https://tessera-event-ticket-booking-system.vercel.app/
- **Backend (Render)**: https://tessera-api-6kt7.onrender.com/
- **Swagger UI**: https://tessera-api-6kt7.onrender.com/docs
- **Health Check**: https://tessera-api-6kt7.onrender.com/health

---

## 1. Prerequisites & Provider Accounts

You will need accounts on:
- **GitHub** (repository: `https://github.com/VamsiKamaL07/Tessera--Event-Ticket-Booking-System`)
- **Render** (for FastAPI backend + managed PostgreSQL, or **Neon** for serverless PostgreSQL)
- **Vercel** (for React + Vite frontend)

> Note on free-tier availability: Free plans on Render, Neon, and Vercel are subject to each provider's current quotas (for example, Render free web services sleep after inactivity and Render free PostgreSQL instances have expiration/storage limits; Neon offers persistent free-tier Postgres within compute/storage caps). Verify current plan terms in each dashboard before deploying.

---

## 2. Database Hosting (Render PostgreSQL or Neon PostgreSQL)

1. Create a PostgreSQL 16 database instance (`tessera`) on **Neon** or **Render PostgreSQL**.
2. Copy the connection string provided by the dashboard.
   - Example Neon format: `postgresql://user:password@ep-xyz.region.aws.neon.tech/tessera?sslmode=require`
   - Example Render format: `postgres://user:password@dpg-xyz-a.oregon-postgres.render.com/tessera`
3. Note: [backend/app/core/config.py](../backend/app/core/config.py) automatically normalizes `postgres://` and `postgresql://` to `postgresql+psycopg://` (while preserving query parameters such as `?sslmode=require`), so both Render and Neon URLs work out of the box with SQLAlchemy 2.0 and `psycopg` v3.

---

## 3. Backend Hosting on Render (`backend/`)

The repository includes [render.yaml](../render.yaml) for Blueprint deployment, or you can configure the Web Service manually in Render:

- **Root Directory**: `backend`
- **Runtime**: Python 3
- **Build Command**:
  ```bash
  pip install -r requirements.txt
  ```
- **Start Command** (runs Alembic migrations safely before accepting traffic):
  ```bash
  alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT
  ```
- **Health Check Path**: `/health`

### Required Backend Environment Variables

Set these in the Render service **Environment** tab (never commit real values):

| Variable | Example / Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string from Render or Neon |
| `SECRET_KEY` | Cryptographically random secret (`python -c "import secrets; print(secrets.token_urlsafe(48))"`) |
| `ALGORITHM` | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30` |
| `FRONTEND_ORIGIN` | Deployed Vercel URL (e.g. `https://tessera.vercel.app`), comma-separated if multiple |
| `ENVIRONMENT` | `production` |

### Provisioning the First Admin User in Production

Because public registration never grants admin privileges, create your administrator account using the Render Shell (or locally pointing `DATABASE_URL` to your production DB temporarily):

```bash
python -m scripts.create_admin --name "Tessera Admin" --email "admin@yourdomain.com" --password "UseAStrongUniquePassword!"
```

### Verify Backend Deployment

1. `GET https://<your-backend>.onrender.com/health` → `{"status":"ok"}` (`200 OK`)
2. `GET https://<your-backend>.onrender.com/docs` → Swagger UI loads over HTTPS
3. `GET https://<your-backend>.onrender.com/api/events` → `200 OK`

---

## 4. Frontend Hosting on Vercel (Root Directory)

The repository includes [vercel.json](../vercel.json) with SPA fallback rewrites (`/(.*) -> /index.html`) so refreshing nested routes such as `/events/1`, `/bookings`, or `/admin` never returns a Vercel `404`.

- **Framework Preset**: Vite
- **Root Directory**: `.` (repository root)
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

### Required Frontend Environment Variable

Set in Vercel **Project Settings → Environment Variables**:

| Variable | Value |
| --- | --- |
| `VITE_API_BASE_URL` | `https://<your-backend>.onrender.com` (no trailing slash) |

> **Important**: After setting `VITE_API_BASE_URL` in Vercel, trigger a fresh production deployment so Vite bundles the production backend URL (and disables local Development Mock Mode). Then copy the exact Vercel URL (e.g. `https://tessera-xyz.vercel.app`) into Render's `FRONTEND_ORIGIN` variable.

---

## 5. Troubleshooting

- **CORS error in browser console**: Ensure `FRONTEND_ORIGIN` on Render matches the exact Vercel origin (`https://...vercel.app`) with no trailing slash, then restart/redeploy the Render service.
- **Database connection / SSL error on Neon**: Verify `?sslmode=require` is included in `DATABASE_URL` and check that the Neon compute endpoint is awake.
- **404 on page refresh on Vercel**: Confirm [vercel.json](../vercel.json) is present at the repository root.
- **Migration failure on startup**: Check Render deployment logs; verify `DATABASE_URL` points to an accessible PostgreSQL database and that the database user has table-creation permissions.
