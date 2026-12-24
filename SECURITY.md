# Security

Shamba Zetu keeps farm records only on the farmer's phone and has no server of its own. If you find a way the app could expose a farmer's records, let someone change them, or run code that is not ours, please tell us privately first:

- Open a [private security advisory](https://github.com/ITEDA-Solutions/shamba-zetu/security/advisories/new) on GitHub.

Please don't open a public issue for a security problem until it is fixed.

## What the app does to stay safe

- No account, no third-party scripts, no analytics. The only network request it can make is the opt-in user count described in [docs/counting.md](docs/counting.md), and only after the farmer says yes.
- A Content Security Policy in the app's page allows only our own scripts, and network requests only to the count receiver when one is set.
- Backup and spreadsheet files are checked record by record before import, like form entries; anything malformed is skipped. Exported spreadsheet cells that look like formulas are escaped.
- Records on the phone are not encrypted. Anyone who can unlock the phone and open the app can read them.
