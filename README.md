# Shamba Zetu

Free, open-source farm records for smallholder farmers. Shamba Zetu installs from a link, keeps every record on the farmer's own phone, works with no network, and runs well on entry-level Android phones with 2 to 4 GB of RAM.

Built by [ITEDA Solutions](https://github.com/ITEDA-Solutions). Licensed under the [GNU AGPL-3.0](LICENSE).

## What it does today (v0.3)

- **Today:** one large Record milk button that already knows the next milking, milk saved today by session, and milk for the last 7 days against the week before.
- **Quick entry** for milk, feed, animal events and expenses, with big buttons in place of dropdowns. Feed types and animal names are remembered; feed can be entered in bags or kg.
- **Saved** screen with Undo, so a slip of the thumb is one tap to fix.
- **Records:** every log in one list by day for the last 60 days. Tap a record to change it; deleting takes two taps.
- **Report:** estimated profit for this month or last month (milk litres times the farmer's milk price, plus animal sales, minus feed and other costs), and milk per day for 14 days.
- **Backup:** how long since the last backup is always shown in the top bar. Send a full backup (JSON) through the phone's share menu, restore from a file, or save each log as a spreadsheet (CSV).
- **First run:** language, farm name and milk price, with no account or sign-in.
- **More:** language, farm name, milk price, kg per bag of feed, and feedback.
- An optional user count that asks the farmer first. It is off in builds without a receiver address; see [docs/counting.md](docs/counting.md).
- Import a CSV tab exported from the original Shamba Zetu Google Sheet.
- English and Kiswahili (Kiswahili text still needs review by a native speaker).

Coming next: backup to the farmer's own Google Sheet (`drive.file` scope only), helper mode for one person recording several farms, and an optional self-hosted sync server. See [docs/architecture.md](docs/architecture.md).

## For farmers

Open https://iteda-solutions.github.io/shamba-zetu/ in Chrome, tap **Open and install the app**, then **Install the app** (or **Add to Home screen** in the Chrome menu), and start recording. No account or sign-in is needed. Phones that already have the app get each new version by themselves the next time they open it with data or Wi-Fi; their records stay where they are. Step-by-step guide in English and Kiswahili: [docs/install-guide.md](docs/install-guide.md).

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
