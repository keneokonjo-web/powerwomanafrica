/* Shared behaviour for the four concepts: reveal on scroll, menus,
   the delegation calculator, the nomination form, countdown, FAQ. */
{
  const D = window.PWA;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => 'US$' + n.toLocaleString('en-US');

  /* Reveal: elements with [data-reveal] fade and lift into place. */
  const revealObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  const revealAll = () => document.querySelectorAll('[data-reveal]:not(.in)').forEach(el => reduce ? el.classList.add('in') : revealObs.observe(el));

  /* Menu: any [data-menu-open] / [data-menu-close] toggles html.menu-open */
  document.addEventListener('click', e => {
    if (e.target.closest('[data-menu-open]')) document.documentElement.classList.add('menu-open');
    if (e.target.closest('[data-menu-close]') || e.target.closest('.menu a')) document.documentElement.classList.remove('menu-open');
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.documentElement.classList.remove('menu-open'); });

  /* Header state after the hero */
  const onScroll = () => document.documentElement.classList.toggle('scrolled', scrollY > innerHeight * 0.6);
  addEventListener('scroll', onScroll, { passive: true });

  /* Delegation calculator: [data-calc] with an input[type=range] inside */
  const calc = root => {
    const r = root.querySelector('input'), out = n => root.querySelector('[data-o=' + n + ']');
    const run = () => {
      const n = +r.value, per = n >= D.pricing.min ? D.pricing.group : D.pricing.exec;
      out('n').textContent = n + (n === 1 ? ' delegate' : ' delegates');
      out('per').textContent = money(per) + ' each';
      out('total').textContent = money(n * per);
      out('save').textContent = n >= D.pricing.min ? 'You save ' + money(n * (D.pricing.exec - D.pricing.group)) : 'Group rate from ' + D.pricing.min + ' delegates';
      r.style.setProperty('--fill', ((n - +r.min) / (+r.max - +r.min) * 100) + '%');
    };
    r.addEventListener('input', run); run();
  };

  /* Nomination form: no backend yet, so it says so honestly. */
  const form = f => f.addEventListener('submit', e => {
    e.preventDefault();
    const name = (f.querySelector('[name=name]') || {}).value || '';
    const msg = f.querySelector('[data-o=msg]');
    msg.textContent = 'Thank you' + (name ? ', ' + name.split(' ')[0] : '') + '. This is a design concept, so nothing has been sent. On the live site this will reach the Power Woman Africa team.';
    msg.hidden = false;
  });

  /* Countdown to the Friday Town Hall */
  const countdown = el => {
    const t = new Date(D.start).getTime();
    const tick = () => {
      let s = Math.max(0, (t - Date.now()) / 1000);
      const d = Math.floor(s / 86400); s -= d * 86400;
      const h = Math.floor(s / 3600); s -= h * 3600;
      const m = Math.floor(s / 60);
      el.innerHTML = [[d, 'days'], [h, 'hours'], [m, 'minutes']].map(([v, l]) => `<span><b>${v}</b><i>${l}</i></span>`).join('');
    };
    tick(); setInterval(tick, 30000);
  };

  /* Parallax: [data-speed] moves at a fraction of scroll while in view */
  const parallax = () => {
  const px = [...document.querySelectorAll('[data-speed]')];
  if (!reduce && px.length) {
    const run = () => px.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      el.style.transform = `translate3d(0,${(r.top + r.height / 2 - innerHeight / 2) * -(+el.dataset.speed)}px,0)`;
    });
    addEventListener('scroll', run, { passive: true }); run();
  }
  };

  /* Native scroller with buttons and arrow keys */
  const rail = root => {
    const track = root.querySelector('[data-track]');
    const go = dir => track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
    root.querySelector('[data-prev]')?.addEventListener('click', () => go(-1));
    root.querySelector('[data-next]')?.addEventListener('click', () => go(1));
    track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    const bar = root.querySelector('[data-progress]');
    if (bar) track.addEventListener('scroll', () => bar.style.width = (track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth) * 100) + '%', { passive: true });
  };

  window.PWAUI = {
    esc, money, revealAll,
    init() {
      document.querySelectorAll('[data-calc]').forEach(calc);
      document.querySelectorAll('form[data-nominate]').forEach(form);
      document.querySelectorAll('[data-countdown]').forEach(countdown);
      document.querySelectorAll('[data-rail]').forEach(rail);
      parallax(); revealAll(); onScroll();
    }
  };
}
