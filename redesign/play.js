import { $, $$, calm, clamp, span, out, isPhone, at, run, enterPage } from './core.js?v=2026-12-26g';
import { appear } from './appear.js?v=2026-12-26g';

/* ---------- a wall you walk along: scrolling down moves it sideways ---------- */
{ // the intro loads in one word after another
  const l = $('#lede'), w = l.textContent.trim().split(/\s+/); l.textContent = '';
  w.forEach((t, i) => { const s = document.createElement('span'); s.className = 'wd'; s.style.setProperty('--d', 450 + i * 52); s.textContent = t; l.append(s, ' '); });
}
const fun = $('#fun'), stage = $('#stage'), track = $('#track');
const pieces = $$('.piece').map(el => ({ el, img: $('img', el), cap: $('figcaption', el) }));
if (calm) { fun.classList.add('still'); stage.tabIndex = 0; }   // reduced motion: a plain sideways scroller instead
let walk = 1, vw = 1, H = 1, phone = false, fy = scrollY;
const plain = () => calm || phone;             // phones and reduced motion scroll normally
function measurePlay() {
  H = innerHeight; vw = document.documentElement.clientWidth; phone = isPhone();
  walk = Math.max(1, track.offsetWidth - vw);
  fun.style.height = plain() ? '' : walk + stage.offsetHeight * 1.12 + 'px';     // one pixel down is one pixel along, plus a short rest at the end
  if (phone) track.style.transform = '';
  pieces.forEach(p => { p.x = p.el.offsetLeft; p.w = p.el.offsetWidth; p.y = at(p.el); p.h = p.img.offsetHeight; });
}
const glide = dt => { fy = calm ? scrollY : fy + (scrollY - fy) * (1 - Math.exp(-7 * dt)); };   // a soft catch-up, so wheel steps don't show
function drawPlay(dt) {
  glide(dt);
  if (calm) return;
  if (phone) {                                // each piece rises in as it is scrolled to, then its label
    pieces.forEach(p => {
      const seen = out(span((p.y - scrollY) / H, 1, .72));
      p.img.style.opacity = seen; p.img.style.transform = seen < 1 ? `translateY(${((1 - seen) * 34).toFixed(1)}px)` : '';
      p.cap.style.opacity = span((p.y + p.h - scrollY) / H, 1, .88);
    });
    return;
  }
  const x = clamp(fy, 0, walk);
  track.style.transform = `translateX(${-x.toFixed(2)}px)`;
  pieces.forEach(p => {                       // each piece settles onto the wall as it comes into view, then its label appears
    const at = (p.x - x) / vw;
    if (at > 1.2 || p.x + p.w < x - 50) return;
    const seen = p.x < vw ? 1 : out(span(at, 1, .74));
    p.img.style.opacity = seen; p.img.style.transform = seen < 1 ? `translateY(${((1 - seen) * 34).toFixed(1)}px)` : '';
    p.cap.style.opacity = p.x < vw ? 1 : span((p.x + p.w * .5 - x) / vw, .97, .8);
  });
}
// sideways swipes, sideways wheels and the arrow keys walk the wall too
stage.addEventListener('wheel', e => { if (!plain() && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); scrollBy({ top: e.deltaX, behavior: 'instant' }); } }, { passive: false });
let swipe = null;
stage.addEventListener('touchstart', e => { const t = e.touches[0]; swipe = { x: t.clientX, y: t.clientY, from: scrollY, side: null, v: 0 }; }, { passive: true });
stage.addEventListener('touchmove', e => {
  if (plain() || !swipe) return;
  const t = e.touches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y;
  if (swipe.side === null && Math.hypot(dx, dy) > 6) swipe.side = Math.abs(dx) > Math.abs(dy);
  if (!swipe.side) return;
  if (e.cancelable) e.preventDefault();
  swipe.v = t.clientX - (swipe.last ?? t.clientX); swipe.last = t.clientX;
  scrollTo({ top: swipe.from - dx, behavior: 'instant' });
}, { passive: false });
stage.addEventListener('touchend', () => { if (swipe?.side && Math.abs(swipe.v) > 3) scrollBy({ top: -swipe.v * 14, behavior: 'smooth' }); swipe = null; });
addEventListener('keydown', e => {
  if (plain() || !/^Arrow(Left|Right)$/.test(e.key)) return;
  e.preventDefault(); scrollBy({ top: (e.key === 'ArrowRight' ? .5 : -.5) * vw, behavior: 'smooth' });
});

run({ measure: measurePlay, draw: drawPlay, enter: () => enterPage(fun) });
appear();
