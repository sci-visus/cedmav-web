// CEDMAV site scripts. Everything here is optional decoration: the site works without it.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

// ---------------------------------------------------------------------------
// Mobile menu toggle
// ---------------------------------------------------------------------------
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('site-nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('open', !open);
  });
}

// ---------------------------------------------------------------------------
// Animated topology of a moving scalar field, used as background on
// <canvas class="contours">: contour lines (marching squares), critical points
// (maxima, minima, saddles) and the separatrices of the Morse-Smale complex
// (steepest ascent/descent lines from each saddle to the extrema it connects).
// ---------------------------------------------------------------------------
function contours(canvas) {
  const ctx = canvas.getContext('2d');
  const strength = parseFloat(canvas.dataset.strength || '1');
  const CELL = 14, LEVELS = 16;
  const blobs = [
    { ax: .30, ay: .35, fx: .00011, fy: .00017, r: .30, w: 1.0 },
    { ax: .72, ay: .40, fx: .00013, fy: .00009, r: .26, w: .9 },
    { ax: .55, ay: .75, fx: .00008, fy: .00014, r: .34, w: -.8 },
    { ax: .85, ay: .80, fx: .00016, fy: .00012, r: .22, w: .7 },
    { ax: .15, ay: .80, fx: .00010, fy: .00015, r: .24, w: -.6 },
  ];
  let w, h, cols, rows, field, running = false, last = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / CELL) + 1; rows = Math.ceil(h / CELL) + 1;
    field = new Float32Array(cols * rows);
  }

  function sample(t) {
    const s = Math.max(w, h);
    const centers = blobs.map((b, i) => ({
      x: (b.ax + .18 * Math.sin(t * b.fx + i)) * w,
      y: (b.ay + .18 * Math.cos(t * b.fy + 2 * i)) * h,
      r2: (b.r * s) ** 2, w: b.w,
    }));
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = i * CELL, y = j * CELL;
        let v = .15 * Math.sin(x * .004 + t * .0002) * Math.cos(y * .005 - t * .00015);
        for (const c of centers) {
          const dx = x - c.x, dy = y - c.y;
          v += c.w * Math.exp(-(dx * dx + dy * dy) / c.r2);
        }
        field[j * cols + i] = v;
      }
    }
  }

  function draw(t) {
    sample(t);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1.3;
    for (let k = 0; k < LEVELS; k++) {
      const iso = -0.6 + (k / (LEVELS - 1)) * 1.5;
      const warm = k / (LEVELS - 1);           // low levels blue-white, high levels red
      const r = Math.round(150 + 105 * warm), g = Math.round(180 - 140 * warm), b = Math.round(230 - 170 * warm);
      ctx.strokeStyle = `rgba(${r},${g},${b},${(.12 + .34 * warm) * strength})`;
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++) {
        for (let i = 0; i < cols - 1; i++) {
          const a = field[j * cols + i], bb = field[j * cols + i + 1];
          const c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
          const idx = (a > iso) | ((bb > iso) << 1) | ((c > iso) << 2) | ((d > iso) << 3);
          if (idx === 0 || idx === 15) continue;
          const x = i * CELL, y = j * CELL;
          const lerp = (p, q) => (iso - p) / (q - p);
          const top = [x + CELL * lerp(a, bb), y], right = [x + CELL, y + CELL * lerp(bb, c)];
          const bottom = [x + CELL * lerp(d, c), y + CELL], left = [x, y + CELL * lerp(a, d)];
          const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
          switch (idx) {
            case 1: case 14: seg(left, top); break;
            case 2: case 13: seg(top, right); break;
            case 3: case 12: seg(left, right); break;
            case 4: case 11: seg(right, bottom); break;
            case 6: case 9: seg(top, bottom); break;
            case 7: case 8: seg(left, bottom); break;
            case 5: seg(left, top); seg(right, bottom); break;
            case 10: seg(top, right); seg(left, bottom); break;
          }
        }
      }
      ctx.stroke();
    }
    drawTopology(t);
  }

  // --- Topology: critical points and Morse-Smale separatrices -------------
  const RING = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const at = (i, j) => field[j * cols + i];

  function classify(i, j) {
    const v = at(i, j);
    const d = RING.map(([di, dj]) => at(i + di, j + dj) - v);
    if (d.every((x) => x < 0)) return { type: 'max', d };
    if (d.every((x) => x > 0)) return { type: 'min', d };
    let changes = 0;
    for (let k = 0; k < 8; k++) if ((d[k] > 0) !== (d[(k + 1) % 8] > 0)) changes++;
    return changes >= 4 ? { type: 'saddle', d } : null;
  }

  // One starting neighbour per "upper" (or "lower") arc of the saddle's ring.
  function arcStarts(i, j, d, upper) {
    const k0 = d.findIndex((x, k) => (x > 0) !== (d[(k + 7) % 8] > 0));
    const starts = [];
    let best = null;
    for (let n = 0; n < 8; n++) {
      const k = (k0 + n) % 8;
      if (n > 0 && (d[k] > 0) !== (d[(k + 7) % 8] > 0)) { if (best !== null) starts.push(best); best = null; }
      if ((d[k] > 0) === upper && (best === null || Math.abs(d[k]) > Math.abs(d[best]))) best = k;
    }
    if (best !== null) starts.push(best);
    return starts.map((k) => [i + RING[k][0], j + RING[k][1]]);
  }

  // Bilinear interpolation of the field at a continuous grid position.
  function fAt(x, y) {
    x = Math.max(0, Math.min(cols - 1.001, x)); y = Math.max(0, Math.min(rows - 1.001, y));
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    return at(i, j) * (1 - u) * (1 - v) + at(i + 1, j) * u * (1 - v)
         + at(i, j + 1) * (1 - u) * v + at(i + 1, j + 1) * u * v;
  }

  // Integral line of the gradient (ascending if up) until it reaches one of the
  // target extrema, stops improving, or leaves the domain.
  function flow(x, y, up, targets) {
    const pts = [[x, y]], sgn = up ? 1 : -1;
    let fv = fAt(x, y);
    for (let step = 0; step < 900; step++) {
      const gx = fAt(x + .5, y) - fAt(x - .5, y), gy = fAt(x, y + .5) - fAt(x, y - .5);
      const n = Math.hypot(gx, gy);
      if (n < 1e-7) break;
      x += sgn * .4 * gx / n; y += sgn * .4 * gy / n;
      const nf = fAt(x, y);
      if (sgn * (nf - fv) <= 0) break;
      fv = nf;
      pts.push([x, y]);
      if (x <= 0 || y <= 0 || x >= cols - 1 || y >= rows - 1) break;
      const hit = targets.find((c) => Math.abs(c.i - x) < 1 && Math.abs(c.j - y) < 1);
      if (hit) { pts.push([hit.i, hit.j]); break; }
    }
    return pts;
  }

  function curve(pts) {   // smooth polyline through grid points
    const P = pts.map(([i, j]) => [i * CELL, j * CELL]);
    ctx.moveTo(P[0][0], P[0][1]);
    for (let k = 1; k < P.length - 1; k++) {
      ctx.quadraticCurveTo(P[k][0], P[k][1], (P[k][0] + P[k + 1][0]) / 2, (P[k][1] + P[k + 1][1]) / 2);
    }
    const L = P[P.length - 1];
    ctx.lineTo(L[0], L[1]);
  }

  function drawTopology(t) {
    const crit = [];
    for (let j = 1; j < rows - 1; j++) {
      for (let i = 1; i < cols - 1; i++) {
        const c = classify(i, j);
        if (c) crit.push({ i, j, ...c });
      }
    }
    // merge critical points of the same type that sit on neighbouring cells
    const kept = [];
    for (const c of crit) {
      if (!kept.some((k) => k.type === c.type && Math.abs(k.i - c.i) <= 2 && Math.abs(k.j - c.j) <= 2)) kept.push(c);
    }
    crit.length = 0; crit.push(...kept);
    const saddles = crit.filter((c) => c.type === 'saddle');
    const maxima = crit.filter((c) => c.type === 'max'), minima = crit.filter((c) => c.type === 'min');
    const start = (s, [ni, nj]) => {
      const dx = ni - s.i, dy = nj - s.j, n = Math.hypot(dx, dy);
      return [s.i + .7 * dx / n, s.j + .7 * dy / n];
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // ascending separatrices: saddle -> maxima
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = `rgba(252,165,165,${.8 * strength})`;
    ctx.beginPath();
    saddles.forEach((s) => arcStarts(s.i, s.j, s.d, true)
      .forEach((nb) => curve([[s.i, s.j], ...flow(...start(s, nb), true, maxima)])));
    ctx.stroke();

    // descending separatrices: saddle -> minima
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = `rgba(147,197,253,${.65 * strength})`;
    ctx.beginPath();
    saddles.forEach((s) => arcStarts(s.i, s.j, s.d, false)
      .forEach((nb) => curve([[s.i, s.j], ...flow(...start(s, nb), false, minima)])));
    ctx.stroke();
    ctx.setLineDash([]);

    // critical points with a soft glow; extrema pulse gently
    const pulse = 1 + .2 * Math.sin(t * .003);
    for (const c of crit) {
      const x = c.i * CELL, y = c.j * CELL;
      const rgb = c.type === 'max' ? '239,68,68' : c.type === 'min' ? '96,165,250' : '255,255,255';
      const r = c.type === 'saddle' ? 4 : 5 * pulse;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
      glow.addColorStop(0, `rgba(${rgb},${.5 * strength})`);
      glow.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = `rgba(${rgb},${.95 * strength})`;
      ctx.beginPath();
      if (c.type === 'saddle') {
        ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath();
      } else {
        ctx.arc(x, y, r, 0, 2 * Math.PI);
      }
      ctx.fill();
    }
  }

  function loop(now) {
    if (!running) return;
    if (now - last > 40) { draw(now); last = now; }   // ~25 fps is plenty
    requestAnimationFrame(loop);
  }

  resize();
  draw(20000);
  window.addEventListener('resize', () => { resize(); draw(last || 20000); });
  if (reduceMotion) return;
  new IntersectionObserver(([e]) => {
    running = e.isIntersecting;
    if (running) requestAnimationFrame(loop);
  }).observe(canvas);
}
// Prefer the MSCEER Morse-Smale background (assets/js/vendor/msceer-background.js);
// fall back to contours() above if the vendored file failed to load.
document.querySelectorAll('canvas.contours').forEach((canvas) => {
  if (window.MSCEERBackground) {
    MSCEERBackground.mount(canvas, { strength: parseFloat(canvas.dataset.strength || '1') });
  } else {
    contours(canvas);
  }
});

