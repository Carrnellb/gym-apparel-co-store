/* ==========================================================================
   Gym Apparel CO. Online Store - Make It Click (interactive features)
   Author:  Carrnell Baskerville
   Date:    November 29, 2026
   Course:  SDC260 Web Interface Design - Project 3.6 (Make It Click)
   Purpose: 1) Builds the Shop product grid from an array with a loop.
            2) Validates the contact, purchase and shipping forms.
            3) Applies coupon codes as a percentage discount to specific
               products or to the whole order. Product line-up and coupon
               plan come from Vera, the store's business manager.
   ========================================================================== */
(function () {
    "use strict";

    /* ---------- 1. PRODUCT DATA (Vera's launch line-up) ---------- */
    var products = [
        { name: "Gym Ball — Black & Gold", line: "ball", price: 49.99, image: "images/gym-ball-black.jpg", meta: "Indoor size 7 (29.5 in.)" },
        { name: "Gym Ball — Classic Orange", line: "ball", price: 49.99, image: "images/gym-ball-original.jpg", meta: "Indoor size 7 (29.5 in.)" },
        { name: "Gym Ball — The Black Claw", line: "ball", price: 49.99, image: "images/gym-ball-black.jpg", meta: "Claw mark edition" },
        { name: "Gym Soxx Compression — Black/Grey", line: "soxx", price: 17.99, image: "images/gym-soxx-black.jpg", meta: "Graduated compression, one pair" },
        { name: "Gym Soxx Compression — White/Grey", line: "soxx", price: 17.99, image: "images/gym-soxx-white.jpg", meta: "Graduated compression, one pair" },
        { name: "Gym Soxx — Rat Embroidery Cuff", line: "soxx", price: 19.99, image: "images/gym-soxx-embroidery.jpg", meta: "Embroidered gym rat cuff" },
        { name: "Gurl Soxx — Women's Athletic", line: "soxx", price: 17.99, image: "images/gym-soxx-embroidery-wide.jpg", meta: "Women's fit, launch price" },
        { name: "Logo Snapback — Black", line: "caps", price: 29.99, image: "images/caps-group.jpg", meta: "Flat brim, embroidered logo" },
        { name: "Curved-Brim Cap — Black/Gold", line: "caps", price: 29.99, image: "images/cap-black-gold.jpg", meta: "Gold embroidery" },
        { name: "Trucker Hat — Black", line: "caps", price: 29.99, image: "images/caps-group.jpg", meta: "Mesh back, snap closure" }
    ];

    /* ---------- 2. COUPONS (Vera's grand-opening plan) ----------
       percent: discount amount; appliesTo: "all" (order total) or a product line */
    var coupons = {
        GRANDOPENING15: { percent: 15, appliesTo: "all", label: "15% off your whole order" },
        SOXX20: { percent: 20, appliesTo: "soxx", label: "20% off all Soxx" },
        GYMRAT10: { percent: 10, appliesTo: "ball", label: "10% off every Gym Ball" }
    };

    function money(n) { return "$" + n.toFixed(2); }

    // Returns the coupon object if the code exists, otherwise null (case-insensitive)
    function findCoupon(code) {
        var key = String(code || "").trim().toUpperCase();
        return Object.prototype.hasOwnProperty.call(coupons, key) ? coupons[key] : null;
    }

    // Applies a coupon to one price for a given product line
    function discountedPrice(price, line, coupon) {
        if (coupon && (coupon.appliesTo === "all" || coupon.appliesTo === line)) {
            return price * (1 - coupon.percent / 100);
        }
        return price;
    }

    /* ---------- 3. DISPLAY PRODUCTS WITH A LOOP ---------- */
    var list = document.getElementById("product-list");

    function renderProducts(coupon) {
        if (!list) { return; }
        var html = "";
        for (var i = 0; i < products.length; i++) {
            var p = products[i];
            var sale = discountedPrice(p.price, p.line, coupon);
            var priceHtml = sale < p.price
                ? '<s>' + money(p.price) + '</s> <strong class="sale">' + money(sale) + '</strong>'
                : money(p.price);
            html += '<li><article class="product-card">' +
                '<div class="product-card__media"><img src="' + p.image + '" alt="' + p.name + '" width="700" height="700" loading="lazy"></div>' +
                '<div class="product-card__body"><h3><a href="product.html">' + p.name + '</a></h3>' +
                '<p class="product-card__meta">' + p.meta + '</p>' +
                '<p class="price">' + priceHtml + '</p></div></article></li>';
        }
        list.innerHTML = html;
    }
    renderProducts(null);

    /* ---------- 4. VALIDATION HELPERS ---------- */
    var rules = {
        name: { test: function (v) { return /^[A-Za-z][A-Za-z .'-]{1,59}$/.test(v); }, msg: "Enter a full name using letters only." },
        email: { test: function (v) { return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v); }, msg: "Enter a valid email, like name@example.com." },
        message: { test: function (v) { return v.length >= 10; }, msg: "Message must be at least 10 characters." },
        card: { test: function (v) { return luhn(v.replace(/[\s-]/g, "")); }, msg: "Enter a valid 13-19 digit card number." },
        expiry: { test: validExpiry, msg: "Use MM/YY and a date that has not passed." },
        cvv: { test: function (v) { return /^\d{3,4}$/.test(v); }, msg: "Security code is 3 or 4 digits." },
        street: { test: function (v) { return /^\d+\s+[A-Za-z0-9 .'#-]{2,}$/.test(v); }, msg: "Enter a street address, like 123 Main St." },
        city: { test: function (v) { return /^[A-Za-z .'-]{2,}$/.test(v); }, msg: "Enter a city name." },
        state: { test: function (v) { return /^[A-Za-z]{2}$/.test(v); }, msg: "Use the 2-letter state code, like VA." },
        zip: { test: function (v) { return /^\d{5}(-\d{4})?$/.test(v); }, msg: "ZIP is 5 digits (or ZIP+4)." },
        phone: { test: function (v) { return /^\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/.test(v); }, msg: "Enter a 10-digit phone number." }
    };

    // Luhn check: confirms a card number could be real (no payment is taken)
    function luhn(num) {
        if (!/^\d{13,19}$/.test(num)) { return false; }
        var sum = 0, dbl = false;
        for (var i = num.length - 1; i >= 0; i--) {
            var d = parseInt(num.charAt(i), 10);
            if (dbl) { d *= 2; if (d > 9) { d -= 9; } }
            sum += d; dbl = !dbl;
        }
        return sum % 10 === 0;
    }

    function validExpiry(v) {
        var m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(v);
        if (!m) { return false; }
        var expEnd = new Date(2000 + parseInt(m[2], 10), parseInt(m[1], 10), 1); // first day after expiry month
        return expEnd > new Date();
    }

    // Checks one field: required + its rule. Shows the message under the field.
    function validateField(input) {
        var value = input.value.trim();
        var rule = rules[input.getAttribute("data-rule")];
        var error = document.getElementById(input.id + "-error");
        var message = "";
        if (input.required && value === "") {
            message = "This field is required.";
        } else if (value !== "" && rule && !rule.test(value)) {
            message = rule.msg;
        }
        input.setAttribute("aria-invalid", message ? "true" : "false");
        if (error) { error.textContent = message; }
        return message === "";
    }

    // Checks every field in a form; returns true only if all pass
    function validateForm(form) {
        var fields = form.querySelectorAll("[data-rule], [required]");
        var ok = true, first = null;
        for (var i = 0; i < fields.length; i++) {
            if (!validateField(fields[i])) { ok = false; if (!first) { first = fields[i]; } }
        }
        if (first) { first.focus(); }
        return ok;
    }

    function wireForm(form, onSuccess) {
        if (!form) { return; }
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (validateForm(form)) { onSuccess(form); }
        });
        // Re-check a field when the shopper leaves it
        form.addEventListener("focusout", function (event) {
            if (event.target.matches("[data-rule], [required]")) { validateField(event.target); }
        });
    }

    /* ---------- 5. CONTACT FORM (about.html) ---------- */
    wireForm(document.getElementById("contact-form"), function (form) {
        form.querySelector(".form-status").textContent = "Thanks! Your message was received. (Demo only: nothing was sent.)";
        form.reset();
    });

    /* ---------- 6. CHECKOUT: SHIPPING + PURCHASE FORMS ---------- */
    var shipForm = document.getElementById("shipping-form");
    var payForm = document.getElementById("purchase-form");
    if (shipForm && payForm) {
        payForm.addEventListener("submit", function (event) {
            event.preventDefault();
            var shipOk = validateForm(shipForm);
            var payOk = validateForm(payForm);
            if (shipOk && payOk) { window.location.href = "confirmation.html"; }
        });
        payForm.addEventListener("focusout", function (e) { if (e.target.matches("[data-rule], [required]")) { validateField(e.target); } });
        shipForm.addEventListener("focusout", function (e) { if (e.target.matches("[data-rule], [required]")) { validateField(e.target); } });
        shipForm.addEventListener("submit", function (e) { e.preventDefault(); });
    }

    /* ---------- 7. COUPON: checkout order summary ---------- */
    var cartItems = [
        { name: "Gym Ball — Black & Gold", line: "ball", price: 49.99, qty: 1 },
        { name: "Gym Soxx Compression — Black/Grey", line: "soxx", price: 17.99, qty: 2 }
    ];

    function renderSummary(coupon) {
        var box = document.getElementById("order-lines");
        if (!box) { return; }
        var html = "", total = 0;
        cartItems.forEach(function (item) {
            var line = discountedPrice(item.price, item.line, coupon) * item.qty;
            total += line;
            html += "<dt>" + item.name + " &times; " + item.qty + "</dt><dd>" + money(line) + "</dd>";
        });
        html += '<dt class="total">Total (before shipping)</dt><dd class="total">' + money(total) + "</dd>";
        box.innerHTML = html;
    }
    renderSummary(null);

    // Shared coupon handler for the Shop page and the Checkout page
    function applyCoupon(input, status, onApply) {
        var code = input.value.trim();
        var coupon = findCoupon(code);
        if (code === "") {
            status.textContent = "Enter a coupon code.";
        } else if (!coupon) {
            status.textContent = "“" + code + "” is not a valid coupon code.";
            onApply(null);
        } else {
            status.textContent = code.toUpperCase() + " applied: " + coupon.label + ".";
            onApply(coupon);
        }
    }

    var couponBtn = document.getElementById("apply-coupon");
    if (couponBtn) {
        couponBtn.addEventListener("click", function () {
            applyCoupon(document.getElementById("coupon"), document.getElementById("coupon-status"), function (c) {
                renderSummary(c);
                renderProducts(c);
            });
        });
    }
}());
