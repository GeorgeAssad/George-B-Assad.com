# Architecture

This document is the reference for extending the SuperCars storefront. It describes how the prototype is put together, what is real versus mocked, the security model, and **where each future integration plugs in**. For per-vendor steps see [INTEGRATIONS.md](./INTEGRATIONS.md).

## 1. The core idea

```
A CAR (one of 32 finished posters, or a description)  +  BLACK or WHITE  +  A SIZE   =   ONE POSTER
```

Business flow this is built for:

```
Customer → Website → Order → Poster made → Print / Fulfilment → Customer
```

Today the middle stages are simulated behind interfaces so the customer experience is complete and the real services can be dropped in without rebuilding it.

## 2. Layers and dependency rules

```
 src/app, src/components      UI. Server Components by default; "use client" only where interaction needs it.
        │  reads data via ↓ (server) or via API routes (client)
 src/server/repositories      Data access interfaces + local demo implementations.
 src/server/services          Provider contracts (payment, car pictures, fulfilment, support) + mocks + factory.
 src/server/checkout          Authoritative pricing, checkout orchestration.
 src/server/security          withApi wrapper, rate limiting, origin check, HMAC, redacting logger.
        │
 src/domain                   Pure types. No behaviour, no data, no imports from other layers.
 src/data                     Demo data. Imported ONLY by src/server/repositories/local.
 src/lib, src/config          Shared pure helpers and configuration.
```

Rules enforced by tooling, not convention:

- **ESLint** forbids `src/app` and `src/components` from importing `@/data/*`, and forbids client code (`components`, `lib`) from importing `@/server/services` or `@/config/env`.
- **`npm run audit:code`** fails on `innerHTML`, `eval`, `document.write`, `javascript:` URLs, `window.open`, location assignment, unexpected `process.env` reads, client components importing server modules, and `target="_blank"` without `rel="noopener"`. `dangerouslySetInnerHTML` is allowed in exactly one file (a constant theme bootstrap string).
- **Unit tests** keep `public/_headers` in sync with the security-header source of truth.

## 3. Data architecture

Domain types are split so concerns never merge into one giant object:

