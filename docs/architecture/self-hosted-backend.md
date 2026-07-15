# Aamrit — Self-Hosted Backend Architecture

**Version**: 1.0
**Date**: 2026-06-06
**Status**: Approved — pending implementation
**Author**: Architecture planning session

---

## 0. Executive Summary

Replace the Shopify-backed storefront with a self-built backend running on a Hostinger VPS. The migration is a **big-bang rewrite on `feature/self-hosted-backend`** with a single cutover. The application surface (Next.js 16 pages and server actions) stays largely unchanged — only the `lib/` data layer is rewritten.

**Stack at a glance**

| Layer | Today (Shopify) | Tomorrow (Self-hosted) |
|---|---|---|
| Frontend | Next.js 16 + React 18 | Next.js 16 + React 18 (unchanged) |
| Catalog / Cart / Orders | Shopify Storefront + Admin APIs | Postgres 16 + Drizzle ORM |
| Customer auth | Shopify Customer Account API (OAuth PKCE) | NextAuth v5 — Credentials (bcrypt) + Email OTP |
| Admin auth | NextAuth + Google OAuth | Unchanged + `admin_users` gate |
| Checkout / Payment | Shopify hosted checkout | Custom checkout + Razorpay |
| Email | Shopify transactional | Resend + React Email |
| Images | Shopify CDN | Cloudflare R2 + `sharp` |
| Search | Shopify text search | Postgres `tsvector` |
| Hosting | Vercel | Hostinger VPS (KVM 4) |
| Process mgmt | Vercel | PM2 cluster |
| Cache / rate limits | n/a | Redis 7 |
| Background jobs | n/a | systemd timers |
| Reverse proxy / TLS | Vercel | Caddy 2 + Let's Encrypt |

**Effort**: ~28 dev-days (~6 weeks) for one developer.
**Risk surface**: payments (Razorpay correctness, webhook idempotency), email deliverability, single-VPS SPOF.

---

## 1. Why migrate

1. **Own customer data** — no more dual-system reconciliation between Shopify and any future CRM/marketing automation.
2. **Cost** — eliminate Shopify Basic ($29/mo) + transaction percentages (1–2% on every Indian transaction via Shopify Payments).
3. **Checkout control** — Shopify's checkout cannot be customized beyond branding tokens. Custom checkout enables conversion experiments, India-first payment UX (UPI intents, autopay), upsells.
4. **India-first payments** — Razorpay handles UPI/cards/netbanking/wallets natively, with PCI handled by Razorpay's vault.
5. **No vendor lock-in** — the catalog, orders, and customers live in our Postgres, portable to any host.

**What we give up** (and the mitigation):

| Lost Shopify feature | Mitigation |
|---|---|
| Shop Pay / Apple Pay / Google Pay express checkout | Razorpay UPI intent + saved cards (Razorpay Vault) cover most one-click cases for IN users |
| Shopify abandoned cart automation | Build via cron + Resend (Phase 2) |
| Shopify Fraud Analysis | Razorpay risk engine + manual review queue in admin |
| Shopify built-in reviews (if used) | Not currently used — defer |
| Shopify discount engine | Build a `discounts` table + cart total recompute (Phase 2) |
| Shopify gift cards | Defer (Phase 2) |
| Hosted compliance (GST invoices, PCI) | We generate GST invoices from our order data; PCI handled by Razorpay |

---

## 2. Current Shopify integration inventory (what we're replacing)

### 2.1 Code surface

8 lib files, ~5000 LOC total:

| File | LOC | Responsibility |
|---|---|---|
| [lib/shopify.ts](../../lib/shopify.ts) | ~942 | Storefront API — products, collections, cart queries |
| [lib/shopify-cart.ts](../../lib/shopify-cart.ts) | ~232 | Cart CRUD against Shopify cart + checkout URL |
| [lib/shopify-admin.ts](../../lib/shopify-admin.ts) | ~1250 | Admin API — orders, fulfillment, refunds |
| [lib/shopify-customer.ts](../../lib/shopify-customer.ts) | ~776 | Legacy Storefront customer access tokens |
| [lib/shopify-customer-account-auth.ts](../../lib/shopify-customer-account-auth.ts) | ~283 | Customer Account API OAuth PKCE |
| [lib/shopify-customer-account-data.ts](../../lib/shopify-customer-account-data.ts) | ~681 | Customer Account API GraphQL (profile, orders) |
| [lib/shopify-products-admin.ts](../../lib/shopify-products-admin.ts) | ~658 | Admin product CRUD + image staged uploads |
| [lib/shopify-customers-admin.ts](../../lib/shopify-customers-admin.ts) | ~200 | Admin customer CRUD |

### 2.2 Pages depending on Shopify

| Route | File | Calls |
|---|---|---|
| `/shop` | [app/shop/page.tsx](../../app/shop/page.tsx) | `getProducts()`, `getCategories()` |
| `/shop/[slug]` | [app/shop/[slug]/page.tsx](../../app/shop/[slug]/page.tsx) | `getProductBySlug()`, `getRelatedProducts()` |
| `/cart` | [app/cart/page.tsx](../../app/cart/page.tsx) | `getCartSafe()` |
| `/checkout` | [app/checkout/page.tsx](../../app/checkout/page.tsx) | `getCartSafe()`, `getCheckoutUrl()` |
| `/account` | [app/account/page.tsx](../../app/account/page.tsx) | `getCurrentCustomer()`, `getMyOrders()` |
| `/account/login` | [app/account/login/LoginForm.tsx](../../app/account/login/LoginForm.tsx) | `loginAction()` |
| `/account/register` | [app/account/register/page.tsx](../../app/account/register/page.tsx) | `registerAction()` |
| `/orders` | [app/orders/page.tsx](../../app/orders/page.tsx) | `getMyOrders()` |
| `/api/auth/shopify-account/*` | OAuth callback routes | Customer Account API |
| `/admin/products` | CRUD UI | `listProducts()`, `createProductAdmin()`, … |
| `/admin/orders` | List + detail | `getOrders()`, `getOrder()`, `fulfillOrder()` |
| `/admin/customers` | List + detail | `listCustomers()`, `getCustomerAdmin()` |
| `/admin/analytics` | Dashboard | `getOrderStats()` |
| `/sitemap.xml` | Dynamic sitemap | `getAllProductSlugs()` |

