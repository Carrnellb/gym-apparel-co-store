# Gym Apparel CO. Online Store

Front-end website for **Gym Apparel CO. LLC**, an athletic brand that sells basketballs, compression socks and logo caps directly to customers online. This repository holds the course project for SDC260 Web Interface Design.

**Author:** Carrnell Baskerville
**Started:** November 15, 2026
**Last updated:** November 21, 2026 (Milestone 2: Style & Substance)

> **Known issue. Replace before launch:** the homepage logo animation (`media/logo-animation.mp4`) still carries its original soundtrack, a commercial powerlifting track and a movie clip. It is allowed only while this site is an unpublished course prototype. Replace it with original or licensed audio before the store goes live.

## Purpose

The site lets a shopper browse the product lines (Gym Ball, Gym Soxx, Gurl Soxx and Logo Caps), read the details of a product, add items to a cart and complete a checkout form. The goal is a bold, accessible storefront with motion that puts the gym rat logo and the black, gold and cream brand colors front and center.

## How to view it

Open `index.html` in Chrome, Edge, Firefox or Safari. No install or server is needed.

## Pages

| Page | File | Status after Milestone 2 |
|---|---|---|
| Store Homepage | `index.html` | Complete: header, hero with logo animation, category cards, featured products, brand story, email sign-up, footer |
| Shop | `shop.html` | Framework with product cards for every line |
| Product Detail | `product.html` | Framework with size, quantity and Add to Cart form |
| Cart | `cart.html` | Framework with sample cart table and order summary |
| Checkout | `checkout.html` | Framework with labeled contact and shipping form (demo only; no payment fields) |
| Order Confirmation | `confirmation.html` | Framework with animated check mark and sample order number |
| About / Contact | `about.html` | Brand story, values, contact form and FAQ |

## Folder structure

```
gym-apparel-co-store/
├── index.html, shop.html, product.html, cart.html,
│   checkout.html, confirmation.html, about.html
├── css/styles.css        one external stylesheet for every page
├── js/main.js            small enhancements (video buttons, demo forms)
├── images/               logo, icons and product photos
└── media/                logo animation video
```

## Feature Roadmap

| Milestone | Target Date | Features | Status |
|---|---|---|---|
| 1. Plan and set up | Nov 15, 2026 | Proposal, brand palette, homepage mock-up, repository | Complete |
| 2. Store Homepage + page framework | Nov 22, 2026 | Semantic HTML for all 7 pages, external stylesheet, responsive layout, motion | Complete |
| 3. Shop and Product Detail | Nov 29, 2026 | Product data for all items, final product names and photos | Not started |
| 4. Cart and Checkout | Dec 6, 2026 | Working cart totals, checkout validation, order confirmation | Not started |
| 5. Polish and launch | Dec 13, 2026 | Accessibility and contrast review, browser testing, final commit | Not started |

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
