/* ===========================================================================
   Aamrit cart — AJAX add / update / remove against the Shopify Cart API.
   Replaces the original Server Actions in app/cart/actions.ts with native
   /cart/*.js endpoints. Updates the header cart-count bubble with the same
   spring "pop" the original Framer Motion badge had (via CSS animation class).
   =========================================================================== */
(function () {
  "use strict";

  var routes = window.routes || {};
  var cartAdd = (routes.cart_add_url || "/cart/add") + ".js";
  var cartChange = (routes.cart_change_url || "/cart/change") + ".js";
  var cartUrl = (routes.cart_url || "/cart") + ".js";

  function formatMoney(cents) {
    // Mirrors Intl en-IN INR, no decimals — matches the original formatPrice().
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: window.Shopify && window.Shopify.currency ? window.Shopify.currency.active : "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(cents / 100);
    } catch (e) {
      return "₹" + Math.round(cents / 100);
    }
  }

  function updateCount(count) {
    var bubbles = document.querySelectorAll("[data-cart-count]");
    bubbles.forEach(function (b) {
      if (count > 0) {
        b.textContent = count > 99 ? "99+" : String(count);
        b.hidden = false;
        // Re-trigger the spring pop.
        b.classList.remove("cart-bubble-pop");
        void b.offsetWidth;
        b.classList.add("cart-bubble-pop");
      } else {
        b.hidden = true;
      }
    });
    document.querySelectorAll("[data-cart-aria]").forEach(function (el) {
      el.setAttribute("aria-label", "Cart (" + count + " items)");
    });
  }

  function refreshCount() {
    fetch(cartUrl, { headers: { Accept: "application/json" } })
      .then(function (r) {
        return r.json();
      })
      .then(function (cart) {
        updateCount(cart.item_count);
      })
      .catch(function () {});
  }

  /* ---- Add to cart -------------------------------------------------------- */
  document.addEventListener("submit", function (e) {
    var form = e.target.closest("[data-add-to-cart]");
    if (!form) return;
    e.preventDefault();

    var btn = form.querySelector('[type="submit"]');
    var original = btn ? btn.innerHTML : "";
    if (btn) {
      btn.setAttribute("aria-busy", "true");
      btn.disabled = true;
      btn.dataset.original = original;
      var loading = btn.getAttribute("data-loading-text");
      if (loading) btn.innerHTML = loading;
    }

    var formData = new FormData(form);
    fetch(cartAdd, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData,
    })
      .then(function (r) {
        return r.json().then(function (body) {
          return { ok: r.ok, body: body };
        });
      })
      .then(function (res) {
        if (!res.ok) {
          var msg = (res.body && res.body.description) || "Could not add to cart.";
          showFormError(form, msg);
          return;
        }
        showFormSuccess(form);
        refreshCount();
        openCartDrawer();
      })
      .catch(function () {
        showFormError(form, "Network error. Please try again.");
      })
      .finally(function () {
        if (btn) {
          btn.removeAttribute("aria-busy");
          btn.disabled = false;
          btn.innerHTML = btn.dataset.original || original;
        }
      });
  });

  function showFormError(form, msg) {
    var box = form.querySelector("[data-cart-error]");
    if (box) {
      box.textContent = msg;
      box.hidden = false;
    }
  }
  function showFormSuccess(form) {
    var box = form.querySelector("[data-cart-error]");
    if (box) box.hidden = true;
    var ok = form.querySelector("[data-cart-success]");
    if (ok) {
      ok.hidden = false;
      setTimeout(function () {
        ok.hidden = true;
      }, 2500);
    }
  }

  /* ---- Cart line quantity changes (cart page) ----------------------------- */
  document.addEventListener("click", function (e) {
    var stepper = e.target.closest("[data-qty-step]");
    if (!stepper) return;
    e.preventDefault();
    var line = stepper.closest("[data-cart-line]");
    if (!line) return;
    var input = line.querySelector("[data-qty-input]");
    var dir = stepper.getAttribute("data-qty-step");
    var current = parseInt(input.value, 10) || 0;
    var next = dir === "up" ? current + 1 : Math.max(0, current - 1);
    changeLine(line, next);
  });

  document.addEventListener("change", function (e) {
    var input = e.target.closest("[data-qty-input]");
    if (!input) return;
    var line = input.closest("[data-cart-line]");
    if (!line) return;
    var next = Math.max(0, parseInt(input.value, 10) || 0);
    changeLine(line, next);
  });

  document.addEventListener("click", function (e) {
    var rm = e.target.closest("[data-cart-remove]");
    if (!rm) return;
    e.preventDefault();
    var line = rm.closest("[data-cart-line]");
    if (line) changeLine(line, 0);
  });

  function changeLine(line, quantity) {
    var key = line.getAttribute("data-cart-line");
    line.setAttribute("aria-busy", "true");
    line.style.opacity = "0.5";
    fetch(cartChange, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ id: key, quantity: quantity }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (cart) {
        updateCount(cart.item_count);
        // Re-render cart page region by reloading the section markup.
        if (window.location.pathname.indexOf("/cart") === 0) {
          window.location.reload();
        } else {
          line.removeAttribute("aria-busy");
          line.style.opacity = "";
        }
      })
      .catch(function () {
        line.removeAttribute("aria-busy");
        line.style.opacity = "";
      });
  }

  /* ---- Optional cart drawer ----------------------------------------------- */
  function openCartDrawer() {
    var drawer = document.querySelector("[data-cart-drawer]");
    if (!drawer) return;
    drawer.setAttribute("data-open", "true");
    document.body.style.overflow = "hidden";
    fetch(cartUrl)
      .then(function (r) {
        return r.json();
      })
      .then(function (cart) {
        renderDrawer(drawer, cart);
      })
      .catch(function () {});
  }
  function closeCartDrawer() {
    var drawer = document.querySelector("[data-cart-drawer]");
    if (!drawer) return;
    drawer.removeAttribute("data-open");
    document.body.style.overflow = "";
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-cart-drawer-close]") || e.target.matches("[data-cart-drawer-overlay]")) {
      closeCartDrawer();
    }
    if (e.target.closest("[data-cart-drawer-open]")) {
      e.preventDefault();
      openCartDrawer();
    }
  });

  function renderDrawer(drawer, cart) {
    var body = drawer.querySelector("[data-cart-drawer-body]");
    var footTotal = drawer.querySelector("[data-cart-drawer-total]");
    if (!body) return;
    if (!cart.items || cart.items.length === 0) {
      body.innerHTML = '<p class="text-center text-charcoal/60 py-10">Your cart is empty.</p>';
      if (footTotal) footTotal.textContent = formatMoney(0);
      return;
    }
    body.innerHTML = cart.items
      .map(function (item) {
        return (
          '<div class="flex gap-3 py-3 border-b border-cream-100" data-cart-line="' +
          item.key +
          '">' +
          (item.image ? '<img src="' + item.image + '" alt="" class="w-16 h-16 rounded-xl object-cover" width="64" height="64" loading="lazy">' : "") +
          '<div class="flex-1 min-w-0">' +
          '<p class="font-medium text-charcoal text-sm truncate">' + item.product_title + "</p>" +
          '<p class="text-xs text-charcoal/60">' + item.variant_title + "</p>" +
          '<p class="text-sm text-saffron font-semibold mt-1">' + formatMoney(item.final_line_price) + "</p>" +
          "</div>" +
          '<button type="button" data-cart-remove aria-label="Remove" class="text-charcoal/40 hover:text-red-600 self-start">&times;</button>' +
          "</div>"
        );
      })
      .join("");
    if (footTotal) footTotal.textContent = formatMoney(cart.total_price);
  }

  // Keep the count fresh on load (in case of bfcache restores).
  document.addEventListener("DOMContentLoaded", refreshCount);
})();
