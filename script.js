// Builds the page from data/projects.js. Videos play in place, one at a time, with sound.
(function () {
  const D = window.PORTFOLIO;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const byId = Object.fromEntries(D.projects.map((p) => [p.id, p]));
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';

  let current = null;
  function stopCurrent() {
    if (!current) return;
    const { card, video } = current;
    video.pause(); video.removeAttribute('src'); video.load(); video.remove();
    card.classList.remove('playing');
    current = null;
  }
  function play(card, p) {
    if (current && current.card === card) return;
    stopCurrent();
    const v = document.createElement('video');
    v.src = 'assets/video/' + p.id + '.mp4';
    v.poster = 'assets/posters/' + p.id + '.jpg';
    v.controls = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('playsinline', '');
    card.appendChild(v); card.classList.add('playing');
    current = { card, video: v };
    v.play().catch(() => {});
    v.addEventListener('ended', () => { if (current && current.video === v) stopCurrent(); });
  }

  function card(p, opts = {}) {
    const c = el('div', 'card' + (p.format === 'wide' ? ' wide' : ''));
    c.setAttribute('role', 'button'); c.tabIndex = 0;
    c.setAttribute('aria-label', 'Play ' + p.title + ' with sound');
    const img = el('img'); img.src = 'assets/posters/' + p.id + '.jpg'; img.alt = ''; img.loading = opts.eager ? 'eager' : 'lazy'; img.decoding = 'async';
    c.append(img, el('span', 'play', PLAY), el('span', 'dur', esc(p.duration)));
    if (p.badge) c.append(el('span', 'badge', esc(p.badge)));
    const go = () => play(c, p);
    c.addEventListener('click', (e) => { if (!c.classList.contains('playing')) go(); e.stopPropagation(); });
    c.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !c.classList.contains('playing')) { e.preventDefault(); go(); } });
    return c;
  }
  function item(p, opts) {
    const it = el('article', 'item' + (p.format === 'wide' ? ' wide' : ''));
    it.append(card(p, opts));
    it.append(el('h3', null, esc(p.title)));
    it.append(el('p', 'client', esc(p.client)));
    if (p.role) it.append(el('p', 'role', esc(p.role)));
    return it;
  }

  // hero video
  const hero = byId[D.hero];
  const hv = $('#hero-video');
  hv.append(card(hero, { eager: true }));
  const cap = el('p', 'item');
  cap.innerHTML = '<h3>' + esc(hero.title) + '</h3><p class="client">' + esc(hero.client) + '</p>';
  hv.append(cap);

  // facts, clients
  $('#facts').innerHTML = D.facts.map((f) => '<li><b>' + esc(f.n) + '</b><span>' + esc(f.label) + '</span></li>').join('');
  $('#clients').innerHTML = D.clients.map((c) => '<li>' + esc(c) + '</li>').join('');

  // grids
  [['best', '#grid-best'], ['recent', '#grid-recent'], ['earlier', '#grid-earlier']].forEach(([k, sel]) => {
    const g = $(sel);
    D[k].forEach((id) => { if (byId[id]) g.append(item(byId[id])); });
  });

  // contact
  const wa = D.socials.find((s) => s.label === 'WhatsApp');
  const ig = D.socials.find((s) => s.label === 'Instagram');
  document.querySelectorAll('.wa-link').forEach((a) => { a.href = wa.url; a.target = '_blank'; a.rel = 'noopener'; });
  $('#mail').href = 'mailto:' + D.email;
  $('#ig').href = ig.url;
  $('#contact-line').innerHTML = esc(D.email) + ' &nbsp;·&nbsp; ' + esc(wa.handle);
  $('#yr').textContent = new Date().getFullYear();

  // stop playback when the playing card scrolls far out of view
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting && current && current.card === e.target) current.video.pause(); }), { threshold: 0 });
    const mo = new MutationObserver(() => { if (current) io.observe(current.card); });
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }
})();
