/* ===========================================================================
   Aamrit header — sticky shadow, mobile drawer, account dropdown, search.
   Vanilla port of components/shop/ShopNavClient.tsx interactions.
   =========================================================================== */
(function () {
  "use strict";

  var header = document.querySelector("[data-header]");
  if (!header) return;

  /* Sticky shadow on scroll (scrolled > 8px). */
  function onScroll() {
    if (window.scrollY > 8) header.setAttribute("data-scrolled", "true");
    else header.removeAttribute("data-scrolled");
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile drawer toggle + body scroll-lock + Escape to close. */
  var menuBtn = header.querySelector("[data-menu-toggle]");
  var drawer = header.querySelector("[data-mobile-drawer]");
  var prevOverflow = "";

  function setMobile(open) {
    if (!drawer || !menuBtn) return;
    drawer.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    var iconOpen = menuBtn.querySelector("[data-icon-menu]");
    var iconClose = menuBtn.querySelector("[data-icon-close]");
    if (iconOpen) iconOpen.hidden = open;
    if (iconClose) iconClose.hidden = !open;
    if (open) {
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = prevOverflow;
    }
  }
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function () {
      setMobile(drawer.hidden);
    });
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMobile(false);
    });
  }

  /* Account dropdown — toggle + click-outside + Escape. */
  var accountWrap = header.querySelector("[data-account]");
  var accountBtn = header.querySelector("[data-account-toggle]");
  var accountMenu = header.querySelector("[data-account-menu]");

  function setAccount(open) {
    if (!accountMenu || !accountBtn) return;
    accountMenu.hidden = !open;
    accountBtn.setAttribute("aria-expanded", String(open));
  }
  if (accountBtn && accountMenu) {
    accountBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setAccount(accountMenu.hidden);
    });
    document.addEventListener("mousedown", function (e) {
      if (accountWrap && !accountWrap.contains(e.target)) setAccount(false);
    });
  }

  /* Search bar slide-down toggle. */
  var searchBtn = header.querySelector("[data-search-toggle]");
  var searchBar = header.querySelector("[data-search-bar]");
  var searchClose = header.querySelector("[data-search-close]");

  function setSearch(open) {
    if (!searchBar) return;
    searchBar.hidden = !open;
    if (open) {
      var input = searchBar.querySelector("input[type=search], input[name=q]");
      if (input) input.focus();
    }
  }
  if (searchBtn && searchBar) {
    searchBtn.addEventListener("click", function () {
      setSearch(searchBar.hidden);
    });
  }
  if (searchClose) {
    searchClose.addEventListener("click", function () {
      setSearch(false);
    });
  }

  /* Global Escape closes whatever is open. */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (drawer && !drawer.hidden) setMobile(false);
    if (accountMenu && !accountMenu.hidden) setAccount(false);
    if (searchBar && !searchBar.hidden) setSearch(false);
  });
})();
