// =============================================================================
// EPISTASSI — THE WRECK (egt9)
// What a small car does when it leaves the road or meets something on it, worked out in one go, before any of it is shown. No
// picture and no library in here: numbers in, numbers out, the same every time, so that it can be tested without a browser.
//
//   the car     980 kg, six degrees of freedom: four sprung wheels that hold the road until they do not, and a shell that touches
//               the ground at its corners and is crushed by what it hits, and stays crushed
//   the world   ground(x, z) -> height, water(x, z) -> level or null; posts: upright round things {x, z, r, k, max} (a trunk, a wall is a
//               row of them, a lorry is a row of them that moves), and rods: what sticks out behind a trailer at the height of a face
//   the people  Tobia wears his belt. The one behind him does not: a loose body in a box, that goes on at the speed they were doing
//   verdict()   who is dead, and of what. Nothing is decided anywhere else
//
// Crush stiffness and the speeds people die at are of the order found in crash tests: about a metre of bonnet at 60 km/h into a wall;
// a belted driver lives through a change of 45–50 km/h from the front, half that on his own door; without a belt 25 is enough.
// =============================================================================
const M = 980, IX = 1250, IY = 1450, IZ = 430, GR = 9.81, H = 1 / 300, HW = .84, HL = 1.85, CY = .52;   // the centre of mass is .52 m up
export const LIMITS = { belt: 15.2, door: 7.2, far: 11.5, loose: 6.2, doorIn: .3, footIn: 1.12 };
// where they sit, from the centre of mass: he at the wheel, the other between the two seats with both hands round him
export const TOBIA = { x: -.4, y: .55, z: .55 }, OTHER = { x: -.16, y: .6, z: 1.02 };
const WH = [[-.76, -1.2], [.76, -1.2], [-.76, 1.22], [.76, 1.22]];
const SH = [[-.8, -.2, -1.82], [.8, -.2, -1.82], [-.8, -.2, 1.84], [.8, -.2, 1.84], [-.8, .42, -1.6], [.8, .42, -1.6], [-.78, .5, 1.8], [.78, .5, 1.8], [-.68, 1.1, -.45], [.68, 1.1, -.45], [-.68, 1.1, 1.35], [.68, 1.1, 1.35], [0, -.28, -.6], [0, -.28, .8], [-.84, .1, 0], [.84, .1, 0]];
// ---- just enough algebra -----------------------------------------------------------------------------------
const rot = (q, v, o = [0, 0, 0]) => { const [x, y, z, w] = q, a = v[0], b = v[1], c = v[2], tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); o[0] = a + w * tx + y * tz - z * ty; o[1] = b + w * ty + z * tx - x * tz; o[2] = c + w * tz + x * ty - y * tx; return o; };
const inv = (q) => [-q[0], -q[1], -q[2], q[3]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (v) => Math.hypot(v[0], v[1], v[2]), cl = (v, a, b) => v < a ? a : v > b ? b : v;
// what is coming the other way brakes when it has hit something, not before: the seconds of travel it has done at time t, if it hit at tb
export const BRAKE = .36; export const travel = (t, tb = null) => { if (tb === null || t < tb) return t; const q = Math.min(t - tb, 1 / BRAKE); return tb + q - .5 * BRAKE * q * q; };
export function simulate(S0, W, { dur = 9, steer = 0, brake = .25, keep = 6 } = {}) {
  // S0: { x, y, z, h, v, lat, yawRate }: h is the heading (his: forward is (sin h, cos h)), v the speed along it
  const a = (S0.h + Math.PI) / 2, q = [0, Math.sin(a), 0, Math.cos(a)], p = [S0.x, (S0.y || 0) + CY, S0.z], v = [Math.sin(S0.h) * S0.v, 0, Math.cos(S0.h) * S0.v], w = [0, S0.yawRate || 0, 0];
  const posts = W.posts.map(o => ({ ...o, pen: 0, top: 0, ax: null, gone: false })), rods = (W.rods || []).map(o => ({ ...o })), path = [], hits = [], dents = [], rodIn = [];
  const under = [0, 0]; let t = 0, still = 0, roll = 0, rollMax = 0, wet = 0, sunk = 0, first = null; const win = []; const dv = { front: 0, left: 0, right: 0, rear: 0 }, into = { left: 0, right: 0, foot: 0 };
  // the loose one: position and speed from the car's centre, in the car's own frame
  const L = { p: [OTHER.x, OTHER.y, OTHER.z], out: false, wp: null, wv: null, hit: 0, how: null, at: null, rest: false };
  const F = [0, 0, 0], T = [0, 0, 0], push = (f, r) => { F[0] += f[0]; F[1] += f[1]; F[2] += f[2]; const c = cross(r, f); T[0] += c[0]; T[1] += c[1]; T[2] += c[2]; };
  const at = (r) => [v[0] + w[1] * r[2] - w[2] * r[1], v[1] + w[2] * r[0] - w[0] * r[2], v[2] + w[0] * r[1] - w[1] * r[0]];
  const lastV = [v[0], v[1], v[2]]; let tb = null, jam = false;   // wheels that the bonnet has come down on do not turn
  for (let n = 0; n * H < dur; n++) {
    t = n * H; const tr = travel(t, tb), ts1 = tb === null ? 1 : Math.max(0, 1 - BRAKE * (t - tb)); F[0] = F[1] = F[2] = T[0] = T[1] = T[2] = 0; F[1] = -M * GR; const qi = inv(q), up = rot(q, [0, 1, 0]), fw = rot(q, [0, 0, -1]), rt = rot(q, [1, 0, 0]); let touch = 0;
    // the wheels: sprung, and holding sideways up to what the load on them allows
    WH.forEach(([x, z], i) => {
      const r = rot(q, [x, -CY, z]), px = p[0] + r[0], py = p[1] + r[1], pz = p[2] + r[2], g = W.ground(px, pz), d = Math.min(.45, g - py); if (d <= 0 || up[1] < .15) return; touch++; const u = at(r), N = Math.max(0, Math.min(14000, 46000 * d - 3600 * u[1]));
      const steerA = i < 2 ? steer : 0, c = Math.cos(steerA), s = Math.sin(steerA), f = [fw[0] * c - rt[0] * s, 0, fw[2] * c - rt[2] * s], sd = [-f[2], 0, f[0]], soft = g < -.1, mu = soft ? .95 : .85, along = u[0] * f[0] + u[2] * f[2], side = u[0] * sd[0] + u[2] * sd[2];
      let a1 = -cl(along * 900, -1, 1) * mu * N * (jam && i < 2 ? .9 : jam ? .6 : soft ? .45 : brake), a2 = cl(-side * 2600, -mu * N, mu * N); push([f[0] * a1 + sd[0] * a2, N, f[2] * a1 + sd[2] * a2], r);
    });
    // the shell on the ground, and in the water
    wet = 0; for (const s of SH) { const r = rot(q, s), px = p[0] + r[0], py = p[1] + r[1], pz = p[2] + r[2], g = W.ground(px, pz), d = g - py, lv = W.water ? W.water(px, pz) : null, u = at(r);
      if (lv !== null && py < lv) { wet++; push([-u[0] * 190, Math.min(260, (lv - py) * 420) - u[1] * 210, -u[2] * 190], r); }
      if (d > 0) { touch++; const gx = (W.ground(px + .06, pz) - W.ground(px - .06, pz)) / .12, gz = (W.ground(px, pz + .06) - W.ground(px, pz - .06)) / .12, gl = Math.hypot(gx, 1, gz), nx = -gx / gl, ny = 1 / gl, nz = -gz / gl, vn = u[0] * nx + u[1] * ny + u[2] * nz;   // a bank is a wall to whatever meets it nose first
        const N = Math.max(0, Math.min(90000, 78000 * Math.min(d * ny, .6) - 5200 * vn)), tx = u[0] - nx * vn, ty = u[1] - ny * vn, tz = u[2] - nz * vn, sp = Math.hypot(tx, ty, tz) || 1e-6, fr = Math.min((g < -.1 ? .85 : .5) * N, sp * 2600); push([nx * N - tx / sp * fr, ny * N - ty / sp * fr, nz * N - tz / sp * fr], r); if (N > 24000 && s[1] > .3 && (!dents.length || t - dents[dents.length - 1].t > .12)) dents.push({ t, p: [...s], d: [0, -1, 0].map((_, i) => -rot(qi, [0, 1, 0])[i] * -1), k: Math.min(.28, N / 260000) }); } }
    // what stands in the way
    for (const o of posts) {
      if (o.gone) continue; const ox = o.x + (o.vx || 0) * tr, oz = o.z + (o.vz || 0) * tr, dx = ox - p[0], dz = oz - p[2]; if (dx * dx + dz * dz > 9) { o.ax = null; continue; }
      const c = rot(qi, [dx, (o.y ?? CY) - p[1] + .0, dz]); if (c[1] > 1.3 || c[1] < -1.1) { o.ax = null; continue; } const R = o.r;
      const pens = [[0, c[2] + HL + R, 0, 0, 1], [1, HL + R - c[2], 0, 0, -1], [2, c[0] + HW + R, 1, 0, 0], [3, HW + R - c[0], -1, 0, 0]];
      if (pens.some(q => q[1] <= 0)) { if (o.ax !== null && o.pen > 0) o.pen = 0; o.ax = null; continue; }
      if (o.ax === null) { o.ax = pens.reduce((m, q) => q[1] < m[1] ? q : m)[0]; o.top = Math.max(0, o.last?.[o.ax] || 0) * .96; }
      const P = pens[o.ax]; let pen = P[1]; if (pen > 2.6) { o.ax = null; continue; } o.pen = pen; touch++;
      const end = o.ax < 2, K = (end ? 1 : .72) * (o.k || 250000), load = pen > o.top; let f = load ? K * pen : Math.max(0, K * pen - K * 16 * (o.top - pen)); if (load) { o.top = pen; (o.last ||= {})[o.ax] = pen; }
      const lim = o.max || 9e9; if (f > lim) { f = lim; if (pen > .5) o.gone = true; }
      const cp = [end ? cl(c[0], -HW, HW) : (o.ax === 2 ? -HW : HW), cl(c[1], -.3, .35), end ? (o.ax === 0 ? -HL : HL) : cl(c[2], -HL, HL)], r = rot(q, cp), nrm = rot(q, [P[2], P[3], P[4]]), u = at(r), ru = [u[0] - (o.vx || 0) * ts1, u[1], u[2] - (o.vz || 0) * ts1], vn = ru[0] * nrm[0] + ru[1] * nrm[1] + ru[2] * nrm[2], tg = [ru[0] - nrm[0] * vn, ru[1] - nrm[1] * vn, ru[2] - nrm[2] * vn], ts = len(tg) || 1e-6, fr = Math.min(.35 * f, ts * 3000);
      f = Math.max(0, f - vn * 1500); push([nrm[0] * f - tg[0] / ts * fr, nrm[1] * f * .3 - tg[1] / ts * fr, nrm[2] * f - tg[2] / ts * fr], r);
      if (!o.hit) { o.hit = true; const H0 = { t, what: o.what || 'post', side: ['front', 'rear', 'left', 'right'][o.ax], p: cp, v: len(v), rel: Math.hypot(ru[0], ru[2]) }; hits.push(H0); first ||= H0; if (o.vx || o.vz) tb ??= t; }
      const deep = pen; let D = dents.find(q => q.o === o && q.ax === o.ax); if (!D) dents.push(D = { o, ax: o.ax, t, p: cp, d: [P[2], P[3], P[4]], k: 0, r: R }); if (load) { if (end && deep > .36) jam = true; D.k = deep; D.t1 = t; if (!end) D.p = cp; }
      if (o.ax === 2 && cp[2] > -.45 && cp[2] < 1.25) into.left = Math.max(into.left, deep); if (o.ax === 3 && cp[2] > -.45 && cp[2] < 1.5) into.right = Math.max(into.right, deep); if (o.ax === 0 && cp[0] < .12) into.foot = Math.max(into.foot, deep);
    }
    // the rods: they go in through the windscreen at the height of a face and there is nothing there to stop them
    for (const o of rods) { const c = rot(qi, [o.x - p[0], o.y - p[1], o.z - p[2]]); if (Math.abs(c[0]) < .7 && c[1] > .15 && c[1] < 1.15 && c[2] > -.7 && c[2] < 1.7) { if (!o.in) { o.in = { t, x: c[0], deep: 0 }; rodIn.push(o.in); if (!first) { first = { t, what: 'rod', side: 'front', p: [c[0], c[1], -.75], v: len(v), rel: len(v) }; hits.push(first); } } o.in.deep = Math.max(o.in.deep, c[2]); o.in.x = c[0]; } }
    // on, by a three-hundredth of a second
    for (let i = 0; i < 3; i++) v[i] += F[i] / M * H; const tl = rot(qi, T), wl = rot(qi, w), al = [(tl[0] - (IZ - IY) * wl[1] * wl[2]) / IX, (tl[1] - (IX - IZ) * wl[2] * wl[0]) / IY, (tl[2] - (IY - IX) * wl[0] * wl[1]) / IZ]; for (let i = 0; i < 3; i++) wl[i] = cl(wl[i] + al[i] * H, -14, 14) * (1 - .25 * H); rot(q, wl, w);
    for (let i = 0; i < 3; i++) p[i] += v[i] * H; const [x, y, z, k] = q; q[0] += .5 * H * (w[0] * k + w[1] * z - w[2] * y); q[1] += .5 * H * (w[1] * k + w[2] * x - w[0] * z); q[2] += .5 * H * (w[2] * k + w[0] * y - w[1] * x); q[3] += .5 * H * (-w[0] * x - w[1] * y - w[2] * z); const nq = Math.hypot(...q); for (let i = 0; i < 4; i++) q[i] /= nq;
    { const low = rot(q, [1, 0, 0])[1], lx = L.free && Math.abs(low) > .4 ? (low < 0 ? .5 : -.5) : OTHER.x; [[TOBIA.x, .72, TOBIA.z, 0], [lx, Math.abs(low) > .4 ? .3 : .6, 1.0, 1]].forEach(([x, y, z, i]) => { const r = rot(q, [x, y, z]), lv = W.water ? W.water(p[0] + r[0], p[2] + r[2]) : null; if (lv !== null && p[1] + r[1] < lv) under[i] += H; }); }
    roll += wl[2] * H; rollMax = Math.max(rollMax, Math.abs(roll)); const lv0 = W.water ? W.water(p[0], p[2]) : null; if (lv0 !== null && p[1] + up[1] * .55 < lv0) sunk += H;
    // the change of speed inside an eighth of a second, seen from the car
    win.push([v[0], v[1], v[2]]); if (win.length > 37) { const o = win.shift(), d = rot(inv(q), [v[0] - o[0], 0, v[2] - o[2]]); dv.front = Math.max(dv.front, d[2]); dv.rear = Math.max(dv.rear, -d[2]); dv.right = Math.max(dv.right, -d[0]); dv.left = Math.max(dv.left, d[0]); }
    // the loose one goes on as they were going; he is held by nothing but his own hands, which let go at once
    if (!L.out) { const acc = rot(inv(q), [(v[0] - lastV[0]) / H, (v[1] - lastV[1]) / H + GR, (v[2] - lastV[2]) / H]); L.v ||= [0, 0, 0]; for (let i = 0; i < 3; i++) { if (Math.abs(acc[i] - (i === 1 ? GR : 0)) > 26) L.free = t + .8; const hold = t > (L.free || 0); L.v[i] += (-acc[i] * (i === 1 && acc[1] > 0 && acc[1] < 20 ? 0 : 1)) * H; if (hold) { L.v[i] += (([OTHER.x, OTHER.y, OTHER.z][i] - L.p[i]) * 22 - L.v[i] * 9) * H; } L.p[i] += L.v[i] * H; }
      const box = [[-.66, .66], [-.15, .96], [-.62, 1.45]]; for (let i = 0; i < 3; i++) for (const s of [0, 1]) { const lim = box[i][s], past = s ? L.p[i] > lim : L.p[i] < lim; if (!past) continue; const sp = Math.abs(L.v[i]); if (sp > L.hit) { L.hit = sp; L.how = i === 2 ? (s ? 'seat' : 'screen') : i === 0 ? (s ? 'right' : 'left') : 'roof'; L.at = t; }
        if ((i === 2 && !s || i === 0) && sp > LIMITS.loose) { L.out = true; L.t = t; const loc = [L.p[0], L.p[1], i === 2 ? -.8 : L.p[2]], r = rot(q, loc), rv = rot(q, [L.v[0], Math.max(.6, L.v[1]) + .9, L.v[2]]); L.wp = [p[0] + r[0], p[1] + r[1], p[2] + r[2]]; L.wv = [v[0] + rv[0] * .8, v[1] + rv[1], v[2] + rv[2] * .8]; break; }
        L.p[i] = lim; L.v[i] *= -.18; } }
    else if (!L.rest) { L.wv[1] -= GR * H; for (let i = 0; i < 3; i++) L.wp[i] += L.wv[i] * H; for (const o of posts) { if (o.gone) continue; const ox = o.x + (o.vx || 0) * tr, oz = o.z + (o.vz || 0) * tr, dx = L.wp[0] - ox, dz = L.wp[2] - oz, d = Math.hypot(dx, dz), R = o.r + .16; if (d < R && L.wp[1] < (o.top0 ?? 4)) { const nx = dx / (d || 1), nz = dz / (d || 1), vn = L.wv[0] * nx + L.wv[2] * nz; L.wp[0] = ox + nx * R; L.wp[2] = oz + nz * R; if (vn < 0) { L.wv[0] -= nx * vn * 1.12; L.wv[2] -= nz * vn * 1.12; L.post = true; } } }
      const lw = W.water ? W.water(L.wp[0], L.wp[2]) : null, g = Math.max(W.ground(L.wp[0], L.wp[2]) + .16, lw !== null ? lw + .06 : -99); if (L.wp[1] < g) { if (lw !== null && g < lw + .07) L.afloat = true;   // he floats, for as long as anybody is going to look
        L.wp[1] = g; if (L.wv[1] < -1 || t > L.t + .12) L.land ||= t; L.wv[1] = Math.abs(L.wv[1]) * .18; const sp = Math.hypot(L.wv[0], L.wv[2]), k = Math.max(0, 1 - 7 * H / (sp || 1)); L.wv[0] *= k; L.wv[2] *= k; if (sp < .1 && L.wv[1] < .3) L.rest = true; } }
    lastV[0] = v[0]; lastV[1] = v[1]; lastV[2] = v[2];
    if (n % keep === 0) path.push({ t, p: [...p], q: [...q], v: len(v), o: L.out ? [...L.wp] : null, l: L.out ? null : [...L.p], wet });
    still = len(v) < .25 && len(w) < .2 && touch ? still + H : 0; if (still > (wet ? 1.6 : .5) && (!L.out || L.rest)) break;
  }
  const up = rot(q, [0, 1, 0]), g = W.ground(p[0], p[2]);
  return { path, hits, first, dents: dents.map(({ o, ...d }) => ({ ...d, t1: d.t1 ?? d.t + .05 })).filter(d => d.k > .015), dv, into, rodIn, roll: rollMax, up: up[1], wet, sunk, under, end: { p: [...p], q: [...q], v: len(v), ground: g, t }, loose: { ...L }, tb, posts: posts.filter(o => o.gone).map(o => o.id) };
}
// who is dead. Of the one who wears the belt and of the one who does not, in that order
export function verdict(R) {
  const T = { dead: false, of: null }, P = { dead: false, of: null }, set = (o, of) => { if (!o.dead) { o.dead = true; o.of = of; } };
  for (const r of R.rodIn) { if (r.deep > .3 && r.x < -.17 && r.x > -.68) set(T, 'rod'); if (r.deep > .62 && Math.abs(r.x - OTHER.x) < .44) set(P, 'rod'); else if (r.deep > .62 && r.x > -.05) set(P, 'rod'); }
  if (R.dv.front > LIMITS.belt || R.into.foot > LIMITS.footIn) set(T, 'front'); if (R.into.left > LIMITS.doorIn || R.dv.left > LIMITS.door) set(T, 'door'); if (R.dv.right > LIMITS.far || R.into.right > .95) set(T, 'side');
  if (R.loose.out) set(P, R.loose.how === 'screen' ? 'screen' : 'window'); else if (R.loose.hit > LIMITS.loose) set(P, R.loose.how); if (R.into.right > .55 || R.into.left > .62) set(P, 'side'); if (R.roll > 2.4) set(P, 'roll');
  if (R.under[0] > 1.1) set(T, 'water'); if (R.under[1] > .9) set(P, 'water'); if (R.up < -.3 && R.dv.front > 9) set(T, 'roof');
  const onRoad = R.up > .8 && R.wet === 0; return { tobia: T, other: P, alive: !T.dead, kind: T.dead ? (P.dead ? 'both' : 'tobia') : P.dead ? 'other' : 'nobody', onRoad };
}
