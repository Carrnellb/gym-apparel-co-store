/* ==========================================================================
   Gym Apparel CO. Online Store - shopping cart and inventory awareness
   Assignment:   SDC260 Project 5.5 "Grand Opening" (Milestone 5; cart built in 4.7)
   Developer:    Carrnell Baskerville
   Last updated: December 13, 2026 (stock is now tracked by size)

   Purpose: Runs on every page. It keeps the shopping cart and the available
   stock in localStorage so they survive refreshes and closed browsers,
   updates the cart count in the header, shows "Added to cart" feedback and
   the "Out of Stock" cursor tooltip, and builds the cart page and the product
   page from the catalog in js/data.js.

   Storage (what is saved in the browser, and why it is safe to save):
     localStorage  "gacCart"       [{ id, size, qty }]  product IDs only; prices
                                   always come from the catalog, never from storage
     localStorage  "gacSizeStock"  { productId: { size: units available } }  (stock by size, Milestone 5)
     sessionStorage "gacLastOrder" the last demo order for the confirmation page
                                   (no card details are ever stored)

   Sections
     1. Storage helpers
     2. Inventory (available stock)
     3. Cart actions (add, change quantity, remove, clear, complete order)
     4. Totals (subtotal, coupon savings, shipping, total)
     5. Feedback: header count, toast message, "Out of Stock" cursor tooltip
     6. Add to Cart buttons (any page)
     7. Cart page (cart.html)
     8. Product page (product.html?id=...)
     9. Keeping other open tabs in sync
   ========================================================================== */
