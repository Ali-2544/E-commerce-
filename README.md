# Atelier — Full-Stack Clothing E-Commerce Store

A production-quality e-commerce store for a clothing brand: an image-led customer storefront, a
complete admin panel, and a real backend with PostgreSQL, authentication and REST APIs.

Built with **Next.js 14 (App Router)**, **TypeScript**, **PostgreSQL**, **Prisma**, **NextAuth.js**,
**Tailwind CSS**, **Zustand** and **Zod**.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Environment variables](#environment-variables)
- [Login credentials](#login-credentials)
- [Available scripts](#available-scripts)
- [API reference](#api-reference)
- [Project structure](#project-structure)
- [Data model](#data-model)
- [Implementation notes](#implementation-notes)

---

## Features

**Storefront**
- Full-bleed hero, editorial category grid, featured + new arrivals rails, newsletter capture
- Shop and per-category pages with size / colour / price filters, sorting, pagination and loading skeletons
- Product detail with image gallery + thumbnails, size & colour selectors, stock indicator, related products
- Debounced instant search with shareable `?q=` URLs
- Slide-in cart drawer with live header badge, add-to-cart toasts, and a full cart page
- Guest checkout **and** registered checkout; Cash on Delivery or card (mock) payment
- Order confirmation page and per-account order history
- **Account area** (`/account`) with overview stats, full order history, and a profile page holding a
  **default shipping address** — saved once, then prefilled at every checkout
- **Live chat widget** — a floating button opens a popup where customers (guests or logged-in) chat
  with the admin side in a real two-way thread; replies appear live via polling
- Fully responsive (verified at 375px / 768px / 1440px), semantic HTML, per-page SEO + Open Graph metadata

**Admin panel** (`/admin`, ADMIN role only)
- Dashboard: revenue, order counts, pending orders, unread messages, low-stock alerts, recent orders
- Products: searchable + paginated table, create/edit forms (multi-image, sizes, colours, stock), delete with confirmation
- Categories: full CRUD with product counts
- Orders: status filter tabs, order detail, status update dropdown
- Messages: inbox with unread indicators, detail view, reply (marks REPLIED)
- Live Chat: threaded conversation inbox with live polling, per-conversation unread badges, reply box, and open/close

**Backend**
- REST API with Zod validation on every input and a consistent JSON error shape
- Role-based access control enforced **server-side** on every admin route
- Orders create items and decrement stock inside a single transaction — overselling is impossible
- Persistent carts for logged-in users; guest carts merge into the account cart on login

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router), React 18 |
| Language | TypeScript (strict, no `any`) |
| Database | PostgreSQL 16 |
| ORM | Prisma 5 |
| Auth | NextAuth.js (credentials provider, JWT sessions, role in session) |
| Styling | Tailwind CSS + `next/font` (Playfair Display + Inter) |
| Cart state | Zustand (+ `persist` for guests) |
| Validation | Zod |
| Passwords | bcryptjs |
| Images | `next/image` with Unsplash remote patterns |

---

## Prerequisites

- **Node.js 18+**
- **PostgreSQL 16** — this project runs its own isolated cluster on port **5433** using the binaries
  from your PostgreSQL install (it does not touch a Postgres service already running on 5432)

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create the environment file

```bash
cp .env.example .env
```

Then set a real `NEXTAUTH_SECRET` (see [Environment variables](#environment-variables)).

### 3. Start the database

The project uses a self-contained PostgreSQL cluster stored in `./.localdb` (gitignored),
listening on port **5433** with user/password/database all `ecommerce`.

```powershell
# Windows / PowerShell — must be run from PowerShell, not git-bash
powershell -ExecutionPolicy Bypass -File scripts/db.ps1 start
```

> `scripts/db.ps1` also accepts `stop` and `status`.
>
> **Two important notes:**
> 1. Start it from **PowerShell**, not git-bash/MSYS — PostgreSQL child processes crash with
>    exception `0xC0000142` when spawned from an MSYS shell.
> 2. The cluster does **not** auto-start after a reboot — just run the `start` command again.

If the `.localdb` cluster does not exist yet (fresh clone), create it first:

```powershell
& "C:\Program Files\PostgreSQL\16\bin\initdb.exe" -D .localdb -U ecommerce --auth-host=scram-sha-256 --pwfile=<(echo ecommerce) --encoding=UTF8
powershell -ExecutionPolicy Bypass -File scripts/db.ps1 start
& "C:\Program Files\PostgreSQL\16\bin\createdb.exe" -h 127.0.0.1 -p 5433 -U ecommerce ecommerce
```

<details>
<summary>Prefer Docker instead?</summary>

A `docker-compose.yml` is included that serves the same database on the same port with the same
credentials, so `DATABASE_URL` works unchanged. Stop the local cluster first, then:

```bash
docker compose up -d db
```
</details>

### 4. Run migrations

```bash
npx prisma migrate dev
```

### 5. Seed the database

```bash
npx prisma db seed
```

Seeds 1 admin, 2 customers, 5 categories, 26 products (each with 3 real Unsplash images, sizes,
colours and stock) and 2 sample contact messages.

### 6. Run the app

```bash
npm run dev     # development — http://localhost:3000
# or
npm run build && npm start   # production
```

### Deploying to Vercel

To put the store live for free (Vercel + Neon Postgres + Vercel Blob), follow
**[DEPLOY.md](DEPLOY.md)** — step-by-step, including database, env vars, uploads and migrations.

---

## Environment variables

Copy `.env.example` → `.env` and fill in:

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string (pooled in production) | `postgresql://ecommerce:ecommerce@localhost:5433/ecommerce?schema=public` |
| `DIRECT_URL` | Direct (unpooled) connection, used for migrations. Same as `DATABASE_URL` locally. | `postgresql://ecommerce:ecommerce@localhost:5433/ecommerce?schema=public` |
| `NEXTAUTH_SECRET` | Secret used to sign JWT session tokens. **Required.** | generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Canonical site URL, no trailing slash | `http://localhost:3000` |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token — **production only**, set automatically by Vercel. Unset locally (uploads use disk). | — |

Generate a secret without OpenSSL:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## Login credentials

Created by the seed script:

| Role | Email | Password | Notes |
|---|---|---|---|
| **Admin** | `admin@atelier.com` | `Admin123!` | Full admin panel access |
| Customer | `ava@example.com` | `Customer123!` | Has a **saved address** — checkout prefills |
| Customer | `liam@example.com` | `Customer123!` | **No address** — shows the "add address" state |

Sign in at `/login`. The admin panel is at `/admin`.

---

## Available scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Start the production server |
| `NEXT_DIST_DIR=.next-build npm run build` | Production build into a separate folder — use this when a dev server is running (see below) |
| `npm run lint` | Run ESLint |
| `npm run db:seed` | Seed the database |
| `npm run db:reset` | Drop, re-migrate and re-seed |
| `npm run prisma:studio` | Open Prisma Studio (DB browser) |
| `npm run prisma:migrate` | Create/apply a migration |

---

### Troubleshooting: `Cannot find module './1234.js'`

If the dev server suddenly 500s on every route with a `MODULE_NOT_FOUND` pointing at
`.next/server/webpack-runtime.js`, the `.next` folder was overwritten while the dev server was
running — almost always by a `next build` in another terminal. The code is fine; the build output is
stale. Recover with:

```bash
# stop the dev server, then
rm -rf .next
npm run dev
```

To avoid it entirely, build into a separate folder while a dev server is up:

```bash
NEXT_DIST_DIR=.next-build npm run build
```

`distDir` is wired to `NEXT_DIST_DIR` in `next.config.js`; unset, everything uses `.next` as normal.

## API reference

All errors share one shape:

```json
{ "error": { "message": "…", "code": "…", "details": {} } }
```

Status codes: `200/201` success · `401` unauthenticated · `403` forbidden · `404` not found ·
`409` conflict (e.g. insufficient stock) · `422` validation failed · `500` internal error.

### Public

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | List products. Query: `category`, `size`, `color`, `minPrice`, `maxPrice`, `search`, `sort` (`newest`\|`price-asc`\|`price-desc`\|`name-asc`), `featured`, `page`, `pageSize` |
| `GET` | `/api/products/[slug]` | Single product + 4 related from the same category |
| `GET` | `/api/categories` | All categories with product counts |
| `POST` | `/api/messages` | Submit the contact form |

### Auth

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register (bcrypt hashed, defaults to CUSTOMER role) |
| `*` | `/api/auth/[...nextauth]` | NextAuth handlers (`/signin`, `/callback/credentials`, `/session`, `/csrf`, `/signout`) |

### Live chat (customer)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/chat?conversationId=…` | The caller's conversation + messages. Logged-in users get their own thread; guests pass the conversation's unguessable id |
| `POST` | `/api/chat` | Send a message (creates the conversation on first contact). Guests must include `name` + `email`; logged-in users are identified by session |

### Account — requires authentication

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/account/profile` | The signed-in user's profile + default shipping address |
| `PATCH` | `/api/account/profile` | Update name, phone and default address. Email and role are **not** editable here |

### Cart — requires authentication

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/cart` | The user's persisted cart |
| `POST` | `/api/cart` | Add/increment a variant. Body: `{ productId, size, color, quantity }` |
| `PATCH` | `/api/cart` | Set line quantity. Body: `{ id, quantity }` |
| `DELETE` | `/api/cart` | Remove a line. Body: `{ id }` |
| `POST` | `/api/cart/merge` | Merge a guest cart into the account cart (called on login) |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/orders` | Create an order (guest or user). Validates stock + decrements it in a transaction |
| `GET` | `/api/orders` | The current user's order history *(auth required)* |
| `GET` | `/api/orders/[id]` | A single order — owner or admin only; guest orders readable via their id |

### Admin — ADMIN role enforced server-side on every route

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/stats` | Revenue, order counts, pending orders, unread messages, low stock, recent orders |
| `GET` | `/api/admin/products` | Paginated product list. Query: `search`, `page`, `pageSize` |
| `POST` | `/api/admin/products` | Create a product |
| `GET` | `/api/admin/products/[id]` | Get a product |
| `PATCH` | `/api/admin/products/[id]` | Update a product |
| `DELETE` | `/api/admin/products/[id]` | Delete a product (blocked if referenced by an order) |
| `GET` | `/api/admin/categories` | List categories |
| `POST` | `/api/admin/categories` | Create a category |
| `PATCH` | `/api/admin/categories/[id]` | Update a category |
| `DELETE` | `/api/admin/categories/[id]` | Delete a category (blocked if it still has products) |
| `GET` | `/api/admin/orders` | All orders. Query: `status` |
| `GET` | `/api/admin/orders/[id]` | Order detail |
| `PATCH` | `/api/admin/orders/[id]` | Update status. Body: `{ status }` |
| `GET` | `/api/admin/messages` | Inbox. Query: `status` |
| `GET` | `/api/admin/messages/[id]` | Message detail |
| `PATCH` | `/api/admin/messages/[id]` | Mark read (`{ status }`) or reply (`{ reply }` → marks REPLIED) |
| `POST` | `/api/admin/upload` | Upload an image (multipart `file`). Returns `{ url }`. JPEG/PNG/WebP/AVIF/GIF, max 5 MB |
| `GET` | `/api/admin/chat` | All chat conversations with previews + unread counts, newest activity first |
| `GET` | `/api/admin/chat/[id]` | Full thread (marks the customer's messages read) |
| `POST` | `/api/admin/chat/[id]` | Send an admin reply into the thread |
| `PATCH` | `/api/admin/chat/[id]` | Open or close a conversation (`{ status }`) |

### Uploads

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/uploads/[file]` | Serves an admin-uploaded image (public) |

---

## Project structure

```
app/
  (storefront)      page.tsx, shop/, product/[slug]/, search/, cart/, checkout/,
                    order/[id]/, account/, contact/, login/, register/
  admin/            layout.tsx (role guard), dashboard, products/, categories/,
                    orders/, messages/
  api/              REST route handlers (public, auth, cart, orders, messages, admin)
  error.tsx · global-error.tsx · not-found.tsx · loading.tsx · sitemap.ts · robots.ts
components/
  layout/ home/ product/ shop/ cart/ search/ auth/ contact/ admin/ ui/
lib/
  prisma.ts         Prisma client singleton
  data.ts           Server-component data access (all storefront Prisma reads)
  auth.ts           NextAuth options
  session.ts        getCurrentUser / requireUser / requireAdmin
  validations.ts    All Zod schemas
  api.ts            Error shape + handleApiError
  utils.ts          Formatters + DTO serializers
  constants.ts      Shipping rules, thresholds
  store/            Zustand cart + toast stores
prisma/
  schema.prisma · seed.ts · migrations/
middleware.ts       Edge protection for /admin (ADMIN) and /account (auth)
scripts/db.ps1      Start/stop the local database
```

**Conventions**
- All database access goes through Prisma in `lib/` (`data.ts`) or API route handlers — never in components.
- Server Components fetch data by default; Client Components are used only where interactivity requires it.
- No `any` types.

---

## Data model

| Model | Notes |
|---|---|
| `User` | `id, name, email (unique), hashedPassword, role (CUSTOMER\|ADMIN), createdAt` + optional default shipping address (`phone, address, city, state, zip, country`) |
| `Category` | `id, name, slug (unique), image` |
| `Product` | `id, name, slug (unique), description, price, salePrice?, images[], sizes[], colors[], stock, featured, categoryId` |
| `Order` | `id, userId? / guestEmail?, status, shipping fields, subtotal, shippingCost, total, paymentMethod` |
| `OrderItem` | `id, orderId, productId, name, price, size, color, quantity` |
| `Message` | `id, name, email, subject, body, status (UNREAD\|READ\|REPLIED), reply?` |
| `CartItem` | `id, userId, productId, size, color, quantity` — unique per `(userId, productId, size, color)` |
| `Conversation` | `id, userId? / guestName + guestEmail?, status (OPEN\|CLOSED), lastMessageAt` |
| `ChatMessage` | `id, conversationId, sender (CUSTOMER\|ADMIN), body, readByAdmin, readByCustomer` |

Money is stored as `Decimal(10,2)`. Orders **denormalize** the shipping address, and `OrderItem`
snapshots the product's name/price/size/colour at purchase time — so historical orders stay accurate
even after products are edited, repriced or deleted.

---

## Implementation notes

### Payments are mocked
Card checkout renders a realistic form but **no card data is transmitted, stored or charged**.
The mock is marked clearly in `app/checkout/page.tsx`. Cash on Delivery is a real, complete flow.
To add Stripe: create a PaymentIntent server-side in `POST /api/orders` before the order is
created — the order/stock transaction is already isolated for exactly this.

### Saved addresses vs. order history
A signed-in customer's default address lives on `User` and prefills checkout. Orders still store
their **own** copy of the shipping address (and `OrderItem` its own price/name snapshot), so editing
your profile never rewrites where a past order actually shipped — the two are deliberately
independent, and there's a regression check for exactly this.

`PATCH /api/account/profile` accepts only name, phone and address fields. Email and role are
ignored by design: an email change is an identity change needing verification, and role must never
be self-assignable.

### Cart behaviour
- **Guests** — cart lives in Zustand and persists to `localStorage`.
- **Logged in** — cart is persisted in the database via `/api/cart`.
- **On login** — the guest cart is POSTed to `/api/cart/merge`; quantities are summed and clamped to
  available stock, then the server cart becomes the source of truth.

### Stock integrity
`POST /api/orders` validates availability and decrements stock inside one `prisma.$transaction`, so
two simultaneous checkouts cannot oversell. Rejected orders roll back with no partial decrement.
Insufficient stock returns `409 INSUFFICIENT_STOCK` and is surfaced in the checkout UI.

### Product images: URLs and uploads
Admins can either paste an image URL or **upload from the device** (click, or drag & drop) in the
product and category forms.

- **Uploaded files** go to `<cwd>/uploads` (gitignored) and are served by `app/uploads/[file]/route.ts`.
  They are *deliberately not* in `/public`: `next start` resolves the public file list at boot, so a
  file written there at runtime 404s until the server restarts. Filenames are always `<uuid>.<ext>`
  with the extension derived from the sniffed MIME type — never from the uploaded filename — and the
  serving route rejects any name that isn't that exact shape, so traversal can't resolve.
- **Pasted URLs** may point at any host. `next/image` *throws an unrecoverable render error* for a
  host missing from `next.config.js`, which would take down the whole page. So all database-driven
  images render through [`components/ui/SafeImage.tsx`](components/ui/SafeImage.tsx), which falls
  back to an unoptimized `<img>` for non-allowlisted hosts (and to a branded placeholder if the URL
  is dead or malformed).
- **`image-hosts.js`** is the single source of truth for hosts Next may *optimize*, and is consumed by
  both `next.config.js` and `SafeImage`. It is intentionally an allowlist rather than `hostname: '**'`:
  `/_next/image` is a public endpoint, and allowing every host would make this server an open image
  proxy. Add a host there to get optimization for it; everything else still displays, just unoptimized.

On Vercel (or any serverless host, where the filesystem isn't persistent) the upload route
automatically switches to **Vercel Blob** when `BLOB_READ_WRITE_TOKEN` is present — no code change
needed. The `{ url }` client contract is identical either way. See **[DEPLOY.md](DEPLOY.md)**.

### Rendering strategy
Pages and API routes that read live catalogue data are `force-dynamic`. Stock and prices are
editable in the admin panel and must never be frozen into a build-time snapshot — this also means
the production build does not require a reachable database.

### Shipping
Flat **$8**, free over **$150** (`lib/constants.ts`).
#   E - c o m m e r c e -  
 