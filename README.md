# Gym Apparel CO. Online Store

Front-end website for **Gym Apparel CO. LLC**, an athletic brand that sells basketballs, compression socks and logo caps directly to customers online. This repository holds the course project for SDC260 Web Interface Design.

**Author:** Carrnell Baskerville
**Started:** November 15, 2026
**Last updated:** December 10, 2026 (Project 4.7 Smart Cart: Milestone 4)
**Live site:** https://carrnellb.github.io/gym-apparel-co-store/

> **Known issue. Replace before launch:** the homepage logo animation (`media/logo-animation.mp4`) still carries its original soundtrack, a commercial powerlifting track and a movie clip. It is allowed only while this site is an unpublished course prototype. Replace it with original or licensed audio before the store goes live.

## Purpose

The site lets a shopper browse the product lines (Gym Ball, Gym Soxx, Gurl Soxx and Logo Caps), read the details of a product, add items to a cart that is saved in the browser, change quantities, and check out with an order confirmation. The goal is a bold, accessible storefront with motion that puts the gym rat logo and the black, gold and cream brand colors front and center.

## How to view it

Open the live site above (GitHub Pages), or open `index.html` in Chrome, Edge, Firefox or Safari. The cart is saved with `localStorage`, so it survives refreshes and closed browsers on the same site.

## Pages

| Page | File | Status after Milestone 4 |
|---|---|---|
| Store Homepage | `index.html` | Complete: header, hero with logo animation, category cards, featured products, brand story, email sign-up, footer |
| Shop | `shop.html` | 12 products built by a JavaScript loop, stock count and Add to Cart on every card, sold-out cards disabled with an "Out of Stock" cursor tooltip, line filters, coupon box, Reset demo stock |
| Product Detail | `product.html?id=GB-001` | Reads the product ID from the address and fills the page from the catalog: photo, price, stock left, sizes, quantity, Add to Cart |
| Cart | `cart.html` | Saved cart with names, sizes, prices, +/- quantity controls, Remove, Clear Cart (with Undo), running total, free-shipping meter, Proceed to Checkout |
| Checkout | `checkout.html` | Validated shipping and purchase forms, order summary from the real cart, coupons, free standard shipping at $75, empty-cart guard; placing the order saves it and empties the cart |
| Order Confirmation | `confirmation.html` | Order number, date and time, items, coupon savings, shipping, total and shipping address |
| About / Contact | `about.html` | Brand story, values, validated contact form (Full Name, Email Address, Subject, Message) and FAQ |

## Folder structure

```
gym-apparel-co-store/
├── index.html, shop.html, product.html, cart.html,
│   checkout.html, confirmation.html, about.html
├── css/styles.css        one external stylesheet for every page
├── js/main.js            small enhancements (video buttons, email sign-up)
├── js/data.js            product catalog (prices, stock, sizes), coupons, shipping rules
├── js/cart.js            cart + inventory in localStorage, header count, toast, tooltip,
│                         cart page and product page
├── js/store.js           shop grid, form validation, checkout and confirmation
├── images/               logo, icons and product photos
└── media/                logo animation video
```

## Feature Roadmap

| Milestone | Target Date | Features | Status |
|---|---|---|---|
| 1. Plan and set up | Nov 15, 2026 | Proposal, brand palette, homepage mock-up, repository | Complete |
| 2. Store Homepage + page framework | Nov 22, 2026 | Semantic HTML for all 7 pages, external stylesheet, responsive layout, motion | Complete |
| 3. Shop, forms and validation | Nov 29, 2026 | Product data for all items, JavaScript product loop, coupons, contact/shipping/purchase forms with validation | Complete (Project 3.6) |
| 4. Cart and Checkout | Dec 6, 2026 | Saved cart, quantity controls, inventory awareness, checkout totals, order confirmation details | Complete (Project 4.7, Dec 10) |
| 5. Polish and launch | Dec 13, 2026 | Accessibility and contrast review, browser testing, final photos, replace the logo animation soundtrack, final commit | In progress (product page now data-driven; discount text contrast fixed; site published on GitHub Pages) |

## Demo coupon codes

| Code | Discount |
|---|---|
| `GYMRAT10` | 10% off the whole order |
| `GRANDOPEN15` | 15% off the whole order |
| `SOXX20` | 20% off Gym Soxx and Gurl Soxx |
| `BALLER25` | 25% off every Gym Ball |

Codes are not case sensitive. Any other code is rejected with a message. The checkout card field accepts the standard test number 4111 1111 1111 1111.

## Cart and inventory (Milestone 4)

| Saved where | Key | What is stored |
|---|---|---|
| `localStorage` | `gacCart` | Product ID, size and quantity for each line (no prices: prices always come from `js/data.js`) |
| `localStorage` | `gacStock` | Units still available for each product |
| `sessionStorage` | `gacLastOrder` | The last demo order for the confirmation page; cleared when the tab closes. Card details are never stored. |

- Adding an item lowers its available stock; removing it or lowering the quantity puts the units back.
- At 0 the Add to Cart button is disabled and an **Out of Stock** tooltip follows the cursor.
- Standard shipping is free once the subtotal (after coupons) reaches $75; otherwise $5.99. Express is $14.99.
- Placing an order keeps the sold units out of stock. **Reset demo stock** on the Shop page restores the starting counts.
- To inspect the data: open DevTools > Console and type `JSON.parse(localStorage.getItem("gacCart"))`.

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

- MDN Web Docs. (n.d.). *CSS: Cascading Style Sheets*. https://developer.mozilla.org/en-US/docs/Web/CSS
- W3Schools. (n.d.). *CSS tutorial*. https://www.w3schools.com/css/
- W3Schools. (n.d.). *JavaScript RegExp*. https://www.w3schools.com/js/js_regexp.asp
- W3Schools. (n.d.). *How to create a checkout form with CSS*. https://www.w3schools.com/howto/howto_css_checkout_form.asp
