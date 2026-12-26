import { $, calm, clamp, span, mix, at, run, enterPage } from './core.js';

/* ---------- about: text wipes from gold to green, in step with the scroll ---------- */
const me = $('#me'), words = $('#words');
const EDGE = 24;                             // letters that sit in the gradient at once, as in the Figma frame
const more = $('#more'), photo = $('#photo img'); let fy = scrollY, photoY = 0, H = 1;
// each paragraph: its words, its length in letters, and how many letters are already lit before it moves
const para = (el, lead) => {
  const bits = []; let count = 0;
  const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType !== 3) return walk(c);
    const f = document.createDocumentFragment();
    c.textContent.split(/(\s+)/).forEach(w => {
      if (!w.trim()) { if (w) { f.append(' '); count++; } return; }
      const s = document.createElement('span'); s.className = 't'; s.textContent = w; f.append(s);
      bits.push({ el: s, from: count, n: w.length, k: '' }); count += w.length;
    });
    c.replaceWith(f);
  });
  walk(el);
  return { el, lead, bits, count };
};
const paras = [para($('p', words), 37), para(more, 0)];
function measureMe() {
  H = innerHeight;
  const [a, b] = paras;
  a.start = 0; a.end = Math.max(at(a.el) + a.el.offsetHeight - H * .36, 260);
  b.start = at(b.el) - H * .84; b.end = at(b.el) + b.el.offsetHeight - H * .52;
  photoY = at(photo);
}
const glide = dt => { fy = calm ? scrollY : fy + (scrollY - fy) * (1 - Math.exp(-7 * dt)); };   // a soft catch-up, so wheel steps don't show
function light(p) {
    const e = calm ? 1e4 : mix(p.lead ? EDGE + p.lead : 0, p.count + EDGE, span(fy, p.start, p.end));   // how far the reveal has travelled, in letters
    p.bits.forEach(b => {
      const from = clamp((e - EDGE - b.from) / b.n, -30, 1), to = clamp((e - b.from) / b.n, 0, 30), k = from.toFixed(3) + to.toFixed(3);
      if (k === b.k) return; b.k = k;
      b.el.style.setProperty('--a', from * 100 + '%'); b.el.style.setProperty('--b', to * 100 + '%');
      b.el.style.setProperty('--on', clamp((e - EDGE / 2 - b.from) / b.n));
    });
}
function drawMe(dt) {
  glide(dt); paras.forEach(light);
  // the photo arrives with round corners that square off as it climbs the screen
  const t = calm ? 1 : span(fy, photoY - H * .95, photoY - H * .14);
  photo.style.setProperty('--r', ((1 - t) * Math.min(photo.offsetWidth * .26, 190)).toFixed(1) + 'px');
}

run({ measure: measureMe, draw: drawMe, enter: () => enterPage(me) });