### 2.3 Server actions (preserved signatures)

- [app/account/actions.ts](../../app/account/actions.ts) — login, register, logout, profile, addresses, orders
- [app/cart/actions.ts](../../app/cart/actions.ts) — addToCart, updateQty, remove, clear, redirectToCheckout
- [app/admin/products/actions.ts](../../app/admin/products/actions.ts) — CRUD + image upload
- [app/admin/orders/actions.ts](../../app/admin/orders/actions.ts) — fulfill, update, cancel, note, tags
- [app/admin/customers/actions.ts](../../app/admin/customers/actions.ts) — CRUD

**Strategy**: keep the function names, parameter shapes, and return types identical so pages don't change. The implementation underneath swaps from `shopifyFetch()` to Drizzle queries.

### 2.4 TypeScript types to preserve as aliases

```ts
// During cutover, keep these names; alias them to new internal types.
export type ShopifyProduct = Product;
export type ShopifyCart = Cart;
export type ShopifyOrder = Order;
export type ShopifyCategory = Collection;
export type ShopifyCustomer = Customer;
export type ShopifyAddress = Address;
```

After cutover stabilizes (30–60 days), bulk-rename to drop the `Shopify` prefix.

---

## 3. Infrastructure — Hostinger KVM 4

### 3.1 VPS specs

**Tier**: Hostinger KVM 4 (4 vCPU / 16 GB RAM / 200 GB NVMe / 16 TB bandwidth, ~₹999/mo).

**Why KVM 4 and not KVM 2**:
- Co-locating four memory-hungry workloads (Next.js SSR + `sharp` image processing + Postgres + Redis).
- KVM 2's 8 GB leaves no headroom for `sharp` spikes during bulk image re-imports or for Postgres `shared_buffers` tuning (~4 GB target).
- KVM 4 split: Next.js ~6 GB, Postgres ~4 GB, Redis ~1 GB, OS+builds+backups ~5 GB.
- NVMe storage matters more than CPU here — Postgres WAL and image processing benefit.
- 12–18 months of growth runway before sharding storage to R2.

### 3.2 OS and base packages

- **OS**: Ubuntu 24.04 LTS (5 years of security updates).
- Base install:
  ```bash
  apt install -y postgresql-16 redis-server nodejs caddy fail2ban ufw \
                 build-essential git rclone
  npm i -g pnpm pm2
  ```
- **Firewall (ufw)**: 22 (limited by IP), 80, 443 only.
- **fail2ban**: SSH + Caddy jails.
- **Non-root deploy user**: `deploy` with `~/.ssh/authorized_keys`, sudoers for `pm2 reload` only.

### 3.3 Reverse proxy — Caddy 2

**Why Caddy over Nginx**:
- Automatic Let's Encrypt cert provisioning + renewal (no certbot cron).
- HTTP/3 out of the box.
- ~20-line Caddyfile vs Nginx snippet sprawl.
- Aamrit's RPS is nowhere near Nginx's marginal performance advantage.

**Caddyfile** (representative):
```caddy
aamrit.com, www.aamrit.com {
  encode zstd gzip
  reverse_proxy localhost:3000 {
    header_up X-Real-IP {remote_host}
  }
  header {
    Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
    X-Content-Type-Options "nosniff"
    Referrer-Policy "strict-origin-when-cross-origin"
  }
}

cdn.aamrit.com {
  reverse_proxy https://<r2-bucket>.r2.cloudflarestorage.com {
    header_up Host {upstream_hostport}
  }
}
```

### 3.4 Process management — PM2 cluster

**Why PM2 over Docker / systemd-only**:
- Cluster mode (`instances: 2`) for zero-downtime `pm2 reload`.
- Built-in log rotation.
- Simpler than Docker Compose for a single-host deploy.
- Docker adds value when we replicate to a second host — not yet.

**`pm2.config.cjs`** (representative):
```js
module.exports = {
  apps: [{
    name: 'aamrit',
    script: 'node_modules/.bin/next',
    args: 'start -p 3000',
    instances: 2,
    exec_mode: 'cluster',
    max_memory_restart: '1G',
    env_production: { NODE_ENV: 'production' },
  }],
};
```

Postgres and Redis run as system packages under systemd.

### 3.5 TLS

Caddy auto via Let's Encrypt. Zero config — Caddy obtains and renews certs on first request.

### 3.6 Backups

- **Hostinger weekly snapshots** (built-in).
- **Nightly `pg_dump | gzip | rclone copy → R2`** via systemd timer (see §10).
- **R2 object versioning** enabled on the images bucket (point-in-time recovery for accidental deletions).
- **RTO**: ~2 hours (VPS restore + pg_restore).
- **RPO**: ~24 hours.
- **Revisit** at ₹10L+/mo revenue or 1000+ orders/day.

---

## 4. Database — Postgres 16 + Drizzle ORM

### 4.1 Why Postgres (not MySQL)

