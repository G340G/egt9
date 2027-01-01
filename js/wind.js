// The black branches in front of the first page. They are drawn live, out of focus, and the wind is in them: every limb turns a little
// about the limb it grows from, the thin ones more and later than the thick ones, and the gusts cross the page from left to right.
const TAU = Math.PI * 2, rng = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// one limb: a crooked stroke (relative to where it starts) and the limbs that leave it
function grow(r, len, w, n, max) {
  const pts = [[0, 0]], kids = []; let a = 0, x = 0, y = 0; const k = 5;
  for (let i = 0; i < k; i++) { a += (r() - .5) * .42; x += Math.cos(a) * len / k; y += Math.sin(a) * len / k; pts.push([x, y]); if (n < max && i && r() < .6) kids.push({ x, y, a: a + (r() < .5 ? -1 : 1) * (.45 + r() * .6), l: grow(r, len * (.4 + r() * .28), w * .46, n + 1, max) }); }
  if (n < max) { kids.push({ x, y, a: a - .18 - r() * .34, l: grow(r, len * .7, w * .62, n + 1, max) }); if (r() < .8) kids.push({ x, y, a: a + .2 + r() * .42, l: grow(r, len * .6, w * .55, n + 1, max) }); }
  return { pts, w, kids, n, ph: r() * TAU, f: 1.1 + n * .32 + r() * .5 };
}
// how hard it blows at x (0..1 across the page) at time t: mostly little, now and then a gust
export const gust = (x, t) => { const q = t - x * 1.6; return .28 + .3 * (.5 + .5 * Math.sin(q * .41)) * (.5 + .5 * Math.sin(q * .93 + 1.3)) + .75 * Math.max(0, Math.sin(q * .23 + .6)) ** 5; };
function limb(g, L, x, t, k, stiff) {
  const b = gust(x, t), s = stiff * (.0035 + .0075 * L.n) * k; g.rotate(s * (b * 1.5 + Math.sin(t * L.f * 1.6 + L.ph) * (.35 + b)));
  g.lineWidth = L.w; g.beginPath(); g.moveTo(0, 0); for (let i = 1; i < L.pts.length; i++) g.lineTo(L.pts[i][0], L.pts[i][1]); g.stroke();
  for (const c of L.kids) { g.save(); g.translate(c.x, c.y); g.rotate(c.a); limb(g, c.l, x, t, k, stiff); g.restore(); }
}
// where they stand, in parts of the page: near ones first drawn smaller and softer. a = which way it grows, s = size, d = how deep in front it is
const MID = [{ x: -.015, y: 1.02, a: -1.42, s: .30, w: .020, seed: 21, n: 5 }, { x: 1.015, y: .80, a: -1.86, s: .25, w: .016, seed: 34, n: 5 }, { x: .30, y: -.05, a: .62, s: .12, w: .006, seed: 8, n: 4 }, { x: .74, y: -.04, a: 1.9, s: .10, w: .005, seed: 13, n: 4 }];
const NEAR = [{ x: -.05, y: .30, a: -.50, s: .24, w: .030, seed: 5, n: 3 }, { x: 1.05, y: .12, a: 2.62, s: .18, w: .022, seed: 41, n: 3 }];

export function wind(stage, layers) {
  const mk = (cls) => { const c = document.createElement('canvas'); c.className = 'start-wind ' + cls; c.setAttribute('aria-hidden', 'true'); const f = [...stage.querySelectorAll('.start-fog')].pop(); if (f) f.parentNode.insertBefore(c, f.nextSibling.classList?.contains('start-wind') ? f.nextSibling.nextSibling : f.nextSibling); else stage.prepend(c); return c; }, sets = [[mk('mid'), .6, MID, 26], [mk('near'), .2, NEAR, 60]], calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let blades = [], W = 0, H = 0, raf = 0, last = -1e9, mx = 0, my = 0, px = 0, py = 0;
  const build = () => { W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return; const U = Math.min(H, W * .66); for (const [c, k, list] of sets) { c.width = Math.ceil(W * 1.06 * k); c.height = Math.ceil(H * 1.06 * k); for (const q of list) q.l = grow(rng(q.seed), U * q.s, U * q.w, 0, q.n); } const r = rng(77); blades = [...Array(Math.round(W / 9))].map(() => ({ x: r() * W * 1.06, h: U * (.03 + r() ** 3 * .15), b: (r() - .5) * .5, w: 1.5 + r() * 3.5, ph: r() * TAU, near: r() < .3 })); };
  const draw = (t) => {
    if (!W) return; for (const [c, k, list] of sets) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = k < .3 ? '#050607' : '#090b0c'; for (const q of list) { g.save(); g.translate(q.x * W + W * .03, q.y * H + H * .03); g.rotate(q.a); limb(g, q.l, q.x, t, 1, q.s > .2 ? 1 : 1.7); g.restore(); }
      for (const b of blades) { if (b.near !== k < .3) continue; const u = b.b + .5 * gust(b.x / W, t) + .07 * Math.sin(t * 3.1 + b.ph), y = H * 1.07; g.lineWidth = b.w * (b.near ? 2.4 : 1); g.beginPath(); g.moveTo(b.x, y); g.quadraticCurveTo(b.x + b.h * .1 * u, y - b.h * .7, b.x + b.h * u, y - b.h * (1.05 - .25 * u * u)); g.stroke(); } }
  };
  // the page leans after the pointer, and what is nearer leans further
  const lean = () => { px += (mx - px) * .05; py += (my - py) * .05; const at = (e, d) => { if (e) e.style.transform = `translate3d(${(-px * d).toFixed(2)}px,${(-py * d * .5).toFixed(2)}px,0)`; }; for (const e of layers) at(e, 7); for (const [c, , , d] of sets) at(c, d * Math.min(1, W / 1400)); };
  const step = (now) => { raf = 0; if (!stage.classList.contains('active')) return; if (now - last > 38) { last = now; draw(now / 1000); lean(); } if (!calm) raf = requestAnimationFrame(step); };
  const go = () => { build(); if (calm) draw(3); else if (!raf) raf = requestAnimationFrame(step); };
  addEventListener('resize', go); if (!calm) stage.addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }); new MutationObserver(() => { if (stage.classList.contains('active') && !raf) go(); }).observe(stage, { attributes: true, attributeFilter: ['class'] }); go();
  return { draw, build, get running() { return !!raf; } };
}
