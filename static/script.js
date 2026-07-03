/* ==========================================================================
   BIRTHDAY WEBSITE — DARK ELEGANT THEME — JAVASCRIPT
   Handles screen transitions, confetti, sparkles, scroll reveals, and chime
   ========================================================================== */

/* ---------- DOM REFERENCES ---------- */
const countdownScreen = document.querySelector("#countdownScreen");
const introScreen = document.querySelector("#introScreen");
const emailScreen = document.querySelector("#emailScreen");
const cardScreen = document.querySelector("#cardScreen");
const openEmailButton = document.querySelector("#openEmailButton");
const openCardButton = document.querySelector("#openCardButton");
const replayButton = document.querySelector("#replayButton");
const confettiLayer = document.querySelector("#confettiLayer");
const sparkleLayer = document.querySelector("#sparkleLayer");
const scrollButtons = document.querySelectorAll("[data-scroll]");

const screens = [countdownScreen, introScreen, emailScreen, cardScreen];

/* ---------- SCREEN TRANSITIONS ---------- */
function showScreen(screen) {
  screens.forEach((item) => {
    item.classList.toggle("is-active", item === screen);
  });

  replayButton.hidden = screen === introScreen;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- AUDIO CHIME (Gentle bell-like sound) ---------- */
function playChime() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    return;
  }

  const context = new AudioContext();
  const notes = [523.25, 659.25, 783.99];

  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, context.currentTime + index * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.13, context.currentTime + index * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + index * 0.08 + 0.22);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(context.currentTime + index * 0.08);
    oscillator.stop(context.currentTime + index * 0.08 + 0.24);
  });
}

