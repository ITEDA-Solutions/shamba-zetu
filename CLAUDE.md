# Working on Shamba Zetu

Shamba Zetu is an offline-first farm records app for smallholder farmers in Kenya. Its users have entry-level Android phones (2 to 4 GB RAM, often older Chrome), patchy networks and paid data bundles. Every decision serves them.

## Hard rules

- **Stay inside the performance budget** in `docs/performance-budget.md`. `npm run check:size` must pass. Today the app is about 15 KB of gzipped JavaScript; treat every KB as a cost to the farmer.
- **No new runtime dependency** without a written reason in the PR: what it does, its gzipped size, and why 50 lines of our own code won't do. Never add a UI kit, chart library, date library, state library, CSS framework or web font.
- **Offline first.** Nothing on the record-and-save path may touch the network. Network features (Google Sheet backup, sync) load only when the farmer taps them.
- **Farmer owns the data.** Records live in IndexedDB on the phone. No analytics, no tracking, no third-party scripts. The one exception is the opt-in user count in `app/src/count/` (see `docs/counting.md`): it is off unless a receiver address is set at build time, sends nothing unless the farmer says yes, and only ever sends an event name, the app version and the ISO week. Never add a device id, location, records or anything else to it.
- **Records follow `schema/`.** Any change to a record's shape bumps `SCHEMA_VERSION`, updates the JSON Schema and adds a migration in `app/src/db/db.ts`.
- **Read little at a time.** Screens query by date range through indexes or the `daily` summary store, never load the whole history into memory.
- **Plain, short words in the UI**, in English and Kiswahili. Every new string goes into both dictionaries in `app/src/i18n/i18n.ts`; mark new Kiswahili for native review.
- **Large touch targets** (at least 44 px) and readable text (16 px body).

## Commands

```sh
npm run dev         # dev server
npm run typecheck
npm test            # vitest, pure functions only
npm run build       # dist/ (site) and dist/app/ (app)
npm run check:size  # fails over budget
npm run ci          # all of the above
```

## Where things are

- `app/src/records/` record types, validation, the form
- `app/src/db/` IndexedDB access (idb), daily summaries
- `app/src/today/` the Today screen and its pure rules
- `app/src/report/` the Report screen and the profit estimate
- `app/src/more/`, `app/src/onboarding/`, `app/src/settings/` settings, first run, farm settings in the meta store
- `app/src/count/` the opt-in user count
- `app/src/ui/` icons and button rows
- `app/src/dashboard/` SVG chart and number formats
- `app/src/sync/file/` CSV/JSON export and import
- `app/src/i18n/` dictionaries
- `vite.config.ts` also emits the hand-written service worker (no Workbox)
