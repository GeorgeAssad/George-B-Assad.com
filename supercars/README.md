# SuperCars storefront (prototype)

A production-shaped storefront prototype for **SuperCars** — car posters on 7 mm board: *pick your car (or type your own) → black or white → size → pay → we print and ship it.*

Everything external is **mocked** (payments, fulfilment, support, email, analytics). One real service is built in but switched off: car pictures for "Your own car" (ElevenLabs). No real money moves, no card data is collected, and no secrets are needed to run or deploy it. See [ARCHITECTURE.md](./ARCHITECTURE.md) for how the mocks are swapped for real services and [INTEGRATIONS.md](./INTEGRATIONS.md) for exactly where each integration plugs in.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · zod · OpenNext for Cloudflare Workers.

## Run it

```bash
cd supercars
npm ci
npm run dev            # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run verify` | lint + typecheck + unit tests + secret scan + code audit + production build + client-bundle scan |
| `npm test` | unit tests (Vitest) |
| `npm run test:e2e` | browser tests (Playwright) against `E2E_BASE_URL` (default `http://localhost:3111`) |
| `npm run cf:build` | build for Cloudflare Workers (`.open-next/`) |
| `npm run cf:preview` | build and run locally in `workerd`, Cloudflare's real runtime |
| `npm run cf:dryrun` | package the Worker without deploying and report its size |
| `npm run headers:write` | regenerate `public/_headers` from `src/config/security-headers.ts` |
| `npm run og` | regenerate the home share image and the browser-tab and phone icons from the logo (needs Chrome) |
| `npm run posters:process` | turn the product pictures into web files (see "Posters") |
| `npm run room:process`, `npm run veil:make` | regenerate the living-room photo and the frosted car from their originals |

### End-to-end tests

```bash
npm run build && PORT=3111 npm start &     # or: npm run dev -- -p 3111
CHROMIUM_PATH=/path/to/chrome npm run test:e2e
```
`CHROMIUM_PATH` defaults to the Chromium preinstalled in the Claude Code cloud environment. To test the Cloudflare runtime instead: `npm run cf:preview` and `E2E_BASE_URL=http://localhost:8787 npm run test:e2e`.

## Deploy to Cloudflare (Git-connected Workers Builds)

This folder is a self-contained Worker project. It does **not** touch any other Worker or file in the repository.

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Import a repository** → select this GitHub repository.
2. **Project name / Worker name:** `supercars` (must match `name` in `wrangler.jsonc`, or the build fails).
3. **Root directory:** `supercars`
4. **Build command:** `npm ci && npm run cf:build`
5. **Deploy command:** `npx wrangler deploy`
6. **Build variables** (Settings → Builds → Variables and secrets; these are public, build-time values):
   - `NEXT_PUBLIC_SITE_URL` = your final public URL (e.g. `https://supercars.<account>.workers.dev`)
   - `NEXT_PUBLIC_APP_ENV` = `production`
   - `NEXT_PUBLIC_ALLOW_INDEXING` = `false` (keep search engines out until launch)
7. Optional runtime secret (recommended on any public deployment): `CHECKOUT_SIGNING_SECRET` — 32+ random characters, so demo checkout sessions cannot be forged. Set it under the Worker's **Settings → Variables and secrets** (or `npx wrangler secret put CHECKOUT_SIGNING_SECRET`). The prototype works without it.
8. Every push to the production branch builds and deploys. Pushes to other branches produce **preview URLs**.

Nothing else is required: no database, KV, R2 or API keys. `NEXT_PUBLIC_SITE_URL` also sets the allowed same-origin for API calls if the site is reached on a hostname other than the one Cloudflare reports.

### Troubleshooting a failed Cloudflare build

