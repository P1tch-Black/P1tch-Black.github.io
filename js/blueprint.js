/* Blueprint mode: turns the page into a technical drawing.
   Toggle with the ruler button in the nav, or press B.
   Draws dimension lines, FIG labels and type/radius specs over the real layout. */
(function () {
  const root = document.documentElement;
  const btn = document.getElementById('bpBtn');
  if (!btn) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // what to annotate: [selector, label, spec]
  const TARGETS = [
    ['.nav-inner', 'Navigation', 'radius'],
    ['.hero h1', 'Headline', 'font'],
    ['.stage', 'ID badge rig', 'dims'],
    ['.hero .cta .btn', 'Button', 'pad'],
    ['.hero-bar', 'Stats bar', 'radius'],
    ['.services-grid', 'Services strip', 'dims'],
    ['.section-title', 'Section title', 'font'],
    ['.tile', 'Bento tile', 'radius'],
    ['.skill-panel', 'Skill panel', 'radius'],
    ['.feature', 'Featured project', 'radius'],
    ['.card', 'Project card', 'radius'],
    ['.timeline', 'Timeline', 'dims'],
    ['.contact-card', 'Contact card', 'radius']
  ];

  let layer = null, prevCursor = null;

  function spec(el, kind) {
    const cs = getComputedStyle(el);
    if (kind === 'font') {
      const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '');
      const lh = cs.lineHeight === 'normal' ? 'normal' : (parseFloat(cs.lineHeight) / parseFloat(cs.fontSize)).toFixed(2);
      return fam + ' · ' + Math.round(parseFloat(cs.fontSize)) + 'px / ' + lh;
    }
    if (kind === 'radius') return 'r ' + Math.round(parseFloat(cs.borderTopLeftRadius) || 0) + 'px';
    if (kind === 'pad') return 'pad ' + Math.round(parseFloat(cs.paddingTop)) + ' × ' + Math.round(parseFloat(cs.paddingLeft));
    return '';
  }

  function build() {
    if (layer) layer.remove();
    layer = document.createElement('div');
    layer.className = 'bp-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.height = document.documentElement.scrollHeight + 'px';
    const small = innerWidth < 700;
    let n = 0;
    TARGETS.forEach(([sel, name, kind]) => {
      document.querySelectorAll(sel).forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.width < 40 || r.height < 20) return;
        const fixed = getComputedStyle(el.closest('.nav') || el).position === 'fixed';
        const top = r.top + (fixed ? 0 : scrollY), left = r.left + scrollX;
        n++;
        const box = document.createElement('div');
        box.className = 'bp-box' + (fixed ? ' bp-fixed' : '');
        box.style.cssText = `left:${left}px;top:${top}px;width:${r.width}px;height:${r.height}px;--i:${n}`;
        const s = spec(el, kind);
        box.innerHTML =
          `<span class="bp-tag">FIG. ${String(n).padStart(2, '0')} · ${name}</span>` +
          (small ? '' : `<span class="bp-w"><i>${Math.round(r.width)}</i></span>`) +
          (small || r.height < 60 ? '' : `<span class="bp-h"><i>${Math.round(r.height)}</i></span>`) +
          (s ? `<span class="bp-spec">${s}</span>` : '');
        (fixed ? document.body : layer).appendChild(box);
      });
    });
    const legend = document.createElement('div');
    legend.className = 'bp-legend bp-fixed';
    legend.innerHTML = '<b>Blueprint mode</b><span>Dimensions in px · press B to exit</span>';
    document.body.appendChild(legend);
    document.body.appendChild(layer);
  }

  function clear() {
    if (layer) { layer.remove(); layer = null; }
    document.querySelectorAll('.bp-fixed').forEach(e => e.remove());
  }

  function set(on) {
    root.dataset.blueprint = on ? 'on' : '';
    if (!on) delete root.dataset.blueprint;
    btn.setAttribute('aria-pressed', String(on));
    if (on) {
      prevCursor = root.dataset.cursor;
      if (prevCursor) root.dataset.cursor = 'crosshair';
      setTimeout(build, reduce ? 0 : 80);
    } else {
      if (prevCursor) root.dataset.cursor = prevCursor;
      clear();
    }
  }

  btn.addEventListener('click', () => set(root.dataset.blueprint !== 'on'));
  addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'b' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/input|textarea|select/i.test(document.activeElement.tagName)) return;
    set(root.dataset.blueprint !== 'on');
  });

  let t;
  addEventListener('resize', () => {
    if (root.dataset.blueprint !== 'on') return;
    clearTimeout(t); t = setTimeout(() => { clear(); build(); }, 200);
  });
})();
