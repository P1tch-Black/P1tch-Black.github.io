/* Dave John Ferras · Portfolio v2 */
(function () {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Year ---------- */
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Hero load sequence ---------- */
  function start() {
    if (root.classList.contains('ready')) return;
    root.classList.add('ready');
    countUp();
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(start));
  }
  setTimeout(start, 1200); // fallback if fonts are slow

  /* ---------- Count-up stats ---------- */
  function countUp() {
    document.querySelectorAll('.count').forEach((el, i) => {
      const to = parseInt(el.dataset.to, 10) || 0;
      if (reduceMotion) { el.textContent = to; return; }
      const delay = 700 + i * 100;
      const dur = 900;
      setTimeout(() => {
        const t0 = performance.now();
        (function tick(now) {
          const p = Math.min((now - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(to * eased);
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
      }, delay);
    });
  }

  /* ---------- Nav: shadow on scroll, active link, mobile menu ---------- */
  const nav = document.getElementById('nav');
  const menuBtn = document.getElementById('menuBtn');
  const links = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  function closeMenu() {
    links.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }
  menuBtn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  const navAnchors = [...links.querySelectorAll('a[href^="#"]')];
  const sections = navAnchors.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
  }

  /* ---------- Scroll reveal (once) ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- Davao local time ---------- */
  const clock = document.getElementById('clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-PH', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' });
    const tickClock = () => { clock.textContent = fmt.format(new Date()); };
    tickClock();
    setInterval(tickClock, 15000);
  }

  /* ---------- Hero particle wave ---------- */
  const canvas = document.getElementById('heroWave');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, running = true, visible = true;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion) draw(0);
    }

    // Wave colors follow the palette (--a1 to --a2)
    let c1 = [47, 107, 255], c2 = [34, 195, 238];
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
      if (reduceMotion) draw(0);
    }
    readColors();
    new MutationObserver(readColors).observe(root, { attributes: true, attributeFilter: ['data-palette'] });

    const STRANDS = 38;
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      const step = w < 700 ? 10 : 8;
      for (let k = 0; k < STRANDS; k++) {
        const s = k / STRANDS;
        const amp = h * (0.16 + 0.12 * Math.sin(s * 3.1));
        const phase = s * 2.4 + t * 0.00025;
        const yc = h * 0.55 + (s - 0.5) * h * 0.28;
        const strandA = 0.15 + 0.55 * Math.sin(Math.PI * s);
        const r = 0.8 + 1.1 * Math.sin(Math.PI * s);
        ctx.fillStyle = 'rgb(' + Math.round(c1[0] + (c2[0] - c1[0]) * s) + ',' + Math.round(c1[1] + (c2[1] - c1[1]) * s) + ',' + Math.round(c1[2] + (c2[2] - c1[2]) * s) + ')';
        for (let x = 0; x <= w; x += step) {
          const u = x / w;
          const y = yc + amp * Math.sin(u * Math.PI * 2 * 1.1 + phase) + h * 0.05 * Math.sin(u * 9 + s * 6 + t * 0.0004);
          ctx.globalAlpha = strandA * (0.25 + 0.75 * Math.sin(Math.PI * u)) * 0.7;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
      ctx.globalAlpha = 1;
    }

    function loop(t) {
      if (running && visible) draw(t);
      requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize);
    if (!reduceMotion) {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
      }
      document.addEventListener('visibilitychange', () => { running = !document.hidden; });
      requestAnimationFrame(loop);
    }
  }

  /* ---------- AlgoLens bubble-sort preview ---------- */
  const barsWrap = document.getElementById('sorterBars');
  const stepLabel = document.getElementById('sorterStep');
  if (barsWrap) {
    const N = 12;
    let values = [], bars = [], steps = [], idx = 0, timer = null;

    function shuffle() {
      values = Array.from({ length: N }, (_, i) => 12 + Math.round((i + 1) * (88 / N)));
      for (let i = values.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [values[i], values[j]] = [values[j], values[i]];
      }
    }

    function build() {
      barsWrap.innerHTML = '';
      bars = values.map(v => {
        const b = document.createElement('i');
        b.style.height = v + '%';
        barsWrap.appendChild(b);
        return b;
      });
    }

    function record() {
      const a = values.slice();
      steps = [];
      for (let i = 0; i < a.length - 1; i++) {
        for (let j = 0; j < a.length - 1 - i; j++) {
          const swap = a[j] > a[j + 1];
          steps.push({ j, swap, sortedFrom: a.length - i });
          if (swap) [a[j], a[j + 1]] = [a[j + 1], a[j]];
        }
      }
    }

    function render(step) {
      bars.forEach((b, k) => {
        b.classList.remove('cmp', 'swap');
        b.classList.toggle('done', k >= step.sortedFrom);
      });
      const A = bars[step.j], B = bars[step.j + 1];
      if (step.swap) {
        [values[step.j], values[step.j + 1]] = [values[step.j + 1], values[step.j]];
        A.style.height = values[step.j] + '%';
        B.style.height = values[step.j + 1] + '%';
        A.classList.add('swap'); B.classList.add('swap');
      } else {
        A.classList.add('cmp'); B.classList.add('cmp');
      }
      stepLabel.textContent = 'step ' + (idx + 1) + ' / ' + steps.length + (step.swap ? ' · swap' : ' · compare');
    }

    function next() {
      if (idx < steps.length) {
        render(steps[idx]);
        idx++;
      } else {
        bars.forEach(b => { b.classList.remove('cmp', 'swap'); b.classList.add('done'); });
        stepLabel.textContent = 'sorted ✓';
        clearInterval(timer);
        setTimeout(restart, 2200);
      }
    }

    function restart() {
      shuffle(); build(); record(); idx = 0;
      if (reduceMotion) { stepLabel.textContent = 'bubble sort · ' + steps.length + ' steps'; return; }
      clearInterval(timer);
      timer = setInterval(next, 260);
    }

    // Only run while the card is on screen
    let started = false;
    shuffle(); build(); record();
    stepLabel.textContent = 'ready';
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !started) { started = true; restart(); }
        else if (!e.isIntersecting && started) { started = false; clearInterval(timer); }
      }, { threshold: 0.3 }).observe(barsWrap);
    } else {
      restart();
    }
  }
})();