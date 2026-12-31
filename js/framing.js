// =============================================================================
// EPISTASSI — FROM WHERE (egt9)
// Now and then, on the way into a place, the picture is taken from somewhere else: from under a bench, from behind a shelf of tools,
// between two trunks. There is one rule for where. Every one of them is somewhere a child would fit, at the height of a child's eyes,
// and the child's bowl is there too, somewhere near the glass. He was there before you. Tobia goes on walking through it with his own
// legs: nothing is taken out of his hands.
//
//   look back   whoever turns round and looks straight at the place it is coming from gets it shut in his face, and is told something.
//               Whoever walks on is not told
//   the tools   a room partitioned off inside the slaughterhouse. Every tool has its outline in white paint; there is one outline with
//               nothing in it for each of them that is dead. A trunk that has not been emptied. A shaving mirror
//   the mirror  what stands behind him in it is all of them. It has as many pairs of eyes as there are people left in the house, and
//               one pair that closes before the others
// =============================================================================
import { fleshMats } from './flesh.js';
import { buildHand, poseHand } from './anatomy.js';
export function createFraming(ctx, G) {
  const { THREE } = ctx, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), F = ctx.flags, ss = THREE.MathUtils.smoothstep, A = () => ctx.audio, TP = () => ctx.emptying?._tp?.();
  const S = { on: null, t: 0, seen: new Map(), next: 0, back: 0, mirror: null, walked: 0 };
  const rnd = ((s) => () => ((s = (s * 9301 + 49297) % 233280) / 233280))(41), R = (a, b) => a + rnd() * (b - a);
  const std = (color, roughness = .9, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };

  // ---- things ------------------------------------------------------------------------------------------------------------
  const wood = std(0x4a3222, .8), old = std(0x2c2119, .95), black = std(0x0b0a09, 1), rustT = ctx.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8b8d8a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * h, r = 2 + rnd() * 22, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rnd() < .6 ? `rgba(98,44,18,${.12 + rnd() * .4})` : `rgba(190,196,196,${rnd() * .25})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } }), steel = std(0xffffff, .42, { map: rustT, metalness: .3 }), chalk = std(0xd9d4c6, 1), glassM = new THREE.MeshPhysicalMaterial({ color: 0x5a4a2a, roughness: .12, transparent: true, opacity: .62, clearcoat: .6 }), bone = std(0xc9bfa8, .6);
  const sh = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => p.length === 2 ? (i ? s.lineTo(...p) : s.moveTo(...p)) : s.quadraticCurveTo(...p)); s.closePath(); return s; };
  // a tool: its iron, its handle, and so its outline
  const TOOLS = {
    cleaver: [[[[-.07, 0], [.07, 0], [.075, .2], [-.05, .215], [-.075, .18]]], [[[-.055, -.15], [-.02, -.155], [-.015, 0], [-.055, 0]]]],
    saw: [[[[-.02, 0], [.09, .02], [.045, .5], [-.02, .5]]], [[[-.05, -.14], [.1, -.13], [.11, .02], [.06, .0], [.05, -.07], [0, -.07], [-.01, 0], [-.05, .01]]]],
    bow: [[[[-.02, -.02], [0, -.02], [0, .42], [.13, .42], [.13, -.02], [.142, -.02], [.142, .44], [-.02, .44]]], [[[-.035, -.15], [.01, -.15], [.012, -.02], [-.035, -.02]]]],
    knife: [[[[-.018, 0], [.02, 0], [.024, .16, .0, .27], [-.018, .2]]], [[[-.018, -.12], [.016, -.12], [.018, 0], [-.018, 0]]]],
    hammer: [[[[-.075, .2], [.05, .2], [.085, .23], [.05, .25], [-.075, .25]]], [[[-.016, -.13], [.016, -.13], [.013, .2], [-.013, .2]]]],
    hook: [[[[-.008, .0], [.008, .0], [.01, .2], [.05, .3, .11, .22], [.1, .14, .08, .13], [.075, .19, .05, .23], [.01, .27, -.01, .18]]], [[[-.06, -.03], [.06, -.03], [.06, .005], [-.06, .005]]]],
    shears: [[[[-.03, .02], [0, .0], [.03, .02], [.02, .26], [0, .1], [-.02, .26]]], [[[-.05, -.14], [-.02, -.15], [0, -.02], [.02, -.15], [.05, -.14], [.02, .03], [-.02, .03]]]],
    sickle: [[[[-.012, 0], [.012, 0], [.02, .09], [.12, .14, .15, .3], [.07, .2, -.02, .12]]], [[[-.018, -.13], [.018, -.13], [.014, 0], [-.014, 0]]]]
  };
  function tool(kind, solid = true) {
    const g = new THREE.Group(), [iron, haft] = TOOLS[kind]; for (const [L, m, d] of [[iron, steel, .006], [haft, wood, .024]]) for (const p of L) { const q = solid ? new THREE.ExtrudeGeometry(sh(p), { depth: d, bevelEnabled: d > .01, bevelSize: .003, bevelThickness: .003, bevelSegments: 2, curveSegments: 10 }) : new THREE.ShapeGeometry(sh(p), 10); mesh(g, q, solid ? m : chalk, 0, 0, solid ? -d / 2 : 0); } g.userData.noBatch = solid; return g;
  }
  const lathe = (g, pts, m, x, y, z, n = 18) => mesh(g, new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n), m, x, y, z);
  const bottle = (g, x, y, z, k = 1, m = glassM) => { lathe(g, [[0, 0], [.038 * k, 0], [.04 * k, .02], [.04 * k, .15 * k], [.013, .19 * k], [.012, .25 * k], [.016, .252 * k], [.016, .262 * k], [0, .262 * k]], m, x, y, z); };
  const jar = (g, x, y, z, k = 1) => { lathe(g, [[0, 0], [.05 * k, 0], [.055 * k, .02], [.055 * k, .13 * k], [.045 * k, .15 * k], [0, .15 * k]], glassM, x, y, z); lathe(g, [[0, .15 * k], [.05 * k, .15 * k], [.05 * k, .17 * k], [0, .172 * k]], steel, x, y, z); };
  const bowl = (g, x, y, z) => { const c = std(0xd8d2c2, .5, { side: THREE.DoubleSide }); lathe(g, [[0, .006], [.03, .006], [.034, 0], [.05, .012], [.074, .05], [.078, .062]], c, x, y, z, 26); lathe(g, [[0, .064], [.05, .062], [.088, .067], [.09, .071], [.052, .068], [.034, .07], [.032, .08], [.028, .08], [.027, .072], [0, .072]], c, x, y, z, 26); };   // his: with the saucer on it
  const comb = (g, x, y, z, ry = 0, rx = -Math.PI / 2) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.set(rx, ry, 0, 'YXZ'); g.add(q); mesh(q, new THREE.BoxGeometry(.13, .012, .004), bone, 0, .012, 0); for (let i = 0; i < 22; i++) mesh(q, new THREE.BoxGeometry(.0028, .024, .003), bone, -.061 + i * .0058, -.004, 0); return q; };
  const cup = (g, x, y, z, n = 4) => { lathe(g, [[0, 0], [.034, 0], [.037, .09], [.034, .09], [.031, .008], [0, .008]], std(0xb9b2a0, .5, { side: THREE.DoubleSide }), x, y, z); for (let i = 0; i < n; i++) { const a = R(0, 6.28), s = new THREE.Group(); s.position.set(x, y + .02, z); s.rotation.set(Math.cos(a) * .24, 0, Math.sin(a) * .24); g.add(s); mesh(s, new THREE.CylinderGeometry(.005, .006, .15, 7), wood, 0, .09, 0); mesh(s, new THREE.CylinderGeometry(.013, .008, .045, 9), i % 2 ? black : bone, 0, .185, 0); } };

  // ---- the tool room -------------------------------------------------------------------------------------------------------
  const BX = 6.2, NZ = 4.7;   // its two own walls; the other two are the slaughterhouse's
  const Q = S.room = { tools: [], hands: [], lamp: null };
  function toolroom() {
    const Z = ctx.zones.abattoir, g = Q.g = new THREE.Group(); Z.group.add(g); g.userData.noBatch = false;
    const red = ctx.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#7e2f1c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 70, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rnd() < .5 ? '40,12,8' : '176,84,44'},${.05 + rnd() * .12})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 40; i++) { const x = rnd() * w; c.fillStyle = `rgba(24,8,6,${.1 + rnd() * .2})`; c.fillRect(x, rnd() * h * .4, 1 + rnd() * 3, 80 + rnd() * 330); } c.fillStyle = 'rgba(16,6,5,.55)'; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 3, h); }); red.wrapS = red.wrapT = THREE.RepeatWrapping;
    const wall = std(0xffffff, .86, { map: red }), W = (x, y, z, w, h, d, m = wall) => { const o = mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z), u = o.geometry.attributes.uv, k = Math.max(w, d) / 2; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * h / 2); return o; }, solid = (a, b, c, d) => Z.solids.push({ minX: a, maxX: b, minZ: c, maxZ: d });
    W((BX + 11.74) / 2, 1.95, NZ, 11.74 - BX, 3.9, .1); solid(BX - .05, 11.8, NZ - .08, NZ + .08);
    W(BX, 1.95, 5.05, .1, 3.9, .7); W(BX, 3.05, 5.95, .1, 1.7, 1.1); W(BX, 1.95, 6.85, .1, 3.9, .7); W(BX, .45, 8.25, .1, .9, 2.1); W(BX, 3.0, 8.25, .1, 1.8, 2.1); W(BX, 1.95, 9.55, .1, 3.9, .5);
    solid(BX - .09, BX + .09, NZ, 5.42); solid(BX - .09, BX + .22, 6.48, 9.8); for (const z of [5.4, 6.5]) W(BX, 1.1, z, .16, 2.2, .07, old); W(BX, 2.2, 5.95, .16, .08, 1.18, old);
    { const p = new THREE.PlaneGeometry(5.5, 5.1), o = mesh(g, p, wall, 11.7, 1.95, 7.25); o.geometry.dispose(); o.geometry = new THREE.PlaneGeometry(5.1, 3.9); o.rotation.y = -Math.PI / 2; const s = mesh(g, new THREE.PlaneGeometry(5.5, 3.9), wall, 8.95, 1.95, 9.76); s.rotation.y = Math.PI; for (const q of [o, s]) { const u = q.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2.6, u.getY(i) * 1.95); } }
    // between the two rooms, where there was going to be a window, two shelves with the trade on them
    for (const y of [.92, 2.08]) mesh(g, new THREE.BoxGeometry(.3, .035, 2.1), wood, BX + .02, y, 8.25);
    [[7.32, 1.15], [7.5, .9], [7.74, 1.05], [8.95, 1.1], [9.13, .85]].forEach(([z, k]) => bottle(g, BX + R(-.04, .06), .94, z, k)); jar(g, BX + .02, .94, 7.95, 1.1); jar(g, BX - .02, .94, 8.72, .95); bowl(g, BX + .04, .938, 8.33); cup(g, BX - .04, .938, 7.62, 6); jar(g, BX, 2.098, 9.1, 1); bottle(g, BX - .03, 2.098, 8.92, .85);
    { const L = ['cleaver', 'bow', 'hook', 'saw', 'knife', 'shears']; L.forEach((k, i) => { const o = tool(k); o.position.set(BX + .02 + (i % 2) * .05, 1.93, 7.66 + i * .235); o.rotation.set(Math.PI, Math.PI / 2 + R(-.25, .25), R(-.05, .05)); o.scale.setScalar(k === 'saw' || k === 'bow' ? .82 : 1); g.add(o); Q.hung = Q.hung || []; Q.hung.push(o); }); }
    // the board: thirteen, and the white round each of them
    const board = mesh(g, new THREE.BoxGeometry(.03, 1.5, 3.3), std(0x3a2a1e, .95), 11.66, 1.85, 7.1), kinds = ['saw', 'cleaver', 'knife', 'bow', 'hammer', 'sickle', 'shears', 'hook', 'knife', 'cleaver', 'hammer', 'saw', 'sickle'];
    kinds.forEach((k, i) => { const top = i < 7, z = 5.72 + (top ? i : i - 6.5) * .46, y = top ? 2.05 : 1.3, o = tool(k), e = tool(k, false); for (const q of [o, e]) { q.rotation.y = -Math.PI / 2; } o.position.set(11.625, y, z); e.position.set(11.643, y - .012, z); e.scale.set(1.24, 1.07, 1); g.add(e, o); Q.tools.push(o); });
    // the bench, and what has been left in the vice to dry
    mesh(g, new THREE.BoxGeometry(.72, .07, 3.4), wood, 11.3, .86, 7.1); for (const z of [5.55, 8.65]) for (const x of [11.02, 11.58]) mesh(g, new THREE.BoxGeometry(.08, .83, .08), old, x, .42, z); solid(10.9, 11.8, 5.35, 8.85);
    { const v = new THREE.Group(); v.position.set(11.02, .9, 6.5); g.add(v); mesh(v, new THREE.BoxGeometry(.16, .1, .12), steel, .06, .05, 0); for (const s of [-1, 1]) mesh(v, new THREE.BoxGeometry(.05, .09, .15), steel, s * .052 + .03, .14, 0); mesh(v, new THREE.CylinderGeometry(.011, .011, .24, 8), steel, -.1, .1, 0).rotation.z = Math.PI / 2; mesh(v, new THREE.CylinderGeometry(.007, .007, .2, 8), steel, -.21, .1, 0); limb(v, .03, .15, 0, 0, .22, 0); }
    cup(g, 11.35, .895, 7.9, 7); bottle(g, 11.45, .895, 5.7, 1.2); bottle(g, 11.3, .895, 5.86, .8); jar(g, 11.42, .895, 8.3, 1.2);
    trunk(g, solid); mirror(g, solid);
    // one bulb with red dust on it
    const l = Q.lamp = new THREE.PointLight(0xff7a3c, 19, 8.5, 1.35); l.position.set(9.1, 2.62, 6.9); l.castShadow = ctx.shadows !== false; l.shadow.mapSize.set(512, 512); l.shadow.bias = -.004; g.add(l); Q.bulb = mesh(g, new THREE.SphereGeometry(.05, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffa060, fog: false }), 9.1, 2.62, 6.9); Q.bulb.castShadow = false; mesh(g, new THREE.CylinderGeometry(.005, .005, 1.3, 5), black, 9.1, 3.3, 6.9).castShadow = false;
    ctx.look(ctx.zones.abattoir.group, 11.1, 1.7, 7.1, 'Tools', () => { const n = gone(); return n ? `Every tool has its outline round it in white paint. ${NUM[n] || n} ${n === 1 ? 'outline has' : 'outlines have'} nothing in ${n === 1 ? 'it' : 'them'}.` : 'Every tool has its outline round it in white paint. Thirteen. They are all there. The paint is not quite dry.'; }, 2.0);
    swarm(g);
  }
  const NUM = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'], KEYS = ['ines', 'ottavio', 'anna', 'dario', 'sergio', 'marta', 'pino', 'gabri', 'walter', 'livia', 'franco'], gone = () => KEYS.filter(k => !ctx.mortality.here(k)).length;
  // a forearm that has been put together: iron, a ball at the wrist, and something that is not iron where the two meet
  const rusty = std(0xffffff, .7, { map: rustT, color: 0xe09a70, metalness: .12 });
  function limb(g, x, y, z, rx, L, rz) { const M = fleshMats(), o = new THREE.Group(); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); g.add(o); lathe(o, [[0, 0], [.03, 0], [.044, .05], [.047, .11], [.036, L - .01], [.03, L]], rusty, 0, 0, 0, 20); const m = mesh(o, new THREE.SphereGeometry(.05, 16, 12), M.meat, 0, .01, 0); { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(p.getX(i) * 160 + p.getY(i) * 90) * .13 + Math.sin(p.getZ(i) * 210) * .1; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .8, p.getZ(i) * k); } m.geometry.computeVertexNormals(); } mesh(o, new THREE.SphereGeometry(.031, 14, 10), rusty, 0, L + .012, 0); for (const a of [.4, 2.1, 4]) mesh(o, new THREE.SphereGeometry(.006, 6, 5), black, Math.cos(a) * .046, .1, Math.sin(a) * .046);
    const w = new THREE.Group(); w.position.y = L + .02; w.rotation.x = Math.PI; o.add(w); const H = buildHand(w, rusty, .96, 1, false); poseHand(H, rnd() < .5 ? 'relaxed' : 'open', 1, 1, 1); Q.hands.push(H); o.traverse(q => { q.userData.noBatch = true; }); return o; }
  function trunk(g, solid) {
    const t = new THREE.Group(); t.position.set(8.9, 0, 5.12); const flesh = fleshMats().meat.clone(), fat = fleshMats().boneMeat.clone(); flesh.color.set(0x9a5a50); fat.color.set(0xa88a78); flesh.roughness = fat.roughness = .28; g.add(t); const tin = std(0xffffff, .55, { map: rustT, color: 0x9fb0ae, metalness: .15 }), M = fleshMats(), w = 1.5, d = .62, h = .5; for (const [a, b, c, x, y, z] of [[w, .02, d, 0, .02, 0], [w, h, .025, 0, h / 2, d / 2], [w, h, .025, 0, h / 2, -d / 2], [.025, h, d, w / 2, h / 2, 0], [.025, h, d, -w / 2, h / 2, 0]]) mesh(t, new THREE.BoxGeometry(a, b, c), tin, x, y, z); const lid = new THREE.Group(); lid.position.set(0, h, -d / 2); lid.rotation.x = -1.28; t.add(lid); mesh(lid, new THREE.BoxGeometry(w + .03, .03, d + .02), tin, 0, .015, d / 2); for (const x of [-.5, .5]) mesh(t, new THREE.BoxGeometry(.07, .09, .02), steel, x, h - .06, d / 2 + .02);
    // it has been packed, not thrown in
    for (let i = 0; i < 17; i++) { const r = R(.08, .12), q = new THREE.IcosahedronGeometry(r, 4), p = q.attributes.position, s = R(0, 9); for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), f = 1 + Math.sin(x * 34 + s) * .09 + Math.sin(y * 47 + z * 22 + s) * .08 + Math.sin(z * 71) * .035; p.setXYZ(k, x * f * 1.3, y * f * .8, z * f); } q.computeVertexNormals(); const o = mesh(t, q, i % 5 === 4 ? fat : flesh, -.62 + (i % 6) * .25 + R(-.04, .04), .22 + Math.floor(i / 6) * .1, R(-.13, .13)); o.rotation.y = R(0, 3); }
    limb(t, -.42, .36, .08, .5, .24, .35); limb(t, .1, .4, -.05, -.35, .24, -.5); limb(t, .47, .36, .1, .85, .22, -.15); solid(8.1, 9.7, 4.7, 5.5);
    { const o = mesh(g, new THREE.CircleGeometry(.5, 26), new THREE.MeshStandardMaterial({ color: 0x2a0504, roughness: .07, transparent: true, opacity: .88, depthWrite: false }), 8.6, .026, 5.72); o.rotation.x = -Math.PI / 2; o.scale.set(1.5, .55, 1); o.castShadow = false; }
    ctx.look(ctx.zones.abattoir.group, 8.9, .7, 5.3, 'A trunk', 'It is the boot of a car, cut off with care, and filed where it was cut. What is in it has been packed the way one packs for somebody else. The hands are iron. Only the hands.', 2.0);
  }
  // ---- the mirror -----------------------------------------------------------------------------------------------------------
  const MX = 8.3, MY = 1.42, MZ = 9.7;
  function mirror(g, solid) {
    const o = Q.mirror = new THREE.Group(); o.position.set(MX, MY, MZ); o.rotation.y = Math.PI; g.add(o); const s = new THREE.Shape(); s.absellipse(0, 0, .3, .4, 0, Math.PI * 2); const h = new THREE.Path(); h.absellipse(0, 0, .255, .355, 0, Math.PI * 2); s.holes.push(h); mesh(o, new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, curveSegments: 40 }), old, 0, 0, 0);
    const face = mesh(o, new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: 0x6d5a50, roughness: .16, metalness: .95, map: ctx.canvasTex(256, 256, (c, w, h2) => { const q = c.createRadialGradient(w / 2, h2 * .5, 10, w / 2, h2 / 2, w * .5); q.addColorStop(0, '#8d8076'); q.addColorStop(.7, '#5d4c44'); q.addColorStop(1, '#1c1310'); c.fillStyle = q; c.fillRect(0, 0, w, h2); for (let i = 0; i < 160; i++) { const a = rnd() * 6.283, r = w * (.36 + rnd() * .15); c.fillStyle = `rgba(16,9,7,${rnd() * .7})`; c.beginPath(); c.arc(w / 2 + Math.cos(a) * r, h2 / 2 + Math.sin(a) * r, 1 + rnd() * 9, 0, 7); c.fill(); } }) }), 0, 0, .012); face.scale.set(.26, .36, 1);
    // its shelf, and what whoever shaves here has on it
    const k = Q.shelf = new THREE.Group(); k.position.set(MX, .96, 9.58); g.add(k); mesh(k, new THREE.BoxGeometry(1.0, .03, .2), wood); bottle(k, -.42, .015, 0, .9); bottle(k, -.31, .015, .03, .7); cup(k, .27, .015, 0, 5); jar(k, .43, .015, .02, .8); bowl(k, -.13, .013, .02); comb(k, .1, .022, -.03, .4);
    solid(7.7, 8.9, 9.45, 9.8); { const l = new THREE.PointLight(0xffb48c, 2.6, 3.4, 1.4); l.position.set(MX + .55, 2.0, 9.25); g.add(l); }
    // seen from in there: the back of the frame
    const b = Q.behind = new THREE.Group(); b.position.set(MX, MY, 9.52); g.add(b); const q = new THREE.Shape(); q.moveTo(-3, -2); q.lineTo(3, -2); q.lineTo(3, 2); q.lineTo(-3, 2); q.closePath(); const e = new THREE.Path(); e.absellipse(0, .02, .23, .2, 0, Math.PI * 2); q.holes.push(e); const m = mesh(b, new THREE.ShapeGeometry(q, 48), new THREE.MeshBasicMaterial({ color: 0x050302, side: THREE.DoubleSide, fog: false })); m.castShadow = false; b.visible = false; b.traverse(z => { z.userData.noBatch = true; });
    ctx.zones.abattoir.interactables.push({ id: 'tool-mirror', type: 'social', object: o, point: V(MX, 1.35, 9.5), radius: 1.6, off: () => !!S.mirror, prompt: '[ E ] THE SHAVING MIRROR', run: look });
  }
  // all of them, when they are one thing: coats, hair, elbows. It does not come through doors, it is what is in the door
  function swarm(g) {
    const o = Q.swarm = new THREE.Group(); o.position.set(7.02, 0, 6.05); o.rotation.y = .42; g.add(o); const ink = new THREE.MeshBasicMaterial({ color: 0x030202, fog: false }), body = new THREE.SphereGeometry(1, 40, 30), p = body.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + Math.sin(x * 7 + y * 5) * .09 + Math.sin(z * 11 + y * 9) * .07, k = y > 0 ? 1 - y * .3 : 1 + y * -.12; p.setXYZ(i, x * .52 * n * k, 1.1 + y * 1.08, z * .42 * n * k); } mesh(o, body, ink).castShadow = false;
    const N = 420, im = new THREE.InstancedMesh(new THREE.ConeGeometry(.026, 1, 5), ink, N), t = new THREE.Object3D(), up = V(0, 1, 0); for (let i = 0; i < N; i++) { const a = rnd() * 6.283, y = Math.pow(rnd(), .8) * 2.1 + .05, r = .46 * Math.sqrt(Math.max(.05, 1 - ((y - 1.1) / 1.12) ** 2)), d = V(Math.cos(a), R(-.15, 1.2) + (y - 1) * .5, Math.sin(a) * .8).normalize(), L = R(.2, .62) * (y > 1.6 ? 1.25 : 1); t.position.set(Math.cos(a) * r, y, Math.sin(a) * r * .8).addScaledVector(d, L / 2 - .08); t.quaternion.setFromUnitVectors(up, d); t.scale.set(R(.6, 1.5), L, R(.6, 1.5)); t.updateMatrix(); im.setMatrixAt(i, t.matrix); } im.frustumCulled = false; o.add(im);
    Q.eyes = []; const white = new THREE.MeshBasicMaterial({ color: 0xffe9c0, fog: false }); for (let i = 0; i < 11; i++) { const e = new THREE.Group(), a = R(-.75, .75), y = 2.0 - i * .135 - R(0, .05), r = .5; e.position.set(Math.sin(a) * r * 1.02, y, Math.cos(a) * r * .98); e.rotation.y = a; e.rotation.z = R(-.2, .2); for (const s of [-1, 1]) { const q = mesh(e, new THREE.SphereGeometry(.015, 12, 8), white, s * .038, 0, .03); q.scale.set(1.45, .8, .5); q.castShadow = false; } o.add(e); Q.eyes.push(e); }
    // and its shadow, on the wall, which is not the same shape
    const sh2 = ctx.canvasTex(256, 384, (c, w, h) => { c.clearRect(0, 0, w, h); c.filter = 'blur(7px)'; c.fillStyle = 'rgba(8,2,1,.86)'; for (let i = 0; i < 13; i++) { const x = 34 + i * 15.6, y = 96 + Math.abs(i - 6) * 10 + (i * 37 % 23); c.beginPath(); c.ellipse(x, y, 11, 15, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 17, h); c.lineTo(x - 15, y + 26); c.quadraticCurveTo(x, y + 8, x + 15, y + 26); c.lineTo(x + 17, h); c.fill(); } }); const w = Q.shade = mesh(g, new THREE.PlaneGeometry(2.1, 3.0), new THREE.MeshBasicMaterial({ map: sh2, transparent: true, depthWrite: false, fog: false }), 7.55, 1.5, NZ + .06); w.castShadow = false;
    o.visible = w.visible = false; for (const q of [o, w]) q.traverse(z => { z.userData.noBatch = true; });
  }
  function look() {
    if (S.mirror || S.on || !ctx.canAct()) return; const first = !F.has('tool-mirror'); F.add('tool-mirror'); ctx.block('framing', true); ctx.open('framing', () => unlook()); ctx.anchor.position.set(MX - .02, 0, 8.72); G.look(Math.PI, -.05);
    S.mirror = { t: 0, first, who: KEYS.filter(k => ctx.mortality.here(k)), next: first ? G.next?.() : null, o: { pos: V(MX, 1.46, 9.93), look: V(MX - .1, 1.38, 6), fov: 46, hide: false } }; Q.behind.visible = true; Q.mirror.visible = false; const T = TP(); if (T) { T.shot = S.mirror.o; T.snap = true; } A()?.setMuffle?.(true, .3); A()?.mechanicalNoise(.6, 300, 1, .05, 0);
  }
  function unlook() { const M = S.mirror; if (!M) return; S.mirror = null; Q.behind.visible = false; Q.mirror.visible = true; Q.swarm.visible = Q.shade.visible = false; const T = TP(); if (T && T.shot === M.o) { T.shot = null; T.snap = true; } ctx.close('framing'); ctx.block('framing', false); A()?.setMuffle?.(false, .4); }
  function mirrorTick(dt) {
    const M = S.mirror; if (!M) return; M.t += dt; const t = M.t, on = M.first && M.who.length > 0; M.o.pos.z = 9.93 - .05 * ss(t, 0, 8);
    if (on) { const here = t > 2.5 && t < 8.9; if (here !== Q.swarm.visible) { Q.swarm.visible = Q.shade.visible = here; if (here) { A()?.mechanicalTone(46, 41, 6, 'sine', .16, 0); A()?.mechanicalNoise(5.5, 150, .7, .06, 0); } }
      const n = M.who.length, shut = M.next ? M.who.indexOf(M.next) : -1; Q.eyes.forEach((e, i) => { const o = i < n ? ss(t, 3.1 + i * .17, 3.2 + i * .17) * (1 - (i === (shut < 0 ? n - 1 : shut) ? ss(t, 6.3, 6.9) : 0)) : 0, blink = Math.sin(t * .9 + i * 2.1) > .985 ? .1 : 1; e.scale.set(1, Math.max(.001, o * blink), 1); e.visible = o > .01; });
      if (t > 3.0 && !M.said) { M.said = true; ctx.nephewSays?.('they are not · behind you · you are · in front', { hold: 2.4 }); } }
    if (t > (on ? 9.6 : 3.4)) { const f = M.first; unlook(); if (f && on) { ctx.line('(The door is empty. In the dust under it nobody has stood.)'); ctx.truth('In the shaving mirror in the slaughterhouse there was something in the door behind you. It had as many eyes as there are people left in the house.'); ctx.journal({ id: 'tool-mirror', title: 'The shaving mirror', description: `In the tool room at the slaughterhouse. Behind me, in the door: one thing, and I counted the eyes. ${M.who.length} pairs.${M.next ? ' One pair closed before the others, and stayed closed.' : ''}`, kind: 'observation', zone: 'abattoir' }); } else ctx.line('(You need a shave. Somebody has had one: the brush is wet.)'); }
  }

  // ---- the places ------------------------------------------------------------------------------------------------------------
  // near: what is in front of the eye there, built once, only there while it is looked through
  const trunkG = (g, x, z, r, a) => { const o = mesh(g, new THREE.CylinderGeometry(r * .82, r, 5, 14, 8), std(0x17130f, 1), x, 2.2, z), p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 7 + p.getY(i) * 2) * .07; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } o.rotation.z = a; };
  const stub = (g, x, y, z, h) => { lathe(g, [[0, 0], [.022, 0], [.02, h * .8], [.017, h], [0, h - .004]], std(0xc9bda0, .6), x, y, z, 12); };
  const PLACES = [
    // coming into the slaughterhouse: through the shelf, between the bottles, under the hooks
    { id: 'tools', zone: 'abattoir', pos: [7.35, 1.24, 8.5], at: 1.3, fov: 52, dur: 7.5, when: (p) => p.x > -3 && p.x < 4 && p.z > 1 },
    // in the house: through the pierced wood behind his chair
    { id: 'stall', zone: 'home', pos: [-7.1, 1.34, -3.05], at: 1.12, fov: 40, dur: 6.5, when: (p) => p.z > 1.5 && p.x > -4.5 && F.has('visited-home') && ctx.elapsed > 260 },
    // in the church: from under a bench, across a row of candle ends
    { id: 'bench', zone: 'church', pos: [-5.28, .86, 1.42], at: 1.25, fov: 44, dur: 7, when: (p) => p.z > 2 && p.z < 9, near: (g) => { mesh(g, new THREE.BoxGeometry(1.5, .03, .16), old, -4.95, .62, 2.05); for (let i = 0; i < 9; i++) stub(g, -5.55 + i * .15, .635, 2.05 + R(-.04, .04), R(.05, .17)); bowl(g, -4.98, .635, 1.98); } },
    // in the empty house: from the cupboard with no door
    { id: 'cupboard', zone: 'ruin', pos: [-6.6, 1.0, -1.2], at: 1.15, fov: 44, dur: 6.5, when: (p) => p.z > 0 && p.z < 6.5, near: (g) => { const q = new THREE.Group(); q.position.set(-6.02, 0, -.72); q.rotation.y = Math.atan2(6.02, 5.6); g.add(q); for (const y of [.74, 1.3]) mesh(q, new THREE.BoxGeometry(1.3, .035, .26), old, 0, y, 0); for (const x of [-.55, .57]) mesh(q, new THREE.BoxGeometry(.06, 2, .26), old, x, 1, 0); bottle(q, -.4, .757, 0, .9); bottle(q, .43, .757, .02, 1.05); jar(q, .3, .757, 0, .85); bowl(q, -.22, .757, -.02); for (let i = 0; i < 3; i++) { const c = lathe(q, [[0, 0], [.03, 0], [.034, .06], [.03, .062], [.027, .006]], std(0xb9b1a0, .5, { side: THREE.DoubleSide }), -.34 + i * .27, 1.284, 0); c.rotation.x = Math.PI; } } },
    // in the cellar: along the shelf, at the end of the row
    { id: 'demijohns', zone: 'cellar', pos: [7.35, .95, 6.55], at: 1.2, fov: 42, dur: 6.5, when: (p) => p.z > -1 && p.z < 5 && p.x < 5, near: (g) => { const q = new THREE.Group(); q.position.set(6.72, 0, 6.12); q.rotation.y = -1.05; g.add(q); mesh(q, new THREE.BoxGeometry(1.5, .04, .3), old, 0, .68, 0); for (const [x, k] of [[-.5, 1.6], [-.3, 1.15], [.33, 1.3], [.52, 1.7]]) bottle(q, x, .7, 0, k); bowl(q, .1, .7, -.02); jar(q, -.12, .7, .03, .8); } },
    // over the works: from the chair on the gallery that has no ladder
    { id: 'gallery', zone: 'loft', pos: [10.4, 5.12, 1.42], at: 1.0, fov: 50, dur: 7, when: (p) => p.x > 5.4 },
    // on the road: between two trunks. Where, depends on where he is
    { id: 'trees', zone: 'road', at: 1.15, fov: 27, dur: 7.5, free: true, when: (p) => ctx.elapsed > 150 && F.has('visited-home') && S.walked > 14 },
    { id: 'trees2', zone: 'road', at: 1.15, fov: 24, dur: 7, free: true, when: () => F.has('primo-gone') && S.walked > 26 }
  ];
  const NEAR = {}; function near(D) { if (NEAR[D.id]) return NEAR[D.id]; const g = new THREE.Group(); g.userData.noBatch = true; if (D.near) D.near(g); if (D.free) { trunkG(g, -.42, 0, .15, .03); trunkG(g, .5, .25, .2, -.05); trunkG(g, .36, 2.9, .11, .02); for (let i = 0; i < 14; i++) { const o = mesh(g, new THREE.CylinderGeometry(.0015, .005, R(.5, 1.1), 5), std(0x14110d, 1), R(-.34, .42), 1.15 + R(-.35, .5), R(-.05, .3)); o.rotation.set(R(-.3, .3), 0, (rnd() < .5 ? 1 : -1) * R(.7, 1.35)); } mesh(g, new THREE.BoxGeometry(.5, .06, .3), old, .02, .86, .1); bowl(g, .02, .89, .08); } g.traverse(o => { o.userData.noBatch = true; o.castShadow = false; }); g.visible = false; ctx.zones[D.zone].group.add(g); return (NEAR[D.id] = g); }
  function outside(p) {   // to the side of where he is going, far enough to be small, with nothing in between
    const f = G.facing(), l = V(f.z, 0, -f.x), Z = ctx.zones.road, b = Z.bounds; for (const [a, s] of [[8, 7], [8, -7], [5, 9], [5, -9], [11, 5], [11, -5]]) { const q = p.clone().addScaledVector(f, a).addScaledVector(l, s); if (q.x < b.minX + 2 || q.x > b.maxX - 2 || q.z < b.minZ + 2 || q.z > b.maxZ - 2) continue; let ok = true; for (let k = 0; k <= .95 && ok; k += .06) { const x = q.x + (p.x - q.x) * k, z = q.z + (p.z - q.z) * k; if (Z.solids.some(o => x > o.minX - .5 && x < o.maxX + .5 && z > o.minZ - .5 && z < o.maxZ + .5)) ok = false; } if (ok) return q; } return null; }
  const free = () => ctx.canAct() && !TP()?.shot && !ctx.deaths?.on && !ctx.emptying?.RITE?.plugs && !G.busy() && !S.mirror;
  function begin(D) {
    const p = ctx.anchor.position; let pos = D.pos && V(...D.pos); const g = near(D); if (D.free) { const q = outside(p); if (!q) return false; const d = p.clone().sub(q).setY(0).normalize(); pos = q.clone().setY(1.08); g.position.copy(q).addScaledVector(d, .95).setY(0); g.rotation.y = Math.atan2(d.x, d.z); }
    S.seen.set(D.id, (S.seen.get(D.id) || 0) + 1); S.on = { D, t: 0, g, back: 0, o: { pos, look: V(p.x, D.at, p.z), fov: D.fov, hide: false } }; g.visible = true; const T = TP(); if (!T) return false; T.shot = S.on.o; T.snap = true; A()?.setMuffle?.(true, .25); A()?.mechanicalNoise(.9, 520, .8, .035, 0); F.add('framed'); return true;
  }
  function end(told) { const O = S.on; if (!O) return; S.on = null; O.g.visible = false; const T = TP(); if (T && T.shot === O.o) { T.shot = null; T.snap = true; } A()?.setMuffle?.(false, .3); S.next = ctx.elapsed + 75; if (told) { A()?.mechanicalNoise(.07, 1500, 2.4, .12, 0); ctx.after(.9, () => { if (!G.fore(O.D.zone, true)) ctx.nephewSays?.(S.told ? 'you looked · again' : 'you are not · supposed to · look back', { hold: 2 }); S.told = true; F.add('looked-back'); }, 'framing'); } }
  function tick(dt) {
    if (Q.g && ctx.zone === 'abattoir') { const n = ctx.elapsed, k = S.mirror && Q.swarm.visible ? .62 : 1; Q.lamp.intensity = 19 * k * (1 + Math.sin(n * 11) * .02 + (Math.sin(n * 1.3) > .97 ? -.35 : 0)); const g = gone(); if (g !== Q.n) { Q.n = g; Q.tools.forEach((o, i) => { o.visible = (i * 5 + 3) % 13 >= g; }); } const p = ctx.anchor.position, far = p.x < BX || Math.hypot(p.x - 8.9, p.z - 5.1) > 2.2; if (far) for (const h of Q.hands) { h.fingers.forEach((f, i) => { f.base.rotation.x += (.15 + .35 * (.5 + .5 * Math.sin(n * .23 + i * .9)) - f.base.rotation.x) * Math.min(1, dt * .4); }); } }   // they are not where they were. They never move while he is looking
    mirrorTick(dt); if (!ctx.running) return;
    const p = ctx.anchor.position, mv = Math.hypot(p.x - (S.px ?? p.x), p.z - (S.pz ?? p.z)); S.px = p.x; S.pz = p.z; const walk = mv > dt * .5 && mv < 1; if (ctx.zone === 'road' && walk) S.walked += mv;
    if (!S.on) { if (!walk || ctx.elapsed < S.next || !ctx.quiet() || !free()) return; const D = PLACES.find(d => d.zone === ctx.zone && !S.seen.has(d.id) && d.when(p)); if (D) { S.in = (S.in || 0) + dt; if (S.in > .5) { S.in = 0; if (!begin(D)) S.next = ctx.elapsed + 6; } } return; }
    const O = S.on, D = O.D; O.t += dt; const T = TP(); if (ctx.zone !== D.zone || !T || T.shot !== O.o || !ctx.canAct()) return end(false);
    // it follows him, late, as a head does
    O.o.look.lerp(V(p.x, D.at, p.z), Math.min(1, dt * 1.7)); O.o.pos.y = (D.pos ? D.pos[1] : 1.08) + Math.sin(O.t * 1.4) * .005;
    const f = G.facing(), d = V(O.o.pos.x - p.x, 0, O.o.pos.z - p.z).normalize(); if (O.t > 1.1) O.back = f.dot(d) > .955 ? O.back + dt : 0; if (O.back > .45) return end(true);
    if (O.t > D.dur) end(false);
  }
  toolroom();
  return { S, Q, PLACES, begin, end, look, unlook, near, tick, tool, ready() { for (const D of PLACES) if (D.zone !== 'loft') near(D); }, onEnterZone() { end(false); unlook(); S.in = 0; }, comeTo() { end(false); unlook(); ctx.cancel('framing'); ctx.block('framing', false); } };
}
