import { $, calm, span, at, isPhone, run, enterPage } from './core.js?v=2027-01-01a';
import { appear } from './appear.js?v=2027-01-01a';
import { para, light } from './reveal.js?v=2027-01-01a';

/* ---------- about: text wipes from gold to green, in step with the scroll ---------- */
const me = $('#me'), words = $('#words');
const more = $('#more'), photo = $('#photo img'); let fy = scrollY, photoY = 0, H = 1;
const paras = [para($('p', words), 37), para(more, 0)];
function measureMe() {
  H = innerHeight;
  const [a, b] = paras;
  // phones: the paragraph ends the first screen, so it fills with the first flick and is done by the time it is two thirds of the way down
  a.start = 0; a.end = isPhone() ? Math.max(at(a.el) + a.el.offsetHeight - H * .66, 160) : Math.max(at(a.el) + a.el.offsetHeight - H * .36, 260);
  b.start = at(b.el) - H * .84; b.end = at(b.el) + b.el.offsetHeight - H * .52;
  photoY = at(photo);
}
const glide = dt => { fy = calm ? scrollY : fy + (scrollY - fy) * (1 - Math.exp(-7 * dt)); };   // a soft catch-up, so wheel steps don't show
function drawMe(dt) {
  glide(dt); paras.forEach(p => light(p, fy));
  // the photo arrives with round corners that square off as it climbs the screen
  const t = calm ? 1 : span(fy, photoY - H * .95, photoY - H * .14);
  photo.style.setProperty('--r', ((1 - t) * Math.min(photo.offsetWidth * .26, 190)).toFixed(1) + 'px');
}

run({ measure: measureMe, draw: drawMe, enter: () => enterPage(me) });
appear();
