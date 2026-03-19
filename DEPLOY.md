# Deploy on Railway

Deploy **PostgreSQL**, **Django API**, and **React frontend** as three Railway services. No Docker or AWS required.

## Overview

| Service        | Source folder | Role                          |
|----------------|---------------|-------------------------------|
| **PostgreSQL** | Railway plugin | Database                      |
| **Backend**    | `backend/`    | Django + Gunicorn (REST API)  |
| **Frontend**   | `frontend/`   | Static Vite build (your site) |

The frontend calls the backend using **`VITE_API_URL`** (set when Railway builds the frontend).

---

## 1. Create a Railway project

1. Go to [railway.app](https://railway.app) and sign in (GitHub is fine).
2. **New Project** → **Deploy from GitHub repo** → choose **rippednutrition** (or your repo).
3. Railway will ask which folder to deploy — we add services manually in the next steps.

---

## 2. Add PostgreSQL

1. In the project, click **+ New** → **Database** → **PostgreSQL**.
2. Wait until it’s **Active**.
3. Open the Postgres service → **Variables** (or **Connect**). Railway sets **`DATABASE_URL`** automatically — you will reference this from the backend.

---

## 3. Deploy the backend (Django)

1. **+ New** → **GitHub Repo** (same repo) → **Add variables** later, or **Empty Service** then connect repo.
2. Set **Root Directory** to: **`backend`**
3. **Settings** → **Build**: Nixpacks will detect Python from `requirements.txt`.
4. **Settings** → **Deploy** → **Custom Start Command** (if not using Procfile):

   ```bash
   gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
   ```

   A **`backend/Procfile`** is included with the same command; Railway may pick it up automatically.

5. **Release Command** (runs before each deploy — migrations + static):

   ```bash
   python manage.py migrate --noinput && python manage.py collectstatic --noinput
   ```

6. **Variables** on the **backend** service — add:

   | Variable | Value |
   |----------|--------|
   | `DATABASE_URL` | Click **Reference** → choose the **Postgres** service → `DATABASE_URL` (Railway injects this). |
   | `DJANGO_SECRET_KEY` | Long random string (e.g. `openssl rand -hex 32`). |
   | `DEBUG` | `False` |
   | `ALLOWED_HOSTS` | `*` (or your Railway backend hostname + custom domain, comma-separated) |
   | `CORS_ALLOWED_ORIGINS` | Your **frontend** public URL(s), e.g. `https://your-frontend.up.railway.app` |
   | `CSRF_TRUSTED_ORIGINS` | Same as CORS (with `https://`) |
   | `BEHIND_HTTPS_PROXY` | `True` |
   | `SESSION_COOKIE_SECURE` | `True` |
   | `CSRF_COOKIE_SECURE` | `True` |
   | `SECURE_SSL_REDIRECT` | `False` (Railway terminates TLS; leave redirect off unless you know you need it) |

7. **Generate Domain** for the backend (e.g. `your-api.up.railway.app`). Copy this URL — you need it for the frontend.

8. Redeploy if needed. Check **Logs** for errors.

9. After first deploy, open a **shell** on the backend service (Railway dashboard) and run:

   ```bash
   python manage.py createsuperuser
   ```

---

## 4. Deploy the frontend (React)

1. **+ New** → **GitHub Repo** (same repo).
2. **Root Directory**: **`frontend`**
3. **Settings**:
   - **Build Command**: `npm ci && npm run build`
   - **Start Command**: leave empty if Railway offers **“Static”** / **SPA** mode, or use the static hosting preset Railway suggests for Vite.
   - **Output directory** / **Publish directory**: **`dist`**

4. **Variables** → add **only at build time** (Railway: “Build” or “Vite” env):

   | Variable | Value |
   |----------|--------|
   | `VITE_API_URL` | Full backend API base, e.g. `https://your-api.up.railway.app/api` |

   No trailing slash after `/api`.

5. **Generate Domain** for the frontend. This is the URL customers use.

6. Go back to the **backend** service → update **`CORS_ALLOWED_ORIGINS`** and **`CSRF_TRUSTED_ORIGINS`** to include your **frontend** URL exactly (e.g. `https://your-frontend.up.railway.app`). Redeploy backend.

---

## 5. Optional: custom domain

In each service → **Settings** → **Networking** → add your domain and follow Railway’s DNS instructions.

---

## 6. Local dev (unchanged)

- Backend: `python manage.py runserver` with local Postgres / `DB_*` in `.env`.
- Frontend: `npm run dev` — uses `/api` proxy to localhost (no `VITE_API_URL` needed).

---

## Troubleshooting

| Problem | What to check |
|---------|----------------|
| **CORS errors** | `CORS_ALLOWED_ORIGINS` must match the browser address (scheme + host, no path). |
| **401 / login** | `VITE_API_URL` must be the **backend** URL ending in `/api`. Rebuild frontend after changing it. |
| **502 / crash** | Backend logs; `DATABASE_URL` referenced from Postgres service. |
| **Static/admin broken** | Release command includes `collectstatic`; `whitenoise` is in `requirements.txt`. |

---

## Windows

You don’t SSH into Railway. Use the **browser dashboard** and optional **[Railway CLI](https://docs.railway.app/cli)** on Windows (`npm i -g @railway/cli` or their installer).
