/* Cursor effects. Choose one with <html data-cursor="...">:
   Cursors: ring | label | blend | crosshair | magnetic | glow
   Trails:  trail | ribbon | constellation | pixel
   none turns it off. Only runs on devices with a mouse, and stays off
   when the visitor prefers reduced motion. */
(function () {
  const root = document.documentElement;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduce) { root.dataset.cursorOff = ''; return; }

  const mode = () => root.dataset.cursor || 'none';
  const TRAILS = ['trail', 'ribbon', 'constellation', 'pixel'];
  const HOVER = 'a, button, .card, .tile, .sorter';

  // ---- elements (one set, shown per mode by CSS) ----
  function make(cls, html) {
    const el = document.createElement('div');
    el.className = cls; el.setAttribute('aria-hidden', 'true');
    if (html) el.innerHTML = html;
    document.body.appendChild(el);
    return el;
  }
  const glow = make('cur-glow');
  const canvas = document.createElement('canvas');
  canvas.className = 'cur-trail'; canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const hLine = make('cur-hline'), vLine = make('cur-vline');
  const readout = make('cur-readout');
  const blend = make('cur-blend');
  const ring = make('cur-ring');
  const label = make('cur-label', '<span></span>');
  const labelText = label.firstChild;
  const dot = make('cur-dot');

  // ---- colors follow the palette ----
  let c1 = [244, 63, 94], c2 = [139, 92, 246];
  function hex(v, fb) {
    const m = /^#?([0-9a-f]{6})$/i.exec((v || '').trim());
    if (!m) return fb;
    const n = parseInt(m[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  function readColors() {
    const cs = getComputedStyle(root);
    c1 = hex(cs.getPropertyValue('--a1'), c1);
    c2 = hex(cs.getPropertyValue('--a2'), c2);
  }
  const mix = (t, a) => 'rgba(' + Math.round(c1[0] + (c2[0] - c1[0]) * t) + ',' + Math.round(c1[1] + (c2[1] - c1[1]) * t) + ',' + Math.round(c1[2] + (c2[2] - c1[2]) * t) + ',' + a + ')';
  readColors();

  // ---- canvas ----
  const ctx = canvas.getContext('2d');
  function size() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * d; canvas.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  size();
  addEventListener('resize', size);

  // ---- state ----
  let mx = -200, my = -200, rx = -200, ry = -200, gx = -200, gy = -200, shown = false;
  let dots = [], ribbon = [], stars = [], pixels = new Map();
  const PX = 14;

  function reset() {
    dots = []; ribbon = []; stars = []; pixels.clear();
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (magnetEl) { magnetEl.style.transform = ''; magnetEl = null; }
  }
  new MutationObserver(m => {
    if (m.some(r => r.attributeName === 'data-palette')) readColors();
    if (m.some(r => r.attributeName === 'data-cursor')) reset();
  }).observe(root, { attributes: true, attributeFilter: ['data-palette', 'data-cursor'] });

  // ---- input ----
  let lastX = null, lastY = null;
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (!shown) { rx = gx = mx; ry = gy = my; shown = true; root.classList.add('cur-in'); }
    const m = mode();
    const speed = lastX === null ? 0 : Math.hypot(mx - lastX, my - lastY);
    lastX = mx; lastY = my;

    if (m === 'trail') dots.push({ x: mx, y: my, life: 1 });
    if (m === 'constellation' && speed > 2 && stars.length < 70) {
      stars.push({ x: mx, y: my, vx: (Math.random() - .5) * 1.2, vy: (Math.random() - .5) * 1.2, life: 1, t: Math.random() });
    }
    if (m === 'pixel') {
      const k = Math.floor(mx / PX) + ',' + Math.floor(my / PX);
      pixels.set(k, { x: Math.floor(mx / PX) * PX, y: Math.floor(my / PX) * PX, life: 1, t: Math.random() });
    }
    if (m === 'crosshair') readout.firstChild.textContent = 'x ' + String(mx).padStart(4, '0') + '  y ' + String(Math.round(my + scrollY)).padStart(4, '0');
    if (m === 'magnetic') magnet(e);
  }, { passive: true });
  readout.appendChild(document.createTextNode(''));
  document.addEventListener('mouseleave', () => { root.classList.remove('cur-in'); shown = false; lastX = null; });

  // hover state + label text
  function labelFor(el) {
    if (!el) return '';
    if (el.dataset.cursorLabel) return el.dataset.cursorLabel;
    if (el.matches('.sorter')) return 'Sorting';
    if (el.matches('a[href^="mailto:"]')) return 'Email';
    if (el.matches('a[target="_blank"]')) return 'Open';
    if (el.matches('a[href^="#"], button')) return 'Go';
    return '';
  }
  document.addEventListener('mouseover', e => {
    const t = e.target.closest(HOVER);
    const txt = labelFor(t);
    root.classList.toggle('cur-hover', !!t);
    root.classList.toggle('cur-has-label', !!txt);
    if (txt) labelText.textContent = txt;
  });
  addEventListener('mousedown', () => root.classList.add('cur-down'));
  addEventListener('mouseup', () => root.classList.remove('cur-down'));

  // magnetic buttons
  let magnetEl = null;
  function magnet(e) {
    const el = e.target.closest('.btn, .nav-cta, .logo');
    if (magnetEl && magnetEl !== el) { magnetEl.style.transform = ''; magnetEl = null; }
    if (!el) return;
    magnetEl = el;
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * .25}px, ${(e.clientY - (r.top + r.height / 2)) * .35}px)`;
  }

  // ---- draw loop ----
  function frame() {
    const m = mode();
    rx += (mx - rx) * .2; ry += (my - ry) * .2;
    gx += (mx - gx) * .08; gy += (my - gy) * .08;
    const at = (x, y) => `translate(${x}px, ${y}px)`;
    dot.style.transform = at(mx, my);
    ring.style.transform = at(rx, ry);
    label.style.transform = at(rx, ry);
    blend.style.transform = at(rx, ry);
    glow.style.transform = at(gx, gy);
    hLine.style.transform = `translateY(${my}px)`;
    vLine.style.transform = `translateX(${mx}px)`;
    readout.style.transform = at(mx + 16, my + 16);

    if (TRAILS.includes(m)) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (m === 'trail') drawDots();
      if (m === 'ribbon') drawRibbon();
      if (m === 'constellation') drawStars();
      if (m === 'pixel') drawPixels();
    }
    requestAnimationFrame(frame);
  }

  function drawDots() {
    dots = dots.filter(p => (p.life -= .035) > 0).slice(-80);
    dots.forEach((p, i) => {
      ctx.fillStyle = mix(i / dots.length, p.life * .9);
      ctx.beginPath(); ctx.arc(p.x, p.y, 2 + p.life * 6, 0, Math.PI * 2); ctx.fill();
    });
  }

  // Smooth tapered ribbon that follows a spring point
  function drawRibbon() {
    if (shown) ribbon.push({ x: rx, y: ry });
    if (ribbon.length > 28) ribbon.shift();
    if (!shown && ribbon.length) ribbon.shift();
    const n = ribbon.length;
    if (n < 3) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 1; i < n - 1; i++) {
      const t = i / n;
      const p0 = ribbon[i - 1], p1 = ribbon[i], p2 = ribbon[i + 1];
      ctx.strokeStyle = mix(1 - t, .25 + t * .75);
      ctx.lineWidth = 1 + t * 12;
      ctx.beginPath();
      ctx.moveTo((p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
      ctx.quadraticCurveTo(p1.x, p1.y, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
      ctx.stroke();
    }
    // still pointer: let the tail catch up
    if (Math.hypot(mx - rx, my - ry) < .5 && n > 2) ribbon.shift();
  }

  // Particles that drift and link up with thin lines
  function drawStars() {
    stars = stars.filter(s => (s.life -= .012) > 0);
    stars.forEach(s => { s.x += s.vx; s.y += s.vy; s.vx *= .99; s.vy *= .99; });
    ctx.lineWidth = 1;
    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 1; j < stars.length; j++) {
        const a = stars[i], b = stars[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 90) {
          ctx.strokeStyle = mix((a.t + b.t) / 2, (1 - d / 90) * Math.min(a.life, b.life) * .6);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    stars.forEach(s => {
      ctx.fillStyle = mix(s.t, s.life);
      ctx.beginPath(); ctx.arc(s.x, s.y, 1.5 + s.life * 2, 0, Math.PI * 2); ctx.fill();
    });
  }

  // Snapped squares, like an LED matrix lighting up
  function drawPixels() {
    for (const [k, p] of pixels) {
      p.life -= .028;
      if (p.life <= 0) { pixels.delete(k); continue; }
      ctx.fillStyle = mix(p.t, p.life * .85);
      const s = PX - 3;
      ctx.fillRect(p.x + 1.5, p.y + 1.5, s, s);
    }
  }

  requestAnimationFrame(frame);
})();
