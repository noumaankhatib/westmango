/* ===========================================================================
   Article page — reading progress bar + table-of-contents active highlight.
   Vanilla port of components/blog/ReadingProgress.tsx and TableOfContents.tsx.
   No-op unless the article markup (data-reading-progress / [data-toc]) is present.
   =========================================================================== */
(function () {
  "use strict";

  /* ---- Reading progress ---- */
  var bar = document.querySelector("[data-reading-progress]");
  if (bar) {
    var update = function () {
      var el = document.documentElement;
      var total = el.scrollHeight - el.clientHeight;
      var pct = total > 0 ? (el.scrollTop / total) * 100 : 0;
      bar.style.width = pct + "%";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ---- Table of contents active heading ---- */
  var toc = document.querySelector("[data-toc]");
  if (toc && "IntersectionObserver" in window) {
    var links = Array.prototype.slice.call(toc.querySelectorAll("a[href^='#']"));
    if (links.length) {
      var byId = {};
      links.forEach(function (a) {
        var id = a.getAttribute("href").slice(1);
        byId[id] = a;
      });
      var setActive = function (id) {
        links.forEach(function (a) {
          var on = a.getAttribute("href").slice(1) === id;
          a.classList.toggle("border-gold-600", on);
          a.classList.toggle("text-charcoal-900", on);
          a.classList.toggle("font-medium", on);
          a.classList.toggle("border-transparent", !on);
          a.classList.toggle("text-charcoal/55", !on);
        });
      };
      var targets = Object.keys(byId)
        .map(function (id) {
          return document.getElementById(id);
        })
        .filter(Boolean);
      var io = new IntersectionObserver(
        function (entries) {
          var visible = entries
            .filter(function (e) {
              return e.isIntersecting;
            })
            .sort(function (a, b) {
              return a.boundingClientRect.top - b.boundingClientRect.top;
            });
          if (visible[0]) setActive(visible[0].target.id);
        },
        { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
      );
      targets.forEach(function (el) {
        io.observe(el);
      });
    }
  }
})();
