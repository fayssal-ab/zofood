# Zo Food — web app (PWA)

Site + app installable for the Zo Food snack (Rabat). Orders and table bookings are sent on WhatsApp.
No backend for now: the menu lives in a file, the cart is stored on the phone.

## Run it

```bash
cd web
npm install
npm run dev          # http://localhost:3000
npm run build        # static site in web/out/
```

## Change the menu, prices, phone…

| What | File |
|---|---|
| Products, prices, sauces, drinks (4 languages) | `web/src/data/menu.ts` |
| WhatsApp number, address, Instagram, site URL | `web/src/data/site.ts` |
| Interface texts (fr / en / ar / darija) | `web/src/i18n/dict.ts` |
| Photos per category | `web/public/photos/*.webp` + `web/src/components/theme.ts` |

Sauces and drinks are placeholders (`TODO(real data)` in `menu.ts`) until the snack confirms them.

## Deploy on Netlify

`netlify.toml` is at the repo root (base `web`, publish `out`).
- With Git: push the repo, "Add new site → Import" on Netlify, nothing to configure.
- Without Git: `cd web && npm run build`, then drag the `web/out` folder on https://app.netlify.com/drop

After the first deploy, put the real URL in `web/src/data/site.ts` (`url`) and rebuild:
the QR codes use it.

## QR codes

Open `/qr/` on the site and print (A4): one sticker for the menu, one for WhatsApp.
Every QR is checked to scan (rounded squares, dark finder patterns).

## Google Play (without building a native app)

1. Deploy on Netlify (HTTPS is required).
2. https://www.pwabuilder.com → paste the URL → "Package for stores" → Android.
   It gives an `.aab` + an `assetlinks.json`.
3. Put `assetlinks.json` in `web/public/.well-known/assetlinks.json`, rebuild, redeploy.
4. Google Play Console (25 $ once). Privacy policy URL: `<site>/confidentialite/`.
   New personal accounts must run a closed test with 12 testers for 14 days before production.

## Tests

```bash
cd web && npm run build && (cd out && python3 -m http.server 4173 &)
node scripts/e2e.mjs http://localhost:4173     # order flow, WhatsApp message, RTL, offline, no overflow (360px + desktop)
node scripts/shot.mjs http://localhost:4173/ shot.png 390 844 0 1   # screenshot helper
```

## Later: MySQL backend

Remove `output: "export"` in `web/next.config.ts`, add API routes + Prisma.
Netlify does not host MySQL: use an external database (Aiven, Railway, a VPS…).
