# 🎮 MinecraftMarket — Premium Server Setup Marketplace

A world-class, production-ready full-stack marketplace for selling Minecraft server setups, custom services, plugins, maps, and texture packs.

---

## 🏗️ Architecture

```
minecraft-marketplace/
├── backend/          # NestJS API (Node.js)
├── frontend/         # Next.js 14 App Router
├── docker/           # Nginx, PostgreSQL init, SSL certs
├── docker-compose.yml
└── package.json      # Monorepo workspace
```

### Tech Stack

| Layer        | Technology                                      |
|--------------|-------------------------------------------------|
| Frontend     | Next.js 14, React 18, Tailwind CSS, Framer Motion |
| Backend      | NestJS, TypeORM, Passport.js                    |
| Database     | PostgreSQL 16 + Redis 7                         |
| Auth         | JWT (access + refresh), Google OAuth, Discord OAuth |
| Payments     | Stripe Checkout + Webhooks                      |
| Storage      | AWS S3 + CloudFront CDN                         |
| i18n         | next-intl (30 languages including RTL)          |
| Deployment   | Docker + Nginx reverse proxy                    |
| State        | Zustand (cart + auth), TanStack Query           |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- PostgreSQL (or use Docker)

### 1. Clone and install

```bash
git clone https://github.com/yourorg/minecraft-marketplace.git
cd minecraft-marketplace
npm install
```

### 2. Configure environment

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env — set DB, JWT, Stripe, AWS, Google, Discord credentials

# Frontend
cp frontend/.env.local.example frontend/.env.local
# Edit frontend/.env.local — set API URL and Stripe publishable key
```

### 3. Start with Docker (recommended)

```bash
npm run docker:up
# Services: PostgreSQL :5432, Redis :6379, Backend :3001, Frontend :3000, Nginx :80
```

### 4. Start for development (without Docker)

```bash
# Terminal 1 — Start PostgreSQL and Redis
docker-compose up postgres redis -d

# Terminal 2 — Backend
cd backend && npm install && npm run start:dev

# Terminal 3 — Frontend
cd frontend && npm install && npm run dev
```

---

## 🔐 Authentication

### Admin Access
Set in `backend/.env`:
```env
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=YourSecurePassword123!
```
Only this email+password combination grants admin privileges and shows the Upload button.

### OAuth Setup

**Google:**
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create OAuth 2.0 credentials
3. Set redirect URI: `http://localhost:3001/api/v1/auth/google/callback`
4. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `.env`

**Discord:**
1. Go to [discord.com/developers](https://discord.com/developers/applications)
2. Create application → OAuth2
3. Set redirect: `http://localhost:3001/api/v1/auth/discord/callback`
4. Add `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` to `.env`

---

## 💳 Stripe Setup

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

For local webhook testing:
```bash
stripe listen --forward-to localhost:3001/api/v1/payments/webhook
```

---

## ☁️ AWS S3 Setup

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=minecraft-marketplace-assets
AWS_CLOUDFRONT_URL=https://xxxxx.cloudfront.net  # optional
```

Create an S3 bucket with public read for images, or use CloudFront for CDN delivery.

---

## 🌍 Internationalization

The platform supports **30 languages** out of the box:

English, Spanish, French, German, Portuguese, Italian, Russian, Chinese, Japanese, Korean, Arabic (RTL), Hindi, Turkish, Polish, Dutch, Swedish, Danish, Norwegian, Finnish, Czech, Romanian, Hungarian, Greek, Ukrainian, Indonesian, Malay, Thai, Vietnamese, Persian (RTL), Hebrew (RTL)

### Adding a new language
1. Create `frontend/src/i18n/locales/{locale}.json`
2. Add the locale to `frontend/src/i18n/i18n.config.ts`
3. Translate all keys from `en.json`

---

## 📦 Upload Rules (Admin Only)

When creating a product:
- **Title** — 3-120 characters
- **Description** — minimum 20 characters
- **Price** — minimum $0.01
- **Images** — **minimum 5 required** (max 20), JPG/PNG/WebP/GIF, max 10MB each
- **Product File** — ZIP archive, max 500MB
- **Category** — must be selected
- **Type** — premade/custom/plugin/map/texture_pack/service

---

## 🗂️ API Documentation

Swagger UI is available in development at:
```
http://localhost:3001/api/docs
```

### Key Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/v1/auth/register | Register |
| POST | /api/v1/auth/login | Login |
| GET  | /api/v1/auth/google | Google OAuth |
| GET  | /api/v1/auth/discord | Discord OAuth |
| GET  | /api/v1/products | List products (public) |
| GET  | /api/v1/products/:slug | Product detail (public) |
| POST | /api/v1/products | Create product (admin) |
| GET  | /api/v1/categories | List categories (public) |
| POST | /api/v1/payments/checkout | Create Stripe session |
| POST | /api/v1/payments/webhook | Stripe webhook |
| GET  | /api/v1/orders | My orders (auth) |
| POST | /api/v1/uploads/images | Upload images (admin) |
| POST | /api/v1/uploads/product-file | Upload ZIP (admin) |

---

## 🐳 Production Deployment

```bash
# Build images
docker-compose build

# Start production stack
docker-compose up -d

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### SSL/TLS
Place your SSL certificates at:
```
docker/certs/cert.pem
docker/certs/key.pem
```

For Let's Encrypt, use Certbot and update `docker/nginx.conf`.

---

## 📁 Project Structure

```
backend/src/
├── app.module.ts           # Root module
├── main.ts                 # Bootstrap
├── config/                 # Environment configs
├── common/
│   ├── decorators/         # @CurrentUser, @Public, @Roles
│   ├── filters/            # HttpExceptionFilter
│   └── interceptors/       # Transform, Logging
└── modules/
    ├── auth/               # JWT, Google, Discord, Local strategies
    ├── users/              # User CRUD
    ├── products/           # Product + Review management
    ├── categories/         # Category management + seeding
    ├── orders/             # Order lifecycle
    ├── payments/           # Stripe integration
    └── uploads/            # AWS S3 file management

frontend/src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Home
│   ├── products/           # Listing + Detail
│   ├── checkout/           # Checkout + Success + Cancel
│   ├── orders/             # Order history
│   ├── auth/               # Login + OAuth callback
│   ├── admin/              # Admin dashboard
│   └── profile/            # User profile
├── components/
│   ├── layout/             # Navbar, Footer, Providers
│   ├── home/               # Hero, Featured, Categories, etc.
│   ├── product/            # ProductCard
│   ├── cart/               # CartDrawer
│   ├── auth/               # AuthModal
│   └── admin/              # Overview, UploadForm, Products, Orders, Users
├── store/                  # Zustand (authStore, cartStore)
├── lib/                    # API client
├── i18n/                   # next-intl config + 30 locale files
└── styles/                 # Global CSS + design system
```

---

## 🛡️ Security Features

- JWT access tokens (15 min) + refresh tokens (7 days, httpOnly cookies)
- bcrypt password hashing (12 rounds)
- Helmet.js security headers
- CORS with strict origin policy
- Rate limiting (Throttler — 10/sec, 50/10sec, 200/min)
- Input validation (class-validator + Zod)
- SQL injection prevention (TypeORM parameterized queries)
- Admin-only product upload (env-configured credentials)
- Stripe webhook signature verification
- File type and size validation on upload

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -m 'Add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

**Built with ❤️ for the Minecraft community**
