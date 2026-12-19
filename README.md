# MyiDE — hosted PWA

Built static output of **MyiDE** (source: `aigobuild/myide`, private). Deployed to GitHub Pages from this `main` branch.

- Live: https://aigobuild.github.io/myide-web/ (custom domain `myide.dev` pending DNS: apex A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` and `www` CNAME → `aigobuild.github.io`)
- Installable PWA: `manifest.webmanifest` + `sw.js` (offline app shell in cache `myide-shell-v1`; `/api/*` is never cached; the worker only registers on HTTPS non-localhost hosts).
- This slice is static-only: it contains no keys, no `.env` files and no local server. Agent runs, terminals and cloud sandboxes need the local MyiDE app (or a future hosted backend with server-side keys).
- Rebuild/deploy from the source repo: `npm run build`, then publish `dist/` (plus `.nojekyll`) to this branch.
