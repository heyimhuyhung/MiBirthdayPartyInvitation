/* ==========================================================================
   SCROLL REVEAL — Enhanced data-reveal Attribute System
   Uses IntersectionObserver to reveal elements as they enter the viewport.

   Attributes:
     data-reveal          — slide-up + fade (default)
     data-reveal="fade"   — fade-only (no vertical translation)
     data-reveal-delay="1|2|3" — staggered transition delays (100ms / 200ms / 300ms)

   This system coexists with the original .scroll-reveal / .is-visible system
   in script.js. Both can run simultaneously without conflict.

   Respects prefers-reduced-motion: elements are instantly visible.
   Falls back gracefully when IntersectionObserver is unavailable.
   ========================================================================== */

(function () {
  'use strict';

  /* ── Configuration ── */
  var REVEAL_SELECTOR = '[data-reveal]';
  var THRESHOLD = 0.15;
  var ROOT_MARGIN = '0px 0px -10% 0px';

  /* ── Main initialization ── */
  function initScrollReveal() {
    var targets = document.querySelectorAll(REVEAL_SELECTOR);
    if (!targets.length) return;

    /* Fallback: if IntersectionObserver is not supported, reveal everything */
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }

    /* Reduced motion: skip animation, reveal all immediately */
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }

    /* Create observer — once an element enters the viewport, reveal it
       and stop observing (one-shot reveal, never re-triggers) */
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: THRESHOLD, rootMargin: ROOT_MARGIN }
    );

    /* Observe every [data-reveal] element */
    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ── Initialize on DOMContentLoaded ── */
  document.addEventListener('DOMContentLoaded', initScrollReveal);
})();
