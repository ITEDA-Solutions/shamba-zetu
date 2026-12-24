# Counting users (opt-in)

Shamba Zetu keeps every record on the farmer's phone and has no server. To know how many people install and keep using it, the app has one optional count. It is built to tell ITEDA numbers, never who anyone is.

## What the app does

- **Off by default in the code.** A build only counts when it is built with a receiver address in `VITE_COUNT_URL`. Without one, the app never asks and never sends anything.
- **Asks first.** On first run (or once on the Today screen for farmers who already had the app), it asks: may we count you? No means nothing is ever sent. The farmer can change the answer under More.
- **Sends at most two kinds of message**, as a few hundred bytes of text:
  - `install`: once, the first time the app is opened from the home-screen icon.
  - `active`: at most once a week while the app is used.
- **Each message holds only** the event name, the app version and the ISO week (for example `{"e":"active","v":"0.3.0","w":"2026-W52"}`). No device id, name, phone number, location or records.
- **Offline is fine.** If there is no network, nothing is sent and the app tries again next time it opens.
- The code is in `app/src/count/` and loads only when a receiver is set, so it adds nothing to builds without one.

## Limits of the numbers

- It counts only from version 0.3.0, and only farmers who said yes.
- A reinstall, or a second phone, counts again.
- `active` per week is the useful number: it shows how many phones were used that week.

## Setting up the receiver (about 10 minutes, free)

1. Create a Google Sheet in the ITEDA Google account, for example "Shamba Zetu counts".
2. In the Sheet, open **Extensions › Apps Script**, delete the sample code and paste in `tools/count-receiver/Code.gs`. Save.
3. Click **Deploy › New deployment**, choose **Web app**, set **Execute as: Me** and **Who has access: Anyone**, then **Deploy** and allow access. Google's permission screen must list only **"View and manage spreadsheets that this application has been installed in"**. If it asks for more (all your spreadsheets, Drive, sharing), stop: the `/** @OnlyCurrentDoc */` line at the top of the script is missing.
4. Copy the web app URL (it ends in `/exec`).
5. Put that URL in `.github/workflows/pages.yml` as the `VITE_COUNT_URL` fallback (ITEDA's own receiver is already there), or, for a fork, add a repository variable named `COUNT_URL` under **Settings › Secrets and variables › Actions › Variables**, which takes priority.
6. Push to `main` (or run the **Deploy to GitHub Pages** workflow). From then on the live app asks farmers and the Sheet fills with rows.

To stop counting, remove the URL from `pages.yml` (and any `COUNT_URL` variable) and deploy again; the app then stops asking and sending.

## Security of the receiver

- **One Sheet only.** The script runs with the `spreadsheets.currentonly` scope, so even if it were misused it can touch only the counts Sheet, not the rest of the Google account.
- **Public address.** The `/exec` address is in the app's public code, so anyone can send it messages. The script writes only known values (an event name, a version like `0.3.0`, a week like `2026-W52`), so nothing sent can become a formula or other content in the Sheet, and it stops after 2,000 rows a day. Treat the numbers as a guide, not proof: someone could add fake rows.
- **Who can see it.** Anyone who can edit the Sheet can open its script. Keep the Sheet in a folder shared only with people who should see the counts and change the script. The rows hold no personal data.
- **Changing the script** needs a new deployment version; check the permission screen again each time.

## Privacy note for the app's users

What we tell farmers in the app: "If you agree, the phone sends one small message to ITEDA when the app is installed, and once a week while you use it. We never send your name, phone number, location or any farm records." Keep this text true whenever the code changes. Check with a lawyer before a wide rollout under Kenya's Data Protection Act, 2019.
