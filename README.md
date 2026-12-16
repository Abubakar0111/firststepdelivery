FIRST STEP MOVE WEBSITE + EQUIPMENT RENTAL PAYMENTS (NOMOD)
====================================================

What it is
  The full First Step Move website (the files in this repo) plus a small Node.js server
  (server/server.js) that takes rental bookings and payments with Nomod Hosted Checkout.
  Customers add equipment to the cart, choose quantity and number of days,
  and pay by card. Prices are per day.

Needs
  Node.js 18 or newer (https://nodejs.org). No packages to install.

Run on your computer
  1. Open a terminal in this folder.
  2. node server/server.js
  3. Open http://localhost:3000

  With no API key it runs in TEST mode: the whole flow works but no real
  payment is made (a test checkout page appears instead of Nomod).

Real payments
  1. Nomod app: Settings > Tools & customisations > Apps & APIs >
     create a key with Hosted Checkout enabled.
  2. Copy server/.env.example to server/.env and paste the key after NOMOD_API_KEY=
  3. Set BASE_URL to your real website address (for example https://firststepmove.com)
     so Nomod sends customers back to your site after paying.
  4. Restart: node server/server.js   (it prints "MODE: LIVE")
  5. Test first: add "First Step Move Payment Test Item" (AED 1), pay with your own card,
     then refund it from the Nomod app.

Prices
  - Every price is in js/rentals-data.js (last number on each line, AED per day).
  - Change a number, save, and the server picks it up automatically.
  - The server always uses its own prices, so a customer cannot change a price.
  - Total = price per day x quantity x days. Max 10 of an item, max 90 days.

Bookings
  - Every checkout and payment status is written to server/bookings.log.
  - Payments also show in your Nomod app with the booking reference (FSM-...).

Go live with card payments (Render)
  1. render.com > sign in with GitHub > New > Blueprint > choose this repo.
  2. When it asks, paste NOMOD_API_KEY (your Nomod key) and BASE_URL
     (your Render address, e.g. https://mediaabc.onrender.com). Click Apply.
  3. Wait for "Live", open the address, pay for the AED 1 test item, refund it in Nomod.
  4. Optional: Render > Settings > Custom Domain to use your own domain,
     then change BASE_URL to that domain.

Hosting
  The server must run on a host that supports Node.js (for example a VPS,
  Render, Railway, or cPanel with Node.js). On static hosting (GitHub Pages,
  Netlify static, normal web hosting), the site still works but the cart sends the
  booking by email instead of taking card payment.

Safety
  - The API key stays on the server (.env). It is never sent to the browser.
  - Never share or upload the .env file.
