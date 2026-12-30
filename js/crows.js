// =============================================================================
// EPISTASSI — THE SCARECROWS (egt9)
// There is nothing sown. They stand in the fields all the same, in good coats, with their heads down, like people who have been told
// something. They have their backs to the road when he arrives. Later they have not. Nobody ever sees one of them move, nobody
// mentions them, and there is no scene in which they do anything.
//
//   crow()     one of them, as parts: the road plants five, the yard at the back (js/fondo.js) has two rows without an end
//   the ball   on the way to the ditch, in a bare tree: mistletoe. One of the balls hangs lower than mistletoe hangs, and has roots
// =============================================================================
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// cloth that hangs from something: rings down a height, each [y, half width, half depth, forward], with folds that deepen as they fall
export function hang(rings, folds = 9, deep = .1, seed = 1, seg = 60, open = 0, up = 5) {
  const P = [], I = [], n = rings.length * up; const at = (u) => { const f = u * (rings.length - 1), i = Math.min(rings.length - 2, Math.floor(f)), k = f - i, q = k * k * (3 - 2 * k); return rings[i].map((a, j) => a + (rings[i + 1][j] - a) * q); };
  for (let j = 0; j <= n; j++) { const u = j / n, [y, w, d, z] = at(u); for (let i = 0; i <= seg; i++) { const a = (open + (1 - open * 2) * i / seg) * Math.PI * 2 + Math.PI / 2, f = 1 + Math.sin(a * folds + seed + Math.sin(a * 2 + seed) * 1.3) * deep * u + Math.sin(a * (folds * 2 + 1) + seed * 3 + u * 3) * deep * .35 * u; P.push(Math.cos(a) * w * f, y + Math.sin(a * folds + seed) * .012 * u, z + Math.sin(a) * d * f); if (i < seg && j < n) { const k = j * (seg + 1) + i; I.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const bare = (g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); return q; };
const put = (g, x, y, z, rx = 0, ry = 0, rz = 0) => bare(g).applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)));
// how the arms are: out, as they are made; hanging; or one of them pointing. `head`: a sack, a felt hat on a sack, or nothing at all
const made = new Map();
export function crow({ arms = 'out', head = 'sack', seed = 1, stake = false, lo = false } = {}) {
  const up = lo ? 2 : 5, sg = (n) => lo ? Math.ceil(n / 4) : n, id = arms + head + seed + stake + lo; if (made.has(id)) return made.get(id); const wood = [put(new THREE.CylinderGeometry(.026, .034, 1.78, 7), 0, .89, 0, .02, 0, .02)], coat = [], pale = [], dark = [];
  if (!stake) {
    wood.push(put(new THREE.CylinderGeometry(.015, .018, 1.42, 6), 0, 1.44, -.01, 0, 0, Math.PI / 2 + .05));
    coat.push(bare(hang([[1.5, .06, .06, 0], [1.46, .19, .1, 0], [1.2, .225, .135, .015], [.85, .215, .145, .02], [.4, .29, .2, .02], [.14, .34, .23, .03]], 7, .16, seed, sg(54), .014, up)));
    for (const s of [-1, 1]) { const down = arms === 'down' || arms === 'one' && s < 0, L = .66, q = hang([[0, .075, .07, 0], [-.3, .07, .062, 0], [-L, .09, .055, 0]], 4, .16, seed + s, sg(24), 0, up); coat.push(put(q, s * .2, 1.42, 0, down ? .06 : 0, 0, s * (down ? .12 : arms === 'one' ? 1.75 : 1.42)));
      const a = s * (down ? .12 : arms === 'one' ? 1.75 : 1.42), hx = s * .2 + Math.sin(a) * (L + .03), hy = 1.42 - Math.cos(a) * (L + .03); for (let i = 0; i < (lo ? 0 : 9); i++) { const l = .1 + (i * 7 % 5) * .016; pale.push(put(new THREE.CylinderGeometry(.0025, .0015, l, 4), hx + Math.sin(a) * l * .4, hy - Math.cos(a) * l * .4 + (i - 4) * .004, (i - 4) * .011, (i - 4) * .1, 0, a + (i % 3 - 1) * .2)); } }
    if (head !== 'none') { // a feed sack, tied, and heavier at the front: they all look at the ground a little way off
      const h = hang([[.29, .02, .02, .0], [.275, .075, .08, .0], [.2, .112, .118, .018], [.1, .098, .11, .026], [.02, .05, .052, .0], [-.08, .1, .09, -.01]], 6, .1, seed * 2, sg(40), 0, up); pale.push(put(h, 0, 1.5, .02, .42, 0, .1 - seed % 3 * .08)); dark.push(put(new THREE.TorusGeometry(.053, .009, 6, 20), 0, 1.522, .03, Math.PI / 2 + .42)); }
    if (head === 'hat') { dark.push(put(new THREE.CylinderGeometry(.215, .22, .012, sg(32)), 0, 1.71, .1, .42, 0, .06)); dark.push(put(new THREE.CylinderGeometry(.1, .125, .13, sg(28)), 0, 1.77, .125, .42, 0, .06)); }
  } else wood.push(put(new THREE.CylinderGeometry(.015, .018, 1.42, 6), 0, 1.44, -.01, 0, 0, Math.PI / 2 + .05));
  const r = [['wood', wood], ['coat', coat], ['pale', pale], ['dark', dark]].filter(([, l]) => l.length).map(([k, l]) => [k, mergeGeometries(l)]); made.set(id, r); return r;
}
export function crowMats() { const m = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide, ...o }); return { wood: m(0x352c22), coat: m(0x1a1a19), pale: m(0x8a8270), dark: m(0x0f0e0d) }; }

