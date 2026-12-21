# Performance budget

Shamba Zetu must open and save a record instantly on an entry-level Android phone with 2 GB of RAM. These budgets are enforced by `npm run check:size` in CI, or checked by hand before each release.

| Measure | Budget | Check | Today (v0.1) |
| --- | --- | --- | --- |
| JavaScript on first load | under 50 KB gzip | `npm run check:size` (CI) | about 14 KB |
| Whole app cached for offline | under 250 KB gzip | `npm run check:size` (CI) | about 16 KB |
| Ready to use on a slow phone | under 3 s | Lighthouse mobile test (slows the CPU 4 times) | not measured yet |
| Memory while recording | under 50 MB JS heap | Chrome DevTools on a real 2 GB phone, each release | not measured yet |

## Choices that keep it small

- Preact (about 3 KB) instead of a larger framework; TypeScript adds nothing at runtime.
- idb (about 1.2 KB) over IndexedDB; no ORM.
- Charts are plain SVG drawn by our own code; no chart library.
- System fonts, one icon, no images, no animations that loop.
- Uncontrolled form inputs, so typing doesn't re-render the screen.
- A `daily` summary row per day, updated on save, so the home screen and dashboard read at most 31 small rows.
- The service worker is about 40 lines and hand-written; no Workbox.
- Google sign-in and Sheets code (later) load only when the farmer taps Back up.
- No background sync, polling or timers.

## Test devices

Keep at least one 2 GB Android Go phone for release testing, and test in Chrome DevTools with CPU throttling and the "Low-end mobile" network profile.
