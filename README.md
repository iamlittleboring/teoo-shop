# teoo storefront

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

A full-screen slider driven from Medusa, no backend code needed. Slides, in order:
open and announced presales (soonest deadline first, with a countdown), then products flagged
for the hero (newest first). If nothing is flagged, the newest products with a photo top the
slider up to 4 screens. Up to 3 product images float behind the copy, tilted; transparent PNG cut-outs look best.

**Presales** come from the preorder module on variants: `status = "enabled"` and
`available_date` (presale end / ship date). They join the slider automatically.

**Product metadata** (Admin → product → Metadata), all optional:

| Key | Value | Effect |
|---|---|---|
| `hero` | `true` | Put the product in the slider |
| `hero_theme` | `graphite`, `bone`, `cobalt`, `moss` | Preset palette (default: cycles in this order) |
| `hero_bg` | `#rrggbb` | Custom background, overrides `hero_theme` |
| `hero_ink` | `#rrggbb` | Text colour; by default dark or light, whichever reads on the background |
| `hero_title` | text | Headline instead of the product name |
| `hero_text` | text | One line under the headline |
| `presale_starts_at` | ISO date-time, e.g. `2026-12-05T18:00:00+02:00` | Presale is announced with a countdown to the start and cannot be ordered until then |

Invalid values are ignored. Code: `buildSlides` in `src/lib/hero.js`, `presaleOf` in `src/lib/preorders.js`.

The `presale_starts_at` gate is client-side only: the backend's `complete-preorder` route must also
reject carts whose preorder variants have `metadata.presale_starts_at` in the future.
