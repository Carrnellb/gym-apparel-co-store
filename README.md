# Gym Apparel CO. Online Store

Front-end website for **Gym Apparel CO. LLC**, an athletic brand that sells basketballs, compression socks and logo caps directly to customers online. This repository holds the course project for SDC260 Web Interface Design.

**Author:** Carrnell Baskerville
**Started:** November 15, 2026
**Last updated:** December 13, 2026 (Project 5.5 Grand Opening: Milestone 5, release v1.0.2)
**Live site:** https://carrnellb.github.io/gym-apparel-co-store/

> **Logo animation audio (updated December 13, 2026):** `media/logo-animation.mp4` now carries the brand's own soundtrack: Carrnell Baskerville's recorded chant with music and sound effects made under a commercial ElevenLabs license. The old commercial track and movie clip are gone.

## Purpose

The site lets a shopper browse the product lines (Gym Ball, Gym Soxx, Gurl Soxx and Logo Caps), read the details of a product, add items to a cart that is saved in the browser, change quantities, and check out with an order confirmation. The goal is a bold, accessible storefront with motion that puts the gym rat logo and the black, gold and cream brand colors front and center.

## How to run it

The same files can be opened three ways. The **Network Connection Test** page (`network.html`) shows which one you are using.

| Way to open it | Address | What works |
|---|---|---|
| Public web host (GitHub Pages) | https://carrnellb.github.io/gym-apparel-co-store/ | Everything. Anyone on the internet can open it (HTTPS, port 443). |
| Local server (VS Code Live Preview) | `http://127.0.0.1:3000/` | Everything, on this computer only. Best for testing before a commit. |
| Static file | `file:///.../index.html` | Pages and styles. Cookies are blocked by Chrome, so the Network Test reports "Static file mode". |

**Run it locally with Live Preview**

1. Install Visual Studio Code and the **Live Preview** extension by Microsoft (`ms-vscode.live-server`).
2. Clone the repository: Source Control > Clone Repository > paste `https://github.com/Carrnellb/gym-apparel-co-store.git`.
3. Open the folder, right-click `index.html` (or `network.html`) and choose **Show Preview**. VS Code starts a server at `http://127.0.0.1:3000`.
4. Open `http://127.0.0.1:3000/network.html` in Chrome or Edge. The banner turns green and reads **NETWORK CONNECTION ESTABLISHED**.

The cart is saved with `localStorage`, so it survives refreshes and closed browsers on the same site.

## Pages

| Page | File | Status after Milestone 5 |
|---|---|---|
| Store Homepage | `index.html` | Complete: header, hero with logo animation, category cards, featured products, brand story, email sign-up, footer |
| Shop | `shop.html` | 12 products built by a JavaScript loop (The Claw and The Black Claw now have photos and stock), stock count and Add to Cart on every card, sold-out cards disabled with an "Out of Stock" cursor tooltip, line filters, coupon box, Reset demo stock |
| Product Detail | `product.html?id=GB-001` | Reads the product ID from the address and fills the page from the catalog: photo, price, stock left, sizes, quantity, Add to Cart |
| Cart | `cart.html` | Saved cart with names, sizes, prices, +/- quantity controls, Remove, Clear Cart (with Undo), running total, free-shipping meter, Proceed to Checkout |
| Checkout | `checkout.html` | Validated shipping and purchase forms, order summary from the real cart, coupons, free standard shipping at $75, empty-cart guard; placing the order saves it and empties the cart |
| Order Confirmation | `confirmation.html` | Order number, date and time, items, coupon savings, shipping, total and shipping address |
| About / Contact | `about.html` | Brand story, values, validated contact form (Full Name, Email Address, Subject, Message) and FAQ |
| Network Connection Test | `network.html` | Local host name, communication port, transmission protocol and last time launched, plus a live clock, session uptime, online status, server response time and a connection log that refresh on their own (Milestone 5) |

Every page links to the Network Test in the footer (Company > Network Test).

## Folder structure

