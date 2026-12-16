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
  function boot() {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(start));
    }
    setTimeout(start, 1200); // fallback if fonts are slow
  }
  // wait for the first-visit preloader, if it is showing
  if (window.__preloading) addEventListener('preloaderdone', boot, { once: true });
  else boot();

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

  /* ---------- Project previews (run only while on screen) ---------- */
  (function previews() {
    const css = () => getComputedStyle(root);
    const col = name => css().getPropertyValue(name).trim();

    function fit(cv) {
      const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) {
        cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
      }
      const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
      return [x, r.width, r.height];
    }
    function grad(x, w) {
      const g = x.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, col('--a1')); g.addColorStop(1, col('--a2'));
      return g;
    }

    // Power supply: AC in, rectified, then the smoothed DC level that follows the knob
    function drawPsu(cv, t) {
      const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h);
      const v = 1.25 + (16 - 1.25) * (0.5 - 0.5 * Math.cos(t / 1600));
      const base = h - 22, top = 40, span = base - top;
      const y = val => base - (val / 20) * span;
      x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,.08)';
      [0, 5, 10, 15, 20].forEach(k => { x.beginPath(); x.moveTo(14, y(k)); x.lineTo(w * .62, y(k)); x.stroke(); });
      // rectified ripple (raw ~19V)
      x.strokeStyle = 'rgba(255,255,255,.28)'; x.beginPath();
      for (let i = 0; i <= w * .62 - 14; i += 2) {
        const p = (i + t * .08) / 22;
        const raw = 18.4 + 1.1 * Math.abs(Math.sin(p));
        i ? x.lineTo(14 + i, y(raw)) : x.moveTo(14, y(raw));
      }
      x.stroke();
      // regulated output
      x.strokeStyle = grad(x, w); x.lineWidth = 3; x.beginPath();
      x.moveTo(14, y(v)); x.lineTo(w * .62, y(v)); x.stroke();
      // readout
      x.fillStyle = '#fff'; x.font = '600 34px Anton, Impact, sans-serif'; x.textAlign = 'right';
      x.fillText(v.toFixed(2) + ' V', w - 16, h / 2 + 10);
      x.font = '12px Inter, sans-serif'; x.fillStyle = col('--on-navy');
      x.fillText('range 1.25 to 16 V', w - 16, h / 2 + 30);
      x.textAlign = 'left';
    }

    // Root finding: both methods narrow in on the root of f(x) = x^3 - x - 2
    const f = q => q * q * q - q - 2;
    function steps(method) {
      let a = 1, b = 2; const out = [[a, b]];
      for (let k = 0; k < 10; k++) {
        const c = method === 'bis' ? (a + b) / 2 : b - f(b) * (b - a) / (f(b) - f(a));
        if (f(a) * f(c) < 0) b = c; else a = c;
        out.push([a, b, c]);
      }
      return out;
    }
    const BIS = steps('bis'), FP = steps('fp');
    function drawRoots(cv, t) {
      const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h);
      const X0 = .9, X1 = 2.1, Y0 = -3, Y1 = 8;
      const px = q => 14 + (q - X0) / (X1 - X0) * (w - 28);
      const py = q => h - 18 - (q - Y0) / (Y1 - Y0) * (h - 50);
      x.strokeStyle = 'rgba(255,255,255,.15)'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(14, py(0)); x.lineTo(w - 14, py(0)); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 2; x.beginPath();
      for (let q = X0; q <= X1; q += .01) { q === X0 ? x.moveTo(px(q), py(f(q))) : x.lineTo(px(q), py(f(q))); }
      x.stroke();
      const k = Math.floor(t / 700) % 13; // step index, with a pause at the end
      const kb = Math.min(k, 10), kf = Math.min(k, 4);
      [[BIS, kb, col('--a1'), 0], [FP, kf, col('--a2'), 1]].forEach(([S, i, c, row]) => {
        const [a, b] = S[i];
        x.fillStyle = c; x.globalAlpha = .22;
        x.fillRect(px(a), 54 + row * 10, Math.max(2, px(b) - px(a)), h - 74 - row * 10);
        x.globalAlpha = 1; x.fillRect(px(a), 54 + row * 10, Math.max(2, px(b) - px(a)), 4);
      });
      x.font = '12px Inter, sans-serif'; x.textAlign = 'right';
      x.fillStyle = col('--a1'); x.fillText('bisection ' + kb + '/10', w - 14, 20);
      x.fillStyle = col('--a2'); x.fillText('false position ' + kf + '/4', w - 14, 38);
      x.textAlign = 'left';
    }

    // Loan: balance stepping down as monthly payments are applied
    function drawLoan(cv, t) {
      const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h);
      const N = 24, shown = Math.min(N, Math.floor(t / 180) % (N + 10));
      let bal = 100; const pts = [];
      for (let m = 0; m <= N; m++) { pts.push(bal); bal = bal * 1.012 - 5.2; if (bal < 0) bal = 0; }
      const px = m => 16 + m / N * (w - 32), py = v => h - 18 - v / 110 * (h - 50);
      for (let m = 0; m < shown; m++) {
        x.fillStyle = 'rgba(255,255,255,.10)';
        x.fillRect(px(m) + 2, py(pts[m]), Math.max(2, (w - 32) / N - 4), h - 18 - py(pts[m]));
      }
      x.strokeStyle = grad(x, w); x.lineWidth = 3; x.lineJoin = 'round'; x.beginPath();
      for (let m = 0; m <= shown; m++) { m ? x.lineTo(px(m), py(pts[m])) : x.moveTo(px(m), py(pts[m])); }
      x.stroke();
      const m = Math.max(0, Math.min(shown, N));
      x.fillStyle = '#fff'; x.beginPath(); x.arc(px(m), py(pts[m]), 4, 0, Math.PI * 2); x.fill();
      x.font = '12px Inter, sans-serif'; x.fillStyle = col('--on-navy'); x.textAlign = 'right';
      x.fillText('month ' + m + ' · payment applied', w - 14, 22); x.textAlign = 'left';
    }

    const draws = { psu: drawPsu, roots: drawRoots, loan: drawLoan };
    const items = [];
    document.querySelectorAll('canvas[data-preview]').forEach(cv => {
      items.push({ el: cv, draw: draws[cv.dataset.preview], on: false });
    });

    // Login mock: type the fields, press the button, repeat
    const login = document.querySelector('.prev-login');
    let loginTimer = null;
    function runLogin() {
      const fields = login.querySelectorAll('.typed'), go = login.querySelector('.go');
      fields.forEach(f => f.textContent = '');
      let fi = 0, ci = 0;
      (function type() {
        if (fi >= fields.length) {
          go.classList.add('press');
          loginTimer = setTimeout(() => { go.classList.remove('press'); loginTimer = setTimeout(runLogin, 1600); }, 260);
          return;
        }
        const txt = fields[fi].dataset.text;
        fields[fi].textContent = txt.slice(0, ++ci);
        if (ci >= txt.length) { fi++; ci = 0; loginTimer = setTimeout(type, 400); }
        else loginTimer = setTimeout(type, 90);
      })();
    }
    function stopLogin() { clearTimeout(loginTimer); }

    const board = document.querySelector('.prev-board');

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(it => it.draw(it.el, 3000));
      login.querySelectorAll('.typed').forEach(f => f.textContent = f.dataset.text);
      addEventListener('resize', () => items.forEach(it => it.draw(it.el, 3000)));
      return;
    }

    const vis = new IntersectionObserver(entries => entries.forEach(e => {
      const it = items.find(i => i.el === e.target);
      if (it) it.on = e.isIntersecting;
      if (e.target === login) { stopLogin(); if (e.isIntersecting) runLogin(); }
      if (e.target === board) board.classList.toggle('play', e.isIntersecting);
    }), { threshold: 0.2 });
    items.forEach(it => vis.observe(it.el));
    vis.observe(login); vis.observe(board);

    items.forEach(it => it.draw(it.el, 3000));
    (function loop(now) {
      items.forEach(it => { if (it.on) it.draw(it.el, now); });
      requestAnimationFrame(loop);
    })(performance.now());
  })();

  /* ---------- Copy email ---------- */
  const copyBtn = document.getElementById('copyEmail');
  const copied = document.getElementById('copied');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const email = copyBtn.dataset.email;
      const say = msg => { copied.textContent = msg; clearTimeout(say.t); say.t = setTimeout(() => { copied.textContent = ''; }, 2600); };
      const fallback = () => {
        const ta = document.createElement('textarea');
        ta.value = email; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
        ta.remove();
        say(ok ? 'Email copied.' : 'Copy didn\'t work here. My email is ' + email);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(() => say('Email copied.'), fallback);
      } else fallback();
    });
  }
})();