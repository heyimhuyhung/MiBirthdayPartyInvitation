/* ==========================================================================
   LIGHTBOX — Full-Size Memory Photo Viewer
   Opens a dark overlay with the clicked image at full resolution.

   Trigger: Any <img> with class "lightbox-trigger".
   Caption: Reads from data-caption attribute on the <img>, or from the nearest
            <figcaption> within the parent .opening-photo-frame / .reason-card.

   Close methods:
     - Click the × button
     - Click the dark backdrop
     - Press Escape

   IIFE-wrapped, zero global leakage.
   ========================================================================== */

(function () {
  'use strict';

  var TRIGGER_SELECTOR = 'img.lightbox-trigger';

  /* ── Build the overlay DOM (once) ── */
  function buildOverlay() {
    var overlay = document.createElement('div');
    overlay.id = 'lightboxOverlay';
    overlay.className = 'lightbox-overlay';

    /* Close button */
    var closeBtn = document.createElement('button');
    closeBtn.className = 'lightbox-close';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.innerHTML = '&times;';

    /* Full-size image */
    var imageEl = document.createElement('img');
    imageEl.className = 'lightbox-image';
    imageEl.src = '';
    imageEl.alt = '';

    /* Caption text */
    var captionEl = document.createElement('p');
    captionEl.className = 'lightbox-caption';

    overlay.appendChild(closeBtn);
    overlay.appendChild(imageEl);
    overlay.appendChild(captionEl);
    document.body.appendChild(overlay);

    return overlay;
  }

  /* ── Main initialization ── */
  function initLightbox() {
    var triggers = document.querySelectorAll(TRIGGER_SELECTOR);
    if (!triggers.length) return;

    var overlay = buildOverlay();
    var imageEl = overlay.querySelector('.lightbox-image');
    var captionEl = overlay.querySelector('.lightbox-caption');
    var closeBtn = overlay.querySelector('.lightbox-close');

    /* ── Open lightbox ── */
    function open(src, alt, caption) {
      imageEl.src = src;
      imageEl.alt = alt || '';
      captionEl.textContent = caption || '';
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    /* ── Close lightbox ── */
    function close() {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    }

    /* ── Click triggers ── */
    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        /* Try to read caption from multiple sources */
        var caption =
          trigger.dataset.caption ||
          /* From .opening-photo-frame figcaption */
          (trigger.closest('.opening-photo-frame') &&
            trigger.closest('.opening-photo-frame').querySelector('figcaption') &&
            trigger.closest('.opening-photo-frame').querySelector('figcaption').textContent) ||
          /* From .reason-card paragraph */
          (trigger.closest('.reason-card') &&
            trigger.closest('.reason-card').querySelector('p') &&
            trigger.closest('.reason-card').querySelector('p').textContent) ||
          '';
        open(trigger.src, trigger.alt, caption);
      });
    });

    /* ── Close handlers ── */
    closeBtn.addEventListener('click', close);

    /* Click on backdrop (not on image/caption/button) */
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });

    /* Escape key */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('active')) {
        close();
      }
    });
  }

  /* ── Initialize on DOMContentLoaded ── */
  document.addEventListener('DOMContentLoaded', initLightbox);
})();
