// Il Primo's leather jacket as cloth. The parts of the jacket he wears (assets/heads/garments, in their
// bind pose, dumped from the running game as {parts:[{name,n,pos,uv,ix,nor}]}, base64) are welded into one
// sheet and let fall on a chair, held by the collar, and thrown over a chair back. What is left when
// everything has stopped moving is written to assets/heads/jacket.json + jacket.bin.
//   node scripts/drape-jacket.mjs parts.json [chair|held|thrown ...]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const SRC = JSON.parse(readFileSync(process.argv[2])).parts, WANT = process.argv.slice(3).length ? process.argv.slice(3) : ['chair', 'wood', 'held', 'thrown'];
const f32 = (s) => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, u16 = (s) => { const b = Buffer.from(s, 'base64'); return new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const parts = SRC.map(p => ({ name: p.name, n: p.n, pos: f32(p.pos), uv: f32(p.uv), nor: f32(p.nor), ix: u16(p.ix) }));
const SHEET = ['open_chest', 'open_belly', 'open_sleeve'];
// ---- one sheet
const P0 = [], key = new Map(), tris = [];
for (const p of parts) if (SHEET.includes(p.name)) { p.map = new Int32Array(p.n); for (let i = 0; i < p.n; i++) { const a = [p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]], k = a.map(v => Math.round(v / .0012)).join(); let j = key.get(k); if (j == null) { j = P0.length; key.set(k, j); P0.push(a); } p.map[i] = j; } for (let i = 0; i < p.ix.length; i += 3) { const t = [p.map[p.ix[i]], p.map[p.ix[i + 1]], p.map[p.ix[i + 2]]]; if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) tris.push(t); } }
const N = P0.length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(...a), nrm = (a) => { const l = len(a) || 1; return a.map(v => v / l); };
const E = new Map(); tris.forEach((t) => { for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3], c = t[(i + 2) % 3], k = a < b ? a * 65536 + b : b * 65536 + a; if (!E.has(k)) E.set(k, { a, b, o: [] }); E.get(k).o.push(c); } });
const cons = []; for (const e of E.values()) { cons.push([e.a, e.b, len(sub(P0[e.a], P0[e.b])), 1]); if (e.o.length === 2) cons.push([e.o[0], e.o[1], len(sub(P0[e.o[0]], P0[e.o[1]])), .32]); }
const open = [...E.values()].filter(e => e.o.length === 1).length; console.log('sheet', N, 'verts', tris.length, 'tris', open, 'open edges', 'y', Math.min(...P0.map(p => p[1])).toFixed(2), Math.max(...P0.map(p => p[1])).toFixed(2));
const nb = Array.from({ length: N }, () => new Set()); for (const c of cons) { nb[c[0]].add(c[1]); nb[c[1]].add(c[0]); }
// ---- the chair of the house: its curved back, its seat, its two arms
const box = (p, c, h, r) => { const q = [0, 1, 2].map(i => Math.abs(p[i] - c[i]) - h[i] + r); return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0) - r; };
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const back = (p) => { const y = p[1], w = y > .84 ? lerp(.196, .15, (y - .84) / .05) : lerp(.228, .196, (y - .5) / .34), z = lerp(-.185, -.284, (y - .44) / .44); return box([p[0], y, p[2] - z], [0, .66, 0], [w, .238, .03], .02); };
const cap = (p, a, b, r) => { const pa = sub(p, a), ba = sub(b, a), h = Math.max(0, Math.min(1, dot(pa, ba) / dot(ba, ba))); return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - r; };
const chair = (p) => { let d = Math.min(back(p), box(p, [0, .43, .02], [.235, .026, .215], .015)); for (const s of [-1, 1]) d = Math.min(d, cap(p, [s * .23, .655, -.22], [s * .25, .65, .18], .018), cap(p, [s * .25, .65, .17], [s * .235, .43, .19], .014)); return d; };
// the plain wooden one at the corner of the table: a straight ladder back
const wood = (p) => Math.min(box(p, [0, .72, -.2], [.215, .25, .02], .014), box(p, [0, .45, 0], [.22, .024, .21], .012));
const none = () => 9;
const POSE = {
  // let down on it from above, a little off centre: the shoulders on the top rail, the fronts on the seat
  chair: { world: chair, set: (p) => { const c = Math.cos(.05), s = Math.sin(.05), x = p[0] * c + p[2] * s, z = p[2] * c - p[0] * s; return [x + .012, p[1] + .62, z - .2]; }, gap: .006, T: 7 },
  wood: { world: wood, set: (p) => { const c = Math.cos(-.07), s = Math.sin(-.07), x = p[0] * c + p[2] * s, z = p[2] * c - p[0] * s; return [x - .015, p[1] + .69, z - .125]; }, gap: .006, T: 7 },
  // by the collar, in one fist
  held: { world: none, set: (p) => [p[0], p[1] - .56, p[2] + .05], pin: (p) => p[1] > .5 && Math.abs(p[0]) < .045 && p[2] < 0, gap: .006, T: 6 },
  // thrown across the back: half its length on each side of the rail
  thrown: { world: chair, set: (p) => { const u = p[1] - .3, a = .32; return [p[0] * .86 * Math.cos(a) + u * Math.sin(a) + .01, .95 + p[2] * .3 + .03, -.285 + u * Math.cos(a) - p[0] * .86 * Math.sin(a)]; }, gap: .006, T: 7, mu: .75 }
};
function sim(o) {
  const x = new Float64Array(N * 3), v = new Float64Array(N * 3), q = new Float64Array(N * 3), w = new Float64Array(N).fill(1); P0.forEach((p, i) => { x.set(o.set(p), i * 3); if (o.pin?.(p)) w[i] = 0; });
  const dt = 1 / 240, H = .018, at = (i) => [q[i * 3], q[i * 3 + 1], q[i * 3 + 2]], total = Math.round(o.T / dt); let pairs = [];
  for (let f = 0; f < total; f++) {
    const damp = f > total * .6 ? .97 : .992;
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { const j = i * 3 + k; if (w[i]) { v[j] *= damp; if (k === 1) v[j] -= 9.8 * dt; v[j] = Math.max(-2.2, Math.min(2.2, v[j])); } else v[j] = 0; q[j] = x[j] + v[j] * dt; }
    if (f % 6 === 0) { // what is near what, that is not sewn to it
      const G = new Map(); pairs = []; const c = (i, k) => Math.floor(q[i * 3 + k] / H); for (let i = 0; i < N; i++) { const kk = c(i, 0) * 73856093 ^ c(i, 1) * 19349663 ^ c(i, 2) * 83492791; (G.get(kk) || G.set(kk, []).get(kk)).push(i); }
      for (let i = 0; i < N; i++) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const j of G.get((c(i, 0) + a) * 73856093 ^ (c(i, 1) + b) * 19349663 ^ (c(i, 2) + d) * 83492791) || []) if (j > i && !nb[i].has(j) && len(sub(P0[i], P0[j])) > .022) pairs.push(i, j); }
    for (let it = 0; it < 7; it++) {
      for (const [a, b, L, s] of cons) { const A = a * 3, B = b * 3, dx = q[B] - q[A], dy = q[B + 1] - q[A + 1], dz = q[B + 2] - q[A + 2], l = Math.hypot(dx, dy, dz) || 1e-9, W = w[a] + w[b]; if (!W) continue; const m = (l - L) / l / W * s; q[A] += dx * m * w[a]; q[A + 1] += dy * m * w[a]; q[A + 2] += dz * m * w[a]; q[B] -= dx * m * w[b]; q[B + 1] -= dy * m * w[b]; q[B + 2] -= dz * m * w[b]; }
      if (it % 3 === 2 || it === 6) for (let i = 0; i < pairs.length; i += 2) { const a = pairs[i], b = pairs[i + 1], A = a * 3, B = b * 3, dx = q[B] - q[A], dy = q[B + 1] - q[A + 1], dz = q[B + 2] - q[A + 2], l = Math.hypot(dx, dy, dz) || 1e-9, W = w[a] + w[b]; if (l < .011 && W) { const m = (l - .011) / l / W * .5; q[A] += dx * m * w[a]; q[A + 1] += dy * m * w[a]; q[A + 2] += dz * m * w[a]; q[B] -= dx * m * w[b]; q[B + 1] -= dy * m * w[b]; q[B + 2] -= dz * m * w[b]; } }
      for (let i = 0; i < N; i++) { const p = at(i), d = o.world(p) - o.gap; if (d < 0) { const e = .001, g = nrm([0, 1, 2].map(k => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; return o.world(a) - o.world(b); })); for (let k = 0; k < 3; k++) q[i * 3 + k] -= g[k] * d; const mv = [0, 1, 2].map(k => q[i * 3 + k] - x[i * 3 + k]), n = dot(mv, g); for (let k = 0; k < 3; k++) q[i * 3 + k] -= (mv[k] - g[k] * n) * (o.mu || .28); } }
    }
    for (let j = 0; j < N * 3; j++) { v[j] = (q[j] - x[j]) / dt; x[j] = q[j]; }
    if (f % 240 === 239) console.log('  ', (f + 1) / 240, 's  speed', Math.sqrt(v.reduce((a, b) => a + b * b, 0) / N).toFixed(3));
  }
  return x;
}
// ---- carry the lapels, the collar, the belt and the zip on the sheet
const triN = (X, t) => { const g = (i) => X[i], [a, b, c] = t.map(g); return nrm(cross(sub(b, a), sub(c, a))); };
const cen = tris.map(t => [0, 1, 2].map(k => (P0[t[0]][k] + P0[t[1]][k] + P0[t[2]][k]) / 3));
function frame(X, t) { const n = triN(X, t), e = nrm(sub(X[t[1]], X[t[0]])); return [e, cross(n, e), n]; }
for (const p of parts) if (!p.map) { p.on = []; for (let i = 0; i < p.n; i++) { const q = [p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]], best = []; cen.forEach((c, j) => { const d = len(sub(c, q)); if (best.length < 4 || d < best[3][0]) { best.push([d, j]); best.sort((a, b) => a[0] - b[0]); best.length = Math.min(best.length, 4); } }); const nn = [p.nor[i * 3], p.nor[i * 3 + 1], p.nor[i * 3 + 2]]; let W = 0; p.on.push(best.map(([d, j]) => { const F = frame(P0, tris[j]), r = sub(q, cen[j]), w = 1 / (d * d + 1e-5); W += w; return { j, w, l: F.map(a => dot(a, r)), n: F.map(a => dot(a, nn)) }; }).map(o => (o.w /= W, o))); } }
const chunks = [], META = { parts: {}, poses: {} }; let off = 0; const put = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), at = off, pad = (4 - b.length % 4) % 4; chunks.push(b, Buffer.alloc(pad)); off += b.length + pad; return at; };
for (const p of parts) META.parts[p.name.replace('open_', '')] = { n: p.n, uv: put(new Uint16Array([...p.uv].map(v => Math.round((v + 1) / 4 * 65535)))), ix: put(p.ix), ni: p.ix.length };
for (const w of WANT) { console.log(w); const x = sim(POSE[w]), X = Array.from({ length: N }, (_, i) => [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]]), NN = Array.from({ length: N }, () => [0, 0, 0]);
  for (const t of tris) { const n = cross(sub(X[t[1]], X[t[0]]), sub(X[t[2]], X[t[0]])); for (const i of t) for (let k = 0; k < 3; k++) NN[i][k] += n[k]; }
  const C = tris.map(t => [0, 1, 2].map(k => (X[t[0]][k] + X[t[1]][k] + X[t[2]][k]) / 3)), F = {}, M = META.poses[w] = {};
  for (const p of parts) { const P = new Int16Array(p.n * 3), O = new Int8Array(p.n * 4); for (let i = 0; i < p.n; i++) { let a, n; if (p.map) { a = X[p.map[i]]; n = nrm(NN[p.map[i]]); } else { a = [0, 0, 0]; n = [0, 0, 0]; for (const o of p.on[i]) { const f = F[o.j] || (F[o.j] = frame(X, tris[o.j])); for (let k = 0; k < 3; k++) { a[k] += o.w * (C[o.j][k] + f[0][k] * o.l[0] + f[1][k] * o.l[1] + f[2][k] * o.l[2]); n[k] += o.w * (f[0][k] * o.n[0] + f[1][k] * o.n[1] + f[2][k] * o.n[2]); } } n = nrm(n); } for (let k = 0; k < 3; k++) { P[i * 3 + k] = Math.round(a[k] / 1.2 * 32767); O[i * 4 + k] = Math.round(n[k] * 127); } } M[p.name.replace('open_', '')] = [put(P), put(O)]; }
  const lo = [9, 9, 9], hi = [-9, -9, -9]; X.forEach(p => p.forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); })); console.log('  box', lo.map(v => v.toFixed(2)).join(), hi.map(v => v.toFixed(2)).join()); }
writeFileSync('assets/heads/jacket.json', JSON.stringify(META)); writeFileSync('assets/heads/jacket.bin', Buffer.concat(chunks)); console.log('bytes', off);
