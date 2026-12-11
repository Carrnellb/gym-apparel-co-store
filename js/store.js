/* ==========================================================================
   Gym Apparel CO. Online Store - shop grid, forms, checkout and confirmation
   Assignment:   SDC260 Project 4.7 "Smart Cart" (Milestone 4)
   Developer:    Carrnell Baskerville
   Last updated: December 10, 2026
   (Milestone 3 built the product loop, coupons and validation; Milestone 4
   moved the catalog to js/data.js and connects this file to the real cart
   in js/cart.js.)

   Sections
     1. Shared data and helpers from js/data.js
     2. (Coupon codes now live in js/data.js)
     3. Product display: a loop builds every card with stock and Add to Cart
     4. Validation helpers (required check + regular expressions)
     5. Contact form (about.html)
     6. Checkout: shipping form, purchase form and the real order summary
     7. Order confirmation (confirmation.html)
   Demo only: nothing is sent anywhere, and card details are never stored.
   ========================================================================== */
(function () {
    "use strict";

    /* ---------------------------------------------------------------
       1. Shared data and helpers
       The catalog, coupons and helpers moved to js/data.js in Milestone 4
       so the cart, product and checkout pages all use the same data.
       ------------------------------------------------------------- */
    var G = window.GAC;
    if (!G || !G.cart) { return; } // js/data.js and js/cart.js must load first

    var products = G.products;
    var findCoupon = G.findCoupon;
    var discountedPrice = G.discountedPrice;
    var money = G.money;
    var brandName = G.brandName;

    /* ---------------------------------------------------------------
       3. Product display (shop.html)
       A for loop walks the products array and builds one card each.
       Milestone 4: each card shows the units left and an Add to Cart button;
       at zero stock the button is disabled and the card gets data-sold-out,
       which shows the "Out of Stock" cursor tooltip (js/cart.js).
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

            var left = G.cart.available(p.id);
            var soldOut = left === 0;
            var stockHtml = soldOut
                ? '<p class="stock stock--out">Out of Stock</p>'
                : '<p class="stock ' + (left <= 3 ? "stock--low" : "stock--in") + '">' + (left <= 3 ? "Only " + left + " left" : left + " in stock") + '</p>';
            var buttonHtml = soldOut
                ? '<button type="button" class="btn btn--dark btn--block btn--add" disabled>Out of Stock</button>'
                : '<button type="button" class="btn btn--gold btn--block btn--add" data-add-id="' + p.id + '">Add to Cart<span class="sr-only">: ' + p.name + '</span></button>';

            html += '<li' + (soldOut ? ' data-sold-out' : '') + '><article class="product-card' + (soldOut ? ' is-sold-out' : '') + '">' +
                '<div class="product-card__media">' + (p.badge ? '<span class="badge">' + p.badge + '</span>' : "") + media + '</div>' +
                '<div class="product-card__body">' +
                '<p class="product-card__line">' + brandName(p.line) + ' &middot; ' + p.id + '</p>' +
                '<h3><a href="product.html?id=' + p.id + '">' + brandName(p.name) + '</a></h3>' +
                '<p class="product-card__meta">' + p.detail + '</p>' +
                '<p class="price">' + priceHtml + '</p>' +
                stockHtml +
                '<div class="card-actions">' + buttonHtml + '</div>' +
                '</div></article></li>';
            shown++;
        }
        grid.innerHTML = html;

        var count = document.getElementById("product-count");
        if (count) { count.textContent = shown + " products shown"; }
    }

    function currentFilter() {
        var pressed = document.querySelector('[data-filter][aria-pressed="true"]');
        return pressed ? pressed.getAttribute("data-filter") : "All";
    }

    if (grid) {
        renderProducts("All");

        // Redraw the stock counts and buttons whenever the cart changes
        document.addEventListener("gac:cartchange", function () { renderProducts(currentFilter()); });

        // Demo helper: put every product back to its starting stock
        var resetBtn = document.getElementById("reset-demo");
        if (resetBtn) {
            resetBtn.addEventListener("click", function () {
                G.cart.resetDemo();
                G.cart.showToast("Demo stock restored and the cart emptied.");
            });
        }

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
                renderProducts(currentFilter());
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
        // Milestone 4: the summary is built from the real cart saved by js/cart.js
        var checkoutCoupon = null;

        function shippingMethod() {
            var checked = shippingForm.querySelector('input[name="shipping"]:checked');
            return checked ? checked.value : "standard";
        }

        // Rebuilds the order summary; discounted lines show the old price struck through
        function renderSummary() {
            var list = document.getElementById("summary-lines");
            var t = G.cart.totals(checkoutCoupon, shippingMethod());
            var empty = t.lines.length === 0;
            var rows = "";

            t.lines.forEach(function (line) {
                rows += "<dt>" + brandName(line.product.name) + " <small>(" + line.size + ")</small> &times; " + line.qty + "</dt><dd>" +
                    (line.total < line.full ? "<s>" + money(line.full) + "</s> " : "") + money(line.total) + "</dd>";
            });
            if (t.savings > 0) {
                rows += '<dt class="discount">Coupon savings</dt><dd class="discount">&minus;' + money(t.savings) + "</dd>";
            }
            rows += "<dt>Subtotal</dt><dd>" + money(t.subtotal) + "</dd>";
            rows += "<dt>" + (t.method === "express" ? "Express" : "Standard") + " shipping</dt><dd>" +
                (empty ? "&mdash;" : (t.shipping === 0 ? "Free" : money(t.shipping))) + "</dd>";
            rows += '<dt class="total">Total</dt><dd class="total">' + money(t.total) + "</dd>";
            list.innerHTML = rows;

            // An empty cart cannot be checked out
            document.getElementById("checkout-empty").hidden = !empty;
            document.getElementById("place-order").disabled = empty;
            return t;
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
            msg.classList.toggle("is-ok", checkoutCoupon !== null); // green for a success, red for a problem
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
            if (shipOk && payOk && G.cart.itemCount() === 0) {
                status.textContent = "Your cart is empty. Add an item before placing an order.";
                status.className = "form-status is-error";
            } else if (shipOk && payOk) {
                var t = renderSummary();
                var now = new Date();
                var order = {
                    number: "GAC-" + String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, "0") +
                        String(now.getDate()).padStart(2, "0") + "-" + String(now.getTime()).slice(-4),
                    placed: now.toISOString(),
                    lines: t.lines.map(function (line) {
                        return { name: line.product.name, size: line.size, qty: line.qty, unit: line.unit, total: line.total };
                    }),
                    count: t.count,
                    original: t.original,
                    savings: t.savings,
                    coupon: checkoutCoupon ? checkoutCoupon.label : "",
                    subtotal: t.subtotal,
                    method: t.method,
                    shipping: t.shipping,
                    total: t.total,
                    // Shipping address only; the card number, expiry and security code are never saved
                    shipTo: {
                        name: document.getElementById("ship-name").value.trim(),
                        street: document.getElementById("ship-street").value.trim(),
                        city: document.getElementById("ship-city").value.trim(),
                        state: document.getElementById("ship-state").value.trim().toUpperCase(),
                        zip: document.getElementById("ship-zip").value.trim()
                    }
                };
                G.cart.completeOrder(order);
                paymentForm.reset();
                status.textContent = "Order " + order.number + " placed (demo). Taking you to the confirmation page…";
                status.className = "form-status is-ok";
                window.setTimeout(function () { window.location.href = "confirmation.html"; }, 1200);
            } else {
                status.textContent = shipOk ? "Please fix the highlighted payment fields." : "Complete the shipping form first.";
                status.className = "form-status is-error";
            }
        });

        document.addEventListener("gac:cartchange", renderSummary);
        renderSummary();
    }

    /* ---------------------------------------------------------------
       7. Order confirmation (confirmation.html)
       Shows the order saved in sessionStorage at checkout. It is gone
       when the tab is closed, so personal details do not linger.
       ------------------------------------------------------------- */
    var orderBox = document.getElementById("order-details");
    if (orderBox) {
        var order = G.cart.lastOrder();
        if (!order) {
            document.getElementById("order-number").textContent = "No recent order found";
            orderBox.innerHTML = '<p>Place an order from the <a href="cart.html">cart</a> to see its details here.</p>';
        } else {
            var placed = new Date(order.placed);
            document.getElementById("order-number").textContent = "Order number: " + order.number;
            var rows = order.lines.map(function (line) {
                return "<tr><th scope=\"row\">" + brandName(line.name) + "<br><small>" + line.size + "</small></th>" +
                    "<td>" + line.qty + "</td><td>" + money(line.unit) + "</td><td>" + money(line.total) + "</td></tr>";
            }).join("");
            var ship = order.shipTo;
            orderBox.innerHTML =
                '<p class="order-meta">Placed ' + placed.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) +
                " at " + placed.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) + "</p>" +
                '<div class="table-wrap"><table class="cart-table order-table"><caption>Items in this order (' + order.count + ')</caption>' +
                '<thead><tr><th scope="col">Product</th><th scope="col">Qty</th><th scope="col">Price</th><th scope="col">Total</th></tr></thead>' +
                "<tbody>" + rows + "</tbody></table></div>" +
                '<div class="order-grid">' +
                '<dl class="order-totals">' +
                (order.savings > 0 ? '<dt>Coupon (' + order.coupon + ')</dt><dd>&minus;' + money(order.savings) + "</dd>" : "") +
                "<dt>Subtotal</dt><dd>" + money(order.subtotal) + "</dd>" +
                "<dt>" + (order.method === "express" ? "Express" : "Standard") + " shipping</dt><dd>" + (order.shipping === 0 ? "Free" : money(order.shipping)) + "</dd>" +
                '<dt class="total">Order total</dt><dd class="total">' + money(order.total) + "</dd></dl>" +
                '<address class="ship-to"><strong>Shipping to</strong><br>' + ship.name.replace(/</g, "&lt;") + "<br>" + ship.street.replace(/</g, "&lt;") + "<br>" +
                ship.city.replace(/</g, "&lt;") + ", " + ship.state.replace(/</g, "&lt;") + " " + ship.zip.replace(/</g, "&lt;") + "</address>" +
                "</div>";
        }
    }
}());
