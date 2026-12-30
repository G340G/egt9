// =============================================================================
// EPISTASSI — WHAT IT WAS (egt9)
// There is nobody there. There is a coat on a stake with a basin hung over it, a bundle of vine cuttings, a saint in a sheet, a damp
// wall, four rubber aprons. From where he first sees them, at night, in this light, each of them is somebody, standing quite still, and
// has been for some time. The eye does it by itself, and nobody in the game says so.
//
//   from far    the picture goes coarse, and the sound goes, for as long as it is a person
//   from near   it is a thing, and always was. He can look at it. There is a slip of paper pinned in it, and a sentence on the slip
//   afterwards  when he has gone away and not been looking, it is not quite as he left it. That is all. It is never explained
//   the bank    seven slips; then a row of shoes by the water
// =============================================================================
import { createGore } from './gore.js';
import { hang } from './crows.js';
const SAID = [
  'They were thirteen when they went in. I counted them from the bank. I counted again when it was light.',
  'The one who goes out to smoke has never had a match.',
  'The heater was carried in by somebody who did not stay.',
  'Nobody drowned here. They were put here to get clean.',
  'When she sings, do not give her the note.',
  'Your coat was here before you. It was wet then as well.',
  'I have been standing here since your mother telephoned.'];
export function createSeeming(ctx, G) {
  const { THREE } = ctx, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), F = ctx.flags, A = () => ctx.audio, ss = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
  const S = { n: 0, k: 0, tone: 0, seen: 0, bank: null }, rnd = ((s) => () => ((s = (s * 9301 + 49297) % 233280) / 233280))(1977);
  const std = (color, roughness = .95, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o }), mesh = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.userData.noBatch = true; g.add(o); return o; };
  const wool = std(0x1b1c1c, 1, { side: THREE.DoubleSide }), linen = std(0x9a968a, .95, { side: THREE.DoubleSide }), wood = std(0x3a3026), cord = std(0x6b6048);
  const slip = (g, x, y, z, ry = 0) => { const o = mesh(g, new THREE.PlaneGeometry(.075, .05), std(0xcfc6ac, .95, { side: THREE.DoubleSide, emissive: 0x15140f }), x, y, z); o.rotation.set(-.1, ry, .14); o.name = 'slip'; o.visible = pencil(); return o; };

  // ---- the things ------------------------------------------------------------------------------------------------------
  function coat() {   // a coat on a stake, and an enamel basin put over the top of it to dry
    const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(.028, .034, 1.62, 8), wood, 0, .81, 0); const bar = mesh(g, new THREE.CylinderGeometry(.018, .018, .42, 8), wood, 0, 1.4, 0); bar.rotation.z = Math.PI / 2 + .07;
    mesh(g, hang([[1.47, .07, .06, 0], [1.42, .2, .09, 0], [1.15, .235, .125, .01], [.8, .22, .14, .015], [.32, .3, .2, .0]], 7, .13, 2, 60, .012), wool); for (const s of [-1, 1]) { const a = mesh(g, hang([[0, .062, .06, 0], [-.3, .06, .055, .012], [-.58, .068, .05, .03]], 3, .1, s, 22), wool, s * .235, 1.39, .0); a.rotation.z = s * .1; }
    const b = new THREE.Group(); b.position.set(0, 1.645, .03); b.rotation.set(.16, 0, .09); g.add(b); const en = new THREE.MeshPhysicalMaterial({ color: 0xd9d4c6, roughness: .38, clearcoat: .4, side: THREE.DoubleSide }), pts = [[0, .052], [.05, .05], [.083, .036], [.104, .008], [.118, .002], [.122, .005]].map(([r, y]) => new THREE.Vector2(r, y)); const bo = mesh(b, new THREE.LatheGeometry(pts, 40), en); bo.rotation.x = Math.PI / 2; bo.scale.set(1, 1, 1.2);
    { const c = std(0x0b0908, 1), chip = (x, y, w, h, r) => { const o = mesh(b, new THREE.CircleGeometry(1, 14), c, x, y, .0545 - Math.hypot(x, y) * .1); o.scale.set(w, h, 1); o.rotation.z = r; o.castShadow = false; }; chip(-.036, .022, .017, .012, .3); chip(.037, .027, .013, .015, -.2); chip(.004, -.05, .024, .009, .12); const r = mesh(b, new THREE.PlaneGeometry(.006, .05), std(0x3a1c10, 1), .038, -.005, .054); r.castShadow = false; }
    slip(g, .07, 1.1, .155, .1); return g;
  }
  function cuttings() {   // vine cuttings tied for the stove, with a sack over the top against the wet
    const g = new THREE.Group(), N = 74, im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.007, .011, 1, 5), std(0xffffff), N), o = new THREE.Object3D(), c = new THREE.Color(), up = V(0, 1, 0); im.userData.noBatch = true; im.castShadow = true; for (let i = 0; i < N; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()), h = 1.25 + rnd() * .3, p = V(Math.cos(a) * r * .24, 0, Math.sin(a) * r * .19), m = V(Math.cos(a) * r * .1, h * .72, Math.sin(a) * r * .09), d = m.clone().sub(p).normalize(); o.position.copy(p).addScaledVector(d, h / 2); o.quaternion.setFromUnitVectors(up, d); o.scale.set(1, h, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHex(0x3a2c22).multiplyScalar(.6 + rnd() * .7)); } g.add(im);
    const t = mesh(g, new THREE.TorusGeometry(.115, .014, 6, 22), cord, 0, .9, 0); t.rotation.x = Math.PI / 2; mesh(g, hang([[1.62, .02, .02, .0], [1.6, .085, .08, .0], [1.45, .125, .12, .012], [1.3, .1, .1, .0], [1.12, .2, .17, -.01]], 6, .1, 5, 44), std(0x4a4132, 1, { side: THREE.DoubleSide })); const k = mesh(g, new THREE.TorusGeometry(.104, .009, 6, 22), cord, 0, 1.31, 0); k.rotation.x = Math.PI / 2;
    { const c1 = std(0x0c0a07, 1); for (const [x, y, w, h] of [[-.042, 1.475, .015, .021], [.048, 1.47, .018, .016]]) { const e = mesh(g, new THREE.CircleGeometry(1, 12), c1, x, y, .134); e.scale.set(w, h, 1); e.castShadow = false; } } slip(g, .04, 1.18, .19); return g;
  }
  function saint() {   // a saint in a sheet, because it is Lent, or because it was
    const g = new THREE.Group(), sh = g.userData.sheet = new THREE.Group(); g.add(sh); mesh(g, new THREE.BoxGeometry(.62, .42, .5), std(0x4a4238), 0, .21, 0); mesh(sh, hang([[2.16, .015, .015, .03], [2.13, .08, .09, .03], [1.97, .108, .115, .03], [1.84, .085, .09, .0], [1.7, .22, .14, -.01], [1.35, .235, .19, .03], [.95, .2, .16, .0], [.42, .33, .27, 0]], 8, .1, 3, 72), linen); for (const [y, r, q] of [[1.83, .088, .096], [1.12, .215, .18]]) { const k = mesh(sh, new THREE.TorusGeometry(1, .012 / r, 6, 40), cord, 0, y, .008); k.rotation.x = Math.PI / 2 + .05; k.scale.set(r, q, r); }
    const flat = g.userData.flat = mesh(g, hang([[.5, .02, .02, 0], [.485, .3, .24, 0], [.44, .36, .3, 0], [.12, .4, .33, .03]], 9, .12, 6, 64), linen); flat.visible = false; slip(g, .02, 1.16, .222); return g;
  }
  // the damp: it has come through in the same place every winter
  const stainTex = (moved) => ctx.canvasTex(512, 640, (c, w, h) => { c.clearRect(0, 0, w, h); const q = ((s) => () => ((s = (s * 9301 + 49297) % 233280) / 233280))(moved ? 61 : 23), blot = (x, y, r, a, n = 26) => { for (let i = 0; i < n; i++) { const an = q() * 6.283, d = q() * r * .7, R = r * (.25 + q() * .45), X = x + Math.cos(an) * d, Y = y + Math.sin(an) * d * 1.15, g = c.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(22,18,13,${a})`); g.addColorStop(.75, `rgba(26,21,15,${a * .7})`); g.addColorStop(1, 'rgba(26,21,15,0)'); c.fillStyle = g; c.fillRect(X - R, Y - R, R * 2, R * 2); } };
    const salt = (x, y, r, a, n) => { for (let i = 0; i < n; i++) { const an = q() * 6.283, d = q() * r * .75, R = r * (.16 + q() * .3), X = x + Math.cos(an) * d, Y = y + Math.sin(an) * d * 1.2, g = c.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(196,188,168,${a})`); g.addColorStop(1, 'rgba(196,188,168,0)'); c.fillStyle = g; c.fillRect(X - R, Y - R, R * 2, R * 2); } };
    // what the wet leaves behind it is salt, and it is white; and where it is still wet it is black
    blot(256, 250, 170, .07, 50); blot(256, 480, 200, .1, 60); salt(236, 236, 150, .055, 120); salt(330, 330, 110, .05, 60); salt(150, 420, 130, .05, 60); salt(300, 520, 140, .045, 70); const dx = moved ? 22 : 0; blot(205 + dx, 205, 30, .24, 24); blot(312 + dx, 222, 22, .17, 24); blot(258 + dx * .6, 318, moved ? 42 : 24, .2, 26); blot(262, 270, 12, .07, 9); c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(120,108,86,${q() * .1})`; c.fillRect(q() * w, q() * h, 1 + q() * 3, 20 + q() * 130); } c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 13; i++) { const x = 130 + q() * 250, y = 330 + q() * 100, l = 60 + q() * 190, g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(24,18,12,.3)'); g.addColorStop(1, 'rgba(24,18,12,0)'); c.fillStyle = g; c.fillRect(x, y, 2 + q() * 5, l); } });
  function damp() { const g = new THREE.Group(), T = g.userData.T = [stainTex(false), stainTex(true)], o = g.userData.o = mesh(g, new THREE.PlaneGeometry(1.35, 1.7), new THREE.MeshStandardMaterial({ map: T[0], transparent: true, roughness: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), 0, 1.55, 0); o.castShadow = false; slip(g, .1, 1.05, .012); return g; }
  function aprons() {   // four rubber aprons on hooks, the gloves pinned to them. The last one is a head taller
    const g = new THREE.Group(), rub = new THREE.MeshPhysicalMaterial({ color: 0xb4b1a4, roughness: .42, clearcoat: .35, side: THREE.DoubleSide }), bl = std(0x14100d, .6), st = std(0x8b8a84, .4, { metalness: .7 }); mesh(g, new THREE.CylinderGeometry(.016, .016, 2.6, 8), st, 0, 2.13, 0).rotation.z = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const tall = i === 3 ? 1.12 : 1 - i * .015, x = -1 + i * .66, o = new THREE.Group(); o.position.set(x, 2.13 - 1.72 * tall, .06); o.scale.set(1, tall, 1); g.add(o); mesh(o, hang([[1.45, .1, .035, 0], [1.38, .15, .06, .01], [1.08, .2, .1, .03], [.75, .19, .09, .02], [.22, .24, .1, .0]], 5, .1, i * 2 + 1, 40, .16), rub).rotation.y = Math.PI; mesh(o, new THREE.TorusGeometry(.085, .006, 6, 24, Math.PI), bl, 0, 1.45, .0).scale.y = 2.3; const cap = mesh(o, new THREE.SphereGeometry(.098, 22, 14, 0, 6.3, 0, 1.75), rub, 0, 1.625, .0); cap.scale.set(1, 1.18, 1.05); cap.name = 'cap'; for (const s of [-1, 1]) { const h = mesh(o, new THREE.CapsuleGeometry(.038, .26, 5, 12), i === 3 ? bl : rub, s * .235, .93, .05); h.rotation.z = s * .08; h.scale.z = .55; h.name = 'glove'; } } slip(g, 1.0, 1.35, .16); return g;
  }
  const T = G.places, L = [
    { id: 'coat', zone: 'road', ...T.coat, make: coat, tall: 1.6, from: 34, near: 5.5, title: 'A coat on a stake', first: 'A man’s coat, buttoned over a stake, and an enamel basin put on top of it to dry. The enamel has gone in three places. There is a slip of paper pinned to the lining.', then: 'The coat on the stake. It is facing the house now. The slip has something else on it.',
      move(o) { o.g.rotation.y = o.yaw2 ?? o.g.rotation.y + Math.PI; } },
    { id: 'cuttings', zone: 'road', ...T.cuttings, make: cuttings, tall: 1.5, from: 30, near: 5, title: 'Vine cuttings', first: 'Vine cuttings, tied for the stove, with a sack pulled over the top against the wet. There is a slip of paper under the string.', then: 'The cuttings. It has rained on them, and the sack has been pulled straight. The ground round them is trodden flat.', move(o) { o.g.position.add(V(...(T.cuttings.step || [2.4, 0, .8]))); } },
    { id: 'saint', zone: 'church', ...T.saint, make: saint, tall: 1.9, from: 22, near: 4.2, title: 'A saint in a sheet', first: 'A statue, with a sheet tied over it at the neck and at the waist. By the feet there is no telling who. A slip of paper is tucked into the cord.', then: 'The sheet, on the plinth, lying as it fell. There is nothing under it. The cord is still tied, in two places. There is a second slip.', move(o) { o.g.userData.sheet.visible = false; o.g.userData.flat.visible = true; } },
    { id: 'damp', zone: 'ruin', ...T.damp, make: damp, tall: 1.75, from: 14, near: 3, title: 'The damp', first: 'Damp. It has come through in the same place every winter; somebody has written the years beside it, in pencil. A slip of paper is stuck to the wet.', then: 'The damp. It is wider at the bottom than it was.', move(o) { o.g.userData.o.material.map = o.g.userData.T[1]; } },
    { id: 'aprons', zone: 'abattoir', ...T.aprons, make: aprons, tall: 1.75, from: 18, near: 4, title: 'Four aprons', first: 'Four rubber aprons, washed, and the caps and the gloves hung with them. The last one is longer than the others. There is a slip of paper in its pocket.', then: 'Three aprons.', move(o) { o.g.children.at(-2).visible = false; } }];
  const need = (o) => { const Z = ctx.zones[o.zone]; if (o.g || !Z) return; o.g = o.make(); o.g.position.set(...o.at); o.g.rotation.y = o.yaw || 0; o.g.userData.noBatch = true; Z.group.add(o.g); if (o.solid) { o.box = { minX: o.at[0] - o.solid, maxX: o.at[0] + o.solid, minZ: o.at[2] - o.solid, maxZ: o.at[2] + o.solid }; Z.solids.push(o.box); }
    const it = { id: 'seem-' + o.id, type: 'social', object: o.g, get point() { return V(o.g.position.x, 1.2, o.g.position.z); }, radius: 2.5, prompt: '[ E ] LOOK CLOSER', run: () => read(o) }; ctx.zones[o.zone].interactables.push(it); };
  const TWICE = new Set(['coat', 'saint']);
  // the pencil comes later. At the beginning it is only a coat
  const pencil = () => F.has('primo-gone'), NOSLIP = / [^.]*\bslip\b[^.]*\.$/;
  function read(o) {
    if (!pencil()) { ctx.line('(' + (o.moved ? o.then : o.first).replace(NOSLIP, '') + ')'); return; }
    const again = !!o.moved, more = !o.read || again && TWICE.has(o.id) && !o.read2; ctx.line('(' + (again ? o.then : o.first) + ')'); if (!more) return; if (o.read) o.read2 = true; else o.read = true; const i = S.n++; F.add('slip-' + S.n); A()?.mechanicalNoise(.14, 2400, 1.4, .05, 0); ctx.line('(On the slip, in pencil: “' + SAID[i] + '”)');
    ctx.journal({ id: 'the-slips', title: 'Slips of paper', kind: 'evidence', zone: o.zone, description: 'Pinned to things that I had taken, from a way off, for somebody. The same pencil every time. ' + SAID.slice(0, S.n).map((t, j) => `${j + 1}. “${t}”`).join(' ') + (S.n === SAID.length ? ' I have compared the hand with my own. I should not have. I should go and look at the canal.' : '') });
    if (S.n === 1) ctx.truth('There was nobody by the canal. There was a coat on a stake.'); if (S.n === SAID.length) ready();
  }

  // an empty shoe: heel cup, waist, ball, toe; open where the ankle was. k: how high the sides go
  function shoe(k = 1, w = 1) {
    const N = 34, M = 18, P = [], I = [], L = (T, z) => { for (let i = 1; i < T.length; i++) if (z <= T[i][0]) { const [a, b] = [T[i - 1], T[i]], u = (z - a[0]) / (b[0] - a[0]), q = u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * q; } return T[T.length - 1][1]; };
    const HW = [[-.118, .004], [-.108, .024], [-.085, .034], [-.03, .031], [.02, .034], [.08, .044], [.13, .039], [.163, .022], [.178, .003]], HT = [[-.118, .066], [-.03, .058], [.012, .068], [.05, .052], [.12, .038], [.165, .029], [.178, .016]], OP = [[-.118, .55], [-.06, .8], [-.005, .72], [.022, .04], [.03, 0], [.178, 0]];
    for (let i = 0; i <= N; i++) { const u = i / N, z = -.118 + .296 * (u - Math.sin(u * Math.PI * 2) * .1), hw = L(HW, z) * w, h = L(HT, z) * (z < .03 ? k : 1 + (k - 1) * .2), o = L(OP, z), rise = Math.max(0, z - .1) * .16; for (let j = 0; j <= M; j++) { const q = j / M * 2 - 1, s = Math.sign(q) || 1, a = (1 - Math.abs(q)) * (Math.PI / 2 - o); P.push(s * hw * Math.pow(Math.cos(a), .55) * (1 + .1 * Math.sin(a * 2)), .018 + rise + h * Math.pow(Math.max(0, Math.sin(a)), .8), z); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const z = P[(i * (M + 1) + j) * 3 + 2]; if (z < .02 && j === M / 2 - 1 || z < .02 && j === M / 2) continue; const a = i * (M + 1) + j, b = a + M + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const o = new THREE.Shape(), E = []; for (let i = 0; i <= 26; i++) { const z = -.121 + i / 26 * .303; E.push([L(HW, z) * w + .003, z]); } o.moveTo(E[0][0], E[0][1]); E.forEach(([x, z]) => o.lineTo(x, z)); E.reverse().forEach(([x, z]) => o.lineTo(-x, z)); const sole = new THREE.ExtrudeGeometry(o, { depth: .009, bevelEnabled: false }); sole.rotateX(Math.PI / 2); sole.translate(0, .02, 0); { const p = sole.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.max(0, p.getZ(i) - .1) * .16); } const heel = new THREE.CylinderGeometry(.033 * w, .031 * w, .018, 18); heel.scale(1, 1, 1.05); heel.translate(0, .009, -.083); return { g, sole, heel };
  }
  // ---- the bank --------------------------------------------------------------------------------------------------------
  // the lamp is there from the beginning, and off: one more light in a street is a new street, and the picture would stop for it
  const BANK = V(...G.bank), lamp = new THREE.SpotLight(0xe8ecea, 0, 11, .62, .85, 1.3), gore = createGore(THREE); { const c = Math.cos(G.bankYaw), s = Math.sin(G.bankYaw), W = (x, y, z) => V(BANK.x + x * c + z * s, y, BANK.z - x * s + z * c); lamp.position.copy(W(-.9, 3.4, 1.2)); lamp.target.position.copy(W(.4, 0, 0)); ctx.zones.road.group.add(lamp, lamp.target); }
  function ready() {
    if (S.bank) return S.bank; const g = new THREE.Group(); g.position.copy(BANK); g.rotation.y = G.bankYaw; g.userData.noBatch = true; ctx.zones.road.group.add(g); const geo = [shoe(1, 1), shoe(.72, .86), shoe(1.55, 1.04)], M = [0x6b655c, 0x857a6b, 0x5b5650, 0x958d80].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .82, side: THREE.DoubleSide })), shine = new THREE.MeshPhysicalMaterial({ color: 0x120f0e, roughness: .22, clearcoat: .8, side: THREE.DoubleSide }), inn = new THREE.MeshStandardMaterial({ color: 0x0b0a09, roughness: 1 }), lace = new THREE.CapsuleGeometry(.0022, .03, 3, 6);
    const pairs = Array.from({ length: 14 }, (_, i) => { const o = new THREE.Group(), last = i === 13, m = last ? shine : M[i % 4]; const K = geo[last ? 0 : [0, 1, 0, 2][i % 4]]; for (const s of [-1, 1]) { const q = new THREE.Group(); q.position.set(s * .062, 0, 0); q.rotation.y = s * .06 + (rnd() - .5) * .07; if (last && s < 0) q.rotation.z = .06; o.add(q); const put = (geo, m) => { const u = new THREE.Mesh(geo, m); u.castShadow = u.receiveShadow = true; q.add(u); return u; }; put(K.g, m); put(K.sole, inn); put(K.heel, inn); const h = put(new THREE.CircleGeometry(.029, 16), inn.clone()); h.rotation.x = -Math.PI / 2; h.scale.set(.96, 1.75, 1); h.position.set(0, .03, -.05); h.name = 'in'; if (K !== geo[1]) for (let j = 0; j < 4; j++) { const l = put(lace, last ? shine : inn); l.rotation.set(0, (j % 2 ? .35 : -.35), Math.PI / 2); l.position.set(0, .083 - j * .0085, .03 + j * .013); } } o.position.set((i - 6.5) * .34, 0, (rnd() - .5) * .035); g.add(o); return o; });
    // what is in the last ones is not water, and it knows the way
    const run = gore.flood(.5, 1.5, (x, z) => { const u = z + .75, w = .05 + .05 * Math.sin(u * 7 + 1) ** 2 + (u < .5 ? .1 * (1 - Math.abs(u - .25) / .25) : 0), m = Math.abs(x + Math.sin(u * 5) * .04); return m > w ? 1.02 : .06 + u * .55 + m; }, { px: 256, rough: .1 }); run.position.set(2.21, .02, .58); g.add(run); const red = gore.wetMat({ color: 0x5a0404 }); pairs[13].traverse(o => { if (o.name === 'in') { o.material = red; o.position.y = .052; } });
    const it = { id: 'the-shoes', type: 'social', object: g, point: BANK.clone().setY(.4), radius: 3.4, off: () => F.has('shoes-counted'), prompt: '[ E ] COUNT THE SHOES', run: count }; ctx.zones.road.interactables.push(it);
    F.add('shoes-out'); return (S.bank = { g, pairs, geo, run });
  }
  const LINES = [[.8, '(Fourteen pairs, along the bank. The toes are to the water.)'], [5.4, '(Thirteen are dry. They have been dry since 1977.)'], [10.6, '(The last pair is wet. It is still warm inside.)'], [14.6, '(The left heel is worn, on the outside.)']];
  function count() {
    if (S.scene || !ctx.canAct()) return; F.add('shoes-counted'); const B = S.bank, c = Math.cos(G.bankYaw), s = Math.sin(G.bankYaw), W = (x, y, z) => V(BANK.x + x * c + z * s, y, BANK.z - x * s + z * c);
    const Q = S.scene = { t: 0, W, shot: { pos: W(-3.2, .4, -.72), look: W(-2.58, .06, .1), fov: 34, hide: true }, i: 0 }; ctx.block('seeming', true); ctx.open('seeming', () => over(true)); G.shot(Q.shot); A()?.setMuffle?.(true, 1); ctx.anchor.position.copy(W(1.9, 0, -.85)); G.look(Math.atan2(-(BANK.x - ctx.anchor.position.x), -(BANK.z - ctx.anchor.position.z)), -.4); void B;
  }
  function bank(dt) {
    const Q = S.scene; if (!Q) return; Q.t += dt; const t = Q.t, W = Q.W, P = Q.shot; S.tone = 1; lamp.intensity = (t < 17.6 ? 70 : 34) * ss(t, 0, 1.2); S.bank.run.userData.reach(ss(t, 11.4, 17.4)); while (Q.i < LINES.length && t >= LINES[Q.i][0]) { ctx.line(LINES[Q.i][1]); if (Q.i === 2) A()?.mechanicalNoise(1.4, 200, .7, .12, 0); Q.i++; }
    if (t < 10) { const k = ss(t, .4, 9.8), x = -2.7 + k * 4.5; P.pos.copy(W(x - .5, .4, -.72)); P.look.copy(W(x + .12, .06, .1)); }
    else if (t < 17.6) { const k = ss(t, 10, 17.4); if (!Q.cut) { Q.cut = true; G.snap(); } P.pos.copy(W(2.21 - .24, .62 - k * .1, -.52 + k * .08)); P.look.copy(W(2.21, -.08, .06 + k * .14)); P.fov = 30 - 6 * k; }
    else { // from the water. His own legs, and the coat, which is on its stake, which is nearer than it was
      if (!Q.cut2) { Q.cut2 = true; G.snap(); P.hide = false; ctx.anchor.position.copy(W(2.21, 0, -.42)); G.look(Math.atan2(-s0(W), -c0(W)), -.2); const o = L[0]; need(o); if (o.g) { const q = W(1.05, 0, -2.3); o.g.position.copy(q); o.g.rotation.y = Math.atan2(P.pos.x - q.x, P.pos.z - q.z); const w = W(2.5, 0, 2.9); o.g.rotation.y = Math.atan2(w.x - q.x, w.z - q.z); if (o.box) Object.assign(o.box, { minX: q.x - .2, maxX: q.x + .2, minZ: q.z - .2, maxZ: q.z + .2 }); } }
      const k = ss(t, 17.6, 24); P.pos.copy(W(2.5, 1.05, 2.9 - k * .45)); P.look.copy(W(1.75, .98, -.6)); P.fov = 38; }
    if (t > 23.4) over(false);
  }
  const s0 = (W) => W(0, 0, 1).x - W(0, 0, 0).x, c0 = (W) => W(0, 0, 1).z - W(0, 0, 0).z;
  function over(cut) { const Q = S.scene; if (!Q) return; S.scene = null; S.tone = 0; lamp.intensity = 0; G.unshot(Q.shot); ctx.close('seeming'); ctx.block('seeming', false); A()?.setMuffle?.(false, 1.2); if (!cut) { G.black(); ctx.journal({ id: 'the-shoes', title: 'Fourteen pairs', kind: 'evidence', zone: 'road', description: 'Along the bank of the canal, the toes to the water. Thirteen are dry and out of fashion. The last pair is wet, and warm, and the left heel is worn on the outside. I have looked at the soles of my own.' }); ctx.truth('There are fourteen pairs of shoes on the bank of the canal, and the last ones were warm.'); } }

  // ---- every frame -----------------------------------------------------------------------------------------------------
  const _e = V(), _d = V(); let slow = 1;
  function tick(dt) {
    if (!ctx.running) return; if (S.scene) { bank(dt); return; } if ((slow += dt) > .5) { slow = 0; for (const o of L) if (o.zone === ctx.zone && (!o.when || F.has(o.when))) { need(o); const q = o.g && (o.slip ||= o.g.getObjectByName('slip')); if (q) q.visible = pencil(); } }
    ctx.camera.getWorldPosition(_e); ctx.camera.getWorldDirection(_d); let k = 0;
    for (const o of L) { if (!o.g || o.zone !== ctx.zone) continue; const p = o.g.position, dx = p.x - _e.x, dz = p.z - _e.z, d = Math.hypot(dx, dz), at = (dx * _d.x + dz * _d.z) / Math.max(.1, d); if (d < o.near) { o.known = true; o.off = 0; continue; }
      if (!o.known && d < o.from && at > .93 && !G.busy()) { o.look = (o.look || 0) + dt; k = Math.max(k, ss(o.look, .15, 1.6)); if (o.look > .5 && !o.met) { o.met = true; A()?.setMuffle?.(true, 1.4); S.muf = true; ctx.scare(.05); } }
      // he has been, he has read it, and he is somewhere else
      if (o.read && !o.moved && (d > 13 && at < .2 || d > 26)) { o.off = (o.off || 0) + dt; if (o.off > 6) { o.moved = true; o.move(o); if (o.box) { const q = o.g.position; Object.assign(o.box, { minX: q.x - o.solid, maxX: q.x + o.solid, minZ: q.z - o.solid, maxZ: q.z + o.solid }); } } } }
    if (S.muf && k < .02) { S.muf = false; A()?.setMuffle?.(false, .9); } S.k += (k - S.k) * Math.min(1, dt * 2.2); if (S.k < .003) S.k = 0;
  }
  // coarse, for as long as it is a person
  return { S, L, lamp, SAID, ready, tick, need, read, tone: () => S.scene ? 1 : S.k * .7, grain: () => S.k, cut: () => !!S.scene, onEnterZone(z) { for (const o of L) if (o.read && !o.moved && o.zone !== z) { o.moved = true; if (o.g) o.move(o); } if (S.muf) { S.muf = false; A()?.setMuffle?.(false, .5); } S.k = 0; }, comeTo() { over(true); S.k = 0; if (S.muf) { S.muf = false; A()?.setMuffle?.(false, .3); } } };
}