// ---------------------------------------------------------------------------
// Reveal elements as they scroll into view
// ---------------------------------------------------------------------------
if (!reduceMotion && 'IntersectionObserver' in window) {
  const targets = document.querySelectorAll(
    '.card, .pillar, .event-card, .stat, .theme-card, .grant, .person, .people-chip, .feature, .software-card, .paper-tile, .pcard, .project-tile');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('is-visible');
      io.unobserve(el);
      // once shown, hand the element back to its normal styles (hover effects etc.)
      setTimeout(() => { el.classList.remove('reveal', 'is-visible'); el.style.transitionDelay = ''; }, 900);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 3) * 70}ms`;
    io.observe(el);
  });
}

// ---------------------------------------------------------------------------
// Count-up numbers (elements with class "count-up", e.g. "19,134" or "$42M")
// ---------------------------------------------------------------------------
document.querySelectorAll('.count-up').forEach((el) => {
  const m = el.textContent.trim().match(/^(\D*)([\d,]+)(\D*)$/);
  if (!m || reduceMotion) return;
  const [, pre, num, post] = m;
  const target = parseInt(num.replace(/,/g, ''), 10);
  const fmt = (n) => pre + n.toLocaleString('en-US') + post;
  el.textContent = fmt(0);
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    const t0 = performance.now(), dur = 1400;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(target * ease));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }).observe(el);
});
