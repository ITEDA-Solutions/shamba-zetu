# Deployment

`npm run build` produces static files: the information page in `dist/` and the app in `dist/app/`. Any static host can serve them over HTTPS (required for the service worker).

## GitHub Pages

`.github/workflows/pages.yml` builds and deploys on every push to `main`. On GitHub's free organisation plan, Pages works only once the repository is public. In the repository settings, set Pages to deploy from GitHub Actions.

## ITEDA subdomain

To serve the site from a Shamba Zetu subdomain of ITEDA's domain through GitHub Pages:

1. Add a DNS `CNAME` record for the subdomain pointing to `ITEDA-Solutions.github.io`.
2. In the repository's Pages settings, enter the subdomain as the custom domain and turn on Enforce HTTPS.

With a custom domain set, the github.io address forwards to the subdomain, so both links keep working. To keep the github.io copy separate instead, host the subdomain elsewhere (for example on ITEDA's website host) by uploading the `dist/` folder there.

## Updates

Installed apps fetch the new service worker on their next online launch and switch to the new version after that.