```
gym-apparel-co-store/
├── index.html, shop.html, product.html, cart.html,
│   checkout.html, confirmation.html, about.html,
│   network.html          Network Connection Test (Milestone 5)
├── css/styles.css        one external stylesheet for every page
├── js/main.js            small enhancements (video buttons, email sign-up)
├── js/network.js         Network Connection Test readings and launch cookie
├── js/data.js            product catalog (prices, stock, sizes), coupons, shipping rules
├── js/cart.js            cart + inventory in localStorage, header count, toast, tooltip,
│                         cart page and product page
├── js/store.js           shop grid, form validation, checkout and confirmation
├── images/               logo, icons and product photos
└── media/                logo animation video
```

Every page loads its CSS and JavaScript with a version number (for example `css/styles.css?v=1.0.3`). Raise the number after a change so browsers and GitHub Pages stop serving the old cached copy.

## Network Connection Test (Milestone 5)

`js/network.js` reads the page's own address (`window.location`) and fills in:

| Reading | Where it comes from | Live Preview example | GitHub Pages example |
|---|---|---|---|
| Local Host Name | `location.hostname` | `127.0.0.1` (local server) | `carrnellb.github.io` (public host) |
| Current Communication Port | `location.port`, or the protocol's default | `3000` | `443` (default for HTTPS) |
| Current Transmission Protocol | `location.protocol` | `HTTP` | `HTTPS` |
| Last Time Launched | cookie `gacLastLaunch` saved on the previous visit | date and time of the last launch | date and time of the last launch |

- The cookie is read **before** the new launch is saved, so a refresh shows the launch before it. It lasts 30 days and is limited to this site's folder. `localStorage` is a backup for `file:` pages, where Chrome blocks cookies.
- While the page is live, every reading refreshes once a second, and every 5 seconds the page asks the server for itself again (a `HEAD` request) and logs the status code and response time.
- The banner is **green** (NETWORK CONNECTION ESTABLISHED) on a server, **amber** for a static file, and **red** if the browser goes offline or the server stops answering (for example, when Live Preview is stopped).
- **Run Test Again** checks immediately; **Clear launch history** deletes the cookie.


## Feature Roadmap

| Milestone | Target Date | Features | Status |
|---|---|---|---|
| 1. Plan and set up | Nov 15, 2026 | Proposal, brand palette, homepage mock-up, repository | Complete |
| 2. Store Homepage + page framework | Nov 22, 2026 | Semantic HTML for all 7 pages, external stylesheet, responsive layout, motion | Complete |
| 3. Shop, forms and validation | Nov 29, 2026 | Product data for all items, JavaScript product loop, coupons, contact/shipping/purchase forms with validation | Complete (Project 3.6) |
| 4. Cart and Checkout | Dec 6, 2026 | Saved cart, quantity controls, inventory awareness, checkout totals, order confirmation details | Complete (Project 4.7, Dec 10) |
| 5. Polish and launch | Dec 13, 2026 | Network Connection Test page, local hosting, accessibility and contrast review, browser and phone testing, cache-busting version numbers, Grand Opening promotion, original logo animation soundtrack, photos and stock for The Claw and The Black Claw, stock tracked by size, release v1.0.2 | Complete (Project 5.5) |
| 6. After launch | Jan 2027 | Product photos and stock for Gurl Soxx and the trucker hat (only design sketches and a worksheet exist so far); Shopify/GoDaddy storefront | Planned |

## Demo coupon codes

| Code | Discount |
|---|---|
| `GYMRAT10` | 10% off the whole order |
| `GRANDOPEN15` | 15% off the whole order |
| `SOXX20` | 20% off Gym Soxx and Gurl Soxx |
| `BALLER25` | 25% off every Gym Ball |

Codes are not case sensitive. Any other code is rejected with a message. The checkout card field accepts the standard test number 4111 1111 1111 1111.

## Cart and inventory (Milestones 4 and 5)

