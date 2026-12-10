# دكان — Product Catalogue with WhatsApp Checkout

A catalogue and ordering page for a small shop. The customer browses, fills a cart, and the order leaves as a ready-written WhatsApp message to the shop's number. No server, no cart database, no commission.

**Live demo:** https://jamesronaldo4711-pixel.github.io/dokkan-catalog/

## What it does

- Products grouped by category, each with a price, a short description and an emoji placeholder that the owner can swap for a photo
- Live search across names and descriptions
- A cart drawer with quantity controls and a running total
- The order becomes a WhatsApp message listing every line, the total, the customer's name and their address or note
- The shop's name, tagline, number, currency and the whole product list sit in one object at the top of `app.js`, so a shop owner can change everything without touching the layout
- Arabic RTL, mobile-first, no dependencies

## Why it is built this way

Most small shops here already sell through WhatsApp. This gives them a proper catalogue and a clean order message instead of a list of photos and voice notes, with nothing to subscribe to and no commission on each order.

## Files

| File | Purpose |
|---|---|
| `index.html` | Header, category bar, product grid, cart drawer |
| `style.css` | Design system and mobile layout |
| `app.js` | Shop data, filtering, cart, WhatsApp order message |

## Running locally

Open `index.html`. That is all.

## Author

Islam Fouda — web and app development, Egypt.
