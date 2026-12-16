/* Hero: theme toggle, interactive dot wave, hanging ID badge */
{
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.getElementById('themeBtn').addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
  });

  /* ---------- interactive dot wave ---------- */
  const cv = document.getElementById('wave'), x = cv.getContext('2d'), hero = document.getElementById('top');
  let W = 0, H = 0, px = -9999, py = -9999, tx = -9999, ty = -9999, on = true;
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
  size(); addEventListener('resize', size);
  const point = e => { const r = cv.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; };
  hero.addEventListener('pointermove', point, { passive: true });
  hero.addEventListener('pointerdown', point, { passive: true });
  hero.addEventListener('pointerleave', () => { tx = ty = -9999; });
  const A = [244, 63, 94], B = [139, 92, 246];
  function drawWave(t) {
    x.clearRect(0, 0, W, H);
    px += (tx - px) * .12; py += (ty - py) * .12;
    const dark = root.dataset.theme === 'dark', strands = W < 700 ? 22 : 34, step = W < 700 ? 10 : 9;
    for (let k = 0; k < strands; k++) {
      const s = k / strands, amp = H * (.12 + .09 * Math.sin(s * 3.1)), yc = H * .74 + (s - .5) * H * .24;
      const r0 = .7 + 1.1 * Math.sin(Math.PI * s), base = (.12 + .5 * Math.sin(Math.PI * s)) * (dark ? .9 : .7);
      x.fillStyle = 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * s)).join(',') + ')';
      for (let i = 0; i <= W; i += step) {
        const u = i / W;
        let y = yc + amp * Math.sin(u * Math.PI * 2.2 + s * 2.4 + t * .00028) + H * .03 * Math.sin(u * 9 + s * 6 + t * .0004), X = i, glow = 0;
        const dx = X - px, dy = y - py, d2 = dx * dx + dy * dy;
        if (d2 < 22000) { const f = 1 - d2 / 22000, d = Math.sqrt(d2) || 1; X += dx / d * f * 26; y += dy / d * f * 26; glow = f; }
        x.globalAlpha = Math.min(1, base * (.3 + .7 * Math.sin(Math.PI * u)) + glow * .6);
        const r = r0 + glow * 1.6; x.fillRect(X - r, y - r, r * 2, r * 2);
      }
    }
    x.globalAlpha = 1;
  }

  /* ---------- hanging badge: drag to swing, tap to flip ---------- */
  const stage = document.getElementById('stage'), badge = document.getElementById('badge');
  const band = document.getElementById('band'), bandPath = document.getElementById('bandPath'), clip = document.getElementById('clip'), print = document.getElementById('print');
  const flip = badge.querySelector('.idflip'), holos = badge.querySelectorAll('.idholo');
  let ax = 0, L = 0, ang = 0, vel = 0, dragging = false, moved = 0, grabDX = 0, grabDY = 0, lastAng = 0, printOff = 0;
  let dragX = 0, dragY = 0;
  function layout() {
    const r = stage.getBoundingClientRect();
    ax = r.width / 2;
    L = r.width < 400 ? 70 : 64;
  }
  layout(); addEventListener('resize', layout);

  function place() {
    const bw = badge.offsetWidth;
    const hx = ax + Math.sin(ang) * L, hy = Math.cos(ang) * L;      // where the badge's top hangs
    badge.style.transform = `translate(${hx - bw / 2}px, ${hy}px) rotate(${-ang * 57.3 * .9}deg)`;
    band.setAttribute('x1', ax); band.setAttribute('y1', -600); band.setAttribute('x2', hx); band.setAttribute('y2', hy - 8);
    bandPath.setAttribute('d', `M ${ax} -600 L ${hx} ${hy - 8}`);
    clip.setAttribute('x', hx - 9); clip.setAttribute('y', hy - 16);
    clip.setAttribute('transform', `rotate(${-ang * 57.3} ${hx} ${hy})`);
  }

  function angleFrom(e) {
    const r = stage.getBoundingClientRect();
    const dx = e.clientX - r.left - ax, dy = Math.max(40, e.clientY - r.top);
    return Math.max(-1.1, Math.min(1.1, Math.atan2(dx, dy)));
  }
  badge.addEventListener('pointerdown', e => {
    dragging = true; moved = 0; badge.classList.add('grab'); badge.setPointerCapture(e.pointerId);
    dragX = e.clientX; dragY = e.clientY;
  });
  badge.addEventListener('pointermove', e => {
    if (!dragging) return;
    moved += Math.abs(e.clientX - dragX) + Math.abs(e.clientY - dragY); dragX = e.clientX; dragY = e.clientY;
    const a = angleFrom(e); vel = (a - ang) * .6; ang = a;
  });
  const release = () => {
    if (!dragging) return;
    dragging = false; badge.classList.remove('grab');
    if (moved < 6) badge.classList.toggle('flipped');
  };
  badge.addEventListener('pointerup', release);
  badge.addEventListener('pointercancel', release);
  badge.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); badge.classList.toggle('flipped'); vel += .06; } });

  /* tilt + holo shine follow the pointer */
  hero.addEventListener('pointermove', e => {
    const r = badge.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / r.width));
    const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / r.height));
    flip.style.setProperty('--ry', nx * 16 + 'deg'); flip.style.setProperty('--rx', ny * -10 + 'deg');
    holos.forEach(h => { h.style.setProperty('--hx', 50 + nx * 40 + '%'); h.style.setProperty('--hy', 50 + ny * 40 + '%'); });
    if (!dragging) vel += (nx * .002);
  });
  hero.addEventListener('pointerleave', () => { flip.style.setProperty('--ry', '0deg'); flip.style.setProperty('--rx', '0deg'); });

  function physics() {
    if (!dragging) { vel += -ang * .012; vel *= .975; ang += vel; }
    place();
    printOff = (printOff + .35) % 380;
    print.setAttribute('startOffset', -printOff);
  }

  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(hero);
  if (reduce) { ang = 0; drawWave(0); place(); addEventListener('resize', () => { drawWave(0); place(); }); }
  else {
    ang = .35; // small swing in on load
    (function loop(t) { if (on) { drawWave(t); physics(); } requestAnimationFrame(loop); })(0);
  }
}
