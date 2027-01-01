import { $, $$, calm, at, isPhone, run, enterPage } from './core.js?v=2027-01-01a';
import { appear } from './appear.js?v=2027-01-01a';
import { arrow, loops } from './covers.js?v=2027-01-01a';
import { para, light } from './reveal.js?v=2027-01-01a';

/* ---------- case studies: chapter list, video chapters, the insight line and the next-project covers ---------- */
const page = $('#case'), steps = $$('.shot').map(arrow);
loops($$('video', page));

// video chapters: click to jump, and a line that fills as each part plays
const film = $('#tour'), parts = $$('.tour button').map(el => ({ el, from: +el.dataset.t }));
parts.forEach(p => p.el.addEventListener('click', () => { film.currentTime = p.from; film.play().catch(() => {}); }));
// phones show one part at a time, so a sideways swipe on the film or its words moves to the next or the last one
if (film) [film, $('.tour ol')].forEach(el => {
  let s = null;
  el.addEventListener('touchstart', e => { const t = e.touches[0]; s = isPhone() && e.touches.length === 1 && t.clientX > 24 ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
  el.addEventListener('touchend', e => {
    if (!s) return;
    const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y; s = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const n = parts.length, i = parts.findLastIndex(p => film.currentTime >= p.from);
    parts[(i + (dx < 0 ? 1 : -1) + n) % n].el.click();
  }, { passive: true });
});
function drawFilm() {
  if (!film) return;
  const t = film.currentTime, end = film.duration || 30;
  parts.forEach((p, i) => {
    const to = parts[i + 1]?.from ?? end, on = t >= p.from && t < to;
    p.el.classList.toggle('now', on); p.el.classList.toggle('past', t >= to);
    if (on !== p.on) { p.on = on; p.el.toggleAttribute('aria-current', on); }
    p.el.style.setProperty('--p', on ? ((t - p.from) / (to - p.from)).toFixed(3) : 0);
  });
}

const links = $$('.rail a').map(a => ({ a, sec: $(a.hash) }));
// chapter links and Back to top scroll without adding to the address, so a refresh still starts at the top
const glideTo = (top, el) => { scrollTo({ top, behavior: calm ? 'auto' : 'smooth' }); el.tabIndex = -1; el.focus({ preventScroll: true }); };
links.forEach(l => l.a.addEventListener('click', e => { e.preventDefault(); glideTo(at(l.sec) - parseFloat(getComputedStyle(l.sec).scrollMarginTop), l.sec); }));
$$('.totop').forEach(b => b.addEventListener('click', () => glideTo(0, $('#open'))));
const insights = $$('.insight').map(el => para(el, 0));
const decks = $$('.deck');
let y = scrollY, H = innerHeight;
function measure() {
  H = innerHeight;
  // stacked cards share one height, so each covers the last completely
  decks.forEach(d => {
    const caps = $$('figcaption', d); d.style.removeProperty('--cap');
    d.style.setProperty('--cap', Math.ceil(Math.max(...caps.map(c => c.offsetHeight))) + 'px');
  });
  links.forEach(l => { l.y = at(l.sec); });
  insights.forEach(p => { p.start = at(p.el) - H * .86; p.end = at(p.el) + p.el.offsetHeight - H * .5; });
}
let now = null;
function drawRail() {
  let i = 0; links.forEach((l, n) => { if (scrollY + H * .45 >= l.y) i = n; });
  if (i !== now) { now = i; links.forEach((l, n) => n === i ? l.a.setAttribute('aria-current', 'true') : l.a.removeAttribute('aria-current')); }
}

run({ measure, enter: () => enterPage(page), draw(dt) {
  y = calm ? scrollY : y + (scrollY - y) * (1 - Math.exp(-7 * dt));
  insights.forEach(p => light(p, y)); drawRail(); drawFilm(); steps.forEach(s => s(dt));
} });
new ResizeObserver(measure).observe(page);    // images arriving late can move the chapters
appear();