| Symptom in the build log | Cause | Fix |
| --- | --- | --- |
| `Could not detect a directory containing static files` at the deploy step | Root directory is `/` and/or Build command is empty, so `wrangler` ran in the repo root (no `wrangler.jsonc` there) | **Settings → Build**: Root directory `supercars`, Build command `npm ci && npm run cf:build`, then **Retry build** |
| The build log shows no `npm ci` / `next build` at all | Build command is `None` | Same as above |
| `ENOENT … package.json` or `Cannot find … supercars` | The branch being built does not contain `supercars/` (e.g. the PR isn't merged) | Merge to the production branch, or change **Git branch** in Build settings |
| `Worker name mismatch` / build refuses to deploy | Dashboard Worker name differs from `name` in `wrangler.jsonc` | Keep the Worker named `supercars` |
| The live site randomly answers `error code: 1102` or `Internal Server Error`, and pages lack the `x-opennext-cache: HIT` header | The built pages were not copied into the Worker's files, so every visit re-renders the page and goes over the per-request CPU limit | Build command must run `npm run cf:build` (it ends with `opennextjs-cloudflare populateCache local`); keep the cache settings in `open-next.config.ts` |

The build settings are stored in the Cloudflare dashboard, **not** in this repository, so changing them requires editing them there.

### Environments

| | Development | Preview | Production |
| --- | --- | --- | --- |
| `APP_ENV` | `development` (`.dev.vars` / `.env.local`) | `preview` (non-production branch builds) | `production` (`wrangler.jsonc` `vars`) |
| Secrets | `.dev.vars` (git-ignored) | Worker secrets (preview) | Worker secrets |
| Providers | all `mock` | all `mock` | all `mock` until real ones exist |

## Pages

Every page exists and has one job. Nothing is said twice: navigation lives only in the header, and a page never carries a second generic "Choose your car" button.

| Page | Job |
| --- | --- |
| `/` | A dark gallery: three posters under lights with the **Choose your car** button, all 32 posters in a swipe row, one poster seen close up as you scroll. Then in daylight: the four sizes on a real living-room wall, the way to "Your own car", a gift section and questions. |
| `/cars` | The 32 posters: search, brand filters and a black/white switch (state in the URL); a card opens the poster's page. A search without a result leads to `/your-car` with the car filled in. |
| `/cars/<slug>` | The product page: front, side and room pictures (tap to enlarge and zoom), black or white, four sizes with prices, **Add to cart**, delivery estimate, the text printed on the poster, and the chosen size on a real wall next to a bank card. On phones an Add to cart bar stays at the bottom. |
| `/your-car` | For a car that is not in the list: brand, full model name, year, colour, notes. The poster beside the form follows every word; "Show me the preview" makes a picture of the car when the picture service is on. Same sizes and prices. `?car=<text>` fills the car in, `?edit=<cart line>` changes a line. |
| `/how-it-works`, `/about` | The four steps, and what the brand stands for, told with our own poster pictures. |
| `/checkout`, `/order/success/<id>`, `/track` | Pay (demo), confirmation, order tracking. |
| `/shipping`, `/privacy`, `/terms`, `/legal` | Required information, linked from a one-line footer. |

Old URLs still work (`next.config.ts`): `/shop` and `/products/*` go to `/cars`, `/create` to `/your-car`, `/credits` to `/legal`, `/returns` to `/shipping`, `/cart` to `/checkout`.

Rules that `tests/e2e/funnel.spec.ts` and `tests/unit/site-structure.test.ts` enforce:

- **Navigation only in the header** — Cars, Your own car, How it works, About, Track order, the light/dark switch and the cart; on phones the same five links sit in one menu. The footer is legal links and chat. No bottom tab bar, no floating chat button.
- **One visible generic "Choose your car" button**: the page's own on Home (the header's appears after it scrolls away), the header's on information pages, none on the car pages, `/your-car` or order confirmation. A header page is linked again only by a breadcrumb, that button, the gift button and the "Make my own car" band.
- **Page lengths are budgeted** per page at 390×844, 768×1024 and 1440×900 in `tests/e2e/funnel.spec.ts`. Home and the car pages are longer selling pages and How it works and About are told in big pictures (the owner's choices); `/track` is one screen. Home's headline, button and posters always fit the first screen; so does a car page's order button.

## Posters

One finished poster per car, in black or white, in 20 × 30, 30 × 40, 40 × 60 or 50 × 70 cm. The list is `photos/posters.json`; sizes and prices are in `src/data/products.ts` (**placeholder prices**: €29 / €39 / €59 / €79, the same for a customer's own car).

To add a car or replace pictures: put them in `<folder>/<Car>/{Black,White}/<Car> - {Black,White} - {1 front,2 side,3 room}.png`, add or edit the entry in `photos/posters.json`, then run `npm run posters:process -- "<folder>"` (`--only <slug>` for one car) and commit `public/posters/**`, `public/og/posters/**` and the list. The large originals stay out of the repository.

## Offers (discounts and free shipping)

Offers are switched on by **adding one line to `src/config/promotions.ts`**, with a start and an end time. They turn themselves on and off at those times; only adding, changing or removing a line needs a deploy (merge to `main`). While no offer runs there is no banner, no countdown and no crossed-out price, and **shipping is the flat €7.90**.

```ts
// 15% off every poster for three hours, with a countdown banner:
{ id: "flash-15", kind: "percent-off", percent: 15, startsAt: "2026-11-28T18:00:00+01:00", endsAt: "2026-11-28T21:00:00+01:00", label: "Flash sale" },
// Free shipping on orders of €80 or more for a weekend (minSubtotal in whole euros; 0 = every order):
{ id: "free-ship-80", kind: "free-shipping", minSubtotal: 80, startsAt: "2026-11-29T00:00:00+01:00", endsAt: "2026-12-01T00:00:00+01:00" },
```

- Times need a UTC offset (`+01:00`, `+02:00`, `Z`). A broken line fails the build with a message naming it, so the live site keeps running the last good version.
- If two discounts overlap the bigger one applies; the lower free-shipping amount applies. Free shipping is measured on the goods total after the discount.
- **The server applies every offer** (`src/server/checkout/pricing.ts`); the pages only display it. A customer who started checkout during an offer keeps that price for the 30-minute checkout session, even if the offer ends meanwhile.
- What customers see: a red announcement bar with a live countdown, offer prices with the old price crossed out, a discount line and a free-shipping progress bar in the cart and at checkout.
- Testing: `NEXT_PUBLIC_PROMOTIONS` (a JSON array of the same shape) adds offers at build time for preview builds and `tests/e2e/offers.spec.ts` (run with `E2E_OFFERS=1` against such a build).

## Your own car: the picture preview

Without a key the page shows the poster's layout with the customer's words and a frosted car in their colour, and says that pictures are not switched on. To switch real pictures on:

1. In ElevenLabs → Developers → API keys, create a key used only by this site and **give it a monthly credit limit**. One preview costs about 63 credits (their own estimate on 2026-12-23).
2. On your computer put `AI_PROVIDER=elevenlabs` and `ELEVENLABS_API_KEY=…` into `supercars/.env.local` (never committed). On the live site they are Worker secrets, set by the owner in Cloudflare.
3. Limits per visitor and per day are `previewStart` and `previewBudget` in `src/server/security/rate-limit.ts`. They are counted per server instance, so the credit limit on the key is the real ceiling.

The final poster is still made by hand from the order: brand, model, year, colour and notes are on the order line.

## Gifts and questions

- **Gift orders:** at checkout, "This order is a gift" adds an optional note (200 characters) and marks the packing slip "no prices". The confirmation page shows the note; public tracking only says "Gift order".
- Shared FAQ answers live in `src/content/faq.ts`. No reviews are shown until there are real ones.

## Languages

Arabic (light Syrian dialect, right to left) is the main language: a first visit always opens in it. The button in the top bar switches to English and back; the choice is kept in the `sc-lang` cookie. The address of a page is the same in both.

- **Words** are in `src/i18n/messages/`, English and Arabic side by side. TypeScript fails if a sentence is missing in Arabic.
- **Pages** live in `src/app/[lang]/` and are built twice. `next.config.ts` rewrites the public address to `/ar/…` or `/en/…` by the cookie.
- **In code:** server pages take `lang` and call `messages(lang)`; browser components call `useI18n()`. Use `ms-`/`me-`/`start-`/`end-` classes, not left and right.
- The printed posters themselves are in English.

## Design

The site uses the Liquid Glass design kit (`src/styles/liquid-glass.css`, kept verbatim) with SuperCars' own values on top (`src/app/globals.css`):

- **Always dark** (`data-theme="dark"` on `<html>`). There is no light theme and no theme switch.
- **One accent colour**, SuperCars red, used for the things you can act on. Prices and body text stay neutral.
- **Glass only on floating chrome**: the header, phone action bars, toasts, drawers and the search bar on Cars. Content sits on solid white (or dark) cards.
- **Wood-slat walls** (`.gallery-dark`) are where posters hang; text to read and forms sit on solid dark surfaces.
- **Motion** (`src/styles/motion.css`): lights, tilt, card-to-page morph, colour sweep, sizes gliding on the real-size wall, one scroll scene, filter glide, fly-to-cart. All of it is CSS and small client components (no animation library, no video), and `prefers-reduced-motion` turns it off.
- **Logo:** `src/config/logo.json` holds the owner's logo as lines; `components/ui/BrandLogo` draws it in the colour of the text around it (black on light, white on dark).
- Type is the system display face (San Francisco on Apple devices, the bundled Inter elsewhere). Tektur is only used for the words on "Your own car" posters.

## Project map

```
src/app/            routes, API routes (all via withApi), error/loading states, sitemap/robots/manifest
src/components/     ui · layout · home · posters · own-car · sell · showroom · motion · offers · cart · checkout · orders · support
src/domain/         pure types, split by concern (catalog · poster · customer · cart · order · fulfillment · support)
photos/             posters.json, the list of the 32 posters
src/data/           demo data only — read via repositories, never imported by UI (enforced by ESLint)
src/server/         repositories · services (contracts + mocks + factory) · checkout · security
src/lib/            validation (zod), print-spec, timeline, cart store, analytics
src/config/         env (server-only), site, nav, security headers
scripts/            secret + bundle scanners, code audit, picture tools
tests/              unit (Vitest) and e2e (Playwright)
```
