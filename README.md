# DRA VERA — storefront & stock manager

A small shop website for a pharmacist. Customers can browse products, see live
stock, place orders for available items, and book products that are sold out.
The owner signs in to a private dashboard to add products and manage requests.

Built with Next.js (App Router), TypeScript, Tailwind CSS and PostgreSQL.

## Features

- Product storefront with categories, search, prices and live availability
- Order in-stock products directly or book sold-out items
- Booking requests for sold-out products
- Customer accounts with email + password or Google sign-in
- Admin login with username + password (scrypt hashes, signed session cookie)
- Admin dashboard: stats, recent requests, low-stock list
- Product management: create, edit, hide/show, delete or archive
- Image upload stored in PostgreSQL, or an external image URL
- Orders & bookings inbox with complete/cancel actions and automatic stock updates
- WhatsApp and phone links for each customer

## Run locally

You need Node.js 22+ and a PostgreSQL database.

```bash
npm install
cp .env.example .env
```

Start a local database if you do not already have one:

```bash
docker run -d --name dra-vera-db \
  -e POSTGRES_DB=pharmacy \
  -e POSTGRES_USER=pharmacy \
  -e POSTGRES_PASSWORD=pharmacy \
  -p 5432:5432 \
  postgres:17-alpine
```

The default `DATABASE_URL` in `.env` matches that container. Then:

```bash
npm run dev
```

Open http://localhost:3000. The first request creates the tables and seeds
one admin user from `ADMIN_USERNAME` / `ADMIN_PASSWORD` when those variables
are set.

Admin area: http://localhost:3000/admin (sign in from the normal sign-in page with the admin email/username and password)

## Change the admin password

Either set `ADMIN_USERNAME` and `ADMIN_PASSWORD` before the database is first
created, or create/reset an admin at any time:

```bash
node --env-file=.env scripts/create-admin.mjs myuser "a-strong-password"
```

With Docker Compose, run it inside the app container:

```bash
docker compose exec -u nextjs app node scripts/create-admin.mjs myuser "a-strong-password"
```

## Deploy on Hostless (free)

Hostless deploys from a Git repository and can run the app from the included
`Dockerfile` with a managed PostgreSQL database.

1. Push this project to GitHub (or GitLab/Bitbucket).
2. In Hostless, create a PostgreSQL database and note its connection details.
3. Create an app from the repository. Choose **Docker** as the build system and
   keep the repository root as the working directory.
4. Link the database to the app. Hostless injects `DATABASE_URL` automatically.
5. Set these environment variables:
   - `SESSION_SECRET` — a long random string, e.g. `openssl rand -hex 32`
   - `COOKIE_SECURE="true"` — Hostless serves HTTPS
   - `ADMIN_USERNAME` and `ADMIN_PASSWORD` — used only when the database is empty
   - `POSTGRES_PASSWORD` — only needed if you use the bundled Compose database
6. Deploy. Hostless sets `PORT`; the container listens on it and binds to
   `0.0.0.0`.
7. After the first deploy, open the app terminal and set the real admin password:

   ```bash
   npm run create-admin -- admin "a-strong-password"
   ```

Hostless's free allowance is currently documented as about 0.5 vCPU, 1 GiB RAM
and 512 MiB of PostgreSQL storage, shared across the account. Uploaded images are
stored in PostgreSQL, so keep photos compressed and reasonably small. Free apps
get a `*.hostless.app` subdomain. Check the Hostless dashboard for custom-domain
availability, which may require a paid plan.

`hostless.yaml` pins the app to one replica with 0.5 vCPU / 256 MiB and enables
an HTTP health check on `/`. Builds are outside the free runtime allowance.

`NEXT_PUBLIC_STORE_NAME`, `NEXT_PUBLIC_PHONE`, `NEXT_PUBLIC_WHATSAPP`,
`NEXT_PUBLIC_ADDRESS` and `NEXT_PUBLIC_CURRENCY` are compiled into the app. The
defaults are in `src/lib/store.ts` and `src/lib/format.ts`; update them there, or
pass the Docker build args when building manually:

```bash
docker build \
  --build-arg NEXT_PUBLIC_PHONE="+20 ..." \
  --build-arg NEXT_PUBLIC_WHATSAPP="20..." \
  --build-arg NEXT_PUBLIC_ADDRESS="..." \
  -t dra-vera .
```

## Deploy with Docker Compose

`compose.yaml` runs the app, PostgreSQL and Caddy. Caddy obtains and renews HTTPS
certificates automatically when `SITE_ADDRESS` is a public domain. For a free
Oracle Cloud VM walkthrough, see `deploy/oracle/README.md`.

