# what to gift me ♡

A tiny wishlist site on Cloudflare Workers: sign up, decorate your page with stickers, add wishes
(photo, links, price range), list occasions, share `/u/yourname`.

- `public/` — the site (HTML/CSS/JS, stickers, music) served as static assets
- `worker/index.js` — API (accounts, wishlists, photo uploads)
- D1 stores accounts + wishlists, R2 stores uploaded photos (both free-tier friendly)

## Run locally (needs Node 22+)
```bash
npm install
npm run dev        # http://localhost:8788
```

## Deploy
```bash
npx wrangler login
npm run deploy
```
The first deploy creates the D1 database and R2 bucket automatically (R2 must be enabled once in the
Cloudflare dashboard → R2) and tables are created on the first request. You get a `*.workers.dev` URL;
add your own domain under Workers → whattogiftme → Settings → Domains & Routes.

Tip: add a Rate Limiting rule on `/api/login` and `/api/signup` in the dashboard (Security → WAF) to slow down guessing.

## Customise
- Stickers: add PNGs to `public/stickers/` and list the names in `STICKERS` at the top of `public/app.js`
- Music: add files to `public/music/` and list them in `public/music/playlist.json`
