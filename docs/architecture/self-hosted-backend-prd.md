# Aamrit Self-Hosted Backend — Product Requirements Document (PRD)

**Version**: 1.0
**Date**: 2026-06-07
**Status**: Draft — for review
**Companion doc**: [self-hosted-backend.md](./self-hosted-backend.md) (technical architecture)
**Owner**: Founder / Product
**Engineering owner**: TBD

---

## 1. Background & Problem Statement

### 1.1 Today

Aamrit is a direct-to-consumer Alphonso mango brand selling via [aamrit.com](https://aamrit.com), built on Shopify Basic. The storefront uses a custom Next.js 16 frontend that calls Shopify's Storefront, Admin, and Customer Account APIs. The hosted checkout, payments (via Shopify Payments / partner gateways), transactional emails, tax/GST, and image CDN all live inside Shopify.

### 1.2 Why this is a problem

| Problem | Evidence | Cost |
|---|---|---|
| Recurring SaaS fees | Shopify Basic $29/mo + ~2% transaction fee on every Indian payment | ~₹50K–₹1.5L/yr depending on GMV |
| Checkout is a black box | Cannot run conversion experiments, add UPI intent, prefill returning-customer data beyond Shopify's templates | Lost conversion at the highest-value step |
| Customer data fragmentation | Customer PII, order history, and marketing consent live in Shopify; future CRM/email tools require sync | Slows growth experiments |
| India-first UX gaps | No native UPI Autopay, limited cash-on-delivery control, generic invoice format | Friction for India-resident shoppers |
| Vendor lock-in | Migrating later (when stakes are higher) is exponentially harder | Strategic risk |

### 1.3 Why now

- The product catalog is small (<100 SKUs) — migration scope is bounded.
- Order volume is in a window where downtime risk is manageable but data ownership matters for the next growth phase.
- Razorpay maturity in India makes payment migration low-risk.
- Hostinger VPS pricing makes self-hosting cost-competitive with Shopify Basic at this scale.

---

## 2. Goals & Non-Goals

### 2.1 Goals (in scope)

| # | Goal | Why it matters |
|---|---|---|
| G1 | Replace Shopify Storefront, Admin, and Customer Account APIs with a self-hosted Postgres-backed stack | Own data, eliminate fees |
| G2 | Build a custom checkout integrated with Razorpay (UPI, cards, netbanking, wallets) | India-first UX, conversion control |
| G3 | Support dual customer auth: password (bcrypt) **and** email OTP | Match Shopify's passwordless flow + add traditional option |
| G4 | Self-host on a Hostinger VPS with full ops tooling (backups, monitoring, zero-downtime deploys) | Independence, predictable cost |
| G5 | Preserve all current user-facing URLs, page layouts, and feature parity at cutover | Zero SEO impact, no user retraining |
| G6 | Migrate historical data (products, customers, orders) with traceability back to Shopify IDs | Customer support continuity |
| G7 | Build admin tooling (product CRUD, order fulfillment, customer management) at least at parity with what's used today | Operations don't degrade |

### 2.2 Non-goals (out of scope for v1)

| # | Non-goal | When to revisit |
|---|---|---|
| N1 | Multi-currency / multi-language | When international shipping launches |
| N2 | Shopify-style abandoned-cart automation | Phase 2 — needs email engine and metrics |
| N3 | Discount codes, gift cards, loyalty programs | Phase 2 — needs separate product spec |
| N4 | Reviews & ratings module | When a separate decision is made on UGC strategy |
| N5 | One-click upsells / post-purchase offers | Phase 3 — depends on checkout maturity |
| N6 | Apple Pay / Google Pay express checkout | Razorpay covers most one-click cases via UPI; revisit if conversion data demands |
| N7 | B2B portal / wholesale pricing | Separate initiative |
| N8 | Subscription/recurring orders | Razorpay supports it; needs separate PRD |
| N9 | Inventory across multiple warehouses | Single-warehouse for now |
| N10 | Native mobile apps | Web-first remains the strategy |

### 2.3 Constraints

- **Single-developer build** — must be feasible by one person in ~6 weeks.
- **Big-bang cutover** — feature branch, single DNS switch.
- **No double-charging or order loss** during cutover (zero-tolerance requirement).
- **GST-compliant invoicing** mandatory from day one — consult CA before go-live.
- **Indian merchant** — Razorpay is the constraint-fit payment gateway; Stripe India has structural limitations.

---

## 3. Personas & user stories

### 3.1 Personas

**P1 — Shopper (returning)**
"Ananya, 34, Mumbai. Bought 2 boxes last season. Pays via UPI. Expects fast checkout, order tracking, mango freshness guarantees."

**P2 — Shopper (first-time)**
"Rohan, 28, Bengaluru. Discovered Aamrit via Instagram. Wants social-proof, secure payments, low-friction account creation."

**P3 — Admin / Founder**
"Founder. Needs to add seasonal products, mark orders fulfilled, see today's revenue, respond to customer questions with order context."

**P4 — Operations / Fulfillment**
"Warehouse team member. Marks orders shipped, adds tracking numbers, handles returns."

### 3.2 User stories — Shopper

| ID | As a… | I want to… | So that… | Priority |
|---|---|---|---|---|
| US-S01 | shopper | browse products by category and grade | I can find the variant I want | P0 |
| US-S02 | shopper | see product details with images, weight, price, freshness info | I can decide before buying | P0 |
| US-S03 | shopper | add items to cart without signing up | I can evaluate cost before committing | P0 |
| US-S04 | shopper | sign in with my email and password | I have a familiar login path | P0 |
| US-S05 | shopper | sign in with a one-time code emailed to me | I don't have to remember a password | P0 |
| US-S06 | new shopper | create an account during checkout, not before | nothing blocks me from buying | P0 |
| US-S07 | shopper | pay via UPI / card / netbanking / wallet | I use my preferred payment method | P0 |
| US-S08 | shopper | get an email confirmation immediately after payment | I have proof of purchase | P0 |
| US-S09 | shopper | see my order history with status and tracking | I know when my mangoes arrive | P0 |
| US-S10 | shopper | save multiple addresses (home, office) | I can ship gifts | P1 |
| US-S11 | shopper | reset my password if I forget it | I'm not locked out | P0 |
| US-S12 | shopper | sign out from one device | I can use a shared computer safely | P1 |
| US-S13 | shopper | be told if a product is out of stock | I'm not disappointed at checkout | P0 |
| US-S14 | shopper | get a GST-compliant invoice | I can claim it (B2B) or have a record | P0 |
| US-S15 | shopper | retry a failed payment without re-entering details | I don't lose my cart | P1 |

### 3.3 User stories — Admin & Operations

| ID | As an… | I want to… | So that… | Priority |
|---|---|---|---|---|
| US-A01 | admin | sign in with my Google account | I don't manage another password | P0 |
| US-A02 | admin | create / edit / archive products | the catalog reflects what we sell | P0 |
| US-A03 | admin | upload product images and get them auto-resized | the storefront loads fast on mobile | P0 |
| US-A04 | admin | set per-variant pricing, SKU, weight, inventory count | I can manage seasonal pricing | P0 |
| US-A05 | admin | see today's orders with totals and status | I know what to ship | P0 |
| US-A06 | admin | mark an order as shipped with tracking | the customer gets notified | P0 |
| US-A07 | admin | cancel an order and trigger refund | I can handle disputes | P0 |
| US-A08 | admin | look up a customer by email | I can answer support questions | P0 |
| US-A09 | admin | see low-stock alerts | I can re-plan inventory | P1 |
| US-A10 | admin | export orders to CSV | I can reconcile with accounting | P1 |
| US-A11 | admin | add an internal note to an order | I can track context (e.g., "customer asked for late delivery") | P1 |
| US-A12 | admin | see disputed payments / chargebacks | I can respond within Razorpay's window | P1 |

### 3.4 Story-to-feature traceability

Each user story above maps to at least one functional requirement in §4 below. Acceptance criteria in §5 reference these IDs.

---

## 4. Functional Requirements

Requirements are grouped by domain. Each is labeled **MUST**, **SHOULD**, or **MAY** (RFC 2119).

### 4.1 Catalog (FR-CAT)

| ID | Requirement | Story |
|---|---|---|
| FR-CAT-01 | The system **MUST** display all active products on `/shop` with category and grade filters. | US-S01 |
| FR-CAT-02 | Each product **MUST** have a detail page at `/shop/[handle]` with images, description, variety, weight, price, stock status, and a single "Add to cart" CTA. | US-S02, US-S13 |
| FR-CAT-03 | Products **MUST** support multiple variants (e.g., 5kg / 10kg boxes), each with its own SKU, price, weight, and inventory count. | US-A04 |
| FR-CAT-04 | Products **MUST** support custom metafields: `variety`, `benefits`, `nutrition`. | — |
| FR-CAT-05 | Products **MUST** be assignable to one or more collections (M:N). | FR-CAT-01 |
| FR-CAT-06 | The catalog **MUST** support full-text search across product title, description, and vendor. | US-S01 |
| FR-CAT-07 | Out-of-stock variants **MUST** show as such and **MUST NOT** be addable to cart. | US-S13 |
| FR-CAT-08 | Product list pages **SHOULD** load with p95 <400 ms server-side (cached). | — |
| FR-CAT-09 | Each product detail page **MUST** include JSON-LD structured data for `Product` schema. | SEO |

### 4.2 Cart (FR-CART)

| ID | Requirement | Story |
|---|---|---|
| FR-CART-01 | The system **MUST** allow adding to cart without authentication. | US-S03 |
| FR-CART-02 | A cart **MUST** persist for 30 days, identified by an httpOnly cookie. | US-S03 |
| FR-CART-03 | When a user signs in, their guest cart **MUST** be merged with their account cart (if any). | US-S03, US-S04 |
| FR-CART-04 | Cart **MUST** support add, update quantity, remove, and clear operations. | — |
| FR-CART-05 | Cart **MUST** display subtotal, shipping (if applicable), tax (GST), and total in INR. | US-S14 |
| FR-CART-06 | Cart **MUST** reject quantities exceeding available inventory at checkout entry. | US-S13 |
| FR-CART-07 | Abandoned carts (no activity for 30 days) **MUST** be expired by a daily job. | — |

### 4.3 Authentication (FR-AUTH)

| ID | Requirement | Story |
|---|---|---|
| FR-AUTH-01 | Customers **MUST** be able to register with email + password. | US-S04 |
| FR-AUTH-02 | Customers **MUST** be able to sign in with email + password. | US-S04 |
| FR-AUTH-03 | Customers **MUST** be able to sign in with a 6-digit OTP delivered by email. | US-S05 |
| FR-AUTH-04 | OTP codes **MUST** expire in 10 minutes and lock after 5 failed attempts. | Security |
| FR-AUTH-05 | OTP send **MUST** be rate-limited: 1/minute, 5/hour per email. | Security |
| FR-AUTH-06 | First OTP login for a new email **MUST** auto-create a customer account. | US-S06 |
| FR-AUTH-07 | Customers **MUST** be able to reset their password via emailed link (1-hour, single-use token). | US-S11 |
| FR-AUTH-08 | Sessions **MUST** be stored in the database (not JWT), enabling server-side revocation. | US-S12 |
| FR-AUTH-09 | Sessions **MUST** persist across deploys (no forced re-login from `pm2 reload`). | — |
| FR-AUTH-10 | Admins **MUST** sign in via Google OAuth; their email **MUST** be in the `admin_users` table to access `/admin/*`. | US-A01 |
| FR-AUTH-11 | Passwords **MUST** be hashed with bcrypt (cost 12). | Security |
| FR-AUTH-12 | The system **MUST** support a "log out everywhere" action. | US-S12 |

### 4.4 Customer profile (FR-CUST)

| ID | Requirement | Story |
|---|---|---|
| FR-CUST-01 | Customers **MUST** be able to view and edit name, phone, and marketing-consent flag. | — |
| FR-CUST-02 | Customers **MUST** be able to add, edit, delete, and set-default an address. | US-S10 |
| FR-CUST-03 | An address **MUST** include name, phone, line1, line2, city, state, country, ZIP. | US-S10 |
| FR-CUST-04 | Email addresses **MUST** be unique across customers; changing email **MUST** require re-verification. | Security |

### 4.5 Checkout (FR-CHK)

| ID | Requirement | Story |
|---|---|---|
| FR-CHK-01 | Checkout **MUST** be a single page collecting email (if not signed in), shipping address, and payment. | US-S07 |
| FR-CHK-02 | Returning customers **MUST** see saved addresses prefilled. | US-S10 |
| FR-CHK-03 | The system **MUST** compute shipping (placeholder flat rate v1) and GST per product `tax_rate_bps` field. | US-S14 |
| FR-CHK-04 | Payment widget **MUST** be Razorpay Checkout.js with UPI, cards, netbanking, wallets enabled. | US-S07 |
| FR-CHK-05 | On payment success, the system **MUST** show an order confirmation page with order number and ETA. | US-S08 |
| FR-CHK-06 | A confirmation email **MUST** be sent within 60 seconds of payment capture. | US-S08 |
| FR-CHK-07 | Payment failures **MUST NOT** create a "completed" order; the cart **MUST** remain intact for retry. | US-S15 |
| FR-CHK-08 | Inventory **MUST** be decremented only after `payment.captured` is confirmed (not on cart-add). | — |
| FR-CHK-09 | The system **MUST** generate a GST-compliant invoice PDF accessible from the order detail page. | US-S14 |
| FR-CHK-10 | Orders pending payment for >30 minutes **MUST** auto-cancel and free their reserved inventory. | — |

### 4.6 Payments & webhooks (FR-PAY)

| ID | Requirement | Story |
|---|---|---|
| FR-PAY-01 | The system **MUST** verify Razorpay payment signatures using HMAC-SHA256 with `KEY_SECRET` before marking orders paid. | Security |
| FR-PAY-02 | The system **MUST** expose a webhook endpoint at `/api/webhooks/razorpay` that verifies `X-Razorpay-Signature` using `WEBHOOK_SECRET`. | — |
| FR-PAY-03 | Webhook processing **MUST** be idempotent — replaying any event **MUST NOT** double-deduct inventory or send duplicate emails. | Correctness |
| FR-PAY-04 | The webhook **MUST** handle: `payment.captured`, `payment.failed`, `refund.processed`, `payment.dispute.created`. | FR-PAY-05..08 |
| FR-PAY-05 | `payment.captured` **MUST** result in `orders.status='paid'`, inventory decrement, and confirmation email. | US-S08 |
| FR-PAY-06 | `payment.failed` **MUST** mark the order cancelled and restore inventory. | — |
| FR-PAY-07 | `refund.processed` **MUST** create an `order_transactions` row and update `financial_status='refunded'`. | US-A07 |
| FR-PAY-08 | `payment.dispute.created` **MUST** alert admin via email. | US-A12 |
| FR-PAY-09 | The system **MUST NOT** trust client-side payment success without server verification. | Security |

### 4.7 Orders & fulfillment (FR-ORD)

| ID | Requirement | Story |
|---|---|---|
| FR-ORD-01 | Each order **MUST** snapshot variant title, SKU, price, image, and quantity at the time of order. | Audit |
| FR-ORD-02 | Orders **MUST** have a human-readable serial `order_number` (e.g., `#1001`). | — |
| FR-ORD-03 | Customers **MUST** see their order list at `/orders` and detail at `/orders/[id]`. | US-S09 |
| FR-ORD-04 | Order detail **MUST** show line items, totals, addresses, status, and tracking link (when fulfilled). | US-S09 |
| FR-ORD-05 | Admins **MUST** be able to mark an order as fulfilled with optional tracking company + tracking number. | US-A06 |
| FR-ORD-06 | A fulfillment **MUST** trigger a shipping-notification email with tracking details. | US-A06 |
| FR-ORD-07 | Admins **MUST** be able to cancel an order with optional refund. | US-A07 |
| FR-ORD-08 | Admins **MUST** be able to add an internal note to an order. | US-A11 |
| FR-ORD-09 | The admin order list **MUST** support filtering by status (pending/paid/fulfilled/cancelled), date range, and customer email. | US-A05 |
| FR-ORD-10 | The admin **MUST** be able to export orders to CSV. | US-A10 |

### 4.8 Admin product management (FR-ADM)

| ID | Requirement | Story |
|---|---|---|
| FR-ADM-01 | Admins **MUST** be able to create, edit, archive, and delete products. | US-A02 |
| FR-ADM-02 | Admins **MUST** be able to upload product images (up to 10 MB); the system **MUST** generate 5 WebP widths + 1 AVIF. | US-A03 |
| FR-ADM-03 | Admins **MUST** be able to manage variants per product (price, SKU, weight, inventory). | US-A04 |
| FR-ADM-04 | Admins **MUST** be able to assign products to collections. | — |
| FR-ADM-05 | The admin dashboard **MUST** show today's orders, weekly revenue, and unfulfilled count. | US-A05 |
| FR-ADM-06 | The system **MUST** send a daily low-stock alert email when any variant `inventory_qty < 5`. | US-A09 |

### 4.9 Customer support tools (FR-CS)

| ID | Requirement | Story |
|---|---|---|
| FR-CS-01 | Admins **MUST** be able to search customers by email or order number. | US-A08 |
| FR-CS-02 | Admin customer detail **MUST** show profile, addresses, and order history. | US-A08 |
| FR-CS-03 | Admins **MAY** trigger a password reset email on behalf of a customer (Phase 2). | — |

### 4.10 Email (FR-EML)

| ID | Requirement | Trigger |
|---|---|---|
| FR-EML-01 | Order confirmation email **MUST** be sent on `payment.captured`. | FR-PAY-05 |
| FR-EML-02 | Shipping notification email **MUST** be sent on order fulfillment. | FR-ORD-06 |
| FR-EML-03 | OTP email **MUST** arrive within 30 seconds of request. | FR-AUTH-03 |
| FR-EML-04 | Password reset email **MUST** be sent on reset request. | FR-AUTH-07 |
| FR-EML-05 | Welcome email **MUST** be sent on first-time registration. | FR-AUTH-01 |
| FR-EML-06 | Low-stock alert email **MUST** be sent daily to admin. | FR-ADM-06 |
| FR-EML-07 | All transactional emails **MUST** be sent from `orders@aamrit.com`; marketing from `hello@aamrit.com`. | Deliverability |
| FR-EML-08 | The sender domain **MUST** pass SPF, DKIM, and DMARC before go-live. | Deliverability |

---

## 5. Acceptance Criteria

Each criterion is a concrete, testable statement bound to one or more requirements.

### 5.1 Shopper journey

**AC-001 — First-time purchase (UPI)**
- Given a new visitor browses to `/shop`
- And adds 1 product to cart
- And proceeds to checkout
- And enters email, shipping address, and selects UPI
- And completes payment in Razorpay test mode
- Then within 60 seconds:
  - A new `customers` row exists with the provided email and `password_hash IS NULL`.
  - A new `orders` row exists with `status='paid'`, `financial_status='paid'`.
  - An `OrderConfirmation` email is delivered (verifiable in Resend logs).
  - The `/orders` page (after sign-in) shows the order.

**AC-002 — Returning shopper, password login**
- Given an existing customer with a set password
- When they sign in via `/account/login` with correct credentials
- Then a session row is created and they land at `/account`.

**AC-003 — Returning shopper, OTP login**
- Given any email
- When they request an OTP via `/account/login` (OTP tab)
- And submit the 6-digit code within 10 minutes
- Then they are signed in.
- And the OTP row's `consumed_at` is set.

**AC-004 — Password reset**
- Given a customer requests reset
- Then a `password_reset_tokens` row is created with 1-hour TTL.
- And an email is sent containing a unique link.
- When the link is used once, the password is updated and the token is consumed.
- When the same link is reused, it returns "expired or already used".

**AC-005 — Out-of-stock**
- Given a product variant with `inventory_qty=0`
- When a user tries to add it to cart
- Then the action is blocked with a clear message.
- And the product detail page shows "Out of stock".

### 5.2 Payment & order

**AC-006 — Webhook idempotency**
- Given a `payment.captured` event for order X
- When the webhook is replayed (Razorpay dashboard "Resend")
- Then the second processing is a no-op (no duplicate inventory decrement, no second email).
- And the `razorpay:event:{id}` Redis key shows it was seen.

**AC-007 — Pending order expiry**
- Given an order placed >30 minutes ago with `status='pending'` and no `razorpay_payment_id`
- When the `release-pending-orders` cron runs
- Then the order is marked `cancelled` and any reserved inventory is restored.

**AC-008 — Refund**
- Given an admin issues a refund for a paid order
- When Razorpay processes the refund and the `refund.processed` webhook fires
- Then an `order_transactions` row is created with `kind='refund'`.
- And the order's `financial_status` becomes `refunded`.

**AC-009 — Signature rejection**
- Given a webhook request with an invalid signature
- When it hits `/api/webhooks/razorpay`
- Then the response is 400 and no DB changes occur.

### 5.3 Admin

**AC-010 — Product create with image**
- Given an admin uploads a 5 MB JPG via the new-product form
- Then `sharp` produces 5 WebP variants + 1 AVIF.
- And they are uploaded to R2 under `products/{id}/{imageId}/`.
- And the product appears in `/shop` within 60 s (cache TTL).

**AC-011 — Order fulfillment**
- Given a paid order
- When an admin marks it fulfilled with tracking company "Delhivery" and number "ABC123"
- Then `order_fulfillments` row is created.
- And a `ShippingNotification` email is sent with the tracking URL.
- And the customer sees the tracking link on `/orders/[id]`.

**AC-012 — Admin gate**
- Given a signed-in user whose email is NOT in `admin_users`
- When they access `/admin/orders`
- Then they receive a 403 response.

### 5.4 Operations

**AC-013 — Backup**
- Given the nightly `pg-backup.ts` job runs
- Then a gzipped `pg_dump` lands in R2 under `aamrit-backups/{date}.sql.gz`.
- And restoring that dump to a scratch DB yields identical row counts.

**AC-014 — Zero-downtime deploy**
- Given a code change is deployed via `infra/deploy.sh`
- Then `pm2 reload` does not drop in-flight requests (verified by `curl` loop).
- And signed-in sessions persist (DB sessions, not memory).

**AC-015 — Email deliverability**
- Given a fresh send from `orders@aamrit.com`
- When tested via mail-tester.com
- Then the score is ≥9/10 with all of SPF, DKIM, DMARC passing.

---

## 6. Non-Functional Requirements

### 6.1 Performance

| Metric | Target | Measured how |
|---|---|---|
| `/shop` server-side response (cached) | p95 <400 ms | `k6` load test, 50 VU × 2 min |
| `/shop/[slug]` server-side response | p95 <500 ms | same |
| Razorpay verify endpoint | p95 <800 ms | application logs |
| OTP email delivery | <30 s end-to-end | Resend dashboard |
| Lighthouse mobile performance | ≥90 on `/`, `/shop`, `/shop/[slug]` | Lighthouse CI |
| Postgres p95 query | <100 ms | `pg_stat_statements` |

### 6.2 Availability

- **Target**: 99.5% monthly uptime (allows ~3.6 hours/month of downtime — pragmatic for single-VPS).
- **Maintenance windows**: pre-announced, off-peak (Sundays 02:00–04:00 IST).
- **Health check**: Caddy → `/api/health` → returns 200 if DB + Redis reachable.

### 6.3 Reliability & data integrity

- **RTO**: 2 hours (VPS restore + DB restore).
- **RPO**: 24 hours (nightly backups; aim for <1 hour with WAL archiving in Phase 2).
- **Inventory consistency**: oversells **MUST NOT** occur — enforced by `SELECT … FOR UPDATE` in payment verify.
- **Order correctness**: every Razorpay `payment.captured` event **MUST** result in exactly one `orders.status='paid'` transition.

### 6.4 Security

| Control | Requirement |
|---|---|
| TLS | All traffic over HTTPS; HSTS `max-age=31536000` |
| Password hashing | bcrypt cost 12; no plaintext anywhere in logs |
| Session cookies | httpOnly, Secure, SameSite=Lax |
| OAuth state | PKCE for Google; CSRF token via NextAuth |
| OTP storage | SHA-256 hash; raw code never logged |
| Webhook signatures | HMAC-SHA256 with secret rotation procedure (Phase 2) |
| Rate limiting | OTP send/verify, password attempts, contact form |
| Admin gate | Email allowlist in `admin_users` table + Google OAuth |
| Secrets | `.env.production` mode 600, never in git, never in logs |
| SQL injection | All queries via Drizzle parameter binding (no string concat) |
| XSS | React auto-escaping; user-generated HTML sanitized via DOMPurify if added |
| Dependency vulns | `pnpm audit` in CI, weekly Dependabot |

### 6.5 Privacy & compliance

- **PII scope**: name, email, phone, addresses, order history. No financial data stored (Razorpay vaults).
- **Data residency**: Postgres on Hostinger India region.
- **GDPR-style data export**: customer can request their data via support (Phase 2 — automated portal).
- **Deletion**: account deletion within 30 days of request, except for legally required order records (retained 7 years for tax).
- **GST**: invoices must conform to CGST/SGST rules — separate CA review before go-live.
- **Marketing consent**: opt-in only, stored in `customers.accepts_marketing`, honored by Resend list segmentation.

### 6.6 Accessibility

- WCAG 2.1 Level AA target on customer-facing pages.
- Keyboard navigation through cart + checkout flow.
- Forms with associated labels, error messages announced to screen readers.
- Color contrast ≥4.5:1 for body text.

### 6.7 Observability

| Signal | Tool |
|---|---|
| Application logs | `journalctl -u aamrit` + PM2 log rotation |
| Error tracking | Sentry (Phase 2 priority) |
| Postgres slow queries | `pg_stat_statements` |
| Uptime monitoring | UptimeRobot pinging `/api/health` from 3 regions |
| Razorpay events | Razorpay dashboard + webhook log table |
| Email delivery | Resend dashboard + bounce webhook (Phase 2) |

### 6.8 Maintainability

- TypeScript strict mode.
- ESLint + Prettier in CI.
- All public lib functions documented with a one-line purpose comment.
- Migrations versioned in git, never edited after merge.
- No hand-written SQL outside Drizzle (except read-only analytics queries).

---

## 7. Success Metrics

### 7.1 Cutover success (T+0 to T+7 days)

| Metric | Target | Hard fail if… |
|---|---|---|
| Site uptime in first 7 days | ≥99% | <95% |
| Payment success rate vs Shopify baseline | within ±2% | drops >5% |
| Order email delivery rate | ≥99% | <95% |
| Customer support tickets re: login | <5% of users | >15% |
| Order placement bugs (P0) | 0 | ≥1 unresolved >24h |
| Data discrepancies vs Shopify export | 0 | any |

### 7.2 30-day post-cutover

| Metric | Target |
|---|---|
| Checkout conversion rate | match or exceed Shopify baseline |
| Mobile Lighthouse perf | ≥90 maintained |
| p95 latency on `/shop` | <400 ms |
| Backup integrity (random-sample restore) | 100% |
| Zero double-charges | required |

### 7.3 90-day post-cutover (strategic)

| Metric | Target | Rationale |
|---|---|---|
| Razorpay UPI share of payments | ≥40% | Validates India-first checkout |
| Email open rate (transactional) | ≥60% | Healthy sender reputation |
| Cost savings vs Shopify | ≥₹4,000/month run-rate | Validates business case |
| Customer satisfaction (NPS) | ≥40 | No degradation from migration |

---

## 8. Release Plan

### 8.1 Phase 1 — Big-bang launch (this PRD)

**Scope**: everything in §4.

**Timeline**: 6 weeks dev + 1 week staging soak + 1 day cutover.

**Milestones**:
- M1 (Day 3): VPS provisioned, Postgres schema deployed, basic catalog API responds.
- M2 (Day 8): Cart works end-to-end, signed sessions established.
- M3 (Day 14): Razorpay test-mode order completes end-to-end.
- M4 (Day 19): Admin product CRUD + image pipeline live.
- M5 (Day 23): Migration script imports all Shopify data into staging.
- M6 (Day 26): Staging fully functional, all acceptance criteria pass.
- M7 (Day 28): Cutover.

### 8.2 Phase 2 — Polish & defer items

To be planned after Phase 1 stabilizes (T+30 to T+60):

- Discount codes
- Abandoned-cart automation
- Sentry error tracking
- Postgres WAL archiving (RPO → 1h)
- Customer GDPR portal
- Customer-initiated returns/RMA flow
- Gift cards
- Multi-warehouse inventory (if expansion happens)

### 8.3 Phase 3 — Growth features

- Subscriptions (Razorpay subscriptions API)
- Reviews & ratings
- Apple Pay / Google Pay if conversion data justifies
- Multi-currency (when international shipping launches)
- B2B portal with wholesale pricing
- Loyalty program

---

## 9. Risks & Open Questions

### 9.1 Risks

(Cross-references the technical risk register in [self-hosted-backend.md §16](./self-hosted-backend.md).)

| Risk | Likelihood | Impact | Mitigation owner |
|---|---|---|---|
| Razorpay misconfiguration → double-charge | Low | Critical | Eng — staging tests + idempotency keys |
| Email deliverability poor on day 1 | Medium | High | Founder — pre-launch SPF/DKIM/DMARC verification |
| Customer password migration friction | High | Medium | Founder — pre-launch email campaign + OTP fallback |
| GST invoice non-compliance | Medium | High | Founder — CA review before go-live |
| Cutover window data loss | Low | Critical | Eng — read-only Shopify fallback for 30d |
| VPS hardware failure | Low | High | Hostinger snapshots + R2 backups + restore drill |
| Single-developer bus factor | High | High | Founder — document everything in `docs/` |
| Razorpay account suspension | Low | Critical | Founder — keep PG fallback (Cashfree) provisioned in case |

### 9.2 Open questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| Q1 | Final GST rate per product type — fresh fruit vs packaged | Founder + CA | M3 |
| Q2 | Shipping rate model — flat / weight / zone? | Founder | M2 |
| Q3 | Razorpay merchant onboarding status — KYC complete? | Founder | M3 |
| Q4 | Customer notification timing — when to email about migration? | Founder | T-7 days |
| Q5 | Phase 2 priority order (discounts vs returns vs subscriptions) | Founder | T+30 |
| Q6 | Sentry account + budget for Phase 2? | Founder | T+15 |
| Q7 | Dedicated staging subdomain DNS — `staging.aamrit.com`? | Founder | M1 |
| Q8 | Are there any active Shopify discount codes / gift cards that need handling at cutover? | Founder | T-7 days |

---

## 10. Dependencies & Integrations

| External | Purpose | SLA / Notes |
|---|---|---|
| Hostinger VPS | Hosting | 99.9% SLA per Hostinger terms |
| Cloudflare R2 | Image storage + CDN | 99.9% SLA |
| Razorpay | Payments | Live mode requires KYC approval |
| Resend | Transactional email | 3000/mo free → upgrade as needed |
| Google OAuth | Admin auth | Standard Google IDP |
| Domain registrar | DNS | Need API access for automated SSL renewal failover |
| GitHub | Source + Actions CI | — |

---

## 11. Glossary

| Term | Meaning |
|---|---|
| **Big-bang cutover** | Single switch from old to new system, no parallel running |
| **GST** | Goods and Services Tax (India) |
| **HMAC-SHA256** | Hash-based Message Authentication Code using SHA-256 |
| **OTP** | One-Time Password (6-digit numeric code in our context) |
| **PKCE** | Proof Key for Code Exchange (OAuth 2.0 extension) |
| **R2** | Cloudflare's S3-compatible object storage |
| **RPO** | Recovery Point Objective (max acceptable data loss) |
| **RTO** | Recovery Time Objective (max acceptable downtime) |
| **SPF/DKIM/DMARC** | Email authentication standards |
| **TLS** | Transport Layer Security (HTTPS) |
| **tsvector** | Postgres full-text search type |
| **ULID** | Universally Unique Lexicographically Sortable Identifier |
| **UPI** | Unified Payments Interface (India real-time payment system) |
| **WAL** | Write-Ahead Log (Postgres durability mechanism) |

---

## 12. Approvals

| Role | Name | Date | Sign-off |
|---|---|---|---|
| Product / Founder | | | |
| Engineering | | | |
| Finance (cost approval) | | | |
| Legal / CA (GST review) | | | |

---

## 13. Document control

- **Companion**: [self-hosted-backend.md](./self-hosted-backend.md) — technical architecture
- **Source plan**: `/home/noumaan/.claude/plans/need-architecture-plan-for-memoized-cherny.md`
- **Repo**: this file in [docs/architecture/](.)
- **Revision history**:
  - v1.0 — initial draft