1. On the server, copy `.env.example` to `.env` and set the shop details,
   `POSTGRES_PASSWORD`, `SESSION_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and
   the domain in `SITE_ADDRESS` (for example `shop.example.com`).
2. Set `COOKIE_SECURE="true"` when the site is served over HTTPS.
3. Point the domain's DNS records at the server and open ports 80 and 443.
4. Start it:

```bash
docker compose up -d --build
```

PostgreSQL data lives in the `pgdata` Docker volume. Database backups are written
to `./backups` on the host. Caddy keeps certificates in Docker volumes.

Useful commands:

```bash
docker compose logs -f app
docker compose up -d --build        # after code or NEXT_PUBLIC_* changes
docker compose exec -u nextjs app node scripts/backup.mjs
```

Backups are written to `backups/` and the newest 14 are kept. Copy them off the
server regularly. `NEXT_PUBLIC_*` values are compiled into the image, so rebuild
after changing the shop name, phone, address or currency.

For a quick demo without a domain, leave `SITE_ADDRESS` unset (Caddy serves on
port 80) and set `COOKIE_SECURE="false"`. Do not use that setup for real orders.

## Logo

The shop logo (`DRA-VERA_logo.png`) is used in the header, admin panel and as
the browser favicon. Optimized copies live at:

- `public/brand/logo.png` — header and admin panel
- `src/app/icon.png` — favicon
- `src/app/apple-icon.png` — Apple touch icon

Replace those files (same names) to update the branding. To regenerate them
from a new square PNG:

```bash
convert new-logo.png -resize 512x500 -strip public/brand/logo.png
convert new-logo.png -resize 256x250 -strip src/app/icon.png
convert new-logo.png -resize 180x176 -strip src/app/apple-icon.png
```

## Configuration

Set these in `.env` (see `.env.example`):

| Variable                 | Purpose                                               |
| ------------------------ | ----------------------------------------------------- |
| `DATABASE_URL`           | PostgreSQL connection string (required)               |
| `NEXT_PUBLIC_STORE_NAME` | Shop name shown across the site                       |
| `NEXT_PUBLIC_PHONE`      | Phone number shown in header/footer                   |
| `NEXT_PUBLIC_WHATSAPP`   | WhatsApp number in international format, e.g. `2010…` |
| `NEXT_PUBLIC_ADDRESS`    | Shop address                                          |
| `NEXT_PUBLIC_CURRENCY`   | Currency code used for prices (default `EGP`)         |
| `ADMIN_USERNAME`         | Seed admin username (first run only)                  |
| `ADMIN_PASSWORD`         | Seed admin password (first run only)                  |
| `SESSION_SECRET`         | Secret used to sign admin sessions — change in production |
| `COOKIE_SECURE`          | `true` on HTTPS, `false` on plain HTTP (default: true in production) |
| `GOOGLE_CLIENT_ID`       | Google OAuth client ID (required for Google sign-in)   |
| `GOOGLE_CLIENT_SECRET`   | Google OAuth client secret (required for Google sign-in) |
| `APP_URL`                | Public site URL used as a fallback OAuth callback origin |
| `SITE_ADDRESS`           | Docker/Caddy domain for automatic HTTPS (optional)    |
| `POSTGRES_PASSWORD`      | Password for the bundled Compose PostgreSQL service   |

When `DATABASE_URL` contains `sslmode=require`, the app connects with TLS.
Hostless database URLs typically include that parameter.

## Enable Google sign-in

If the sign-in page says "Google sign-in is not configured yet", both
`GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are empty:

1. In Google Cloud Console, create or open an OAuth 2.0 Client ID (Web application).
2. Add `https://your-domain/api/auth/google/callback` to **Authorized redirect URIs**
   (use `http://localhost:3000/api/auth/google/callback` for local development).
3. Copy the client ID and secret into `.env` (or the deployment environment variables)
   and restart the app. `APP_URL` should match your public site URL.
4. Put the site on the same domain in the browser that Google redirects to; the
   callback origin is derived from the incoming request (forwarded host first),
   with `APP_URL` as a fallback.

Email/password sign-in keeps working when Google credentials are not set.

## How stock works

- `stock` is the number of physical units the owner has.
- Pending **orders** reserve units, so availability = `stock − pending order quantities`.
- **Bookings** do not touch stock; they are waiting requests for sold-out items.
- Marking a request **Completed** reduces `stock` by its quantity.
- Cancelling a request releases its reservation automatically.

## Production notes

- `npm run build && npm start` runs the app in production mode. With the
  standalone output, `node .next/standalone/server.js` is also supported.
- Uploaded images are stored in PostgreSQL, so no writable app filesystem is
  required.
- Back up PostgreSQL regularly with `npm run backup`; copy the JSON files
  off the server.
- Always set a strong `SESSION_SECRET` and change the default admin password.
- Serve the site over HTTPS and keep `COOKIE_SECURE=true`. If you must run it
  over plain HTTP for now, set `COOKIE_SECURE=false` so the login cookie is
  accepted.
