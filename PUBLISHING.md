# Publishing Glide Gestures

## GitHub

Create a **public** repository called `glide-gestures` in your personal GitHub account. Upload all files and directories from this repository bundle to the repository root.

Enable GitHub Pages at **Settings → Pages → Build and deployment → Source: Deploy from a branch → main → /docs → Save**. After deployment the project site and privacy policy will be available at:

- `https://YOUR-USERNAME.github.io/glide-gestures/`
- `https://YOUR-USERNAME.github.io/glide-gestures/privacy.html`

The site derives source and issues links from the standard GitHub Pages host. If using a custom domain, update `docs/assets/site.js` with the actual repository URL.

Create a GitHub release tagged `v1.1.0`; attach the exact release ZIP from `docs/downloads/`. Do not upload personal settings, browser profiles, passwords, private keys, or tokens.

## Chrome Web Store

1. Visit [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/). Sign in, register as a developer if needed, review the developer agreement, and pay the one-time registration fee shown at registration.
2. Use **New item** to upload `docs/downloads/Glide_Gestures_v1.1.0.zip`.
3. Enter the store listing text and single-purpose description in `store/STORE_SUBMISSION.md`.
4. Upload the icon, at least one actual installed-extension screenshot, and optional promotional images.
5. Explain every permission; complete data disclosures and certification truthfully. Use the deployed GitHub Pages privacy policy URL.
6. Select visibility and distribution, review the final draft within the developer dashboard, and submit for Google review. Publishing is not guaranteed; Google must approve the extension.
7. Once approved, add the actual Chrome Web Store listing URL to the GitHub Pages homepage.

## Updating later

Increase `extension/manifest.json` version on each release. Zip the contents of `extension/` with the manifest at the ZIP root. Update the download link in the Pages site and README, add a release in GitHub, and upload the replacement package to the *existing* Chrome Web Store item instead of creating a new listing.
