// Shared by Home, Play and About: helpers, navigation, footer, cursor halo and the frame loop. No libraries.
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const span = (x, a, b) => clamp((x - a) / (b - a));
export const mix = (a, b, t) => a + (b - a) * t;
export const inOut = t => t * t * (3 - 2 * t);
export const out = t => 1 - (1 - t) ** 3;
export const isPhone = () => document.documentElement.clientWidth <= 560;
export const at = el => { let t = 0; for (; el; el = el.offsetParent) t += el.offsetTop; return t; };   // distance from the top of the page
export const env = { navRoom: 0 };            // on phones, the height the full nav takes while it is showing

export function split(el) {
  const words = el.textContent.trim().split(/\s+/), letters = []; el.textContent = '';
  words.forEach((word, i) => {
    if (i) el.append(' ');
    const w = document.createElement('span'); w.className = 'w';
    for (const ch of word) { const l = document.createElement('span'); l.className = 'l'; l.textContent = ch; w.append(l); letters.push(l); }
    el.append(w);
  });
  return letters;
}

export function lineBreaks(el, text) {
  el.textContent = '';
  const marks = text.split(' ').map(w => { const s = document.createElement('span'); s.textContent = w; el.append(s, ' '); return s; });
  const lines = []; let y = null;
  marks.forEach(m => { if (y === null || Math.abs(m.offsetTop - y) > 4) { lines.push([]); y = m.offsetTop; } lines.at(-1).push(m.textContent); });
  return lines.map(l => l.join(' ') + ' ');
}

/* ---------- navigation: full bar on the way up, compact one at the bottom on the way down ---------- */
const topNav = $('#top'), mini = $('#mini'), burger = $('#burger'); let openAt = 0;
function menu(open) {
  mini.classList.toggle('open', open); openAt = scrollY;
  burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
const isOpen = () => mini.classList.contains('open');
burger.addEventListener('click', () => menu(!isOpen()));
addEventListener('pointerdown', e => { if (isOpen() && !mini.contains(e.target)) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { menu(false); burger.focus(); } });
let navY = scrollY;
function drawNav(dt) {
  const at = scrollY, phone = isPhone(), root = document.documentElement.classList;
  if (at < 60) { root.remove('down'); navY = at; }
  else if (at > navY + 8) { root.add('down'); navY = at; }
  else if (at < navY - 8) { root.remove('down'); navY = at; }
  if (isOpen() && ((!phone && !root.contains('down')) || Math.abs(at - openAt) > 120)) menu(false);   // tidy away once you carry on scrolling
  topNav.classList.toggle('clear', at < 60);
  const goal = phone && !root.contains('down') ? topNav.offsetHeight : 0;
  env.navRoom += (goal - env.navRoom) * (calm ? 1 : 1 - Math.exp(-9 * dt)); if (Math.abs(goal - env.navRoom) < .3) env.navRoom = goal;
}

/* ---------- footer ---------- */
const foot = split($('footer h2 span'));
function drawFoot() {
  const r = $('footer').getBoundingClientRect().top / innerHeight;
  if (r > 1) return;
  foot.forEach((l, i) => {
    const e = calm ? 1 : out(span(1 - r, .1 + i * .008, .4 + i * .008));
    l.style.transform = `translateY(${((1 - e) * 1.12).toFixed(3)}em) rotate(${((1 - e) * 7).toFixed(2)}deg)`;
  });
}

/* ---------- email: copy it, so nobody is sent to a mail app ---------- */
const email = $('#email'), copied = $('#copied'); let copyTimer;
email.addEventListener('click', async () => {
  const text = email.dataset.copy;
  try { await navigator.clipboard.writeText(text); }
  catch {                                    // older browsers, and pages without clipboard access
    const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); email.focus({ preventScroll: true });
    if (!ok) { getSelection().selectAllChildren($('span', email)); return; }
  }
  email.classList.add('done'); copied.textContent = 'Copied'; copied.classList.add('on');
  clearTimeout(copyTimer); copyTimer = setTimeout(() => {
    email.classList.remove('done'); copied.classList.remove('on');
    copyTimer = setTimeout(() => { copied.textContent = ''; }, 600);
  }, 2200);
});

/* ---------- cursor highlight: one soft light per coloured ground ---------- */
const glows = $$('.glow').map(el => ({ el, box: el.parentElement }));
const m = { x: innerWidth * .56, y: innerHeight * .5, gx: innerWidth * .56, gy: innerHeight * .5 };
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { m.x = e.clientX; m.y = e.clientY; } }, { passive: true });
// no cursor on a touch screen, so there the light wanders slowly by itself, and a scroll carries it along for a moment
const touch = matchMedia('(hover:none)').matches; let time = 0, pull = 0, lastY = scrollY;
function wander(dt) {
  time += dt; pull += (clamp((scrollY - lastY) * -2.2, -170, 170) - pull) * (1 - Math.exp(-3 * dt)); lastY = scrollY;
  m.x = innerWidth * (.5 + .34 * Math.sin(time * .38 + .5)); m.y = innerHeight * (.46 + .24 * Math.sin(time * .29 + 1.2)) + pull;
}
function drawGlow(dt) {
  if (touch && !calm) wander(dt);
  const k = calm ? 1 : 1 - Math.exp(-7 * dt);
  m.gx += (m.x - m.gx) * k; m.gy += (m.y - m.gy) * k;
  glows.forEach(g => {
    const b = g.box.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return;
    g.el.style.transform = `translate(${(m.gx - b.left).toFixed(1)}px,${(m.gy - b.top).toFixed(1)}px) translate(-50%,-50%)`;
  });
}

/* ---------- Back returns you to where you were; a refresh or a new visit starts at the top ---------- */
// each page's <head> switches off the browser's own scroll memory, which would also apply to a refresh
const spot = 'y:' + location.pathname, how = performance.getEntriesByType('navigation')[0]?.type;
addEventListener('pagehide', () => { try { sessionStorage.setItem(spot, scrollY); } catch {} });
const lastSpot = () => { try { return +sessionStorage.getItem(spot) || 0; } catch { return 0; } };
addEventListener('pageshow', e => { if (e.persisted) scrollTo({ top: lastSpot(), behavior: 'instant' }); });
function comeBack() {
  const y = how === 'back_forward' ? lastSpot() : 0;
  if (!y) return;
  let moved = false; ['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, () => { moved = true; }, { once: true, passive: true }));
  const go = () => { if (!moved) scrollTo({ top: y, behavior: 'instant' }); };
  go(); if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(go), { once: true });
}

/* ---------- run a page: measure it, play its entrance, then draw every frame ---------- */
export async function run({ measure, draw, enter }) {
  await Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 1500))]);
  measure(); comeBack(); enter();
  addEventListener('resize', measure); addEventListener('load', measure);
  let last = 0;
  requestAnimationFrame(function loop(ms) {
    const t = ms / 1000, dt = Math.min(.05, t - last || .016); last = t;
    drawNav(dt); draw(dt); drawFoot(); drawGlow(dt);
    requestAnimationFrame(loop);
  });
}
// Play and About share this entrance
export function enterPage(page) {
  $$('h1 span', page).forEach(h => split(h).forEach((l, i) => l.style.setProperty('--d', 120 + i * 45)));
  const root = document.documentElement.classList;
  if (!calm) root.add('intro');
  page.classList.add('enter'); root.remove('wait');
  setTimeout(() => { root.remove('intro'); page.classList.remove('enter'); }, 3000);
}