export function createCrows(ctx, G) {
  const road = ctx.zones.road, F = ctx.flags, M = crowMats(), S = { list: [], n: 0 };
  const body = (o, spec) => { for (const c of [...o.children]) o.remove(c); for (const [k, g] of crow(spec)) { const m = new THREE.Mesh(g, M[k]); m.castShadow = true; m.receiveShadow = true; m.userData.noBatch = true; o.add(m); } };
  // five of them, a long way apart. The one nearest to the road is still a field away from it
  const AT = [[-17.5, 4, { seed: 1, head: 'hat' }], [-21, 15.5, { seed: 2, arms: 'out' }], [-15.5, 27, { seed: 3, arms: 'down' }], [-35, 25.5, { seed: 4, head: 'hat', arms: 'down' }], [17, -27, { seed: 5 }]];
  for (const [x, z, spec] of AT) { const g = new THREE.Group(); g.name = 'crow'; g.userData.noBatch = true; g.position.set(x, 0, z); g.rotation.set(.03, Math.atan2(x, z - 12) + (S.list.length - 2) * .16, (S.list.length % 2 ? 1 : -1) * .035); road.group.add(g); body(g, spec); road.solids.push({ minX: x - .16, maxX: x + .16, minZ: z - .16, maxZ: z + .16 }); S.list.push({ g, spec, yaw: g.rotation.y, off: 0, look: 0 }); }
  const TXT = ['A good coat. It has been brushed. Nothing is sown here.', 'Straw, a sack, somebody’s Sunday coat. The pockets have been emptied by a person who was in no hurry.', 'There is straw on the ground in front of it, in two small heaps, as if it had stood there before.', 'It has been put up facing the water. There is nothing in the water to frighten.', 'A sack for a head, tied very tight.'];
  S.list.forEach((c, i) => ctx.look(road.group, c.g.position.x, 1.2, c.g.position.z, 'A scarecrow', () => c.bare ? 'The stake. Whoever took the coat has also taken the straw.' : TXT[i], 1.9));

  // ---- the ball ------------------------------------------------------------------------------------------------------------------
  const TREES = [[-25.5, -33, 6.4], [-31.5, -43, 7.6]], B = { g: null, at: 0, off: 0 }; { let s = 41; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280), bark = new THREE.MeshStandardMaterial({ color: 0x1b1815, roughness: 1 }), leaf = new THREE.MeshStandardMaterial({ color: 0x14160f, roughness: 1 });
    const ball = (r, n) => { const L = []; for (let i = 0; i < n; i++) { const d = V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), l = r * (.75 + rnd() * .3), g = new THREE.CylinderGeometry(.004, .011, l, 4); g.translate(0, l / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)); L.push(bare(g)); for (let k = 0; k < 3; k++) { const q = new THREE.SphereGeometry(.045, 5, 4); q.scale(1, .35, 1.5); q.rotateY(rnd() * 6); q.rotateX(rnd() * 6); const e = d.clone().multiplyScalar(l * (.8 + rnd() * .25)); q.translate(e.x + (rnd() - .5) * .1, e.y + (rnd() - .5) * .1, e.z + (rnd() - .5) * .1); L.push(bare(q)); } } return mergeGeometries(L); };
    for (const [x, z, H] of TREES) { const L = [], limb = (p, d, l, r, n) => { const e = p.clone().addScaledVector(d, l), g = new THREE.CylinderGeometry(r * .62, r, l, n > 2 ? 4 : 7); g.translate(0, l / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)); g.translate(p.x, p.y, p.z); L.push(bare(g)); if (n > 4) return; const m = n ? 2 + (rnd() < .4 ? 1 : 0) : 4; for (let i = 0; i < m; i++) limb(e, d.clone().multiplyScalar(n ? 1 : .9).add(V((rnd() - .5) * 1.5, rnd() * .5 + .1, (rnd() - .5) * 1.5)).normalize(), l * (n ? .74 : .5) * (.8 + rnd() * .3), r * .6, n + 1); }; limb(V(x, -.1, z), V(.03, 1, .02).normalize(), H * .46, .17, 0); const t = new THREE.Mesh(mergeGeometries(L), bark); t.castShadow = true; road.group.add(t); road.solids.push({ minX: x - .25, maxX: x + .25, minZ: z - .25, maxZ: z + .25 });
      for (let i = 0; i < 3; i++) { const a = rnd() * 6.3, b = new THREE.Mesh(ball(.24 + rnd() * .14, 60), leaf); b.position.set(x + Math.cos(a) * 1.1, H * (.62 + rnd() * .22), z + Math.sin(a) * 1.1); road.group.add(b); } }
    const g = B.g = new THREE.Group(); g.userData.noBatch = true; road.group.add(g); const b = new THREE.Mesh(ball(.36, 150), leaf); b.userData.noBatch = true; g.add(b); const core = new THREE.Mesh(new THREE.SphereGeometry(.27, 18, 12), new THREE.MeshStandardMaterial({ color: 0x050504, roughness: 1 })); core.userData.noBatch = true; g.add(core);
    // two berries, and they are white, as they are. And where it has been torn off, what it was holding on with
    for (const [x, y, r] of [[-.11, .07, .019], [.13, .1, .023]]) { const q = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshStandardMaterial({ color: 0xb9b8a6, roughness: .3 })); q.position.set(x, y, .33); q.userData.noBatch = true; g.add(q); }
    { const L = []; for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, l = i === 2 ? 1.5 : .45 + rnd() * .5, r = .2 + rnd() * .1, P = []; for (let k = 0; k <= 5; k++) P.push(V(Math.cos(a) * r * (1 + k * .06) + Math.sin(k * 1.7 + i) * .035, -.18 - l * k / 5, Math.sin(a) * r * .7 + Math.cos(k * 1.3 + i) * .03)); L.push(bare(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 14, .009 - (i === 2 ? 0 : .002), 5))); } B.roots = new THREE.Mesh(mergeGeometries(L), bark); B.roots.userData.noBatch = true; g.add(B.roots); }
    { const l = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, 1.6, 4), bark); l.position.y = 1.1; l.userData.noBatch = true; g.add(l); } }
  const hung = (i) => { const [x, z] = TREES[i]; B.g.position.set(x + 1.05, 2.35, z + .9); }; hung(0);
  ctx.look(road.group, TREES[0][0] + 1.05, 1.6, TREES[0][1] + .9, 'Mistletoe', () => B.at ? 'A thread, cut.' : 'Mistletoe, hanging by a thread. It does not usually have roots.', 2.2); ctx.look(road.group, TREES[1][0] + 1.05, 1.6, TREES[1][1] + .9, 'Mistletoe', () => B.at ? 'The same one. I know it by the berries.' : 'A thread, with nothing on it.', 2.2);

  const _e = V(), _d = V(); let slow = 0, t = 0;
  function tick(dt) {
    if (!ctx.running || ctx.zone !== 'road') return; t += dt; B.g.rotation.y = Math.sin(t * .13) * .9 + .5; B.g.rotation.z = Math.sin(t * .7) * .025; if ((slow += dt) < .25) return; const step = slow; slow = 0; ctx.camera.getWorldPosition(_e); ctx.camera.getWorldDirection(_d); const seen = (p, c) => { const x = p.x - _e.x, z = p.z - _e.z, d = Math.hypot(x, z) || 1; return [d, (x * _d.x + z * _d.z) / d > c]; };
    if (G.busy()) return;
    // they turn round while he is not looking: a little, the first time
    S.list.forEach((c, i) => { const p = c.g.position, [d, on] = seen(p, .45); if (on) { c.off = 0; if (d < 34) c.look += step; return; } c.off += step; if (c.off < 2.5 || c.look < .8 || d < 7) return; c.off = 0; c.look = 0; c.n = (c.n || 0) + 1;
      const to = Math.atan2(_e.x - p.x, _e.z - p.z), k = F.has('primo-gone') ? 1 : F.has('visited-home') ? .55 : .22, da = Math.atan2(Math.sin(to - c.yaw), Math.cos(to - c.yaw)); c.yaw += da * k; c.g.rotation.y = c.yaw;
      if (F.has('primo-gone') && i === 1 && c.spec.arms !== 'one') body(c.g, c.spec = { ...c.spec, arms: 'one' }); if (F.has('darkroom-cleared') && i === 0 && !c.bare) { c.bare = true; body(c.g, { stake: true, seed: 1 }); } });
    if (!B.at) { const [d, on] = seen(B.g.position, .5); if (on && d < 22) B.saw = (B.saw || 0) + step; else if (B.saw > 1 && d > 6) { B.away = (B.away || 0) + step; if (B.away > 3) { B.at = 1; hung(1); } } }
  }
  return { S, B, tick, near: (p, ok = () => true) => S.list.filter(c => !c.bare && ok(c.g.position)).map(c => [Math.hypot(c.g.position.x - p.x, c.g.position.z - p.z), c]).filter(([d]) => d > 9 && d < 27).sort((a, b) => a[0] - b[0])[0]?.[1].g.position || null };
}
