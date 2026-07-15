# Aamrit — Shopify Online Store 2.0 Theme

A production-ready Shopify Liquid theme converted 1:1 from the original Next.js storefront
for **Yeskay Mango Farms / Aamrit**. It preserves the full design system (warm gold/saffron/leaf
palette, Playfair Display + Poppins typography, gradients, shadows, animations, responsive
breakpoints) and rebuilds every page on native Online Store 2.0 architecture.

Theme Check: **0 offenses** (`extends: theme-check:recommended`).

---

## What's inside

```
layout/
  theme.liquid            Main layout: fonts, SEO, Organization JSON-LD, header/footer/floating,
                          cart drawer, asset loading, runtime JS config.
  password.liquid         Password (coming-soon) layout.

templates/                JSON templates (OS 2.0). Each references section(s) by type.
  index.json              Home — assembles 14 sections in the original page order.
  product.json            → main-product
  collection.json         → main-collection
  cart.json               → main-cart
  search.json             → main-search
  blog.json               → main-blog
  article.json            → main-article
  page.json               → main-page
  list-collections.json   → main-list-collections
  404.json                → main-404
  password.json           → main-password
  customers/              account, login, register, addresses, order,
                          reset_password, activate_account.

sections/                 36 sections.
  Layout:      header, footer, announcement-bar, floating-actions
  Home:        hero, featured-packaging, trust-strip, about, journey, farm-locations,
               orchard-story, quality-section, harvest-calendar, testimonials, brands,
               b2b-section, faq, cta-section
  Commerce:    main-product, main-collection, main-cart, main-search
  Content:     main-blog, main-article, main-page, main-list-collections, main-404, main-password
  Customer:    main-account, main-login, main-register, main-recover,
               main-account-addresses, main-order, main-activate-account, main-reset-password

snippets/
  icon-sprite.liquid      Global inline SVG sprite (all #i-* icons + scene illustrations).
  inline-icon.liquid      Heroicons-style icon helper: {% render 'inline-icon', name: 'cart' %}.
  product-card.liquid     Reusable product card (grade badges parsed from title).
  product-gallery.liquid  CSS-only (no-JS) image-swap gallery.
  cart-drawer.liquid      Slide-in cart drawer (hydrated by cart.js).

assets/
  theme.css               Compiled Tailwind + custom layer (built from _build/, see below).
  theme.js                Lenis smooth scroll, scroll-reveal, CountUp, on-demand GSAP wiring.
  header.js               Sticky shadow, mobile drawer, account dropdown, search toggle.
  cart.js                 AJAX add/update/remove via the Shopify Cart API + count bubble.
  article.js              Reading-progress bar + table-of-contents active highlight.
  gsap.min.js,            Vendored GSAP + ScrollTrigger (loaded on demand, desktop only) for
  ScrollTrigger.min.js    the hero parallax and the orchard-story scroll timeline.
  lenis.min.js            Vendored Lenis smooth scroll.
  unsplash-*.jpg,         Flattened local images (Shopify assets are a flat folder).
  farms-*.png, process-*.png, *-tehsil-map.png

config/
  settings_schema.json    Theme settings (brand, announcement, motion toggles, contact, social).
  settings_data.json      Default values + the "Aamrit" preset.

locales/
  en.default.json         Storefront strings.
  en.default.schema.json  Theme-editor setting group labels.

_build/                   NOT uploaded to Shopify (see .shopifyignore). Tailwind compile tooling.
```

---

## Animations — how the original motion was preserved

The original used React-only libraries (Framer Motion, GSAP, Lenis, a CountUp component).
These were re-implemented as progressive-enhancement vanilla JS so the markup renders fully
without JS and animates identically with it:

| Original (React)                          | Theme equivalent                                            |
|-------------------------------------------|-------------------------------------------------------------|
| Framer `whileInView` / `staggerContainer` | `data-reveal` attribute + IntersectionObserver in theme.js; per-item `--reveal-delay` for stagger. CSS in theme.css. |
| Framer hero mount stagger                 | `data-hero` + `--hero-delay` CSS keyframes.                 |
| `<CountUp />`                             | `<span data-countup="N">` animated on scroll-in by theme.js.|
| GSAP hero parallax / orchard spine        | Vendored gsap + ScrollTrigger loaded on demand (desktop, motion-allowed); wired via `data-gsap-*` hooks. |
| Lenis smooth scroll                       | Vendored lenis + initLenis() (skipped on touch / reduced-motion). |
| All hover/transition/CTA-pulse effects    | Preserved via the original Tailwind classes + custom CSS classes in theme.css. |

All effects respect `prefers-reduced-motion`.

