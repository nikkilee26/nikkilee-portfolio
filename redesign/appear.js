import { $$, calm, isPhone } from './core.js?v=2027-01-01a';

/* ---------- everything arrives as you scroll to it: once, and in reading order ---------- */
// 'up' lifts and fades a block of text, 'pic' does the same with a slight zoom, 'head' raises a heading word by word from behind a hidden edge
const KINDS = {
  head: '.chapters h2, .bar h2, .next > h2, .chapters .sub-h',
  pic: '#photo, .pic, .tour video, .flows video, .trio img, .board img, .plain img, .chapters figure > img, .chapters figure > video, .next .shot',
  up: '.mine, .rail li, .glance > *, .bar > .pill, .next > .totop, .tour li, .flows figure > div, .chapters section > .label, .chapters section > p:not(.insight), .chapters .rows > *, .quotes blockquote, figcaption:not(.piece figcaption), .next .cap, .next .pair h3, footer > div',
};
export function appear() {
  if (calm || !('IntersectionObserver' in window)) return;
  if (isPhone()) { KINDS.pic = KINDS.pic.replace('#photo, ', '') + ', .piece img'; KINDS.up = KINDS.up.replace('.tour li', '.tour ol') + ', .piece figcaption'; }   // on phones Play is a plain column, on wider screens play.js brings the art in. The portrait on About is simply already there, so a fast flick never catches it arriving
  const items = [];
  for (const kind in KINDS) $$(KINDS[kind]).forEach(el => {
    if (kind === 'head') el.childNodes.forEach(n => {      // each word gets its own window
      if (n.nodeType !== 3) return;
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t.trim()) { f.append(t ? ' ' : ''); return; }
        const w = document.createElement('span'), l = document.createElement('span'); w.className = 'w'; l.className = 'l'; l.textContent = t; w.append(l); f.append(w);
      });
      n.replaceWith(f);
    });
    if (kind === 'head') $$('.l', el).forEach((l, i) => l.style.setProperty('--n', i));
    el.classList.add('in-' + kind); items.push(el);
  });
  // start fetching a picture well before it is needed, so it never pops in after its turn
  const soon = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.loading = 'eager'; soon.unobserve(e.target); } }), { rootMargin: '1400px 0px' });
  $$('img[loading=lazy]').forEach(i => soon.observe(i));
  const ready = el => {
    const pics = el.matches('img') ? [el] : $$('img', el).filter(i => !i.complete);
    return Promise.race([Promise.all(pics.map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 1500))]);
  };
  const show = (el, n) => { el.style.setProperty('--wait', Math.min(n, 5) * 90 + 'ms'); ready(el).then(() => requestAnimationFrame(() => el.classList.add('here'))); };
  const see = new IntersectionObserver(es => {
    let n = 0;
    es.filter(e => e.isIntersecting || e.boundingClientRect.bottom < 0).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach(e => { see.unobserve(e.target); show(e.target, e.isIntersecting ? n++ : 0); });
  }, { rootMargin: '0px 0px -9% 0px', threshold: .02 });
  items.forEach(el => see.observe(el));
}
