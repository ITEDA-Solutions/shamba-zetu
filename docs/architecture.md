# Architecture

Shamba Zetu is a static, offline-first web app (a progressive web app). It has no server of its own.

```text
ITEDA GitHub repo ──build──▶ static files (GitHub Pages and the ITEDA subdomain)
                                   │ installed once from a link
                                   ▼
                     Farmer's phone: the installed app
     forms and dashboard ─▶ records in IndexedDB ─▶ backup adapters
                                                     ├─ export file (CSV, JSON)       v0.1
                                                     ├─ farmer's own Google Sheet     next
                                                     └─ self-hosted sync server       later
```

## Data

- `records` store: every record, keyed by a UUID made on the device, indexed by `[type, date]` and `date`.
- `daily` store: one summary row per day (milk litres, feed kg, feed cost, expenses), rewritten on each save.
- `meta` store: device id, settings.
- Deletes are soft (`deleted: true`). When two copies of a record meet, the newest `updatedAt` wins.

See `schema/README.md` for the open record format.

## Backups

1. **Files (v0.1):** JSON backup and per-log CSV through the phone's share menu; import merges by id.
2. **Google Sheet (next):** Google Identity Services token model in the browser, Sheets and Drive REST calls with only the `drive.file` scope, so the app sees only files it created. Loaded only when the farmer taps Back up. Each backup needs a tap, since the browser flow issues no refresh token.
3. **Self-hosted sync (later):** an optional small server for cooperatives and helpers.

## Retired

The original Google Apps Script MVP is retired. Pilot farmers can export each tab of their Sheet as CSV and import it here; the column names match.