---

## Building the CSS

The theme ships a **pre-compiled** `assets/theme.css` (Shopify does not run a build step on
deploy). The markup is Tailwind-based; the stylesheet is generated from the Liquid files plus
the custom design layer (ported from the original `globals.css`).

```bash
cd _build
npm install          # one time
npm run css          # writes ../assets/theme.css (minified)
npm run css:watch    # rebuild on change while developing
```

Re-run `npm run css` whenever you add new Tailwind utility classes in any `.liquid` file,
then re-deploy.

---

## Deploy with the Shopify CLI

```bash
# From the theme/ directory.

# 1. Validate (should report 0 offenses)
shopify theme check

# 2. Develop locally against your store (hot reload)
shopify theme dev --store your-store.myshopify.com

# 3. Push as an unpublished theme to review in the admin
shopify theme push --store your-store.myshopify.com --unpublished

# 4. Or push to a specific existing theme / publish live
shopify theme push --store your-store.myshopify.com --theme <THEME_ID>
shopify theme push --store your-store.myshopify.com --live

# Package a .zip for manual upload (Online Store → Themes → Add → Upload zip)
shopify theme package
```

`.shopifyignore` keeps `_build/`, `node_modules/`, docs, and the Theme Check config out of
the uploaded theme.

---

## Manual Shopify configuration required after install

The theme is data-driven by native Shopify objects, so a few things must be set up in the
admin for full parity with the original site:

1. **Navigation menus** (Online Store → Navigation)
   - `main-menu` (header): Buy Mangoes → `/collections/all`, Our Farms → `/#farms`,
     Process → `/#process`, Business → `/#b2b`, About → `/#about`, FAQs → `/#faq`,
     Blog → `/blogs/news` (or your blog handle).
   - `footer` (footer "Explore" column): About `/#about`, Our Farms `/#farms`,
     Process `/#process`, Shop `/#packaging`, For Business `/#b2b`, FAQ `/#faq`.
   The header/footer sections reference these handles (configurable in the Theme Editor).

2. **Products & the home grade grid**
   - Create the Alphonso products. Include `A1`, `A2`, `A3` in product **titles**
     (e.g. "Ratnagiri Alphonso — Grade A2") — the grade badge, weight, and "Most Popular"
     ribbon are derived from the title, exactly as in the original.
   - Create a collection for the homepage grid and select it in the
     **Featured packaging** section settings (Theme Editor → Home).
   - Optional product metafield `custom.units_per_box` (single-line text) overrides the
     "12 mangoes per box" line on cards.

3. **Collections**
   - Set collection images/descriptions for the collection & list-collections pages.
   - Storefront **filters**: add filters under Search & Discovery for the collection
     filter sidebar to populate.

4. **Customer accounts** (Settings → Customer accounts)
   - This theme uses **classic customer accounts** (Liquid `customer_*` forms). Select
     "Classic customer accounts" so `/account`, `/account/login`, `/account/register`,
     `/account/addresses`, and order pages render with these templates. (The original headless
     Customer Account API OAuth flow is replaced by Shopify's native account system.)

5. **Blog**
   - Create a blog (default handle `news`) and articles. Set article featured images,
     excerpts, authors, and tags. The reading-progress bar works automatically; the
     table-of-contents aside populates from in-article anchor links.

6. **Theme settings** (Theme Editor → Theme settings)
   - Brand logo/title/subtitle, announcement text, contact (WhatsApp/phone/email),
     social links, motion toggles (smooth scroll, cart drawer), and theme color.

7. **Pages**
   - Create any standard pages (About, Shipping, etc.); they render through `main-page`.

8. **Checkout, payments, shipping, taxes**
   - Configured in Shopify admin (Settings). The cart "Free delivery" copy is editorial;
     set real shipping rates under Settings → Shipping and delivery.

---

## Notes & intentional decisions

- **Custom admin panel dropped.** The original `/admin` (products/orders/customers/analytics)
  has no Liquid equivalent — Shopify's own admin replaces it. This is expected for a theme.
- **Fonts** load from Google Fonts to match the exact Playfair/Poppins weights, styles, and
  italics of the original. The `RemoteAsset` advisory is disabled for this in `.theme-check.yml`.
- **Cart** works without JS (native form submit) and is progressively enhanced to AJAX by
  `cart.js`, including the animated header count bubble and optional slide-in drawer.
- **Product gallery & variant selection** work without JS (CSS `:checked` swap + `<select name="id">`).
- All sections are insertable/editable in the **Theme Editor** (each has a `{% schema %}`,
  block-driven repeating content, and presets seeded with the original copy).
