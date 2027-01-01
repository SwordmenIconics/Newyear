/* ==========================================================================
   Happy New Year 2027 — For Piyush
   Vanilla JS: atmosphere, live midnight clock, countdown, golden fireworks,
   sealed-letter surprise, and a friendship pass.
   ========================================================================== */

(() => {
  'use strict';

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;
  const onMotionChange = (e) => { reducedMotion = e.matches; };
  if (motionQuery.addEventListener) {
    motionQuery.addEventListener('change', onMotionChange);
  } else if (motionQuery.addListener) {
    motionQuery.addListener(onMotionChange);
  }

  const rand = (min, max) => min + Math.random() * (max - min);
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  /* ========================================================================
     1. Astronomical clock (ticks, numerals, live hands striking midnight)
     ======================================================================== */

  function initAstrolabe() {
    const ticksGroup = document.getElementById('clock-ticks');
    if (ticksGroup) {
      const ns = 'http://www.w3.org/2000/svg';
      const fragment = document.createDocumentFragment();
      const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      const cx = 500;
      const cy = 500;

      for (let i = 0; i < 60; i++) {
        const angle = (i * 6 - 90) * (Math.PI / 180);
        const isHour = i % 5 === 0;
        const rInner = isHour ? 448 : 456;
        const rOuter = 464;

        const line = document.createElementNS(ns, 'line');
        line.setAttribute('x1', (cx + Math.cos(angle) * rInner).toFixed(2));
        line.setAttribute('y1', (cy + Math.sin(angle) * rInner).toFixed(2));
        line.setAttribute('x2', (cx + Math.cos(angle) * rOuter).toFixed(2));
        line.setAttribute('y2', (cy + Math.sin(angle) * rOuter).toFixed(2));
        line.setAttribute('stroke', isHour ? '#f3d48f' : '#e6bc67');
        line.setAttribute('stroke-opacity', isHour ? '0.42' : '0.2');
        line.setAttribute('stroke-width', isHour ? '1.6' : '1');
        fragment.appendChild(line);
      }

      for (let h = 0; h < 12; h++) {
        const angle = (h * 30 - 90) * (Math.PI / 180);
        const r = 414;
        const text = document.createElementNS(ns, 'text');
        text.setAttribute('x', (cx + Math.cos(angle) * r).toFixed(2));
        text.setAttribute('y', (cy + Math.sin(angle) * r).toFixed(2));
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('dominant-baseline', 'central');
        text.setAttribute('fill', h === 0 ? 'rgba(243, 212, 143, 0.62)' : 'rgba(243, 212, 143, 0.3)');
        text.setAttribute('font-family', "'Instrument Serif', Georgia, serif");
        text.setAttribute('font-size', h === 0 ? '32' : '26');
        text.textContent = numerals[h];
        fragment.appendChild(text);
      }

      ticksGroup.appendChild(fragment);
    }

    const hourHand = document.getElementById('hand-hour');
    const minuteHand = document.getElementById('hand-minute');
    const secondHand = document.getElementById('hand-second');
    if (hourHand && minuteHand && secondHand) {
      const now = new Date();
      const secs = now.getSeconds() + now.getMilliseconds() / 1000;
      const mins = now.getMinutes() + secs / 60;
      const hours = (now.getHours() % 12) + mins / 60;
      hourHand.style.animationDelay = `${-hours * 3600}s`;
      minuteHand.style.animationDelay = `${-mins * 60}s`;
      secondHand.style.animationDelay = `${-secs}s`;
    }
  }

  /* ========================================================================
     2. Horizontal slide deck navigation (goToSlide) & opacity-only reveals
     ======================================================================== */

  const SLIDE_LABELS = [
    'Hero and countdown',
    'The friendship letter',
    '2027 wishes and fireworks',
    'Sealed envelope surprise',
    'Promise and friendship pass'
  ];

  const SURPRISE_SLIDE_INDEX = 3;
  const PROMISE_SLIDE_INDEX = 4;

  // Matches the CSS scroll-mode breakpoint: phone portrait & short landscape.
  const mobileScrollQuery = window.matchMedia('(max-width: 768px), (max-height: 520px) and (max-width: 960px)');

  let currentSlide = 0;
  let renderedSlide = -1;

  function goToSlide(index) {
    const slides = Array.from(document.querySelectorAll('.slide'));
    if (!slides.length) return;

    const numeric = Number(index);
    const target = clamp(Math.round(Number.isFinite(numeric) ? numeric : 0), 0, slides.length - 1);
    const changed = target !== renderedSlide;
    currentSlide = target;
    renderedSlide = target;

    // Apply classes and inert first (inert releases any focus inside hidden slides),
    // then aria-hidden — so assistive-tech attributes never wrap a focused element.
    slides.forEach((slide, i) => {
      const active = i === target;
      slide.classList.toggle('is-active', active);
      slide.classList.toggle('is-before', i < target);
      slide.classList.toggle('is-after', i > target);
      slide.inert = !active;
    });

    slides.forEach((slide, i) => {
      const active = i === target;
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      if (active) {
        slide.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
      }
    });

    const progressBar = document.getElementById('slide-progress-bar');
    const statusEl = document.getElementById('slide-status');

    if (progressBar) {
      progressBar.style.width = `${((target + 1) / slides.length) * 100}%`;
    }
    if (statusEl && changed) {
      statusEl.textContent = `Slide ${target + 1} of ${slides.length}: ${SLIDE_LABELS[target] || ''}`;
    }

    if (changed) {
      const targetSlide = slides[target];
      const targetFit = targetSlide && targetSlide.querySelector('.slide-fit');
      if (targetFit) targetFit.scrollTop = 0;
      window.dispatchEvent(new CustomEvent('slidechange', { detail: { index: target } }));
    }
  }

  window.goToSlide = goToSlide;

  function fitSlides() {
    const scrollMode = mobileScrollQuery.matches;
    document.querySelectorAll('.slide').forEach((slide) => {
      const fit = slide.querySelector('.slide-fit');
      if (!fit) return;
      if (scrollMode) {
        fit.style.transform = '';
        return;
      }
      const cs = getComputedStyle(slide);
      const availW = slide.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const availH = slide.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const natW = fit.offsetWidth;
      const natH = fit.offsetHeight;
      if (!natW || !natH || !availW || !availH) return;
      const scale = Math.min(1, availW / natW, availH / natH);
      fit.style.transform = scale < 0.998 ? `scale(${scale.toFixed(4)})` : '';
    });
  }

  function initSlides() {
    goToSlide(0);

    document.addEventListener('click', (e) => {
      const el = e.target && e.target.closest && e.target.closest('[data-go-slide], [data-slide-to]');
      if (!el) return;
      e.preventDefault();
      const raw = el.hasAttribute('data-go-slide')
        ? el.getAttribute('data-go-slide')
        : el.getAttribute('data-slide-to');
      goToSlide(Number(raw));
    });

    // Proportional fit-to-stage safety net for narrow/short screens only.
    // Slides themselves never translate vertically (scale only on inner wrapper).
    fitSlides();
    let fitRaf = null;
    const scheduleFit = () => {
      if (fitRaf) cancelAnimationFrame(fitRaf);
      fitRaf = requestAnimationFrame(() => {
        fitRaf = null;
        fitSlides();
      });
    };
    window.addEventListener('resize', scheduleFit);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleFit).catch(() => {});
    }
    window.addEventListener('slidechange', scheduleFit);

    // All slides are non-slideable: no swipe, drag, wheel, or keyboard slide switching.
    // Navigation happens only through explicit in-slide actions (data-go-slide buttons
    // and the envelope reveal CTA). Native vertical scrolling inside slides still works.
  }

  function initReveals() {
    // Active slide's items fade in via opacity only (no vertical movement).
    const active = document.querySelector('.slide.is-active');
    if (!active) return;
    requestAnimationFrame(() => {
      active.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    });
  }

  /* ========================================================================
     3. Soft cursor-following light on cards
     ======================================================================== */

  function initSpotlightCards() {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      let rafId = null;
      let lastX = 0;
      let lastY = 0;

      card.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        lastX = e.clientX;
        lastY = e.clientY;
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${lastX - rect.left}px`);
          card.style.setProperty('--my', `${lastY - rect.top}px`);
          rafId = null;
        });
      }, { passive: true });
    });
  }

  /* ========================================================================
     4. Gentle Web Audio chimes (only on user-initiated clicks)
     ======================================================================== */

  let audioCtx = null;

  function playChime(notes, volume = 0.055) {
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const master = audioCtx.createGain();
      master.gain.value = volume;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2600;
      master.connect(filter);
      filter.connect(audioCtx.destination);

      notes.forEach(({ freq, delay = 0, decay = 2.4 }) => {
        const start = now + delay;
        const osc = audioCtx.createOscillator();
        const overtone = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;
        overtone.type = 'sine';
        overtone.frequency.value = freq * 2;
        const overGain = audioCtx.createGain();
        overGain.gain.value = 0.18;

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(1, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);

        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(master);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + decay + 0.05);
        overtone.stop(start + decay + 0.05);
      });
    } catch (_) {
      // Audio is purely decorative; never let it interrupt the experience.
    }
  }

  /* ========================================================================
     5. FX canvas: golden fireworks, bursts & rising sparks
     ======================================================================== */

  const GOLD_PALETTE = [
    [251, 230, 170], // champagne
    [240, 197, 108], // warm gold
    [227, 158, 66],  // amber
    [255, 244, 214], // ivory sparkle
    [228, 138, 92]   // warm copper accent
  ];

  const fx = {
    canvas: null,
    ctx: null,
    w: 0,
    h: 0,
    dpr: 1,
    particles: [],
    rockets: [],
    running: false,
    lastTime: 0
  };

  const MAX_SPARKS = 950;

  function resizeFxCanvas() {
    if (!fx.canvas) return;
    fx.dpr = Math.min(window.devicePixelRatio || 1, 2);
    fx.w = window.innerWidth;
    fx.h = window.innerHeight;
    fx.canvas.width = Math.floor(fx.w * fx.dpr);
    fx.canvas.height = Math.floor(fx.h * fx.dpr);
    fx.ctx.setTransform(fx.dpr, 0, 0, fx.dpr, 0, 0);
  }

  function ensureFxLoop() {
    if (fx.running || reducedMotion) return;
    fx.running = true;
    fx.lastTime = performance.now();
    requestAnimationFrame(tickFx);
  }

  function spawnSpark(x, y, vx, vy, opts = {}) {
    if (fx.particles.length >= MAX_SPARKS) return;
    const color = opts.color || GOLD_PALETTE[Math.floor(Math.random() * 3)];
    fx.particles.push({
      x,
      y,
      px: x,
      py: y,
      vx,
      vy,
      life: 0,
      maxLife: opts.life || rand(1.4, 2.5),
      size: opts.size || rand(1.3, 2.3),
      gravity: opts.gravity !== undefined ? opts.gravity : 62,
      drag: opts.drag !== undefined ? opts.drag : 0.985,
      color,
      glitter: opts.glitter !== undefined ? opts.glitter : Math.random() < 0.35,
      trail: opts.trail !== undefined ? opts.trail : 2.6
    });
  }

  function explodeAt(x, y, scale = 1, style = 'willow') {
    if (reducedMotion) return;
    const mobileFactor = fx.w < 640 ? 0.68 : 1;
    const mainColor = GOLD_PALETTE[Math.floor(Math.random() * 3)];

    // Soft central flash particles
    for (let i = 0; i < 14 * scale; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(20, 90) * scale;
      spawnSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, {
        life: rand(0.35, 0.6),
        size: rand(2, 3.2),
        color: GOLD_PALETTE[3],
        gravity: 0,
        drag: 0.92,
        glitter: false,
        trail: 1
      });
    }

    if (style === 'willow') {
      // Long, gracefully falling golden trails
      const count = Math.round(64 * scale * mobileFactor);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.04, 0.04);
        const speed = rand(115, 235) * scale * (0.85 + 0.15 * Math.sin(i * 2.7));
        spawnSpark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, {
          life: rand(2.1, 3.1),
          size: rand(1.4, 2.1),
          color: Math.random() < 0.78 ? mainColor : GOLD_PALETTE[0],
          gravity: 74,
          drag: 0.975,
          glitter: true,
          trail: 4.2
        });
      }
    } else {
      // Symmetrical chrysanthemum burst
      const count = Math.round(76 * scale * mobileFactor);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.06, 0.06);
        const ring = i % 3 === 0 ? 0.55 : 1;
        const speed = rand(180, 275) * ring * scale;
        spawnSpark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, {
          life: rand(1.4, 2.2),
          size: rand(1.4, 2.3),
          color: i % 3 === 0 ? GOLD_PALETTE[3] : mainColor,
          gravity: 68,
          drag: 0.972,
          glitter: i % 4 === 0,
          trail: 2.8
        });
      }
    }
  }

  function launchRocket(targetX, targetY, startX, startY, scale = 1, style) {
    if (reducedMotion) return;
    const sx = startX !== undefined ? startX : targetX + rand(-40, 40);
    const sy = startY !== undefined ? startY : Math.max(fx.h - 20, targetY + 380);
    const chosenStyle = style || (Math.random() < 0.55 ? 'willow' : 'chrysanthemum');
    fx.rockets.push({
      x: sx,
      y: sy,
      tx: targetX,
      ty: targetY,
      vy: -rand(560, 690) * Math.max(0.85, scale),
      startY: sy,
      scale,
      style: chosenStyle
    });
    ensureFxLoop();
  }

  // Instant radiant burst (for wax seal, clicks, wishes)
  function burstSparks(x, y, count = 48, speedMax = 320) {
    if (reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(40, speedMax) * (0.4 + 0.6 * Math.random());
      spawnSpark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 30, {
        life: rand(1.1, 2.3),
        size: rand(1.3, 2.5),
        color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
        gravity: 55,
        drag: 0.97,
        glitter: true,
        trail: 2.4
      });
    }
    ensureFxLoop();
  }

  function tickFx(now) {
    if (!fx.running) return;
    const dt = Math.min((now - fx.lastTime) / 1000, 0.05);
    fx.lastTime = now;

    const ctx = fx.ctx;
    ctx.clearRect(0, 0, fx.w, fx.h);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    // Update rockets
    for (let i = fx.rockets.length - 1; i >= 0; i--) {
      const r = fx.rockets[i];
      r.vy += 520 * dt;
      r.y += r.vy * dt;
      const t = clamp((r.startY - r.y) / Math.max(1, r.startY - r.ty), 0, 1);
      const prevX = r.x;
      r.x += (r.tx - r.x) * Math.min(1, dt * 4.5);

      // Rising tail
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = 'rgb(246, 214, 142)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(prevX, r.y - r.vy * dt * 3.2);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();

      // Rocket exhaust sparkle
      if (Math.random() < 0.75) {
        spawnSpark(r.x + rand(-2, 2), r.y + 4, rand(-18, 18), rand(30, 90), {
          life: rand(0.3, 0.55),
          size: 1.2,
          color: GOLD_PALETTE[0],
          gravity: 30,
          drag: 0.94,
          glitter: false,
          trail: 1.8
        });
      }

      if (r.vy >= -60 || r.y <= r.ty || t >= 0.99) {
        explodeAt(r.x, r.y, r.scale, r.style);
        fx.rockets.splice(i, 1);
      }
    }

    // Update sparks
    const dragPowBase = 60;
    for (let i = fx.particles.length - 1; i >= 0; i--) {
      const p = fx.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        fx.particles.splice(i, 1);
        continue;
      }

      p.px = p.x;
      p.py = p.y;
      const dragFactor = Math.pow(p.drag, dt * dragPowBase);
      p.vx *= dragFactor;
      p.vy = p.vy * dragFactor + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const progress = p.life / p.maxLife;
      let alpha = progress < 0.12 ? progress / 0.12 : 1 - (progress - 0.12) / 0.88;
      if (p.glitter && progress > 0.45) {
        alpha *= 0.6 + 0.4 * Math.sin(p.life * 38 + i);
      }

      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.strokeStyle = `rgb(${p.color[0]},${p.color[1]},${p.color[2]})`;
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 0.016 * p.trail, p.y - p.vy * 0.016 * p.trail);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      if (p.size > 1.8 && progress < 0.55) {
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = 'rgb(255, 247, 222)';
        ctx.fillRect(p.x - 0.6, p.y - 0.6, 1.2, 1.2);
      }
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    if (document.hidden) {
      fx.running = false;
      ctx.clearRect(0, 0, fx.w, fx.h);
      return;
    }

    if (fx.particles.length === 0 && fx.rockets.length === 0) {
      fx.running = false;
      ctx.clearRect(0, 0, fx.w, fx.h);
      return;
    }

    requestAnimationFrame(tickFx);
  }

  function initFxCanvas() {
    fx.canvas = document.getElementById('fx-canvas');
    if (!fx.canvas) return;
    fx.ctx = fx.canvas.getContext('2d');
    resizeFxCanvas();

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && (fx.particles.length > 0 || fx.rockets.length > 0)) {
        ensureFxLoop();
      }
    });
  }

  /* ========================================================================
     6. Ambient background: twinkling stars, floating golden dust, meteors
     ======================================================================== */

  function initAmbientCanvas() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = 1;
    let motes = [];
    let stars = [];
    let meteor = null;
    let nextMeteorAt = performance.now() + rand(11000, 20000);
    let rafId = null;
    let lastT = performance.now();

    // Pre-rendered soft golden glow sprite (avoids per-particle gradient creation)
    const sprite = document.createElement('canvas');
    sprite.width = 64;
    sprite.height = 64;
    const sctx = sprite.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255, 236, 185, 1)');
      grad.addColorStop(0.2, 'rgba(243, 205, 122, 0.55)');
      grad.addColorStop(0.5, 'rgba(232, 177, 82, 0.14)');
      grad.addColorStop(1, 'rgba(232, 177, 82, 0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 64, 64);
    }

    function buildParticles() {
      const starCount = clamp(Math.floor((w * h) / 14000), 32, 115);
      const moteCount = clamp(Math.floor((w * h) / 52000), 12, 34);
      stars = [];
      motes = [];

      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: rand(0.5, 1.3),
          baseAlpha: rand(0.15, 0.55),
          phase: rand(0, Math.PI * 2),
          twinkleSpeed: rand(0.5, 1.6)
        });
      }

      for (let i = 0; i < moteCount; i++) {
        motes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: rand(1.4, 3.4),
          vy: rand(-14, -4),
          drift: rand(-8, 8),
          phase: rand(0, Math.PI * 2),
          alpha: rand(0.22, 0.62)
        });
      }
    }

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
      if (reducedMotion) drawStatic();
    }

    function drawStatic() {
      ctx.clearRect(0, 0, w, h);
      stars.forEach((s) => {
        ctx.globalAlpha = s.baseAlpha;
        ctx.fillStyle = '#f7e7c4';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      motes.forEach((m) => {
        ctx.globalAlpha = m.alpha * 0.8;
        const size = m.r * 7;
        ctx.drawImage(sprite, m.x - size / 2, m.y - size / 2, size, size);
      });
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      if (reducedMotion || document.hidden) {
        rafId = null;
        return;
      }

      const dt = Math.min((now - lastT) / 1000, 0.05);
      lastT = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);

      // Stars
      ctx.fillStyle = '#f6e8c8';
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        ctx.globalAlpha = s.baseAlpha * (0.6 + 0.4 * Math.sin(t * s.twinkleSpeed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating golden dust (with gentle pointer-free parallax wave)
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y += m.vy * dt;
        m.x += (m.drift + Math.sin(t * 0.5 + m.phase) * 6) * dt;
        if (m.y < -20) { m.y = h + 20; m.x = Math.random() * w; }
        if (m.x < -20) m.x = w + 20;
        if (m.x > w + 20) m.x = -20;

        const pulse = 0.7 + 0.3 * Math.sin(t * 1.1 + m.phase);
        ctx.globalAlpha = m.alpha * pulse;
        const size = m.r * 7 * pulse;
        ctx.drawImage(sprite, m.x - size / 2, m.y - size / 2, size, size);
      }

      // Rare, delicate shooting star
      if (!meteor && now >= nextMeteorAt) {
        const startX = rand(w * 0.2, w * 0.9);
        meteor = {
          x: startX,
          y: rand(30, h * 0.3),
          vx: -rand(480, 640),
          vy: rand(200, 280),
          life: 0,
          maxLife: 1.15
        };
        nextMeteorAt = now + rand(18000, 32000);
      }

      if (meteor) {
        meteor.life += dt;
        meteor.x += meteor.vx * dt;
        meteor.y += meteor.vy * dt;
        const p = meteor.life / meteor.maxLife;
        if (p >= 1) {
          meteor = null;
        } else {
          const alpha = Math.sin(p * Math.PI) * 0.5;
          const tailX = meteor.x - meteor.vx * 0.24;
          const tailY = meteor.y - meteor.vy * 0.24;
          const grad = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 240, 200, ${alpha})`);
          grad.addColorStop(1, 'rgba(255, 240, 200, 0)');
          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(meteor.x, meteor.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(frame);
    }

    function startLoop() {
      if (!rafId && !reducedMotion && !document.hidden) {
        lastT = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    }

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      resizeFxCanvas();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
      } else {
        startLoop();
      }
    });

    motionQuery.addEventListener?.('change', () => {
      if (reducedMotion) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        drawStatic();
      } else {
        startLoop();
      }
    });

    resize();
    startLoop();
  }

  /* ========================================================================
     7. Countdown to New Year 2027 (+ live midnight celebration)
     ======================================================================== */

  function initCountdown() {
    const target = new Date(2027, 0, 1, 0, 0, 0).getTime();
    const label = document.getElementById('countdown-label');
    const grid = document.getElementById('countdown-grid');
    const arrived = document.getElementById('countdown-arrived');
    const elDays = document.getElementById('cd-days');
    const elHours = document.getElementById('cd-hours');
    const elMins = document.getElementById('cd-mins');
    const elSecs = document.getElementById('cd-secs');
    if (!grid || !label || !arrived) return;

    let celebrated = false;
    const prev = { d: '', h: '', m: '', s: '' };

    function setText(el, key, value) {
      if (prev[key] !== value && el) {
        el.textContent = value;
        prev[key] = value;
      }
    }

    function celebrateNewYear() {
      celebrated = true;
      grid.hidden = true;
      arrived.hidden = false;
      label.textContent = 'Happy New Year 2027, Piyush';
      if (!reducedMotion) {
        playChime([
          { freq: 523.25, delay: 0, decay: 2.8 },
          { freq: 659.25, delay: 0.12, decay: 2.8 },
          { freq: 783.99, delay: 0.24, decay: 2.8 },
          { freq: 1046.5, delay: 0.38, decay: 3.2 }
        ], 0.06);
        for (let i = 0; i < 10; i++) {
          setTimeout(() => {
            launchRocket(rand(fx.w * 0.12, fx.w * 0.88), rand(fx.h * 0.14, fx.h * 0.42), undefined, undefined, 1.1);
          }, i * 360);
        }
      }
    }

    function update() {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) {
        if (!celebrated) celebrateNewYear();
        return;
      }

      const totalSec = Math.floor(diff / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;

      setText(elDays, 'd', String(days).padStart(2, '0'));
      setText(elHours, 'h', String(hours).padStart(2, '0'));
      setText(elMins, 'm', String(mins).padStart(2, '0'));
      setText(elSecs, 's', String(secs).padStart(2, '0'));
    }

    update();
    setInterval(update, 1000);
  }

  /* ========================================================================
     8. Interactive sky (button volley + tap-anywhere fireworks)
     ======================================================================== */

  function initSkyStage() {
    const stage = document.getElementById('sky-stage');
    const button = document.getElementById('fireworks-btn');
    if (!stage || !button) return;

    let volleyTimers = [];

    function launchVolley() {
      if (reducedMotion) {
        stage.style.transition = 'box-shadow 0.6s ease, border-color 0.6s ease';
        stage.style.borderColor = 'rgba(243, 212, 143, 0.65)';
        stage.style.boxShadow = '0 0 70px rgba(232, 188, 103, 0.22), inset 0 0 50px rgba(232, 188, 103, 0.12)';
        setTimeout(() => {
          stage.style.borderColor = '';
          stage.style.boxShadow = '';
        }, 1400);
        return;
      }

      volleyTimers.forEach(clearTimeout);
      volleyTimers = [];

      // 7 staggered golden fireworks above the stage
      const pattern = [
        { fxPos: 0.22, fy: 0.25, delay: 0, scale: 0.95, style: 'willow' },
        { fxPos: 0.76, fy: 0.22, delay: 220, scale: 1.0, style: 'chrysanthemum' },
        { fxPos: 0.5, fy: 0.16, delay: 460, scale: 1.15, style: 'willow' },
        { fxPos: 0.12, fy: 0.34, delay: 900, scale: 0.85, style: 'chrysanthemum' },
        { fxPos: 0.88, fy: 0.32, delay: 1080, scale: 0.85, style: 'willow' },
        { fxPos: 0.34, fy: 0.28, delay: 1450, scale: 1.0, style: 'willow' },
        { fxPos: 0.66, fy: 0.26, delay: 1680, scale: 1.0, style: 'chrysanthemum' }
      ];

      pattern.forEach((p) => {
        const t = setTimeout(() => {
          const r = stage.getBoundingClientRect();
          const x = r.left + r.width * p.fxPos;
          const y = clamp(r.top * 0.35 + r.height * p.fy, 64, window.innerHeight * 0.55);
          const startY = window.innerHeight + 20;
          launchRocket(x, y, x + rand(-30, 30), startY, p.scale, p.style);
        }, p.delay);
        volleyTimers.push(t);
      });

      playChime([
        { freq: 392.0, delay: 0.1, decay: 2.2 },
        { freq: 587.33, delay: 0.35, decay: 2.2 },
        { freq: 783.99, delay: 0.6, decay: 2.6 }
      ], 0.032);
    }

    button.addEventListener('click', (e) => {
      e.stopPropagation();
      launchVolley();
    });

    stage.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      if (reducedMotion) return;
      explodeAt(e.clientX, e.clientY, 0.85, Math.random() < 0.5 ? 'willow' : 'chrysanthemum');
      ensureFxLoop();
    });

    // One gentle welcome firework the first time Slide 2 becomes active
    let welcomed = false;
    window.addEventListener('slidechange', (e) => {
      if (!e.detail || e.detail.index !== 2 || welcomed) return;
      welcomed = true;
      if (!reducedMotion) {
        setTimeout(() => {
          const r = stage.getBoundingClientRect();
          const topY = clamp(r.top * 0.35, 70, window.innerHeight * 0.4);
          launchRocket(r.left + r.width * 0.25, topY, undefined, undefined, 0.85, 'willow');
          launchRocket(r.left + r.width * 0.75, topY + 30, undefined, undefined, 0.85, 'chrysanthemum');
        }, 620);
      }
    });
  }

  /* ========================================================================
     9. Sealed envelope surprise choreography
     ======================================================================== */

  function initSurprise() {
    const trigger = document.getElementById('surprise-trigger');
    const ctaText = document.getElementById('envelope-cta-text');
    const srLabel = trigger ? trigger.querySelector('.sr-only') : null;
    const waxSeal = document.getElementById('wax-seal');
    if (!trigger) return;

    // sealed -> opening -> ready. Only 'ready' clicks can leave for Slide 5.
    let phase = 'sealed';
    let animationToken = 0;
    let openTimer = null;
    let readyTimer = null;
    let showerTimer = null;

    trigger.addEventListener('click', (e) => {
      e.preventDefault();

      // Ignore clicks while the slide is inactive or a transition is underway.
      if (currentSlide !== SURPRISE_SLIDE_INDEX) return;

      if (phase === 'ready') {
        goToSlide(PROMISE_SLIDE_INDEX);
        return;
      }
      if (phase !== 'sealed') return;

      phase = 'opening';
      const token = ++animationToken;
      trigger.classList.add('is-opening');
      trigger.setAttribute('aria-expanded', 'true');
      if (ctaText) ctaText.textContent = 'Opening…';
      if (srLabel) srLabel.textContent = 'Opening your surprise';

      const sealRect = waxSeal ? waxSeal.getBoundingClientRect() : trigger.getBoundingClientRect();
      const cx = sealRect.left + sealRect.width / 2;
      const cy = sealRect.top + sealRect.height / 2;

      burstSparks(cx, cy, 90, 380);
      playChime([
        { freq: 523.25, delay: 0, decay: 2.8 },
        { freq: 659.25, delay: 0.13, decay: 2.8 },
        { freq: 783.99, delay: 0.26, decay: 3.0 },
        { freq: 987.77, delay: 0.4, decay: 3.2 },
        { freq: 1318.51, delay: 0.58, decay: 3.4 }
      ], 0.055);

      clearTimeout(openTimer);
      clearTimeout(readyTimer);
      clearTimeout(showerTimer);

      openTimer = setTimeout(() => {
        if (token !== animationToken || phase !== 'opening') return;
        trigger.classList.add('is-open');
      }, reducedMotion ? 10 : 320);

      // Once the open animation finishes, turn the CTA into the Slide 5 trigger.
      readyTimer = setTimeout(() => {
        if (token !== animationToken || phase !== 'opening') return;
        phase = 'ready';
        trigger.classList.remove('is-opening');
        trigger.classList.add('is-ready-next');
        if (ctaText) ctaText.textContent = 'Read your surprise ->';
        if (srLabel) srLabel.textContent = 'Surprise opened. Read your surprise:';
      }, reducedMotion ? 120 : 1880);

      // A second gentle shower of gold above the envelope
      if (!reducedMotion) {
        showerTimer = setTimeout(() => {
          if (token !== animationToken) return;
          burstSparks(cx, Math.max(90, cy - 120), 55, 300);
        }, 1200);
      }
    });
  }

  /* ========================================================================
     Boot
     ======================================================================== */

  function init() {
    initAstrolabe();
    initSlides();
    initReveals();
    initSpotlightCards();
    initFxCanvas();
    initAmbientCanvas();
    initCountdown();
    initSkyStage();
    initSurprise();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
