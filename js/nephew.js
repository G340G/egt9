// =============================================================================
// EPISTASSI — THE NEPHEW (egt9)
// Everybody in the house speaks of him as one speaks of a shy relative, and each says he is somebody else's nephew. He is not
// one of the eleven and nobody counts him. He is never the same size twice. From every side what one sees of him is the back
// of his head, combed, with a parting; and when he is about, one keeps a hand on one's face. Nobody says why.
//
//   the parting   over a fence that no man could see over, the back of a head as wide as a cart. It moves when it is not looked at.
//                 Later it is behind the church, and later behind the house, and it has grown
//   the watching  on the road at night Tobia sees himself, from behind some branches. Then he does not
//   the bath      water running behind a door that was a wall. Somebody is being washed
//   the legs      on the road, under a lamp: a calf, and somebody trying its legs
//   the hand      in the round room the needle is given to him, from the other side of the opening
//   good evening  at the table, before the hatch, he turns round
//
// It is the one thing in the game that has no other explanation (STORY.md). No note, no line and no ending accounts for it.
// =============================================================================
import { shoeGeometry } from './anatomy.js';
import { deadSkinTexture } from './flesh.js';
import { createGore } from './gore.js';
import { headShape } from './heads.js';
import { hipsAt, bend, leg, jointAt } from './pose.js';
import { createWhisper } from './whisper.js';

