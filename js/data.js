/* ==========================================================================
   Gym Apparel CO. Online Store - shared catalog data and helpers
   Assignment:   SDC260 Project 5.5 "Grand Opening" (Milestone 5)
   Developer:    Carrnell Baskerville
   Last updated: December 13, 2026 (The Claw and The Black Claw now have photos and stock)

   Purpose: One place for the product catalog, the coupon codes and the small
   helper functions that every page uses. js/cart.js (cart and inventory) and
   js/store.js (shop, forms, checkout) both read from window.GAC, so a price
   or stock change is made here once and shows up on every page.

   Sections
     1. Product data (now with starting stock and sizes)
     2. Coupon codes and the discount function
     3. Shipping rules (free standard shipping threshold)
     4. Shared helpers (money format, reversed G, product lookup)
   ========================================================================== */
(function () {
    "use strict";

    /* ---------------------------------------------------------------
       1. Product data
       stock: starting units for the demo store (Vera's small-batch launch
              plan; real counts replace these when the store goes live)
       sizes: the options shown on the product page; the first is the default
       ------------------------------------------------------------- */
    var products = [
        { id: "GB-001", name: "Gym Ball — Black & Gold", line: "Gym Ball", price: 49.99, stock: 6, sizes: ["Size 7 (29.5 in.)"], detail: "Indoor size 7 (29.5 in.)", image: "images/gym-ball-black.jpg", alt: "Black Gym Ball basketball with the gold gym rat logo", badge: "New",
          about: "Built for indoor courts and the players who live on them. The black cover carries the gold gym rat front and center, with the Gym Apparel CO. wordmark beneath." },
        { id: "GB-002", name: "Gym Ball — The Original", line: "Gym Ball", price: 49.99, stock: 8, sizes: ["Size 7 (29.5 in.)"], detail: "Indoor size 7, classic orange", image: "images/gym-ball-original.jpg", alt: "Orange Gym Ball basketball with the black gym rat logo", badge: "",
          about: "The classic orange ball that started it all, with the black gym rat logo on a composite indoor cover." },
        { id: "GB-003", name: "Gym Ball — The Claw", line: "Gym Ball", price: 54.99, stock: 6, sizes: ["Size 7 (29.5 in.)"], detail: "Indoor size 7, claw-wing graphic", image: "images/gym-ball-claw.jpg", alt: "Orange Gym Ball with red claw wings around the gold Gym Ball wordmark and the black gym rat below", badge: "New",
          about: "The claw edition of the Gym Ball: red claw marks spread like wings around the gold Gym Ball wordmark, with the black gym rat on the panel below. Evolved composite leather, indoor size 7." },
        { id: "GB-004", name: "Gym Ball — The Black Claw", line: "Gym Ball", price: 54.99, stock: 4, sizes: ["Size 7 (29.5 in.)"], detail: "Indoor size 7, black claw edition", image: "images/gym-ball-black-claw.jpg", alt: "Black Gym Ball with red claw wings around the gold Gym Ball wordmark and the gold gym rat below", badge: "New",
          about: "The blacked-out claw edition: red claw wings and a gold foil Gym Ball wordmark on black composite leather, with the gold gym rat below. Indoor size 7." },
        { id: "GS-001", name: "Gym Soxx Compression — Black/Grey", line: "Soxx", price: 17.99, stock: 24, sizes: ["S/M", "L/XL"], stockBySize: { "S/M": 10, "L/XL": 14 }, detail: "Mid-calf, men's and unisex", image: "images/gym-soxx-black.jpg", alt: "Pair of black and grey Gym Soxx compression socks", badge: "Compression",
          about: "Mid-calf compression socks in black and grey for training days and game days." },
        { id: "GS-002", name: "Gym Soxx Compression — White/Grey", line: "Soxx", price: 17.99, stock: 24, sizes: ["S/M", "L/XL"], stockBySize: { "S/M": 12, "L/XL": 12 }, detail: "Mid-calf, gold rat logo", image: "images/gym-soxx-white.jpg", alt: "Pair of white and grey Gym Soxx compression socks with a gold rat logo", badge: "",
          about: "White and grey compression socks with the gold gym rat on the side." },
        { id: "GS-003", name: "Gym Soxx Embroidered Cuff — 3-Pack", line: "Soxx", price: 44.99, stock: 10, sizes: ["S/M", "L/XL"], stockBySize: { "S/M": 4, "L/XL": 6 }, detail: "Embroidered rat on every cuff", image: "images/gym-soxx-embroidery.jpg", alt: "Gym Soxx cuffs with the embroidered gym rat", badge: "Best value",
          about: "Three pairs with the gym rat embroidered on every cuff. The best value in the Soxx line." },
        { id: "GU-001", name: "Gurl Soxx — Women's Athletic", line: "Soxx", price: 17.99, stock: 0, sizes: ["S/M", "L/XL"], detail: "Women's crew, cushioned sole", image: "", alt: "", badge: "Coming soon",
          about: "Women's athletic crew socks with a cushioned sole. Coming with the next production run." },
        { id: "CP-001", name: "Logo Snapback — Black", line: "Caps", price: 29.99, stock: 12, sizes: ["One size (adjustable)"], detail: "Flat brim, embroidered rat front", image: "images/caps-group.jpg", alt: "Stack of black flat-brim snapback caps with the embroidered gym rat", badge: "",
          about: "Flat-brim black snapback with the gym rat embroidered on the front panel." },
        { id: "CP-002", name: "Logo Snapback — Black & Gold", line: "Caps", price: 32.99, stock: 3, sizes: ["One size (adjustable)"], detail: "Gold embroidery, flat brim", image: "images/cap-black-gold.jpg", alt: "Black cap with gold gym rat embroidery", badge: "",
          about: "The black snapback with the gym rat stitched in gold thread." },
        { id: "CP-003", name: "Logo Trucker Hat", line: "Caps", price: 27.99, stock: 0, sizes: ["One size (adjustable)"], detail: "Mesh back, curved brim", image: "", alt: "", badge: "Coming soon",
          about: "Curved-brim trucker with a mesh back. Coming with the next production run." },
        { id: "BN-001", name: "Gym Rat Starter Bundle", line: "Bundles", price: 89.99, stock: 2, sizes: ["Soxx S/M", "Soxx L/XL"], stockBySize: { "Soxx S/M": 1, "Soxx L/XL": 1 }, detail: "Gym Ball + 2 pairs Gym Soxx + cap", image: "images/rat-mark.png", alt: "Gold gym rat logo mark", badge: "Bundle",
          about: "A Gym Ball, two pairs of Gym Soxx and a logo cap in one kit, for less than buying them separately." }
    ];

    /* ---------------------------------------------------------------
       2. Coupon codes and the discount function
       scope "all" = whole order; otherwise only products in that line
       ------------------------------------------------------------- */
    var coupons = {
        "GYMRAT10":    { percent: 10, scope: "all",      label: "10% off your whole order" },
        "GRANDOPEN15": { percent: 15, scope: "all",      label: "15% off for the grand opening" },
        "SOXX20":      { percent: 20, scope: "Soxx",     label: "20% off all Soxx" },
        "BALLER25":    { percent: 25, scope: "Gym Ball", label: "25% off every Gym Ball" }
    };

    // Returns the coupon object for a code, or null if the code does not exist
    function findCoupon(code) {
        var clean = String(code || "").trim().toUpperCase();
        if (!/^[A-Z0-9]{4,15}$/.test(clean)) {
            return null; // wrong format, so it cannot be a real code
        }
        return coupons.hasOwnProperty(clean) ? coupons[clean] : null;
    }

    // Applies a percentage discount to one product price when the coupon covers it
    function discountedPrice(product, coupon) {
        if (!coupon || (coupon.scope !== "all" && coupon.scope !== product.line)) {
            return product.price;
        }
        return Math.round(product.price * (100 - coupon.percent)) / 100;
    }

    /* ---------------------------------------------------------------
       3. Shipping rules
       Vera's competitor research (Nov 12): successful small brands offer
       free shipping between $50 and $100, so standard shipping is free
       once the discounted subtotal reaches $75. Express is always paid.
       ------------------------------------------------------------- */
    var shipping = {
        standard: 5.99,
        express: 14.99,
        freeStandardAt: 75
    };

    /* ---------------------------------------------------------------
       4. Shared helpers
       ------------------------------------------------------------- */
    function money(amount) {
        return "$" + (Math.round(amount * 100) / 100).toFixed(2);
    }

    // Mirrors the G in brand names (Gym, Gurl) the same way the HTML does with .rg
    function brandName(text) {
        var safe = String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");
        return safe.replace(/\b(G)(ym|url)\b/g, '<span class="rg">G</span>$2');
    }

    // Finds one product by its ID, or returns null
    function getProduct(id) {
        for (var i = 0; i < products.length; i++) {
            if (products[i].id === id) { return products[i]; }
        }
        return null;
    }

    // Everything the other scripts need, under one global name
    window.GAC = {
        products: products,
        coupons: coupons,
        shipping: shipping,
        findCoupon: findCoupon,
        discountedPrice: discountedPrice,
        money: money,
        brandName: brandName,
        getProduct: getProduct
    };
}());
