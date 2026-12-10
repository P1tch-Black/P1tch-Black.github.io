// Dave John Ferras · Portfolio effects
// Typing roles, cursor glow, card spotlight, scroll reveal, active nav link

(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('yr').textContent = new Date().getFullYear();

  // typed roles
  const roles = ['Computer Engineering Student','Python & Java Developer','Data-minded Problem Solver','Hardware Tinkerer'];
  const el = document.getElementById('typed');
  if (reduce) { el.textContent = roles[0]; }
  else {
    let r = 0, i = 0, del = false;
    (function tick(){
      const w = roles[r];
      el.textContent = w.slice(0, i);
      if (!del && i < w.length) { i++; setTimeout(tick, 65); }
      else if (!del) { del = true; setTimeout(tick, 1800); }
      else if (i > 0) { i--; setTimeout(tick, 32); }
      else { del = false; r = (r + 1) % roles.length; setTimeout(tick, 350); }
    })();
  }

  // cursor glow
  const glow = document.getElementById('glow');
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    addEventListener('mousemove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
  }

  // card spotlight
  document.querySelectorAll('.card').forEach(c => c.addEventListener('mousemove', e => {
    const b = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - b.left) + 'px');
    c.style.setProperty('--my', (e.clientY - b.top) + 'px');
  }));

  // reveal + skill bars
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    en.target.querySelectorAll('.bar i').forEach(b => b.style.width = b.dataset.w + '%');
    io.unobserve(en.target);
  }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach((n, k) => {
    n.style.transitionDelay = (k % 4) * 70 + 'ms';
    io.observe(n);
  });

  // nav state + active link
  const nav = document.getElementById('nav');
  const links = [...document.querySelectorAll('.nav-links a')];
  const secs = links.map(a => document.querySelector(a.getAttribute('href')));
  addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', scrollY > 20);
    let cur = -1;
    secs.forEach((s, k) => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = k; });
    links.forEach((a, k) => a.classList.toggle('active', k === cur));
  }, { passive: true });
})();
