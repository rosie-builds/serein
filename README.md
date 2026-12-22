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
- Every image is generated for this project, not stock photography.
- Discount codes: `SEREIN10` (10% off), `RITUAL15` (15% off over $80).
