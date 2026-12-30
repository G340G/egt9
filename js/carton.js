// =============================================================================
// EPISTASSI — THE CARTON (egt9)
// BIANCO, a brand of milk. A little house upside down, with its roof where the bottom should be, a maze printed on the lid, and a straw standing in
// the middle of the maze. Because of the roof it cannot be put down: somebody has to hold it until it is empty, or push it
// into the earth. It goes round the table once, and then Il Primo gets up.
//
//   round()    the round. The straw sounds a semitone higher for every mouthful; an octave up it is empty, and it sucks air.
//              They look at the hands of whoever is holding it. Tobia tunes pianos: he is the only one who can
//              hear how much is left, and who has only pretended to drink
//   holding    nobody else will take it, and there is nowhere in the house it will stand
//   the earth  by the rope in the ditch, where the white tops in the reeds turn out not to be field markers
// It is only milk. Nobody in the house is ever told anything else, and neither is the player.
// =============================================================================
const SHE = ['ines', 'anna', 'marta', 'livia', 'widow'];
const STEP = ['where it started', 'a semitone up', 'a tone up', 'a minor third up', 'a third up', 'a fourth up', 'neither one thing nor the other: half-way', 'a fifth up', 'a minor sixth up', 'a sixth up', 'a seventh up', 'one semitone short of the octave', 'the octave'];
export function createCarton(ctx, G) {
  const { THREE } = ctx, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), F = ctx.flags, FULL = 12;
  const S = { at: null, on: null, used: 4,   /* somebody has been at it already */ done: false, endAt: 1e9, loser: null, stood: null, asked: new Set(), planted: [], drop: null, heldAt: 0, seen: 0, offered: false };
  const X = () => ctx.society?.ext, nm = (k) => X()?.nm(k) || k, UP = (k) => nm(k).toUpperCase(), he = (k) => SHE.includes(k) ? 'she' : 'he', his = (k) => SHE.includes(k) ? 'her' : 'his', here = (k) => ctx.mortality.here(k), cap = (s) => s[0].toUpperCase() + s.slice(1);
  const rite = () => ctx.emptying?.RITE || {}, TP = () => ctx.emptying?._tp?.(), line = (t) => ctx.line(t, 3);

  // ---- the thing ----------------------------------------------------------------------------------------------
  const W = .076, H = .07, PT = .068, LID = 256;
  // the maze is one line that turns inwards; it has no wrong turning. From the front edge to the straw
  const PATH = (() => { const p = [[128, 250], [128, 226], [24, 226], [24, 24], [232, 24], [232, 196], [58, 196], [58, 58], [198, 58], [198, 164], [92, 164], [92, 92], [164, 92], [164, 130], [128, 130]], L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, L, all: L[L.length - 1] }; })();
  function drawLid(c, k = 0, old = false) {
    c.fillStyle = old ? '#cfc9b6' : '#f1f0ea'; c.fillRect(0, 0, LID, LID); c.lineCap = 'butt'; c.lineJoin = 'miter';
    c.strokeStyle = old ? '#8d8a80' : '#28344a'; c.lineWidth = 5; c.strokeRect(7, 7, LID - 14, LID - 14);
    c.beginPath(); for (const w of [[[7, 243], [112, 243]], [[41, 209], [41, 41], [215, 41], [215, 179], [75, 179], [75, 75], [181, 75], [181, 147], [109, 147], [109, 109], [147, 109]], [[41, 209], [249, 209]], [[144, 243], [249, 243]]]) w.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    if (k > 0) { const D = Math.min(1, k) * PATH.all; c.strokeStyle = old ? '#4a2a1c' : '#8c0f0c'; c.lineWidth = old ? 7 : 9; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...PATH.p[0]);
      let e = PATH.p[0]; for (let i = 1; i < PATH.p.length; i++) { const a = PATH.p[i - 1], b = PATH.p[i], l = PATH.L[i] - PATH.L[i - 1], u = Math.min(1, (D - PATH.L[i - 1]) / l); if (u <= 0) break; e = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; c.lineTo(...e); } c.stroke();
      if (!old && k < 1) { c.fillStyle = '#7a0a08'; c.beginPath(); c.arc(e[0], e[1], 9, 0, 7); c.fill(); } }
    c.fillStyle = old ? '#5d574a' : '#dcdad2'; c.beginPath(); c.arc(128, 128, 11, 0, 7); c.fill();
  }
  function drawSide(c, old) {
    c.fillStyle = old ? '#cbc4b0' : '#f3f2ec'; c.fillRect(0, 0, 256, 236); const ink = old ? '#9a988f' : '#28344a'; c.fillStyle = ink; c.textAlign = 'center';
    c.font = '700 52px "Helvetica Neue", Arial, sans-serif'; c.fillText('BIANCO', 128, 92); c.fillRect(20, 108, 216, 3);
    c.font = '500 17px "Helvetica Neue", Arial, sans-serif'; c.fillText('LATTE INTERO  U.H.T.', 128, 134); c.font = '400 13px "Helvetica Neue", Arial, sans-serif'; c.fillText('200 ml      NON POGGIARE', 128, 156); c.fillText('ingredienti: bianco.', 128, 176);
    c.font = '700 15px "IBM Plex Mono", monospace'; c.fillText('SCAD. 05 GEN 06  03:17', 128, 214);   // the same on all of them, however long they have been out in the fog
    // the drop, on the front edge of the lid
    c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.moveTo(128, 6); c.bezierCurveTo(140, 26, 142, 34, 128, 36); c.bezierCurveTo(114, 34, 116, 26, 128, 6); c.stroke();
  }
  const MATS = {};
  function mats(old) {
    if (MATS[old]) return MATS[old]; const side = ctx.canvasTex(256, 236, (c) => drawSide(c, old)), cv = document.createElement('canvas'); cv.width = cv.height = LID; const cx = cv.getContext('2d'); drawLid(cx, old ? 1 : 0, old);
    const top = new THREE.CanvasTexture(cv); top.colorSpace = THREE.SRGBColorSpace; top.anisotropy = 8; const M = (map) => new THREE.MeshStandardMaterial({ map, roughness: old ? .95 : .5, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: old ? .1 : .05 });
    return MATS[old] = { side: M(side), top: M(top), tex: top, cx, tip: new THREE.MeshStandardMaterial({ color: old ? 0xb6ae98 : 0xefeee8, roughness: old ? .95 : .5, flatShading: true }), roof: new THREE.MeshStandardMaterial({ color: old ? 0x7d7a72 : 0x3a4a66, roughness: old ? .95 : .5, flatShading: true, side: THREE.DoubleSide }), straw: new THREE.MeshStandardMaterial({ color: old ? 0xbdb6a2 : 0xf4f3ef, roughness: .45 }) };
  }
  function build(old = false) {   // the origin is the middle of the box: where a hand is round it
    const m = mats(old), g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(W, H, W), [m.side, m.side, m.top, m.tip, m.side, m.side]); g.add(b);
    // the roof of an ordinary milk carton, at the wrong end: two slopes, the gussets folded in between them, and the crimped ridge
    const w = W / 2, E = .0025, F1 = PT - .017, t = [], tri = (...p) => p.forEach(q => t.push(...q)), A = [-w, 0, w], B = [w, 0, w], C = [w, 0, -w], D = [-w, 0, -w], a = [-w, -F1, E], b2 = [w, -F1, E], c = [w, -F1, -E], d = [-w, -F1, -E];
    tri(A, a, B, B, a, b2, C, c, D, D, c, d); for (const [s, p, q, r, u] of [[1, B, C, b2, c], [-1, D, A, d, a]]) { const i = [s * w * .42, -F1 * .62, 0], f = [s * w * .55, -F1, 0]; tri(p, i, q, p, r, i, q, i, u, r, f, i, u, i, f); }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(t, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(t.length / 3 * 2), 2)); rg.computeVertexNormals(); const roof = new THREE.Mesh(rg, m.roof); roof.position.y = -H / 2; g.add(roof);
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(W, .018, .005), m.tip); ridge.position.y = -H / 2 - F1 - .008; g.add(ridge);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(.0028, .0028, .13, 10), m.straw); s.position.set(0, H / 2 + .045, 0); g.add(s);
    const bite = new THREE.Mesh(new THREE.BoxGeometry(.0072, .012, .0014), m.straw); bite.position.set(0, H / 2 + .113, 0); g.add(bite);   // bitten flat at the end
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.userData.noBatch = true; } }); return g;
  }
  const mesh = () => S.mesh || (S.mesh = build());
  const put = (parent, p) => { const m = mesh(); if (m.parent !== parent) { m.parent?.remove(m); parent.add(m); } if (p) m.position.copy(p); m.visible = true; return m; };

  // the note in the straw: an open pipe over what is left of the milk
  function sip(n, pretend = false) {
    const A = ctx.audio; if (!A?.ctx) return; const f0 = 233.08 * Math.pow(2, S.used / 12), f1 = 233.08 * Math.pow(2, Math.min(FULL, S.used + (pretend ? 0 : n)) / 12);
    A.mechanicalTone(f0, f1, .9 + n * .25, 'sine', .05, 0); A.mechanicalTone(f0 * 2.01, f1 * 2.01, .8 + n * .25, 'triangle', .008, 0); if (!pretend) A.mechanicalNoise(.5 + n * .25, 700, 1.4, .025, 0);
  }
  function air() { const A = ctx.audio; if (!A?.ctx) return; for (let i = 0; i < 9; i++) ctx.after(i * .13 + Math.random() * .05, () => A.mechanicalNoise(.09, 1100 + Math.random() * 1500, 5, .13, 0), 'milk'); }

  // ---- hands ---------------------------------------------------------------------------------------------------
  // One hand round the body of the box, from the outside: the palm against the side, the fingers along the front, the thumb
  // behind. C: the middle of the box; f: where the body faces; out: from the box towards the hand
  const HB = new THREE.Matrix4(), HQ = new THREE.Quaternion(), UPV = V(0, 1, 0), RT = V(1, 0, 0);
  function clasp(P, i, C, f, out, dt, w = 1) {
    const A = P.arms[i], d = f.clone().multiplyScalar(.86).addScaledVector(out, -.2).add(V(0, .3, 0)).normalize(), z = out.clone().addScaledVector(d, -out.dot(d)).normalize(), y = d.clone().negate(), x = V().crossVectors(y, z);
    const wrist = C.clone().addScaledVector(out, W / 2 + .017).addScaledVector(d, -.074).add(V(0, -.012, 0));
    G.reach(P, i, wrist, out.clone().multiplyScalar(.55).add(V(0, -.9, 0)).addScaledVector(f, -.25), w); A.sh.updateWorldMatrix(true, true);
    HQ.setFromRotationMatrix(HB.makeBasis(x, y, z)); A.wr.quaternion.slerp(A.wr.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(HQ), w); A.wr.updateMatrixWorld(true); G.pose(A.H, 'box', 1, dt, A.sd);
  }
  const lateral = (P, i, f) => { const lat = V(f.z, 0, -f.x); return lat.multiplyScalar(Math.sign(P.arms[i].sh.getWorldPosition(V()).sub(P.head.getWorldPosition(V())).dot(lat)) || 1); };
  const turned = (f, tilt = 0) => new THREE.Quaternion().setFromAxisAngle(UPV, Math.atan2(f.x, f.z)).multiply(new THREE.Quaternion().setFromAxisAngle(RT, -tilt));
  const soft = (x) => x * x * (3 - 2 * x), fwd = (n) => { const q = n.object.getWorldQuaternion(new THREE.Quaternion()); return V(0, 0, 1).applyQuaternion(q).setY(0).normalize(); };
  // where the box is when the end of the straw is between the lips
  const atLips = (P, f) => (P.mouth || P.head).getWorldPosition(V()).add(V(0, -H / 2 - .114, 0)).addScaledVector(f, .014);
  // Tobia. It is in his hand while it goes round, and while he plants it; for the rest of the night it is inside his coat.
  // Called by emptying.js after his body has been posed, only while it is he who has it
  const shown = () => !!S.on || ctx.elapsed < (S.outUntil || 0);
  function carry(P, dt) {
    if (S.at !== 'tobia' || !P?.arms) return; if (!shown()) { S.ease = S.lift = 0; if (S.mesh) S.mesh.visible = false; return; }
    const k = S.ease = Math.min(1, (S.ease || 0) + dt * 2.2); S.lift = (S.lift || 0) + ((S.up || 0) - (S.lift || 0)) * Math.min(1, dt * 4); const up = soft(Math.min(1, S.lift));
    P.root.updateMatrixWorld(true); const y = P.root.rotation.y, f = V(Math.sin(y), 0, Math.cos(y)), out = lateral(P, 1, f);
    const C = P.arms[1].sh.getWorldPosition(V()).addScaledVector(f, .34).addScaledVector(out, -.1).add(V(0, -.24, 0)).lerp(atLips(P, f), up);
    clasp(P, 1, C, f, out, dt, soft(k)); const m = put(ctx.scene, C); m.quaternion.copy(turned(f, .09 * up)); m.visible = P.root.visible;
  }
  // one of them: at rest over the edge of the table; up to the lips, slowly, the head coming down to meet it
  function drinkPose(n) {
    G.override(n, (P, t, dt) => { const d = dt || .016, R = S.on, u = R?.k === S.at && R.t > .5 && R.t < 2.7 ? 1 : 0; P._mk = Math.max(0, Math.min(1, (P._mk || 0) + (u ? 1 : -1) * d * 1.7)); const k = soft(P._mk), f = fwd(n), out = lateral(P, 0, f);
      P.head.rotation.x += .14 * k; P.head.updateWorldMatrix(true, true);
      const rest = n.object.getWorldPosition(V()).addScaledVector(f, .36).addScaledVector(out, .06); rest.y = ctx.seats.topY + .17; const C = rest.lerp(atLips(P, f), k);
      clasp(P, 0, C, f, out, d, 1); P._milk = C; P._milkTilt = .09 * k; });
  }
  const undrink = (n) => { if (n?.rig) { delete n.rig._mk; delete n.rig._milk; G.release(n); } };

  // ---- the round -----------------------------------------------------------------------------------------------
  const DRINKS = { gabri: 2, franco: 3, walter: 1, marta: 1, sergio: 2, pino: 2, livia: 0, dario: 2, ines: 0, anna: 1, ottavio: 2 };
  const seated = () => (X()?.present?.() || []).filter(p => p.key !== 'primo' && p.npc.seated && p.npc.rig && DRINKS[p.key] !== undefined && here(p.key) && Math.abs(p.npc.object.position.x - ctx.seats.top[0]) < 1.3 && Math.abs(p.npc.object.position.z - ctx.seats.top[1]) < 3.1);
  // 'busy' while it goes round, 'done' when it has stopped on somebody
  function round() {
    if (S.done) return ctx.elapsed > S.endAt ? 'done' : 'busy'; if (S.on) return 'busy';
    const T = ctx.seats, all = T ? seated() : []; if (!T || all.length < 3) { S.done = true; S.endAt = 0; return 'done'; }
    const first = all.find(p => p.key === 'gabri') || all.find(p => p.key === 'pino') || all[0], liar = all.find(p => DRINKS[p.key] === 0 && p !== first), rest = all.filter(p => p !== first && p !== liar), pick = [first];
    while (pick.length < (liar ? 2 : 3) && rest.length) pick.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]); if (liar) pick.push(liar);
    const a = (p) => { const o = p.npc.object.position; return Math.atan2(o.x - T.top[0], o.z - T.top[1]); }, a0 = a(first); pick.sort((p, q) => ((a(p) - a0 + 7) % 6.2832) - ((a(q) - a0 + 7) % 6.2832));
    S.on = { who: [...pick.map(p => p.key), 'tobia'], i: -1, t: 0, next: 5.2, k: null, liars: [], faked: 0, lap: 0, wait: 0 }; S.things = things(); ctx.open('milk', abandon); ctx.clearLines();
    const g = first.key, his1 = g !== 'gabri' && here('gabri') && X()?.present?.().some(p => p.key === 'gabri'); line(`(${his1 ? 'Gabri takes a carton of milk out of the fridge and puts it into ' + nm(g) + '’s hand' : nm(g) + ' has a carton of milk from the fridge'}. There is no putting it down: the roof is at the bottom. ${cap(he(g))} drinks.)`);
    if (g === 'gabri' || his1) line('GABRI: Whoever it runs out on. That’s all it is.'); S.at = g; ctx.truth('A carton of milk went round the table. It cannot be put down.'); return 'busy';
  }
  const near = () => { const T = ctx.seats, p = ctx.anchor.position; return ctx.zone === 'home' && Math.hypot(p.x - T.top[0], p.z - T.top[1]) < 5.2; };
  function turn() {
    const R = S.on; R.i++; const k = R.who[R.i % R.who.length]; R.of = R.k; R.k = k; R.t = 0; R.drank = false;
    if (k !== 'tobia') { const n = ctx.person(k); if (!n || !here(k) || !n.seated) { R.who = R.who.filter(q => q !== k); R.i--; R.next = .1; if (R.who.filter(q => q !== 'tobia').length < 2) finish(null); return; }
      S.at = k; drinkPose(n); R.of = k; R.next = 3.3; if (near() && R.i < R.who.length) { ctx.block('milk', true); lens(n); } else { unlens(); if (near()) ctx.attend?.(() => n.rig.head.getWorldPosition(V()), { dur: 2.6, strength: .5, tag: 'milk' }); } ctx.audio?.mechanicalNoise(.12, 700, 1.2, .03, 0); return; }
    if (!near() || !ctx.canAct()) { unlens(); if (near() && R.wait < 8) { R.wait += .5; R.i--; R.k = null; R.next = .5; return; } R.next = 1.2; R.drank = true; if (!R.passed) { R.passed = true; line('(It goes past where you would have been.)'); } return; }
    R.wait = 0; unlens(); S.at = 'tobia'; S.ease = .4; S.up = .35; R.next = 1e9; R.lap++; if (!S.drop) blood(() => ask()); else ctx.after(1, ask, 'milk');
  }
  // what stands on the cloth, once, as boxes: a ray through the whole house costs a tenth of a second
  function things() {
    const T = ctx.seats, L = [], b = new THREE.Box3(), c = V(), z = V(), who = new Set(ctx.present().map(n => n.object));
    (function walk(o) { if (who.has(o) || !o.visible) return;
      if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.material?.transparent) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); b.getCenter(c); b.getSize(z); if (Math.max(z.x, z.y, z.z) < .6 && Math.abs(c.x - T.top[0]) < 1.1 && Math.abs(c.z - T.top[1]) < 2.6 && b.max.y > T.topY + .14 && b.max.y < 2) L.push(b.clone()); }
      o.children.forEach(walk); })(ctx.zones.home.group); return L;
  }
  function lens(n) {   // close, from across the cloth: the face, the straw, and the others past his shoulder
    const T = TP(); if (!T || S.shot && T.shot !== S.shot) return; const f = fwd(n), lat = V(f.z, 0, -f.x), h = n.rig.head.getWorldPosition(V()), s = S.side = -(S.side || 1), look = h.clone().addScaledVector(f, .08).add(V(0, -.06, 0));
    // not from behind the wine: the first place from which nothing on the table is in front of the face, or of the milk
    const people = ctx.present().filter(o => o !== n && o.rig).map(o => { const c = o.rig.head.getWorldPosition(V()); return new THREE.Box3(V(c.x - .24, 0, c.z - .24), V(c.x + .24, c.y + .16, c.z + .24)); }), all = [...S.things, ...people], ray = new THREE.Ray(), hit = V(), low = look.clone().add(V(0, -.16, 0));
    const open = (p) => !all.some(b => b.containsPoint(p)) && [look, low.clone().addScaledVector(lat, .12), low.clone().addScaledVector(lat, -.12)].every(q => { const L = q.distanceTo(p); ray.set(p, q.clone().sub(p).normalize()); return !all.some(b => ray.intersectBox(b, hit) && hit.distanceTo(p) < L - .05); });
    const at = (a, b, y) => h.clone().addScaledVector(f, a).addScaledVector(lat, b * s).add(V(0, y, 0)), P = [at(.8, .34, .2), at(.8, -.34, .2), at(.62, .3, .22), at(.62, -.3, .22), at(.5, .5, .2), at(.5, -.5, .2)];
    S.shot = T.shot = { pos: P.find(open) || at(.75, .2, .45), look, fov: 42, hide: false };
  }
  const unlens = () => { const T = TP(); if (T && S.shot && T.shot === S.shot) { T.shot = null; T.snap = true; } S.shot = null; ctx.block('milk', false); };
  function drink(k, n) {   // true if that was the last of it
    const left = FULL - S.used; sip(n, !n); if (!n) return false; S.used = Math.min(FULL, S.used + n); return n >= left;
  }
  function ask() {
    const R = S.on; if (!R || S.at !== 'tobia') return; const left = FULL - S.used, L = R.liars.filter(k => here(k) && ctx.person(k)?.seated), liar = L[L.length - 1];
    const how = left <= 1 ? 'There is a mouthful.' : left <= 3 ? 'Two or three mouthfuls, no more.' : left <= 6 ? 'Less than half.' : 'There is plenty.';
    const O = [['A mouthful.', () => after(1)], ['A long one.', () => after(3)], ['Only pretend.', () => { R.faked++; const seen = R.faked > 1 || Math.random() < .25, w = R.who.find(k => k === 'walter') || R.who.find(k => k !== 'tobia'); sip(0, true);
      if (!seen) { line('(You move your throat. Nobody looks. The straw is already bitten flat.)'); R.next = 2.4; R.t = 0; return; }
      line(`${UP(w)}: It hasn’t gone down.`); ctx.affect(w, { g: .7 }, 'You pretended to drink, at the table, and were seen.'); ctx.after(2.4, () => after(2), 'milk'); }]];
    if (liar && !S.called) O.push([`“${nm(liar)} didn’t drink.”`, () => { S.called = liar; R.liars = []; line(`(The note has not moved. ${nm(liar)} takes it from you, drinks twice, and gives it back.)`); ctx.affect(liar, { g: 1.6, t: -.8 }, 'You said in front of everybody that she only pretended to drink.'); ctx.truth(`You told the table that ${nm(liar)} had not drunk.`); if (drink(liar, Math.min(2, left))) { S.at = liar; return finish(liar); } ctx.after(5, ask, 'milk'); }]);
    ctx.offer('THE MILK', `(The straw hums against your lip. ${cap(STEP[S.used])}. ${how}${liar && !S.called ? ' It was the same note before ' + nm(liar) + ' had it.' : ''})`, O, { timeout: 16, onTimeout: () => after(1), leave: () => after(1) });
  }
  function after(n) { const R = S.on; if (!R || S.at !== 'tobia') return; S.up = 1; if (drink('tobia', n)) return ctx.after(1.1, () => finish('tobia'), 'milk'); R.t = 0; R.next = 2.2; F.add('drank-the-milk'); if (!S.tasted) { S.tasted = true; line('(It is only milk. It tastes of pennies. That is you.)'); } }
  function finish(k, quiet = false) {
    const R = S.on; if (!R) return; for (const q of R.who) if (q !== 'tobia') undrink(ctx.person(q)); S.on = null; unlens(); S.done = true; S.loser = k; S.outUntil = ctx.elapsed + 7; if (k && k !== 'tobia') { const n = ctx.person(k); if (n?.rig && n.seated) drinkPose(n); } S.up = 0; S.endAt = ctx.elapsed + 9; S.heldAt = ctx.elapsed; ctx.close('milk');
    if (!k) { S.at = null; S.endAt = 0; if (S.mesh) S.mesh.visible = false; return; }
    F.add('milk-round'); S.at = k; if (quiet) { S.endAt = ctx.elapsed; return; }
    air();
    if (k === 'tobia') { line('(The straw sucks air. They let it finish. They all look at your hands.)'); line('(You look for somewhere to put it down.)'); ctx.after(6.4, () => line('(You put it inside your coat. It is cold against you.)'), 'milk-after'); ctx.truth('The milk ran out on you.'); for (const p of ctx.present()) ctx.affect(ctx.keyOf(p), { f: .25 }); ctx.toast('IT WILL NOT STAND.'); }
    else { line(`(The straw sucks air. They all look at ${nm(k)}’s hands.)`); ctx.truth(`The milk ran out on ${nm(k)}.`); }
  }
  const undrop = () => { if (S.drop && !S.drop.over) { S.drop.over = true; ctx.audio?.setMuffle?.(false, .3); } };
  // he has gone out in the middle of it: it goes on without him, and has stopped on somebody by the time he comes back
  function without() { const R = S.on; undrop(); ctx.cancel('milk'); finish(R.who.filter(k => k !== 'tobia' && here(k) && ctx.person(k)?.seated).pop() || null, true); }
  function abandon() { undrop(); ctx.close('milk'); ctx.cancel('milk'); const R = S.on; if (R) for (const q of R.who) if (q !== 'tobia') undrink(ctx.person(q)); unlens(); S.on = null; S.done = true; S.endAt = 0; S.up = 0; if (S.at !== 'tobia') { S.at = null; if (S.mesh) S.mesh.visible = false; } ctx.block('milk', false); }

  // a drop from his nose on the front edge of the lid. It takes every turn there is, and there is no wrong one
  function blood(then) {
    S.drop = { t: -.9, then }; ctx.block('milk', true); const T = TP(); S.up = .35; ctx.audio?.setMuffle?.(true, .5);
    S.shot = { pos: V(), look: V(), fov: 26, hide: false }; if (T) T.shot = S.shot;
  }
  function dropTick(dt) {
    const D = S.drop; if (!D || D.over) return; D.t += dt; const M = mats(false), k = D.t < 0 ? 0 : Math.min(1, .004 + (D.t / 7.5) ** .92), m = mesh(); S.up = .35;
    if (D.t >= 0 && !D.fell) { D.fell = true; ctx.audio?.mechanicalTone(900, 320, .07, 'sine', .07, 0); }
    if (D.t >= 0 && k !== D.k) { D.k = k; drawLid(M.cx, k); M.tex.needsUpdate = true; }
    if (S.shot && D.t < 90) { const y = m.rotation.y; S.shot.look.copy(m.position).add(V(0, H / 2, 0)); S.shot.pos.copy(S.shot.look).add(V(-Math.sin(y) * .1, .27, -Math.cos(y) * .1)); }
    if (D.t > 8.6) { D.over = true; unlens(); ctx.block('milk', false); ctx.audio?.setMuffle?.(false, .8); F.add('milk-blood'); line('(They have all seen it go in. Nobody says anything.)'); ctx.truth('A drop from your nose went the whole way round the lid and down the straw, and they watched it.'); D.then?.(); }
  }

  // ---- afterwards: it is in somebody's hand ----------------------------------------------------------------------
  function take(from) { S.at = 'tobia'; S.ease = 0; S.up = 0; S.heldAt = ctx.elapsed; S.floor && (S.floor.off(), S.floor = null); if (from) line(`(It is warm where ${his(from)} hand was.)`); }
  const NO = { ines: 'INES: Not in here. Take it out.', anna: 'ANNA: I have my hands in the flour. (She does not have her hands in the flour.)', walter: 'WALTER: It was you it stopped on. I didn’t make it.', franco: 'FRANCO: I’d have to put it somewhere. (He looks at the floor, all of it.) No.', gabri: 'GABRI: It’s empty. What would I do with an empty one?', dario: 'DARIO: He never let anybody take his from him either.', pino: 'PINO: (He puts both hands in his pockets.) I’m driving.',
    marta: 'MARTA: Hold still. No, keep it. Hold still.', sergio: 'SERGIO: I had one of those in the car. When I was six. (He goes back to his plate.)', livia: '(Livia closes your fingers round it, one at a time, and pats them.)', ottavio: 'OTTAVIO: I can hear it from here, you know. It’s the only thing in this house I can.' };
  // talking to one of them while he is holding it: the first time, he tries to give it away
  function intercept(item) {
    if (S.at !== 'tobia' || S.on || item?.type !== 'npc' || !ctx.canAct()) return false; const k = ctx.keyOf(item); if (!NO[k] || S.asked.has(k) || S.asked.size >= 4) return false; S.asked.add(k);
    line(NO[k]); ctx.affect(k, { f: .2 }); if (S.asked.size === 4) { ctx.after(5, () => line('(Nobody is going to take it. You have it.)'), 'milk-after'); } return true;
  }
  const DOWN = { fridge: ['[ E ] PUT IT BACK', '(There was a glass on the shelf, for standing it in. Somebody has washed the glass, and put it away, and it is not with the others.)'], kitchen: ['[ E ] PUT IT DOWN', '(You stand it on the board. It leans, and rolls round its own point to the edge, slowly, the whole room listening to it. You catch it.)'] };
  function spots() {
    const Z = ctx.zones.home; if (!Z || S.spots) return; S.spots = true;
    for (const [id, at] of [['fridge', V(-6.0, 1.05, -8.1)], ['kitchen', V(-8.0, 1, -6.2)]]) { const o = new THREE.Object3D(); o.position.copy(at); Z.group.add(o); const it = { id: 'milk-' + id, type: 'social', object: o, point: at.clone(), radius: 1.9, get prompt() { return S.at === 'tobia' && !S.on && !it.tried ? DOWN[id][0] : id === 'fridge' && !S.done ? '[ E ] THE MILK' : ''; }, off: () => !it.prompt, run: () => {
      if (S.at === 'tobia') { it.tried = true; line(DOWN[id][1]); if (id === 'kitchen') { ctx.audio?.mechanicalNoise(1.1, 420, 3, .05, 0); } return; }
      if (id === 'fridge' && !S.done) line('(BIANCO. Milk. The roof is at the bottom, so it stands in a glass. On the lid, a maze with one way to go. It is Gabri’s.)'); } }; Z.interactables.push(it); }
    const g = G.fridge(); if (g) { const m = S.shelf = build(); m.position.set(-.14, .6, .16); m.rotation.y = .5; g.add(m); const glass = new THREE.Mesh(new THREE.CylinderGeometry(.047, .038, .12, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xdfe8ea, transparent: true, opacity: .32, roughness: .08, side: THREE.DoubleSide, depthWrite: false })); glass.position.set(-.14, .515, .16); g.add(glass); S.glass = glass; }
  }

  // ---- the earth --------------------------------------------------------------------------------------------------
  function field() {
    const r = rite(); if (S.field || !r.ropeSpot) return; S.field = true; const P = r.ropeSpot, Z = ctx.zones.road, g = new THREE.Group(); Z.group.add(g); let s = 11; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    // twelve along the bank among the reeds, sunk to the neck, and one pushed down over the top of the stake
    for (let i = 0; i < 12; i++) { const m = build(true); m.position.set(P.x - 1.6 - (i % 6) * .56 - rnd() * .26, -.012 + rnd() * .022, P.z + .42 + (i > 5 ? .55 : 0) + rnd() * .2); m.rotation.set((rnd() - .5) * .3, rnd() * 6, (rnd() - .5) * .3); g.add(m); S.planted.push(m); }
    if (r.ropeCap) { const m = build(true); r.ropeCap.updateWorldMatrix(true, false); r.ropeCap.getWorldPosition(m.position).y += .03; r.ropeCap.getWorldQuaternion(m.quaternion); g.add(m); r.ropeCap.visible = false; S.planted.push(m); }
    const at = V(P.x - 2.9, .1, P.z + 1.2), o = new THREE.Object3D(); o.position.copy(at); g.add(o); S.hole = V(P.x - 2.5, 0, P.z + 1.55);
    const it = { id: 'milk-earth', type: 'social', object: o, point: at, radius: 2.6, get prompt() { return S.at === 'tobia' ? '[ E ] THE EARTH' : '[ E ] THE WHITE ONES'; }, run: () => S.at === 'tobia' ? stake() : line(F.has('milk-staked') ? '(Fourteen. Yours is the clean one.)' : S.done ? '(They are not markers. BIANCO, and BIANCO, and BIANCO, up to the neck in the bank, with their straws up.)' : '(Field markers, white-topped. Somebody has used a great many of them, and all in one place.)') };
    Z.interactables.push(it);
  }
  function plant(k) { const m = S.mesh || build(); S.at = null; m.parent?.remove(m); ctx.zones.road.group.add(m); m.position.copy(S.hole); m.position.y = -.005; m.rotation.set(.03, .4, -.04); m.visible = true; m.traverse(o => { o.frustumCulled = true; }); S.mesh = m; S.planted.push(m); F.add('milk-staked'); if (k !== 'tobia') F.add('milk-staked-by-' + k); }
  function pipes() {   // the wind across fourteen straws. Thirteen of them are in tune
    const A = ctx.audio; if (!A?.ctx) return; const f = [116.54, 233.08, 349.23, 466.16, 587.33, 698.46]; f.forEach((q, i) => A.mechanicalTone(q, q, 7.5, 'sine', .016 - i * .0016, (i % 2 ? .4 : -.4))); ctx.after(2.6, () => A.mechanicalTone(480, 480, 5, 'sine', .015, .1), 'milk-after');
  }
  function stake() {
    if (S.busy || !ctx.canAct()) return; S.busy = true; S.outUntil = ctx.elapsed + 3; S.up = 0; ctx.block('milk', true); const T = TP(); if (T) T.reachUntil = ctx.emptying._now() + 1.6; mats(false).side.emissiveIntensity = mats(false).top.emissiveIntensity = .34; mats(true).side.emissiveIntensity = mats(true).top.emissiveIntensity = .22;
    if (T) S.shot = T.shot = { pos: S.hole.clone().add(V(.5, .62, .75)), look: S.hole.clone().add(V(-.32, .02, -.3)), fov: 46, hide: false };
    ctx.after(1.3, () => { plant('tobia'); ctx.audio?.mechanicalNoise(.4, 240, 1, .12, 0); line('(It goes in as if there were already a hole for it. It is the first time all night that it has stood up by itself.)'); }, 'milk-after');
    ctx.after(10.5, () => { unlens(); ctx.block('milk', false); S.busy = false; }, 'milk-after');
    ctx.after(5.2, () => { ctx.scare(.12); if (S.shot) { S.shot.pos = S.hole.clone().add(V(.9, .95, 1.1)); S.shot.look = S.hole.clone().add(V(-1.1, -.05, -.75)); S.shot.fov = 52; } line('(Then you see what it is standing next to. The white on top of the stake was never paint. BIANCO. And twelve more in the reeds, gone the colour of teeth, each with a brown line run dry all the way round its maze to the middle. The straws are all bitten flat in the same place. So is yours.)'); }, 'milk-after');
    ctx.after(13, () => { pipes(); line('(When the wind comes across the field they sound, all together, one chord. Thirteen of them are in tune.)'); }, 'milk-after');
    ctx.journal({ id: 'milk', title: 'The milk', description: 'It stands up in the earth and nowhere else. There were thirteen there already. I turned one over: the date on it is 05 GEN 06, and the cardboard has been out in the fog for years. I turned over another. I put them back in the same holes.', kind: 'observation', zone: 'road' }); ctx.truth('You planted the carton by the rope, next to thirteen others.');
  }

  // ---- every frame ---------------------------------------------------------------------------------------------------
  let slow = 0;
  function tick(dt) {
    const r = rite(); r.carry = S.at === 'tobia' ? carry : null; dropTick(dt);
    if (S.on) { const R = S.on; if (S.shot && R.k !== 'tobia' && !near()) unlens(); if (ctx.zone !== 'home') without(); }
    if (S.on) { const R = S.on;
      R.t += dt; if (R.k && R.k !== 'tobia' && !R.drank && R.t > 1.5) { R.drank = true; const k = R.k, left = FULL - S.used; let n = S.called === k ? 1 : DRINKS[k]; if (n && left <= 4) n = 1; else if (n && Math.random() < .3) n = Math.max(1, n - 1); if (!n) R.liars.push(k); if (drink(k, n)) return finish(k); }
      if (R.t > R.next) { if (R.i > 60) return finish(R.who.find(k => k !== 'tobia')); if (R.k && R.k !== 'tobia') { undrink(ctx.person(R.k)); } if (R.k === 'tobia') S.up = 0; turn(); } }
    // in one of their hands: it goes where the hand goes
    if (S.at && S.at !== 'tobia') { const n = ctx.person(S.at); if (!n || !here(S.at) || n.dead) { fall(n); } else { if (!n.seated && n.rig?._milk && !S.on) undrink(n); const p = n.object.visible && n.rig?._milk?.clone(); if (p) { const o = n.object, m = put(ctx.scene, p); m.quaternion.copy(turned(fwd(n), n.rig._milkTilt || 0)); m.visible = ctx.zoneObj?.group === rootOf(o); } else if (S.mesh) S.mesh.visible = false; } }
    if (S.at === 'tobia' && !r.carry && S.mesh) S.mesh.visible = false;
    if (S.shelf) { const v = !S.on && !S.done; if (S.shelf.visible !== v) { S.shelf.visible = v; S.glass.visible = v; } }
    slow += dt; if (slow < .5) return; slow = 0; if (!ctx.running) return; spots(); field();
    if (S.at === 'tobia' && G.white?.()?.on) { S.at = null; if (S.mesh) S.mesh.visible = false; return; }
    // it stopped on one of them: later he would like somebody else to take it out
    if (S.done && !S.on && S.at && S.at !== 'tobia' && !S.offered && r.gameDone && ctx.elapsed - S.heldAt > 60 && ctx.zone === 'home' && ctx.canAct() && ctx.quiet()) { const k = S.at, n = ctx.person(k), p = n.object.getWorldPosition(V()); if (Math.hypot(p.x - ctx.anchor.position.x, p.z - ctx.anchor.position.z) > 2.6) return; S.offered = true;
      ctx.offer(UP(k), k === 'livia' ? '(She holds the carton out to you, by the top. She has been holding it all this time. She points through the wall, towards the ditch.)' : `${UP(k)}: I’ve still got this. It can’t stop in the house. There’s a place for them, by the ditch. (${cap(he(k))} has pins and needles in the hand.)`, [
        ['Take it.', () => { take(k); ctx.affect(k, { t: 1.4, g: -.6 }, 'You took the carton out of my hand.'); ctx.truth(`You took the empty carton from ${nm(k)}.`); }], ['“It stopped on you.”', () => { ctx.affect(k, { g: .5 }); line(`(${nm(k)} nods. It did.)`); S.theirs = k; }]], { leave: () => { S.theirs = k; }, who: k }); }
    if (S.theirs && S.field && S.at === S.theirs && ctx.zone !== 'road' && ctx.elapsed - S.heldAt > 150) { plant(S.theirs); S.theirs = null; }   // it is found standing there
  }
  const rootOf = (o) => { while (o.parent && o.parent !== ctx.scene) o = o.parent; return o; };
  function fall(n) {   // whoever held it is dead, or gone: it is on the floor where they were
    const k = S.at; S.at = null; if (n) mesh(); if (!n || !S.mesh || !ctx.zones.home) { if (S.mesh) S.mesh.visible = false; return; } const o = n.object, home = ctx.zones.home.group; if (rootOf(o) !== home) { S.mesh.visible = false; return; }
    const p = o.getWorldPosition(V()); p.y = .045; put(home, p); S.mesh.rotation.set(1.25, .6, 0); const it = { id: 'milk-floor', type: 'social', object: S.mesh, point: p.clone(), radius: 2, prompt: '[ E ] THE CARTON', run: () => { take(); line(`(It has rolled as far as it could. You pick it up. Now it is you who is holding it.)`); } }; S.floor = { off: ctx.interactable('home', it), k };
  }
  return { S, round, tick, intercept, carry, FULL, STEP, build,
    ledger: () => [F.has('milk-staked') && !Object.keys(DRINKS).some(k => F.has('milk-staked-by-' + k)) ? ['planted it with the others. it stands up', '—'] : S.at === 'tobia' && !S.on ? ['held the carton. looked for somewhere to put it', Math.max(1, Math.round((ctx.elapsed - S.heldAt) / 60)) + ' min'] : null].filter(Boolean),
    onGone(k) { const had = S.at === k; if (S.on && S.on.who.includes(k)) { abandon(); S.endAt = ctx.elapsed + 25; if (had) S.at = k; } if (S.at === k) fall(ctx.person(k)); if (S.theirs === k) S.theirs = null; },
    comeTo() { if (S.on) abandon(); unlens(); ctx.cancel('milk-after'); S.busy = false; ctx.block('milk', false); } };
}
