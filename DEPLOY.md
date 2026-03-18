# Deploy Ripped Nutrition (Docker)

This stack runs **PostgreSQL**, **Django (Gunicorn)**, and **Nginx** serving the **React** build. One command on any VPS with Docker.

## Requirements

- A server (Ubuntu, etc.) with **Docker** and **Docker Compose** v2
- A domain (optional) pointing to the server IP

## 1. On the server

```bash
# Install Docker (Ubuntu example)
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# Log out and back in, then:

git clone https://github.com/YOUR_USER/YOUR_REPO.git
cd YOUR_REPO/deploy
cp .env.example .env
nano .env   # edit all values below
```

## 2. Configure `.env` (in `deploy/`)

| Variable | Example |
|----------|---------|
| `DJANGO_SECRET_KEY` | Long random string (e.g. `openssl rand -hex 32`) |
| `ALLOWED_HOSTS` | `yourdomain.com,www.yourdomain.com,YOUR_SERVER_IP` |
| `DB_PASSWORD` | Strong password for Postgres |
| `CORS_ALLOWED_ORIGINS` | `https://yourdomain.com,https://www.yourdomain.com` (match your real URL) |
| `CSRF_TRUSTED_ORIGINS` | Same as CORS (with `https://`) |

If you terminate **HTTPS** on Nginx or Caddy **in front** of this stack, set:

```
BEHIND_HTTPS_PROXY=True
SESSION_COOKIE_SECURE=True
CSRF_COOKIE_SECURE=True
```

For **plain HTTP** (testing only), leave those `False` and use `http://` in CORS/CSRF.

## 3. Start

```bash
cd deploy
docker compose up -d --build
```

- Site: **http://SERVER_IP** (or port `HTTP_PORT` if you changed it)
- Django admin: **http://SERVER_IP/admin/**
- API: **http://SERVER_IP/api/**

## 4. Create admin user

```bash
docker compose exec web python manage.py createsuperuser
```

## 5. HTTPS (recommended)

Put **Caddy** or **Nginx** on the host in front of port 80, or use **Certbot** on the host and proxy to `localhost:80`. Then set `CORS_ALLOWED_ORIGINS` / `CSRF_TRUSTED_ORIGINS` to `https://yourdomain.com` and enable `BEHIND_HTTPS_PROXY=True` etc.

## Updates after `git push`

```bash
cd deploy
git pull
docker compose up -d --build
```

## Troubleshooting

- **502 / empty page**: `docker compose logs web nginx`
- **DB errors**: wait for Postgres healthy (`docker compose ps`)
- **CORS in browser**: ensure `CORS_ALLOWED_ORIGINS` includes the exact origin (scheme + host + port)

## Alternative: Railway / Render / Fly.io

Point their **PostgreSQL** URL into `DATABASE_URL`-style vars if the platform supports it, or use this **docker-compose** on a single VPS for the simplest path.