| Saved where | Key | What is stored |
|---|---|---|
| `localStorage` | `gacCart` | Product ID, size and quantity for each line (no prices: prices always come from `js/data.js`) |
| `localStorage` | `gacSizeStock` | Units still available for each product, counted separately for each size (Milestone 5) |
| `sessionStorage` | `gacLastOrder` | The last demo order for the confirmation page; cleared when the tab closes. Card details are never stored. |

- Stock is tracked **by size** (for example Gym Soxx S/M and L/XL). Adding an item lowers the stock of the size chosen; removing it or lowering the quantity puts those units back. The product page shows the count for the selected size, and the shop card shows all sizes added up.
- At 0 the Add to Cart button is disabled and an **Out of Stock** tooltip follows the cursor.
- Standard shipping is free once the subtotal (after coupons) reaches $75; otherwise $5.99. Express is $14.99.
- Placing an order keeps the sold units out of stock. **Reset demo stock** on the Shop page restores the starting counts.
- To inspect the data: open DevTools > Console and type `JSON.parse(localStorage.getItem("gacCart"))`.

## Testing (Milestone 5)

| Check | Tool | Result |
|---|---|---|
| Accessibility (WCAG 2.0, 2.1 and 2.2 A/AA rules) on all 8 pages | axe-core 4 in Chromium, animations settled | 0 violations on every page |
| JavaScript errors and broken images on all 8 pages | Chromium at 1366 px and 390 px (phone) | No script errors, no broken images |
| Phone width (390 px) | Chromium | No sideways scrolling on any page |
| Network Connection Test | VS Code Live Preview (`http://127.0.0.1:3000`) and GitHub Pages | Correct host, port, protocol and last launch; values refresh every second |
| Cross-browser check | Chrome, Microsoft Edge and Firefox on Windows | All pass; Firefox wrapped the long host name, fixed with a `clamp()` font size (v1.0.3) |

## Brand Colors

| Name | Hex | Use |
|---|---|---|
| Ink | `#0F0E0C` | Header text, footer, body text on light backgrounds |
| Charcoal | `#1A1814` | Hero and dark panels |
| Cream | `#F3EEE4` | Page background, text on dark backgrounds |
| Parchment | `#FBF3DC` | Logo animation frame and alternate sections |
| Gold | `#FFBF00` | Logo, buttons, accents (dark backgrounds only) |
| Deep Gold | `#7A5A00` | Links on light backgrounds |
| Stone | `#A79F90` | Secondary text on dark backgrounds |

Every text color pair meets the WCAG 4.5:1 contrast ratio.

## Accessibility and motion

- Semantic landmarks on every page (`header`, `nav`, `main`, `footer`), one `h1` per page and headings in order.
- "Skip to main content" link, visible gold focus outline, 44-pixel touch targets, labels on every form field.
- The reversed G is a CSS mirror (`.rg`), so screen readers still read "Gym" correctly.
- All animation turns off for visitors who set "reduce motion" on their device, and a **Pause motion** switch in the top bar stops every looping animation.

## References

- GitHub Docs. (n.d.). *Basic writing and formatting syntax*. https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax
- Microsoft. (n.d.). *Live Preview* [Visual Studio Code extension]. https://marketplace.visualstudio.com/items?itemName=ms-vscode.live-server
- MDN Web Docs. (n.d.). *Location*. https://developer.mozilla.org/en-US/docs/Web/API/Location
- MDN Web Docs. (n.d.). *Document: cookie property*. https://developer.mozilla.org/en-US/docs/Web/API/Document/cookie
- MDN Web Docs. (n.d.). *CSS: Cascading Style Sheets*. https://developer.mozilla.org/en-US/docs/Web/CSS
- W3Schools. (n.d.). *CSS tutorial*. https://www.w3schools.com/css/
- W3Schools. (n.d.). *JavaScript RegExp*. https://www.w3schools.com/js/js_regexp.asp
- W3Schools. (n.d.). *How to create a checkout form with CSS*. https://www.w3schools.com/howto/howto_css_checkout_form.asp
