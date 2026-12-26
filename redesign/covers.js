import { $$, calm } from './core.js?v=2026-12-26b';

/* ---------- project covers: the arrow circle that follows the cursor ---------- */
/* it trails the cursor over an image, and rests where Figma has it for touch and keyboard. Call the returned step every frame */
export function arrow(shot) {
  const dots = $$('.dot,.neg', shot), d = { on: false, x: 0, y: 0 };
  const at = e => { const b = shot.getBoundingClientRect(); return [e.clientX - b.left - b.width * .894, e.clientY - b.top - b.height * .445]; };
  shot.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { d.on = true; shot.classList.add('on'); d.px = e.clientX; d.py = e.clientY; [d.x, d.y] = at(e); } });
  shot.addEventListener('pointermove', e => { if (d.on) { d.px = e.clientX; d.py = e.clientY; } });
  shot.addEventListener('pointerleave', () => { d.on = false; shot.classList.remove('on'); });
  shot.addEventListener('focus', () => { if (!d.on) dots.forEach(el => { el.style.transform = ''; }); });
  return dt => {
    if (!d.on) return;
    const [x, y] = at({ clientX: d.px, clientY: d.py }), k = calm ? 1 : 1 - Math.exp(-24 * dt);
    d.x += (x - d.x) * k; d.y += (y - d.y) * k;
    dots.forEach(el => { el.style.transform = `translate(${d.x.toFixed(1)}px,${d.y.toFixed(1)}px)`; });
  };
}

/* ---------- looping clips: each plays while it is on screen, and stays a still with reduced motion ---------- */
export function loops(videos) {
  if (calm) return;
  const watch = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => { if (isIntersecting) v.play().catch(() => {}); else v.pause(); }), { rootMargin: '200px 0px' });
  videos.forEach(v => watch.observe(v));
}
