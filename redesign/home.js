import { $, $$, calm, clamp, span, mix, inOut, out, split, lineBreaks, env, run } from './core.js';

const rows = $$('#rail li').map(li => ({ li, letters: split($('button span', li)) }));
const cases = $$('.case').map(el => ({ el, cap: $('.cap', el), shot: $('.shot', el), img: $('.crop>video', el), copy: $('.copy', el), dots: $$('.dot,.neg', el), text: $('.copy', el).textContent.trim() }));
const work = $('#work'), rail = $('#rail'), label = $('#rail h2'), veil = $('#veil'), hero = $('#hero');

/* ---------- measure ---------- */
let W, H, pad, top0, phone, size;
function setLines(c) {                       // break the copy into its real lines so each can come in on its own
  const lines = lineBreaks(c.copy, c.text);
  c.copy.textContent = '';
  c.lines = lines.map(l => { const a = document.createElement('span'), b = document.createElement('span'); a.className = 'ln'; b.textContent = l; a.append(b); c.copy.append(a); return a; });
}
function measure() {
  W = document.documentElement.clientWidth; H = rail.clientHeight; phone = W <= 560;
  pad = parseFloat(getComputedStyle(hero).paddingLeft);
  cases.forEach(setLines);
  top0 = work.offsetTop;
  size = rows[0].li.offsetHeight;
  rows.forEach(r => { r.w = r.li.offsetWidth; });
  label.w = label.offsetWidth; label.h = label.offsetHeight;
  cases.forEach(c => { c.y = c.shot.getBoundingClientRect().top + scrollY; c.h = c.shot.offsetHeight; });
  // phone: the titles end as one line along the top instead of a column on the right
  const s = 24 / parseFloat(getComputedStyle($('#rail ul')).fontSize); let x = pad;
  rows.forEach(r => { r.px = x + r.w * s / 2; x += r.w * s + 22; }); rows.s = s;
}

/* ---------- project section ---------- */
let current = -1;
function drawWork(y) {
  const s = (y - top0) / H, pitch = size * .99, end = phone ? rows.s : W <= 820 ? .74 : .78;
  const place = (el, w, r, t) => {           // r is the row; -1 is the small label
    const sc = r < 0 ? 1 : mix(1, end, t), row = r < 0 ? -.92 : r;
    const y0 = H * .5 + (row - 1) * pitch, y1 = phone ? (r < 0 ? 28 : 62) + env.navRoom : H * .47 + (row - 1) * pitch * end;
    const x1 = phone ? (r < 0 ? pad + w / 2 : rows[r].px) : W - pad - w * sc / 2;
    el.style.transform = `translate(${mix(W / 2, x1, t).toFixed(2)}px,${mix(y0, y1, t).toFixed(2)}px) translate(-50%,-50%) scale(${sc.toFixed(4)})`;
  };
  const move = r => calm ? +(s > .25) : inOut(span(s, .05 + r * .075, .62 + r * .075));
  place(label, label.w, -1, move(0)); veil.style.opacity = move(0); veil.style.transform = `translateY(${env.navRoom}px)`;
  label.style.opacity = calm ? 1 : span(s, -.62, -.5);

  // how lit each project is: rises as its image reaches the middle of the screen
  const lit = cases.map(c => span(-(c.y - y) / H, -.62, -.38));
  rows.forEach((row, r) => {
    const n = row.letters.length, t = move(r);
    place(row.li, row.w, r, t);
    row.letters.forEach((el, i) => {
      const f = i / n, a = -.66 + r * .13 + f * .13;
      const enter = calm ? 1 : span(s, a, a + .2);                                   // 1. rise in, letter by letter
      const dim = calm ? +(s > .25) : span(s, .04 + r * .06 + f * .16, .1 + r * .06 + f * .16);  // 2. fade back, left to right
      const on = span(lit[r], f * .75, f * .75 + .25) - (r < 2 ? span(lit[r + 1], f * .75, f * .75 + .25) : 0);  // 3. light up
      el.style.opacity = (enter * mix(mix(1, .32, dim), 1, on)).toFixed(3);
      const d = 1 - out(enter);
      el.style.transform = d ? `translateY(${(d * size * .62).toFixed(1)}px) rotate(${(d * 7).toFixed(2)}deg)` : '';
    });
  });

  cases.forEach(c => {
    const q = (c.y - y) / H;                 // image top, in screen heights from the top
    if (q > 1.1 || q < -1.1) return;
    if (calm) return;
    c.img.style.transform = `scale(${mix(1.16, 1, out(span(q, 1, .32))).toFixed(4)})`;
    const p = span(q, .66, .30);
    c.cap.style.opacity = span(p, 0, .3);
    c.lines.forEach((l, i) => {
      const k = i / c.lines.length * .45;
      l.style.setProperty('--t', out(span(p, k + .2, k + .55)).toFixed(3));
    });
  });
  const now = lit.filter(v => v > .5).length - 1;
  if (now !== current) { current = now; rows.forEach((r, i) => $('button', r.li).toggleAttribute('aria-current', i === now)); }
}
/* the arrow circle trails the cursor over an image, and rests where Figma has it for touch and keyboard */
cases.forEach(c => {
  const d = c.d = { on: false, x: 0, y: 0 };
  const at = e => { const b = c.shot.getBoundingClientRect(); return [e.clientX - b.left - b.width * .894, e.clientY - b.top - b.height * .445]; };
  c.shot.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { d.on = true; c.shot.classList.add('on'); d.px = e.clientX; d.py = e.clientY; [d.x, d.y] = at(e); } });
  c.shot.addEventListener('pointermove', e => { if (d.on) { d.px = e.clientX; d.py = e.clientY; } });
  c.shot.addEventListener('pointerleave', () => { d.on = false; c.shot.classList.remove('on'); });
  d.step = dt => {
    if (!d.on) return;
    const [x, y] = at({ clientX: d.px, clientY: d.py }), k = calm ? 1 : 1 - Math.exp(-24 * dt);
    d.x += (x - d.x) * k; d.y += (y - d.y) * k;
    c.dots.forEach(el => { el.style.transform = `translate(${d.x.toFixed(1)}px,${d.y.toFixed(1)}px)`; });
  };
  c.shot.addEventListener('focus', () => { if (!d.on) c.dots.forEach(el => { el.style.transform = ''; }); });
});
rail.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const c = cases[b.dataset.i];
  scrollTo({ top: c.y - (H - c.h) * .42, behavior: calm ? 'auto' : 'smooth' });
});

