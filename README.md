# Serein

A fictional skincare and self-care studio, built as a storefront demonstration: catalogue, routine builder, cart, checkout and a staff dashboard, in English and Arabic.

**Live:** https://serein-lime.vercel.app
**Dashboard:** https://serein-lime.vercel.app/admin (not linked on the site; passcode below)

![Home](screenshots/desktop-home.png)

## What is in it

- 14 products across cleansers, moisturisers, serums, sun, tools and body, with options (size, colour).
- A routine builder on the home page: pick steps, see the total, add the whole routine at once.
- Shop with category chips, search, sort and price filters.
- Product pages with gallery, options, quantity and accordion details.
- Cart drawer, cart page, discount codes, wishlist, account and order history.
- Demo checkout: details, address and a demo payment step. No payment is taken, no card details are collected, orders stay in the browser.
- Staff dashboard at `/admin`: orders and status, product add/edit/delete with a trash bin, storefront banner, discount codes.
- English default, full Arabic RTL version in El Messiri. Light and dark theme, remembered.
- Installable PWA with an offline shell.

## Stack

Plain HTML, CSS and JavaScript. No build step, no dependencies. State lives in `localStorage`, so it deploys as static files.

## Run locally

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Dashboard

`/admin` opens a passcode gate. The demo passcode is `serein-studio`. The gate is client-side only, so it is a convenience, not security. A real store needs an authenticated API.

## Notes

- Fictional brand and products. Nothing here is medical advice.
- Product photography is real and licensed: see Photography below.
- Discount codes: `SEREIN10` (10% off), `RITUAL15` (15% off over $80).

## Photography

Every image in this store is a real photograph from [Unsplash](https://unsplash.com), used under the
[Unsplash License](https://unsplash.com/license): free for commercial and non-commercial use, no
permission needed. The files are downloaded into this repo (`assets/img/`) at 900x1125, cropped and
compressed, and served from the repo itself, so nothing is hotlinked. Each photo was picked to match
the product it sits on, and photos showing another brand's packaging were rejected. The same list is
rendered in the store at `/credits`.

| File | Product | Photographer | Photo page |
|---|---|---|---|
| `s3-p01.jpg` | Dew Balm Cleanser | [@brittneyweng](https://unsplash.com/@brittneyweng) | https://unsplash.com/photos/white-round-plastic-container-on-brown-paper-CSquI0aw_Rg |
| `s3-p02.jpg` | Ceramide Barrier Cream | [@route4design](https://unsplash.com/@route4design) | https://unsplash.com/photos/white-cosmetic-jar-balanced-on-green-reflective-objects-V2ct_0XwElU |
| `s3-p03.jpg` | Rosewater Mist | [@anna_khromova](https://unsplash.com/@anna_khromova) | https://unsplash.com/photos/amber-glass-spray-bottle-on-countertop--0HOlq0IdEU |
| `s3-p04.jpg` | Overnight Peptide Serum | [@dagerotip](https://unsplash.com/@dagerotip) | https://unsplash.com/photos/a-dropper-bottle-with-a-dropper-on-top-of-it-io6vt4rAFo0 |
| `s3-p05.jpg` | Gentle Enzyme Polish | [@lanathegraves](https://unsplash.com/@lanathegraves) | https://unsplash.com/photos/a-hand-holding-a-jar-of-white-powder-FYh3Sijn7sc |
| `s3-p06.jpg` | SPF 50 Daily Fluid | [@normals](https://unsplash.com/@normals) | https://unsplash.com/photos/a-tube-of-cream-sitting-on-top-of-a-table-Xp0bTCLD07k |
| `s3-p07.jpg` | Silk Sleep Mask | [@skinbydrg](https://unsplash.com/@skinbydrg) | https://unsplash.com/photos/a-pink-eye-mask-a-cup-of-tea-and-a-pink-eye-mask-on-a-krQDyW4uk3Q |
| `s3-p08.jpg` | Rose Quartz Gua Sha | [@cherrydeck](https://unsplash.com/@cherrydeck) | https://unsplash.com/photos/two-hands-holding-two-heart-shaped-pieces-of-soap-xYSoOJ1Uz2I |
| `s3-p09.jpg` | Milk and Oat Bath Soak | [@janegonz](https://unsplash.com/@janegonz) | https://unsplash.com/photos/brown-and-black-stones-in-close-up-photography-pFpPRuR4pd4 |
| `s3-p10.jpg` | Berry Lip Treatment | [@missswiss](https://unsplash.com/@missswiss) | https://unsplash.com/photos/lipstick-smears-in-four-shades-crSkE1CKQL0 |
| `s3-p11.jpg` | Neroli Body Oil | [@kseegars](https://unsplash.com/@kseegars) | https://unsplash.com/photos/gold-and-black-bottle-on-white-wooden-table-0FHNXqyqgg4 |
| `s3-p12.jpg` | Scalp Serum | [@enecta](https://unsplash.com/@enecta) | https://unsplash.com/photos/person-holding-dropper-80wCkpt-IKE |
| `s3-p13.jpg` | Pink Clay Mask | [@maxbvp](https://unsplash.com/@maxbvp) | https://unsplash.com/photos/woman-with-green-clay-face-mask-GyU-4SAwOOw |
| `s3-p14.jpg` | Travel Ritual Kit | [@pmvch](https://unsplash.com/@pmvch) | https://unsplash.com/photos/a-group-of-purple-bottles-sitting-on-top-of-a-table-OXYOFT9gTOE |
| `s3-hero.jpg` | Studio image | [@joyfulcaptures](https://unsplash.com/@joyfulcaptures) | https://unsplash.com/photos/white-bath-towel-on-white-wooden-shelf-nVvQKe8hpNk |
| `s3-edit.jpg` | Studio image | [@heftiba](https://unsplash.com/@heftiba) | https://unsplash.com/photos/skincare-products-with-cream-and-mask-GLl6_-L3fxM |
