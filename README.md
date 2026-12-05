# what to gift me ♡

A tiny wishlist site: sign up, decorate your page with stickers, add wishes (photo, links, price range),
list your occasions, and share your link `/u/yourname`.

```bash
node server.js     # then open http://localhost:3000
```

No dependencies (Node 18+). Accounts, wishes and uploaded photos are stored in `data/`.

- **Stickers:** `public/stickers/*.png` (add more, then list the names in `STICKERS` at the top of `public/app.js`)
- **Music:** put songs in `public/music/` and list them in `public/music/playlist.json` (see README.txt there)
- **Deploying:** needs any host that can run Node and keep the `data/` folder (Render, Railway, Fly, a VPS). Set `PORT` if required.
