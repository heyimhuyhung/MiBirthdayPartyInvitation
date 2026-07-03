(function () {
  'use strict';

  var CARD_SELECTOR = '.flip-card';

  function setPressedState(card, flipped) {
    card.classList.toggle('is-flipped', flipped);
    card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
  }

  function toggleCard(card) {
    setPressedState(card, !card.classList.contains('is-flipped'));
  }

  function initFlipCard(card) {
    var inner = card.querySelector('.flip-card-inner');
    if (!inner || card.dataset.flipReady === 'true') return;

    card.dataset.flipReady = 'true';
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-pressed', 'false');

    if (!card.hasAttribute('aria-label')) {
      card.setAttribute('aria-label', card.dataset.flipLabel || 'Reveal message');
    }

    card.addEventListener(
      'click',
      function (event) {
        event.preventDefault();
        event.stopPropagation();
        toggleCard(card);
      },
      true
    );

    card.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleCard(card);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var cards = document.querySelectorAll(CARD_SELECTOR);
    cards.forEach(function (card) {
      initFlipCard(card);
    });
  });
})();
