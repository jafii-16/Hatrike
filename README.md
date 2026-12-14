# HATRIKE — World Cup 2026 Demo Marketplace

> **Live demo:**  https://jafii-16.github.io/Hatrike/

HATRIKE is a responsive football jersey marketplace demonstration built with vanilla JavaScript, HTML, and CSS. It showcases five national-team jerseys and includes interactive product browsing and a simulated shopping flow.

## Features

- Interactive jersey showcase with pointer, keyboard, and click controls.
- Product descriptions, player details, and collection highlights.
- Live jersey search, brand filtering, and price sorting.
- Shopping cart with quantity controls, item removal, and saved cart state.
- Wishlist with saved-state feedback and browser storage persistence.
- Optional, expandable demo gift-card form.
- Confirmation-based demo checkout; no real payment or order is processed.
- Custom football cursor and subtle grass trail on desktop pointers.

## Project structure

- `index.html` — page structure and navigation.
- `style.css` — responsive layout, visual styling, and animations.
- `data.js` — jersey catalogue data.
- `storage.js` — browser storage helpers and currency formatting.
- `cart.js` — cart, gift-card demo, and checkout interactions.
- `main.js` — application entry point, showcase, collection controls, wishlist, and cursor.
- `assets/` — five jersey images.

## Run locally

Because this project uses native ES modules, run it through a local web server rather than opening `index.html` directly.

```bash
python -m http.server 8000
```

Then open <http://localhost:8000> in your browser.


## Demo notice

This is a front-end demonstration only. Cart, wishlist, and gift-card demo records use browser local storage. Gift cards are simulated and no email is sent. Checkout records no real order and collects no payment.
