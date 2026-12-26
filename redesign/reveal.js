import { calm, clamp, span, mix } from './core.js?v=2026-12-26c';

/* ---------- text that wipes from pale to dark, in step with the scroll ---------- */
const EDGE = 24;                             // letters that sit in the gradient at once, as in the Figma frame
// each paragraph: its words, its length in letters, and how many letters are already lit before it moves
export const para = (el, lead) => {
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
// light a paragraph for scroll position y, between its start and end
export function light(p, y) {
  const e = calm ? 1e4 : mix(p.lead ? EDGE + p.lead : 0, p.count + EDGE, span(y, p.start, p.end));   // how far the reveal has travelled, in letters
  p.bits.forEach(b => {
    const from = clamp((e - EDGE - b.from) / b.n, -30, 1), to = clamp((e - b.from) / b.n, 0, 30), k = from.toFixed(3) + to.toFixed(3);
    if (k === b.k) return; b.k = k;
    b.el.style.setProperty('--a', from * 100 + '%'); b.el.style.setProperty('--b', to * 100 + '%');
    b.el.style.setProperty('--on', clamp((e - EDGE / 2 - b.from) / b.n));
  });
}