/* ---------- CONFETTI (Classic — Kept from original) ---------- */
function throwConfetti() {
  confettiLayer.replaceChildren();

  /* Luxury elegant confetti: white, cream, ivory, champagne, accent gold */
  const colors = ["#ffffff", "#faf5ef", "#f0ebe3", "#e8dfd5", "#d4af37"];
  const pieces = 52;

  for (let index = 0; index < pieces; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 0.65}s`;
    piece.style.animationDuration = `${1.7 + Math.random() * 1.5}s`;
    piece.style.backgroundColor = colors[index % colors.length];
    piece.style.transform = `rotate(${Math.random() * 180}deg)`;
    confettiLayer.append(piece);
  }

  window.setTimeout(() => confettiLayer.replaceChildren(), 3900);
}

/* ---------- SPARKLE PARTICLES (New — Dark Theme) ---------- */
function throwSparkles() {
  if (!sparkleLayer) {
    return;
  }

  sparkleLayer.replaceChildren();

  /* Gold sparkle particles that float upward */
  const sparkleColors = [
    "rgba(212, 168, 83, 0.9)",
    "rgba(232, 195, 106, 0.8)",
    "rgba(250, 245, 239, 0.7)",
    "rgba(201, 184, 150, 0.6)",
    "rgba(212, 168, 83, 0.5)",
  ];
  const particleCount = 35;

  for (let index = 0; index < particleCount; index += 1) {
    const particle = document.createElement("span");
    particle.className = "sparkle-particle";

    /* Random position across viewport */
    const leftPos = Math.random() * 100;
    const topPos = 20 + Math.random() * 60;
    const size = 2 + Math.random() * 5;
    const delay = Math.random() * 1.2;
    const duration = 1.5 + Math.random() * 2;

    particle.style.left = `${leftPos}%`;
    particle.style.top = `${topPos}%`;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.backgroundColor = sparkleColors[index % sparkleColors.length];
    particle.style.boxShadow = `0 0 ${size * 2}px ${sparkleColors[index % sparkleColors.length]}`;
    particle.style.animationDelay = `${delay}s`;
    particle.style.animationDuration = `${duration}s`;

    sparkleLayer.append(particle);
  }

  window.setTimeout(() => sparkleLayer.replaceChildren(), 4500);
}

/* ---------- COMBINED CELEBRATION EFFECT ---------- */
function celebrate() {
  throwConfetti();
  throwSparkles();
}

/* ---------- SMOOTH SCROLL TO TARGET ---------- */
function scrollToTarget(selector) {
  const target = document.querySelector(selector);
  if (!target) {
    return;
  }

  target.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- SCROLL REVEAL (Intersection Observer) ---------- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll(".scroll-reveal");

  if (!revealElements.length) {
    return;
  }

  const observerOptions = {
    root: null,
    rootMargin: "0px 0px -60px 0px",
    threshold: 0.12,
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        /* Keep observing so re-entering viewport re-triggers gracefully */
      }
    });
  }, observerOptions);

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
}

/* ---------- EVENT LISTENERS ---------- */

/* Open email screen */
openEmailButton.addEventListener("click", () => {
  showScreen(emailScreen);
});

/* Open main card screen with celebration */
openCardButton.addEventListener("click", () => {
  showScreen(cardScreen);
  playChime();
  celebrate();

  /* Initialize scroll reveals after card screen is shown */
  window.requestAnimationFrame(() => {
    initScrollReveal();
  });
});

/* Replay — go back to intro */
replayButton.addEventListener("click", () => {
  showScreen(introScreen);
});

/* Scroll buttons — navigate between panels */
scrollButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = button.dataset.scroll;
    scrollToTarget(target);
    celebrate();
  });
});

/* Escape key — return to intro */
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    showScreen(introScreen);
  }
});

/* ---------- AMBIENT SPARKLE (Subtle background effect on dark theme) ---------- */
function createAmbientSparkle() {
  const cardScreenElement = document.querySelector("#cardScreen");
  if (!cardScreenElement || !cardScreenElement.classList.contains("is-active")) {
    return;
  }

  /* Create a single subtle sparkle at random position */
  const sparkle = document.createElement("span");
  sparkle.className = "sparkle-particle";
  sparkle.style.position = "fixed";
  sparkle.style.left = `${Math.random() * 100}%`;
  sparkle.style.top = `${Math.random() * 100}%`;
  sparkle.style.width = "3px";
  sparkle.style.height = "3px";
  sparkle.style.backgroundColor = "rgba(212, 168, 83, 0.4)";
  sparkle.style.boxShadow = "0 0 8px rgba(212, 168, 83, 0.2)";
  sparkle.style.animationDuration = "3s";
  sparkle.style.zIndex = "1";

  cardScreenElement.append(sparkle);

  window.setTimeout(() => {
    sparkle.remove();
  }, 3200);
}

/* Subtle ambient sparkles every 2-4 seconds when card screen is active */
window.setInterval(() => {
  createAmbientSparkle();
}, 2500 + Math.random() * 1500);

/* ====================================================================
   LUXURY PARTICLE SYSTEMS — PREMIUM AMBIENT EFFECTS
   All functions below are NEW additions. No existing code was modified.
   ==================================================================== */

/* ---------- FLOATING GOLD DUST PARTICLES ---------- */
/* Creates slow-moving, dreamy gold dust particles that float upward */
const goldDustLayer = document.querySelector("#goldDustLayer");

function createGoldDustParticle() {
  const cardScreenElement = document.querySelector("#cardScreen");
  if (!cardScreenElement || !cardScreenElement.classList.contains("is-active")) {
    return;
  }

  if (!goldDustLayer) {
    return;
  }

  /* Limit particles to prevent performance issues */
  if (goldDustLayer.children.length > 12) {
    return;
  }

  const particle = document.createElement("span");
  particle.className = "gold-dust-particle";

  /* Random properties for organic, natural feel */
  const size = 2 + Math.random() * 4;
  const leftPos = Math.random() * 100;
  const duration = 12 + Math.random() * 18;
  const delay = Math.random() * 3;
  const driftX = -30 + Math.random() * 60;

  particle.style.width = `${size}px`;
  particle.style.height = `${size}px`;
  particle.style.left = `${leftPos}%`;
  particle.style.bottom = `-${size}px`;
  particle.style.animationDuration = `${duration}s`;
  particle.style.animationDelay = `${delay}s`;
  particle.style.opacity = `${0.2 + Math.random() * 0.4}`;

  /* Subtle horizontal drift via CSS custom property */
  particle.style.setProperty("--drift-x", `${driftX}px`);

  goldDustLayer.append(particle);

  /* Clean up particle after animation completes */
  const cleanupTime = (duration + delay) * 1000 + 500;
  window.setTimeout(() => {
    particle.remove();
  }, cleanupTime);
}

/* Spawn gold dust particles at staggered intervals */
window.setInterval(() => {
  createGoldDustParticle();
}, 3000 + Math.random() * 2000);

/* ---------- BOKEH LIGHT ORB PARTICLES ---------- */
/* Creates soft, out-of-focus light circles for dreamy high-end ambiance */
const bokehLayer = document.querySelector("#bokehLayer");

function createBokehCircle() {
  const cardScreenElement = document.querySelector("#cardScreen");
  if (!cardScreenElement || !cardScreenElement.classList.contains("is-active")) {
    return;
  }

  if (!bokehLayer) {
    return;
  }

  /* Limit bokeh circles for performance */
  if (bokehLayer.children.length > 6) {
    return;
  }

  const circle = document.createElement("span");
  circle.className = "bokeh-circle";

  /* Bokeh circles are larger and softer than sparkles */
  const size = 30 + Math.random() * 80;
  const leftPos = 5 + Math.random() * 90;
  const topPos = 10 + Math.random() * 80;
  const duration = 15 + Math.random() * 20;
  const delay = Math.random() * 5;

  /* Random bokeh color variants: gold, warm cream, soft burgundy */
  const bokehColors = [
    `radial-gradient(circle at 40% 40%, rgba(212, 168, 83, 0.10), rgba(212, 168, 83, 0.03) 50%, transparent 70%)`,
    `radial-gradient(circle at 40% 40%, rgba(232, 195, 106, 0.08), rgba(232, 195, 106, 0.02) 50%, transparent 70%)`,
    `radial-gradient(circle at 40% 40%, rgba(250, 245, 239, 0.06), rgba(250, 245, 239, 0.02) 50%, transparent 70%)`,
    `radial-gradient(circle at 40% 40%, rgba(107, 29, 58, 0.07), rgba(107, 29, 58, 0.02) 50%, transparent 70%)`,
  ];

  circle.style.width = `${size}px`;
  circle.style.height = `${size}px`;
  circle.style.left = `${leftPos}%`;
  circle.style.top = `${topPos}%`;
  circle.style.background = bokehColors[Math.floor(Math.random() * bokehColors.length)];
  circle.style.animationDuration = `${duration}s`;
  circle.style.animationDelay = `${delay}s`;

  bokehLayer.append(circle);

  /* Clean up after animation */
  const cleanupTime = (duration + delay) * 1000 + 500;
  window.setTimeout(() => {
    circle.remove();
  }, cleanupTime);
}

/* Spawn bokeh circles at slower intervals for subtlety */
window.setInterval(() => {
  createBokehCircle();
}, 5000 + Math.random() * 4000);

/* ---------- ENHANCED AMBIENT SPARKLE VARIETY ---------- */
/* Additional sparkle types for more visual richness */
function createLuxurySparkle() {
  const cardScreenElement = document.querySelector("#cardScreen");
  if (!cardScreenElement || !cardScreenElement.classList.contains("is-active")) {
    return;
  }

  /* Create a star-shaped sparkle with cross pattern */
  const sparkle = document.createElement("span");
  sparkle.className = "sparkle-particle";
  sparkle.style.position = "fixed";
  sparkle.style.left = `${Math.random() * 100}%`;
  sparkle.style.top = `${Math.random() * 100}%`;

  /* Larger sparkle with cross-shaped box-shadow */
  const sparkleSize = 2 + Math.random() * 3;
  sparkle.style.width = `${sparkleSize}px`;
  sparkle.style.height = `${sparkleSize}px`;
  sparkle.style.backgroundColor = "rgba(232, 195, 106, 0.6)";
  sparkle.style.boxShadow = `
    0 0 ${sparkleSize * 3}px rgba(212, 168, 83, 0.3),
    ${sparkleSize * 2}px 0 ${sparkleSize}px rgba(212, 168, 83, 0.1),
    -${sparkleSize * 2}px 0 ${sparkleSize}px rgba(212, 168, 83, 0.1),
    0 ${sparkleSize * 2}px ${sparkleSize}px rgba(212, 168, 83, 0.1),
    0 -${sparkleSize * 2}px ${sparkleSize}px rgba(212, 168, 83, 0.1)
  `;
  sparkle.style.animationDuration = "4s";
  sparkle.style.zIndex = "1";

  cardScreenElement.append(sparkle);

  window.setTimeout(() => {
    sparkle.remove();
  }, 4500);
}

/* Luxury sparkles appear less frequently but are more dramatic */
window.setInterval(() => {
  createLuxurySparkle();
}, 4000 + Math.random() * 3000);

/* ---------- INITIAL LUXURY EFFECTS ON CARD OPEN ---------- */
/* Enhance the celebrate() function without modifying it */
const originalOpenCardHandler = openCardButton.onclick;

/* Add luxury effects when card screen opens */
openCardButton.addEventListener("click", () => {
  /* Spawn initial batch of gold dust for grand entrance */
  for (let i = 0; i < 5; i += 1) {
    window.setTimeout(() => {
      createGoldDustParticle();
    }, i * 400);
  }

  /* Spawn initial bokeh circles */
  for (let i = 0; i < 3; i += 1) {
    window.setTimeout(() => {
      createBokehCircle();
    }, i * 800 + 500);
  }
});

/* ====================================================================
   COUNTDOWN LOGIC
   Handles timer calculation, unlock, and dev bypass
   ==================================================================== */
const countdownDays = document.querySelector("#countdownDays");
const countdownHours = document.querySelector("#countdownHours");
const countdownMinutes = document.querySelector("#countdownMinutes");
const countdownSeconds = document.querySelector("#countdownSeconds");
const countdownUnlockBtn = document.querySelector("#countdownUnlockBtn");
const countdownDevBypass = document.querySelector("#countdownDevBypass");
const countdownTimer = document.querySelector("#countdownTimer");

let countdownInterval;

function initCountdown() {
  if (!countdownScreen) return;

  const isUnlockedStr = countdownScreen.getAttribute("data-is-unlocked");
  const targetIso = countdownScreen.getAttribute("data-target-iso");
  
  if (!targetIso) return;

  const targetDate = new Date(targetIso).getTime();

  // If already unlocked from server, skip countdown completely
  if (isUnlockedStr === "true") {
    unlockWebsite(false);
    return;
  }

  // Otherwise, start timer
  function updateTimer() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance <= 0) {
      clearInterval(countdownInterval);
      showUnlockButton();
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (countdownDays) countdownDays.textContent = days.toString().padStart(2, '0');
    if (countdownHours) countdownHours.textContent = hours.toString().padStart(2, '0');
    if (countdownMinutes) countdownMinutes.textContent = minutes.toString().padStart(2, '0');
    if (countdownSeconds) countdownSeconds.textContent = seconds.toString().padStart(2, '0');
  }

  updateTimer(); // Initial call
  countdownInterval = setInterval(updateTimer, 1000);
}

function showUnlockButton() {
  if (countdownTimer) countdownTimer.style.display = "none";
  if (countdownUnlockBtn) countdownUnlockBtn.hidden = false;
}

function unlockWebsite(playAudio = true) {
  if (playAudio) playChime();

  /* Path A: Fire full-viewport unlock confetti when transitioning from
     countdown to main content. Distinct from the Flappy Gift in-game confetti. */
  if (window.triggerUnlockConfetti) {
    window.triggerUnlockConfetti();
  }

  showScreen(introScreen);
}

if (countdownUnlockBtn) {
  countdownUnlockBtn.addEventListener("click", () => unlockWebsite(true));
}

/* Dev Bypass: Triple-click within 1 second */
let bypassClickCount = 0;
let bypassClickTimer;

if (countdownDevBypass) {
  countdownDevBypass.addEventListener("click", () => {
    bypassClickCount++;
    
    clearTimeout(bypassClickTimer);
    bypassClickTimer = setTimeout(() => {
      bypassClickCount = 0;
    }, 1000);

    if (bypassClickCount >= 3) {
      clearInterval(countdownInterval);
      unlockWebsite(true);
    }
  });
}

// Initialize countdown on load
initCountdown();
