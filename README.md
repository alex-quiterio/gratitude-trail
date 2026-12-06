# Gratitude Trail

<img width="1536" height="1024" alt="gratitude-tokens" src="https://github.com/user-attachments/assets/7039b93c-d38a-44b4-bf9e-70ff7814d34f" />


A small experiment in physical gratitude. A printed card carries a QR code.
When someone scans it, they land on a page that shows every person who has held
that card before them — and they can leave their own name, and a note.

> Each token page picks a random warm accent color on every load — amber,
terracotta, sage, teal, mauve — so no two visits feel quite the same. On
certain days of the year the whole page changes instead: see
[Seasonal themes](#seasonal-themes).

The pages read like a fable told for the first time — *"Once upon a time, a
small token set out into the world carrying nothing but a thank-you…"* — and
every signature becomes a numbered chapter of that card's tale.


## Print these on the card's reverse side

<img width="1536" height="1024" alt="gratitude-instructions" src="https://github.com/user-attachments/assets/7e2bc5d0-93e1-4c16-9480-0416cd876665" />


> The card travels. The list grows. Each scan is a quiet act of presence.

## Optional web push notifications

After signing, visitors can opt in to **push notifications** — the next time
anyone signs that same card, their device gets a native notification. No
account required, no app to install (except adding to home screen on iOS); the
browser's Web Push API handles delivery.

## 

```mermaid
  graph TD
    card["physical card<br/>(QR token)"]
    page["/c/&lt;qr_token&gt; page<br/>timeline + sign form"]
    entries["entries table<br/>(append-only)"]
    subs["push_subscriptions<br/>(per-card opt-ins)"]
    fanout["push fan-out (web-push)<br/>VAPID → browser push relay"]
    devices["subscribed devices"]

    card -->|scan QR| page
    page -->|leave a name| entries
    page -->|opt in| subs
    entries -->|new entry triggers| fanout
    subs -->|read| fanout
    fanout -->|native notification| devices
```

---

## Seasonal themes

On particular days the page dresses for the occasion: its own palette, ornament,
fractal backdrop, and a one-line blessing under the title. The rest of the year
it keeps the everyday paper look. Tonight's moon phase is always shown.

| theme | when |
|-------|------|
| The Turning of the Year | Dec 31 – Jan 1 |
| Christmastide | Dec 24 – 26 |
| Eastertide | Good Friday – Easter Monday (computed) |
| Samhain · All Hallows' Eve | Oct 31 – Nov 1 |
| Imbolc · Candlemas | Feb 1 – 2 |
| Ostara · Spring Equinox | March equinox ± 1 day (computed) |
| Beltane · May Eve | Apr 30 – May 1 |
| Litha · Midsummer | June solstice ± 1 day (computed) |
| Lughnasadh · First Harvest | Aug 1 – 2 |
| World Gratitude Day | Sep 21 |
| Mabon · Autumn Equinox | September equinox ± 1 day (computed) |
| Yule · Winter Solstice | December solstice ± 1 day (computed) |
| Full Moon | the day of each full moon (computed) |
| Dark Moon | the day of each new moon (computed) |

The table is in priority order: when two themes share a day, the higher one
wins. The sabbats follow the northern-hemisphere wheel of the year.

- **Preview any theme** by adding `?theme=<id>` to a page, e.g.
  `/?theme=samhain` or `/c/<token>?theme=yule`. Ids: `new-year`, `christmas`,
  `easter`, `samhain`, `imbolc`, `ostara`, `beltane`, `litha`, `lughnasadh`,
  `gratitude-day`, `mabon`, `yule`, `full-moon`, `dark-moon` — or `everyday`
  for the ordinary look.
- **Themes switch at midnight UTC** unless `THEME_TIMEZONE` is set to an IANA
  zone such as `Europe/Lisbon`.
- **Add a theme** by appending an entry to `src/themes/seasonal.ts`: a palette
  (start from `paper(…)` or `night(…)`), a fractal, and a `days` rule.

Easter, the equinoxes and solstices, and the moon are computed in
`src/themes/calendar.ts` (Meeus' algorithms) — no date tables to maintain.

---

## Data model

Two tables. The whole idea is an **append-only log keyed by card** — the
ordered `entries` for a card *are* the timeline.

### `cards` — one row per physical card

| column       | type          | notes                                                    |
|--------------|---------------|----------------------------------------------------------|
| `id`         | `uuid` PK     | internal id; what foreign keys point at                  |
| `qr_token`   | `text` unique | random unguessable slug encoded in the QR URL            |
| `title`      | `text` null   | optional label, e.g. *"Morning Fog on Water"*            |
| `created_at` | `timestamptz` | mint time                                                |
| `retired_at` | `timestamptz` | soft-stop: scans rejected, history preserved             |

### `push_subscriptions` — Web Push opt-ins

| column       | type          | notes                                                    |
|--------------|---------------|----------------------------------------------------------|
| `id`         | `serial` PK   |                                                          |
| `card_id`    | `uuid` FK     | → `cards.id`, `on delete cascade`                        |
| `endpoint`   | `text`        | browser-issued push URL; unique together with `card_id`  |
| `p256dh`     | `text`        | browser public key for payload encryption                |
| `auth`       | `text`        | auth secret for payload encryption                       |
| `created_at` | `timestamptz` |                                                          |
| `updated_at` | `timestamptz` | stamped on upsert when a subscription is refreshed       |

One row per (card, browser). A browser has a single push endpoint for the
whole site, so the same endpoint appears once for every card it follows. Dead
subscriptions (410 / 404 from the push relay) are pruned automatically on the
next fan-out.

### `entries` — the timeline of holders

| column       | type          | notes                                                    |
|--------------|---------------|----------------------------------------------------------|
| `id`         | `uuid` PK     |                                                          |
| `card_id`    | `uuid` FK     | → `cards.id`, `on delete cascade`                        |
| `username`   | `text`        | free-text display name, 1–40 chars (CHECK)               |
| `message`    | `text` null   | optional note, ≤ 10 000 chars (CHECK)                    |
| `created_at` | `timestamptz` | ordering key for the timeline                            |

Timeline query: `select … from entries where card_id = $1 order by created_at asc`,
served by the `entries_card_created_idx` index.

---

## Design decisions

**QR encodes a random token, not the primary key.**
The URL is `/c/<qr_token>` where the token is a 12-char nanoid (~71 bits of
entropy). A sequential ID or UUID in the URL would let anyone enumerate every
card. The token is a *capability* — holding the printed card is what grants
access. The `uuid` PK stays internal.

**Append-only entries, never updated or deleted.**
A gratitude timeline is a record of moments; mutating it would let someone
rewrite history. Treating `entries` as an immutable log keeps the model simple
and the timeline trustworthy. "Editing" is just appending.

**Soft retire instead of delete.**
A printed QR can't be unprinted. `retired_at` lets you stop accepting new
scans on a card while keeping its full history intact. `getActiveCardByToken`
returns `null` for both unknown *and* retired tokens — the API never leaks
whether a card exists.

**Username as free text in v1.**
People self-identify by a display name. The same name may legitimately appear
across cards, and there is no auth. A `users` table with uniqueness would force
awkward questions ("is *alex* on card A the same person as *alex* on card B?").
Storing the name on the entry sidesteps that entirely. See *Not here yet* for
the upgrade path.

**Push notifications via Web Push + VAPID, no third-party service.**
The server sends notifications directly to the browser's push relay (Google's
for Chrome, Mozilla's for Firefox) using the standard Web Push protocol.
VAPID keys identify the server — generate once and store as env vars. No
Firebase, no external account. On iOS, the app must be installed to the home
screen (PWA) first; the `manifest.json` enables this for iOS 16.4+.

**Push delivery is built to survive the ways web push quietly breaks.**
- The fan-out runs in `after()`, so a serverless function stays alive until
  every push is sent instead of being frozen when the response returns.
- Each send has a timeout and is retried twice on network errors, 429 and 5xx.
  Messages are sent with high urgency and a 24-hour TTL, so a dozing or offline
  phone still gets them.
- Subscriptions are keyed by (card, endpoint), so one browser can follow many
  cards.
- Browsers rotate and drop subscriptions without telling anyone. The page
  re-sends its subscription on every visit to a followed card, and the service
  worker handles `pushsubscriptionchange` by re-subscribing and calling
  `/api/push/refresh`. A subscription made with an old VAPID key is replaced.
- The service worker always shows a notification for a push (browsers revoke
  permission from sites that stay silent) and activates new versions at once.

**Postgres over Firestore.**
The core operation is an *ordered, relational* read. Postgres wins here: CHECK
constraints enforce data quality at the storage layer, the timeline is a plain
SQL query, and relational growth (a real `users` table, analytics) is natural.
Firestore would work,
but ordering and integrity are more awkward and schema management is harder to
reason about long-term.

---

## What's not here yet (deliberately)

- **Rate limiting.** Anyone with the URL can POST. Before going public add a
  per-IP limit (Vercel KV / Upstash) and consider guarding against the same
  name appending twice in a row.
- **Normalising usernames.** To attribute timelines to real accounts later: add
  a `users` table, a nullable `entries.user_id` FK, backfill, make it required.
  The free-text `username` can stay as the displayed-at-signing value.
- **Moderation.** A `hidden_at` soft-flag on entries would be the one exception
  to append-only — a hard delete is never the right move on a timeline.

---

## Stack

Next.js 16 (App Router) · React 19 · TypeScript 7 · `postgres` · `web-push` ·
Playfair Display + Lora via `next/font/google`. Runs on Node 26 (see `.nvmrc`). Deploys
to Vercel; runs locally against any Postgres.

Imports always use the `@/` alias (→ `src/`), never relative paths.

```
db/
  schema.sql                    the current schema in one file
  migrations/                   ordered, re-runnable SQL (0001 … 0004)

src/
  app/                          routes only — pages, layout, API handlers
    layout.tsx                  fonts, manifest, SW registration
    globals.css                 default palette (CSS variables), hover states
    page.tsx                    home — the fable, a quote, tales you signed
    c/[token]/page.tsx          a card — prologue, sign form, the tale so far
    api/cards/[token]/entries/route.ts    GET timeline / POST entry + push fan-out
    api/cards/[token]/subscribe/route.ts  POST follow / DELETE unfollow a card
    api/push/refresh/route.ts             POST — a browser rotated its endpoint

  components/
    card/                       client components for a card page
      entries-context.tsx         shared polling context for the timeline
      prologue.tsx                the opening of the tale, with the live count
      sign-form.tsx               sign form, then the push opt-in
      journey.tsx                 "The Tale So Far" summary
      live-entries.tsx            the chapters, highlighting new arrivals
    home/signed-cards.tsx       cards this browser signed (localStorage)
    ui/                         presentational pieces shared by both pages
      themed-page.tsx             palette + backdrop + centred column
      page-header.tsx             eyebrow, title, ornament, seasonal note
      fractal-backdrop.tsx        fixed SVG line art behind the page
      …                           eyebrow, divider, section heading, theme style
    sw-register.tsx             registers public/sw.js

  server/                       server-only: touches the database or secrets
    db.ts                       postgres client + row types
    cards.ts                    resolve token, timeline, append, mint
    push.ts                     VAPID, subscriptions, fan-out with retries

  themes/                       what the page looks like on a given day
    calendar.ts                 Easter, equinoxes/solstices, moon phases
    palettes.ts                 paper + night base palettes, everyday accents
    seasonal.ts                 the themes and the days they apply
    resolve.ts                  pick the theme for "now" (or a preview)

  lib/                          small helpers with no server dependencies
    push-client.ts              browser side of push: subscribe, refresh
    signed-cards.ts             which cards this browser signed
    fractals.ts                 tree, Koch snowflake, nested pentagram → SVG paths
    format.ts  quotes.ts  search-params.ts

public/
  sw.js                         service worker — push, subscription change, click
  manifest.json                 PWA manifest (required for iOS push support)
  icon.svg  icon.png  icon-192.png   the logo — favicon, notifications, PWA
  icon-maskable.png  apple-icon.png  full-bleed versions for Android and iOS
  badge.png                     single-colour silhouette for the Android status bar

scripts/                        new-card, bulk-cards, migrate, seed
```

---

## Local setup

```bash
cp .env.example .env        # point POSTGRES_URL at your local Postgres
pnpm install
createdb gratitude          # or any Postgres instance you control
pnpm db:migrate
pnpm db:seed                # optional — loads a demo card + sample timeline
pnpm dev                    # → http://localhost:3000
```

**Generate VAPID keys** (one-time — commit the public key, keep the private key secret):

```bash
npx web-push generate-vapid-keys
```

Add to `.env`:

```env
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<public key>
VAPID_PRIVATE_KEY=<private key>
VAPID_SUBJECT=mailto:you@example.com
```

Mint a new card:

```bash
pnpm card:new "Morning Fog on Water"
# prints: /c/<token>  — paste into any QR generator
```

---

## Deploy to Vercel

1. Push this repo and import it in Vercel.
2. Add a Postgres store (Storage → Postgres / Neon) — `POSTGRES_URL` is
   injected automatically.
3. Run every file in `db/migrations/` against it, in order (`pnpm db:migrate`
   with `POSTGRES_URL` pointing at it, Vercel's SQL console, or `psql`). They
   are safe to re-run, so do this again whenever a migration is added.
4. Set `NEXT_PUBLIC_BASE_URL` to your production domain.
5. Mint cards, print QR codes, set them free.
