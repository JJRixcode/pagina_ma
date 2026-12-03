/* ============================================
   ¡Feliz Día del Médico! — animaciones
   ============================================ */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = () => window.innerWidth < 600;

  /* ---------- Canvas de efectos (confeti + fuegos artificiales) ---------- */
  const canvas = document.getElementById("fx");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  const COLORS = ["#f6c453", "#ffe6a3", "#ff6f9f", "#c81d4e", "#2f6bff", "#8fd3ff", "#ffffff", "#7be0b5"];
  const SHAPES = ["rect", "rect", "circle", "heart", "heart", "cross", "star", "ribbon"];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  let particles = [];
  let running = false;

  function addConfetti(x, y, count, { spread = Math.PI / 3, angle = -Math.PI / 2, speed = [7, 15] } = {}) {
    for (let i = 0; i < count; i++) {
      const a = angle + rand(-spread, spread);
      const v = rand(speed[0], speed[1]);
      particles.push({
        kind: "confetti",
        shape: pick(SHAPES),
        color: pick(COLORS),
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        size: rand(7, 13),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.25, 0.25),
        tilt: rand(0, Math.PI * 2),
        vt: rand(0.05, 0.15),
        life: 0,
        maxLife: rand(180, 280),
      });
    }
    start();
  }

  function addFirework(x, y) {
    const color = pick(COLORS);
    const color2 = pick(COLORS);
    const n = isSmall() ? 46 : 70;
    const heartShape = Math.random() < 0.4; // algunos estallan en forma de corazón
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      let vx, vy;
      if (heartShape) {
        // curva paramétrica de corazón
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        vx = hx * 0.33;
        vy = hy * 0.33;
      } else {
        const v = rand(2.5, 6.5);
        vx = Math.cos(t) * v;
        vy = Math.sin(t) * v;
      }
      particles.push({
        kind: "spark",
        color: i % 3 ? color : color2,
        x, y, px: x, py: y,
        vx, vy,
        size: rand(1.6, 2.8),
        life: 0,
        maxLife: rand(55, 85),
      });
    }
    start();
  }

  function drawHeart(s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(-s * 0.1, s * 0.15, -s * 0.6, s * 0.05, -s * 0.6, -s * 0.25);
    ctx.bezierCurveTo(-s * 0.6, -s * 0.6, -s * 0.15, -s * 0.65, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.15, -s * 0.65, s * 0.6, -s * 0.6, s * 0.6, -s * 0.25);
    ctx.bezierCurveTo(s * 0.6, s * 0.05, s * 0.1, s * 0.15, 0, s * 0.3);
    ctx.fill();
  }
  function drawCross(s) {
    const t = s * 0.34;
    ctx.fillRect(-t / 2, -s / 2, t, s);
    ctx.fillRect(-s / 2, -t / 2, s, t);
  }
  function drawStar(s) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.25 : s * 0.6;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life++;
      const fade = 1 - p.life / p.maxLife;
      if (fade <= 0 || p.y > H + 40) { particles.splice(i, 1); continue; }

      if (p.kind === "confetti") {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.22;
        p.x += p.vx + Math.sin(p.tilt) * 0.8;
        p.y += p.vy;
        p.rot += p.vr;
        p.tilt += p.vt;

        ctx.save();
        ctx.globalAlpha = Math.min(1, fade * 2);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.tilt) * 0.6 + 0.6); // efecto de giro 3D
        ctx.fillStyle = p.color;
        const s = p.size;
        switch (p.shape) {
          case "rect":   ctx.fillRect(-s / 2, -s / 4, s, s / 2); break;
          case "circle": ctx.beginPath(); ctx.arc(0, 0, s / 2.6, 0, Math.PI * 2); ctx.fill(); break;
          case "heart":  drawHeart(s * 1.3); break;
          case "cross":  drawCross(s * 1.1); break;
          case "star":   drawStar(s * 1.1); break;
          case "ribbon": ctx.fillRect(-s / 8, -s, s / 4, s * 2); break;
        }
        ctx.restore();
      } else {
        p.px = p.x; p.py = p.y;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 0.06;
        p.x += p.vx;
        p.y += p.vy;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";
        ctx.shadowBlur = 12;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      }
    }
    if (particles.length) requestAnimationFrame(tick);
    else { running = false; ctx.clearRect(0, 0, W, H); }
  }
  function start() {
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  /* ---------- Gran celebración ---------- */
  function celebrate() {
    if (reduceMotion) { addConfetti(W / 2, H / 3, 60, { spread: Math.PI, speed: [2, 6] }); return; }
    const k = isSmall() ? 0.6 : 1;
    // cañones laterales
    addConfetti(0, H * 0.75, 90 * k, { angle: -Math.PI / 3.2, spread: 0.45, speed: [12, 22] });
    addConfetti(W, H * 0.75, 90 * k, { angle: -Math.PI + Math.PI / 3.2, spread: 0.45, speed: [12, 22] });
    // estallido central
    setTimeout(() => addConfetti(W / 2, H * 0.45, 120 * k, { spread: Math.PI, speed: [4, 14] }), 250);
    // fuegos artificiales
    const bursts = isSmall() ? 5 : 8;
    for (let i = 0; i < bursts; i++) {
      setTimeout(() => addFirework(rand(W * 0.15, W * 0.85), rand(H * 0.12, H * 0.45)), 400 + i * 380);
    }
    // lluvia de confeti desde arriba
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        for (let j = 0; j < 4; j++) addConfetti(rand(0, W), -20, 8 * k, { angle: Math.PI / 2, spread: 0.5, speed: [1, 4] });
      }, 900 + i * 450);
    }
  }

  /* ---------- Emojis flotando en el fondo ---------- */
  const floaters = document.getElementById("floaters");
  const FLOAT_ITEMS = ["❤️", "💙", "🩺", "💊", "🩹", "💗", "✚", "✚", "⭐", "🫀", "💖", "🏥", "🌸", "✚"];
  function spawnFloater() {
    const el = document.createElement("span");
    const item = pick(FLOAT_ITEMS);
    el.className = "floater";
    if (item === "✚") el.classList.add("cross", ...(Math.random() < 0.5 ? ["blue"] : []));
    el.textContent = item;
    const size = rand(16, isSmall() ? 30 : 38);
    const dur = rand(11, 20);
    el.style.left = rand(0, 100) + "vw";
    el.style.fontSize = size + "px";
    el.style.animationDuration = dur + "s";
    el.style.setProperty("--dx", rand(-80, 80) + "px");
    el.style.setProperty("--r", rand(-40, 40) + "deg");
    el.style.setProperty("--o", rand(0.35, 0.75).toFixed(2));
    floaters.appendChild(el);
    setTimeout(() => el.remove(), dur * 1000 + 200);
  }
  if (!reduceMotion) {
    for (let i = 0; i < 6; i++) setTimeout(spawnFloater, i * 500);
    setInterval(spawnFloater, isSmall() ? 1300 : 900);
  }

  /* ---------- Emojis que salen al tocar ---------- */
  const POP_ITEMS = ["❤️", "💙", "💗", "🩺", "💊", "✨", "💖", "🩹"];
  function popAt(x, y, n = 9) {
    for (let i = 0; i < n; i++) {
      const el = document.createElement("span");
      el.className = "pop";
      el.textContent = pick(POP_ITEMS);
      const a = rand(0, Math.PI * 2);
      const d = rand(50, 120);
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.style.fontSize = rand(16, 28) + "px";
      el.style.setProperty("--x", Math.cos(a) * d + "px");
      el.style.setProperty("--y", Math.sin(a) * d - 30 + "px");
      el.style.setProperty("--r", rand(-60, 60) + "deg");
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1300);
    }
  }

  /* ---------- Sonido (melodía suave generada, sin archivos) ---------- */
  let audioCtx = null;
  let soundOn = true;
  const soundBtn = document.getElementById("soundToggle");

  function note(freq, at, dur = 0.5, type = "sine", vol = 0.12) {
    if (!audioCtx || !soundOn) return;
    const t = audioCtx.currentTime + at;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function playFanfare() {
    // "Bip bip" de monitor + arpegio alegre
    note(1046, 0.0, 0.12, "sine", 0.07);
    note(1046, 0.22, 0.12, "sine", 0.07);
    const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    melody.forEach((f, i) => note(f, 0.55 + i * 0.13, 0.55, "triangle", 0.1));
    [523.25, 659.25, 783.99].forEach((f) => note(f, 1.5, 1.6, "sine", 0.06));
  }
  function playPop() { note(rand(700, 1200), 0, 0.15, "sine", 0.05); }

  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? "🔊" : "🔇";
  });

  /* ---------- Latidos por minuto ---------- */
  const bpmEl = document.getElementById("bpm");
  function animateBpm() {
    let v = 72;
    setInterval(() => {
      v = Math.max(68, Math.min(120, v + ((Math.random() * 7) | 0) - 3));
      bpmEl.textContent = v;
    }, 1100);
  }

  /* ---------- Abrir el sobre ---------- */
  const sceneEnvelope = document.getElementById("sceneEnvelope");
  const sceneCard = document.getElementById("sceneCard");
  const envelope = document.getElementById("envelope");
  const card = document.getElementById("card");
  let opened = false;

  // escalona el revelado de cada bloque
  card.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--i", i));

  envelope.addEventListener("click", () => {
    if (opened) return;
    opened = true;

    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) { audioCtx = null; }

    envelope.classList.add("open");
    const r = envelope.getBoundingClientRect();
    setTimeout(() => {
      addConfetti(r.left + r.width / 2, r.top + r.height * 0.3, isSmall() ? 40 : 70, { spread: Math.PI / 2.2, speed: [6, 13] });
    }, 650);

    setTimeout(() => {
      envelope.classList.add("leave");
      sceneEnvelope.classList.add("leave");
    }, 1500);

    setTimeout(() => {
      sceneEnvelope.hidden = true;
      sceneCard.hidden = false;
      window.scrollTo(0, 0);
      requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add("show")));
      celebrate();
      playFanfare();
      animateBpm();
      if (audioCtx) soundBtn.hidden = false;
    }, 2050);
  });

  document.getElementById("celebrate").addEventListener("click", (e) => {
    e.stopPropagation();
    celebrate();
    playFanfare();
  });

  card.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    popAt(e.clientX, e.clientY);
    addConfetti(e.clientX, e.clientY, 14, { spread: Math.PI, speed: [3, 8] });
    playPop();
  });
})();
