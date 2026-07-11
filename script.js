/* =============================================================
 * Premium Interactive Romantic Website
 * Handles: sky animations, petals, particles, shooting stars,
 * screen navigation (buttons + swipe), typewriter, rose bloom,
 * playful dodging button, confetti, and music control.
 * ============================================================= */

(() => {
  "use strict";

  /* ---------- Elements ---------- */
  const stage        = document.getElementById("stage");
  const screens      = Array.from(document.querySelectorAll(".screen"));
  const navControls  = document.getElementById("nav-controls");
  const prevBtn      = document.getElementById("prev-btn");
  const nextBtn      = document.getElementById("next-btn");
  const dotsWrap     = document.getElementById("dots");
  const rose         = document.getElementById("rose");
  const openingWrap  = document.querySelector(".opening-wrap");
  const music        = document.getElementById("bg-music");
  const musicBtn     = document.getElementById("music-toggle");
  const musicOn      = document.getElementById("music-on-icon");
  const musicOff     = document.getElementById("music-off-icon");
  const yesBtn       = document.getElementById("yes-btn");
  const noBtn        = document.getElementById("no-btn");
  const noMsg        = document.getElementById("no-msg");
  const seeYou       = document.getElementById("see-you");
  const petalsLayer  = document.getElementById("petals");
  const particlesLayer = document.getElementById("particles");

  // Ordered narrative screens (opening handled separately).
  const flow = ["1", "2", "3", "4"];
  let currentIndex = -1; // -1 = opening screen
  let started = false;
  let noDodgeCount = 0;

  /* ---------- Petals ---------- */
  function spawnPetal() {
    const p = document.createElement("div");
    p.className = "petal";
    const size = 10 + Math.random() * 16;
    p.style.width  = size + "px";
    p.style.height = (size * 0.75) + "px";
    p.style.left = Math.random() * 100 + "vw";
    p.style.setProperty("--drift", (Math.random() * 200 - 100) + "px");
    const duration = 9 + Math.random() * 10;
    p.style.animationDuration = duration + "s";
    p.style.opacity = 0.5 + Math.random() * 0.5;
    petalsLayer.appendChild(p);
    setTimeout(() => p.remove(), duration * 1000 + 500);
  }

  let petalInterval = setInterval(spawnPetal, 900);
  for (let i = 0; i < 8; i++) setTimeout(spawnPetal, i * 400);

  /* ---------- Floating particles ---------- */
  function spawnParticle() {
    const p = document.createElement("div");
    p.className = "particle";
    p.style.left = Math.random() * 100 + "vw";
    p.style.top  = (90 + Math.random() * 20) + "vh";
    p.style.setProperty("--drift", (Math.random() * 80 - 40) + "px");
    const duration = 14 + Math.random() * 10;
    p.style.animationDuration = duration + "s";
    p.style.opacity = 0.4 + Math.random() * 0.4;
    particlesLayer.appendChild(p);
    setTimeout(() => p.remove(), duration * 1000 + 500);
  }
  setInterval(spawnParticle, 700);

  /* ---------- Shooting stars canvas ---------- */
  const canvas = document.getElementById("shooting-stars");
  const ctx = canvas.getContext("2d");
  let shooters = [];

  function resizeCanvas() {
    canvas.width  = window.innerWidth  * window.devicePixelRatio;
    canvas.height = window.innerHeight * window.devicePixelRatio;
    canvas.style.width  = window.innerWidth  + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function spawnShootingStar() {
    const startX = Math.random() * window.innerWidth * 0.6;
    const startY = Math.random() * window.innerHeight * 0.4;
    const angle = (Math.PI / 4) + (Math.random() * 0.3 - 0.15);
    const speed = 8 + Math.random() * 5;
    shooters.push({
      x: startX, y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      trail: [],
    });
  }

  function tickCanvas() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    shooters.forEach(s => {
      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 20) s.trail.shift();
      s.x += s.vx;
      s.y += s.vy;
      s.life -= 0.008;

      // draw trail
      for (let i = 0; i < s.trail.length; i++) {
        const t = s.trail[i];
        const alpha = (i / s.trail.length) * s.life;
        ctx.beginPath();
        ctx.arc(t.x, t.y, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fill();
      }
      // head
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${s.life})`;
      ctx.shadowColor = "#fff";
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    shooters = shooters.filter(s => s.life > 0 && s.x < window.innerWidth + 100 && s.y < window.innerHeight + 100);
    requestAnimationFrame(tickCanvas);
  }
  tickCanvas();

  // random shooting stars every few seconds
  function shootingLoop() {
    spawnShootingStar();
    setTimeout(shootingLoop, 3500 + Math.random() * 5500);
  }
  setTimeout(shootingLoop, 2000);

  /* ---------- Nav dots ---------- */
  flow.forEach((_, i) => {
    const d = document.createElement("div");
    d.className = "dot";
    d.dataset.index = i;
    dotsWrap.appendChild(d);
  });
  function updateDots() {
    Array.from(dotsWrap.children).forEach((d, i) => {
      d.classList.toggle("active", i === currentIndex);
    });
  }

  /* ---------- Typewriter ---------- */
  function typewriter(el) {
    if (!el || el.dataset.done === "1") return;
    const full = el.dataset.text || el.textContent;
    el.dataset.text = full;
    el.textContent = "";
    el.classList.add("typing");
    let i = 0;
    const speed = Math.max(28, Math.min(70, 1400 / full.length));
    const timer = setInterval(() => {
      el.textContent = full.slice(0, ++i);
      if (i >= full.length) {
        clearInterval(timer);
        el.classList.remove("typing");
        el.dataset.done = "1";
      }
    }, speed);
  }

  /* ---------- Screen switching ---------- */
  function showScreen(name) {
    screens.forEach(s => s.classList.toggle("active", s.dataset.screen === name));
    const target = document.querySelector(`.screen[data-screen="${name}"]`);
    if (target) {
      const h1 = target.querySelector("h1.tw");
      if (h1) setTimeout(() => typewriter(h1), 250);
    }
  }

  async function goTo(index) {
    if (index < 0 || index >= flow.length) return;
    // Special: before screen 4 appears (index 3), launch a shooting star.
    if (index === 3) {
      spawnShootingStar();
      spawnShootingStar();
    }
    currentIndex = index;
    showScreen(flow[index]);
    updateDots();
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === flow.length - 1;
  }

  prevBtn.addEventListener("click", () => goTo(currentIndex - 1));
  nextBtn.addEventListener("click", () => goTo(currentIndex + 1));

  /* ---------- Swipe gestures ---------- */
  let touchStartX = 0, touchStartY = 0, touchStartT = 0;
  stage.addEventListener("touchstart", e => {
    if (!started) return;
    const t = e.changedTouches[0];
    touchStartX = t.clientX; touchStartY = t.clientY; touchStartT = Date.now();
  }, { passive: true });
  stage.addEventListener("touchend", e => {
    if (!started) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    const dt = Date.now() - touchStartT;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && dt < 700) {
      if (dx < 0) goTo(currentIndex + 1);
      else goTo(currentIndex - 1);
    }
  }, { passive: true });

  // Keyboard for desktop
  window.addEventListener("keydown", e => {
    if (!started) {
      if (e.key === "Enter" || e.key === " ") beginExperience();
      return;
    }
    if (e.key === "ArrowRight") goTo(currentIndex + 1);
    if (e.key === "ArrowLeft")  goTo(currentIndex - 1);
  });

  /* ---------- Music ---------- */
  function updateMusicIcon(muted) {
    musicOn.style.display  = muted ? "none" : "block";
    musicOff.style.display = muted ? "block" : "none";
  }
  musicBtn.addEventListener("click", () => {
    music.muted = !music.muted;
    updateMusicIcon(music.muted);
  });

  function startMusic() {
    if (!music) return;
    music.volume = 0.6;
    const p = music.play();
    if (p && p.catch) p.catch(() => { /* silently ignore if no file */ });
  }

  /* ---------- Opening tap ---------- */
  function sparkleBurst() {
    const rect = rose.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    for (let i = 0; i < 18; i++) {
      const s = document.createElement("div");
      s.className = "sparkle";
      const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.3;
      const dist = 80 + Math.random() * 100;
      s.style.left = cx + "px";
      s.style.top  = cy + "px";
      s.style.setProperty("--sx", Math.cos(angle) * dist + "px");
      s.style.setProperty("--sy", Math.sin(angle) * dist + "px");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1200);
    }
  }

  function beginExperience() {
    if (started) return;
    started = true;
    rose.classList.add("bloom");
    sparkleBurst();
    startMusic();
    musicBtn.hidden = false;

    openingWrap.classList.add("fading");
    setTimeout(() => {
      document.querySelector('.screen[data-screen="opening"]').classList.remove("active");
      navControls.hidden = false;
      goTo(0);
    }, 900);
  }
  rose.addEventListener("click", beginExperience);

  /* ---------- Playful dodge for "SOCHNA PADEGA" ---------- */
  function dodgeButton() {
    if (noDodgeCount >= 2) return;
    const parent = noBtn.parentElement.getBoundingClientRect();
    const rect = noBtn.getBoundingClientRect();
    const maxX = Math.max(30, parent.width  - rect.width  - 20);
    const maxY = 80;
    const nx = (Math.random() * maxX) - maxX / 2;
    const ny = (Math.random() * maxY) - maxY / 2;
    noBtn.style.transform = `translate(${nx}px, ${ny}px) rotate(${(Math.random()*10-5).toFixed(1)}deg)`;
    noDodgeCount++;
  }
  noBtn.addEventListener("mouseenter", dodgeButton);
  noBtn.addEventListener("touchstart", (e) => {
    if (noDodgeCount < 2) { e.preventDefault(); dodgeButton(); }
  }, { passive: false });
  noBtn.addEventListener("click", (e) => {
    if (noDodgeCount < 2) { e.preventDefault(); dodgeButton(); return; }
    noMsg.hidden = false;
    requestAnimationFrame(() => noMsg.classList.add("show"));
  });

  /* ---------- YES flow ---------- */
  yesBtn.addEventListener("click", () => {
    // Boost petals frequency
    clearInterval(petalInterval);
    petalInterval = setInterval(spawnPetal, 350);

    // Confetti burst
    launchConfetti();

    // Switch to success screen
    screens.forEach(s => s.classList.remove("active"));
    navControls.hidden = true;
    const success = document.querySelector('.screen[data-screen="success"]');
    success.classList.add("active");
    const h1 = success.querySelector("h1.tw");
    if (h1) setTimeout(() => typewriter(h1), 250);

    setTimeout(() => seeYou.classList.add("show"), 3000);
  });

  /* ---------- Confetti ---------- */
  const confettiCanvas = document.getElementById("confetti");
  const cctx = confettiCanvas.getContext("2d");
  function sizeConfetti() {
    confettiCanvas.width  = window.innerWidth  * window.devicePixelRatio;
    confettiCanvas.height = window.innerHeight * window.devicePixelRatio;
    confettiCanvas.style.width  = window.innerWidth  + "px";
    confettiCanvas.style.height = window.innerHeight + "px";
    cctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }
  sizeConfetti();
  window.addEventListener("resize", sizeConfetti);

  let confettiPieces = [];
  function launchConfetti() {
    const count = 140;
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: window.innerWidth / 2 + (Math.random() * 200 - 100),
        y: window.innerHeight / 2,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() * -14) - 4,
        g: 0.25,
        size: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        alpha: 1,
        color: `rgba(255,255,255,${0.7 + Math.random() * 0.3})`,
      });
    }
    if (!confettiRunning) { confettiRunning = true; runConfetti(); }
  }
  let confettiRunning = false;
  function runConfetti() {
    cctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    confettiPieces.forEach(p => {
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.alpha -= 0.006;
      cctx.save();
      cctx.translate(p.x, p.y);
      cctx.rotate(p.rot);
      cctx.globalAlpha = Math.max(0, p.alpha);
      cctx.fillStyle = p.color;
      cctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      cctx.restore();
    });
    confettiPieces = confettiPieces.filter(p => p.alpha > 0 && p.y < window.innerHeight + 40);
    if (confettiPieces.length) requestAnimationFrame(runConfetti);
    else { confettiRunning = false; cctx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
  }

  /* ---------- Continue music across visibility changes ---------- */
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && started && !music.muted && music.paused) {
      music.play().catch(() => {});
    }
  });
})();