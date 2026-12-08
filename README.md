# 16x16 storefront

React 19 + Vite storefront for the `teoo-shop-backend` (Medusa v2).

- Styling: styled-components, light / dark / system themes (`src/theme`)
- i18n: i18next, Ukrainian, English, Polish (`src/i18n`)
- Animation: Motion (`motion/react`), respects `prefers-reduced-motion`
- Backend calls: `@medusajs/js-sdk` in `src/lib`, documented in `docs/backend-api.md`

## Run

```bash
cp .env.example .env   # fill in the publishable key
npm install
npm run dev            # http://127.0.0.1:5173
```

The backend's `STOREFRONT_URL`, `STORE_CORS` and `AUTH_CORS` must include the dev URL:
Google OAuth, mono payments and email links redirect back to it.

## Structure

| Path | What |
|---|---|
| `src/app` | router, layout, account-link redirects |
| `src/lib` | Medusa client, cart / auth providers, products, checkout, account API |
| `src/components` | header, footer, drawers, product card, Nova Poshta picker |
| `src/pages` | home, catalog / search / collection, product, checkout, confirmation, account, legal |
| `src/ui` | styled primitives: buttons, form controls, feedback, motion helpers |

## Home hero slider

Managed on the **Slider** page in Medusa Admin (backend module `hero`, `GET /store/hero-slides`).
Each slide points to a product, a collection or a category and is shown in the order set there:

- **Product**: name, price and photos. If the product is on presale, a countdown appears by itself:
  to the opening before `starts_at`, to the end (`available_date`) after it.
- **Collection / category**: photos of its newest products; the button opens the filtered catalog.
- Optional per slide: title, text, colour theme (`graphite`, `bone`, `cobalt`, `moss`) or custom
  `#rrggbb` background and text colour (text colour defaults to whichever reads on the background).

Slides whose product, collection or category was deleted are skipped. With no slides configured the
slider is automatic: live presales (soonest deadline first), then the newest products with a photo,
up to 4. Up to 3 images float behind the copy; transparent PNG cut-outs look best.
Code: `buildSlides` in `src/pages/home/slides.js`, `presaleOf` in `src/lib/preorders.js`.

**Presales** are set per variant (Admin → product → variant → Pre-order): the ship date
(`available_date`) and, optionally, the opening (`starts_at`). Before the opening the storefront
shows the countdown and the backend refuses to add the variant to a cart.
Legacy product metadata `presale_starts_at` still drives the countdown, but only `starts_at` is enforced.

**Size chart**: metadata `size_chart` on the product, or on its category for all its products.
Rows are separated by `;` (or new lines), cells by `|`, the first row is the header, e.g.
`Розмір | Груди, см | Довжина, см; S | 96 | 68; M | 102 | 70`.

## Analytics and SEO

| Variable | What |
|---|---|
| `VITE_SITE_URL` | Public URL without a trailing slash. Used for canonical / Open Graph URLs and in `sitemap.xml` / `robots.txt`. |
| `VITE_GA_MEASUREMENT_ID` | GA4 Measurement ID (`G-…`). Empty = Google Analytics is never loaded. |

- **Consent** (`src/lib/analytics.js`, `src/components/ConsentBanner.jsx`): Google Consent Mode v2, everything
  `denied` by default. gtag.js loads only after "Accept"; the choice is kept in `localStorage` (`teoo-consent`)
  and can be changed from the footer ("Cookie settings").
- **Page views** are sent manually on every route change by `<Seo>` (automatic `page_view` is off; this is an SPA).
- **E-commerce events**: `view_item_list` (product grids), `view_item`, `add_to_cart` / `remove_from_cart`
  (`src/lib/cart.jsx`), `begin_checkout`, `add_shipping_info`, `add_payment_info` (checkout), `purchase`
  (confirmation page, once per order). Prices and currency come from Medusa.
- **UTM / source**: GA4 reads `utm_*` from the landing URL; they are also passed to gtag explicitly in case
  consent comes after the visitor has navigated away. With consent, the first visit's `utm_source`,
  `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `referrer`, `landing_page` and `first_visit_at` are kept in
  `localStorage` (`teoo-attribution`) and written into cart `metadata` at the contact step; Medusa copies it to the order.
- **SEO** (`src/lib/seo.jsx`): each page renders `<Seo>` with `<title>`, description, canonical, Open Graph / Twitter
  tags (React 19 hoists them into `<head>`); the product page adds `Product` JSON-LD. Checkout, account, search and
  confirmation are `noindex`. The language is not part of the URL, so there is no `hreflang`.
- **Sitemap**: `npm run build` first runs `npm run sitemap` (`scripts/sitemap.mjs`), which writes `public/sitemap.xml`
  (static pages, collections, products from the Store API) and `public/robots.txt`. If the backend is unreachable,
  the sitemap has the static pages only.
- Limitation: link previews in messengers / social networks come from crawlers that don't run JS, so they always see
  the site-wide defaults in `index.html`, not the product's title and photo. Per-page previews need prerendering or SSR.
