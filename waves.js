/* Quiet background dot waves for the sections below the hero.
   Each one comes in from a different side (set with data-wave on the section),
   fades out before the content, never reacts to the pointer, and only draws
   while its section is on screen. */
(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // angle (deg) of the band, where it sits (0..1 down the section), which way it drifts
  const SETUPS = {
    left:   { angle: -8,  y: .55, dir:  1 },
    right:  { angle: 10,  y: .5,  dir: -1 },
    bottom: { angle: -4,  y: .86, dir:  1 },
    corner: { angle: 24,  y: .16, dir: -1 }
  };

  const items = [];
  document.querySelectorAll('[data-wave]').forEach(sec => {
    const cfg = SETUPS[sec.dataset.wave];
    if (!cfg) return;
    const cv = document.createElement('canvas');
    cv.className = 'sec-wave wave-' + sec.dataset.wave;
    cv.setAttribute('aria-hidden', 'true');
    sec.classList.add('has-wave');
    sec.prepend(cv);
    items.push({ sec, cv, x: cv.getContext('2d'), cfg, on: false, W: 0, H: 0 });
  });
  if (!items.length) return;

  function size(it) {
    const d = Math.min(window.devicePixelRatio || 1, 1.5);
    it.W = it.cv.clientWidth; it.H = it.cv.clientHeight;
    it.cv.width = Math.round(it.W * d); it.cv.height = Math.round(it.H * d);
    it.x.setTransform(d, 0, 0, d, 0, 0);
  }
  items.forEach(size);
  addEventListener('resize', () => items.forEach(it => { size(it); if (reduce) draw(it, 0); }));

  function hex(v, fb) {
    const m = /^#?([0-9a-f]{6})$/i.exec((v || '').trim());
    if (!m) return fb;
    const n = parseInt(m[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  let A = [244, 63, 94], B = [139, 92, 246];
  function readColors() {
    const s = getComputedStyle(root);
    A = hex(s.getPropertyValue('--a1'), A); B = hex(s.getPropertyValue('--a2'), B);
  }
  readColors();
  new MutationObserver(readColors).observe(root, { attributes: true, attributeFilter: ['data-palette'] });

  function draw(it, t) {
    const { x, W, H, cfg } = it;
    x.clearRect(0, 0, W, H);
    const dark = root.dataset.theme === 'dark' || it.sec.classList.contains('section-navy');
    const span = Math.hypot(W, H);                 // long enough to cover after rotating
    const strands = W < 700 ? 12 : 18, step = W < 700 ? 14 : 12;
    const bandH = Math.min(H * .5, 320);
    x.save();
    x.translate(W / 2, H * cfg.y);
    x.rotate(cfg.angle * Math.PI / 180);
    for (let k = 0; k < strands; k++) {
      const s = k / strands;
      const amp = bandH * (.22 + .14 * Math.sin(s * 3.1));
      const off = (s - .5) * bandH * .55;
      const alpha = (.08 + .34 * Math.sin(Math.PI * s)) * (dark ? 1.05 : .95);
      x.fillStyle = 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * s)).join(',') + ')';
      x.globalAlpha = alpha;
      const r = .7 + .9 * Math.sin(Math.PI * s);
      for (let i = -span / 2; i <= span / 2; i += step) {
        const u = i / span;
        const y = off + amp * Math.sin(u * Math.PI * 2.4 + s * 2.2 + cfg.dir * t * .00016) + bandH * .04 * Math.sin(u * 8 + s * 5 + t * .00022);
        x.fillRect(i - r, y - r, r * 2, r * 2);
      }
    }
    x.restore();
    x.globalAlpha = 1;
  }

  if (reduce) { items.forEach(it => draw(it, 0)); return; }

  const io = new IntersectionObserver(entries => entries.forEach(e => {
    const it = items.find(i => i.sec === e.target);
    if (it) { it.on = e.isIntersecting; if (it.on && !it.W) size(it); }
  }), { rootMargin: '100px 0px' });
  items.forEach(it => io.observe(it.sec));

  let last = 0;
  (function loop(t) {
    // ~30 fps is plenty for a slow background
    if (t - last > 33) {
      last = t;
      items.forEach(it => { if (it.on && !document.hidden) draw(it, t); });
    }
    requestAnimationFrame(loop);
  })(0);
})();