| File | Contents |
| --- | --- |
| `domain/catalog.ts` | `PosterSize`, `Product`, `ProductVariant` |
| `domain/poster.ts` | `ReadyPoster`, `PosterColour`, `CarBrief` (a car in the customer's words) |
| `domain/customer.ts` | `Customer`, `Address` (personal data — never logged) |
| `domain/cart.ts` | `ReadyCartItem`, `OwnCarCartItem`, `Cart`, `CartQuote` (references only, never prices) |
| `domain/order.ts` | `Order`, `OrderItem`, `Payment`, `PublicOrderView`, timeline (server-authored) |
| `domain/fulfillment.ts` | `Shipment`, fulfilment order inputs |
| `domain/money.ts` | `Money` — integer minor units (cents) only |

**Repositories** (`server/repositories/types.ts`): `PosterRepository`, `ProductRepository`, `OrderRepository`, `CustomerRepository`. `local/` implements them over `src/data/*`. To move to PostgreSQL / Supabase / D1, implement the same interfaces and return them from `getRepositories()` — no page or component changes.

**Prototype persistence.** Workers isolates do not share memory, so order/customer writes to the local repository live per isolate only. To keep the demo flow reliable the confirmation page also reads the order the server just created from the browser's `localStorage` (schema re-validated on every read). `/track` asks the server first, then falls back to that local copy. This is display-only and is **the** thing to replace with real persistence: implement `OrderRepository` against a database and delete `lib/order-store.ts`.

## 4. Pictures

- **The 32 posters** are finished pictures (`public/posters/<slug>`), made from the owner's originals by `npm run posters:process`: AVIF with a WebP fallback, several widths, fixed dimensions.
- **A customer's own car** is drawn by `components/posters/OwnPoster` as an SVG with the approved print layout (`lib/poster-layout.ts`, 100 px = 1 cm). Customer text is React text inside SVG `<text>` (escaped), capped by validation and shrunk to fit. The car is a frosted shape tinted with the paint colour until a real picture arrives.
- **The picture** comes from `CarPreviewProvider` (INTEGRATIONS). The browser holds only a signed, expiring token; the key and the provider's address stay on the server.
- **Real size** (`components/posters/RoomSize`) places posters on a measured living-room photo with one scale for everything in it.
- **Print files** are not previews: `lib/print-spec.ts` gives their size (40 × 60 cm = 4100 × 6100 px with bleed).

## 5. Service boundaries

`server/services/contracts/*` define what the app needs; `mock/*` implement all of them and `elevenlabs/*` the car pictures; `services/index.ts` is the single place a provider is chosen (from `*_PROVIDER` env vars).

| Contract | Methods | Mock |
| --- | --- | --- |
| `PaymentProvider` | `createCheckoutSession`, `verifyPayment`, `getPaymentStatus` | HMAC-signed stateless sessions |
| `CarPreviewProvider` | `start`, `status`, `image` | no picture: the page shows the layout |
| `FulfillmentProvider` | `createOrder`, `getOrderStatus`, `getShipment`, `cancelOrder` | demo orders enter "design" |
| `SupportProvider` | `answerCustomer`, `getOrderStatus`, `getProductInfo`, `getTracking`, `createSupportTicket`, `escalateToHuman` | rule-based over demo data |
| `AnalyticsProvider` (client) | `track(event, props)` | dev-console only |

**Fail closed:** selecting a provider that has no implementation (`PAYMENT_PROVIDER=stripe` today) throws at first use rather than half-working. A future integration can therefore never execute by accident.

## 6. Checkout and the price-trust boundary

```
Browser                              Server
  cart = references only  ───────►   POST /api/cart/quote      → priced from catalog
  (product, size, colour,
   car or description, quantity)
  form (customer + address) ─────►   POST /api/checkout/session
                                       validate (strict) → price → PaymentProvider.createCheckoutSession
                            ◄─────    { sessionId, orderId, totals }   (no secrets, no card data)
  "DEMO PAYMENT" ───────────────►    POST /api/checkout/demo-confirm
                                       verifyPayment(session) → re-price → cart-hash match → create order
                            ◄─────    { order }
```

Guarantees, each covered by a unit test and/or a live probe:

- **No client price exists.** Every request schema is `.strict()`: a `price`, `total`, `paymentStatus`, `userId`, … field is rejected with 422, not ignored. Prices come from `data/products.ts` (later: the database) via `server/checkout/pricing.ts`.
- **Offers are server-side too.** `server/checkout/pricing.ts` applies the offer schedule (`config/promotions.ts`, evaluated by `lib/promotions.ts`) at a given time: a percent-off discount on the goods and free shipping above an amount. The checkout session carries the time it was priced (`pricedAt`, signed with the rest of the session), and confirmation re-prices at that time, so an offer that ends mid-checkout is honoured for the session's 30-minute life and never longer. The browser only *displays* offers (`lib/use-offers.ts` switches them on and off at the exact start and end times).
- **Gift orders** (`gift.note`) are validated like poster text, bound into the cart hash, stored on the order, passed to fulfilment as a no-prices packing slip, and kept out of the public tracking view.
- **A session is bound to the exact cart.** The signed session embeds a hash of the priced cart + destination country; confirming a different cart returns 409 `cart_changed`.
- **Sessions cannot be forged or replayed after expiry** (HMAC-SHA-256, 30 min TTL). The fallback signing key is a clearly labelled *public demo constant*: forging a demo session can only create a demo order. Set `CHECKOUT_SIGNING_SECRET` to remove even that.
- **Order owner, payment status, fulfilment status, shipping amount** are all set on the server. `mode` is `"demo"` whenever the mock payment provider is active.
- **Shipping destinations** are enforced on the server; the country `<select>` is only a convenience.
- **No card data anywhere.** There are no card inputs; an e2e test asserts none exist on `/checkout`.

Future real payment flow: `createCheckoutSession` returns a hosted-checkout URL; the provider's **signed webhook** (a new `POST /api/webhooks/payment` route that verifies the signature) creates the order. `demo-confirm` answers 404 when the active provider is not `mock`.

## 7. Security model

**Secrets.** None are needed to run. Real ones will live in Cloudflare Worker secrets (and `.dev.vars` locally, git-ignored), be read only in `config/env.ts` / a provider implementation, and never reach the client. `.env.example` lists placeholders with empty values. `npm run check:secrets` scans tracked files; `npm run check:bundle` scans everything a browser can download (`.next/static`, `.open-next/assets`) for key patterns, server-secret variable names, and server-only strings. Only `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_APP_ENV`, `NEXT_PUBLIC_ALLOW_INDEXING` are public.

**API wrapper (`withApi`).** Every route: method check → same-origin check (Origin, falling back to `Sec-Fetch-Site`; non-browser clients without either are rejected on POST) → per-client rate limit → `application/json` required → streamed body-size cap → strict zod validation → handler → sanitized error envelope with a request id. Stack traces and messages from unexpected errors never reach the client; logs go through a redacting logger (keys like email, name, address, token, card are replaced; strings truncated).

**Rate limiting.** `RateLimiter` interface + in-memory sliding windows keyed by `CF-Connecting-IP`. Policies in `rate-limit.ts` (checkout, lookup, support, quote, preview). Starting a picture is the tightest (per minute and day, plus one budget for everybody) because it is the expensive endpoint. The in-memory limiter is **per isolate and therefore best-effort**; production should bind Cloudflare's Rate Limiting API or a Durable Object behind the same interface. The hard ceiling for paid pictures is the credit limit on the provider key.

**XSS / injection.** No HTML injection: the audit forbids the dangerous APIs. Customer text is validated (allow-listed characters, length caps, control/bidi characters stripped) and only ever rendered as escaped text. Query params and URL fragments that select catalog entries are checked against the catalog. localStorage (cart, orders) is treated as untrusted and re-validated with zod.

**Headers** (`src/config/security-headers.ts` → `next.config.ts` for pages/API, `public/_headers` for static assets): CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, COOP/CORP, plus immutable caching for fingerprinted assets.

> **Known, deliberate CSP trade-off:** `script-src 'unsafe-inline'` (and `style-src 'unsafe-inline'`). Next.js emits inline hydration scripts on statically cached pages, where per-request nonces are impossible. Mitigations: no third-party scripts at all, no HTML injection (audited), `connect-src`/`form-action`/`base-uri` locked to `'self'`, `object-src 'none'`, `frame-ancestors 'none'`. Upgrade path: nonce-based CSP once pages are rendered dynamically, or Next.js SRI. Track this before adding *any* third-party script.

**Privacy.** Public order lookup returns a reduced view (no name, email, phone or street address). Unknown orders return one generic 404. Production should additionally require the order email to look up an order (order numbers are guessable in the prototype's seeded set).

**Indexing.** `robots.txt` disallows everything and pages send `noindex` unless `NEXT_PUBLIC_ALLOW_INDEXING=true`.

## 8. Frontend

- **Structure:** each page has one job (README, "Pages"). Navigation is in the header only (`config/nav.ts` `primaryNav` feeds both the desktop bar and the phone menu); the footer is legal links; one generic "Choose your car" button per page (`lib/layout-rules.ts`).
- **Design system:** the Liquid Glass kit is imported verbatim (`src/styles/liquid-glass.css`) into Tailwind's components layer; `src/app/globals.css` sets the brand values on top and the site's own small set of classes (`.container-x`, `.h-display` with `.h-hero/.h-page/.h-section`, `.lead`, `.spec`, `.card`, `.btn*`, `.field`, `.glass`, `.proof`, `.icon-tile`, `.ticks`); `src/styles/motion.css` holds the dark gallery wall (`.gallery-dark.scope-dark`), boards, lights and every animation. The site tokens (`--bg`, `--surface`, `--fg`, `--red`, …) are declared on `:root` and `.scope-dark`, so components follow the theme and a local dark scope.
- Server Components by default; client components only for the product page, the own-car page, cart, search/filter, checkout, tracking, chat, dialogs.
- **State:** cart is an external store (`useSyncExternalStore`) with zod-validated localStorage; dialogs use native `<dialog>` (focus trap, Esc, inert background); the car filters use the URL query string as the single source of truth.
- **Accessibility:** semantic landmarks, skip link, visible focus ring, real radio inputs for selectable cards, labelled inputs with `aria-invalid`/`aria-describedby`, error summaries with focus management, `prefers-reduced-motion` honoured, axe (WCAG 2.1 A/AA) clean in dark and light themes.
- **Performance:** pre-rendered pages, code-split dialogs, self-hosted variable fonts, pre-generated AVIF/WebP poster pictures with explicit dimensions (only the first ones are eager), entrance effects that move but never start invisible, immutable caching for fingerprinted assets.
- **Admin:** no admin UI is included. Future admin should be a separate route group/app with its own auth; it must not import from `components/*` and public components must never import admin code.

## 9. Environment variables

| Variable | Scope | Purpose |
| --- | --- | --- |
| `APP_ENV` | server | `development` / `preview` / `production` |
| `NEXT_PUBLIC_SITE_URL` | public, build | canonical origin, metadata, sitemap, extra allowed origin |
| `NEXT_PUBLIC_APP_ENV` | public, build | environment label |
| `NEXT_PUBLIC_ALLOW_INDEXING` | public, build | `true` only for the real launch |
| `PAYMENT_PROVIDER` / `AI_PROVIDER` / `FULFILLMENT_PROVIDER` / `SUPPORT_PROVIDER` | server | provider selection (`mock`; `AI_PROVIDER` also has `elevenlabs`) |
| `ELEVENLABS_API_KEY` | server secret | car pictures; required with `AI_PROVIDER=elevenlabs` |
| `CHECKOUT_SIGNING_SECRET` | server secret | signs demo sessions (optional, ≥ 32 chars) |
| `DATABASE_URL`, `PAYMENT_SECRET_KEY`, `PAYMENT_WEBHOOK_SECRET`, `FULFILLMENT_API_KEY`, `EMAIL_API_KEY` | server secrets | **placeholders — not read by any code yet** |

## 10. Cloudflare

- `wrangler.jsonc`: Worker `supercars`, `main: .open-next/worker.js`, static assets binding, `nodejs_compat`, observability on, no routes/domains configured.
- Build: `opennextjs-cloudflare build` (adapts `next build` output). Verified locally by running the built Worker in `workerd` via `wrangler dev` and running the full e2e suite against it.
- Static assets (`.open-next/assets`) are served by Workers Assets and never invoke the Worker; that is why security headers are duplicated into `public/_headers`.
- Size: the Worker script is ~7.9 MiB raw / **~1.5 MiB gzipped**, under the 3 MiB compressed limit of the Workers Free plan (`npm run cf:dryrun` reports it). Static assets (72 files, 3.2 MB) are uploaded separately and do not count toward that limit.
- Alternatives considered: Cloudflare's own `vinext` (Vite reimplementation of Next) is newer and less proven for a store with server routes; if OpenNext ever blocks an upgrade it is the fallback path.
- Bindings for later (KV / D1 / R2 / Rate Limiting / Queues) are added to `wrangler.jsonc` and read in the repository / provider implementations only.

## 11. Where each future integration goes

See [INTEGRATIONS.md](./INTEGRATIONS.md). In one line each: **payments** → `services/stripe/…` + webhook route; **car pictures** → `services/elevenlabs/…` (built); **fulfilment** → `services/prodigi/…`; **email** → new `NotificationProvider`; **support agent** → `SupportProvider`; **storage/CDN** → R2; **analytics** → `AnalyticsProvider` registered in `lib/analytics/index.ts`; **database** → `Repositories` returned from `getRepositories()`.

## 12. Intentionally prototype-only

- Payment is a simulation; no provider, no webhook, no card handling.
- Orders are not durable (per-isolate memory + browser localStorage).
- In-memory rate limiting (per isolate).
- Public order lookup takes an order number only.
- Prices, shipping rates, delivery estimates and legal text are placeholders.
- `script-src 'unsafe-inline'` (see §7).