export function createNephew(ctx, G) {
  const { THREE } = ctx, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), F = ctx.flags, A = () => ctx.audio, TP = () => ctx.emptying?._tp?.();
  const S = { t: 0, palm: 0, want: 0, danger: false, bone: 0, full: 0, cut: false }, gore = createGore(THREE), W0 = createWhisper(ctx, G), ss = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
  const rnd = ((s) => () => ((s = (s * 9301 + 49297) % 233280) / 233280))(1303);
  const std = (color, roughness = .9, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o }), mesh = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  // he has Tobia's hair. It is the first thing one could notice, and nobody says it
  const SPEC = { label: '', h: 1.77, w: .93, skin: 0xd4b8a2, hair: ['short', 0x2a2119], top: [0xe6e3d8, 'shirt'], legs: 0x17171a, shoes: 0x0e0e10, f0: 118 };
  // his hair: Tobia's, wetted and combed, every line of the comb still in it; and the parting goes all the way down the back
  let hairGeo = null, hairMat = null;
  function comb1(P) {
    if (!P.headData) return; if (!hairGeo) {
      const { c, R } = headShape(P.headData), nu = 96, nv = 60, pos = [], uv = [], idx = [], dir = (u, v) => { const a = (u - .5) * Math.PI * 2, b = v * Math.PI; return [Math.sin(a) * Math.sin(b), Math.cos(b), Math.cos(a) * Math.sin(b)]; };
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const d = dir(i / nu, j / nv * .86), q = R(...d) + .0075 * (1 - ss(j / nv, .7, .95) * .6); pos.push(c.x + d[0] * q, c.y + d[1] * q, c.z + d[2] * q); uv.push(i / nu, 1 - j / nv * .86); if (i < nu && j < nv) { const k = j * (nu + 1) + i; idx.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } }
      hairGeo = new THREE.BufferGeometry(); hairGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hairGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); hairGeo.setIndex(idx); hairGeo.computeVertexNormals();
      const W0 = 1024, H0 = 512, n1 = Array.from({ length: 4096 }, () => rnd()), N1 = (x) => { const i = Math.floor(x), f = x - i; return lerp(n1[(i % 4096 + 4096) % 4096], n1[((i + 1) % 4096 + 4096) % 4096], f * f * (3 - 2 * f)); }, map = ctx.canvasTex(W0, H0, (g) => { const im = g.createImageData(W0, H0), D = im.data; for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
        const d = dir(x / W0, y / H0), q = R(...d), X = c.x + d[0] * q, Y1 = c.y + d[1] * q + .11, Z1 = c.z + d[2] * q, ax = Math.abs(X), o = (y * W0 + x) * 4, th = Math.atan2(-Z1 - .01, Y1 - .13), side = X + .021, sa = Math.abs(side), k = th - 9 * sa + 26 * sa * sa;   // from the brow over the crown to the nape; along a tooth of the comb k does not change
        const line = Z1 > .012 ? Y1 - (.199 - .064 * ss(ax, .046, .07)) : Math.min(Y1 - (.066 + .05 * ss(Z1, -.03, .012) + .008 * N1(X * 900)), ax > .07 && Z1 > -.032 && Y1 < .152 ? -1 : 1), tooth = .5 + .5 * Math.sin(k * 74 + N1(k * 9) * 3), hair1 = N1(k * 420 + (side > 0 ? 900 : 0)) * .6 + N1(k * 1300) * .4; let t = .42 + tooth * .5 + hair1 * .55; t *= .75 + .6 * Math.exp(-(((th - .55 - sa * 3) / .34) ** 2)); let r = 38 * t, gg = 29 * t, b = 22 * t;
        const w = .0011 + .0006 * N1(th * 60), part = 1 - ss(sa, w, w + .0022); if (part > 0 && th < 2.2) { r = lerp(r, 196, part); gg = lerp(gg, 170, part); b = lerp(b, 148, part); } D[o] = r; D[o + 1] = gg; D[o + 2] = b; D[o + 3] = line > 0 ? 255 : 0; } g.putImageData(im, 0, 0); });
      map.wrapS = THREE.RepeatWrapping; hairMat = new THREE.MeshPhysicalMaterial({ map, bumpMap: map, bumpScale: 1.4, alphaTest: .5, roughness: .36, clearcoat: .35, clearcoatRoughness: .4, side: THREE.DoubleSide });
    }
    P.head.children.forEach(o => { if (o.isMesh && (o === P.hairMesh || o !== P.skull && o.geometry.type === 'BufferGeometry' && o.position.y === .11 && !o.geometry.morphAttributes?.position?.length && o.geometry.attributes.position.count < 4000)) o.visible = false; }); if (P.hairMesh) { P.hairMesh.visible = false; P.hairMesh = null; }
    const m = mesh(P.head, hairGeo, hairMat, 0, .11, 0); m.userData.noBatch = true; m.castShadow = false; P.combed = m;
  }
  const make = (group, scale = 1) => { const P = G.person('tobia', { ...SPEC }); P.look = null; P.lookW = 0; P.pose = 'stand'; P.noGesture = true; P.root.scale.setScalar(scale); P.root.traverse(o => { o.userData.noBatch = true; }); group.add(P.root); for (let i = 0; i < 12; i++) G.step(P, .05); comb1(P); return P; };
  const eyeAt = V(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _h = V(), Y = V(0, 1, 0);
  const lens = () => { const T = TP(); return T?.dbgShot ? eyeAt.copy(T.dbgShot.pos) : T?.shot ? eyeAt.copy(T.shot.pos) : T?.on && T.mode !== 'fp' ? eyeAt.copy(T.pos) : ctx.camera.getWorldPosition(eyeAt); };
  // whoever is looking, it is the back of the head that he has
  function away(P, nod = .1, k = 1) { const e = lens(); P.root.updateWorldMatrix(true, true); P.head.getWorldPosition(_h); _q.setFromAxisAngle(Y, Math.atan2(_h.x - e.x, _h.z - e.z)); _q.multiply(_p.setFromAxisAngle(V(1, 0, 0), nod)); P.head.parent.getWorldQuaternion(_p).invert(); _p.multiply(_q); P.head.quaternion.slerp(_p, k); }
  const sees = (at, cone = .55) => { const e = lens(), d = ctx.camera.getWorldDirection(V()); const T = TP(); if (T?.on && T.mode !== 'fp' && !T.shot) d.copy(T.look).sub(T.pos).normalize(); return at.clone().sub(e).normalize().dot(d) > cone; };
  const shot = (o) => { const T = TP(); if (T) T.shot = S.shot = o; }, unshot = () => { const T = TP(); if (T && S.shot && T.shot === S.shot) { T.shot = null; T.snap = true; } S.shot = null; };
  const free = () => ctx.canAct() && !ctx.emptying?.RITE?.plugs && !ctx.deaths?.on && !/carry|left|drive|down/.test(ctx.emptying?.RITE?.hospital?.phase || '');
  const comb = (zone, x, y, z, ry = .4) => { const g = new THREE.Group(), m = std(0x1c1512, .35); mesh(g, new THREE.BoxGeometry(.17, .008, .018), m, 0, 0, -.012); for (let i = 0; i < 26; i++) if (i !== 9 && i !== 10) mesh(g, new THREE.BoxGeometry(.0028, .005, .03), m, -.08 + i * .0064, 0, .011); const h = std(0x2a2119, .6); for (let i = 0; i < 5; i++) { const c = new THREE.CatmullRomCurve3([V(-.05 + i * .02, .006, 0), V(-.02 + i * .03, .012, .06), V(.05 - i * .03, .004, .1 + i * .02), V(.1 - i * .02, .003, .05 + i * .03)]); mesh(g, new THREE.TubeGeometry(c, 14, .0007, 3), h); } g.position.set(x, y, z); g.rotation.y = ry; ctx.zones[zone].group.add(g); return g; };

  // ---- the hand on the face -------------------------------------------------------------------------------------------
  // his own palm, close to his own eye: soft, black, and he looks out between two fingers
  let veil = null;
  function palm() {
    if (veil) return veil; const c = document.createElement('canvas'); c.width = 960; c.height = 540; const g = c.getContext('2d'); c.id = 'palm'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;opacity:0;transform:translate(-14%,6%)';
    const f = (x0, y0, x1, y1, x2, y2, w) => { g.lineCap = 'round'; for (const [k, col] of [[1, '#17120f'], [.7, '#231b17'], [.34, '#2e2520']]) { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); } };
    g.filter = 'blur(15px)'; g.fillStyle = '#17120f'; g.beginPath(); g.moveTo(-60, 170); g.quadraticCurveTo(170, 210, 230, 420); g.lineTo(260, 620); g.lineTo(-60, 620); g.fill();
    f(60, 420, 210, 300, 520, 232, 84); f(40, 330, 190, 190, 470, 112, 86); f(20, 250, 150, 90, 380, 14, 80); f(150, 520, 300, 470, 500, 392, 70); f(150, 600, 330, 590, 480, 520, 92);
    (document.getElementById('world')?.parentElement || document.body).appendChild(c); return veil = c;
  }
  function hand(dt) {
    const on = S.danger && ctx.keys.has('KeyE') && !S.dropped; S.want = on ? 1 : 0; S.palm += (S.want - S.palm) * Math.min(1, dt * (S.want ? 7 : 9)); if (S.palm < .004) S.palm = 0; if (!S.palm && !veil) return;
    const v = palm(); v.style.opacity = String(Math.min(1, S.palm * 1.5) * .985); v.style.transform = `translate(${(-14 + 13 * S.palm + Math.sin(S.t * 1.3) * .35).toFixed(2)}%,${(7 - 6 * S.palm + Math.sin(S.t * .9) * .5).toFixed(2)}%)`;
    const r = ctx.emptying?.RITE; if (r) { if (S.palm > .02 && !r.carry) { r.carry = mine; } else if (S.palm <= .02 && r.carry === mine) r.carry = null; }
  }
  const mine = (P, dt) => cheek(P, 1, S.palm, dt);
  const _t = V(), _o = V();
  function cheek(P, i, w, dt = .016) { const s = P.arms[i].sd; P.root.updateMatrixWorld(true); P.head.localToWorld(_t.set(s * .098, .025, .035)); P.chest.localToWorld(_o.set(s * .5, -.4, .32)); _o.sub(_t); G.reach(P, i, _t, _o, w); G.pose(P.arms[i].H, 'open', w, dt, s); const wr = P.arms[i].wr; wr.rotation.set(lerp(wr.rotation.x, -.25, w), lerp(wr.rotation.y, s * 1.5, w), lerp(wr.rotation.z, 0, w)); }

  // ---- the parting --------------------------------------------------------------------------------------------------------
  const road = ctx.zones.road, BIG = [
    { id: 'fence', when: () => !F.has('visited-home'), k: 11, x: -21, z: 1.2, y: 2.05, run: 6, near: 13, from: 46 },
    { id: 'church', when: () => F.has('primo-gone') && F.has('nephew-bath') && !F.has('altar-lit'), k: 20, x: 45, z: -31, y: 7, run: 5, near: 20, from: 70 },
    { id: 'house', when: () => !!ctx.emptying?.RITE?.canalDone && !F.has('nephew-legs'), k: 30, x: 2, z: -25, y: 7, run: 9, near: 15, from: 90 } ];
  const B = { P: null, at: null, step: 0, sink: 0, seen: 0, gone: new Set(), off: 0 };
  function fence() {   // a board fence across the field on the left, where nothing needs fencing
    const g = new THREE.Group(); g.position.set(-19.6, 0, 2.9); g.rotation.y = .08; road.group.add(g); const N = 62, im = new THREE.InstancedMesh(new THREE.BoxGeometry(.285, 1, .03), std(0xffffff, .95, { map: G.wood }), N), o = new THREE.Object3D(), c = new THREE.Color(); im.castShadow = im.receiveShadow = true; im.userData.noBatch = true;
    for (let i = 0; i < N; i++) { const h = 2.75 + (rnd() - .5) * .42 - (rnd() < .1 ? .7 : 0); o.position.set((i - N / 2) * .3, h / 2 - .05, (rnd() - .5) * .04); o.rotation.set((rnd() - .5) * .03, 0, (rnd() - .5) * (rnd() < .14 ? .26 : .05)); o.scale.set(.86 + rnd() * .16, h, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHex(0x8a8780).multiplyScalar(.42 + rnd() * .5)); } g.add(im);
    for (const y of [.55, 1.6]) mesh(g, new THREE.BoxGeometry(N * .3, .07, .05), std(0x3a3632), -.15, y, -.05).userData.noBatch = true; road.solids.push({ minX: -29, maxX: -10.3, minZ: 1.9, maxZ: 3.9 }); return g;
  }
  fence();
  function giant() {
    if (B.P) return B.P; const P = B.P = make(road.group); (P.garment || []).forEach(o => { o.visible = o.name === 'neck'; }); P.legs.forEach(l => { l.th.visible = false; }); P.arms.forEach(a => { a.sh.visible = false; }); if (P.belt) P.belt.visible = false;
    P.root.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = o.receiveShadow = false; o.material = [].concat(o.material).map(m => { const q = m.clone(); q.fog = false; if (q.map && q === m) return q; if (q.emissive) { q.emissive.setHex(0xffffff); q.emissiveMap = q.map; q.emissiveIntensity = .22; } if (q.color) q.color.multiplyScalar(.55); return q; }); if (o.material.length === 1) o.material = o.material[0]; }); P.root.visible = false; return P;
  }
  function parting(dt) {
    if (ctx.zone !== 'road') { if (B.P) B.P.root.visible = false; return; } const D = BIG.find(d => d.when() && !B.gone.has(d.id)); if (!D) { if (B.P) B.P.root.visible = false; return; }
    const P = giant(), p = ctx.anchor.position; if (B.at !== D) { B.at = D; B.step = 0; B.sink = 0; B.seen = 0; P.root.scale.setScalar(D.k); }
    const x = D.x + B.step * D.k * .085, c = V(x, D.y + D.k * .12, D.z), d = Math.hypot(p.x - x, p.z - D.z), on = sees(c, .8) && d < D.from; B.vis = on ? Math.min(1, (B.vis || 0) + dt * .5) : Math.max(0, (B.vis || 0) - dt * .3); P.root.visible = d < D.from + 20;
    if (on) { B.seen += dt; B.off = 0; if (B.seen > .7) { F.add('nephew-seen'); if (B.seen > 2.2) W0.first('big-' + D.id, { fence: 'behind · is where · the front · is kept', church: 'he kneels · so that · nobody asks · how tall', house: 'the house · fits · if it is · folded' }[D.id]); if (D.id === 'fence' && !B.told) { B.told = true; A()?.setMuffle?.(true, 1.2); ctx.after(3.5, () => A()?.setMuffle?.(false, 2), 'nephew-big'); } } }
    else { B.off += dt; if (B.off > 1.1 && B.seen > .7 && B.step < D.run) { B.step++; B.off = .2; } }
    // he goes down as a lift goes down. Nobody ducks like that
    if (B.sink || B.seen > 11 || d < D.near && B.seen > .3) { if (!B.sink) A()?.mechanicalTone(41, 34, 5, 'sine', .1, 0); B.sink += dt * .055 * D.k; if (B.sink > D.k * .34) { B.gone.add(D.id); B.at = null; P.root.visible = false; if (D.id === 'fence') left(x); return; } }
    P.root.position.set(x, D.y - 1.56 * D.k - B.sink, D.z); away(P, .04 + Math.sin(S.t * .23) * .015);
  }
  function left(x) { if (B.comb) return; B.comb = true; comb('road', Math.max(-27, Math.min(-15, x)), .02, 4.9); ctx.look(road.group, Math.max(-27, Math.min(-15, x)), .1, 4.9, 'A comb', 'A man’s comb, two teeth missing. The hairs in it are the length of your arm.', 2.2); }

  // ---- the watching ----------------------------------------------------------------------------------------------------------
  // between two places he has gone to look, he is seen looking. The branches are out of focus because whoever it is, is not
  // interested in the branches
  const twig = ctx.canvasTex(1024, 576, (c, w, h) => { c.clearRect(0, 0, w, h); c.filter = 'blur(13px)'; const r = (a, b) => a + rnd() * (b - a), limb = (x, y, a, l, t, n) => { if (l < 26 || n > 6) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.strokeStyle = n < 2 ? '#191714' : '#211e1a'; c.lineWidth = t; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2 + r(-14, 14), (y + y2) / 2 + r(-14, 14), x2, y2); c.stroke(); limb(x2, y2, a + r(-.35, .2), l * .82, t * .72, n + 1); if (rnd() < .8) limb(x2, y2, a + r(.4, .95) * (rnd() < .5 ? -1 : 1), l * .62, t * .55, n + 1); };
    limb(-40, 600, -.62, 260, 120, 0); limb(1070, 560, -2.5, 280, 130, 0); limb(180, 640, -1.2, 170, 60, 1); limb(860, -40, 2.1, 150, 54, 1); limb(1040, 120, 2.9, 190, 60, 1); });
  const ink = (paint, blur = 9) => ctx.canvasTex(1024, 576, (c, w, h) => { c.clearRect(0, 0, w, h); paint(c, w, h, (a, b) => a + rnd() * (b - a)); if (blur) { const t = document.createElement('canvas'); t.width = w; t.height = h; const k = t.getContext('2d'); k.filter = `blur(${blur}px)`; k.drawImage(c.canvas, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.drawImage(t, 0, 0); } });
  // a crack in something, and what grows along the edge of it is hair
  const crack = (c, w, h, r) => { c.fillStyle = '#040404'; c.fillRect(0, 0, w, h); const L = [], Q = [], n = 15; for (let i = 0; i <= n; i++) { const u = i / n, y = -20 + u * (h + 40), o = 24 + Math.sin(u * Math.PI) * 150, m = w * .5 + Math.sin(u * 5.2) * 46; L.push([m - o * r(.75, 1.2), y]); Q.push([m + o * r(.75, 1.2), y]); } c.globalCompositeOperation = 'destination-out'; c.beginPath(); L.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); Q.reverse().forEach(([x, y]) => c.lineTo(x, y)); c.fill(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#050505'; for (const [E1, d] of [[L, 1], [Q, -1]]) for (let i = 0; i < 150; i++) { const k = Math.floor(rnd() * (E1.length - 1)), f = rnd(), x = lerp(E1[k][0], E1[k + 1][0], f), y = lerp(E1[k][1], E1[k + 1][1], f), l = r(14, 70); c.lineWidth = r(.8, 3); c.beginPath(); c.moveTo(x - d * 8, y); c.quadraticCurveTo(x + d * l * .6, y + r(-10, 16), x + d * l, y + r(4, 44)); c.stroke(); } };
  const key = (c, w, h) => { c.fillStyle = '#030303'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(w / 2, h * .37, 148, 0, 7); c.fill(); c.beginPath(); c.moveTo(w / 2 - 66, h * .5); c.lineTo(w / 2 + 66, h * .5); c.lineTo(w / 2 + 128, h * .98); c.lineTo(w / 2 - 128, h * .98); c.fill(); };
  const lattice = (c, w, h) => { c.fillStyle = '#060403'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out'; const s = 128; for (let j = -1; j < 6; j++) for (let i = -1; i < 9; i++) { const x = i * s + (j % 2 ? s / 2 : 0) + 32, y = j * s * .92 + 32, q = 53; c.beginPath(); c.moveTo(x, y - q); c.lineTo(x + q, y); c.lineTo(x, y + q); c.lineTo(x - q, y); c.fill(); } };
  const cloth = (c, w, h, r) => { for (const [x, d] of [[0, 1], [w, -1]]) { let e = x + d * 330; c.fillStyle = '#0b0b0a'; c.beginPath(); c.moveTo(x - d * 20, -20); c.lineTo(e + d * 60, -20); for (let y = 0; y <= h + 40; y += 60) { e += r(-22, 20); c.lineTo(e, y); } c.lineTo(x - d * 20, h + 40); c.fill(); for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(120,118,110,.13)'; c.lineWidth = r(8, 24); c.beginPath(); c.moveTo(x + d * r(20, 290), -20); c.lineTo(x + d * r(20, 290), h + 20); c.stroke(); } } };
  const link = (c, w, h, r) => { c.strokeStyle = '#15120f'; c.lineWidth = 15; const s = 150; for (let x = -h; x < w + h; x += s) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h, h); c.moveTo(x + h, 0); c.lineTo(x, h); c.stroke(); } c.globalCompositeOperation = 'destination-out'; c.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, q = r(.8, 1.2); c.lineTo(w * .5 + Math.cos(a) * 270 * q, h * .5 + Math.sin(a) * 205 * q); } c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#11130d'; for (let i = 0; i < 60; i++) { c.beginPath(); c.ellipse(r(0, w), rnd() < .5 ? r(-20, 120) : r(h - 90, h + 20), r(20, 54), r(14, 30), r(0, 3), 0, 7); c.fill(); } };
  // from where. Nobody is ever found there. There is always one small thing that is not where it was, and it does not say who
  const SPOTS = [
    { id: 'twigs', zone: 'road', tex: twig, y: 1.12, fov: 24, dur: 6.4, when: () => F.has('primo-gone') && (F.has('talked-remo') || F.has('talked-widow') || F.has('visited-church')), say: 'very small · from in here', mark: ['Flattened grass', 'Two hollows, side by side, where somebody has been kneeling. They are dry. A comb.'], comb: true },
    { id: 'home', zone: 'home', paint: crack, y: 1.34, fov: 30, dur: 5.6, when: () => F.has('primo-gone'), mark: ['The plaster', 'A crack in the plaster. It has always been there. Somebody has combed it.'] },
    { id: 'church', zone: 'church', paint: lattice, y: 1.7, fov: 30, dur: 6, when: () => F.has('nephew-watched') || F.has('listened-to-white'), mark: ['The floor', 'A patch on the brick, no larger than a hand, that is warm.'] },
    { id: 'abattoir', zone: 'abattoir', paint: cloth, y: 1.5, fov: 28, dur: 5.4, when: () => true, mark: ['A drip', 'It has dripped everywhere on this floor but here. The dry part has feet.'] },
    { id: 'link', zone: 'road', paint: link, y: 1.5, fov: 20, dur: 6, when: () => F.has('darkroom-cleared') || F.has('nephew-bath'), say: 'whoever looks · is not · the one looking', mark: ['Cigarette ends', 'Seven, in a row, by length. None of them has been lit.'] },
    { id: 'ruin', zone: 'ruin', paint: key, y: 1.02, fov: 30, dur: 5.2, when: () => F.has('primo-gone'), mark: ['Breath', 'On the wall, at the height of a man who is bending: wet, round, and going.'] }];
  const card = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: twig, transparent: true, depthWrite: false, depthTest: false, fog: false })); card.renderOrder = 50; card.visible = false; card.frustumCulled = false; card.userData.noBatch = true; road.group.add(card);
  let lids = null; const lid = (k) => { if (!lids) { if (!k) return; lids = document.createElement('div'); lids.id = 'lids'; document.body.appendChild(lids); } lids.style.setProperty('--k', k.toFixed(3)); lids.hidden = !k; };
  const W = { on: false, t: 0, still: 0, gone: new Set(), next: 0, get done() { return W.gone.has('twigs'); } };
  // out of doors it is among the trees; indoors it is wherever the wall is
  function place(D, p) {
    const f = G.facing(), l = V(f.z, 0, -f.x), Z = ctx.zones[D.zone]; if (D.zone === 'road') { for (const [a, b] of [[7, 7], [7, -7], [2, 10], [2, -10], [11, 4], [11, -4]]) { const q = p.clone().addScaledVector(f, a).addScaledVector(l, b); q.y = 0; if (!blocked(q, p)) return q; } return null; }
    let best = null, far = 2.6; const b = Z.bounds; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, d = V(Math.sin(a), 0, Math.cos(a)); if (d.dot(f) > .8) continue; let r = .4; for (; r < 9; r += .15) { const x = p.x + d.x * r, z = p.z + d.z * r; if (x < b.minX + .1 || x > b.maxX - .1 || z < b.minZ + .1 || z > b.maxZ - .1 || Z.solids.some(s => x > s.minX - .1 && x < s.maxX + .1 && z > s.minZ - .1 && z < s.maxZ + .1)) break; } const u = r * (1 + d.dot(f) * .25); if (u > far) { far = u; best = p.clone().addScaledVector(d, r - .2).setY(0); } } return best;
  }
  function watching(dt, force) {
    if (!W.on) {
      const D = SPOTS.find(d => d.zone === ctx.zone && !W.gone.has(d.id) && (force === d.id || !force && d.when())); if (!D || !free() || !force && (!ctx.quiet() || S.full || S.shot || ctx.elapsed < W.next)) { W.still = 0; return; }
      const p = ctx.anchor.position; if (!force) { if (D.zone === 'road' && Math.hypot(p.x, p.z + 4) < 9) return; W.still += dt; if (W.still < (D.zone === 'road' ? 5 : 14)) return; } const at = place(D, p); if (!at) { W.still = 2; return; }
      W.on = true; W.D = D; W.gone.add(D.id); W.t = 0; W.b = 0; W.at = at; W.still = 0; A()?.setMuffle?.(true, .05); S.full = 1; S.cut = true; card.material.map = D.tex ||= ink(D.paint); ctx.zones[D.zone].group.add(card); card.visible = true;
      if (D.say) ctx.after(1.6, () => W.on && W0.first('w-' + D.id, D.say, { hold: 1.8 }), 'nephew-big');
    }
    W.t += dt; const D = W.D, p = ctx.anchor.position, e = W.at.clone().setY(D.y + Math.sin(W.t * 1.5) * .006), at = V(p.x, 1.28, p.z); W.o = { pos: e, look: at, fov: D.fov, hide: false }; shot(W.o);
    const d = at.clone().sub(e).normalize(); card.position.copy(e).addScaledVector(d, .3); card.lookAt(e); const h = 2 * .3 * Math.tan(D.fov / 2 * Math.PI / 180) * 1.12; card.scale.set(h * 16 / 9 * 1.35, h, 1); card.position.x += Math.sin(W.t * .7) * .0014;
    { const q = (W.t + .9) % 2.9, k = q > 2.62 ? Math.sin((q - 2.62) / .28 * Math.PI) : 0; lid(Math.max(k, 1 - ss(W.t, 0, .16), ss(W.t, D.dur - .14, D.dur))); }   // it has eyelids
    if (!W.b || W.t - W.b > 2.1) { W.b = W.t; A()?.mechanicalNoise(1.0, 520, .8, .05, 0); }
    if (W.t > D.dur || !free()) { const D1 = W.D; W.on = false; card.visible = false; lid(0); unshot(); S.full = 0; S.cut = true; A()?.setMuffle?.(false, .3); W.next = ctx.elapsed + 170; if (W.t > 3) { F.add('nephew-watched'); const g = ctx.zones[D1.zone].group; if (D1.comb) comb('road', W.at.x, .02, W.at.z, 2); ctx.look(g, W.at.x, D1.zone === 'road' ? .15 : 1, W.at.z, ...D1.mark, 2.2); } }
  }
  const blocked = (q, p) => { const b = road.bounds; if (q.x < b.minX + 2 || q.x > b.maxX - 2 || q.z < b.minZ + 2 || q.z > b.maxZ - 2) return true; for (let k = 0; k <= 1; k += .1) { const x = lerp(q.x, p.x, k), z = lerp(q.z, p.z, k); if (k < .93 && road.solids.some(s => x > s.minX - .4 && x < s.maxX + .4 && z > s.minZ - .4 && z < s.maxZ + .4)) return true; } return false; };

  // ---- the bath ------------------------------------------------------------------------------------------------------------------
  const DOOR = G.door, K = { Z: null, phase: 0, t: 0, red: 0, up: 0 };
  // in the house: a door, where there was the wall. A line of white under it, and water
  const dg = new THREE.Group(); dg.position.set(DOOR[0], 0, DOOR[1]); dg.rotation.y = DOOR[2]; ctx.zones.home.group.add(dg); dg.visible = false; dg.userData.noBatch = true;
  { const w = std(0x24201c, .8, { map: G.wood }); mesh(dg, new THREE.BoxGeometry(1.06, 2.16, .05), std(0x050505, 1), 0, 1.08, .0); mesh(dg, new THREE.BoxGeometry(.9, 2.0, .05), w, 0, 1.03, .035); for (const [x, y, a, b] of [[-.5, 1.06, .1, 2.12], [.5, 1.06, .1, 2.12], [0, 2.12, 1.1, .1]]) mesh(dg, new THREE.BoxGeometry(a, b, .09), w, x, y, .035); mesh(dg, new THREE.SphereGeometry(.026, 12, 8), std(0xd8d2c4, .3), .37, 1.0, .09);
    const l = mesh(dg, new THREE.PlaneGeometry(.9, .022), new THREE.MeshBasicMaterial({ color: 0xf4f2ea, fog: false }), 0, .02, .066); l.castShadow = false; const m = mesh(dg, new THREE.PlaneGeometry(1.5, .9), new THREE.MeshBasicMaterial({ map: ctx.softTex(), color: 0xdfe6ea, transparent: true, opacity: .3, depthWrite: false, fog: false }), 0, .014, .42); m.rotation.x = -Math.PI / 2; m.castShadow = false; dg.traverse(o => { o.userData.noBatch = true; }); }
  ctx.zones.home.interactables.push({ id: 'nephew-door', type: 'social', object: dg, point: V(DOOR[0] + Math.sin(DOOR[2]) * .3, 1.2, DOOR[1] + Math.cos(DOOR[2]) * .3), radius: 1.9, off: () => !dg.visible, get prompt() { return K.phase > 3 ? '[ E ] THE DOOR' : '[ E ] THE WATER IS RUNNING'; }, run: () => go(true) });
  function go(inside) {
    if (K.going) return; K.going = true; ctx.block('nephew', true); G.fade(1, .3); A()?.doorCreak?.();
    ctx.after(.45, () => { K.going = false; ctx.block('nephew', false); if (inside) { washroom(); ctx.enter('washroom', [-2.3, 0, 2.2]); G.look(-Math.PI / 2 + .75, -.08); arrive(); } else { G.running(false); ctx.enter('home', [DOOR[0] + Math.sin(DOOR[2]) * 1.0, 0, DOOR[1] + Math.cos(DOOR[2]) * 1.0]); G.look(DOOR[2] + Math.PI, 0); out(); } G.fade(0, .5); }, 'nephew');
  }
  const WET = .56, TX = 0;
  function washroom() {
    if (K.Z) return; const Z = K.Z = ctx.newZone('washroom', 0x060708, .035, { minX: -2.75, maxX: 2.75, minZ: -3.9, maxZ: 3.3 }, [-2.3, 0, 2.2]); Z.ambient.intensity = .16; Z.ambient.color.setHex(0xcfd4d8); Z.moon.intensity = 0; const g = Z.group, box = (x, y, z, w, h, d, m) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);
    const pt = ctx.canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#a3a19a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { const x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 90, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rnd() < .55 ? '34,34,34' : '214,212,204'},${.04 + rnd() * .07})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
      c.strokeStyle = 'rgba(12,12,12,.85)'; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { let x = rnd() * w, y = rnd() < .5 ? 0 : h, d = y ? -1 : 1; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); const n = 5 + rnd() * 9; for (let k = 0; k < n; k++) { x += (rnd() - .5) * 46; y += d * (10 + rnd() * 26); c.lineTo(x, y); if (rnd() < .25) { c.moveTo(x, y); c.lineTo(x + (rnd() - .5) * 60, y + d * 14); c.moveTo(x, y); } } c.stroke(); } const q = c.createLinearGradient(0, h, 0, h * .55); q.addColorStop(0, 'rgba(10,10,10,.6)'); q.addColorStop(1, 'rgba(10,10,10,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    const wall = std(0xb9b7ae, .96, { map: pt }), tile = std(0x5c5b57, .5), H = 3.3; box(0, -.03, -.3, 6, .06, 7.6, tile); box(0, H, -.3, 6, .06, 7.6, wall); box(3, H / 2, -.3, .1, H, 7.6, wall); box(0, H / 2, 3.5, 6, H, .1, wall); box(0, H / 2, -4.1, 6, H, .1, wall); box(-3, H / 2, -1.55, .1, H, 5.1, wall); box(-3, H / 2, 3.1, .1, H, .7, wall); box(-3, 2.9, 1.87, .1, .9, 1.76, wall);
    for (let i = 0; i < 12; i++) { const o = box(-2.75 + i * .5, .003, -.3, .012, .004, 7.6, std(0x1c1c1c)); o.castShadow = false; } for (let i = 0; i < 15; i++) { const o = box(0, .003, -3.8 + i * .5, 6, .004, .012, std(0x1c1c1c)); o.castShadow = false; }
    { const o = mesh(g, new THREE.PlaneGeometry(1.8, 2.5), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }), -2.96, 1.24, 1.87); o.rotation.y = Math.PI / 2; o.castShadow = false; }   // the way out is the one black thing in the room
    Z.solids.push({ minX: TX - .56, maxX: TX + .56, minZ: -3.5, maxZ: 1.62 }); const ex = new THREE.Object3D(); ex.position.set(-2.8, 1.3, 1.87); g.add(ex); Z.interactables.push({ id: 'washroom-out', type: 'social', object: ex, point: ex.position, radius: 1.5, off: () => K.phase > 0 && K.phase < 4, prompt: '[ E ] OUT', run: () => go(false) });
    // the window, too high to be of use, and the light that comes in at it
    { const f = new THREE.MeshBasicMaterial({ color: 0xdfe4e6, fog: false }), o = mesh(g, new THREE.PlaneGeometry(2.3, 1.05), f, 0, 2.5, -4.04); o.castShadow = false; for (let i = 0; i < 6; i++) box(-1.15 + i * .46, 2.5, -4.0, .05, 1.1, .06, std(0x0a0a0a)); for (const y of [1.96, 2.5, 3.04]) box(0, y, -4.0, 2.4, .05, .06, std(0x0a0a0a));
      const l = new THREE.SpotLight(0xe8eef2, 82, 14, .62, .8, 1.25); l.position.set(-1.6, 3.15, -3.6); l.target.position.set(.2, .3, .9); l.castShadow = ctx.shadows !== false; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0006; l.shadow.normalBias = .02; g.add(l, l.target); const b = new THREE.PointLight(0xd6dde2, 5, 7, 1.5); b.position.set(-1.9, 2.4, 2.4); g.add(b); }
    // the bath: enamel, white inside and black out. A man lies in one; this is longer than two
    const enamel = new THREE.MeshPhysicalMaterial({ color: 0xe9e6dc, roughness: .22, clearcoat: .7, side: THREE.DoubleSide }), iron = std(0x131313, .55), L = 4.7, z0 = -1.0, sh = (w, l, r) => { const s = new THREE.Shape(), x = w / 2, y = l / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
    const ring = (w, l, r, t, h, m, y) => { const s = sh(w, l, r); s.holes.push(new THREE.Path(sh(w - t * 2, l - t * 2, Math.max(.02, r - t)).getPoints(10).reverse())); const q = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 }); q.rotateX(-Math.PI / 2); return mesh(g, q, m, TX, y, z0); };
    ring(.98, L, .3, .05, .52, iron, .12); ring(.9, L - .08, .28, .02, .52, enamel, .14); ring(1.06, L + .08, .33, .1, .035, enamel, .64); for (const x of [-.36, .36]) for (const z of [-3.0, 1.0]) mesh(g, new THREE.SphereGeometry(.07, 10, 8), iron, TX + x, .07, z).scale.y = 1.3;
    { const st = std(0x9a9c9c, .25, { metalness: .9 }); mesh(g, new THREE.CylinderGeometry(.018, .018, .9, 10), st, TX, .95, -3.62); const q = mesh(g, new THREE.TorusGeometry(.09, .018, 8, 16, Math.PI), st, TX, 1.4, -3.53); q.rotation.y = -Math.PI / 2; for (const s of [-1, 1]) mesh(g, new THREE.CylinderGeometry(.03, .03, .03, 8), st, TX + s * .1, .92, -3.6); K.jet = mesh(g, new THREE.CylinderGeometry(.012, .009, .82, 8), new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: .1, transparent: true, opacity: .85 }), TX, .97, -3.44); }
    // milk, or something as white. And then what is in it
    const mg = new THREE.ShapeGeometry(sh(.86, L - .14, .26), 10); mg.rotateX(-Math.PI / 2); K.milk = mesh(g, mg, new THREE.MeshPhysicalMaterial({ color: 0xe8e5dc, roughness: .16, clearcoat: .6 }), TX, WET, z0); K.milk.castShadow = false;
    K.blood = gore.flood(.86, L - .14, (x, z) => { const d = Math.hypot(x * 1.5, Math.max(0, 1.35 - z) * .52 + Math.max(0, z - 1.35)), e = Math.hypot(Math.max(0, Math.abs(x) - .17) / .24, Math.max(0, Math.abs(z) - (L / 2 - .34)) / .24); if (e > 1) return 1.02; return Math.min(.98, .06 + d * .36 + Math.sin(z * 11 + Math.sin(x * 17) * 1.6) * .035 + Math.sin(x * 40 + z * 6) * .012); }, { px: 192, rough: .06 }); K.blood.position.set(TX, WET + .003, z0); g.add(K.blood);
    { const f = gore.flood(1.5, 1.7, (x, z) => { const u = x + .6; if (u < 0) return 1.02; const d = Math.hypot(u * .8, z * (1.5 - u * .7)); return Math.min(1.02, .05 + d * .85 + Math.sin(Math.atan2(z, u) * 9) * .05); }, { px: 256 }); f.position.set(TX + 1.1, .009, .9); g.add(f); K.floor = f; }
    // him: his back, his shirt; and at the other end, much too far away, his knees
    const N = K.N = make(g); N.pose = 'sit';  if (N.trousers) N.trousers.visible = false; N.legs.forEach(l => { l.th.visible = false; }); { const m = N.chestMesh.material; m.roughness = .35; m.color.setHex(0xcfccc2); }
    const cloth = std(0x101013, .3), knee = (x, z, h) => { const q = new THREE.Group(); q.position.set(TX + x, WET - .3, z); g.add(q); const a = V(0, h, 0); for (const [to, r0, r1] of [[V(0, -.12, .5), .075, .1], [V(0, -.1, -.4), .07, .058]]) { const d = to.clone().sub(a), o = mesh(q, new THREE.CylinderGeometry(r0, r1, d.length(), 16), cloth); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); } mesh(q, new THREE.SphereGeometry(.075, 16, 12), cloth, 0, h, 0); return q; }; K.knees = [knee(-.15, -2.5, .56), knee(.16, -2.72, .5)];
    // everybody has one. They hang in a row along the wall, each with a letter, and they have never been used
    { const q = new THREE.PlaneGeometry(.34, .92, 8, 8), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = .5 - p.getY(i) / .92, x = p.getX(i); p.setXYZ(i, x * (.16 + y * .8), p.getY(i) - .45, .04 + Math.abs(Math.sin(x * 24)) * .03 * (1 - y * .4)); } q.computeVertexNormals(); const N1 = 12, im = new THREE.InstancedMesh(q, std(0xd8d4c8, 1, { side: THREE.DoubleSide }), N1), pg = new THREE.InstancedMesh(new THREE.CylinderGeometry(.008, .008, .08, 6), iron, N1), o = new THREE.Object3D(); im.userData.noBatch = pg.userData.noBatch = true; im.castShadow = im.receiveShadow = true;
      for (let i = 0; i < N1; i++) { o.position.set(-2.94, 1.75, -3.7 + i * .41); o.rotation.set(0, Math.PI / 2, 0); o.scale.set(1, .96 + (i * 7 % 5) * .02, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); o.position.x = -2.91; o.rotation.set(0, 0, Math.PI / 2); o.scale.set(1, 1, 1); o.updateMatrix(); pg.setMatrixAt(i, o.matrix); } g.add(im, pg); }
    // where the water goes: at the far end, where his feet would be
    { const t = ctx.canvasTex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); for (let a = 0; a < 5; a++) for (let i = 0; i < 260; i++) { const u = i / 260, th = a * 1.2566 + u * 9, d = 8 + u * u * 116; c.fillStyle = `rgba(6,2,2,${.75 * (1 - u)})`; c.beginPath(); c.arc(128 + Math.cos(th) * d, 128 + Math.sin(th) * d, 2 + u * 7, 0, 7); c.fill(); } c.fillStyle = '#020101'; c.beginPath(); c.arc(128, 128, 17, 0, 7); c.fill(); }); const o = K.whirl = mesh(g, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, fog: false }), TX, WET + .006, z0 - L / 2 + .55); o.rotation.x = -Math.PI / 2; o.castShadow = false; o.visible = false; }
    // the hook, the towel
    const tw = K.towel = new THREE.Group(); tw.position.set(-1.3, 1.75, 3.42); g.add(tw); mesh(tw, new THREE.CylinderGeometry(.008, .008, .08, 6), iron, 0, 0, -.0).rotation.x = Math.PI / 2; { const q = new THREE.PlaneGeometry(.44, .95, 14, 14), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = .5 - p.getY(i) / .95, x = p.getX(i); p.setXYZ(i, x * (.12 + y * .8), p.getY(i) - .46, -.05 - Math.abs(Math.sin(x * 26)) * .03 * (1 - y * .5)); } q.computeVertexNormals(); K.cloth = mesh(tw, q, std(0xe6e2d6, 1, { side: THREE.DoubleSide })); }
    Z.interactables.push({ id: 'towel', type: 'social', object: tw, point: V(-1.3, 1.2, 3.2), radius: 1.9, off: () => K.phase !== 1, prompt: '[ E ] THE TOWEL', run: () => { K.phase = 2; K.cloth.visible = false; A()?.mechanicalNoise(.2, 1500, 1, .06, 0); say('(They all have a letter sewn on them. This one has yours, and it is the only one that is damp.)'); } });
    const nx = new THREE.Object3D(); nx.position.set(TX, 1, 1.9); g.add(nx); K.give = nx; Z.interactables.push({ id: 'give-towel', type: 'social', object: nx, point: V(TX, 1.0, 1.7), radius: 1.9, off: () => K.phase !== 2 && K.phase !== 1, get prompt() { return K.phase === 2 ? '[ E ] GIVE THE TOWEL' : '[ E ] SPEAK'; }, run: () => K.phase === 2 ? give() : say(K.who ? K.who.nm + ': Towel.' : '(The head nods, under the water that is running down it.)') });
    const pl = new THREE.Object3D(); pl.position.set(TX, .6, .9); g.add(pl); Z.interactables.push({ id: 'plughole', type: 'story', object: pl, point: V(TX, .8, .6), radius: 2.0, off: () => K.phase < 5, prompt: '[ E ] LOOK', run: () => say('(Dry. Dust on the enamel. In the plughole there is hair, of three colours.)') });
    K.dry = [K.jet, K.whirl, K.milk, K.blood, K.floor, ...K.knees, N.root];
  }
  const say = (t) => ctx.line(t);
  function washer() {   // whoever is left to do it. Her own body, for as long as he is in there; the one at the table is in another room
    const k = ['ines', 'anna', 'livia', 'marta'].find(q => ctx.mortality.here(q)); if (!k) return null; const n = ctx.person(k); if (!n?.rig) return null; const P = G.person(n.rig.key, n.rig.spec); P.look = null; P.lookW = 0; P.pose = 'stand'; P.noGesture = true; P.root.traverse(o => { o.userData.noBatch = true; }); P.root.traverse(o => { if (!o.isMesh) return; const f = (m) => { const c = m.color; if (!c || c.r < Math.max(c.g, c.b) * 1.9) return m; const q = m.clone(), l = c.r * .4 + c.g * .4 + c.b * .2; q.color.setRGB(l, l, l); return q; }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); }); K.Z.group.add(P.root); for (let i = 0; i < 12; i++) G.step(P, .05); return { k, P, nm: k.toUpperCase() };
  }
  function arrive() {
    if (K.phase >= 4) { K.phase = 5; K.dry.forEach(o => { o.visible = false; }); if (K.who) K.who.P.root.visible = false; return; }
    G.running(true); if (K.phase) return; K.who = washer(); K.phase = 1; K.t = 0; F.add('nephew-bath'); ctx.block('nephew', true); shot({ pos: V(TX, 2.02, 3.2), look: V(TX, .62, -1.2), fov: 50, hide: true }); if (!G.test) G.warm(K.Z.group, 'washroom');
    ctx.after(2.4, () => W0.first('bath', 'warm · is what · he calls it'), 'nephew');
    ctx.after(6.5, () => { unshot(); ctx.block('nephew', false); if (K.who) { say(K.who.nm + ': Towel.'); say(K.who.nm + ': Don’t come round the front.'); } }, 'nephew');
  }
  function give() {
    K.phase = 3; K.t = 0; ctx.block('nephew', true); if (K.who) say(K.who.nm + ': Thank you.'); shot({ pos: V(TX - 1.62, 1.06, 1.24), look: V(TX, .96, 1.24), fov: 36, hide: true });
    ctx.after(2.0, () => { if (K.who) { const next = chain()[0]; say(K.who.nm + ': He’s ' + (next ? nm(next) + '’s nephew. Ask ' + nm(next) + '.' : 'your nephew, isn’t he?')); } }, 'nephew');
    ctx.after(3.6, () => { K.up = 1; }, 'nephew');                                                     // a hand comes up off the edge and finds her face
    ctx.after(5.0, () => W0.say('he never asks · this · is how he asks', { at: [6, 16] }), 'nephew');
    ctx.after(6.2, () => { K.pour = 1; A()?.mechanicalNoise(1.6, 300, .7, .12, 0); A()?.setMuffle?.(true, .4); }, 'nephew');
    ctx.after(7.6, () => { shot({ pos: V(TX - .92, 1.13, 1.0), look: V(TX - .03, 1.09, 1.2), fov: 36, hide: true }); }, 'nephew');
    ctx.after(9.0, () => { if (K.who) say(K.who.nm + ': (into the palm) He does that when he’s happy.'); }, 'nephew');
    // and then it is seen from where he sees it. There is one person fewer, and nobody has got up
    ctx.after(12.2, () => { K.void = K.t; if (K.who) K.who.P.root.visible = false; A()?.dropOut?.(.6); shot({ pos: V(TX, 3.2, -.75), look: V(TX, .4, -1.04), fov: 80, hide: true }); }, 'nephew');
    ctx.after(13.2, () => W0.say('she was only kneeling · because · he thought of knees', { at: [62, 20] }), 'nephew');
    ctx.after(18.6, () => { G.fade(1, .04); }, 'nephew');
    ctx.after(19.1, () => { unshot(); G.fade(0, .5); A()?.setMuffle?.(false, 1); ctx.block('nephew', false); K.phase = 4; K.N.root.visible = false; K.knees.forEach(q => { q.visible = false; }); say(K.who ? '(There is nobody kneeling there. There are two wet places on the floor, and the tap is still running.)' : '(There is nobody in it.)'); ctx.truth('In the washroom somebody was being washed. You handed over the towel.'); }, 'nephew');
  }
  const nm = (k) => k[0].toUpperCase() + k.slice(1), CHAIN = ['ines', 'dario', 'walter', 'livia', 'franco', 'marta', 'sergio', 'anna', 'pino'];
  const chain = () => CHAIN.filter(k => ctx.mortality.here(k) && k !== K.who?.k && !(S.asked || (S.asked = new Set())).has(k));
  // eight pictures a second, as if somebody had moved them by hand between one and the next. The joints are right; it is time that is not
  function bath(dt) {
    if (ctx.zone !== 'washroom' || !K.Z || K.phase >= 5) return; K.t += dt; K.acc = (K.acc ?? 1) + dt; const p = ctx.anchor.position; if (!K.front && K.phase < 3 && p.z < -.2 && K.who && ctx.quiet()) { K.front = true; say(K.who.nm + ': He hasn’t decided yet.'); }
    K.jet.scale.x = 1 + Math.sin(S.t * 31) * .12; if (K.acc < .125) return; const h = K.acc > .9 ? .125 : K.acc; K.acc = 0; const N = K.N, P = K.who?.P, t = S.t; K.lift = Math.min(1, (K.lift || 0) + (K.up ? h / 2.6 : 0)); const up = ss(K.lift, 0, 1), won = ss(K.lift, .85, 1);
    if (N.root.visible) {
      G.step(N, h); hipsAt(N, N.root, V(TX, .3, .9), Math.PI, -.1); bend(N, .04 + Math.sin(t * .8) * .012, .06 + Math.sin(t * .8) * .012, -.06, 0, 0); N.root.updateMatrixWorld(true);
      if (P?.root.visible) {
        G.step(P, h); hipsAt(P, P.root, V(TX, .475 * P.k, 1.7), Math.PI, .1); bend(P, .3 - won * .1, .2 - won * .1, .22 - up * .28, 0, Math.sin(t * .9) * .03 * (1 - up)); for (const i of [0, 1]) { const w = P.legs[i].th.getWorldPosition(V()); leg(P, i, V(w.x, .06, w.z + .42), { foot: .95 }); } P.eyesShut = up; P.root.updateMatrixWorld(true);
        const H = jointAt(N.head, 0, .06, 0); for (const i of [0, 1]) { const s = Math.sign(P.arms[i].sh.getWorldPosition(V()).x - TX) || 1, a = t * 2.1 + (s > 0 ? 0 : 2.2), k = 1 - won; G.reach(P, i, V(H.x + s * (.115 + won * .06), H.y + .045 + Math.sin(a) * .028 * k - won * .2, H.z + .12 + Math.cos(a) * .03 * k), V(s * .8, -.55, .3), 1); G.pose(P.arms[i].H, k > .5 && Math.sin(a) > 0 ? 'spread' : 'open', 1, .3, P.arms[i].sd); }
      }
      const near = N.arms.map((q, i) => [q.sh.getWorldPosition(V()).x, i]).sort((a, b) => a[0] - b[0])[0][1];
      for (const i of [0, 1]) { const s = i === near ? -1 : 1, T = V(TX + s * .47, .72, .46), po = V(s, .25, .35); if (i === near && P?.root.visible && up > 0) { const f = jointAt(P.head, 0, .045, .13).add(V(-.03, -.04, .0)); T.lerp(f, up); T.x -= Math.sin(up * Math.PI) * .14; T.y += Math.sin(up * Math.PI) * .06; po.lerp(V(-1, -.7, -.2), up); } G.reach(N, i, T, po, 1); G.pose(N.arms[i].H, i === near && up > .5 ? 'spread' : 'relaxed', 1, .3, N.arms[i].sd); }
      away(N, .14);
    }
    const sink = K.void ? ss(K.t - K.void, .8, 6.4) : 0; if (K.pour) { K.red = Math.min(1, K.red + h / 6.5); K.blood.userData.reach(K.red); K.floor.userData.reach(ss(K.red, .55, 1)); }
    for (const [o, y] of [[K.milk, 0], [K.blood, .003], [K.whirl, .008]]) o.position.y = WET + y - sink * .24; K.whirl.visible = sink > 0; K.whirl.material.opacity = Math.min(1, sink * 3); K.whirl.rotation.z = -t * 3.2; K.whirl.scale.setScalar(.25 + sink * .55);
    K.knees.forEach((q, i) => { q.position.y = WET - .3 + Math.sin(t * .8 + i * .4) * .012 - sink * .2; });
  }
  function out() { if (K.phase === 4) { K.phase = 5; ctx.after(1, () => A()?.setMuffle?.(false, .2), 'nephew'); } }
  // whose is he? Everybody knows. It goes round the table and comes back
  function whose() {
    if (K.phase < 5 || ctx.zone !== 'home' || !ctx.quiet() || !free()) return; S.asked ||= new Set(); const p = ctx.anchor.position; if (S.askAt && ctx.elapsed - S.askAt < 14) return;
    for (const k of CHAIN) { if (S.asked.has(k) || k === K.who?.k || !ctx.mortality.here(k)) continue; const n = ctx.person(k); if (!n || n.object.parent !== ctx.zones.home.group || !n.object.visible || n.hunting || n.object.position.distanceTo(p) > 2.7) continue; S.asked.add(k); S.askAt = ctx.elapsed; const L = CHAIN.filter(q => q !== k && !S.asked.has(q) && ctx.mortality.here(q)), to = L[0]; say(`${k.toUpperCase()}: ` + (S.asked.size > 4 || !to ? 'The nephew? He’s yours. We all thought he was yours.' : [`Mine? No. ${nm(to)}’s.`, `He’s ${nm(to)}’s. On the mother’s side.`, `${nm(to)}’s. He’s shot up, hasn’t he?`, `Don’t point. He’s ${nm(to)}’s.`][(S.asked.size - 1) % 4])); return; }
  }
  // afterwards, now and then, one of them is holding a cheek. They do not stop eating
  const H = { list: [], next: 0 };
  function cheeks(dt) {
    if (S.table) return;
    if (ctx.zone !== 'home' || K.phase < 5) { drop(); return; } if ((H.next -= dt) > 0) return; H.next = 9 + Math.random() * 6; drop(); if (ctx.emptying?.RITE?.plugs || ctx.society?._req?.scene) return;
    const all = CHAIN.concat(['gabri', 'ottavio']).map(k => ctx.person(k)).filter(n => n?.rig && n.object.visible && n.object.parent === ctx.zones.home.group && !n.dead && !n.walking && !n.hunting && !n.prone && !n.bodyPose).sort(() => Math.random() - .5).slice(0, S.table ? 11 : 2 + (F.has('nephew-legs') ? 2 : 0)); all.forEach(hold);
  }
  function hold(n) { const o = { n, w: 0 }; H.list.push(o); n.rig.over = (P, dt) => { o.w = Math.max(0, Math.min(1, o.w + dt * (o.out ? -1.4 : 1.2))); if (o.out && !o.w) { P.over = null; return; } cheek(P, 0, o.w * o.w * (3 - 2 * o.w), dt); }; }
  function drop() { for (const o of H.list.splice(0)) o.out = true; }

  // ---- the legs ---------------------------------------------------------------------------------------------------------------------
  const Q = { on: false, t: 0, c: 0, st: '', near: 0 };
  let hide = null; function calfParts() {
    if (hide) return hide; const map = deadSkinTexture(7), skin = std(0xb9b6ae, .62, { map }), hoof = std(0x141210, .4), wet = gore.wetMat(), bone = std(0xe9e2d0, .5); hide = { skin, hoof, wet, bone }; return hide;
  }
  function calfLeg(L = .78) {   // from the top: cut, knee, shank, hoof
    const { skin, hoof, wet, bone } = calfParts(), g = new THREE.Group(), pr = [[.0, 0], [.058, -.005], [.066, -.08], [.05, -.2], [.036, -.32], [.045, -.37], [.03, -.44], [.024, -.6], [.034, -.7], [.03, -.73], [0, -.735]].map(([r, y]) => new THREE.Vector2(r, y * L / .78)).reverse(); const m = mesh(g, new THREE.LatheGeometry(pr, 16), skin); m.scale.z = 1.18; const h = mesh(g, new THREE.CylinderGeometry(.032, .046, .075, 12), hoof, 0, -.76 * L / .78, .008); h.scale.z = 1.2; mesh(g, new THREE.BoxGeometry(.004, .07, .06), wet, 0, -.76 * L / .78, .03);
    const c = mesh(g, new THREE.SphereGeometry(.06, 14, 8), wet, 0, .0, 0); c.scale.y = .28; mesh(g, new THREE.CylinderGeometry(.017, .02, .07, 10), bone, 0, .025, 0); for (let i = 0; i < 7; i++) { const l = .06 + rnd() * .16, o = mesh(g, new THREE.CapsuleGeometry(.005 + rnd() * .006, l, 3, 6), wet, Math.cos(i) * .058, -.02 - l / 2, Math.sin(i) * .066); o.scale.z = .6; } g.traverse(o => { o.userData.noBatch = true; }); return g;
  }
  function manLeg() { const { wet, bone } = calfParts(), g = new THREE.Group(), cl = std(0x17171a, .8), a = mesh(g, new THREE.CylinderGeometry(.082, .06, .42, 16), cl, 0, -.21, 0), b = mesh(g, new THREE.CylinderGeometry(.06, .048, .42, 16), cl, 0, -.6, 0); b.rotation.x = .12; mesh(g, new THREE.SphereGeometry(.062, 12, 10), cl, 0, -.42, .0); const s = mesh(g, shoeGeometry(false, false), std(0x0e0e10, .3), 0, -.84, -.02); s.rotation.x = .1; const c = mesh(g, new THREE.SphereGeometry(.078, 14, 8), wet, 0, 0, 0); c.scale.y = .3; mesh(g, new THREE.CylinderGeometry(.022, .024, .09, 10), bone, 0, .03, 0); a.castShadow = true; g.traverse(o => { o.userData.noBatch = true; }); return g; }
  function buildLegs() {
    if (Q.g) return; const g = Q.g = new THREE.Group(); g.visible = false; g.userData.noBatch = true; road.group.add(g); const { skin, hoof, wet, bone } = calfParts();
    // a road of it, from verge to verge
    const f = Q.flood = gore.flood(11.5, 6.4, (x, z) => { const e = Math.abs(z) / (2.5 + Math.sin(x * 1.1) * .34 + Math.sin(x * 2.7 + 1) * .2), end = Math.abs(x) / 5.6; if (e > 1 || end > 1) return 1.02; return Math.min(.97, .05 + e * .3 + Math.abs(x) * .11 + Math.sin(x * 7 + z * 5) * .015); }, { px: 512, rough: .3 }); f.position.set(0, .016, 0); if ('clearcoat' in f.material) f.material.clearcoat = 0; f.material.roughness = .8; g.add(f); for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, s = gore.splash(g, V(Math.cos(a) * 4.8, .018, Math.sin(a) * 2.9), V(0, 1, 0), .5 + rnd() * 1.1, i % 3); s.renderOrder = 1; }
    // the calf, on its side, emptied. Its one leg
    const c = new THREE.Group(); c.position.set(-1.75, .02, -.65); c.rotation.y = .5; g.add(c); const bg = new THREE.SphereGeometry(1, 40, 28), p = bg.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const w = .27 + .05 * Math.sin(x * 2.4 + .5) - .05 * x * x; y *= w * .82; z *= w; x *= .72; if (y < 0) y *= .62; const open = Math.exp(-(((x + .05) / .4) ** 2)) * ss(z, .02, .2) * ss(y, -.05, .12); z -= open * .16; y -= open * .06; p.setXYZ(i, x, y, z); } bg.computeVertexNormals(); mesh(c, bg, skin, 0, .17, 0);
    { const q = mesh(c, new THREE.SphereGeometry(1, 28, 18), wet, -.05, .2, .1); q.scale.set(.38, .1, .12); q.rotation.x = .7; for (let i = 0; i < 8; i++) { const r = mesh(c, new THREE.TorusGeometry(.17, .011, 6, 16, 1.9), bone, -.34 + i * .085, .13, .05); r.rotation.set(0, Math.PI / 2, 0); r.rotation.z = -.35; } }
    { const n = mesh(c, new THREE.CapsuleGeometry(.105, .3, 6, 14), skin, .78, .16, .04); n.rotation.z = -1.35; const h = mesh(c, new THREE.SphereGeometry(.13, 20, 14), skin, 1.08, .13, .08); h.scale.set(1.35, .82, .86); const mz = mesh(c, new THREE.SphereGeometry(.075, 16, 12), hoof, 1.25, .1, .1); mz.scale.set(1.1, .8, 1); const er = mesh(c, new THREE.SphereGeometry(.07, 12, 8), skin, .97, .24, .17); er.scale.set(.5, 1.3, .25); er.rotation.z = .6; const ey = mesh(c, new THREE.SphereGeometry(.02, 12, 10), new THREE.MeshPhysicalMaterial({ color: 0x0a0a0a, roughness: .05, clearcoat: 1 }), 1.1, .2, .165); ey.castShadow = false; for (const [x, z] of [[-.5, -.12], [.45, .1], [.5, -.12]]) { const s = mesh(c, new THREE.SphereGeometry(.062, 14, 8), wet, x, .12, z + .18); s.scale.z = .3; } const l = calfLeg(.7); l.position.set(-.55, .14, .16); l.rotation.set(-1.35, 0, .3); c.add(l); }
    c.traverse(o => { o.userData.noBatch = true; });
    // laid out in a row, as tools are
    for (let i = 0; i < 2; i++) { const l = calfLeg(.74); l.position.set(1.35 + i * .3, .065, -.55); l.rotation.set(-Math.PI / 2, 0, .06 - i * .1); g.add(l); } const m = manLeg(); m.position.set(2.0, .09, -.5); m.rotation.set(-Math.PI / 2, 0, -.05); g.add(m); { const l = manLeg(); l.position.set(2.32, .09, -.52); l.rotation.set(-Math.PI / 2, 0, .04); g.add(l); }
    const N = Q.N = make(g); Q.leg = calfLeg(); g.add(Q.leg); Q.fix = calfLeg(); N.hips.add(Q.fix); Q.fix.position.set(N.legs[1].th.position.x, -.02, 0); { const s = N.chestMesh.material; s.color.setHex(0xd9d6cc); }
    N.legs.forEach(l => { l.th.scale.setScalar(.001); }); N.legs[0].th.scale.setScalar(1); const st = gore.wetMat({ transparent: true, opacity: .92 }); const r = mesh(N.hips, new THREE.SphereGeometry(.11, 14, 10), st, N.legs[1].th.position.x, -.03, 0); r.scale.set(.85, .7, 1); for (let i = 0; i < 5; i++) mesh(N.hips, new THREE.CapsuleGeometry(.006, .1 + rnd() * .16, 3, 6), st, N.legs[1].th.position.x + (i - 2) * .025, -.14, .03 * (i % 2));
    const l = Q.lamp = new THREE.SpotLight(0xe9edf0, 120, 15, .72, .55, 1.3); l.position.set(-.8, 6.4, 1.6); l.target.position.set(0, 0, -.2); l.castShadow = false; g.add(l, l.target); if (!G.test) G.warm(g, 'road');
  }
  const legsDue = () => !Q.done && !Q.on && ctx.emptying?.RITE?.hospitalDone && ctx.emptying.RITE.hospital?.phase !== 'report-due' && F.has('primo-gone');
  function startLegs() {
    if (F.has('butcher-ledger') || ctx.collected.has('butcher-ledger')) { Q.done = true; return; } buildLegs(); Q.on = true; Q.t = 0; Q.st = 'work'; Q.x = .4; Q.z = 9.5; Q.g.position.set(Q.x, 0, Q.z); Q.g.visible = true; Q.flood.userData.reach(1); Q.yaw = 2.2; const k = 'walter', n = ctx.person(k);
    if (n && ctx.mortality.here(k) && !n.hunting && !n.dead && !ctx.society?._req?.scene && !ctx.figure?.S?.walter) { ctx.sendTo(k, 'road', Q.x + 1.7, Q.z + 1.0, Math.atan2(-1.6, -1.0)); if (n.object.parent === road.group) { n.posed = true; n.hunting = false; Q.w = n; if (n.rig) { n.rig.kneel = true; n.rig.bend = .82; } } }
  }
  function legs(dt) {
    if (!Q.on) { if (ctx.zone === 'road' && legsDue() && free()) { const p = ctx.anchor.position; if (Math.hypot(p.x - .4, p.z - 9.5) > 11) startLegs(); } return; }
    if (ctx.zone !== 'road') { if (Q.st !== 'come') finishLegs(Q.near > 0); return; }
    const p = ctx.anchor.position, N = Q.N, d = Math.hypot(p.x - Q.x, p.z - Q.z); Q.t += dt; S.danger = d < 13 || Q.st === 'come'; if (d < 16) Q.near += dt; S.full = d < 24 ? 1 : 0;
    if (Q.near > .1 && !Q.said) { Q.said = 1; ctx.attend?.(V(Q.x, .8, Q.z), { dur: 3, strength: .6, fov: 42, tag: 'nephew' }); A()?.setMuffle?.(true, 1.5); ctx.after(4, () => A()?.setMuffle?.(false, 2), 'nephew-legs'); if (Q.w) ctx.after(2.6, () => say('WALTER: Left. No. His left.'), 'nephew-legs'); ctx.after(Q.w ? 5.5 : 3, () => { if (Q.w) say('WALTER: Face, please.'); ctx.toast('HOLD E  —  HAND ON YOUR FACE'); }, 'nephew-legs'); }
    if (Q.w && Q.near > 13 && Q.said === 1 && ctx.quiet()) { Q.said = 2; say('WALTER: They don’t stay on.'); }
    if (Q.st === 'work') work(dt); else come(dt, p);
    away(N, Q.st === 'work' ? .25 : .05); if (Q.st !== 'work') return;
    const bare = d < 8.5 && S.palm < .5; Q.bare = Math.max(0, (Q.bare || 0) + (bare ? dt : -dt * 2)); if (Q.bare > 3.2 && free() && Q.near > 9) { Q.st = 'rise'; Q.t = 0; A()?.dropOut?.(2); ctx.emptying?.dropOut?.(3); }
    if (Q.near > 6 && d > 15.5) finishLegs(true);
  }
  const _k = V();
  function work(dt) {   // on his hands and one knee. He holds it on, he puts his weight on it, it goes from under him, he reaches for it again
    const N = Q.N; Q.c = (Q.c + dt / 9) % 1; const u = Q.c, on = ss(u, .1, .34), fall = ss(u, .62, .7), dip = on * (1 - fall) * ss(u, .4, .52) * .1 - fall * (1 - ss(u, .74, .98)) * .07;
    G.step(N, dt); const hy = N.hips.position.y, th = 1.36 - dip * .8, o = N.root, sn = Math.sin(Q.yaw), cs = Math.cos(Q.yaw), hip = .62 + dip; o.rotation.order = 'YXZ'; o.rotation.set(th, Q.yaw, fall * (1 - ss(u, .74, .98)) * .16); o.position.set(-sn * hy * Math.sin(th), hip - hy * Math.cos(th), -cs * hy * Math.sin(th));
    N.spine.rotation.set(.1, 0, 0); N.chest.rotation.set(.08, 0, 0); const L = N.legs[0]; L.th.rotation.set(-th - .06, 0, 0); L.kn.rotation.x = 1.5; L.an.rotation.x = .6; Q.fix.visible = on > .98 && fall < .02; Q.fix.rotation.x = -th - .1; o.updateMatrixWorld(true);
    const at = N.hips.localToWorld(_k.set(N.legs[1].th.position.x, -.02, 0)).clone(), lie = V(Q.x + cs * .55 - sn * .2, .07, Q.z - sn * .55 - cs * .2), g = Q.leg; g.visible = !Q.fix.visible; const w = on * (1 - fall); g.position.copy(lie).lerp(at, w).sub(Q.g.position); g.rotation.set(lerp(-Math.PI / 2, 0, w), Q.yaw + (1 - w) * .7, 0);
    if (fall > .1 && !Q.fell) { Q.fell = true; A()?.mechanicalNoise(.18, 260, 1.2, .22, 0); A()?.mechanicalTone(110, 60, .12, 'sine', .14, 0); } if (u < .1) Q.fell = false;
    for (const j of [0, 1]) { const Ar = N.arms[j], sh = Ar.sh.getWorldPosition(V()), side = (sh.x - Q.x) * cs - (sh.z - Q.z) * sn > 0 ? 1 : -1, right = N.legs[1].th.position.x > 0 ? side > 0 : side < 0; if (right) { const q = g.getWorldPosition(V()).lerp(at, w * .4).add(V(0, .02, 0)); G.reach(N, j, q, V(cs * side, .4, -sn * side), 1); G.pose(Ar.H, 'hold', 1, dt, Ar.sd); } else { G.reach(N, j, V(sh.x + sn * .12, .07, sh.z + cs * .12), V(-sn, .1, -cs), 1); G.pose(Ar.H, 'spread', 1, dt, Ar.sd); } }
  }
  function come(dt, p) {   // he stops, he stands up on what he has, and he comes to look
    W0.first('legs', 'four · then two · then · we’ll see');
    const N = Q.N, o = N.root; if (Q.st === 'rise') { if (!Q.up) { Q.up = true; ctx.block('nephew', true); Q.fix.visible = true; Q.leg.visible = false; G.fade(1, .12); ctx.after(.9, () => { G.fade(0, .1); Q.st = 'come'; Q.t = 0; const f = G.facing(); Q.me = p.clone(); Q.dir = f; }, 'nephew-legs'); } G.step(N, dt); return; }
    // one shot: over his parting, Tobia. The hand comes up and takes him by the chin
    const f = Q.dir, l = V(f.z, 0, -f.x), at = p.clone().addScaledVector(f, .78); o.rotation.set(0, Math.atan2(-f.x, -f.z), .05); o.position.copy(at).sub(Q.g.position); o.position.y = .05; Q.fix.rotation.set(0, 0, 0); G.step(N, dt); const L = N.legs[0]; L.th.rotation.x = -.05; L.kn.rotation.x = .1;
    shot({ pos: p.clone().addScaledVector(f, 1.72).addScaledVector(l, .3).setY(1.74), look: p.clone().addScaledVector(l, -.04).setY(1.55), fov: 34, hide: false }); const k = ss(Q.t, .8, 3), i = 0, chin = p.clone().addScaledVector(f, .13).setY(1.5); G.reach(N, i, V(at.x, 1.0, at.z).lerp(chin, k), V(l.x, -.6, l.z), k); G.pose(N.arms[i].H, 'open', 1, dt, N.arms[i].sd);
    if (Q.t > 3.4 && !Q.word) { Q.word = true; if (Q.w) say('WALTER: He’s only comparing.'); }
    if (Q.t > 6.6 && !Q.end) { Q.end = true; F.add('nephew-saw'); G.fade(1, .05); ctx.after(1.0, () => { unshot(); ctx.block('nephew', false); G.fade(0, .8); ctx.wound(); finishLegs(true); say('(There is a thumb of blood under your chin. It is not from your nose.)'); }, 'nephew-legs'); }
  }
  function finishLegs(seen) {
    if (!Q.on) return; Q.on = false; S.danger = false; S.full = 0; ctx.cancel('nephew-legs'); if (Q.w) { const n = Q.w; Q.w = null; if (n.rig) { n.rig.bend = 0; n.rig.kneel = false; } n.posed = false; if (ctx.mortality.here('walter') && !n.hunting && !n.dead) ctx.returnHome(n); } Q.N.root.visible = false; Q.leg.visible = false; Q.lamp.visible = false;
    if (seen) { Q.done = true; F.add('nephew-legs'); ctx.truth('There was a calf on the road. Somebody was trying its legs.'); trail(); } else { Q.near = 0; Q.said = 0; Q.g.visible = false; Q.N.root.visible = Q.leg.visible = Q.lamp.visible = true; }
  }
  // and in the house, from the door to his chair: a hoof, a foot, a hoof, a foot
  function trail() {
    if (Q.trail) return; const T = ctx.seats, to = G.mySeat(); if (!T || !to) return; const g = Q.trail = new THREE.Group(); ctx.zones.home.group.add(g); g.userData.noBatch = true; const { wet } = calfParts(), m = wet.clone(); Object.assign(m, { transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); const from = V(0, .012, 8.1), mid = V(-3.9, .012, 5.6), end = V(to[0] + .35, .012, to[1] + .35), P = new THREE.CatmullRomCurve3([from, mid, end]), n = 24, foot = new THREE.CircleGeometry(1, 20), hf = (() => { const s = new THREE.Shape(); s.absellipse(0, 0, .024, .05, 0, 6.283); return new THREE.ShapeGeometry(s, 14); })();
    for (let i = 0; i < n; i++) { const p = P.getPoint(i / (n - 1)), d = P.getTangent(i / (n - 1)), a = Math.atan2(d.x, d.z), s = i % 2 ? .1 : -.1, put = (geo, sx, sy, f, q = 0) => { const o = new THREE.Mesh(geo, m); o.rotation.set(-Math.PI / 2, 0, a); o.scale.set(sx, sy, 1); o.position.set(p.x + Math.cos(a) * (s + q) + Math.sin(a) * f, .012, p.z - Math.sin(a) * (s + q) + Math.cos(a) * f); o.receiveShadow = true; o.userData.noBatch = true; g.add(o); }; if (i % 2) { put(hf, 1, 1, 0, -.028); put(hf, 1, 1, 0, .028); } else { put(foot, .046, .07, .06); put(foot, .034, .04, -.08); for (let t = 0; t < 5; t++) put(foot, .011 - t * .001, .012, .148 - t * .009, (t - 2) * .019); } }
  }

  // ---- good evening --------------------------------------------------------------------------------------------------------------------
  // emptying.js asks for this between the earplugs and the hatch. `then` lets the house get up
  const E = { on: false, t: 0 };
  function evening(then) {
    if (E.done || !F.has('nephew-bath')) return false; const T = ctx.seats; if (!T?.north) return false; E.done = E.on = true; E.t = 0; E.then = then; E.faced = F.has('nephew-saw'); const Z = ctx.zones.home; if (!E.N) E.N = make(Z.group); const N = E.N; if (!E.nose) drip(N); E.nose.visible = false; E.turn = false; E.k = 0; N.root.visible = true; N.pose = 'sit'; N.root.position.set(T.north[0], -.02, T.north[1]); N.root.rotation.y = Math.atan2(T.top[0] - T.north[0], T.top[1] - T.north[1]); for (let i = 0; i < 10; i++) G.step(N, .05); if (!G.test) G.warm(N.root, 'home');
    drop(); S.table = true; H.next = 1e9; for (const q of ctx.present()) { const n = q.npc || q; if (n?.rig && n.object.visible && !n.dead) hold(n); } ctx.block('nephew', true); S.full = 1; S.cut = true; A()?.setMuffle?.(true, .1);
    const c = V(T.top[0], 0, T.top[1]), n = V(...[T.north[0], 0, T.north[1]]), d = c.clone().sub(n).normalize(), l = V(d.z, 0, -d.x); E.a = { pos: n.clone().addScaledVector(d, -1.5).addScaledVector(l, .06).setY(1.72), look: c.clone().setY(.86), fov: 46, hide: true }; E.b = { pos: n.clone().addScaledVector(d, .98).addScaledVector(l, .1).setY(1.3), look: n.clone().setY(1.17), fov: 30, hide: true }; shot(E.a); S.danger = true;
    const alive = (k) => ctx.mortality.here(k), L = (t, k, s) => ctx.after(t, () => { if (alive(k)) say(k.toUpperCase() + ': ' + s); }, 'nephew'); L(2.6, 'ines', 'Don’t stare. He tried very hard.'); ctx.after(6.4, () => shot(E.b), 'nephew'); ctx.after(8.8, () => { E.turn = true; A()?.mechanicalTone(52, 48, 4, 'sine', .12, 0); }, 'nephew'); ctx.after(9.6, () => W0.first('table', 'first · was only · the first · to be counted', { at: [60, 14], hold: 2 }), 'nephew'); ctx.after(17.2, () => W0.first('field', 'one got · the table · the other · got the field', { at: [8, 18], hold: 2 }), 'nephew');
    if (E.faced) { ctx.after(13.2, () => { N.talk = 1.9; say('TOBIA: Good evening, Tobia.'); }, 'nephew'); L(17, 'sergio', 'Which one do we feed?'); } else { L(13.4, 'sergio', 'He hasn’t got it yet.'); L(16, 'dario', 'You never let him look.'); }
    ctx.after(20.2, () => close(false), 'nephew'); ctx.open?.('nephew-evening', () => close(true)); return true;
  }
  function drip(N) { const o = E.nose = mesh(N.head, new THREE.CapsuleGeometry(.0021, .015, 4, 8), new THREE.MeshBasicMaterial({ color: 0x7a0605, fog: false }), -.0085, .067, N.mouth.position.z + .0065); o.rotation.x = -.12; o.userData.noBatch = true; o.castShadow = false; }
  function table(dt) {
    if (!E.on) return; E.t += dt; const N = E.N; G.step(N, dt); if (!E.turn) { away(N, .06); return; } E.k = Math.min(1, (E.k || 0) + dt / 3.4); const k = ss(E.k, 0, 1); if (!E.faced) { N.root.rotation.y += 0; away(N, .02); N.head.rotateZ(Math.sin(k * Math.PI) * .1); return; }
    // and it is him; or it is very nearly him. It sits a finger too low, and it is the other nostril
    N.head.updateWorldMatrix(true, false); const e = lens(); N.head.getWorldPosition(_h); const a1 = Math.atan2(e.x - _h.x, e.z - _h.z); _q.setFromAxisAngle(Y, a1 + Math.PI * (1 - k)); _q.multiply(_p.setFromAxisAngle(V(0, 0, 1), .13 * k)); N.head.parent.getWorldQuaternion(_p).invert(); N.head.quaternion.copy(_p.multiply(_q)); N.head.position.y = N.hy0 ??= N.head.position.y; if (N.skull) N.skull.position.y = (N.sy0 ??= N.skull.position.y) - .011 * k; N.smile = k * .28; E.nose.visible = E.k > .7;
  }
  function close(cut) { if (!E.on) return; E.on = false; ctx.cancel('nephew'); ctx.close?.('nephew-evening'); unshot(); S.danger = false; S.full = 0; S.cut = true; S.table = false; H.next = 8; drop(); E.N.root.visible = false; ctx.block('nephew', false); A()?.setMuffle?.(false, .3); F.add('nephew-table'); if (cut) { E.done = false; return; } G.fade(1, .02); ctx.after(.5, () => G.fade(0, .3)); E.then?.(); }

  // ---- how much colour there is left ------------------------------------------------------------------------------------------------------
  function bone() {
    if (S.full) return 1; const z = ctx.zone, R = ctx.emptying?.RITE || {}; if (z === 'washroom') return 1; if (z === 'loft') return ctx.anchor.position.x > 3.6 ? 1 : .55; let k = .1; if (F.has('visited-home')) k = .16; if (F.has('primo-gone')) k = .46; if (F.has('darkroom-cleared')) k = .58; if (R.canalDone) k = .68; if (R.hospitalDone) k = .8; if (F.has('listened-to-white')) k = .9; if (z === 'road' || z === 'forest') return Math.max(.06, (B.vis || 0) * .85); // out of doors it is still the world, and the world has colours
    if (z === 'home') k *= .8; if (z === 'abattoir') k = Math.max(k, .74); if (z === 'darkroom') k = Math.max(k, .7); return k;
  }

  // ---- every frame ---------------------------------------------------------------------------------------------------------------------------
  let slow = 0;
  function tick(dt) {
    S.t += dt; if (!ctx.running) return; hand(dt); parting(dt); watching(dt); bath(dt); legs(dt); table(dt); cheeks(dt); if (S.ink !== undefined) { G.engrave(S.ink); if (!S.ink) S.ink = undefined; }
    { const h = S.full > 0 || !!S.shot || ctx.zone === 'washroom' && K.phase < 4 || S.palm > .3; if (h !== S.hud) { S.hud = h; ctx.el('hud')?.classList.toggle('pic', h); } }
    slow += dt; if (slow < .5) return; slow = 0; const p = ctx.anchor.position; dg.visible = F.has('primo-gone') && F.has('visited-porch-after') || K.phase > 0;
    if (F.has('primo-gone') && ctx.zone === 'road') F.add('visited-porch-after'); if (dg.visible && !K.phase && ctx.zone === 'home') { const d = Math.hypot(p.x - DOOR[0], p.z - DOOR[1]); G.running(d < 11, .35 / (1 + d * .25)); if (!K.heard && d < 9 && ctx.quiet()) { K.heard = true; ctx.attend?.(V(DOOR[0], .6, DOOR[1]), { dur: 2.2, strength: .4, tag: 'nephew' }); say('(Somebody is running a bath.)'); } } else if (ctx.zone !== 'washroom') G.running(false);
    whose(); stray(p);
    // the Widow was there when it was taken
    if (ctx.zone === 'ruin' && ctx.collected.has('photo') && ctx.quiet() && ctx.canAct() && ctx.widow?.object?.visible !== false) { if (!S.photo) { S.photo = ctx.elapsed; } else if (!S.w1 && ctx.elapsed - S.photo > 2) { S.w1 = ctx.elapsed; say('WIDOW: He was cold. We all took turns.'); } else if (S.w1 && !S.w2 && ctx.elapsed - S.w1 > 16) { S.w2 = 1; say('WIDOW: He’s got my husband’s ears.'); } }
    // he plants it, whether Tobia has seen anything over the fence or not
    if (!S.primo && ctx.zone === 'road' && !F.has('visited-home') && ctx.primo && ctx.primo.object.position.distanceTo(p) < 7 && ctx.quiet()) { S.primo = true; const seen = F.has('nephew-seen'); if (seen) W0.first('shy', 'he will say · shy'); ctx.after(seen ? 2.2 : 0, () => { if (seen) say('IL PRIMO: You saw the nephew. He’s shy.'); say('IL PRIMO: If he turns round, keep a hand on your face.'); }, 'nephew-big'); }
  }
  // now and then, when it is quiet. Whatever Il Primo has just been too polite to say
  const STRAY = [['primo-gone', 'road', 'he went out · this · went out of him'], ['visited-church', 'church', 'thirteen · is what is left · when it is counted · properly'], ['nephew-bath', 'home', 'they laugh · before · it is funny'], ['nephew-watched', 'forest', 'when it is found · it will be · looked for'], ['darkroom-cleared', 'home', 'he is sorry · after that · he will do it'], ['nephew-legs', 'road', 'whose they were · walks · badly now'], ['nephew-table', 'home', 'the empty chair · is the one · that is sat in']];
  function stray(p) { const go = (S.strayAt ??= ctx.elapsed + 50) < ctx.elapsed && !S.full && !S.shot && ctx.quiet() && free(); if (!go) return; const q = STRAY.find(([f, z, t]) => z === ctx.zone && F.has(f) && !W0.once.has(t)); if (!q || Math.random() > .06) return; if (W0.first(q[2], q[2])) S.strayAt = ctx.elapsed + 150; }
  function reset() { W0.clear(); ctx.cancel('nephew'); ctx.cancel('nephew-legs'); ctx.cancel('nephew-big'); unshot(); W.on = false; card.visible = false; lid(0); S.full = 0; S.danger = false; S.ink = 0; K.going = false; if (K.phase === 1 || K.phase === 2 || K.phase === 3) { K.phase = 4; } if (Q.on) finishLegs(false); if (E.on) close(true); ctx.block('nephew', false); G.running(false); A()?.setMuffle?.(false, .2); }
  // everything he needs is made while the game loads: his head of hair alone takes a second to comb
  function ready() { giant(); washroom(); buildLegs(); E.N = make(ctx.zones.home.group); drip(E.N); E.N.root.visible = false; palm(); for (const D of SPOTS) if (D.zone !== 'road') D.tex = ink(D.paint); G.warm(Q.g, 'road'); G.warm(E.N.root, 'home'); G.warm(B.P.root, 'road'); }
  return { S, B, W, W0, K, Q, E, BIG, SPOTS, watching, ready, tick, bone, cut: () => { const c = S.cut; S.cut = false; return c; }, evening, cheek, away, make, go, washroom, startLegs, finishLegs, buildLegs, say, comeTo: reset, onGone(k) { H.list = H.list.filter(o => { if (ctx.keyOf(o.n) !== k) return true; o.out = true; return false; }); if (k === 'walter' && Q.w) Q.w = null; }, onEnterZone(z) { if (z !== 'home') drop(); if (W.on && z !== W.D.zone) { W.on = false; card.visible = false; lid(0); unshot(); S.full = 0; } } };
}
