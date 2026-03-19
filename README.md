# Ripped Nutrition – Protein & Gym Supplements E-Commerce Store

Full-stack e-commerce site built with **React**, **Django REST Framework**, and **PostgreSQL**.

## Features

- **Homepage**: Hero, featured products, benefits, customer reviews, newsletter signup
- **Shop**: Categories (Whey, Vegan Protein, Pre/Post-workout, etc.), filters (brand, price, rating), search
- **Product pages**: Detail, variants, nutrition info, reviews, related products
- **Cart & Checkout**: Multi-step checkout, EasyPaisa payment (Pakistan)
- **Admin dashboard**: Sales analysis, orders, revenue (for staff users)
- **Blog**: Fitness tips and supplement guides
- **SEO**: Meta tags, clean URLs, alt texts
- **Responsive**: Mobile-first design

## Quick Start

### Backend (Django REST Framework)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
# Copy backend/.env.example to backend/.env and set DB_* for PostgreSQL. Create DB first: createdb ecommerce_supplements
python manage.py migrate
python manage.py sample_data    # Creates sample categories, brands, and products
python manage.py createsuperuser
python manage.py runserver
```

### Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:5173  
- API (DRF browsable): http://localhost:8000/api/  
- Django Admin (optional): http://localhost:8000/admin/

### Admin Dashboard

Log in as a staff user and open **Account** → **Admin Dashboard** (or `/admin-dashboard`) to view sales, revenue, order analytics, and **inventory** (see below).

### Adding and managing inventory

Inventory is stored as **stock** on each **product variant** (e.g. per size or flavour). You can manage it in two ways:

1. **Django Admin** (full product and variant setup)  
   - Go to **http://localhost:8000/admin/** and log in as a superuser.  
   - **Products** → Add or edit a product. Attach **Product variants** (name, SKU, price, **stock**, size/flavour).  
   - **Categories** and **Brands** can be created/edited here too.  
   - Use **Run sample data** (`python manage.py sample_data`) to create example categories, brands, and products with variants and stock.

2. **Admin portal on the website** (quick stock updates)  
   - Log in as a staff user and open **Admin Dashboard** (`/admin-dashboard`).  
   - Use the **Inventory** section: you’ll see every product and its variants with current stock.  
   - Change the number in the **Stock** field and click **Update** to save.  
   - New products and variants must still be created in Django Admin; the portal only updates **stock** for existing variants.

## Deploy (production)

See **[DEPLOY.md](./DEPLOY.md)** — deploy **PostgreSQL**, **Django**, and **React** on **[Railway](https://railway.app)** (GitHub-connected). Set **`VITE_API_URL`** on the frontend build to your Railway API URL (e.g. `https://your-api.up.railway.app/api`).

## Tech Stack

- **Frontend**: React 18, Vite, React Router, Tailwind CSS
- **Backend**: **Django REST Framework** (REST API only), Django 4, JWT (Simple JWT), PostgreSQL
- **Payments**: EasyPaisa (Pakistan). Set EASYPAISA_API_URL and EASYPAISA_SECRET for live API.

## Environment

The backend uses **PostgreSQL** and loads `backend/.env`. Copy `backend/.env.example` to `backend/.env`, set `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, then create the database (e.g. `createdb ecommerce_supplements`). Optional: set `EASYPAISA_API_URL` and `EASYPAISA_SECRET` for EasyPaisa (Pakistan) payments. All prices are in PKR.