/* ---------- looping covers: each plays while it is on screen, and stays a still with reduced motion ---------- */
if (!calm) {
  const watch = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => { if (isIntersecting) v.play().catch(() => {}); else v.pause(); }), { rootMargin: '200px 0px' });
  cases.forEach(c => watch.observe(c.img));
}

/* ---------- New York clock ---------- */
const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', second: '2-digit' });
const tick = () => { $('#time').textContent = clock.format(new Date()); };
tick(); setInterval(tick, 1000);

/* ---------- load-in ---------- */
function enter() {
  const root = document.documentElement.classList, about = $('#blurb'), copy = about.textContent;
  if (calm) return root.remove('wait');
  let n = 0;
  $$('h1 .r').forEach((r, i) => {
    const bits = i === 2 ? [$('em', r), $('span', r)] : [r];
    n = 0; bits.forEach(b => split(b).forEach(l => l.style.setProperty('--d', 220 + i * 210 + n++ * 32)));
  });
  const lines = lineBreaks(about, copy); about.textContent = '';
  lines.forEach((t, i) => { const s = document.createElement('span'); s.className = 'al rise'; s.style.setProperty('--d', 850 + i * 80); s.textContent = t; about.append(s); });
  $$('#meta>div').forEach((d, i) => { d.classList.add('draw'); d.style.setProperty('--d', 1050 + i * 110); [...d.children].forEach(c => { c.classList.add('rise'); c.style.setProperty('--d', 1080 + i * 110); }); });
  root.add('intro'); root.remove('wait');
  setTimeout(() => { root.remove('intro'); about.textContent = copy; }, 3000);   // back to plain text so it reflows on resize
}

let y = scrollY;
run({ measure, enter, draw(dt) {
  y = calm || Math.abs(scrollY - y) < .1 ? scrollY : y + (scrollY - y) * (1 - Math.exp(-12 * dt));
  if (y > top0 - H * 1.1) drawWork(y);
  cases.forEach(c => c.d.step(dt));
} });
