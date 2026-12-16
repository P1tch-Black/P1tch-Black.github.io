/* Section effects: spotlight, scroll-lit intro, Davao sky, timeline rail,
   contact dot field, copy-email burst, back-to-top ring.
   Everything stays still for visitors who prefer reduced motion. */
(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* ---------- cursor spotlight on cards, tiles and panels ---------- */
  const spots = $$('.tile, .skill-panel, .card, .service');
  spots.forEach(el => {
    el.classList.add('spot');
    if (el.matches('.card, .tile:not(.tile-place):not(.tile-work)')) el.classList.add('edge');
  });
  if (fine && !reduce) {
    spots.forEach(el => el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));
  }

  /* ---------- about: words light up as you scroll ---------- */
  const big = $('.tile-intro .big');
  let words = [];
  if (big) {
    big.innerHTML = big.textContent.trim().split(/\s+/).map(w => '<span class="w">' + w + '</span>').join(' ');
    words = [...big.querySelectorAll('.w')];
    if (reduce) words.forEach(w => w.classList.add('lit'));
  }
  function lightWords() {
    if (!big || reduce) return;
    const r = big.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .5)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < n));
  }

  /* ---------- about: sun / moon arc from Davao's real time ---------- */
  const orb = $('#orb'), skyLabel = $('#skyLabel');
  function sky() {
    if (!orb) return;
    const parts = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: 'numeric', hour12: false, timeZone: 'Asia/Manila' }).formatToParts(new Date());
    const h = +parts.find(p => p.type === 'hour').value % 24, m = +parts.find(p => p.type === 'minute').value;
    const t = h + m / 60;
    const day = t >= 6 && t < 18;
    const p = day ? (t - 6) / 12 : ((t >= 18 ? t - 18 : t + 6) / 12);   // 0..1 across the arc
    const a = Math.PI * (1 - p);                                         // left to right
    const x = 60 + Math.cos(a) * 54, y = 58 - Math.sin(a) * 54;
    orb.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    orb.classList.toggle('moon', !day);
    skyLabel.textContent = day ? 'Daytime in Davao' : 'Night in Davao';
  }
  sky(); setInterval(sky, 60000);

  /* ---------- work & study: rail fills while scrolling ---------- */
  const tl = $('#timeline'), rail = $('#railFill'), items = $$('.tl');
  function railFill() {
    if (!tl) return;
    const r = tl.getBoundingClientRect(), mid = innerHeight * .6;
    const p = reduce ? 1 : Math.min(1, Math.max(0, (mid - r.top) / r.height));
    rail.style.height = (p * 100) + '%';
    items.forEach(it => {
      const ir = it.getBoundingClientRect();
      it.classList.toggle('lit', reduce || ir.top + 40 < mid);
    });
  }

  /* ---------- back to top + scroll ring ---------- */
  const toTop = $('#toTop'), ring = $('#topRing'), C = 119.4;
  function topRing() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    ring.style.strokeDashoffset = C * (1 - p);
    toTop.classList.toggle('show', scrollY > 600);
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { ticking = false; lightWords(); railFill(); topRing(); });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- contact: dot field that reacts to the pointer ---------- */
  const card = $('#contactCard'), cv = $('#contactDots');
  if (card && cv) {
    const x = cv.getContext('2d');
    let W = 0, H = 0, mx = -999, my = -999, tx = -999, ty = -999, on = false, bursts = [];
    const GAP = 22;
    function size() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    }
    size(); addEventListener('resize', size);
    card.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; });
    card.addEventListener('pointerleave', () => { tx = ty = -999; });

    const col = () => { const s = getComputedStyle(root); return [s.getPropertyValue('--a1').trim(), s.getPropertyValue('--a2').trim()]; };
    function draw(t) {
      x.clearRect(0, 0, W, H);
      mx += (tx - mx) * .15; my += (ty - my) * .15;
      const [c1, c2] = col();
      for (let gy = GAP / 2; gy < H; gy += GAP) {
        for (let gx = GAP / 2; gx < W; gx += GAP) {
          const dx = gx - mx, dy = gy - my, d = Math.sqrt(dx * dx + dy * dy);
          const f = Math.max(0, 1 - d / 170);
          const wave = .5 + .5 * Math.sin(gx * .02 + gy * .015 + t * .0012);
          const base = .06 + .1 * wave * (gx / W);
          x.globalAlpha = Math.min(1, base + f * .85);
          x.fillStyle = f > .02 ? (gx < mx ? c1 : c2) : '#ffffff';
          const r = .9 + f * 2.4;
          const ox = d ? dx / d * f * 6 : 0, oy = d ? dy / d * f * 6 : 0;
          x.beginPath(); x.arc(gx + ox, gy + oy, r, 0, 6.283); x.fill();
        }
      }
      // particle bursts (copy email)
      bursts = bursts.filter(p => (p.life -= .02) > 0);
      bursts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += .08; p.vx *= .98;
        x.globalAlpha = p.life; x.fillStyle = p.c;
        x.beginPath(); x.arc(p.x, p.y, 2.2 * p.life + .6, 0, 6.283); x.fill();
      });
      x.globalAlpha = 1;
    }
    new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(card);
    if (reduce) { draw(0); addEventListener('resize', () => draw(0)); }
    else (function loop(t) { if (on) draw(t); requestAnimationFrame(loop); })(0);

    // copy email: particle burst from the button
    const copyBtn = $('#copyEmail');
    if (copyBtn && !reduce) copyBtn.addEventListener('click', () => {
      const r = copyBtn.getBoundingClientRect(), cr = cv.getBoundingClientRect();
      const ox = r.left + r.width / 2 - cr.left, oy = r.top + r.height / 2 - cr.top;
      const [c1, c2] = col();
      for (let i = 0; i < 46; i++) {
        const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4.5;
        bursts.push({ x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: 1, c: i % 2 ? c1 : c2 });
      }
      if (!on) draw(performance.now());
    });
  }
})();