- Native `jsonb` with GIN indexes — replaces Shopify metafields cleanly.
- Mature full-text search via `tsvector` (catalog size is small enough that we don't need Meilisearch yet).
- Partial indexes, generated columns, transactional DDL.
- Drizzle's Postgres dialect is its most mature.

### 4.2 Why Drizzle (not Prisma)

- SQL-first schema-as-code — no codegen runtime, no engine binary.
- ~10× lighter than Prisma's query engine.
- First-class migration tooling via `drizzle-kit`.
- Plays well with Next.js server actions and edge runtimes.

### 4.3 Conventions

| Concern | Decision |
|---|---|
| Money | Integer paise (`price_cents`) — matches existing `ShopifyProduct.priceCents` |
| IDs | **ULID** (`varchar(26)`) — sortable, URL-safe, no UUID v7 driver gymnastics |
| Timestamps | `created_at`, `updated_at` (timestamptz, default `now()`) |
| Soft deletes | `archived_at` nullable only on `products` and `collections` |
| Naming | snake_case columns, plural table names |
| Migrations | Drizzle Kit, in `lib/db/migrations/`, applied via `pnpm db:migrate` |

### 4.4 Schema overview — 17 tables

**Catalog**
- `products` — core product record, includes metafields jsonb and a generated `search_vector` tsvector
- `product_variants` — SKU, price_cents, inventory_qty, weight_grams, options jsonb
- `product_images` — FK to product, position, alt, sizes jsonb (R2 URLs for each width)
- `collections` — handle, title, description
- `product_collections` — M:N join

**Customers**
- `customers` — email (unique), password_hash (nullable for OTP-only users), name, phone, accepts_marketing
- `customer_addresses` — name, company, address1–2, city, province, country, zip, phone, is_default

**Cart**
- `carts` — customer_id (nullable for guests), currency, expires_at
- `cart_line_items` — variant_id, quantity, price_cents_snapshot

**Orders**
- `orders` — order_number (serial, human-readable), customer_id, email, status, financial_status, totals (subtotal/shipping/tax/total cents), addresses jsonb, razorpay_order_id, razorpay_payment_id, placed_at
- `order_line_items` — snapshot of variant data at order time (title, sku, price_cents, quantity, image_url) — never depends on the live `product_variants` row
- `order_fulfillments` — status, tracking_company, tracking_number, tracking_url, shipped_at
- `order_transactions` — kind (sale/refund/capture/void), status, amount_cents, gateway, gateway_ref

**Auth**
- `sessions` — NextAuth DB sessions (revocable)
- `accounts` — NextAuth OAuth account links (Google for admins)
- `verification_tokens` — NextAuth email verification
- `otp_codes` — email, code_hash (sha256), expires_at, consumed_at, attempts
- `password_reset_tokens` — customer_id, token_hash, expires_at, consumed_at
- `admin_users` — email (unique), name, role, created_at

### 4.5 Representative schema sketches

```ts
// lib/db/schema.ts
import { pgTable, varchar, text, integer, jsonb, timestamp, index, uniqueIndex, serial, char } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const products = pgTable('products', {
  id: varchar('id', { length: 26 }).primaryKey(),
  handle: varchar('handle', { length: 120 }).notNull().unique(),
  title: text('title').notNull(),
  descriptionHtml: text('description_html'),
  vendor: text('vendor'),
  productType: text('product_type'),
  tags: text('tags').array().notNull().default(sql`'{}'`),
  metafields: jsonb('metafields').$type<{
    variety?: string;
    benefits?: string[];
    nutrition?: Record<string, string>;
  }>(),
  taxRateBps: integer('tax_rate_bps').notNull().default(0), // 500 = 5% GST
  searchVector: sql`tsvector GENERATED ALWAYS AS (
    to_tsvector('english',
      coalesce(title, '') || ' ' || coalesce(description_html, '') || ' ' || coalesce(vendor, ''))
  ) STORED`,
  archivedAt: timestamp('archived_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, t => ({
  searchIdx: index('products_search_idx').using('gin', sql`search_vector`),
  handleIdx: uniqueIndex('products_handle_idx').on(t.handle),
}));

export const productVariants = pgTable('product_variants', {
  id: varchar('id', { length: 26 }).primaryKey(),
  productId: varchar('product_id', { length: 26 }).notNull().references(() => products.id, { onDelete: 'cascade' }),
  sku: varchar('sku', { length: 64 }),
  title: text('title').notNull(),
  priceCents: integer('price_cents').notNull(),
  compareAtCents: integer('compare_at_cents'),
  inventoryQty: integer('inventory_qty').notNull().default(0),
  weightGrams: integer('weight_grams'),
  options: jsonb('options').$type<Record<string, string>>(),
  position: integer('position').notNull().default(0),
});

export const orders = pgTable('orders', {
  id: varchar('id', { length: 26 }).primaryKey(),
  orderNumber: serial('order_number').notNull().unique(),
  customerId: varchar('customer_id', { length: 26 }).references(() => customers.id),
  email: text('email').notNull(),
  status: text('status').$type<'pending' | 'paid' | 'fulfilled' | 'cancelled' | 'refunded'>().notNull(),
  financialStatus: text('financial_status').notNull(),
  subtotalCents: integer('subtotal_cents').notNull(),
  shippingCents: integer('shipping_cents').notNull().default(0),
  taxCents: integer('tax_cents').notNull().default(0),
  totalCents: integer('total_cents').notNull(),
  currency: char('currency', { length: 3 }).notNull().default('INR'),
  shippingAddress: jsonb('shipping_address').notNull(),
  billingAddress: jsonb('billing_address'),
  razorpayOrderId: varchar('razorpay_order_id', { length: 40 }).unique(),
  razorpayPaymentId: varchar('razorpay_payment_id', { length: 40 }),
  legacyShopifyId: varchar('legacy_shopify_id', { length: 64 }),
  note: text('note'),
  tags: text('tags').array().notNull().default(sql`'{}'`),
  placedAt: timestamp('placed_at', { withTimezone: true }).defaultNow().notNull(),
});

export const otpCodes = pgTable('otp_codes', {
  id: varchar('id', { length: 26 }).primaryKey(),
  email: text('email').notNull(),
  codeHash: varchar('code_hash', { length: 64 }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  consumedAt: timestamp('consumed_at', { withTimezone: true }),
  attempts: integer('attempts').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, t => ({
  emailIdx: index('otp_email_idx').on(t.email),
  expiresIdx: index('otp_expires_idx').on(t.expiresAt),
}));
```

### 4.6 Indexes

Critical indexes (in addition to PKs and FKs):
- `products.handle` UNIQUE
- `products.search_vector` GIN
- `products.archived_at` partial (`WHERE archived_at IS NULL`) for "active products" queries
- `product_variants.product_id`
- `customers.email` UNIQUE
- `carts.expires_at` (for cron sweeps)
- `orders.customer_id`
- `orders.razorpay_order_id` UNIQUE
- `orders.placed_at` DESC (admin order list)
- `otp_codes.email`, `otp_codes.expires_at`

### 4.7 Migrations

```
lib/db/migrations/
  0000_initial.sql
  0001_add_tax_rate.sql
  …
drizzle.config.ts
```

Applied on deploy: `pnpm db:migrate` runs `drizzle-kit migrate` against `DATABASE_URL`.

---

## 5. Application layer — module mapping

| Replaced | New module(s) | Notes |
|---|---|---|
| [lib/shopify.ts](../../lib/shopify.ts) | `lib/catalog.ts`, `lib/collections.ts` | Port `normalizePerPieceWeightGrams()` unchanged |
| [lib/shopify-cart.ts](../../lib/shopify-cart.ts) | `lib/cart.ts` | Keep `shopify_cart_id` cookie name for cutover compatibility; rename after stable |
| [lib/shopify-admin.ts](../../lib/shopify-admin.ts) | `lib/orders.ts`, `lib/fulfillments.ts`, `lib/admin/orders.ts` | Split read vs admin write |
| [lib/shopify-customer.ts](../../lib/shopify-customer.ts) + [lib/shopify-customer-account-*](../../lib/shopify-customer-account-auth.ts) | `lib/customer.ts` + `lib/auth/{credentials,otp,adapter}.ts` | NextAuth Drizzle adapter |
| [lib/shopify-products-admin.ts](../../lib/shopify-products-admin.ts) | `lib/admin/products.ts` | + `lib/images.ts` for upload pipeline |
| [lib/shopify-customers-admin.ts](../../lib/shopify-customers-admin.ts) | `lib/admin/customers.ts` | |

**Type-alias strategy**: in `lib/types.ts`, `export type ShopifyProduct = Product` for each preserved name. Pages and server actions don't need editing during cutover.

### 5.1 New lib directory

```
lib/
  db/
    schema.ts             # Drizzle table definitions
    client.ts             # pool + drizzle instance
    migrations/           # generated SQL
  auth/
    credentials.ts        # NextAuth password provider
    otp.ts                # NextAuth OTP provider
    adapter.ts            # @auth/drizzle-adapter wiring
  admin/
    products.ts
    orders.ts
    customers.ts
  payments/
    razorpay.ts           # client + helpers (createOrder, verifySignature)
  catalog.ts              # public product/collection queries
  collections.ts
  cart.ts                 # DB-backed cart, same cookie name
  customer.ts             # profile, addresses
  orders.ts               # customer-facing order queries
  fulfillments.ts
  images.ts               # sharp + R2 pipeline
  email.ts                # Resend wrapper, sendEmail({ template, to, props })
  cache.ts                # Redis wrapper, cached(key, ttl, fn)
  money.ts                # paise <-> rupees formatting
  types.ts                # shared types + Shopify* aliases
  env.ts                  # extended env loader (existing file)
  auth.ts                 # NextAuth config (existing, extended)
```

---

## 6. Payments — Razorpay

### 6.1 Why Razorpay

- India-first: UPI, cards, netbanking, wallets, EMI, BNPL.
- PCI handled by Razorpay Vault.
- 2% + ₹3 per transaction (cards), 0.4% UPI (capped) — competitive vs Shopify Payments.
- Mature webhook system with signed events.

### 6.2 Server-side flow (`lib/payments/razorpay.ts`)

1. User clicks "Place order" on `/checkout`.
2. Server action:
   - Validates cart, computes totals, runs inventory check.
   - Creates a `orders` row with `status='pending'`.
   - Calls `razorpay.orders.create({ amount: totalCents, currency: 'INR', receipt: orderId, notes: { orderId } })`.
   - Persists `razorpay_order_id` on the order.
   - Returns `{ razorpayOrderId, amount, keyId, prefill: { email, contact, name } }` to client.

### 6.3 Client-side flow (`/checkout` page)

```ts
const rzp = new Razorpay({
  key: keyId,
  order_id: razorpayOrderId,
  amount,
  currency: 'INR',
  prefill,
  handler: async (response) => {
    const res = await fetch('/api/payments/verify', {
      method: 'POST',
      body: JSON.stringify(response),
    });
    if (res.ok) router.push('/account/orders/' + orderId);
    else router.push('/checkout/failed?id=' + orderId);
  },
});
rzp.open();
```

### 6.4 Verification (`/api/payments/verify`)

```
POST /api/payments/verify
Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
```

Steps:
1. `expectedSig = hmac_sha256(orderId + '|' + paymentId, KEY_SECRET)`
2. Constant-time compare with provided signature.
3. In a single Postgres transaction:
   - `SELECT … FOR UPDATE` on the order row.
   - If `status !== 'pending'`, return success (idempotent).
   - Update `status='paid'`, `financial_status='paid'`, `razorpay_payment_id=…`.
   - `UPDATE product_variants SET inventory_qty = inventory_qty - $qty` for each line item.
   - Insert into `order_transactions` (`kind='sale'`, `status='success'`, `gateway='razorpay'`).
4. Enqueue order-confirmation email (Resend).
5. Return `{ success: true, orderId }`.

### 6.5 Webhook (`/api/webhooks/razorpay`) — authoritative

Webhook is the source of truth — client-side verification is best-effort UX.

1. Verify `X-Razorpay-Signature` header (`hmac_sha256(rawBody, WEBHOOK_SECRET)`).
2. Idempotency: `SETNX razorpay:event:{event.id} = 1 EX 604800` (7 days). If already set, return 200 immediately.
3. Dispatch by `event.event`:
   - `payment.captured` → same logic as `/api/payments/verify` (handles cases where client never calls verify).
   - `payment.failed` → mark order `status='cancelled'`, `financial_status='failed'`, release inventory.
   - `refund.processed` → insert `order_transactions` (`kind='refund'`), update `order.financial_status='refunded'`.
   - `payment.dispute.created` → email admin, tag order `disputed`.
4. Always return 200 unless signature fails (then 400). Razorpay will retry on non-2xx.

### 6.6 Failure & pending sweep

- If client closes Razorpay widget without paying, order sits in `pending`.
- Cron job `release-pending-orders.ts` runs every 5 min: for each order `status='pending'` AND `placed_at < now() - interval '30 minutes'` AND no captured payment, mark `cancelled` and release reserved inventory (if we reserved any — see §6.7).
- Webhook always wins over cron; if a webhook later marks it `paid`, no inventory was double-deducted.

### 6.7 Inventory reservation (optional, Phase 2)

Two models:
- **Eager decrement on `paid`** (Phase 1, default) — simpler, can briefly oversell during checkout races.
- **Soft reserve on cart add** (Phase 2) — `inventory:reserve:{variantId}:{cartId}` Redis key with TTL. Eliminates oversell at the cost of complexity.

For Aamrit (small SKU set, low concurrency), Phase 1 is sufficient.

### 6.8 Required env

```
RAZORPAY_KEY_ID=rzp_live_…
RAZORPAY_KEY_SECRET=…
RAZORPAY_WEBHOOK_SECRET=…
```

---

## 7. Authentication

### 7.1 NextAuth v5 configuration

Three providers:

```ts
// lib/auth.ts
import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import Credentials from 'next-auth/providers/credentials';
import { DrizzleAdapter } from '@auth/drizzle-adapter';
import { db } from '@/lib/db/client';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db),
  session: { strategy: 'database' },
  providers: [
    Google({ clientId, clientSecret }),

    Credentials({
      id: 'password',
      credentials: { email: {}, password: {} },
      authorize: async (input) => verifyPasswordLogin(input),
    }),

    Credentials({
      id: 'otp',
      credentials: { email: {}, code: {} },
      authorize: async (input) => verifyOtpLogin(input),
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      const isAdmin = await db.query.adminUsers.findFirst({ where: eq(adminUsers.email, user.email) });
      session.user.isAdmin = !!isAdmin;
      return session;
    },
  },
});
```

### 7.2 Why DB sessions (not JWT)

- Revocable — "log out everywhere" works.
- Observable — admin can see active sessions.
- Survives deploys without surprising users.
- Trade-off: one DB read per request (mitigated by Redis cache, §10).

### 7.3 Password auth

- bcrypt cost 12.
- Stored in `customers.password_hash` (nullable — OTP-only users don't have one).
- Password requirements: min 8 chars, no max, no composition rules (per OWASP 2023 guidance).
- Password reset flow:
  - User requests reset → POST `/api/auth/reset/request` with email.
  - Server creates `password_reset_tokens` row (ULID token, 1h TTL, single use), emails link.
  - User clicks link → form to set new password → POST `/api/auth/reset/complete`.
  - Token is consumed (`consumed_at = now()`) on success.

### 7.4 OTP auth (passwordless)

- 6-digit numeric code.
- SHA-256 hashed at rest in `otp_codes.code_hash`.
- 10-minute TTL.
- Max 5 attempts per code, then row is locked (`consumed_at = now()` to prevent reuse).
- Rate limits (Redis):
  - Send: `otp:send:{email}` — 1/minute, 5/hour.
  - Verify: `otp:verify:{email}` — 10/15min, then 1-hour lockout.
- Flow:
  - `/api/auth/otp/send` → generate code, store hash, email user.
  - `/api/auth/otp/verify` → NextAuth `signIn('otp', { email, code })`.
- If the email doesn't match an existing `customers` row, create one with no password — first-time login via OTP creates the account.

### 7.5 Admin gate

Middleware (`middleware.ts`) on `/admin/*`:
1. Get session.
2. If no session → redirect to `/auth/signin`.
3. If session present but `email NOT IN admin_users` → 403.
4. Google OAuth alone is not sufficient — the email must be in `admin_users`.

### 7.6 Session cookies

NextAuth handles:
- `__Secure-authjs.session-token` (httpOnly, secure, SameSite=Lax).
- `__Host-authjs.csrf-token`.

Migration cookies (from Shopify) — clear during cutover:
- `shopify_customer_token`, `shopify_customer_token_expiry`
- `shopify_ca_access`, `shopify_ca_refresh`, `shopify_ca_expires_at`, `shopify_ca_id_token`

The `shopify_cart_id` cookie name is retained (now points to a Postgres cart ULID, not a Shopify ID).

---

## 8. Images — Cloudflare R2 + sharp

### 8.1 Why R2 over local disk

- Durability — local disk dies with the VPS.
- CDN — R2 + Cloudflare's edge network beats serving images from a single VPS.
- Cost — $0.015/GB/month storage, **zero egress** (huge for images).
- S3-compatible API — works with `@aws-sdk/client-s3`.

### 8.2 Upload pipeline (`lib/images.ts`)

1. Admin uploads via `/api/admin/upload` (multipart, max 10 MB, server action with auth).
2. `sharp` generates 6 variants:
   - WebP at 320, 640, 960, 1280, 1920 widths.
   - AVIF at 1280 (for browsers that prefer it).
3. Upload all variants + original to R2 with content-addressed keys:
   ```
   products/{productId}/{imageId}/{width}.webp
   products/{productId}/{imageId}/{width}.avif
   products/{productId}/{imageId}/original.{ext}
   ```
4. Persist `product_images` row:
   ```ts
   {
     id, productId, position, alt,
     sizes: {
       webp: { '320': url, '640': url, … },
       avif: { '1280': url },
       original: url,
     }
   }
   ```

### 8.3 Serving — custom `next/image` loader

`next.config.mjs`:
```js
export default {
  images: {
    loader: 'custom',
    loaderFile: './lib/images-loader.ts',
  },
};
```

`lib/images-loader.ts`:
```ts
export default function loader({ src, width }: { src: string; width: number }) {
  // src is the product_images.sizes.webp base URL pattern
  // Pick the smallest variant >= width
  return pickVariant(src, width);
}
```

Custom CDN domain: `cdn.aamrit.com` → R2 bucket (Cloudflare custom domain, free tier).

### 8.4 Image migration

When importing from Shopify (§12), download each Shopify CDN URL and re-process through this pipeline. Don't proxy to Shopify URLs — that creates an external dependency we're trying to eliminate.

---

## 9. Email — Resend + React Email

### 9.1 Why Resend over AWS SES

- React Email templates (we already use React).
- 3000 emails/month free, $20/mo for 50k.
- Simpler DX, modern dashboard, native webhook support.
- SES wins on scale (>1M/mo) — we're not there.

### 9.2 Templates (`/emails/`)

| File | Trigger |
|---|---|
| `OrderConfirmation.tsx` | After `payment.captured` |
| `ShippingNotification.tsx` | After fulfillment with tracking |
| `OtpCode.tsx` | OTP login send |
| `PasswordReset.tsx` | Password reset request |
| `Welcome.tsx` | First-time registration |
| `LowStockAlert.tsx` | Daily cron, sent to admin |

### 9.3 API (`lib/email.ts`)

```ts
export async function sendEmail<T extends TemplateName>(args: {
  template: T;
  to: string | string[];
  props: TemplateProps[T];
  replyTo?: string;
}): Promise<{ id: string }> {
  // Renders React Email component → HTML + plaintext, POSTs to Resend.
}
```

### 9.4 Domain authentication

Required before sending **any** production email:
- **SPF**: `v=spf1 include:_spf.resend.com ~all`
- **DKIM**: Resend-provided CNAMEs (`resend._domainkey.aamrit.com`).
- **DMARC**: `v=DMARC1; p=quarantine; rua=mailto:dmarc@aamrit.com; pct=100`

Two sender addresses:
- `orders@aamrit.com` — transactional (high reputation).
- `hello@aamrit.com` — marketing/welcome (separated to protect transactional reputation if marketing complaints rise).

---

## 10. Background jobs — systemd timers

### 10.1 Why systemd over node-cron

- Survives app restarts.
- Native `journalctl` log inspection.
- No in-process timer leaks.
- Independent of PM2 lifecycle.

### 10.2 Job catalog

| Job | Frequency | Script |
|---|---|---|
| Expire abandoned carts | Daily 03:00 IST | `scripts/jobs/expire-carts.ts` |
| Cleanup expired OTPs | Hourly | `scripts/jobs/cleanup-otp.ts` |
| Cleanup expired reset tokens | Hourly | `scripts/jobs/cleanup-reset-tokens.ts` |
| Postgres backup → R2 | Daily 02:00 IST | `scripts/jobs/pg-backup.ts` |
| Low-stock alert | Daily 09:00 IST | `scripts/jobs/low-stock-alert.ts` |
| Release pending orders | Every 5 min | `scripts/jobs/release-pending-orders.ts` |

### 10.3 systemd unit example

`/etc/systemd/system/aamrit-expire-carts.service`:
```ini
[Unit]
Description=Aamrit — expire abandoned carts
After=network.target postgresql.service

[Service]
Type=oneshot
User=deploy
WorkingDirectory=/var/aamrit
EnvironmentFile=/var/aamrit/.env.production
ExecStart=/usr/bin/pnpm tsx scripts/jobs/expire-carts.ts
```

`/etc/systemd/system/aamrit-expire-carts.timer`:
```ini
[Unit]
Description=Daily — expire abandoned carts

[Timer]
OnCalendar=*-*-* 03:00:00
Persistent=true

[Install]
WantedBy=timers.target
```

Templates in `infra/systemd/`.

---

## 11. Caching — Redis 7

### 11.1 Single-instance config

- `maxmemory 512mb`
- `maxmemory-policy allkeys-lru`
- `appendonly yes` (AOF for crash recovery, fsync everysec)
- Bind to localhost only (no remote access).

### 11.2 Keyspaces

| Key pattern | TTL | Purpose |
|---|---|---|
| `session:{token}` | 60s | NextAuth session cache (falls back to DB) |
| `product:list:{collection}:{page}` | 60s | Match existing Shopify 60s revalidate window |
| `product:{handle}` | 300s | Product detail; invalidated on admin write |
| `categories:all` | 3600s | Categories rarely change |
| `razorpay:event:{id}` | 604800s (7d) | Webhook idempotency |
| `otp:send:{email}` | 3600s | Send rate limit |
| `otp:verify:{email}` | 900s | Verify rate limit / lockout |
| `inventory:reserve:{variantId}:{cartId}` | 900s | Phase 2 soft reserve |

### 11.3 Wrapper (`lib/cache.ts`)

```ts
export async function cached<T>(
  key: string,
  ttlSeconds: number,
  fetchFn: () => Promise<T>
): Promise<T> {
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit) as T;
  const fresh = await fetchFn();
  await redis.set(key, JSON.stringify(fresh), 'EX', ttlSeconds);
  return fresh;
}

export async function invalidate(prefix: string): Promise<void> {
  // SCAN + DEL by prefix; called from admin write paths
}
```

---

## 12. Data migration from Shopify

### 12.1 Strategy

- **One-shot script**, idempotent and resumable (uses `legacy_shopify_id` columns + upsert by handle).
- Dry-run against staging DB first; validate counts; cutover script is the same code.

### 12.2 Script: `scripts/migrate-from-shopify.ts`

**Phase 1 — Catalog**:
1. Paginate Admin GraphQL `products(first: 250, after: $cursor)`.
2. For each product:
   - Download all images from Shopify CDN.
   - Pipe each through `lib/images.ts` upload pipeline → R2.
   - Upsert `products` (by handle), `product_variants`, `product_images`, metafields jsonb.

**Phase 2 — Collections**:
1. Pull all collections, upsert by handle.
2. Pull each collection's product list, populate `product_collections` join.

**Phase 3 — Customers**:
1. Admin REST `/customers.json?limit=250&page_info=…`.
2. Insert into `customers` with:
   - `password_hash = NULL` (users re-set on first login or use OTP).
   - `legacy_shopify_id` for traceability.
3. Nested addresses → `customer_addresses`.

**Phase 4 — Historical orders (read-only)**:
1. Pull all orders via Admin API.
2. Insert into `orders` + `order_line_items` with `legacy_shopify_id`.
3. Order status frozen at migration time — these are reference records, not actionable.
4. Do **not** attempt to migrate payment/refund state beyond `status` field.

### 12.3 Validation

After migration:
```sql
SELECT count(*) FROM products WHERE archived_at IS NULL;
SELECT count(*) FROM customers;
SELECT count(*) FROM orders;
```

Compare against Shopify admin counts. Discrepancies >1% block cutover.

### 12.4 Communicating with existing customers

Before cutover, email all customers:
- "We're upgrading our storefront. On <date>, you'll need to reset your password or use email login (OTP) on your first visit."

This is non-negotiable — we can't migrate password hashes (Shopify uses its own scheme).

---

## 13. Deployment & cutover

### 13.1 Branch & CI

- Branch: `feature/self-hosted-backend`.
- GitHub Actions on PR:
  - `pnpm typecheck`
  - `pnpm lint`
  - `pnpm build`
  - `pnpm test` (added later)

### 13.2 Deploy script (`infra/deploy.sh`)

```bash
#!/usr/bin/env bash
set -euo pipefail
ssh deploy@vps <<'REMOTE'
  set -euo pipefail
  cd /var/aamrit
  git fetch origin && git reset --hard origin/main
  pnpm install --frozen-lockfile
  pnpm build
  pnpm db:migrate
  pm2 reload aamrit --update-env
REMOTE
```

Triggered via GitHub Actions on push to `main` post-cutover.

### 13.3 Env management

`.env.production` on VPS at `/var/aamrit/.env.production`:
- Mode 600, owned by `deploy`.
- Loaded by PM2 (`env_production`).
- Move to Doppler/Vault in 6 months.

### 13.4 Cutover plan

| Step | Action |
|---|---|
| T-14 days | Provision VPS, install stack, deploy to `staging.aamrit.com` |
| T-10 days | Run migration script into staging DB |
| T-7 days | End-to-end smoke test on staging (Razorpay **test** mode) |
| T-3 days | Email all customers about the change |
| T-2 days | Switch Razorpay to live keys; final staging smoke with **live** mode (₹1 test order) |
| T-1 day | Lower Shopify DNS TTL to 60s |
| T-0 (low-traffic window) | Re-run migration on prod DB; point `aamrit.com` A record to VPS; Caddy provisions cert in <60s |
| T+0 to T+24h | Active monitoring — order placement, webhook delivery, email deliverability |
| T+1 to T+30 days | Keep Shopify Basic plan active read-only as historical fallback |
| T+30 days | Cancel Shopify subscription |

### 13.5 Rollback

Pre-cutover: trivial — leave Shopify pointed at the domain.

Post-cutover:
- DNS rollback to Shopify (~5 min propagation with 60s TTL).
- Orders placed on self-hosted between cutover and rollback need manual reconciliation. This is the riskiest window — keep cutover-to-rollback decision window <2 hours.

### 13.6 Required env (full list)

```
# App
NEXT_PUBLIC_APP_URL=https://aamrit.com

# Database
DATABASE_URL=postgres://aamrit:****@localhost:5432/aamrit
REDIS_URL=redis://localhost:6379

# NextAuth
AUTH_SECRET=<openssl rand -base64 32>
GOOGLE_CLIENT_ID=…
GOOGLE_CLIENT_SECRET=…

# Razorpay
RAZORPAY_KEY_ID=rzp_live_…
RAZORPAY_KEY_SECRET=…
RAZORPAY_WEBHOOK_SECRET=…

# Cloudflare R2
R2_ACCOUNT_ID=…
R2_ACCESS_KEY_ID=…
R2_SECRET_ACCESS_KEY=…
R2_BUCKET=aamrit-images
R2_PUBLIC_URL=https://cdn.aamrit.com

# Resend
RESEND_API_KEY=re_…
EMAIL_FROM_TRANSACTIONAL=orders@aamrit.com
EMAIL_FROM_MARKETING=hello@aamrit.com
EMAIL_REPLY_TO=hello@aamrit.com

# Admin
ADMIN_EMAILS=…@aamrit.com,…@aamrit.com

# Removed (no longer used)
# SHOPIFY_STORE_DOMAIN, SHOPIFY_STOREFRONT_ACCESS_TOKEN, SHOPIFY_*
```

---

## 14. New files & directories

```
aamrit/
├── lib/
│   ├── db/
│   │   ├── schema.ts
│   │   ├── client.ts
│   │   └── migrations/
│   ├── auth/
│   │   ├── credentials.ts
│   │   ├── otp.ts
│   │   └── adapter.ts
│   ├── admin/
│   │   ├── products.ts
│   │   ├── orders.ts
│   │   └── customers.ts
│   ├── payments/
│   │   └── razorpay.ts
│   ├── catalog.ts
│   ├── collections.ts
│   ├── cart.ts
│   ├── customer.ts
│   ├── orders.ts
│   ├── fulfillments.ts
│   ├── images.ts
│   ├── images-loader.ts
│   ├── email.ts
│   ├── cache.ts
│   ├── money.ts
│   └── types.ts
├── app/api/
│   ├── webhooks/razorpay/route.ts
│   ├── payments/verify/route.ts
│   ├── admin/upload/route.ts
│   └── auth/
│       ├── otp/send/route.ts
│       ├── otp/verify/route.ts
│       └── reset/{request,complete}/route.ts
├── emails/
│   ├── OrderConfirmation.tsx
│   ├── ShippingNotification.tsx
│   ├── OtpCode.tsx
│   ├── PasswordReset.tsx
│   ├── Welcome.tsx
│   └── LowStockAlert.tsx
├── scripts/
│   ├── migrate-from-shopify.ts
│   └── jobs/
│       ├── expire-carts.ts
│       ├── cleanup-otp.ts
│       ├── cleanup-reset-tokens.ts
│       ├── pg-backup.ts
│       ├── low-stock-alert.ts
│       └── release-pending-orders.ts
├── infra/
│   ├── Caddyfile
│   ├── pm2.config.cjs
│   ├── deploy.sh
│   └── systemd/
│       ├── aamrit-expire-carts.{service,timer}
│       ├── aamrit-cleanup-otp.{service,timer}
│       ├── aamrit-pg-backup.{service,timer}
│       └── …
└── drizzle.config.ts
```

### 14.1 Files to delete after cutover stabilizes (30 days)

- `lib/shopify*.ts` (all 8 files)
- `app/api/auth/shopify-account/` (start + callback routes)
- Shopify-only fields in `lib/env.ts`
- Type aliases in `lib/types.ts` (rename to drop `Shopify` prefix)

---

## 15. Dependencies

### 15.1 To install

```json
{
  "dependencies": {
    "@auth/drizzle-adapter": "^1.7.0",
    "@aws-sdk/client-s3": "^3.700.0",
    "@react-email/components": "^0.0.32",
    "bcrypt": "^5.1.1",
    "drizzle-orm": "^0.36.0",
    "ioredis": "^5.4.1",
    "postgres": "^3.4.5",
    "razorpay": "^2.9.5",
    "react-email": "^3.0.4",
    "resend": "^4.0.1",
    "sharp": "^0.33.5",
    "ulid": "^2.3.0"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.2",
    "drizzle-kit": "^0.28.0",
    "tsx": "^4.19.2"
  }
}
```

### 15.2 To remove (post-cutover)

None of the current deps are Shopify-specific — Shopify is reached via raw `fetch` calls. Nothing to uninstall.

---

## 16. Risks & mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| Razorpay webhook missed during cutover window | High | Webhook idempotency + `/api/payments/verify` as fallback + manual reconciliation tool |
| Email deliverability (new sender domain) | High | SPF/DKIM/DMARC day-1, warm-up over 1 week, monitor bounces |
| Single-VPS SPOF | Medium | Hostinger snapshots + nightly pg_dump to R2 + R2 versioning. RTO 2h, RPO 24h |
| GST calculation correctness | High | `products.tax_rate_bps` per-product, consult CA before go-live, generate audited invoices |
| Inventory race conditions | Medium | `SELECT … FOR UPDATE` in payment-verify transaction; Phase 2 soft-reserve if oversells observed |
| Customer password migration (we can't carry Shopify hashes) | High | Email all customers in advance; first-login OTP creates a session and prompts password set |
| Razorpay disputes/chargebacks | Low | `payment.dispute.created` webhook → admin alert; manual resolution Phase 2 |
| Loss of Shopify fraud analysis | Medium | Razorpay risk score + manual review queue for orders >₹5000 |
| Build/deploy regression breaks prod | High | Staging environment + PM2 reload (zero-downtime) + git tag every prod deploy for fast rollback |
| Postgres performance under load | Low | Index audit pre-launch, `pg_stat_statements` enabled, alert if p95 query >100ms |

---

## 17. Effort estimate

| Phase | Days | Cumulative |
|---|---|---|
| VPS provision + stack install (Caddy/PM2/Postgres/Redis) | 1 | 1 |
| Drizzle schema + migrations + seed data | 2 | 3 |
| Catalog/collections + admin product CRUD | 3 | 6 |
| Cart (DB-backed, cookie compat) | 2 | 8 |
| NextAuth + Credentials + OTP + adapter | 3 | 11 |
| Checkout + Razorpay integration + webhook | 3 | 14 |
| Orders + admin order/fulfillment UI | 3 | 17 |
| Image pipeline (sharp + R2 + custom loader) | 2 | 19 |
| Email templates + Resend wiring | 1.5 | 20.5 |
| Background jobs + systemd timers | 1 | 21.5 |
| Migration script + dry runs | 2 | 23.5 |
| Staging deploy + E2E smoke + bug fixes | 3 | 26.5 |
| Cutover + monitoring + buffer | 1.5 | 28 |
| **Total** | **~28 dev-days (~6 calendar weeks)** | |

Assumptions: one developer, full-time, no parallel feature work, no major scope discoveries during build.

---

## 18. Pre-cutover verification checklist

Catalog
- [ ] Every Shopify product appears at the same `/shop/[slug]` URL.
- [ ] Images load from R2 CDN (no Shopify CDN URLs in HTML).
- [ ] Product search returns same top-N results for common queries.
- [ ] Collection pages list correct products.

Cart
- [ ] Add to cart → cookie set, line item persists.
- [ ] Update quantity → totals recompute.
- [ ] Remove line → cart updates.
- [ ] Cart survives logout/login (linked by `customer_id`).
- [ ] Abandoned cart expires after 30 days (cron runs).

Auth
- [ ] Register with password → row in `customers`, session cookie set.
- [ ] Login with password → session cookie set, redirected to `/account`.
- [ ] Login with OTP — email arrives in <30s, code verifies, session set.
- [ ] Password reset full loop (request → email → set new → login).
- [ ] Session survives `pm2 reload`.
- [ ] Admin email NOT in `admin_users` → blocked from `/admin/*`.

Checkout & Payments
- [ ] Razorpay test card → order marked `paid` → inventory decremented → confirmation email lands.
- [ ] Webhook replay via Razorpay dashboard → second processing is no-op (idempotency).
- [ ] Failed payment → order `cancelled`, inventory restored.
- [ ] Refund → `order_transactions` row, `financial_status='refunded'`.

Admin
- [ ] Create product → R2 upload succeeds → cards render with new images.
- [ ] Edit variant price → admin reload shows new price; storefront cache invalidated.
- [ ] Mark order fulfilled with tracking → tracking email sent.
- [ ] Customer list paginates.

Operations
- [ ] `pg_dump` triggered manually → gzipped backup lands in R2 → restore to scratch DB → row counts match.
- [ ] Low-stock alert email arrives when inventory <5.
- [ ] systemd timers all `active` (`systemctl list-timers`).

Performance
- [ ] `k6` 50 VU × 2 min on `/shop` + `/api/cart` — p95 <400ms.
- [ ] Lighthouse mobile ≥90 on `/`, `/shop`, `/shop/[slug]`.
- [ ] Postgres p95 query <100ms via `pg_stat_statements`.

Security
- [ ] HSTS header on all responses.
- [ ] SPF + DKIM + DMARC pass MXToolbox.
- [ ] Razorpay webhook rejects invalid signatures.
- [ ] Rate limits enforced on OTP send/verify.
- [ ] Admin routes require `admin_users` membership.

---

## 19. Open questions & decisions deferred

| Topic | Status | Owner |
|---|---|---|
| GST rate per product | Deferred — consult CA | Founder |
| Shipping rate model (flat / weight-based / zone-based) | Deferred to Phase 2 | Founder |
| Discount code engine | Deferred to Phase 2 | Product |
| Gift cards | Deferred to Phase 2 | Product |
| Reviews/ratings | Not in scope | — |
| Multi-currency | Not in scope (INR only) | — |
| Internationalization | Not in scope | — |

---

## 20. References

- Source plan: `/home/noumaan/.claude/plans/need-architecture-plan-for-memoized-cherny.md`
- Shopify integration inventory: see §2 above
- Current pages/actions: see §2.2, §2.3 above
