# Shamba Zetu

Free, open-source farm records for smallholder farmers. Shamba Zetu installs from a link, keeps every record on the farmer's own phone, works with no network, and runs well on entry-level Android phones with 2 to 4 GB of RAM.

Built by [ITEDA Solutions](https://github.com/ITEDA-Solutions). Licensed under the [GNU AGPL-3.0](LICENSE).

## What it does today (v0.2)

- Record milk (per milking session), feed, animal events and expenses.
- Home totals: milk for the last 7 days and feed cost this month.
- Dashboard: milk and feed per day for 30 days, and the 10 newest expenses.
- My records: the last 60 days of each log, with two-tap delete to fix a mistake.
- An Install button, a weekly backup reminder, and the phone's Back button returns to the home screen.
- Save a full backup (JSON) or each log as a spreadsheet (CSV), through the phone's share menu.
- Import a backup, or a CSV tab exported from the original Shamba Zetu Google Sheet.
- English and Kiswahili (Kiswahili text still needs review by a native speaker).

Coming next: backup to the farmer's own Google Sheet (`drive.file` scope only), helper mode for one person recording several farms, and an optional self-hosted sync server. See [docs/architecture.md](docs/architecture.md).

## For farmers

Open https://iteda-solutions.github.io/shamba-zetu/ in Chrome, tap **Open and install the app**, then **Install the app** (or **Add to Home screen** in the Chrome menu), and start recording. No account or sign-in is needed. Step-by-step guide in English and Kiswahili: [docs/install-guide.md](docs/install-guide.md).

## For developers

Requires Node 22 or newer.

```sh
npm install
npm run dev        # local dev server
npm run ci         # typecheck, tests, build, size budget
```

`npm run build` writes the information page to `dist/` and the app to `dist/app/`. Both are static files that any web host can serve.

Read [CLAUDE.md](CLAUDE.md) and [CONTRIBUTING.md](CONTRIBUTING.md) before changing code. Every change must stay inside the [performance budget](docs/performance-budget.md).

## Project layout

```text
app/          the offline phone app (Preact, TypeScript, Vite)
site/         the information page with the install link
schema/       open JSON Schemas for every record, and CSV column maps
docs/         architecture, performance budget, deployment
scripts/      build and size-check scripts
```

## Licence

Copyright © 2026 ITEDA Solutions. This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License, version 3. If you run a modified copy for others over a network, you must offer them its source code.
