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
    soundFirework();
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

  /* ---------- Sonido (sintetizado, sin archivos) ---------- */
  let audioCtx = null, master = null, reverb = null;

  function initAudio() {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) { audioCtx = null; return; }
    if (audioCtx.state === "suspended") audioCtx.resume();

    const comp = audioCtx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    comp.connect(audioCtx.destination);

    master = audioCtx.createGain();
    master.gain.value = 0.9;
    master.connect(comp);

    // reverb suave (impulso generado)
    const len = audioCtx.sampleRate * 2.4;
    const imp = audioCtx.createBuffer(2, len, audioCtx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = imp.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    const conv = audioCtx.createConvolver();
    conv.buffer = imp;
    const wet = audioCtx.createGain();
    wet.gain.value = 0.32;
    conv.connect(wet).connect(comp);
    reverb = conv;
  }

  function out(node) {
    node.connect(master);
    node.connect(reverb);
  }

  // Campana tipo caja musical
  function bell(freq, at = 0, dur = 1.6, vol = 0.12) {
    if (!audioCtx) return;
    const t = audioCtx.currentTime + at;
    [[1, 1, 1], [2, 0.42, 0.6], [3, 0.2, 0.4], [4.16, 0.1, 0.25]].forEach(([mult, g, d]) => {
      const o = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      o.type = "sine";
      o.frequency.value = freq * mult;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(vol * g, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur * d);
      o.connect(gain);
      out(gain);
      o.start(t);
      o.stop(t + dur * d + 0.05);
    });
  }

  function noiseBuffer(sec) {
    const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * sec, audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  // Ráfaga de ruido filtrado (para popper, swoosh, explosiones)
  function noise(at, dur, { type = "bandpass", from = 1500, to = 1500, q = 0.8, vol = 0.2 } = {}) {
    if (!audioCtx) return;
    const t = audioCtx.currentTime + at;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer(dur + 0.1);
    const f = audioCtx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g);
    out(g);
    src.start(t);
    src.stop(t + dur + 0.1);
  }

  // Acorde cálido de fondo
  function pad(freqs, at, dur, vol = 0.035) {
    if (!audioCtx) return;
    const t = audioCtx.currentTime + at;
    const lp = audioCtx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1400;
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.5);
    g.gain.setValueAtTime(vol, t + dur * 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    lp.connect(g);
    out(g);
    freqs.forEach((f) => {
      [-6, 6].forEach((det) => {
        const o = audioCtx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = f;
        o.detune.value = det;
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 0.05);
      });
    });
  }

  const PENTA = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093]; // Do mayor pentatónica

  function soundOpen() {
    noise(0, 0.45, { type: "bandpass", from: 600, to: 3200, q: 0.6, vol: 0.12 }); // papel
    bell(1568, 0.55, 1.2, 0.07);
  }

  function soundPopper(at = 0) {
    noise(at, 0.09, { type: "highpass", from: 900, to: 400, q: 0.5, vol: 0.35 });
    noise(at + 0.03, 0.6, { type: "bandpass", from: 5000, to: 2500, q: 1.5, vol: 0.06 }); // papelitos
  }

  function soundFirework() {
    if (!audioCtx) return;
    noise(0, 0.9, { type: "lowpass", from: 900, to: 90, q: 0.7, vol: 0.28 }); // boom suave
    for (let i = 0; i < 7; i++) bell(pick(PENTA) * 2, 0.12 + Math.random() * 0.6, 0.35, 0.025); // chispitas
  }

  function soundFanfare() {
    soundPopper(0);
    soundPopper(0.05);
    // arpegio de caja musical
    const notes = [783.99, 1046.5, 1318.5, 1568, 2093];
    notes.forEach((f, i) => bell(f, 0.15 + i * 0.11, 1.4, 0.11));
    // acorde final
    [1046.5, 1318.5, 1568].forEach((f) => bell(f, 0.8, 2.6, 0.08));
    pad([261.63, 329.63, 392], 0.7, 3.2);
    // pequeño remate
    bell(2093, 1.5, 1.8, 0.06);
    bell(2637, 1.62, 1.8, 0.05);
  }

  function soundTap() { bell(pick(PENTA), 0, 0.9, 0.08); }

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

    initAudio();
    soundOpen();

    envelope.classList.add("open");
    const r = envelope.getBoundingClientRect();
    setTimeout(() => {
      soundPopper(0);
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
      soundFanfare();
    }, 2050);
  });

  document.getElementById("celebrate").addEventListener("click", (e) => {
    e.stopPropagation();
    celebrate();
    soundFanfare();
  });

  card.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    popAt(e.clientX, e.clientY);
    addConfetti(e.clientX, e.clientY, 14, { spread: Math.PI, speed: [3, 8] });
    soundTap();
  });
})();
