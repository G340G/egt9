// =============================================================================
// EPISTASSI — THE HEAD AND THE BODY (egt9)
// One figure, three times before the cellar, and nobody in the game explains it. A round head with half its face in shadow; a
// cord that comes out of it, turns on itself, and goes into the collar of a body on its hands and knees; and the body has a
// head of its own, hanging, which is not used.
//   the label    on the black platter the face goes round with the disc. The shadow does not
//   the beam     Marta has cut it into the wood, and stopped before the face
//   the road     coming back from the ditch: somebody on all fours under a lamp, a line from his collar into the fog.
//                It is only Walter, measuring footprints
// =============================================================================
import { reachArm, poseHand } from './anatomy.js';
export function createFigure(ctx, G) {
  const { THREE } = ctx, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), F = ctx.flags, S = { walter: null, done: false, a: 0 };
  const canvas = (w, h, fn, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  // the face, in a circle of radius r: the lines only. Looking left, out of the shadow
  function face(c, x, y, r, ink, lw) {
    const P = (u, v) => [x + u * r, y + v * r], curve = (p) => { c.beginPath(); c.moveTo(...P(...p[0])); for (let i = 1; i < p.length - 1; i++) { const a = P(...p[i]), b = P(...p[i + 1]), m = i === p.length - 2 ? b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.quadraticCurveTo(...a, ...m); } c.stroke(); };
    c.strokeStyle = ink; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round';
    curve([[-.22, -.94], [-.3, -.6], [-.26, -.36], [-.18, -.22], [-.24, -.02], [-.42, .2], [-.36, .3], [-.22, .3], [-.26, .42], [-.32, .5], [-.24, .56], [-.3, .66], [-.2, .8], [-.1, .97]]);   // brow, nose, lips, chin
    curve([[-.02, -.34], [.14, -.45], [.4, -.38]]); curve([[.0, -.14], [.16, -.27], [.38, -.14]]); curve([[.0, -.14], [.18, -.03], [.38, -.14]]);                                       // the brow, and the eye, wide open
    c.beginPath(); c.arc(...P(.18, -.145), r * .055, 0, 7); c.fillStyle = ink; c.fill(); curve([[-.24, .5], [-.05, .52], [.16, .47]]); curve([[.2, .12], [.12, .24], [.1, .36]]);        // the mouth, shut; the cheek
    curve([[.62, -.2], [.76, -.3], [.84, -.08], [.76, .16], [.68, .24], [.64, .12]]); curve([[.68, -.12], [.76, -.12], [.72, .06]]);                                                      // the ear
  }
  function shadow(c, x, y, r, ink, lw) {   // hatched, on the left, up to the edge of the face
    c.save(); c.beginPath(); c.arc(x, y, r * .97, 0, 7); c.clip(); c.beginPath(); c.rect(x - r, y - r, r * .76, r * 2); c.clip(); c.strokeStyle = ink; c.lineWidth = lw; for (let v = -1; v < 1; v += .085) { c.beginPath(); c.moveTo(x - r, y + v * r); c.lineTo(x, y + v * r + r * .01); c.stroke(); } c.restore();
  }

  // ---- the label ------------------------------------------------------------------------------------------
  function label() {
    const Z = ctx.zones.cellar, at = G.labelAt; if (!Z || S.face) return; const mk = (tex, y, op = 1) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.113, 48), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .9, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(at[0], at[1] + y, at[2]); m.userData.noBatch = true; m.renderOrder = 2; Z.group.add(m); return m; };
    S.face = mk(canvas(512, 512, (c) => { c.strokeStyle = '#2a2622'; c.lineWidth = 7; c.beginPath(); c.arc(256, 256, 226, 0, 7); c.stroke(); face(c, 256, 256, 218, '#2a2622', 6); }), .0012);
    S.dark = mk(canvas(512, 512, (c) => { shadow(c, 256, 256, 226, 'rgba(30,26,24,.92)', 7); }), .0022);
  }

  // ---- the beam -------------------------------------------------------------------------------------------
  function carving(c, w, h) {
    const cut = 'rgba(8,5,3,.95)', edge = 'rgba(214,170,112,.75)', chalk = 'rgba(232,226,212,.6)', r = h * .36, hx = w * .17, hy = h * .5;
    const twice = (fn) => { c.save(); c.translate(2, 2.5); fn(edge); c.restore(); fn(cut); }, line = (ink, lw, pts) => { c.strokeStyle = ink; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0] * w, pts[0][1] * h); for (let i = 1; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], m = i === pts.length - 2 ? b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.quadraticCurveTo(a[0] * w, a[1] * h, m[0] * w, m[1] * h); } c.stroke(); };
    twice((i) => { c.strokeStyle = i; c.lineWidth = 9; c.beginPath(); c.arc(hx, hy, r, 0, 7); c.stroke(); shadow(c, hx, hy, r, i, 5); });
    c.setLineDash([9, 8]); face(c, hx, hy, r, chalk, 3); c.setLineDash([]);   // the face is only chalked in. She has not cut it
    const cord = []; for (let k = 0; k <= 60; k++) { const u = k / 60, a = u * Math.PI * 4.2; cord.push([.262 + u * .275 + Math.sin(a) * .026, .5 + Math.cos(a) * .17 * Math.sin(u * Math.PI) - u * .2]); }
    twice((i) => line(i, 13, cord)); c.save(); c.setLineDash([3, 9]); line('rgba(196,160,112,.6)', 7, cord); c.restore();                                       // twisted, like a rope
    twice((i) => { line(i, 9, [[.535, .3], [.6, .24], [.7, .22], [.79, .27], [.86, .4]]); line(i, 9, [[.55, .4], [.62, .5], [.7, .53], [.76, .55]]);              // the back, the belly
      line(i, 9, [[.86, .4], [.885, .55], [.86, .7], [.9, .86], [.955, .87]]); line(i, 9, [[.76, .55], [.8, .68], [.79, .86], [.835, .87]]);                        // the legs, on their knees
      line(i, 9, [[.6, .47], [.592, .66], [.6, .86], [.566, .9]]); line(i, 9, [[.64, .5], [.648, .68], [.64, .87], [.612, .91]]);                                  // the arms
      line(i, 8, [[.535, .3], [.52, .36], [.55, .4]]); line(i, 7, [[.548, .42], [.522, .5], [.53, .62], [.552, .65], [.575, .6], [.576, .5], [.562, .43]]); });      // the collar; and the head it was born with, hanging
    line(cut, 4, [[.538, .55], [.545, .565], [.552, .555]]); line(cut, 4, [[.538, .6], [.548, .61], [.56, .602]]);                                                    // its eyes are shut
    for (let k = 0; k < 16; k++) line(k % 2 ? edge : cut, 3, [[.6 + k * .013, .27 + (k % 3) * .02], [.607 + k * .013, .33], [.6 + k * .013, .4]]);
  }
  function beam() {
    const it = ctx.zones.home?.interactables.find(i => i.id === 'beam'); if (!it?.object || S.beam) return; const w = it.object.children.find(o => o.isMesh && o.geometry.type !== 'PlaneGeometry'); if (!w) return; it.object.children.forEach(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry') o.visible = false; }); w.scale.set(1.3, 1, 1.85); w.geometry.computeBoundingBox(); const b = w.geometry.boundingBox;
    const m = new THREE.Mesh(new THREE.PlaneGeometry((b.max.x - b.min.x) * .97, (b.max.z - b.min.z) * .95), new THREE.MeshStandardMaterial({ map: canvas(1664, 384, carving), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; m.position.set(0, b.max.y + .002, 0); m.userData.noBatch = true; m.receiveShadow = true; w.add(m); S.beam = m;
  }

  // ---- under the lamp -------------------------------------------------------------------------------------
  const feuding = () => { const r = ctx.society?._req; return [r?.feud, r?.feudRipe].some(f => f && (f.a === 'walter' || f.b === 'walter')); };
  function ready() {
    const R = ctx.emptying?.RITE || {}, s = ctx.society, k = 'walter'; if (S.done || S.walter || !R.canalDone || ctx.elapsed - S.canal < 6 || ctx.zone !== 'road' || !ctx.canAct() || driving() || R.ditch?.who?.includes(k)) return false;
    const n = ctx.person(k); return !!n && ctx.mortality.here(k) && !n.hunting && !n.dead && n.object.parent === ctx.zones.home.group && !s?._req?.scene && !feuding() && !s?._req?.motives?.[k]?.alive;
  }
  const pairsOf = () => (G.nave() || []).map(q => ({ x: (q[0].x + q[1].x) / 2 + .5, z: q[0].z + .35, q })), driving = () => /carry|left|drive|wreck/.test(ctx.emptying?.RITE?.hospital?.phase || '');
  function begin() {
    // under the first two lamps in front of the house: he sees it from the corner, coming back from the water
    const p = ctx.anchor.position, d = (m) => Math.hypot(m.x - p.x, m.z - p.z), Z = ctx.zones.road, clear = (m) => !(Z.solids || []).some(b => m.x > b.minX - 1 && m.x < b.maxX + 1 && m.z > b.minZ - 1 && m.z < b.maxZ + 1);
    const at = pairsOf().filter(m => d(m) > 12 && d(m) < 34 && clear(m)).sort((a, b) => Math.hypot(a.x, a.z + 7) - Math.hypot(b.x, b.z + 7))[0]; if (!at) return;
    const { x, z } = at, yaw = Math.atan2(p.x - x, p.z - z) + 1.25; ctx.sendTo('walter', 'road', x, z, yaw); const n = ctx.person('walter'); if (!n || n.object.parent !== ctx.zones.road.group) return;
    at.q?.forEach(l => { l.out = false; l.set?.(1); }); const W = S.walter = { n, x, z, yaw, t: 0, said: 0, at: ctx.elapsed }; n.posed = true; n.prone = V(x - Math.sin(yaw) * .9, .33, z - Math.cos(yaw) * .9); n.bodyPose = (P, dt) => crawl(W, P, dt || .016); n.forceEmo = { sad: .2 };
    n._still = n.lookAt; n.lookAt = null; const g = W.g = new THREE.Group(); ctx.zones.road.group.add(g);
    // a mason's line, from the back of his collar, turning on itself once on the ground, and then off into the fog as straight as a thing that is holding something
    const m = new THREE.MeshStandardMaterial({ color: 0xc9b48c, roughness: .8, emissive: 0x2a2010 }); W.mat = m; W.cable = null; { const b = yaw + Math.PI; W.lineTo = V(x + Math.sin(b) * 24, .55, z + Math.cos(b) * 24); }
    const wood = new THREE.MeshStandardMaterial({ color: 0xd8b24a, roughness: .6 }); for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(.2, .004, .016), wood); r.position.set(x + Math.sin(yaw) * .82 + Math.cos(yaw) * (i - 1.5) * .19, .012 + i * .001, z + Math.cos(yaw) * .82 - Math.sin(yaw) * (i - 1.5) * .19); r.rotation.y = yaw + (i % 2 ? .05 : -.04); g.add(r); }   // the folding rule, open along a footprint
    const dirt = new THREE.MeshStandardMaterial({ color: 0x0d0b09, roughness: .4, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); for (let i = -3; i < 7; i++) { const sole = new THREE.Mesh(new THREE.CircleGeometry(.055, 14), dirt), heel = new THREE.Mesh(new THREE.CircleGeometry(.036, 12), dirt), f = i * .68 + .7, o = i % 2 ? .1 : -.1; for (const [q, d] of [[sole, .08], [heel, -.07]]) { q.rotation.set(-Math.PI / 2, 0, 0); q.scale.set(.85, 1.3, 1); q.rotation.z = yaw; q.position.set(x + Math.sin(yaw) * (f + d) + Math.cos(yaw) * o, .011, z + Math.cos(yaw) * (f + d) - Math.sin(yaw) * o); g.add(q); } }
    W.off = ctx.interactable('road', { id: 'walter-road', type: 'social', object: g, point: V(x, .6, z), radius: 2.6, get prompt() { return W.said ? '[ E ] THE LINE' : '[ E ] WALTER'; }, off: () => W.gone, run: () => talk(W) });
  }
  const _a = V(), _b = V();
  function crawl(W, P, dt) {   // on his hands and knees: the root lies forward, the thighs come under it (as in white.js)
    if (W.gone) return; const o = W.n.object, th = 1.42, hy = P.hips.position.y, hip = .47; W.t += dt; o.rotation.order = 'YXZ'; o.rotation.set(th, W.yaw, 0); o.position.set(W.x - Math.sin(W.yaw) * hy * Math.sin(th), hip - hy * Math.cos(th), W.z - Math.cos(W.yaw) * hy * Math.sin(th));
    W.n.prone.copy(o.position); P.spine.rotation.set(-.06, 0, 0); P.chest.rotation.set(0, 0, 0); const near = W.said ? 1 : 0; W.hd = (W.hd || 0) + (near - (W.hd || 0)) * Math.min(1, dt * 1.4); P.head.rotation.set(.55 - W.hd * .75 + Math.sin(W.t * .6) * .03, W.hd * W.side * .9 || 0, 0);
    for (let i = 0; i < 2; i++) { const L = P.legs[i]; L.th.rotation.set(-th + (i ? .16 : -.12), 0, 0); L.kn.rotation.x = Math.PI / 2 - (i ? .14 : -.1); L.an.rotation.x = .75; } P.root.updateMatrixWorld(true);
    for (const j of [0, 1]) { const A = P.arms[j], sh = A.sh.getWorldPosition(_b), side = (sh.x - W.x) * Math.cos(W.yaw) - (sh.z - W.z) * Math.sin(W.yaw) > 0 ? 1 : -1, reach = side > 0 ? .3 + Math.sin(W.t * .8) * .05 : .06; _a.set(sh.x + Math.sin(W.yaw) * reach + Math.cos(W.yaw) * .05 * side, .06, sh.z + Math.cos(W.yaw) * reach - Math.sin(W.yaw) * .05 * side); reachArm(P, j, _a, V(-Math.sin(W.yaw) * .6, .1, -Math.cos(W.yaw) * .6), 1); poseHand(A.H, side > 0 ? 'point' : 'spread', 1, dt, A.sd); }
    if (!W.cable) { P.root.updateMatrixWorld(true); const c = (P.neck || P.head).getWorldPosition(V()).add(V(0, .06, 0)), b = V(-Math.sin(W.yaw), 0, -Math.cos(W.yaw)), l = V(b.z, 0, -b.x), at = (k, s, y) => V(c.x, y, c.z).addScaledVector(b, k).addScaledVector(l, s), pts = [c, at(.12, .1, c.y + .05), at(.4, .42, .3), at(.75, .62, .02), at(1.35, .5, .02), at(1.5, .05, .02), at(1.1, -.12, .025), at(.95, .3, .03), at(1.5, .72, .02), at(2.6, .5, .05), at(5, .3, .22), at(10, .1, .42), W.lineTo];
      W.cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 160, .008, 7), W.mat); W.cable.castShadow = true; W.g.add(W.cable); }
  }
  function talk(W) {
    if (W.said === 0) { W.said = 1; const p = ctx.anchor.position; W.side = Math.sign((p.x - W.x) * Math.cos(W.yaw) - (p.z - W.z) * Math.sin(W.yaw)) || 1; ctx.line('WALTER: Don’t stand there. You’re on one.', 3); ctx.line('WALTER: Forty-two, forty-two, forty-two. Then here he stops, look, and it’s forty-three. (He looks at your shoes.) What are you?', 3); ctx.truth('Walter was on his hands and knees under a lamp, measuring footprints. One of them was yours.'); return; }
    if (W.said === 1) { W.said = 2; ctx.offer('THE LINE', '(A mason’s line, knotted through the loop at the back of his collar. It goes off into the fog.)', [
      ['“What is that for?”', () => { ctx.line('WALTER: So I can get back to the house. You can’t see a thing out here. (He gives it a pull, to show you. It does not give.) I tied it myself.', 3); W.leave = ctx.elapsed + 9; ctx.after(7, () => ctx.line('(You look along it. It does not go towards the house.)', 3), 'walter-road'); F.add('walter-line'); }],
      ['Untie it.', () => { ctx.line('(You undo the knot. The end goes away over the ground, slowly, not as if it had been let go but as if somebody were winding it in. Walter has not noticed. He is on forty-three.)', 3); W.reel = true; W.leave = ctx.elapsed + 10; ctx.affect('walter', { t: .4 }); F.add('walter-untied'); ctx.truth('You untied the line from Walter’s collar. Something wound it in.'); }]], { leave: () => { W.leave = ctx.elapsed + 6; } }); }
  }
  function finish() {
    const W = S.walter; if (!W || W.gone) return; W.gone = true; S.done = true; W.off?.(); ctx.cancel('walter-road'); const n = W.n; if (n.bodyPose) n.bodyPose = null; if (n.dead || n.fate === 'dead') { if (W.cable) { W.g.remove(W.cable); W.cable.geometry.dispose(); } S.walter = null; return; }   // however he was laid, he stays; and so does the rule
    n.prone = null; n.forceEmo = null; n.posed = false; n.object.rotation.order = 'XYZ'; n.object.rotation.set(0, 0, 0); n.object.scale.setScalar(n.object.scale.x);
    if (n.rig) { n.rig.legs.forEach(l => { l.th.rotation.set(0, 0, 0); l.kn.rotation.x = 0; l.an.rotation.x = 0; }); } W.g.parent?.remove(W.g); W.cable?.geometry.dispose(); if (ctx.mortality.here('walter') && !n.hunting) ctx.returnHome(n); S.walter = null;
  }
  let slow = 0;
  function tick(dt) {
    if (ctx.zone === 'cellar' && S.face) { const on = !!ctx.emptying && !G.white?.()?.S?.stopped; if (on) S.a += dt * .55; S.face.rotation.z = -S.a; }
    const W = S.walter; if (W) { if (W.reel && W.cable) { W.cable.position.x -= Math.sin(W.yaw) * dt * .9; W.cable.position.z -= Math.cos(W.yaw) * dt * .9; }
      const p = ctx.anchor.position, d = Math.hypot(p.x - W.x, p.z - W.z), hot = ctx.society?._req?.motives?.walter?.alive; if (d < 17 && !W.shown && ctx.canAct()) { W.shown = true; ctx.audio?.mechanicalNoise(.05, 2400, 6, .06, .2); ctx.attend?.(V(W.x, .6, W.z), { dur: 2.4, strength: .55, fov: 44, tag: 'walter' }); }
      if (ctx.zone !== 'road' || hot || feuding() || driving() || d > 14 && (W.said || ctx.elapsed - W.at > 200)) finish(); }
    slow += dt; if (slow < .6) return; slow = 0; if (!ctx.running) return; label(); beam(); const R = ctx.emptying?.RITE; if (R?.canalDone && S.canal === undefined) S.canal = ctx.elapsed; if (ready()) begin();
  }
  return { S, tick, begin, finish, carving, face, comeTo() { finish(); }, onGone(k) { if (k === 'walter' && S.walter) finish(); }, onEnterZone(z) { if (z !== 'road') finish(); } };
}
