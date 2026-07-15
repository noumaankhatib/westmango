/* ===========================================================================
   Aamrit theme — global behaviours
   Vanilla replacements for the original Next.js client runtime:
     • LenisProvider          → initLenis()
     • Framer Motion whileInView / staggerContainer → initReveal()  (+ theme.css [data-reveal])
     • CountUp component       → initCountUp()
     • Hero / OrchardStory GSAP ScrollTrigger → initScrollAnimations()  (loads gsap.min.js + ScrollTrigger.min.js)
   All effects respect prefers-reduced-motion and are no-ops on touch where the
   original was. Everything is progressive-enhancement: markup works without JS.
   =========================================================================== */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Lenis smooth scroll (desktop, pointer devices only) ---------------- */
  function initLenis() {
    var isTouch = window.matchMedia("(hover: none)").matches;
    if (reduced || isTouch || typeof window.Lenis === "undefined") return;

    document.documentElement.classList.add("lenis", "lenis-smooth");

    var lenis = new window.Lenis({
      duration: 1.1,
      easing: function (t) {
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });

    window.__lenis = lenis;

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Anchor links should scroll smoothly through Lenis.
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"], a[href*="/#"]');
      if (!a) return;
      var hash = a.getAttribute("href");
      var idx = hash.indexOf("#");
      if (idx === -1) return;
      var id = hash.slice(idx + 1);
      if (!id) return;
      var target = document.getElementById(id);
      // Only intercept in-page targets (same path or root-relative homepage anchors).
      var samePage =
        hash.charAt(0) === "#" ||
        (window.location.pathname === "/" && hash.indexOf("/#") === 0);
      if (target && samePage) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -90 });
      }
    });
  }

  /* ---- Scroll reveal (IntersectionObserver) ------------------------------- */
  function initReveal() {
    var nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length) return;
    if (reduced || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) {
        n.setAttribute("data-reveal", "in");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-reveal", "in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    nodes.forEach(function (n) {
      io.observe(n);
    });
  }

  /* ---- CountUp ------------------------------------------------------------ */
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }
  function formatCount(n) {
    return n >= 1000 ? n.toLocaleString("en-IN") : String(n);
  }
  function initCountUp() {
    var nodes = document.querySelectorAll("[data-countup]");
    if (!nodes.length) return;

    function run(el) {
      var to = parseFloat(el.getAttribute("data-countup")) || 0;
      var duration = parseFloat(el.getAttribute("data-countup-duration")) || 1600;
      if (reduced) {
        el.textContent = formatCount(to);
        return;
      }
      var start = performance.now();
      function tick(now) {
        var t = Math.min(1, (now - start) / duration);
        el.textContent = formatCount(Math.round(easeOutCubic(t) * to));
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(run);
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            run(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    nodes.forEach(function (n) {
      io.observe(n);
    });
  }

  /* ---- GSAP ScrollTrigger animations -------------------------------------
     Loads vendored gsap + ScrollTrigger on demand (desktop, motion allowed),
     then wires the Hero background parallax and the OrchardStory spine/rows,
     mirroring the original components exactly.
     ------------------------------------------------------------------------ */
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="' + src + '"]');
      if (existing) {
        if (existing.getAttribute("data-loaded")) return resolve();
        existing.addEventListener("load", function () {
          resolve();
        });
        existing.addEventListener("error", reject);
        return;
      }
      var s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.addEventListener("load", function () {
        s.setAttribute("data-loaded", "1");
        resolve();
      });
      s.addEventListener("error", reject);
      document.head.appendChild(s);
    });
  }

  function initScrollAnimations() {
    var desktop = window.matchMedia("(min-width: 1024px)").matches;
    var heroBg = document.querySelector("[data-gsap-hero-bg]");
    var story = document.querySelector("[data-gsap-story]");
    if (reduced || !desktop || (!heroBg && !story)) return;

    var urls = window.AamritAssets || {};
    if (!urls.gsap || !urls.scrollTrigger) return;

    loadScript(urls.gsap)
      .then(function () {
        return loadScript(urls.scrollTrigger);
      })
      .then(function () {
        var gsap = window.gsap;
        if (!gsap) return;
        gsap.registerPlugin(window.ScrollTrigger);

        // Hero parallax (desktop ≥ 769px in original; 1024 here is fine and safe).
        var heroSection = document.querySelector("[data-gsap-hero]");
        if (heroBg && heroSection && window.matchMedia("(min-width: 769px)").matches) {
          gsap.to(heroBg, {
            yPercent: 14,
            ease: "none",
            scrollTrigger: {
              trigger: heroSection,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }

        if (story) {
          // Per-step reveal — image slides from its side, copy fades up.
          gsap.utils.toArray(".story-row").forEach(function (row, i) {
            var reverse = i % 2 === 1;
            var img = row.querySelector(".story-image");
            var copy = row.querySelector(".story-copy");
            var tl = gsap.timeline({
              scrollTrigger: {
                trigger: row,
                start: "top 80%",
                toggleActions: "play none none reverse",
              },
            });
            if (img) {
              tl.from(img, { opacity: 0, x: reverse ? 60 : -60, duration: 1.0, ease: "power3.out" }, 0);
            }
            if (copy) {
              tl.from(copy, { opacity: 0, y: 40, duration: 0.9, ease: "power3.out" }, 0.15);
            }
          });

          // Step-number badge pop.
          gsap.utils.toArray(".story-step-num").forEach(function (badge) {
            gsap.from(badge, {
              scale: 0.5,
              opacity: 0,
              duration: 0.7,
              ease: "back.out(1.7)",
              scrollTrigger: { trigger: badge, start: "top 85%", toggleActions: "play none none reverse" },
            });
          });

          // Vertical timeline draw.
          var line = story.querySelector(".story-spine-fill");
          var spine = story.querySelector(".story-spine");
          if (line && spine) {
            gsap.fromTo(
              line,
              { scaleY: 0 },
              {
                scaleY: 1,
                ease: "none",
                transformOrigin: "top center",
                scrollTrigger: { trigger: spine, start: "top 70%", end: "bottom 70%", scrub: true },
              }
            );
          }

          // Background parallax inside story.
          var storyBg = story.querySelector("[data-gsap-story-bg]");
          if (storyBg) {
            gsap.to(storyBg, {
              yPercent: 14,
              ease: "none",
              scrollTrigger: { trigger: story, start: "top bottom", end: "bottom top", scrub: true },
            });
          }
        }
      })
      .catch(function () {
        /* GSAP failed to load — markup remains fully visible, no animation. */
      });
  }

  function boot() {
    initLenis();
    initReveal();
    initCountUp();
    initScrollAnimations();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
