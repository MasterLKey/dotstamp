# qr_maker

Beautiful QR codes that work forever. Design-first QR code platform for small businesses.

## Stack

- **Next.js 16** (App Router, React 19)
- **Tailwind CSS + shadcn/ui** (base-ui)
- **Clerk** — auth + org management (maps to Free/Pro/Team tier seats)
- **Drizzle ORM + PostgreSQL** — main database
- **Stripe** — subscriptions, Customer Portal, webhooks
- **Cloudflare R2** — logo + asset storage (S3-compatible)
- **Resend** — transactional email
- **qr-code-styling** — QR rendering with custom shapes, gradients, logos
- **Zustand** — editor state management
- **Recharts** — analytics charts

## Local Development

### 1. Prerequisites

- Docker Desktop running
- Infisical CLI logged in (`infisical login`)
- Node 22+

### 2. External services to set up

| Service | What you need | Where |
|---|---|---|
| **Clerk** | Create an app at clerk.com, get publishable key + secret key | clerk.com/dashboard |
| **Stripe** | Create products (Pro Monthly/Yearly, Team Monthly/Yearly), get secret key + webhook secret | dashboard.stripe.com |
| **Cloudflare R2** | Create a bucket, get access key + secret + endpoint | dash.cloudflare.com |
| **Resend** | Get API key | resend.com |

### 3. Add secrets to Infisical

Create a new Infisical project and add these secrets to the `dev` environment:

```
POSTGRES_PASSWORD
CLERK_SECRET_KEY
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
R2_ACCESS_KEY_ID
R2_SECRET_ACCESS_KEY
R2_ENDPOINT       # e.g. https://<account>.r2.cloudflarestorage.com
R2_BUCKET         # e.g. qr-maker-assets
RESEND_API_KEY
```

Then update `start.ps1` with your Infisical project ID.

### 4. Update `.env` with non-sensitive config

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here

NEXT_PUBLIC_STRIPE_PRO_MONTHLY_PRICE_ID=price_xxx
NEXT_PUBLIC_STRIPE_PRO_YEARLY_PRICE_ID=price_xxx
NEXT_PUBLIC_STRIPE_TEAM_MONTHLY_PRICE_ID=price_xxx
NEXT_PUBLIC_STRIPE_TEAM_YEARLY_PRICE_ID=price_xxx
```

### 5. Database setup

First start the DB container:

```powershell
docker compose up -d db
```

Then run migrations:

```powershell
# Set DATABASE_URL temporarily for the migration command
$env:DATABASE_URL = "postgresql://qr_maker:<password>@localhost:5432/qr_maker"
npm run db:push
```

### 6. Start the app

```powershell
.\start.ps1
```

App runs at http://localhost:3000.

---

## Architecture

### The "Frozen Redirect" system

The core trust promise — dynamic codes keep working when you downgrade:

```
User scans code → /r/abc123
  ↓
Route handler reads qr_codes row:
  if is_frozen = true  → redirect to frozen_url (last known good URL)
  if is_frozen = false → redirect to destination_url + log scan
  ↓
Stripe webhook on subscription cancel/downgrade:
  SET is_frozen = true, frozen_url = destination_url
  for all dynamic codes owned by that user
```

### Tier limits

| | Free | Pro ($9/mo) | Team ($29/mo) |
|---|---|---|---|
| Static codes | Unlimited | Unlimited | Unlimited |
| Dynamic codes | 3 (frozen on cancel) | Unlimited | Unlimited |
| Analytics | — | ✓ | ✓ |
| Brand presets | 1 | Unlimited | Unlimited (shared) |
| Bulk generate | — | 50 | 500 |
| Team seats | 1 | 1 | 5 |

### Project structure

```
app/
  (auth)/          # Sign in / sign up (Clerk hosted UI)
  (marketing)/     # Public pages (home, pricing)
  (app)/           # Authenticated dashboard
  api/             # API routes (QR CRUD, analytics, Stripe, upload)
  r/[shortcode]/   # QR redirect handler with scan logging

components/
  editor/          # QR design editor (qr-code-styling + Zustand)
  analytics/       # Analytics dashboard (Recharts)
  billing/         # Billing management
  ui/              # shadcn/ui components + ButtonLink

lib/
  db/              # Drizzle schema + client
  stripe/          # Stripe client + plan limits
  qr/              # QR content encoding + types
  r2/              # Cloudflare R2 upload utilities

store/
  editor.ts        # Zustand editor state

proxy.ts           # Clerk auth + route protection (Next.js 16)
```

## Stripe webhook setup

For local development use the Stripe CLI:

```powershell
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

For production, add the webhook endpoint in the Stripe dashboard pointing to `https://yourdomain.com/api/webhooks/stripe`.

## Deployment

See the home-lab deployment skill for Proxmox/LXC deployment with Terraform.
The app builds as a standalone Next.js container — see `Dockerfile`.
