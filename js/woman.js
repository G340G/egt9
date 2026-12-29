// =============================================================================
// EPISTASSI — THE WOMAN BY THE CANAL (egt9)
// By the canal she is somebody one can talk to. Everywhere else she is out of focus.
//
//   where      on the road, in the nave, at the end of a room: ten metres off, at the edge of what he is looking at. Going nearer
//              does not make her any clearer; it makes her less clear, and then there is a wet place on the floor
//   when       a long time apart, and never twice in the same place. Seven times in all
//   what       if he stands still and looks at her, she says one thing. She does not say it to him so much as over his head
//   the bank   when she has said all of it, there is a row of shoes by the water
// Nobody explains her, nobody else sees her, and she is never in focus. Not even at the end.
// =============================================================================
import { createGore } from './gore.js';
const SAID = [
  'They were thirteen when they went in. I counted them from the bank. I counted again when it was light.',
  'The one who goes out to smoke has never had a match.',
  'The heater was carried in by somebody who did not stay.',
  'Nobody drowned here. They were put here to get clean.',
  'When she sings, do not give her the note.',
  'Your coat was here before you. It was wet then as well.',
  'I have been standing here since your mother telephoned.'];
const WHERE = new Set(['road', 'church', 'ruin', 'home', 'abattoir', 'forest', 'hospital']);
export function createWoman(ctx, G) {
  const { THREE } = ctx, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), F = ctx.flags, A = () => ctx.audio, ss = THREE.MathUtils.smoothstep;
  const S = { n: 0, next: null, on: null, k: 0, tone: 0, seen: 0, last: V(0, 0, 0), speed: 0, bank: null }, rnd = ((s) => () => ((s = (s * 9301 + 49297) % 233280) / 233280))(1977);

  // ---- what there is of her: the same woman three times, each less than the one before
  const paint = (blur, tilt) => ctx.canvasTex(320, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h); const body = (dx, a) => { c.save(); c.globalAlpha = a; c.translate(160 + dx, 0); c.filter = `blur(${blur}px)`;
      c.fillStyle = '#2c2f2e'; c.beginPath(); c.moveTo(-26, 118); c.bezierCurveTo(-62, 126, -66, 170, -64, 250); c.bezierCurveTo(-66, 330, -70, 400, -74, 452); c.lineTo(74, 452); c.bezierCurveTo(70, 400, 66, 330, 64, 250); c.bezierCurveTo(66, 170, 62, 126, 26, 118); c.fill();
      c.fillStyle = 'rgba(150,152,146,.5)'; c.fillRect(-46, 150, 9, 250); c.fillRect(30, 170, 7, 270); c.fillStyle = '#c4beb0'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 62, 292, 10, 24, 0, 0, 7); c.fill(); } c.fillStyle = '#6e6a62'; c.fillRect(-26, 446, 14, 22); c.fillRect(12, 446, 14, 22);
      c.translate(0, 74); c.rotate(tilt); c.translate(0, -74); c.fillStyle = '#0d0c0b'; c.beginPath(); c.moveTo(-36, 60); c.bezierCurveTo(-42, 8, 42, 8, 36, 60); c.lineTo(44, 212); c.lineTo(22, 196); c.lineTo(18, 90); c.lineTo(-18, 90); c.lineTo(-24, 204); c.lineTo(-44, 188); c.closePath(); c.fill();
      c.fillStyle = '#d6cfc0'; c.beginPath(); c.ellipse(0, 72, 24, 33, 0, 0, 7); c.fill(); c.fillRect(-10, 98, 20, 26); c.filter = `blur(${blur * .72}px)`; c.fillStyle = '#080606'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 10.5, 65, 7.5, 9, 0, 0, 7); c.fill(); } c.beginPath(); c.ellipse(1, 93, 7, 5, 0, 0, 7); c.fill(); c.restore(); };
    body(-blur * .55, .55); body(blur * .55, .55); body(0, .75);
  });
  const T = [paint(4.5, 0), paint(8, .1), paint(14, -.16)], lip = ctx.canvasTex(64, 64, (c) => { c.filter = 'blur(9px)'; c.fillStyle = '#050303'; c.beginPath(); c.ellipse(32, 32, 11, 15, 0, 0, 7); c.fill(); });
  const flat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false, fog: false, ...o }), root = new THREE.Group(); root.visible = false; root.userData.noBatch = true;
  const add = (w, h, m, x, y, z, r) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.renderOrder = r; o.castShadow = false; o.userData.noBatch = true; root.add(o); return o; };
  const air = add(2.9, 3.3, flat(ctx.softTex(), { color: 0xaab0ae }), 0, 1.15, -.12, 6), her = T.map((t, i) => add(1.46, 2.336, flat(t), 0, .985, i * .004, 7)), mouth = add(.19, .22, flat(lip), .004, 1.728, .03, 8);
  // where she was: water, and two bare feet, the toes towards him
  const wet = ctx.canvasTex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.filter = 'blur(5px)'; c.fillStyle = 'rgba(8,10,11,.8)'; for (let i = 0; i < 16; i++) { const a = rnd() * 6.3, d = rnd() * 52; c.beginPath(); c.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 14 + rnd() * 26, 12 + rnd() * 18, a, 0, 7); c.fill(); } c.filter = 'blur(1.5px)'; c.fillStyle = 'rgba(190,196,196,.5)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(128 + s * 17, 150, 8, 13, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(128 + s * 17, 118, 11, 14, 0, 0, 7); c.fill(); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(128 + s * (8 + i * 4.6), 98 + i * i * .7, 3.6 - i * .35, 0, 7); c.fill(); } } });
  const pools = [];
  function pool(zone, p, yaw) { const o = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: wet, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); o.rotation.set(-Math.PI / 2, 0, yaw + Math.PI); o.position.set(p.x, .022, p.z); o.userData.noBatch = true; ctx.zones[zone].group.add(o); pools.push(o); if (pools.length > 4) { const q = pools.shift(); q.removeFromParent(); q.material.dispose(); q.geometry.dispose(); }
    ctx.look(ctx.zones[zone].group, p.x, .06, p.z, 'A wet place', 'Two bare feet, side by side, the toes towards where you were standing. It smells of the canal. There are no other marks, coming or going.', 1.9); }

  // ---- where she can stand: in the open, with nothing between them, at the side of what he is looking at
  function place() {
    const Z = ctx.zoneObj, p = ctx.anchor.position, b = Z?.bounds, f = G.facing(), base = Math.atan2(f.x, f.z), sg = rnd() < .5 ? 1 : -1; if (!Z) return null;
    for (const d of ctx.zone === 'home' ? [7.5, 6.2] : [13, 11, 9, 7.6]) for (const a of [.36, -.36, .5, -.5, .2, -.2, .05]) {
      const t = base + a * sg, q = V(p.x + Math.sin(t) * d, 0, p.z + Math.cos(t) * d); if (b && (q.x < b.minX + .8 || q.x > b.maxX - .8 || q.z < b.minZ + .8 || q.z > b.maxZ - .8)) continue; let ok = true;
      for (let k = .06; k <= 1.001 && ok; k += .05) { const x = p.x + (q.x - p.x) * k, z = p.z + (q.z - p.z) * k, m = k > .95 ? .55 : .12; if ((Z.solids || []).some(s => x > s.minX - m && x < s.maxX + m && z > s.minZ - m && z < s.maxZ + m)) ok = false; }
      if (ok) return q;
    }
    return null;
  }
  const near = () => { const w = G.npc(); return ctx.zone === 'road' && w && Math.hypot(ctx.anchor.position.x - w.object.position.x, ctx.anchor.position.z - w.object.position.z) < 24; };
  function come(force) {
    const q = force || place(); if (!q) return false; S.on = { zone: ctx.zone, q, t: 0, look: 0, still: 0, said: false, bye: 0 }; ctx.zones[ctx.zone].group.add(root); root.position.copy(q); root.visible = true; S.k = 0; A()?.mechanicalNoise(1.6, 240, .8, .05, 0); return true;
  }
  function leave(mark = true) { const Q = S.on; if (!Q) return; S.on = null; root.visible = false; S.tone = 0; if (Q.muf) A()?.setMuffle?.(false, .8); if (mark && Q.zone === ctx.zone) { const p = ctx.anchor.position; pool(Q.zone, Q.q, Math.atan2(p.x - Q.q.x, p.z - Q.q.z)); } S.next = ctx.elapsed + (Q.said ? 105 + rnd() * 60 : 60); }
  function speak() {
    const Q = S.on, i = S.n; Q.said = true; Q.at = ctx.elapsed; S.n++; F.add('woman-' + S.n); ctx.line('A WOMAN: ' + SAID[i]); A()?.muffledVoice?.(3.6, 0, 640, 1.25);
    ctx.journal({ id: 'the-woman', title: 'What the woman says', kind: 'evidence', zone: 'road', description: 'She is never where I left her, and I cannot get her to be clear. ' + SAID.slice(0, S.n).map((t, j) => `${j + 1}. “${t}”`).join(' ') + (S.n === SAID.length ? ' She has nothing else to say. I should go and look at the canal.' : '') });
    if (S.n === 1) ctx.truth('The woman from the canal has been standing where no one else sees her.'); if (S.n === SAID.length) ready();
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
    const it = { id: 'the-shoes', type: 'social', object: g, point: BANK.clone().setY(.4), radius: 3.4, off: () => F.has('shoes-counted'), prompt: '[ E ] COUNT THE SHOES', run: count }; ctx.zones.road.interactables.push(it); const n = G.npc(); if (n) { n.object.visible = false; n.gone = true; const L = ctx.zones.road.interactables, i = L.indexOf(n); if (i >= 0) L.splice(i, 1); }
    F.add('shoes-out'); return (S.bank = { g, pairs, geo, run });
  }
  function count() {
    if (S.scene || !ctx.canAct()) return; F.add('shoes-counted'); const B = S.bank, c = Math.cos(G.bankYaw), s = Math.sin(G.bankYaw), W = (x, y, z) => V(BANK.x + x * c + z * s, y, BANK.z - x * s + z * c);
    const Q = S.scene = { t: 0, W, shot: { pos: W(-3.2, .4, -.72), look: W(-2.58, .06, .1), fov: 34, hide: true }, i: 0 }; ctx.block('woman', true); ctx.open('woman', () => over(true)); G.shot(Q.shot); A()?.setMuffle?.(true, 1); ctx.anchor.position.copy(W(1.9, 0, -.85)); G.look(Math.atan2(-(BANK.x - ctx.anchor.position.x), -(BANK.z - ctx.anchor.position.z)), -.4);
  }
  const LINES = [[.8, '(Fourteen pairs, along the bank. The toes are to the water.)'], [5.4, '(Thirteen are dry. They have been dry since 1977.)'], [10.6, '(The last pair is wet. It is still warm inside.)'], [14.6, '(The left heel is worn, on the outside.)'], [19.2, 'A WOMAN: There. Now I can stop counting.']];
  function bank(dt) {
    const Q = S.scene; if (!Q) return; Q.t += dt; const t = Q.t, W = Q.W, P = Q.shot; S.tone = 1; lamp.intensity = (t < 17.6 ? 70 : 24) * ss(t, 0, 1.2); S.bank.run.userData.reach(ss(t, 11.4, 17.4)); while (Q.i < LINES.length && t >= LINES[Q.i][0]) { ctx.line(LINES[Q.i][1]); if (Q.i === 2) A()?.mechanicalNoise(1.4, 200, .7, .12, 0); Q.i++; }
    if (t < 10) { const k = ss(t, .4, 9.8), x = -2.7 + k * 4.5; P.pos.copy(W(x - .5, .4, -.72)); P.look.copy(W(x + .12, .06, .1)); }
    else if (t < 17.6) { const k = ss(t, 10, 17.4); if (!Q.cut) { Q.cut = true; G.snap(); } P.pos.copy(W(2.21 - .24, .62 - k * .1, -.52 + k * .08)); P.look.copy(W(2.21, -.08, .06 + k * .14)); P.fov = 30 - 6 * k; }
    else { // from the water: his own legs, and what is behind them
      if (!Q.cut2) { Q.cut2 = true; G.snap(); P.hide = false; ctx.anchor.position.copy(W(2.21, 0, -.42)); G.look(Math.atan2(-s0(W), -c0(W)), -.2); ctx.zones.road.group.add(root); const q = W(1.18, 0, -1.55); root.position.copy(q); root.visible = true; A()?.mechanicalTone(58, 40, 2.4, 'sine', .22, 0); }
      const k = ss(t, 17.6, 24); P.pos.copy(W(2.5, 1.25, 2.9 - k * .55)); P.look.copy(W(2.1, 1.28, -.6)); P.fov = 36; face(P.pos); show(1, 1, t > 19.2 && t < 22.6 ? .5 + .5 * Math.sin(t * 11) : 0, .8);
    }
    if (t > 24.4) over(false);
  }
  const s0 = (W) => W(0, 0, 1).x - W(0, 0, 0).x, c0 = (W) => W(0, 0, 1).z - W(0, 0, 0).z;
  function over(cut) { const Q = S.scene; if (!Q) return; S.scene = null; S.tone = 0; lamp.intensity = 0; root.visible = false; G.unshot(Q.shot); ctx.close('woman'); ctx.block('woman', false); A()?.setMuffle?.(false, 1.2); if (!cut) { G.black(); ctx.journal({ id: 'the-shoes', title: 'Fourteen pairs', kind: 'evidence', zone: 'road', description: 'Along the bank of the canal, the toes to the water. Thirteen are dry and out of fashion. The last pair is wet, and warm, and the left heel is worn on the outside. I have looked at the soles of my own.' }); ctx.truth('There are fourteen pairs of shoes on the bank of the canal, and the last ones were warm.'); } }

  // ---- every frame -----------------------------------------------------------------------------------------------------
  const _e = V(), face = (e) => { root.rotation.y = Math.atan2(e.x - root.position.x, e.z - root.position.z); };
  // which: 0 as clear as she gets, 2 hardly there. a: how much of her there is
  function show(a, which, talk, halo = .5) { her.forEach((o, i) => { const w = Math.max(0, 1 - Math.abs(which - i)); o.material.opacity = a * w; o.visible = o.material.opacity > .004; }); const t = ctx.elapsed; her[1].position.x = Math.sin(t * .7) * .012; her[2].position.x = Math.sin(t * 1.1 + 1) * .03; root.scale.set(1 + Math.sin(t * .9) * .012, 1, 1); air.material.opacity = a * halo * .34; mouth.material.opacity = a * (talk > 0 ? .85 : 0); mouth.scale.set(1, .5 + talk * .9, 1); }
  function tick(dt) {
    if (!ctx.running) return; if (S.scene) { bank(dt); return; } const p = ctx.anchor.position; S.speed += (Math.hypot(p.x - S.last.x, p.z - S.last.z) / Math.max(dt, .001) - S.speed) * Math.min(1, dt * 6); S.last.set(p.x, 0, p.z); const Q = S.on;
    if (!Q) { if (S.n >= SAID.length || !F.has('visited-home') || !WHERE.has(ctx.zone)) return; S.next ??= ctx.elapsed + 45; if (ctx.elapsed < S.next || !ctx.canAct() || !ctx.quiet() || G.busy() || near()) return; if (!come()) S.next = ctx.elapsed + 5; return; }
    if (Q.zone !== ctx.zone) { leave(false); return; } Q.t += dt; ctx.camera.getWorldPosition(_e); face(_e); const d = Math.hypot(p.x - Q.q.x, p.z - Q.q.z), f = G.facing(), at = ((Q.q.x - p.x) * f.x + (Q.q.z - p.z) * f.z) / Math.max(.01, d), looking = at > .86;
    // nearer is not clearer
    const far = Q.zone === 'home' ? 7 : 11, which = THREE.MathUtils.clamp((far - d) / (far - 4.2) * 2, 0, 2) + .12 * Math.sin(Q.t * .8), gone = d < 4.2 || G.busy() || !ctx.canAct() && Q.t > 1 && !Q.said; if (gone && !Q.bye) { Q.bye = Q.t; if (looking) A()?.mechanicalNoise(.6, 180, .8, .1, 0); } if (looking) { Q.look += dt; if (Q.look > .5 && !Q.met) { Q.met = true; ctx.scare(.06); A()?.setMuffle?.(true, 1.2); Q.muf = true; } }
    Q.still = looking && S.speed < .35 ? Q.still + dt : 0; if (!Q.said && Q.still > 1.7 && ctx.quiet()) speak();
    if (!Q.bye && Q.said && ctx.elapsed - Q.at > 5.2 && (at < .55 || ctx.elapsed - Q.at > 13)) Q.bye = Q.t; if (!Q.bye && !Q.said && Q.t > 40 && at < .55) Q.bye = Q.t;
    const talk = Q.said && ctx.elapsed - Q.at < 3.8 ? .5 + .5 * Math.sin(Q.t * 10.5 + Math.sin(Q.t * 4) * 2) : 0; S.k = ss(Q.t, 0, 1.8) * (Q.bye ? 1 - ss(Q.t - Q.bye, 0, .7) : 1); show(S.k, THREE.MathUtils.clamp(which + (Q.bye ? 1 : 0), 0, 2), talk); S.tone = S.k * (looking ? 1 : .25) * .85; if (Q.bye && Q.t - Q.bye > .75) leave();
  }
  return { S, SAID, come, ready, tick, tone: () => S.tone, cut: () => !!S.scene, onEnterZone() { if (S.on) leave(false); if (S.n < SAID.length) S.next = Math.max(S.next ?? 0, ctx.elapsed + 14); }, comeTo() { over(true); if (S.on) leave(false); S.next = ctx.elapsed + 60; } };
}
