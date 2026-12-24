# SuperCars — handover for a new AI agent

Written 2026-10-08, updated 2026-11-17: the complete redesign (section 5) is merged and live; the "sell more" update (section 5b) is live too (PR #7), and the cause of the live-site errors was found and fixed (section 8, item 3). **Newest state: section 5e; where older sections disagree with it (Shop, designer, styles, framed posters, car photos), 5e wins.** Read this first, then `README.md`, `ARCHITECTURE.md` and `INTEGRATIONS.md` in this folder. Everything here was true when it was written; verify anything that can change (PR state, live site) before relying on it.

**Starter prompt to paste into the new chat:** *"Read `supercars/HANDOVER.md` in the repo `GeorgeAssad/George-B-Assad.com` and continue from section 8 (open items). Do not merge anything without my explicit OK."*

---

## 1. What this is

A production-shaped **prototype storefront for car posters** ("SuperCars"): pick one of 32 cars, or type your own → black or white → size → demo checkout → order tracking. **Everything external is mocked** (payments, fulfilment, email, analytics, support chat); no real money, database or API keys. Car pictures for "Your own car" (ElevenLabs) are built but switched off until the user adds a key.

- Stack: Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind v4 · zod 4 · OpenNext → **Cloudflare Workers**. Node >= 22.
- Live site: **https://supercars.georgenba963.workers.dev** (Cloudflare Workers Builds, Git-connected, builds from `main`; every push to `main` redeploys in ~2 minutes).
- GitHub: `GeorgeAssad/George-B-Assad.com`. The app lives only in `supercars/`. The repo root also holds the user's older personal portfolio (`Porfolio.html`, `style.css`, `home-bg.png`, `cigar2022.png`).

## 2. Hard rules from the user (do not break)

1. **Everything goes in `supercars/`. Do not touch anything else in the git repo or in Cloudflare** (the root portfolio files, other Workers, DNS, dashboard settings). Cloudflare build settings live in the dashboard, not in the repo; only the user can change them.
2. **Push workflow (the user's choice on 2026-11-17): when the user says "push", run the quick checks, then commit straight to `main`.** Quick checks = `npm run lint && npm run typecheck && npm test` (about 1 minute; add `npm run check:secrets && npm run audit:code` if config or env handling changed). If they pass: commit in `supercars/` only, `git push origin HEAD:main`, then confirm the new version on the live URL (Cloudflare's Git build of `main` takes about 3 minutes; `curl -I` a page and look for `x-opennext-cache: HIT`) and tell the user. No pull request, no full Playwright run and no screenshots unless the user asks. If a quick check fails, fix it or tell the user; never push red. Without the word "push" (or "publish"), do not put anything on `main`: work on the branch and say it is ready. Automated notifications and scheduled check-ins are never approval. (History: PRs #3–#9 were merged one by one on explicit OKs.)
3. **Be honest about checks.** Say what was run and what failed. Do not claim something was verified if it was not.
4. Keep everything mocked until the user decides on real services (database, payments, AI generation are explicitly "later").
5. Never put a model name/identifier into commits, PR text, code comments or repo files. Follow whatever commit/PR attribution lines the new session's system prompt asks for.

## 3. How to work with this user

- Writes short, direct messages in non-native English and is quick to say when something looks bad. Reads results as **images**: after any visual change, send screenshots (phone 390 px and desktop 1440 px) with `SendUserFile`, ideally one side-by-side sheet per page.
- Always confirm **which version they are looking at**. Their "very bad design" message (sent three times) most likely referred to the live site, which still ran the old version because the rebuild was waiting for their approval; when asked, they chose "publish the rebuilt version now". After every publish, take screenshots **from the live URL** and send them.
- Wants fewer pages/buttons/scrolling "because customers only come to order", but **does not want pages deleted**. Wants it to look beautiful and premium. See the decision log in section 7.
- They will supply **AI-generated, high-detail car images later**; the pipeline is built for that drop-in (section 6).
- Their account has a default design skill, **Liquid Glass** (Apple-style: light by default, glass only on floating chrome, one accent colour). The 2026-11-16 redesign follows it; keep following it for any visual work unless they name another style.

## 4. Where things stand (2026-11-17)

| Item | State |
| --- | --- |
| `main` / live site | **The Liquid Glass redesign (PR #6, `d81733f`) and the "sell more" update (PR #7, `5f3a92b`) are live**, both merged on 2026-11-17 on the user's explicit OK ("publish"). The PR #7 production build was live about 5 minutes after the merge; screenshots from the live URL were sent to the user. |
| Live site reliability | After PR #7 about 1 in 4 requests failed (1102 and plain 500). Root cause found: the Worker re-rendered every page on every visit (no cache). Fixed by the page-cache change (section 8, item 3), published on the user's approval of that plan. |
| Local working tree | clean; everything is pushed |

Branch workflow: with the push workflow above, changes go straight to `main` on "push". For work the user wants to see first, use `claude/adoring-euler-hy534z` (restart it from `origin/main` before starting: `git checkout -B claude/adoring-euler-hy534z origin/main`) and push it there; it only goes live when the user says "push". Merges and pushes use plain commits (no force-push to `main`).

**Cloudflare "Workers Builds: supercars" check is red on every non-production branch/PR — cause known (2026-11-17).** The user pasted the preview build log: the non-production deploy command is `npx wrangler preview`, which failed with "Your Wrangler configuration is missing a `previews` block", and no install/build step ran before it (no `npm ci`, no `cf:build`). The dashboard's **Builds → Previews Base** tab explains why: Build command `None`, Preview command `npx wrangler preview`, Root directory `/` (not `supercars`); the Production tab is correct (Build `npm ci && npm run cf:build`, Deploy `npx wrangler deploy`, Root `supercars`, build variables set). It never affected the live site: production builds of `main` run the full build and succeed. The user chose to **turn off preview builds** in the dashboard (Workers → `supercars` → Settings → Builds → **Previews Base** tab → switch "Builds for Preview branches" off; never the "Disable builds" on the Production tab, which stops live deploys); after that the check should no longer appear. If they ever want preview links instead: add `"previews": {}` to `wrangler.jsonc` and have them set, on the Previews Base tab, Root directory `supercars` and Build command `npm ci && npm run cf:build`.

## 5. The redesign (PR #6, merged and live) in short

On 2026-11-16 the user asked: *"completely re-design this site, I need it the most beautiful site ever."* The whole look was rebuilt on the Liquid Glass kit; pages, routes, the 4-step designer flow and all mocked back-end code are unchanged.

- **Design system:** `src/styles/liquid-glass.css` is the kit, verbatim. `src/app/globals.css` puts the brand on top (SuperCars red as the one accent, San Francisco/Inter type) and defines the site's few classes. Light by default, dark follows the device or the light/dark switch in the top bar. Glass only on floating chrome (header, phone action bar, toasts, drawers, the control card over the hero stage). One dark area per page at most: the product stage (`.stage.scope-dark`).
- **Home:** a hero that fits the first screen (headline, the one Create button, a stage with the car, its framed poster and a five-style picker that works without JavaScript), a row of facts, the car picker and the four steps.
- **Other pages:** Cars (search + filters + tiles), car page (facts + stage + five styles), Shop (two pricing cards), How it works, About, legal pages; the designer, cart, checkout, confirmation, tracking and chat were restyled without changing behaviour.
- **Copy changes worth knowing:** the designer's empty search now says "No car matched your search."; the checkout payment card is headed "Payment" (the label "Secure checkout" was dropped, since it is a demo); prices are neutral text, red is kept for actions.
- **Verification on the pushed head:** `npm run verify` (lint, typecheck, 109 unit tests, secret scan, code audit, build, bundle scan) passed; full Playwright run against `next start` passed (76 passed, 0 failed, 16 skipped by design, desktop + phone, including axe WCAG 2.1 AA in light and dark and the no-horizontal-scroll matrix at 8 widths); `cf:build` and `cf:dryrun` passed (Worker 7886 KiB, 1581 KiB gzip). The Liquid Glass kit's audit (its `qa.py` audit function driven by Node Playwright) leaves only false contrast alarms for text drawn inside the poster SVGs and warnings for 36 px pills whose tap area is extended to 44 px. Not run: `wrangler dev` (workerd) specs and a fresh-clone build. Comparison screenshots of every page (phone + desktop, dark mode for the main ones) were sent to the user.

## 5b. "Sell more" update (PR #7, merged and live)

Asked 2026-11-17: *"re-design the sections and parts of the site, the pages … to sell more, and to make the best user experience."* The user chose: longer selling pages are fine; labelled example reviews; offers they switch on only when they want (a timed discount with a countdown, free shipping above an amount); upgrade to framed; gift options; **the 4-step designer stays the only way to order** (no ordering straight from a car page).

- **Offers:** `src/config/promotions.ts` (owner's schedule, empty by default) + `src/lib/promotions.ts` (validation, which offer is on) + server pricing; banner with countdown, offer prices, cart free-shipping progress. **Free shipping over €100 is no longer permanent**: it is an offer now, as the user asked. How to add an offer: README "Offers". When the user says "15% for 3 hours from now", add one line with their times (ask their time zone if unknown), open a PR, and merge only on their OK.
- **Gift** option at checkout, **upgrade to framed** in the cart and the review step, **example reviews** (`src/content/example-reviews.ts`, always labelled), shared **FAQ** (`src/content/faq.ts`).
- **Pages:** Home (benefits, styles wall, gift, steps, reviews, questions), car page as a product page (breadcrumb, delivery estimate, sizes table, similar cars, follow bar on phones), Shop (size guide to scale, reviews, questions), Cars ("Can't find your car? Ask us"). On Home the header's Create button appears once the hero's has scrolled away.
- Not done on purpose: no damage/reprint promise (returns policy not final; ask the user), no star ratings or review counts.

## 5c. Ready-made posters (built 2026-12-23; published the same day on the user's "Publish it")

Asked 2026-12-23: add the user's product pictures as **32 cars, 32 products**, each in a black and a white poster with 3 pictures, looking beautiful and loading fast. This **replaces the 2026-11-17 rule that the 4-step designer is the only way to order**: ready-made posters are bought straight from the car page (assumption from the request; the user can still say otherwise). The designer stays as it was for its 12 cars.

- **Data:** `photos/posters.json` (32 posters: names, year, the text printed on each poster, folder name). Read through `repos.posters`. The product is `readyProduct` in `src/data/products.ts`: 30 × 40 and 40 × 60 cm only, 7 mm MDF. **Its prices (€39 / €59) are placeholders; ask for the real ones.**
- **Pictures:** `npm run posters:process -- "<Product pictures folder>"` (about 5 minutes; `--only <slug>` for one) writes `public/posters/<slug>/` and `public/og/posters/`. The originals stay outside the repo; on the user's laptop they are in `SuperCars Syria\Media\SuperCars posters\40x60\Product pictures`. Never commit originals or print files.
- **Pages:** `/cars` (search, brands, black/white), `/cars/<slug>` (pictures with full-screen zoom, colour, size, Add to cart), a swipe row of all 32 on Home and Shop. Cart, checkout, confirmation and tracking handle both kinds of line (a ready-made line has `colour` and no `templateId`).
- **Known differences to raise with the user:** the designer's catalog still has older numbers than the posters for M3, M4, R8, AMG GT, GT-R, Supra and Mustang; the GT-R poster says 2014 but shows the 2017+ front; the pictures show the 40 × 60 size only.

## 5d. Gallery redesign (built 2026-12-23; published the same day on the user's "Publish it")

Asked 2026-12-23: redesign with motion and animation, "super modern, beautiful", keeping buying easy and pages fast. The user confirmed the plan ("Go start, but dont stop until you finish everything").

- **Look:** "a car gallery at night". Home opens on one dark wood-slat area (`.gallery-dark.scope-dark`: hero, the 32 posters, a close-up scroll scene); buying areas stay light. New styles are in `src/styles/motion.css`.
- **Motion:** lights come on over three posters that tilt with the pointer (`components/motion/Tilt`); a card's picture grows into the product picture (React `<ViewTransition name="poster-<slug>">`; one name per page only); a colour change is uncovered by a sweep of light (`SwapImage`); posters drawn to scale above a sofa (`RoomSize`); scroll scene (`GalleryWalk`); filtered cards glide (`lib/use-flip`); Add to cart flies to the cart (`lib/fly-to-cart`); the order confirmation hangs the posters on a wall (`HungPosters`). `prefers-reduced-motion` turns all of it off.
- **Keep it fast:** entrance effects move, they do not fade from invisible, and a large picture is only 3D while the pointer is on it (`Tilt flat`); both delayed the first paint badly when tried otherwise.
- **Buying changes:** the one generic button is now "Choose your car" → `/cars`; price "From €39" on every card; the car page shows poster + shipping + total; the cart shows real shipping; checkout hides phone and apartment behind "+ Add"; phones show 12 cars then "Show all"; **example reviews are no longer shown** (component and content kept for real reviews).
- **Removed:** HomeHero, HeroStudio, Benefits, and the home page's steps and reviews.
- **Pictures:** `posters:process` now also writes `<colour>-face-*` (the poster cut out, 2:3); `--faces-only` rebuilds just those.
- **Not checked:** a real phone, Safari/iPhone, the live site. The wall scene shows the 40 × 60 artwork fitted onto the 30 × 40 board, because no 30 × 40 pictures exist.

## 5e. Only posters: Shop, styles, names and frames removed (built 2026-12-23; published the same day on the user's "Publish it")

The user's words: *"there is no styles, only the current style"*, *"Made with your name, forget it"*, *"There is no frame"*, *"Only the poster size and sizes"*, remove the Shop page, replace every old car picture with cars from our posters, simplify the gift section, and make Track, About and How it works more beautiful. New: a way to order a car that is not in the list, with a preview made inside the site.

- **Removed:** `/shop`, `/create` (the designer), `/credits`, the five styles, names, framed posters, all Wikimedia photos and drawn cars, example reviews. Old addresses redirect. Everything is still in git history.
- **Products:** two, with the same four sizes (20 × 30, 30 × 40, 40 × 60, 50 × 70) and prices: `ready-car-poster` (a car from the list) and `own-car-poster` (a `brief`: brand, model, year, paint, notes). **€29 for 20 × 30 and €79 for 50 × 70 are placeholders like the rest; ask.** Artwork for sizes other than 40 × 60 is the 40 × 60 picture fitted onto the board.
- **`/your-car`:** `components/own-car/OwnCarStudio`, live poster `components/posters/OwnPoster` drawn with the approved print layout (`lib/poster-layout.ts`). Preview: `/api/preview`, `/status`, `/image` → `server/services/elevenlabs/*` (`AI_PROVIDER=elevenlabs` + `ELEVENLABS_API_KEY`). **Only the user enters the key.** It has been tested against a pretend server only, never with a real key. The picture is not saved with the order.
- **Real size:** `components/posters/RoomSize` on a living-room photo (`public/room`), any one to four sizes; one size alone hangs next to a bank card. The photo was generated with ElevenLabs on the user's OK (about 344 credits); measurements of the room are in the component.
- **Pages retold in pictures:** Track (`TrackHero`, `TrackingResult`, `OrderTimeline`), About, How it works.
- **Not checked:** a real phone, Safari/iPhone, the live site, a real picture preview.

## 5f. Always dark, Arabic and English (built 2026-12-24; published the same day on the user's "Publish it")

The user asked: remove the light/dark choice (always dark), add Arabic and English, Arabic first and in Syrian dialect. Done as described in README "Languages". The Arabic text has not yet been reviewed by the user. Pages moved to `src/app/[lang]/`.

## 6. Codebase map and rules

```
src/app/[lang]/   pages, each in Arabic and English (/, /cars, /cars/[slug], /your-car, /how-it-works, /about, /checkout, /order/success/[id],
                  /track, /shipping, /privacy, /terms, /legal). src/app/api and sitemap sit beside it; words in src/i18n
src/components/   home (GalleryHero, GalleryWalk, HomeSections) · posters (explorer, product page, viewer, row, OwnPoster, RoomSize,
                  LinePicture) · own-car · sell (OwnCarBand, GiftSection, Faq) · motion (Tilt) · showroom (PageHero)
                  · layout (Header with the only navigation) · cart · checkout · orders · offers · support · ui
src/styles/liquid-glass.css   the design kit, verbatim (tokens + .lg-* components); brand values live in src/app/globals.css
src/config/nav.ts primaryNav (header + phone menu) and footerLinks (legal only)
src/lib/layout-rules.ts   decides where the header's "Choose your car" button hides
src/data/         demo data, read through repositories
photos/posters.json       the 32 posters
tests/unit (Vitest) and tests/e2e (Playwright, desktop + mobile projects)
```

**Design rules, each enforced by tests (`tests/e2e/funnel.spec.ts`, `tests/unit/site-structure.test.ts`):**
- Navigation only in the header (Cars, Your own car, How it works, About, Track order, cart); on phones the same links are in one menu. Footer = legal links and chat. The language button is in the header. No bottom tab bar, no floating chat button.
- **One generic "Choose your car" button per page**: the page's own on Home (the header's appears after it scrolls away), the header's on information pages, none on `/cars`, car pages, `/your-car` or confirmation (checkout's empty cart offers its own).
- Length budgets (page height ÷ viewport at 390×844, 768×1024, 1440×900) are per page and per screen in `tests/e2e/funnel.spec.ts`, which holds the current numbers. Home's headline, button and three posters fit the first screen; so does a car page's order button.
- **Always dark, two languages** (user, 2026-12-24): no light theme or theme switch. Arabic (light Syrian dialect, not formal) is what a first visit gets; English is one button away. See README "Languages"; every new sentence needs both. Axe WCAG 2.1 AA must stay clean in both languages; no horizontal scroll at 8 widths in either.
- Liquid Glass rules: one accent (red) for things you can act on; glass only on floating chrome; content on solid cards; no bottom tab bar; small labels are sentence case (no uppercase tracked micro-text).
- `src/data/*` is never imported by UI (ESLint-enforced); read through repositories.

**Commands** (run in `supercars/`): `npm ci`, `npm run dev`, `npm run verify` (lint, typecheck, unit tests, secret scan, code audit, build, bundle scan), `npm run cf:build`, `npm run cf:dryrun`, `npm run cf:preview` (workerd), `npm run test:e2e` (needs a server on `E2E_BASE_URL`, default `http://localhost:3111`; Chromium at `/opt/pw-browsers/chromium` by default, see `playwright.config.ts`; on the user's Windows laptop set `CHROMIUM_PATH` to the installed Chrome). To test on the real Workers runtime: `npx wrangler dev --port 8799` after `cf:build`, then `E2E_BASE_URL=http://localhost:8799 npx playwright test ...`.

## 7. Decision log (what the user liked and rejected)

1. Started from drawn silhouettes; user wanted **real car photos** → added Wikimedia CC0/CC BY photos (PR #2).
2. User disliked event/street photos with crowds; asked for **studio shots with the background removed**; then said they will supply AI images later → built the cut-out pipeline and a studio/showroom look (PR #3).
3. User asked to cut sections, pages and repeated buttons ("customers only come to order") → I over-corrected and **deleted Cars, Shop, How it works and About**. User: *"very bad design … optimize it smartly, not delete all pages, re-make it as a beautiful website."* Answers they gave: bring those four pages back; look = **cinematic dark showroom, richer**; keep live until approved.
4. Showroom v2 (PR #4) built that and was published on their OK. They then said the **car images look poor** → PR #5.
5. Configurator: merge tiny steps into bigger useful ones only (done: 6 → 4 steps). Nothing else there.
7. 2026-12-23: 32 finished posters, then the night gallery, then **only posters**: no styles, names, frames or Shop (sections 5c to 5e).
6. 2026-11-16: user asked for a **complete redesign, "the most beautiful site ever"** → rebuilt in the Liquid Glass style (their default design skill): light, calm, one red accent, glass chrome, the product on a dark stage (PR #6, section 5). They saw full comparison sheets of every page and said "publish" on 2026-11-17; it is live. Their reaction to the live site is not known yet.

## 8. Open items, in order

1. **Watch live-site reliability after the page-cache fix** (item 3). If 1102/500 errors remain, the next step is the user's choice of the Workers Paid plan; ask before any other change.
2. **Feedback on the live redesign.** If the user wants changes, make them on `claude/adoring-euler-hy534z` (restarted from `main` after each merge), send screenshots, and merge only on their explicit OK.
3. **Live-site reliability (Cloudflare error 1102) — root cause found and fixed on 2026-11-17.** Every live page answered `x-nextjs-prerender: 1` with `x-nextjs-cache: MISS`: `open-next.config.ts` had no incremental cache, so the Worker **re-rendered every page on every request**, which goes over the Free plan's per-request CPU limit (after PR #7's longer pages: 7/30, 6/60 and 19/40 requests failed, as `error code: 1102` or a plain `Internal Server Error`). Fix: `open-next.config.ts` uses the read-only **static-assets incremental cache** with `enableCacheInterception: true`, and `npm run cf:build` runs `opennextjs-cloudflare populateCache local`, which copies the built pages into `.open-next/assets/cdn-cgi/_next_cache` (private to the Worker). Cloudflare's build and deploy commands are unchanged (`npx wrangler deploy` would not populate the cache by itself). Pages are then served with `x-opennext-cache: HIT` without starting the renderer. Constraint: this cache is read-only, so it suits only pages built ahead of time; if a page ever needs timed revalidation (`revalidate`), switch to a KV/R2 cache (which needs Cloudflare resources the user must approve). History of the problem: **found right after PR #5 went live.** Measured on 2026-10-08 against `https://supercars.georgenba963.workers.dev` with sequential `curl` from the session sandbox: 84 page requests over ~10 minutes, **37 failed** (503 with the body `error code: 1102`, plus ~20 s hangs); separate runs of 25 requests each failed 6 times for `/api/health`, 4 for `/robots.txt` and 6 for `/about`, so **even trivial Worker routes fail**, while static files served directly from assets (car images, `/_next/static`) always returned 200. 1102 means "Worker exceeded resource limits" (CPU time or memory per request). Earlier the same day, right after PR #4, a 42-request check (14 routes × 3) and two browser runs were clean, and before PR #4 about 5–10 % of requests failed, so the problem pre-dates PR #5 and varies a lot over time; PR #5 (images are assets, plus small UI changes, Worker size 7874 → 7875 KiB) is unlikely to be the cause but that is not proven. Working hypothesis (unverified): on Cloudflare's **Free plan (10 ms CPU per request)** the ~7.9 MiB OpenNext Worker uses too much CPU per request or on cold start. How to confirm: the user opens Cloudflare → Workers → `supercars` → Metrics (errors, CPU time p50/p99) and confirms the plan. Options for the user: (a) Workers Paid plan (about 5 USD/month; much higher CPU limit), which most likely removes the errors and needs no code change; (b) code-side work to cut per-request CPU or Worker size, which cannot be proven locally (local `workerd` does not enforce the Free-plan limit) and would need trial deploys to production, so ask before doing it; (c) the redesign turns off Next's link prefetching on navigation links and tiles (`prefetch={false}`), which cuts the number of Worker requests per page view but does not remove the limit; (d) do **not** set `limits.cpu_ms` in `wrangler.jsonc` on a Free plan: it can make the deploy fail. Do not change anything in the Cloudflare dashboard yourself.
4. **Real prices** for the four sizes, and the user's **ElevenLabs key** for car previews (README "Your own car"; the live site needs it as a Worker secret, which only the user sets).
5. **User-side Cloudflare items:** the build variables `NEXT_PUBLIC_SITE_URL` (the live URL), `NEXT_PUBLIC_APP_ENV=production` and `NEXT_PUBLIC_ALLOW_INDEXING=false` **are set** (seen in the dashboard on 2026-11-17). Still open: optionally set the runtime secret `CHECKOUT_SIGNING_SECRET` (32+ random characters; never put it in the repo). The site works without it.
6. Later, when the user decides: real database, payments, fulfilment, email (all behind the repository/service interfaces; see `INTEGRATIONS.md`). Using real manufacturers' cars on merchandise may raise trademark/design-right questions; the user should have a lawyer review before a real launch.
7. If the user still dislikes the look after the redesign, **ask for concrete references** (screenshots or links of sites they like, or what exactly feels bad) instead of redesigning blind. When asked what felt bad they picked only "the car images look poor" (not "too dark", "plain/cluttered" or "too many buttons/scrolling").

## 9. Practical gotchas

- **Cloudflare build needs `esbuild`** (`@opennextjs/cloudflare` uses it without listing it), so it is a devDependency here; never remove it. It once dropped out of `package-lock.json` during an `npm install` and the production build failed (the live site kept the old version). After any dependency change, prove it in a fresh clone: `npm ci && npm run cf:build`. Keep `public/_headers` with LF line endings or a unit test fails.
- **Stop any `next start` server before `npm run verify` or `npm run cf:build`**; they rebuild `.next` and break a running server. Stale `.next` types cause bogus `tsc` errors after deleting pages: `rm -rf .next`.
- Do not run `pkill -f "<pattern>"` where the pattern also appears in your own command line; it kills your own shell (exit 144). Kill by PID.
- The shell safety classifier sometimes errors transiently; retrying once usually works, and file edits via the editor tool still work meanwhile.
- Outbound HTTPS goes through the agent proxy (`/root/.ccr/README.md`). Node `fetch` needs `NODE_USE_ENV_PROXY=1`. Browser checks against the live URL need Chromium started with `--ignore-certificate-errors-spki-list=<SPKI hash of the proxy CA>` (never disable TLS verification in general). Wikimedia needs polite, serial requests; use `commons.wikimedia.org/w/thumb.php` for thumbnails.
- Entrance animations take ~1.3 s; wait before screenshots or use `reducedMotion: "reduce"`. Full-page screenshots show fixed bars mid-page; that is an artifact.
- Tailwind v4: a class defined in `@layer components` has no responsive variants (`sm:container-x` does nothing), and unlayered CSS beats utilities. Custom properties resolve where they are declared, so the site's alias tokens are declared on both `:root` and `.scope-dark`.
- Selectable cards (`RadioCard`, the size choices) use a real radio input stretched invisibly over the whole card; keep it that way (clicks, screen readers and the tests rely on it).
- The Liquid Glass kit ships a QA script (`scripts/qa.py` in the skill folder) that needs Python Playwright and local HTML files; this session ran its audit function through Node Playwright against the running site instead.
- Playwright: `npx playwright test --workers=10` runs the full suite in about 2 minutes on the laptop. `/your-car` tests play the picture service themselves; no test spends credits.

## 10. Where to find more

- This session: https://claude.ai/code/session_01Y5xeqZSzBeaEcyTfuFvrQh (full history). The local transcript, if still on disk, is `/root/.claude/projects/-home-user-George-B-Assad-com/c1e3fd3e-d14f-57ab-b18a-e7957f5fa397.jsonl`.
- PRs: #1 initial prototype, #2 photos, #3 order-first, #4 Showroom v2, #5 image polish, #6 the Liquid Glass redesign (all merged) at https://github.com/GeorgeAssad/George-B-Assad.com/pulls?q=is%3Apr
- Docs in this folder: `README.md` (run, deploy, pages, posters), `ARCHITECTURE.md` (frontend, security, mocks to real services), `INTEGRATIONS.md` (where each real integration plugs in).
