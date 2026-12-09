# Backend API, used by the storefront

Everything the frontend reads from or sends to the backend (`teoo-shop-backend`, Medusa v2).
Compiled from the code on 2026-11-18. **[custom]** marks routes that exist only in our backend;
everything else is a standard Medusa Store/Auth API route.

## How it is wired

All calls go through `@medusajs/js-sdk` (v2). The client is created once in
`src/Shared/lib/medusa.js`:

```js
new Medusa({ baseUrl, publishableKey, auth: { type: "jwt", jwtTokenStorageMethod: "local" } })
```

| Setting | Source | Notes |
|---|---|---|
| Backend URL | `VITE_MEDUSA_BACKEND_URL` | Local default `http://127.0.0.1:9000` |
| Publishable key | `VITE_MEDUSA_PUBLISHABLE_KEY` | SDK sends it as `x-publishable-api-key` on every request |
| Region | `VITE_MEDUSA_REGION_ID` | If unset, the app calls `GET /store/regions?limit=1` once and uses the first region. Needed for prices and the cart. |
| Auth | JWT | SDK keeps the token in `localStorage["medusa_auth_token"]` and sends `Authorization: Bearer …` |
| Cart | `localStorage["teoo-shop-cart-id"]` | Cart id between visits |

Call sites live in the `api/` folder of the slice that needs them (for example `src/Entities/ProductCard/api`,
`src/Pages/Checkout/api`, `src/Pages/Account/api`); cart and auth calls are in `src/Shared/lib`.

## Products

| Request | SDK | Purpose |
|---|---|---|
| `GET /store/products?fields=…&limit=100&offset=…&region_id=…` | `store.product.list` | Whole catalog, paged by 100 until everything is loaded. Filtering and sorting happen in the browser. |
| `GET /store/products/:id?fields=…&region_id=…` | `store.product.retrieve` | Product page. List fields plus `*options`, `*variants.options`. |
| `GET /store/meilisearch/products?query=…&fields=…&limit=100&region_id=…` **[custom]** | `client.fetch` | Typo-tolerant search via Meilisearch. On failure the app falls back to filtering the catalog client-side. |

Product fields requested: `*collection, *images, *type, *categories, *variants, *variants.prices,
*variants.calculated_price, +variants.inventory_quantity, +variants.manage_inventory, +thumbnail,
*variants.preorder_variant`. A variant counts as presale when its `preorder_variant.status === "enabled"` and
`available_date` is in the future.
A discount is shown when `calculated_amount < original_amount` (a "Sale" price list in the admin).

## Cart and checkout

| Request | SDK |
|---|---|
| `POST /store/carts` `{region_id}` | `store.cart.create` |
| `GET /store/carts/:id` | `store.cart.retrieve` |
| `POST /store/carts/:id/line-items` `{variant_id, quantity}` | `store.cart.createLineItem` |
| `POST /store/carts/:id/line-items/:line_id` `{quantity}` | `store.cart.updateLineItem` |
| `DELETE /store/carts/:id/line-items/:line_id` | `store.cart.deleteLineItem` (also used to empty the cart) |
| `POST /store/carts/:id/customer` | `store.cart.transferCart`: attaches a guest cart to the customer after sign-in |
| `POST /store/carts/:id` `{email, shipping_address, billing_address}` | `store.cart.update` |
| `GET /store/shipping-options?cart_id=…` | `store.fulfillment.listCartOptions` |
| `POST /store/carts/:id/shipping-methods` `{option_id, data}` | `store.cart.addShippingMethod`; `data` carries the chosen Nova Poshta branch, postomat or courier address |
| `POST` / `DELETE /store/carts/:id/promotions` `{promo_codes}` | promo codes |
| `GET /store/payment-providers?region_id=…` | `store.payment.listPaymentProviders` |
| `POST /store/payment-collections` → `POST /store/payment-collections/:id/payment-sessions` `{provider_id}` | `store.payment.initiatePaymentSession` |
| `POST /store/carts/:id/complete-preorder` **[custom]** | Places the order instead of the standard `/complete`. Safe to repeat; also answers for a completed cart. Returns `{type: "order", order}` or `{type: "cart", error: {type, message}}`, where `error.type` is `payment_not_started`, `payment_pending`, `payment_failed` or `order_failed` (refunded). |

What the frontend expects from the backend:

- **Account carts:** a registered customer's cart answers 401 without their session and 403 to another customer.
- **Payment sessions:** 409 while the cart's mono invoice is paid or being processed.
- **Payment providers:** `pp_plata-by-mono_default`, `pp_cash-on-delivery_default`.
- **mono payments:** the app reads `payment_sessions[0].data.pageUrl` and redirects there.
- **Shipping options** are recognised by `type.code`: `np-warehouse`, `np-postomat`, `np-courier` (Nova Poshta). Checkout shows only these.
- **Cash on delivery:** the frontend shows the order total as due on delivery; Nova Poshta's own fee is not shown.
- **Order confirmation page** does not call the backend: it receives `order` through router `state` right after checkout.

## Nova Poshta [custom]

| Request | Purpose |
|---|---|
| `GET /store/nova-poshta/cities?q=…` | city search |
| `GET /store/nova-poshta/warehouses?city_ref=…&type=…&q=…` | branches or postomats |
| `GET /store/nova-poshta/streets?settlement_ref=…&q=…` | streets for courier delivery |

## Authentication

| Request | SDK |
|---|---|
| `POST /auth/customer/emailpass` `{email, password}` | `auth.login` |
| `POST /auth/customer/emailpass/register` → `POST /store/customers` `{email}` → login | `auth.register` + `store.customer.create` |
| `POST /auth/customer/google` → returns `{location}`, app redirects to Google | `auth.login("customer", "google")` |
| `GET /auth/customer/google/callback?code&state` | `auth.callback` |
| `POST /store/customers/oauth-link` `{email, first_name, last_name}` **[custom]** | First Google sign-in: links to an existing account with the same email or creates one |
| `POST /auth/customer/emailpass/reset-password` `{identifier}` | request a password reset |
| `POST /auth/customer/emailpass/update` `{email, password}` with the token from the email | set a new password |
| (no request) | `auth.logout`: with JWT the SDK only clears the stored token |

## Account

| Request | Purpose |
|---|---|
| `GET /store/customers/me` | current customer (on app start and after sign-in) |
| `POST /store/customers/me` | update profile |
| `GET /store/orders?limit&offset&fields=…` | order history, 5 per page |
| `DELETE /store/customers/me` **[custom]** | delete account |
| `POST /store/customers/verify-email` `{email, token}` **[custom]** | confirm email from the link in the message |
| `GET` / `POST /store/customers/me/email-preferences` **[custom]** | newsletter and reminder subscriptions; `pending: true` means they switch on after the email is confirmed |

## Other services (not Medusa)

- **Hosting:** Cloudflare Workers with static assets (`wrangler.jsonc`), SPA fallback for unknown paths. Headers live in `public/_headers`; `worker/index.js` answers social crawlers on product URLs.

## Notes for a rewrite

- The backend has **custom routes** the storefront needs: `meilisearch/products`, `complete-preorder`,
  `nova-poshta/*` (×3), `oauth-link`, `verify-email`, `DELETE customers/me`,
  `email-preferences` (GET and POST), `customers/me/orders/:id/tracking`, `hero-slides`, `newsletter`.
  A new frontend on stock Medusa will not work without them.
- The catalog is loaded in full and filtered in the browser. Fine for a small catalog;
  for a rewrite, move filtering and sorting to the backend or Meilisearch.
