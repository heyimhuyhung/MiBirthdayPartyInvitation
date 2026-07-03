(function () {
  const REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (REDUCE_MOTION) return;

  const MAX_PARTICLES = 300;

  let canvas, ctx;
  let activeParticles = [];
  let isLooping = false;

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.id = 'scrollCelebrationCanvas';
    Object.assign(canvas.style, {
      position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '9999',
    });
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  function resize() {
    if (canvas) { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  }

  const PRESETS = { confetti: spawnConfetti, balloon: spawnBalloons, spark: spawnSpark, star: spawnStars, firework: spawnFirework };

  function spawnConfetti(count) {
    const colors = ['#ff7aa2', '#ffd166', '#8ecae6', '#c9b8ff', '#d4af37'];
    for (let i = 0; i < count; i++) {
      activeParticles.push({
        type: 'rect', x: Math.random() * canvas.width, y: -20,
        vx: (Math.random() - 0.5) * 2.5, vy: 2 + Math.random() * 2.5,
        size: 4 + Math.random() * 4, rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 7,
        color: colors[Math.floor(Math.random() * colors.length)], life: 140,
      });
    }
  }

  function spawnBalloons(count) {
    const colors = ['#D4537E', '#BA7517', '#8ecae6', '#D85A30'];
    for (let i = 0; i < count; i++) {
      activeParticles.push({
        type: 'balloon', x: Math.random() * canvas.width, y: canvas.height + 40,
        vx: (Math.random() - 0.5) * 0.6, vy: -(1.2 + Math.random() * 1.2),
        sway: Math.random() * Math.PI * 2, size: 16 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)], life: 220,
      });
    }
  }

  function spawnSpark(count, originX, originY) {
    const ox = originX ?? canvas.width / 2;
    const oy = originY ?? canvas.height / 2;
    const colors = ['#ffd166', '#ff7aa2', '#f4c0d1'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 5;
      activeParticles.push({
        type: 'spark', x: ox, y: oy,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 2,
        color: colors[Math.floor(Math.random() * colors.length)], life: 45,
      });
    }
  }

  function spawnFirework(count, originX, originY) {
    const ox = originX ?? canvas.width / 2;
    const oy = originY ?? canvas.height / 2;
    const colors = ['#ff7aa2', '#ffd166', '#8ecae6', '#c9b8ff', '#d4af37'];
    for (let i = 0; i < count * 1.25; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 5;
      activeParticles.push({
        type: 'firework', x: ox, y: oy,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 90 + Math.floor(Math.random() * 20),
        initialLife: 90 + Math.floor(Math.random() * 20),
      });
    }
  }

  function spawnStars(count) {
    const colors = ['#8ecae6', '#c9b8ff', '#ffd166'];
    for (let i = 0; i < count; i++) {
      activeParticles.push({
        type: 'star', x: Math.random() * canvas.width, y: Math.random() * canvas.height * 0.6,
        vx: 0, vy: 0.3 + Math.random() * 0.3, size: 6 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        twinkle: Math.random() * Math.PI * 2, life: 150,
      });
    }
  }

  function drawStarPath(r) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
      const innerAngle = angle + Math.PI / 5;
      ctx.lineTo(Math.cos(innerAngle) * r * 0.45, Math.sin(innerAngle) * r * 0.45);
    }
    ctx.closePath();
  }

  function drawParticle(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.type === 'rect') {
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    } else if (p.type === 'balloon') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 0.75, p.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-4, p.size * 0.9);
      ctx.lineTo(4, p.size * 0.9);
      ctx.lineTo(0, p.size * 1.1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.moveTo(0, p.size * 1.1);
      ctx.lineTo(0, p.size * 1.6);
      ctx.stroke();
    } else if (p.type === 'spark') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'firework') {
      const alpha = Math.max(0, p.life / (p.initialLife || 90));
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-p.vx * 3, -p.vy * 3);
      ctx.stroke();
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (p.type === 'star') {
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(p.twinkle);
      ctx.fillStyle = p.color;
      drawStarPath(p.size);
      ctx.fill();
    }
    ctx.restore();
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    activeParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.type === 'rect') { p.vy += 0.03; p.rotation += p.rotationSpeed; }
      else if (p.type === 'balloon') { p.sway += 0.05; p.x += Math.sin(p.sway) * 0.4; }
      else if (p.type === 'spark') { p.vx *= 0.94; p.vy *= 0.94; }
      else if (p.type === 'firework') { p.vx *= 0.98; p.vy *= 0.98; p.vy += 0.02; }
      else if (p.type === 'star') { p.twinkle += 0.08; }
      p.life--;
    });
    activeParticles = activeParticles.filter((p) => p.life > 0);
    activeParticles.forEach(drawParticle);

    if (activeParticles.length > 0) {
      requestAnimationFrame(loop);
    } else {
      isLooping = false;
      canvas.remove();
      window.removeEventListener('resize', resize);
      canvas = null;
    }
  }

  window.triggerScrollCelebration = function (type, opts) {
    if (REDUCE_MOTION || !PRESETS[type]) return;
    const available = MAX_PARTICLES - activeParticles.length;
    if (available <= 0) return;
    ensureCanvas();
    const count = Math.min((opts && opts.count) || 24, available);
    if (count <= 0) return;
    PRESETS[type](count, opts && opts.x, opts && opts.y);
    if (!isLooping) { isLooping = true; loop(); }
  };

  function initSectionTriggers() {
    const targets = document.querySelectorAll('[data-celebrate]');
    if (!targets.length || !('IntersectionObserver' in window)) return;

    // Reveal-once: each section fires its effect a single time. To re-fire every time a
    // section scrolls back into view instead, remove the `obs.unobserve(entry.target)` line —
    // not recommended as the default, gets noisy fast on a page this long.
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const type = entry.target.getAttribute('data-celebrate');
            const rect = entry.target.getBoundingClientRect();
            window.triggerScrollCelebration(type, {
              x: rect.left + rect.width / 2,
              y: rect.top + rect.height / 2,
            });
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -10% 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  document.addEventListener('DOMContentLoaded', initSectionTriggers);
})();
