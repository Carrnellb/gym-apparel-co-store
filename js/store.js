/* ==========================================================================
   Gym Apparel CO. Online Store - product display, coupons and form validation
   Assignment: SDC260 Project 3.6 "Make It Click" (Milestone 3)
   Developer:  Carrnell Baskerville
   Last updated: November 29, 2026

   Sections
     1. Product data (the store catalog, one object per product)
     2. Coupon codes and the discount function
     3. Product display: a loop builds every product card on shop.html
     4. Validation helpers (required check + regular expressions)
     5. Contact form (about.html)
     6. Checkout: shipping form, purchase form and order summary (checkout.html)
   Demo only: nothing typed into any form is sent or stored.
   ========================================================================== */
(function () {
    "use strict";

    /* ---------------------------------------------------------------
       1. Product data
       line: used for filtering and line-specific coupons
       ------------------------------------------------------------- */
    var products = [
        { id: "GB-001", name: "Gym Ball — Black & Gold", line: "Gym Ball", price: 49.99, detail: "Indoor size 7 (29.5 in.)", image: "images/gym-ball-black.jpg", alt: "Black Gym Ball basketball with the gold gym rat logo", badge: "New" },
        { id: "GB-002", name: "Gym Ball — The Original", line: "Gym Ball", price: 49.99, detail: "Indoor size 7, classic orange", image: "images/gym-ball-original.jpg", alt: "Orange Gym Ball basketball with the black gym rat logo", badge: "" },
        { id: "GB-003", name: "Gym Ball — The Claw", line: "Gym Ball", price: 54.99, detail: "Indoor size 7, claw-mark graphic", image: "", alt: "", badge: "Coming soon" },
        { id: "GB-004", name: "Gym Ball — The Black Claw", line: "Gym Ball", price: 54.99, detail: "Indoor size 7, black claw edition", image: "", alt: "", badge: "Coming soon" },
        { id: "GS-001", name: "Gym Soxx Compression — Black/Grey", line: "Soxx", price: 17.99, detail: "Mid-calf, men's and unisex", image: "images/gym-soxx-black.jpg", alt: "Pair of black and grey Gym Soxx compression socks", badge: "Compression" },
        { id: "GS-002", name: "Gym Soxx Compression — White/Grey", line: "Soxx", price: 17.99, detail: "Mid-calf, gold rat logo", image: "images/gym-soxx-white.jpg", alt: "Pair of white and grey Gym Soxx compression socks with a gold rat logo", badge: "" },
        { id: "GS-003", name: "Gym Soxx Embroidered Cuff — 3-Pack", line: "Soxx", price: 44.99, detail: "Embroidered rat on every cuff", image: "images/gym-soxx-embroidery.jpg", alt: "Gym Soxx cuffs with the embroidered gym rat", badge: "Best value" },
        { id: "GU-001", name: "Gurl Soxx — Women's Athletic", line: "Soxx", price: 17.99, detail: "Women's crew, cushioned sole", image: "", alt: "", badge: "Coming soon" },
        { id: "CP-001", name: "Logo Snapback — Black", line: "Caps", price: 29.99, detail: "Flat brim, embroidered rat front", image: "images/caps-group.jpg", alt: "Stack of black flat-brim snapback caps with the embroidered gym rat", badge: "" },
        { id: "CP-002", name: "Logo Snapback — Black & Gold", line: "Caps", price: 32.99, detail: "Gold embroidery, flat brim", image: "images/cap-black-gold.jpg", alt: "Black cap with gold gym rat embroidery", badge: "" },
        { id: "CP-003", name: "Logo Trucker Hat", line: "Caps", price: 27.99, detail: "Mesh back, curved brim", image: "", alt: "", badge: "Coming soon" },
        { id: "BN-001", name: "Gym Rat Starter Bundle", line: "Bundles", price: 89.99, detail: "Gym Ball + 2 pairs Gym Soxx + cap", image: "images/rat-mark.png", alt: "Gold gym rat logo mark", badge: "Bundle" }
    ];

    /* ---------------------------------------------------------------
       2. Coupon codes and the discount function
       scope "all" = whole order; otherwise only products in that line
       ------------------------------------------------------------- */
    var coupons = {
        "GYMRAT10":   { percent: 10, scope: "all",      label: "10% off your whole order" },
        "GRANDOPEN15": { percent: 15, scope: "all",     label: "15% off for the grand opening" },
        "SOXX20":     { percent: 20, scope: "Soxx",     label: "20% off all Soxx" },
        "BALLER25":   { percent: 25, scope: "Gym Ball", label: "25% off every Gym Ball" }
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

    function money(amount) {
        return "$" + amount.toFixed(2);
    }

    // Mirrors the G in brand names (Gym, Gurl) the same way the HTML does with .rg
    function brandName(text) {
        var safe = text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
        return safe.replace(/\b(G)(ym|url)\b/g, '<span class="rg">G</span>$2');
    }

    /* ---------------------------------------------------------------
       3. Product display (shop.html)
       A for loop walks the products array and builds one card each.
       ------------------------------------------------------------- */
    var grid = document.getElementById("product-grid");
    var activeCoupon = null;

    function renderProducts(filter) {
        if (!grid) { return; }
        var html = "";
        var shown = 0;

        for (var i = 0; i < products.length; i++) {
            var p = products[i];
            if (filter && filter !== "All" && p.line !== filter) {
                continue; // skip products outside the chosen line
            }
            var sale = discountedPrice(p, activeCoupon);
            var media = p.image
                ? '<img src="' + p.image + '" alt="' + p.alt + '" width="600" height="600" loading="lazy">'
                : '<div class="placeholder-tile" aria-hidden="true"><strong>' + brandName(p.line) + '</strong><small>Photo coming soon</small></div>';
            var priceHtml = sale < p.price
                ? '<s class="price--was">' + money(p.price) + '</s> <span class="price--sale">' + money(sale) + '</span>'
                : money(p.price);

            html += '<li><article class="product-card">' +
                '<div class="product-card__media">' + (p.badge ? '<span class="badge">' + p.badge + '</span>' : "") + media + '</div>' +
                '<div class="product-card__body">' +
                '<p class="product-card__line">' + brandName(p.line) + ' &middot; ' + p.id + '</p>' +
                '<h3><a href="product.html">' + brandName(p.name) + '</a></h3>' +
                '<p class="product-card__meta">' + p.detail + '</p>' +
                '<p class="price">' + priceHtml + '</p>' +
                '</div></article></li>';
            shown++;
        }
        grid.innerHTML = html;

        var count = document.getElementById("product-count");
        if (count) { count.textContent = shown + " products shown"; }
    }

    if (grid) {
        renderProducts("All");

        // Line filter buttons
        var filterButtons = document.querySelectorAll("[data-filter]");
        Array.prototype.forEach.call(filterButtons, function (btn) {
            btn.addEventListener("click", function () {
                Array.prototype.forEach.call(filterButtons, function (b) { b.setAttribute("aria-pressed", "false"); });
                btn.setAttribute("aria-pressed", "true");
                renderProducts(btn.getAttribute("data-filter"));
            });
        });

        // Shop-page coupon box: prices on every card update when a valid code is applied
        var shopCoupon = document.getElementById("shop-coupon-form");
        if (shopCoupon) {
            shopCoupon.addEventListener("submit", function (event) {
                event.preventDefault();
                var input = document.getElementById("shop-coupon");
                var msg = document.getElementById("shop-coupon-msg");
                var found = findCoupon(input.value);
                if (input.value.trim() === "") {
                    activeCoupon = null;
                    msg.textContent = "Enter a coupon code first.";
                    msg.className = "form-status is-error";
                } else if (!found) {
                    activeCoupon = null;
                    msg.textContent = "“" + input.value.trim() + "” is not a valid coupon code.";
                    msg.className = "form-status is-error";
                } else {
                    activeCoupon = found;
                    msg.textContent = "Applied: " + found.label + ".";
                    msg.className = "form-status is-ok";
                }
                var pressed = document.querySelector('[data-filter][aria-pressed="true"]');
                renderProducts(pressed ? pressed.getAttribute("data-filter") : "All");
            });
        }
    }

    /* ---------------------------------------------------------------
       4. Validation helpers
       ------------------------------------------------------------- */
    var patterns = {
        name:    /^[A-Za-z][A-Za-z .'\-]{1,59}$/,           // letters, spaces, . ' -
        email:   /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/,          // something@domain.tld
        street:  /^\d+\s+[A-Za-z0-9 .#'\-]{2,}$/,             // starts with a house number
        city:    /^[A-Za-z][A-Za-z .'\-]{1,49}$/,
        state:   /^(A[KLRZ]|C[AOT]|D[CE]|FL|GA|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[AT]|W[AIVY])$/i,
        zip:     /^\d{5}(-\d{4})?$/,                           // 12345 or 12345-6789
        phone:   /^\(?\d{3}\)?[\s.\-]?\d{3}[\s.\-]?\d{4}$/,  // 10-digit US number
        card:    /^\d{13,19}$/,                                // digits only after spaces removed
        expiry:  /^(0[1-9]|1[0-2])\/\d{2}$/,                   // MM/YY
        cvv:     /^\d{3,4}$/
    };

    // Required-field check: true when the field has something other than spaces
    function isFilled(value) {
        return String(value || "").trim().length > 0;
    }

    // Luhn checksum: catches mistyped card numbers
    function passesLuhn(digits) {
        var sum = 0;
        var double = false;
        for (var i = digits.length - 1; i >= 0; i--) {
            var d = parseInt(digits.charAt(i), 10);
            if (double) { d *= 2; if (d > 9) { d -= 9; } }
            sum += d;
            double = !double;
        }
        return sum % 10 === 0;
    }

    // The expiration month must not be in the past
    function isFutureExpiry(value) {
        if (!patterns.expiry.test(value)) { return false; }
        var month = parseInt(value.slice(0, 2), 10);
        var year = 2000 + parseInt(value.slice(3), 10);
        var now = new Date();
        return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
    }

    // Shows or clears the message under one field; returns whether the field is valid
    function setFieldState(input, message) {
        var box = document.getElementById(input.id + "-error");
        if (message) {
            input.setAttribute("aria-invalid", "true");
            if (box) { box.textContent = message; }
            return false;
        }
        input.removeAttribute("aria-invalid");
        if (box) { box.textContent = ""; }
        return true;
    }

    // One rule per field: [required?, test function, message]
    function validateField(input, rule) {
        var value = input.value.trim();
        if (!isFilled(value)) {
            return setFieldState(input, rule.required ? rule.label + " is required." : "");
        }
        if (rule.test && !rule.test(value)) {
            return setFieldState(input, rule.message);
        }
        return setFieldState(input, "");
    }

    // Validates every field in a rule list, focuses the first bad field, returns true/false
    function validateForm(rules) {
        var firstBad = null;
        for (var id in rules) {
            if (!rules.hasOwnProperty(id)) { continue; }
            var input = document.getElementById(id);
            if (input && !validateField(input, rules[id]) && !firstBad) {
                firstBad = input;
            }
        }
        if (firstBad) { firstBad.focus(); }
        return !firstBad;
    }

    // Re-checks a field when the shopper leaves it
    function watchFields(rules) {
        Object.keys(rules).forEach(function (id) {
            var input = document.getElementById(id);
            if (input) {
                input.addEventListener("blur", function () { validateField(input, rules[id]); });
            }
        });
    }

    /* ---------------------------------------------------------------
       5. Contact form (about.html)
       ------------------------------------------------------------- */
    var contactForm = document.getElementById("contact-form");
    if (contactForm) {
        var contactRules = {
            "c-name":    { required: false, label: "Full name", test: function (v) { return patterns.name.test(v); }, message: "Use letters only (2 to 60 characters)." },
            "c-email":   { required: true,  label: "Email address", test: function (v) { return patterns.email.test(v); }, message: "Enter an email like name@example.com." },
            "c-subject": { required: false, label: "Subject", test: function (v) { return v.length <= 80; }, message: "Keep the subject under 80 characters." },
            "c-message": { required: true,  label: "Message", test: function (v) { return v.length >= 10; }, message: "Write at least 10 characters." }
        };
        watchFields(contactRules);
        contactForm.addEventListener("submit", function (event) {
            event.preventDefault();
            var status = document.getElementById("contact-status");
            if (validateForm(contactRules)) {
                status.textContent = "Thanks! Your message was received. (Demo only: nothing was sent.)";
                status.className = "form-status is-ok";
                contactForm.reset();
            } else {
                status.textContent = "Please fix the highlighted fields.";
                status.className = "form-status is-error";
            }
        });
    }

    /* ---------------------------------------------------------------
       6. Checkout (checkout.html)
       ------------------------------------------------------------- */
    var shippingForm = document.getElementById("shipping-form");
    var paymentForm = document.getElementById("payment-form");

    if (shippingForm && paymentForm) {
        // Sample cart: product IDs and quantities (Milestone 4 connects the real cart)
        var cart = [
            { id: "GB-001", qty: 1 },
            { id: "GS-001", qty: 2 },
            { id: "CP-002", qty: 1 }
        ];
        var checkoutCoupon = null;
        var SHIPPING = { standard: 5.99, express: 14.99 };

        function getProduct(id) {
            for (var i = 0; i < products.length; i++) {
                if (products[i].id === id) { return products[i]; }
            }
            return null;
        }

        // Rebuilds the order summary; discounted lines show the old price struck through
        function renderSummary() {
            var list = document.getElementById("summary-lines");
            var subtotal = 0;
            var original = 0;
            var rows = "";
            for (var i = 0; i < cart.length; i++) {
                var p = getProduct(cart[i].id);
                var full = p.price * cart[i].qty;
                var line = discountedPrice(p, checkoutCoupon) * cart[i].qty;
                original += full;
                subtotal += line;
                rows += "<dt>" + brandName(p.name) + " &times; " + cart[i].qty + "</dt><dd>" +
                    (line < full ? "<s>" + money(full) + "</s> " : "") + money(line) + "</dd>";
            }
            var method = shippingForm.querySelector('input[name="shipping"]:checked');
            var ship = SHIPPING[method ? method.value : "standard"];
            rows += "<dt>Shipping</dt><dd>" + money(ship) + "</dd>";
            if (original > subtotal) {
                rows += '<dt class="discount">Coupon savings</dt><dd class="discount">&minus;' + money(original - subtotal) + "</dd>";
            }
            rows += '<dt class="total">Total</dt><dd class="total">' + money(subtotal + ship) + "</dd>";
            list.innerHTML = rows;
        }

        Array.prototype.forEach.call(shippingForm.querySelectorAll('input[name="shipping"]'), function (r) {
            r.addEventListener("change", renderSummary);
        });

        // Coupon button on the purchase form
        document.getElementById("apply-coupon").addEventListener("click", function () {
            var input = document.getElementById("coupon");
            var msg = document.getElementById("coupon-error");
            if (!isFilled(input.value)) {
                checkoutCoupon = null;
                msg.textContent = "Enter a code, or leave this blank (it is optional).";
            } else if (!findCoupon(input.value)) {
                checkoutCoupon = null;
                input.setAttribute("aria-invalid", "true");
                msg.textContent = "That coupon code does not exist.";
            } else {
                checkoutCoupon = findCoupon(input.value);
                input.removeAttribute("aria-invalid");
                msg.textContent = "Applied: " + checkoutCoupon.label + ".";
            }
            renderSummary();
        });

        var shippingRules = {
            "ship-name":   { required: true, label: "Full name", test: function (v) { return patterns.name.test(v); }, message: "Use letters only (2 to 60 characters)." },
            "ship-street": { required: true, label: "Street address", test: function (v) { return patterns.street.test(v); }, message: "Start with the house number, for example 123 Main St." },
            "ship-city":   { required: true, label: "City", test: function (v) { return patterns.city.test(v); }, message: "Use letters only." },
            "ship-state":  { required: true, label: "State", test: function (v) { return patterns.state.test(v); }, message: "Use a 2-letter state code, for example VA." },
            "ship-zip":    { required: true, label: "ZIP code", test: function (v) { return patterns.zip.test(v); }, message: "Use 5 digits, for example 23219." },
            "ship-phone":  { required: true, label: "Phone number", test: function (v) { return patterns.phone.test(v); }, message: "Use a 10-digit number, for example 804-555-0123." }
        };
        var paymentRules = {
            "card-name":   { required: true, label: "Cardholder name", test: function (v) { return patterns.name.test(v); }, message: "Use the name exactly as it appears on the card." },
            "card-number": { required: true, label: "Credit card number", test: function (v) { var d = v.replace(/[\s\-]/g, ""); return patterns.card.test(d) && passesLuhn(d); }, message: "Enter a valid 13 to 19 digit card number." },
            "card-expiry": { required: true, label: "Expiration date", test: isFutureExpiry, message: "Use MM/YY, and the card must not be expired." },
            "card-cvv":    { required: true, label: "Security code", test: function (v) { return patterns.cvv.test(v); }, message: "Use the 3 or 4 digits on the card." },
            "coupon":      { required: false, label: "Coupon code", test: function (v) { return findCoupon(v) !== null; }, message: "That coupon code does not exist." }
        };
        watchFields(shippingRules);
        watchFields(paymentRules);

        // Shipping form: step 1. When valid, it unlocks the purchase form.
        shippingForm.addEventListener("submit", function (event) {
            event.preventDefault();
            var status = document.getElementById("shipping-status");
            if (validateForm(shippingRules)) {
                status.textContent = "Shipping details saved. Continue to payment.";
                status.className = "form-status is-ok";
                document.getElementById("card-name").focus();
            } else {
                status.textContent = "Please fix the highlighted shipping fields.";
                status.className = "form-status is-error";
            }
        });

        // Purchase form: both forms must pass before the order is placed
        paymentForm.addEventListener("submit", function (event) {
            event.preventDefault();
            var status = document.getElementById("payment-status");
            var shipOk = validateForm(shippingRules);
            var payOk = shipOk && validateForm(paymentRules);
            if (shipOk && payOk) {
                status.textContent = "Order placed (demo). Taking you to the confirmation page…";
                status.className = "form-status is-ok";
                window.setTimeout(function () { window.location.href = "confirmation.html"; }, 1200);
            } else {
                status.textContent = shipOk ? "Please fix the highlighted payment fields." : "Complete the shipping form first.";
                status.className = "form-status is-error";
            }
        });

        renderSummary();
    }
}());
