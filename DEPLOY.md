# Deploying Atelier to Vercel (free)

This guide takes the store from your local machine to a live URL on Vercel, with a
free hosted PostgreSQL database and free file storage for admin image uploads.

**Nothing here changes local development** — you still run `npm run dev` against the
local `.localdb` cluster exactly as before.

---

## What changes between local and production

| Concern | Local (dev) | Vercel (production) |
|---|---|---|
| Database | Self-contained Postgres in `.localdb` (port 5433) | **Neon** (or Supabase) — free hosted Postgres |
| DB connection | One direct URL | **Pooled** URL for the app + **direct** URL for migrations |
| Image uploads | Written to `./uploads` on disk | **Vercel Blob** (disk isn't persistent on Vercel) |
| Migrations | `prisma migrate dev` (you run it) | `prisma migrate deploy` (runs automatically on each deploy) |

The code already handles all of this — you just provide the environment variables.

---

## Prerequisites

- A **GitHub** (or GitLab/Bitbucket) account — Vercel deploys from a Git repo
- A free **[Vercel](https://vercel.com)** account
- A free **[Neon](https://neon.tech)** account (Postgres). Supabase works too; see the note at the end.

---

## Step 1 — Push the project to GitHub

Your `.gitignore` already excludes `.env`, `node_modules`, `.next`, `.localdb` and
`uploads`, so no secrets or local data get committed.

```bash
git init
git add .
git commit -m "Atelier store"
# create an empty repo on GitHub, then:
git remote add origin https://github.com/<you>/<repo>.git
git branch -M main
git push -u origin main
```

---

## Step 2 — Create the database (Neon)

1. Go to **[neon.tech](https://neon.tech)** → create a project (pick a region near your users).
2. Open the project's **Connection Details**. You need **two** connection strings:
   - **Pooled** — the host contains `-pooler` (e.g. `ep-cool-name-pooler.us-east-2.aws.neon.tech`)
   - **Direct** — the same host **without** `-pooler`
3. Make sure each ends with `?sslmode=require`. You'll use:
   - Pooled → `DATABASE_URL`
   - Direct → `DIRECT_URL`

```
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxx-pooler.us-east-2.aws.neon.tech/DBNAME?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@ep-xxx.us-east-2.aws.neon.tech/DBNAME?sslmode=require"
```

> If you later see `prepared statement "s0" already exists` errors, append
> `&pgbouncer=true` to `DATABASE_URL` only. Neon's pooler uses PgBouncer, and that
> flag tells Prisma to skip prepared statements.

---

## Step 3 — Import the project into Vercel

1. In Vercel: **Add New… → Project** → import your GitHub repo.
2. Vercel auto-detects Next.js. **Leave the build settings as-is** — the project ships a
   `vercel-build` script that runs `prisma generate && prisma migrate deploy && next build`,
   so your schema is created/updated on the database automatically on every deploy.
3. Before the first deploy, add **Environment Variables** (Settings → Environment Variables),
   for all environments:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | the **pooled** Neon URL from Step 2 |
   | `DIRECT_URL` | the **direct** Neon URL from Step 2 |
   | `NEXTAUTH_SECRET` | a long random string — generate with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
   | `NEXTAUTH_URL` | your site URL — use `https://<project>.vercel.app` for now (update after Step 6) |

---

## Step 4 — Enable file uploads (Vercel Blob)

Admin image *uploads* need object storage (pasted image URLs work without this).

1. In your Vercel project: **Storage → Create Database → Blob**.
2. Connect it to the project. Vercel automatically adds the **`BLOB_READ_WRITE_TOKEN`**
   environment variable — you don't set it by hand.

The upload route detects that token and switches from local disk to Blob automatically.
If you skip this step, uploads will error in production but everything else works.

---

## Step 5 — Deploy

Click **Deploy** (or push a commit). On each deploy Vercel will:

1. Install dependencies (`postinstall` runs `prisma generate`)
2. Run `prisma migrate deploy` — applies your migrations to Neon
3. Build the Next.js app

When it finishes you'll get a live URL like `https://<project>.vercel.app`.

---

## Step 6 — Point NEXTAUTH_URL at the real domain

Auth (login/sessions) needs `NEXTAUTH_URL` to match the site's real origin.

1. If you added a custom domain, use it; otherwise use the `https://<project>.vercel.app` URL.
2. Update the `NEXTAUTH_URL` env var to that exact value (no trailing slash).
3. **Redeploy** (Deployments → ⋯ → Redeploy) so the change takes effect.

---

## Step 7 — Add data and a secure admin

Your production database starts empty. Two options:

**A. Seed the demo catalogue** (26 products, categories, sample data). From your machine,
temporarily point Prisma at production and run the seed (it's idempotent — safe to run):

```bash
# PowerShell — set prod URLs for this one command only
$env:DATABASE_URL="<pooled Neon URL>"; $env:DIRECT_URL="<direct Neon URL>"; npx prisma db seed
```

**B. Start empty** and create your own products through the admin panel.

> ⚠️ **Security — change the default admin password.** The seed creates
> `admin@atelier.com` / `Admin123!`, which is public knowledge. If you seeded, change it
> immediately (there's no password-change UI yet, so run this once with prod URLs set):
>
> ```bash
> node -e "const {PrismaClient}=require('@prisma/client');const b=require('bcryptjs');(async()=>{const p=new PrismaClient();await p.user.update({where:{email:'admin@atelier.com'},data:{hashedPassword:await b.hash(process.argv[1],10)}});await p.$disconnect();console.log('admin password updated');})()" 'YOUR-STRONG-PASSWORD'
> ```
>
> Or register a normal account on the live site, then flip its `role` to `ADMIN` in
> `npx prisma studio` (pointed at production) and delete the seeded admin.

---

## Environment variable reference

| Variable | Where it comes from | Required |
|---|---|---|
| `DATABASE_URL` | Neon **pooled** connection string | ✅ |
| `DIRECT_URL` | Neon **direct** connection string | ✅ |
| `NEXTAUTH_SECRET` | you generate it | ✅ |
| `NEXTAUTH_URL` | your live site URL | ✅ |
| `BLOB_READ_WRITE_TOKEN` | set automatically by Vercel Blob | Only for uploads |

---

## Troubleshooting

- **Build fails on `prisma migrate deploy`** — `DIRECT_URL` is wrong or missing. It must be the
  **direct** (non-`-pooler`) Neon host.
- **App loads but every DB call errors / "too many connections"** — `DATABASE_URL` must be the
  **pooled** (`-pooler`) host. Serverless needs the pooler.
- **`prepared statement "s0" already exists`** — append `&pgbouncer=true` to `DATABASE_URL`.
- **Login doesn't persist / redirect loops** — `NEXTAUTH_URL` doesn't match the real origin, or
  `NEXTAUTH_SECRET` isn't set. Fix and redeploy.
- **Uploads fail in production** — the Blob store isn't connected (Step 4). Pasted image URLs
  still work meanwhile.

---

## Using Supabase instead of Neon

Supabase also gives free Postgres. In its dashboard, **Project Settings → Database → Connection
string**: use the **Connection pooling** string (port `6543`, `?pgbouncer=true`) as `DATABASE_URL`,
and the **direct** string (port `5432`) as `DIRECT_URL`. Everything else is identical.

---

## Keeping local dev working

None of the above affects local development. Your local `.env` still points `DATABASE_URL` and
`DIRECT_URL` at the `.localdb` cluster on port 5433, `BLOB_READ_WRITE_TOKEN` stays unset (uploads
use disk), and `npm run dev` runs exactly as before. See the main [README](README.md).
