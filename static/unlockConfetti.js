/* ==========================================================================
   UNLOCK CONFETTI — Full-Viewport Falling Confetti Effect
   Triggered when the birthday countdown reaches zero (site unlocks).

   This is DISTINCT from the Flappy Gift minigame's burstConfetti() function,
   which is a canvas-scoped, in-game celebration. This effect covers the
   entire viewport with a separate canvas overlay.

   Exposed global: window.triggerUnlockConfetti(count)
   - count: number of confetti pieces (default 160)

   Called from two paths:
     Path A — Live unlock: countdown timer reaches 0 while page is open
     Path B — Already unlocked: page loads after birthday has passed

   Respects prefers-reduced-motion: does nothing if user prefers reduced motion.
   ========================================================================== */

(function () {
  'use strict';

  var canvas, ctx, particles, animationId;

  /* ── Ensure the confetti canvas exists ── */
  function ensureCanvas() {
    if (canvas) return;

    canvas = document.createElement('canvas');
    canvas.id = 'unlockConfettiCanvas';

    /* Fixed overlay, pointer-events none so it doesn't block interaction */
    canvas.style.position = 'fixed';
    canvas.style.inset = '0';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '9999';
    canvas.style.width = '100%';
    canvas.style.height = '100%';

    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  /* ── Resize canvas to match viewport ── */
  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  /* ── Spawn confetti particles ── */
  function spawnParticles(count) {
    /* Luxury white/gold/cream palette — sang trọng, phù hợp dark elegant theme */
    var colors = [
      '#ffffff',           /* pure white */
      '#faf5ef',           /* warm cream */
      '#f0ebe3',           /* soft ivory */
      '#e8dfd5',           /* light champagne */
      '#d4af37'            /* accent gold (sparse) */
    ];
    particles = [];

    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.3,
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 3,
        size: 4 + Math.random() * 5,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 220 + Math.random() * 80
      });
    }
  }

  /* ── Animation loop ── */
  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(function (p) {
      /* Physics: gravity, drift, rotation */
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03;                /* Subtle gravity pull */
      p.rotation += p.rotationSpeed;
      p.life--;

      /* Draw rotated confetti rectangle */
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;

      /* Slight transparency as life fades */
      ctx.globalAlpha = Math.min(1, p.life / 40);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    });

    /* Remove dead particles */
    particles = particles.filter(function (p) {
      return p.life > 0 && p.y < canvas.height + 40;
    });

    /* Continue or clean up */
    if (particles.length > 0) {
      animationId = requestAnimationFrame(loop);
    } else {
      /* All particles gone — remove canvas to free resources */
      window.removeEventListener('resize', resize);
      canvas.remove();
      canvas = null;
      ctx = null;
    }
  }

  /* ── Public API ── */
  window.triggerUnlockConfetti = function (count) {
    count = count || 160;

    /* Respect reduced motion preference */
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    ensureCanvas();
    spawnParticles(count);
    cancelAnimationFrame(animationId);
    loop();
  };
})();
