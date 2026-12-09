# 16x16 storefront

React 19 + Vite storefront for the `teoo-shop-backend` (Medusa v2).

- Styling: styled-components, light / dark / system themes (`src/Shared/config/styles.js`, `src/App/theme.jsx`)
- i18n: i18next, Ukrainian, English, Polish (`src/Shared/config/i18n`)
- Animation: Motion (`motion/react`), respects `prefers-reduced-motion`
- Backend calls: `@medusajs/js-sdk` (`src/Shared/lib/medusa.js`), documented in `docs/backend-api.md`

## Run

```bash
cp .env.example .env   # fill in the publishable key
npm install
npm run dev            # http://127.0.0.1:5173
```

The backend's `STOREFRONT_URL`, `STORE_CORS` and `AUTH_CORS` must include the dev URL:
Google OAuth, mono payments and email links redirect back to it.

## Structure

Feature-Sliced Design. A layer imports only from the layers below it, and other slices only through
their `index.js`. Aliases: `@app`, `@pages`, `@widgets`, `@features`, `@entities`, `@shared`.

| Path | What |
|---|---|
| `src/App` | providers, router, layout, account-link redirects |
| `src/Pages` | home, catalog / search / collection, product, checkout, confirmation, account, legal |
| `src/Widgets` | header, footer, home hero, product grid, image viewer |
| `src/Features` | cart drawer, consent banner, newsletter form, language and theme switches |
| `src/Entities` | product card with the products API, Nova Poshta location picker |
| `src/Shared` | Medusa client, cart / auth / theme providers, analytics, config, i18n, styled primitives, UI kit |

A slice holds `index.js` (its public API), `ui/` (`index.jsx` and `styled.js`) and, when needed, `api/`, `lib/`,
`config/` and `model/`.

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
Code: `buildSlides` in `src/Pages/Home/lib/build-slides.js`, `presaleOf` in `src/Shared/lib/presale.js`.

**Presales** are set per variant (Admin → product → variant → Передзамовлення): the ship date
(`available_date`) and, optionally, the opening (`starts_at`). Before the opening the storefront
shows the countdown and the backend refuses to add the variant to a cart.

**Size chart**: metadata `size_chart` on the product, or on its category for all its products.
Rows are separated by `;` (or new lines), cells by `|`, the first row is the header, e.g.
`Розмір | Груди, см | Довжина, см; S | 96 | 68; M | 102 | 70`.

## Analytics and SEO

| Variable | What |
|---|---|
| `VITE_SITE_URL` | Public URL without a trailing slash. Used for canonical / Open Graph URLs and in `sitemap.xml` / `robots.txt`. |
| `VITE_GA_MEASUREMENT_ID` | GA4 Measurement ID (`G-…`). Empty = Google Analytics is never loaded. |

- **Consent** (`src/Shared/lib/analytics`, `src/Features/ConsentBanner`): Google Consent Mode v2, everything
  `denied` by default. gtag.js loads only after "Accept"; the choice is kept in `localStorage` (`teoo-consent`)
  and can be changed from the footer ("Cookie settings").
- **Page views** are sent manually on every route change by `<Seo>` (automatic `page_view` is off; this is an SPA).
- **E-commerce events**: `view_item_list` (product grids), `view_item`, `add_to_cart` / `remove_from_cart`
  (`src/Shared/lib/cart-provider.jsx`), `begin_checkout`, `add_shipping_info`, `add_payment_info` (checkout), `purchase`
  (confirmation page, once per order). Prices and currency come from Medusa.
- **UTM / source**: GA4 reads `utm_*` from the landing URL; they are also passed to gtag explicitly in case
  consent comes after the visitor has navigated away. With consent, the first visit's `utm_source`,
  `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `referrer`, `landing_page` and `first_visit_at` are kept in
  `localStorage` (`teoo-attribution`) and written into cart `metadata` at the contact step; Medusa copies it to the order.
- **SEO** (`src/Shared/ui/Seo`): each page renders `<Seo>` with `<title>`, description, canonical, Open Graph / Twitter
  tags (React 19 hoists them into `<head>`); the product page adds `Product` JSON-LD. Checkout, account, search and
  confirmation are `noindex`. Each language has its own URL (Ukrainian without a prefix, `/en`, `/pl`;
  see `src/Shared/config/i18n/index.js`), so pages carry `hreflang` links and the sitemap lists every language.
- **Sitemap**: `npm run build` first runs `npm run sitemap` (`scripts/sitemap.mjs`), which writes `public/sitemap.xml`
  (static pages, collections, products from the Store API) and `public/robots.txt`. If the backend is unreachable,
  the sitemap has the static pages only.
- **Link previews**: crawlers of messengers and social networks don't run JS, so `worker/index.js` answers them on
  product URLs with that product's title, description and photo; other pages get the defaults from `index.html`.