(function () {
    "use strict";

    var G = window.GAC;
    if (!G) { return; } // js/data.js must load first

    var CART_KEY = "gacCart";
    var STOCK_KEY = "gacSizeStock";    // stock is tracked per size (Milestone 5); the old "gacStock" key is no longer read
    var ORDER_KEY = "gacLastOrder";
    var MAX_PER_LINE = 10; // most units of one item allowed in a single order

    /* ---------------------------------------------------------------
       1. Storage helpers
       JSON.stringify turns arrays and objects into text for storage;
       JSON.parse turns the text back. try/catch keeps the store working
       if storage is blocked (some private windows) or the data is damaged.
       ------------------------------------------------------------- */
    function readJSON(store, key, fallback) {
        try {
            var raw = store.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (error) {
            return fallback;
        }
    }

    function writeJSON(store, key, value) {
        try {
            store.setItem(key, JSON.stringify(value));
        } catch (error) {
            // Storage is full or blocked: the cart still works until the page reloads
        }
    }

    function round2(amount) {
        return Math.round(amount * 100) / 100;
    }

    /* ---------------------------------------------------------------
       2. Inventory
       The starting stock comes from the catalog. Once the shopper starts
       adding items, the current counts are saved in localStorage.
       ------------------------------------------------------------- */
    // Each product holds one count per size. stockBySize in js/data.js sets the split;
    // without it the total stock is shared out evenly (any remainder goes to the first sizes).
    function defaultStock() {
        var counts = {};
        G.products.forEach(function (p) {
            var bySize = {};
            var base = Math.floor(p.stock / p.sizes.length);
            var extra = p.stock % p.sizes.length;
            p.sizes.forEach(function (size, i) {
                var preset = p.stockBySize && p.stockBySize[size];
                bySize[size] = typeof preset === "number" ? preset : base + (i < extra ? 1 : 0);
            });
            counts[p.id] = bySize;
        });
        return counts;
    }

    function loadStock() {
        var counts = defaultStock();
        var saved = readJSON(localStorage, STOCK_KEY, null);
        if (saved && typeof saved === "object") {
            Object.keys(counts).forEach(function (id) {
                var sizes = saved[id];
                if (!sizes || typeof sizes !== "object") { return; }
                Object.keys(counts[id]).forEach(function (size) {
                    var n = sizes[size];
                    if (typeof n === "number" && n >= 0 && Math.floor(n) === n) {
                        counts[id][size] = n;     // keep only whole, non-negative counts for real sizes
                    }
                });
            });
        }
        return counts;
    }

    var stock = loadStock();

    // Units still available: for one size when a size is given, otherwise all sizes added up
    function available(id, size) {
        var bySize = stock[id];
        if (!bySize) { return 0; }
        if (size !== undefined) { return bySize[size] || 0; }
        return Object.keys(bySize).reduce(function (sum, s) { return sum + bySize[s]; }, 0);
    }

    // First size that still has stock (used by the shop's one-click Add to Cart)
    function firstSizeInStock(product) {
        for (var i = 0; i < product.sizes.length; i++) {
            if (available(product.id, product.sizes[i]) > 0) { return product.sizes[i]; }
        }
        return product.sizes[0];
    }

    /* ---------------------------------------------------------------
       3. Cart actions
       Every action changes the cart and the stock together, then calls
       commit() to save both and tell the page to redraw.
       ------------------------------------------------------------- */
    function loadCart() {
        var saved = readJSON(localStorage, CART_KEY, []);
        if (!Array.isArray(saved)) { return []; }
        return saved.filter(function (line) {
            return line && G.getProduct(line.id) && typeof line.qty === "number" && line.qty > 0;
        }).map(function (line) {
            var product = G.getProduct(line.id);
            return {
                id: line.id,
                size: product.sizes.indexOf(line.size) >= 0 ? line.size : product.sizes[0],
                qty: Math.min(Math.floor(line.qty), MAX_PER_LINE)
            };
        });
    }

    var cart = loadCart();

    // Saves the cart and the stock, updates the header and tells listeners
    function commit() {
        writeJSON(localStorage, STOCK_KEY, stock);
        writeJSON(localStorage, CART_KEY, cart);
        updateHeaderCount(true);
        document.dispatchEvent(new CustomEvent("gac:cartchange"));
    }

    function itemCount() {
        var count = 0;
        cart.forEach(function (line) { count += line.qty; });
        return count;
    }

    function findLine(id, size) {
        for (var i = 0; i < cart.length; i++) {
            if (cart[i].id === id && cart[i].size === size) { return i; }
        }
        return -1;
    }

    // Adds up to qty units; returns how many were actually added (0 when sold out)
    function addItem(id, size, qty) {
        var product = G.getProduct(id);
        if (!product) { return 0; }
        size = product.sizes.indexOf(size) >= 0 ? size : product.sizes[0];

        var index = findLine(id, size);
        var inCart = index >= 0 ? cart[index].qty : 0;
        var room = Math.min(available(id, size), MAX_PER_LINE - inCart);
        var adding = Math.max(0, Math.min(Math.floor(qty) || 1, room));
        if (adding === 0) { return 0; }

        if (index >= 0) {
            cart[index].qty += adding;
        } else {
            cart.push({ id: id, size: size, qty: adding });
        }
        stock[id][size] -= adding;    // reserve the units of this size so the next shopper can't take them
        commit();
        return adding;
    }

    // Sets one line to a new quantity; 0 removes the line. Stock moves the other way.
    function setQty(index, newQty) {
        var line = cart[index];
        if (!line) { return; }
        var target = Math.max(0, Math.floor(Number(newQty)) || 0);
        var change = target - line.qty;
        if (change > 0) {
            change = Math.min(change, available(line.id, line.size), MAX_PER_LINE - line.qty);
        }
        line.qty += change;
        stock[line.id][line.size] -= change;   // adding more lowers this size's stock; fewer gives it back
        if (line.qty <= 0) { cart.splice(index, 1); }
        commit();
    }

    // Removes one line and returns its units to stock
    function removeLine(index) {
        var line = cart[index];
        if (!line) { return null; }
        stock[line.id][line.size] += line.qty;
        cart.splice(index, 1);
        commit();
        return line;
    }

    // Empties the cart, returns every unit to stock, and hands back the old lines (for Undo)
    function clearCart() {
        var removed = cart.slice();
        removed.forEach(function (line) { stock[line.id][line.size] += line.qty; });
        cart = [];
        commit();
        return removed;
    }

    function restoreLines(lines) {
        lines.forEach(function (line) { addItem(line.id, line.size, line.qty); });
    }

    // Checkout finished: the sold units stay out of stock and the cart starts over
    function completeOrder(order) {
        writeJSON(sessionStorage, ORDER_KEY, order);
        cart = [];
        commit();
    }

    // Demo helper: puts every product back to its starting stock and empties the cart
    function resetDemo() {
        stock = defaultStock();
        cart = [];
        commit();
    }

    /* ---------------------------------------------------------------
       4. Totals
       Prices are always looked up in the catalog, so editing the saved
       cart in the browser cannot change what an item costs.
       ------------------------------------------------------------- */
    function totals(coupon, method) {
        var lines = [];
        var original = 0;
        var subtotal = 0;

        cart.forEach(function (line) {
            var product = G.getProduct(line.id);
            var unit = G.discountedPrice(product, coupon);
            var lineTotal = round2(unit * line.qty);
            lines.push({ product: product, size: line.size, qty: line.qty, unit: unit, full: round2(product.price * line.qty), total: lineTotal });
            original += product.price * line.qty;
            subtotal += lineTotal;
        });

        original = round2(original);
        subtotal = round2(subtotal);
        var shipMethod = method === "express" ? "express" : "standard";
        var shipCost = 0;
        if (lines.length > 0) {
            if (shipMethod === "express") {
                shipCost = G.shipping.express;
            } else if (subtotal < G.shipping.freeStandardAt) {
                shipCost = G.shipping.standard;
            }
        }

        return {
            lines: lines,
            count: itemCount(),
            original: original,
            subtotal: subtotal,
            savings: round2(original - subtotal),
            method: shipMethod,
            shipping: shipCost,
            total: round2(subtotal + shipCost),
            toFreeShipping: round2(Math.max(0, G.shipping.freeStandardAt - subtotal))
        };
    }

    /* ---------------------------------------------------------------
       5. Feedback
       ------------------------------------------------------------- */
    // Header cart count on every page (visible number + screen reader text).
    // bump = true plays a short "pop" on the badge when the cart changes.
    function updateHeaderCount(bump) {
        var count = itemCount();
        Array.prototype.forEach.call(document.querySelectorAll(".cart-link"), function (link) {
            var badge = link.querySelector(".cart-count");
            var sr = link.querySelector(".sr-only");
            if (badge) {
                badge.textContent = count;
                if (bump) {
                    badge.classList.remove("is-bumped");
                    void badge.offsetWidth;   // restarts the bump animation
                    badge.classList.add("is-bumped");
                }
            }
            if (sr) { sr.textContent = ", " + count + (count === 1 ? " item" : " items"); }
        });
    }

    // Toast: a short message that slides up from the bottom of the screen
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
    var toastTimer = null;

    function showToast(html, actionLabel, onAction) {
        toast.innerHTML = '<span class="toast__text">' + html + "</span>";
        if (actionLabel && onAction) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "toast__action";
            btn.textContent = actionLabel;
            btn.addEventListener("click", function () {
                onAction();
                toast.classList.remove("is-visible");
            });
            toast.appendChild(btn);
        }
        toast.classList.add("is-visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () {
            toast.classList.remove("is-visible");
        }, actionLabel ? 6000 : 3000);
    }

    // "Out of Stock" tooltip that follows the cursor over any sold-out item
    var cursorTip = document.createElement("div");
    cursorTip.className = "cursor-tip";
    cursorTip.setAttribute("aria-hidden", "true"); // the button text already says Out of Stock
    cursorTip.textContent = "Out of Stock";
    document.body.appendChild(cursorTip);

    document.addEventListener("mousemove", function (event) {
        var soldOut = event.target.closest ? event.target.closest("[data-sold-out]") : null;
        if (soldOut) {
            // Flip to the left of the cursor near the right edge so the tip never runs off screen
            var x = event.clientX + 16;
            if (x + cursorTip.offsetWidth > window.innerWidth - 8) {
                x = event.clientX - cursorTip.offsetWidth - 12;
            }
            cursorTip.style.left = x + "px";
            cursorTip.style.top = (event.clientY + 18) + "px";
            cursorTip.classList.add("is-visible");
        } else {
            cursorTip.classList.remove("is-visible");
        }
    });

    /* ---------------------------------------------------------------
       6. Add to Cart buttons (shop cards and anywhere else)
       Any button with data-add-id="GB-001" adds one unit of that product.
       ------------------------------------------------------------- */
    document.addEventListener("click", function (event) {
        var button = event.target.closest ? event.target.closest("[data-add-id]") : null;
        if (!button || button.disabled) { return; }
        var product = G.getProduct(button.getAttribute("data-add-id"));
        if (!product) { return; }

        var added = addItem(product.id, firstSizeInStock(product), 1);
        if (added > 0) {
            showToast("Added to cart: <strong>" + G.brandName(product.name) + "</strong>", "View cart", function () {
                window.location.href = "cart.html";
            });
        } else {
            showToast("Sorry, <strong>" + G.brandName(product.name) + "</strong> is out of stock.");
        }
    });

    /* ---------------------------------------------------------------
       7. Cart page (cart.html)
       ------------------------------------------------------------- */
    var cartBody = document.getElementById("cart-body");

    function renderCartPage() {
        var t = totals(null, "standard");
        var hasItems = t.lines.length > 0;
        var rows = "";

        t.lines.forEach(function (line, i) {
            var p = line.product;
            var name = G.brandName(p.name);
            var plainName = p.name.replace(/"/g, "");
            var media = p.image
                ? '<img src="' + p.image + '" alt="" width="64" height="64">'
                : '<span class="cart-thumb" aria-hidden="true">' + G.brandName(p.line) + "</span>";
            var maxQty = Math.min(line.qty + available(p.id, line.size), MAX_PER_LINE);
            var left = available(p.id, line.size);

            rows += "<tr>" +
                '<th scope="row"><div class="cart-item">' + media +
                '<span><a href="product.html?id=' + p.id + '">' + name + "</a><br><small>" + line.size + "</small></span></div></th>" +
                "<td>" + G.money(line.unit) + "</td>" +
                '<td><div class="qty-control">' +
                '<button type="button" data-qty="down" data-index="' + i + '" aria-label="Decrease quantity of ' + plainName + '">&minus;</button>' +
                '<input type="number" min="0" max="' + maxQty + '" value="' + line.qty + '" data-index="' + i + '" aria-label="Quantity of ' + plainName + '" inputmode="numeric">' +
                '<button type="button" data-qty="up" data-index="' + i + '" aria-label="Increase quantity of ' + plainName + '"' + (line.qty >= maxQty ? " disabled" : "") + ">+</button>" +
                "</div><small class=\"stock-note\">" + (left === 0 ? "No more in this size" : left + " more in " + line.size) + "</small></td>" +
                "<td>" + G.money(line.total) + "</td>" +
                '<td><button type="button" class="link-btn" data-remove="' + i + '">Remove<span class="sr-only"> ' + plainName + "</span></button></td>" +
                "</tr>";
        });

        cartBody.innerHTML = rows;
        document.getElementById("cart-table-wrap").hidden = !hasItems;
        document.getElementById("cart-empty").hidden = hasItems;

        // Order summary
        var summary = "<dt>Items</dt><dd>" + t.count + "</dd>" +
            "<dt>Subtotal</dt><dd>" + G.money(t.subtotal) + "</dd>" +
            "<dt>Standard shipping</dt><dd>" + (!hasItems ? "&mdash;" : (t.shipping === 0 ? "Free" : G.money(t.shipping))) + "</dd>" +
            '<dt class="total">Estimated total</dt><dd class="total">' + G.money(t.total) + "</dd>";
        document.getElementById("cart-summary").innerHTML = summary;

        // Free shipping meter (Vera: free standard shipping at $75)
        var meter = document.getElementById("ship-meter");
        var meterText = document.getElementById("ship-meter-text");
        var percent = Math.min(100, Math.round(t.subtotal / G.shipping.freeStandardAt * 100));
        meter.style.width = percent + "%";
        meterText.innerHTML = !hasItems
            ? "Free standard shipping on orders of " + G.money(G.shipping.freeStandardAt) + " or more."
            : (t.toFreeShipping > 0
                ? "You are <strong>" + G.money(t.toFreeShipping) + "</strong> away from free standard shipping."
                : "<strong>You unlocked free standard shipping.</strong>");

        // Checkout and Clear Cart only work when the cart has items
        var checkoutBtn = document.getElementById("checkout-btn");
        checkoutBtn.classList.toggle("is-disabled", !hasItems);
        checkoutBtn.setAttribute("aria-disabled", String(!hasItems));
        document.getElementById("clear-cart").disabled = !hasItems;
        document.getElementById("cart-caption").textContent = "Items in your cart (" + t.count + ")";
    }

    if (cartBody) {
        // Plus, minus and Remove buttons (one listener for the whole table)
        cartBody.addEventListener("click", function (event) {
            var btn = event.target.closest("button");
            if (!btn) { return; }
            var index = Number(btn.getAttribute("data-index") || btn.getAttribute("data-remove"));
            if (btn.hasAttribute("data-remove")) {
                var removed = removeLine(index);
                if (removed) {
                    showToast("Removed <strong>" + G.brandName(G.getProduct(removed.id).name) + "</strong> from your cart.", "Undo", function () {
                        restoreLines([removed]);
                    });
                }
            } else if (btn.getAttribute("data-qty") === "up") {
                setQty(index, cart[index].qty + 1);
            } else if (btn.getAttribute("data-qty") === "down") {
                setQty(index, cart[index].qty - 1);
            }
        });

        // Typing a new quantity in the box
        cartBody.addEventListener("change", function (event) {
            if (event.target.matches("input[data-index]")) {
                setQty(Number(event.target.getAttribute("data-index")), event.target.value);
            }
        });

        document.getElementById("clear-cart").addEventListener("click", function () {
            var removed = clearCart();
            if (removed.length) {
                showToast("Your cart was cleared and the items went back in stock.", "Undo", function () {
                    restoreLines(removed);
                });
            }
        });

        document.getElementById("checkout-btn").addEventListener("click", function (event) {
            if (cart.length === 0) {
                event.preventDefault();
                showToast("Add an item before checking out.");
            }
        });

        document.addEventListener("gac:cartchange", renderCartPage);
        renderCartPage();
    }

    /* ---------------------------------------------------------------
       8. Product page (product.html?id=GB-001)
       Reads the product ID from the address bar and fills the page
       from the catalog, so one page works for every product.
       ------------------------------------------------------------- */
    var productPage = document.getElementById("product-detail");

    function renderProductStock(product) {
        var size = document.getElementById("size").value;
        var left = available(product.id, size);
        var stockText = document.getElementById("pd-stock");
        var addBtn = document.getElementById("pd-add");
        var qtyInput = document.getElementById("qty");
        var wrapper = document.getElementById("pd-buy");

        var multi = product.sizes.length > 1;
        stockText.textContent = left > 0
            ? "In stock: " + left + " available" + (multi ? " in " + size : "")
            : (multi && available(product.id) > 0 ? "Out of Stock in " + size + ". Try another size." : "Out of Stock");
        stockText.className = "stock " + (left > 0 ? (left <= 3 ? "stock--low" : "stock--in") : "stock--out");
        qtyInput.max = Math.max(1, Math.min(left, MAX_PER_LINE));
        if (Number(qtyInput.value) > Number(qtyInput.max)) { qtyInput.value = qtyInput.max; }
        addBtn.disabled = left === 0;
        addBtn.textContent = left === 0 ? "Out of Stock" : "Add to Cart";
        if (left === 0) {
            wrapper.setAttribute("data-sold-out", "");
        } else {
            wrapper.removeAttribute("data-sold-out");
        }
    }

    if (productPage) {
        var params = new URLSearchParams(window.location.search);
        var product = G.getProduct(params.get("id")) || G.getProduct("GB-001");

        document.title = product.name + " | Gym Apparel CO.";
        document.getElementById("page-title").innerHTML = G.brandName(product.name);
        document.getElementById("pd-crumb").innerHTML = G.brandName(product.name.split(" — ").pop());
        var lineLink = document.getElementById("pd-line");
        lineLink.innerHTML = G.brandName(product.line);
        lineLink.href = "shop.html";
        document.getElementById("pd-detail").textContent = product.detail;
        document.getElementById("pd-price").textContent = G.money(product.price);
        document.getElementById("pd-about").innerHTML = G.brandName(product.about);
        document.getElementById("pd-specs").innerHTML =
            "<li>" + product.detail + "</li><li>Sizes: " + product.sizes.join(", ") + "</li><li>Item number: " + product.id + "</li>";

        var gallery = document.getElementById("pd-gallery");
        gallery.innerHTML = product.image
            ? '<img src="' + product.image + '" alt="' + product.alt + '" width="700" height="700"><figcaption>' + product.alt + ".</figcaption>"
            : '<div class="placeholder-tile placeholder-tile--large" aria-hidden="true"><strong>' + G.brandName(product.line) + "</strong><small>Photo coming soon</small></div>";

        var sizeSelect = document.getElementById("size");
        sizeSelect.innerHTML = product.sizes.map(function (s) {
            return '<option value="' + s + '">' + s + "</option>";
        }).join("");

        document.getElementById("product-form").addEventListener("submit", function (event) {
            event.preventDefault();
            var qty = Number(document.getElementById("qty").value) || 1;
            var added = addItem(product.id, sizeSelect.value, qty);
            if (added === 0) {
                showToast("Sorry, <strong>" + G.brandName(product.name) + "</strong> is out of stock or already at the limit in your cart.");
            } else {
                showToast("Added " + added + " &times; <strong>" + G.brandName(product.name) + "</strong> (" + sizeSelect.value + ") to your cart." +
                    (added < qty ? " Only " + added + " were available." : ""), "View cart", function () {
                    window.location.href = "cart.html";
                });
            }
        });

        sizeSelect.value = firstSizeInStock(product);
        sizeSelect.addEventListener("change", function () { renderProductStock(product); });   // each size has its own count
        document.addEventListener("gac:cartchange", function () { renderProductStock(product); });
        renderProductStock(product);
    }

    /* ---------------------------------------------------------------
       9. Keeping other open tabs in sync
       The "storage" event fires in every other tab of this site when
       localStorage changes, so a second tab shows the same cart.
       ------------------------------------------------------------- */
    window.addEventListener("storage", function (event) {
        if (event.key === CART_KEY || event.key === STOCK_KEY) {
            stock = loadStock();
            cart = loadCart();
            updateHeaderCount();
            document.dispatchEvent(new CustomEvent("gac:cartchange"));
        }
    });

    updateHeaderCount();

    // Shared with js/store.js (shop grid, checkout and confirmation)
    G.cart = {
        lines: function () { return cart.slice(); },
        available: available,
        addItem: addItem,
        clearCart: clearCart,
        completeOrder: completeOrder,
        resetDemo: resetDemo,
        totals: totals,
        itemCount: itemCount,
        lastOrder: function () { return readJSON(sessionStorage, ORDER_KEY, null); },
        showToast: showToast
    };
}());
