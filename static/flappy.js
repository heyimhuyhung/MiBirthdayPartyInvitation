/* ==========================================================================
   FLAPPY GIFT GAMIFICATION
   A hidden minigame on the countdown screen.
   ========================================================================== */

(function () {
  const modal = document.getElementById("flappyModal");
  if (!modal) return;

  const openBtn = document.getElementById("skipDaysBtn");
  const closeBtn = document.getElementById("flappyClose");
  const canvas = document.getElementById("flappyCanvas");
  const ctx = canvas.getContext("2d");
  const canvasWrapper = canvas.closest(".flappy-canvas-wrapper");
  const startOverlay = document.getElementById("flappyStartOverlay");
  const hintReveal = document.getElementById("flappyHintReveal");
  const scoreLabel = document.getElementById("flappyScore");
  const bestLabel = document.getElementById("flappyBest");

  const hintText = modal.getAttribute("data-hint") || "Secret";
  const scoreThreshold = parseInt(modal.getAttribute("data-threshold") || "100", 10);

  const hintTextValue = document.getElementById("hintTextValue");
  if (hintTextValue) hintTextValue.textContent = hintText;

  const STORAGE_BEST_KEY = "birthday_flappy_best";
  const STORAGE_UNLOCK_KEY = "birthday_flappy_unlocked";

  const CONFIG = {
    gravity: 360,
    flapVelocity: -235,
    pipeSpeed: 76,
    pipeInterval: 2.55,
    minPipeGap: 170,
    maxPipeGap: 220,
    pipeGapRatio: 0.43,
    minPipeMargin: 42,
    maxDeltaTime: 1 / 30,
    maxDevicePixelRatio: 2,
  };

  let W = 640;
  let H = 400;
  let gift;
  let pipes = [];
  let score = 0;
  let isRunning = false;
  let animationId = 0;
  let lastTime = 0;
  let pipeTimer = 0;
  let resizeFrame = 0;
  let confettiParticles = [];

  let best = parseInt(localStorage.getItem(STORAGE_BEST_KEY) || "0", 10);
  bestLabel.textContent = best;

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function scaleForHeight() {
    return clamp(H / 400, 0.78, 1.18);
  }

  function getGiftSize() {
    return clamp(Math.round(W * 0.047), 24, 34);
  }

  function getPipeWidth() {
    return clamp(Math.round(W * 0.082), 42, 58);
  }

  function getPipeGap() {
    return clamp(Math.round(H * CONFIG.pipeGapRatio), CONFIG.minPipeGap, CONFIG.maxPipeGap);
  }

  function getPipeMargin() {
    return clamp(Math.round(H * 0.14), CONFIG.minPipeMargin, 72);
  }

  function getPhysics() {
    const scale = scaleForHeight();
    return {
      gravity: CONFIG.gravity * scale,
      flapVelocity: CONFIG.flapVelocity * scale,
      pipeSpeed: CONFIG.pipeSpeed * scale,
    };
  }

  function resizeCanvas(scaleState = true) {
    const rect = canvasWrapper.getBoundingClientRect();
    const nextW = Math.max(280, Math.round(rect.width || 640));
    const nextH = Math.max(200, Math.round(rect.height || 400));
    const oldW = W || nextW;
    const oldH = H || nextH;
    const dpr = clamp(window.devicePixelRatio || 1, 1, CONFIG.maxDevicePixelRatio);

    W = nextW;
    H = nextH;

    const pixelWidth = Math.round(W * dpr);
    const pixelHeight = Math.round(H * dpr);

    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    canvas.style.width = "100%";
    canvas.style.height = "100%";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (scaleState && gift) {
      const sx = W / oldW;
      const sy = H / oldH;
      const size = getGiftSize();

      gift.x *= sx;
      gift.y *= sy;
      gift.vy *= sy;
      gift.w = size;
      gift.h = size;

      pipes.forEach((pipe) => {
        pipe.x *= sx;
        pipe.topHeight *= sy;
        pipe.gap = getPipeGap();
        pipe.width = getPipeWidth();
      });
    }

    draw();
  }

  function scheduleResize() {
    if (!modal.classList.contains("active")) return;
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => resizeCanvas(true));
  }

  function resetState() {
    const size = getGiftSize();
    gift = {
      x: clamp(Math.round(W * 0.11), 48, 72),
      y: H / 2 - size / 2,
      w: size,
      h: size,
      vy: 0,
    };
    pipes = [];
    confettiParticles = [];
    score = 0;
    isRunning = false;
    lastTime = 0;
    pipeTimer = 0;
    scoreLabel.textContent = "0";
  }

  function openModal() {
    modal.classList.add("active");

    requestAnimationFrame(() => {
      resizeCanvas(false);
      resetState();
      draw();
      startOverlay.classList.remove("hidden");
      startOverlay.querySelector("p").textContent = "Tap to start";

      if (localStorage.getItem(STORAGE_UNLOCK_KEY)) {
        hintReveal.classList.add("show");
      } else {
        hintReveal.classList.remove("show");
      }
    });
  }

  function closeModal() {
    modal.classList.remove("active");
    isRunning = false;
    cancelAnimationFrame(animationId);
  }

  function startGame(applyInitialFlap = false) {
    if (isRunning) return;

    resetState();
    if (applyInitialFlap) {
      gift.vy = getPhysics().flapVelocity;
    }
    isRunning = true;
    startOverlay.classList.add("hidden");
    spawnPipe();
    pipeTimer = CONFIG.pipeInterval;
    lastTime = performance.now();
    animationId = requestAnimationFrame(loop);
  }

  function spawnPipe() {
    const gap = getPipeGap();
    const margin = getPipeMargin();
    const maxTopHeight = Math.max(margin, H - gap - margin);
    const topHeight = margin + Math.random() * Math.max(1, maxTopHeight - margin);
    const width = getPipeWidth();

    pipes.push({
      x: W + width,
      topHeight,
      gap,
      width,
      passed: false,
    });
  }

  function flap() {
    if (!isRunning) {
      startGame(true);
      return;
    }

    gift.vy = getPhysics().flapVelocity;
  }

  function loop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000 || 1 / 60, CONFIG.maxDeltaTime);
    lastTime = timestamp;

    update(dt);
    draw();

    if (isRunning) {
      animationId = requestAnimationFrame(loop);
    }
  }

  function update(dt) {
    const physics = getPhysics();

    gift.vy += physics.gravity * dt;
    gift.y += gift.vy * dt;

    pipeTimer -= dt;
    if (pipeTimer <= 0) {
      spawnPipe();
      pipeTimer += CONFIG.pipeInterval;
    }

    pipes.forEach((pipe) => {
      pipe.x -= physics.pipeSpeed * dt;
    });
    pipes = pipes.filter((pipe) => pipe.x + pipe.width > 0);

    pipes.forEach((pipe) => {
      if (!pipe.passed && pipe.x + pipe.width < gift.x) {
        pipe.passed = true;
        score += 1;
        scoreLabel.textContent = score;
        checkHint();
      }
    });

    if (gift.y + gift.h > H || gift.y < 0) {
      gameOver();
      return;
    }

    for (const pipe of pipes) {
      const inXRange = gift.x + gift.w > pipe.x && gift.x < pipe.x + pipe.width;
      const hitsTop = gift.y < pipe.topHeight;
      const hitsBottom = gift.y + gift.h > pipe.topHeight + pipe.gap;
      if (inXRange && (hitsTop || hitsBottom)) {
        gameOver();
        return;
      }
    }
  }

  function checkHint() {
    if (score >= scoreThreshold) {
      localStorage.setItem(STORAGE_UNLOCK_KEY, "true");
      isRunning = false;
      cancelAnimationFrame(animationId);
      hintReveal.classList.add("show");
      burstConfetti();
    }
  }

  function gameOver() {
    isRunning = false;
    cancelAnimationFrame(animationId);

    if (score > best) {
      best = score;
      localStorage.setItem(STORAGE_BEST_KEY, best);
      bestLabel.textContent = best;
    }

    startOverlay.classList.remove("hidden");
    startOverlay.querySelector("p").textContent = "Ouch! Score: " + score + ". Tap to retry";
  }

  function drawRoundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawGift(x, y, w, h) {
    ctx.fillStyle = "#D4A853";
    drawRoundRect(x, y, w, h, 4);
    ctx.fill();
    ctx.fillStyle = "#6b1d3a";
    ctx.fillRect(x + w / 2 - 3, y, 6, h);
    ctx.fillRect(x, y + h / 2 - 3, w, 6);
  }

  function drawPillar(x, y, width, height, isTop) {
    ctx.fillStyle = "rgba(212, 168, 83, 0.15)";
    ctx.fillRect(x, y, width, height);

    ctx.strokeStyle = "rgba(212, 168, 83, 0.6)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);

    ctx.strokeStyle = "rgba(212, 168, 83, 0.3)";
    ctx.beginPath();
    ctx.moveTo(x + 10, y);
    ctx.lineTo(x + 10, y + height);
    ctx.moveTo(x + width - 10, y);
    ctx.lineTo(x + width - 10, y + height);
    ctx.stroke();

    ctx.fillStyle = "#D4A853";
    if (isTop) {
      ctx.fillRect(x - 4, y + height - 8, width + 8, 8);
    } else {
      ctx.fillRect(x - 4, y, width + 8, 8);
    }
  }

  function burstConfetti() {
    confettiParticles = [];
    const colors = ["#D4A853", "#6b1d3a", "#FAF5EF", "#E8C36A"];
    for (let i = 0; i < 50; i += 1) {
      confettiParticles.push({
        x: W / 2,
        y: H / 2,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8 - 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 80,
      });
    }
    animateConfetti();
  }

  function animateConfetti() {
    ctx.fillStyle = "rgba(18, 18, 18, 0.2)";
    ctx.fillRect(0, 0, W, H);

    confettiParticles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.15;
      particle.life -= 1;
      ctx.fillStyle = particle.color;
      ctx.fillRect(particle.x, particle.y, 6, 6);
    });
    confettiParticles = confettiParticles.filter((particle) => particle.life > 0);

    drawGift(gift.x, gift.y, gift.w, gift.h);

    if (confettiParticles.length > 0) {
      requestAnimationFrame(animateConfetti);
    }
  }

  function draw() {
    ctx.fillStyle = "#121212";
    ctx.fillRect(0, 0, W, H);

    const grad = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, Math.max(W, H) * 0.55);
    grad.addColorStop(0, "rgba(107, 29, 58, 0.2)");
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    pipes.forEach((pipe) => {
      drawPillar(pipe.x, 0, pipe.width, pipe.topHeight, true);
      drawPillar(pipe.x, pipe.topHeight + pipe.gap, pipe.width, H - (pipe.topHeight + pipe.gap), false);
    });

    if (gift) {
      drawGift(gift.x, gift.y, gift.w, gift.h);
    }
  }

  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    flap();
  });

  document.addEventListener("keydown", (event) => {
    if (event.code === "Space" && modal.classList.contains("active")) {
      event.preventDefault();
      flap();
    }
  });

  window.addEventListener("resize", scheduleResize);

  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(scheduleResize);
    resizeObserver.observe(canvasWrapper);
  }

  if (openBtn) openBtn.addEventListener("click", openModal);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
})();
