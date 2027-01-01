// =============================================================================
// EPISTASSI — THE LIT WINDOW (egt9)
// The window over the works is too high to look through. There are three crates in the yard.
//
//   crates     lifted and set down with E, two high at the most. From the ground nothing; from one, the ceiling; from two (and a
//              third to climb by) the room. They stay in the yard and can always be moved again: he cannot shut himself out
//   the room   a bulb, a shirt that has just been ironed, fourteen numbered chairs, a picture. A steel door with no handle on it
//   the voice  asks who is knocking. A name is the wrong kind of answer. The Widow and Don Remo have both heard the right one
//   the round  a steel room, higher than it is wide, with fourteen openings at the level of the floor. Something is breathing on
//              the other side of thirteen of them. By the fourteenth: the needle, without which the platter in the cellar says nothing
// Nobody is ever seen in here, and nobody explains it.
// =============================================================================
const CR = { w: .8, h: .62 }, EYE = 1.63, WALL = 21.7, ANSWER = 'The wind.';
import { createGore } from './gore.js';
import { createVisitor } from './visitor.js';
import { buildHand, poseHand } from './anatomy.js';
export function createLoft(ctx, G) {
  const { THREE } = ctx, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), F = ctx.flags, A = () => ctx.audio;
  const S = { crates: [], hold: null, near: 0, tries: 0, dark: 0, door: 0, open: false, asked: false, breath: 1, t: 0, seen: false };
  const rnd = ((s) => () => ((s = (s * 9301 + 49297) % 233280) / 233280))(77);
  const mesh = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const std = (color, roughness = .9, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });

  // ---- the crates ---------------------------------------------------------------------------------------------------
  const yard = ctx.zones.road, wood = [0x7d6446, 0x6c5439, 0x8a7152].map(c => std(c, .95)), dark = std(0x0d0a07, 1), paint = std(0x2c2620, 1);
  function crate(i) {
    const g = new THREE.Group(), w = CR.w, h = CR.h, t = .022; g.userData.noBatch = true; mesh(g, new THREE.BoxGeometry(w - .07, h - .06, w - .07), dark, 0, h / 2, 0);
    for (let k = 0; k < 4; k++) { const y = h / 8 + k * h / 4, m = () => wood[Math.floor(rnd() * 3)], hh = h / 4 - .018 - rnd() * .012; for (const s of [-1, 1]) { mesh(g, new THREE.BoxGeometry(w, hh, t), m(), 0, y, s * (w / 2 - t / 2)); mesh(g, new THREE.BoxGeometry(t, hh, w - t * 2), m(), s * (w / 2 - t / 2), y, 0); } }
    for (let k = 0; k < 5; k++) mesh(g, new THREE.BoxGeometry(w - .01, t, w / 5 - .012), wood[Math.floor(rnd() * 3)], 0, h - t / 2, (k - 2) * w / 5);
    for (const a of [-1, 1]) for (const b of [-1, 1]) mesh(g, new THREE.BoxGeometry(.05, h, .05), wood[1], a * (w / 2 - .035), h / 2, b * (w / 2 - .035));
    if (i === 0) for (const s of [-1, 1]) { const o = mesh(g, new THREE.CircleGeometry(.1, 16), new THREE.MeshStandardMaterial({ color: 0x1c140c, roughness: 1, transparent: true, opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), s * .11, h + .003, .02); o.rotation.x = -Math.PI / 2; o.scale.set(.52, 1.35, 1); o.castShadow = false; }   // somebody has stood on this one
    return g;
  }
  const solids = [];
  const column = (x, z, m = .02) => S.crates.filter(c => c !== S.hold && Math.abs(c.x - x) < CR.w / 2 + m && Math.abs(c.z - z) < CR.w / 2 + m);
  const height = (x, z) => { let h = 0; for (const c of S.crates) if (c !== S.hold && Math.abs(c.x - x) < CR.w / 2 + .1 && Math.abs(c.z - z) < CR.w / 2 + .1) h = Math.max(h, (c.lvl + 1) * CR.h); return h; };
  function settle() {
    for (const s of solids.splice(0)) { const i = yard.solids.indexOf(s); if (i >= 0) yard.solids.splice(i, 1); }
    for (const c of S.crates) { if (c === S.hold) continue; c.g.position.set(c.x, c.lvl * CR.h, c.z); if (c.lvl === 0) { const s = { minX: c.x - CR.w / 2, maxX: c.x + CR.w / 2, minZ: c.z - CR.w / 2, maxZ: c.z + CR.w / 2, top: column(c.x, c.z).length * CR.h }; solids.push(s); yard.solids.push(s); } }
  }
  const under = (c) => S.crates.some(o => o !== c && o !== S.hold && o.lvl > c.lvl && Math.abs(o.x - c.x) < .1 && Math.abs(o.z - c.z) < .1);
  const onIt = (c) => { const p = ctx.anchor.position; return Math.abs(c.x - p.x) < CR.w / 2 + .12 && Math.abs(c.z - p.z) < CR.w / 2 + .12; };
  [[20.4, 25.9], [14.2, 13.6], [13.0, 30.6]].forEach(([x, z], i) => {
    const c = { i, x, z, lvl: 0, g: crate(i) }; c.turn = [0, .3, -.2][i]; c.g.rotation.y = c.turn; yard.group.add(c.g); S.crates.push(c);
    const at = V(); yard.interactables.push({ id: 'crate-' + i, type: 'social', object: c.g, get point() { return S.hold === c ? c.g.getWorldPosition(at).add(V(0, .3, 0)) : at.set(c.x, c.lvl * CR.h + CR.h * .7, c.z); }, radius: 2.5, get prompt() { return S.hold === c ? '[ E ] SET IT DOWN' : '[ E ] LIFT THE CRATE'; }, off: () => S.hold ? S.hold !== c : under(c) || onIt(c), run: () => S.hold ? put() : lift(c) });
  });
  function lift(c) {
    if (S.hold || !ctx.canAct()) return; S.hold = c; S.ease = 0; c.from = { x: c.x, z: c.z, lvl: c.lvl }; settle(); A()?.mechanicalNoise(.22, 320, 1.6, .1, 0);
    if (!F.has('crate-lifted')) { F.add('crate-lifted'); ctx.line(c.i === 0 ? '(Lighter than it looks. There are two boot prints on the lid, side by side, the toes against the wall.)' : '(Lighter than it looks. It is nailed shut, and there is nothing in it.)'); }
  }
  // where it would go: in front of him, squared up to the wall, or on top of another
  function spot() {
    const f = G.facing(), p = ctx.anchor.position; let x = p.x + f.x * 1.02, z = p.z + f.z * 1.02;
    const c = S.crates.filter(o => o !== S.hold && !under(o)).map(o => ({ o, d: Math.hypot(o.x - x, o.z - z) })).sort((a, b) => a.d - b.d)[0];
    if (c && c.d < .62 && c.o.lvl === 0) return { x: c.o.x, z: c.o.z, lvl: 1 };
    if (x > WALL - 1.1) x = WALL - CR.w / 2 - .02;
    const n = S.crates.find(o => o !== S.hold && o.lvl === 0 && Math.abs(o.x - x) < 1.2 && Math.abs(o.z - z) < 1.2);   // beside another one: flush with it, so that it can be climbed
    if (n) { if (Math.abs(n.x - x) > Math.abs(n.z - z)) { x = n.x + Math.sign(x - n.x) * (CR.w + .01); if (Math.abs(n.z - z) < .4) z = n.z; } else { z = n.z + Math.sign(z - n.z || 1) * (CR.w + .01); if (Math.abs(n.x - x) < .4) x = n.x; } }
    x = Math.max(10.4, Math.min(WALL - CR.w / 2 - .02, x)); z = Math.max(12.6, Math.min(31.4, z));
    const h = CR.w / 2 - .02, hit = yard.solids.some(s => x + h > s.minX && x - h < s.maxX && z + h > s.minZ && z - h < s.maxZ && !(s.minX > WALL - .5)), me = Math.abs(x - p.x) < CR.w / 2 + .3 && Math.abs(z - p.z) < CR.w / 2 + .3;
    return hit || me ? null : { x, z, lvl: 0 };
  }
  function put(force = false) {
    const c = S.hold; if (!c) return false; const q = force ? c.from : spot(); if (!q) { ctx.toast('NOT THERE.'); return false; }
    Object.assign(c, q); S.hold = null; c.g.rotation.y = c.turn = 0; settle(); A()?.mechanicalNoise(.16, 190, 1.2, .2, 0); A()?.mechanicalTone(92, 54, .16, 'sine', .12, 0); return true;
  }
  // Tobia with his arms round it (called by emptying.js once his body has been posed)
  function hug(P, dt) {
    if (!S.hold || !P?.arms) return; P.root.updateMatrixWorld(true); const y = P.root.rotation.y, f = V(Math.sin(y), 0, Math.cos(y)), l = V(f.z, 0, -f.x), c = P.root.getWorldPosition(V()).addScaledVector(f, .62).add(V(0, .86, 0));
    for (const i of [0, 1]) { const s = Math.sign(P.arms[i].sh.getWorldPosition(V()).sub(P.root.getWorldPosition(V())).dot(l)) || 1; G.reach(P, i, c.clone().addScaledVector(l, s * (CR.w / 2 + .01)).addScaledVector(f, -.12), l.clone().multiplyScalar(s).add(V(0, -.7, 0)), 1); G.pose(P.arms[i].H, 'box', 1, dt, P.arms[i].sd); }
    S.hold.g.position.copy(c).add(V(0, -CR.h / 2, 0)); S.hold.g.rotation.y = y; S.hugged = ctx.elapsed;
  }

  // ---- the window, from outside ------------------------------------------------------------------------------------------
  const winObj = new THREE.Object3D(); yard.group.add(winObj); const winZ = () => F.has('visited-home') ? 19.2 : 22.4, canIn = () => F.has('primo-gone');
  yard.interactables.push({ id: 'lit-window', type: 'social', object: winObj, get point() { return winObj.position; }, radius: 2.4, off: () => S.hold || G.ground() < .5, get prompt() { return G.ground() > 1 && canIn() ? '[ E ] CLIMB IN' : '[ E ] LOOK IN'; }, run: () => {
    if (G.ground() < 1) return ctx.line('(Your fingers reach the sill. A ceiling, and a bulb on a wire. One more crate would do it.)');
    F.add('loft-seen'); if (!canIn()) { ctx.line('(A white shirt on a hook, just ironed, turning a little at a time. Chairs with numbers on their backs. Nobody.)'); ctx.line('(The catch is on the inside.)'); return; }
    climb(true);
  } });
  function climb(inside) {
    if (S.going) return; S.going = true; ctx.block('loft', true); G.fade(1, .35); A()?.mechanicalNoise(.5, 700, 1.4, .06, 0);
    ctx.after(.5, () => { S.going = false; ctx.block('loft', false); if (inside) { build(); ctx.enter('loft', [-2.55, 0, 0]); G.look(-Math.PI / 2, -.04); if (!F.has('loft-in')) { F.add('loft-in'); ctx.line('(The catch is off. The bulb is swinging, not very much.)'); } } else { const z = winZ(); ctx.enter('road', [WALL - 1.6, 0, z + 1.4]); G.look(Math.PI / 2, 0); } G.fade(0, .5); });
  }

  // ---- the room ---------------------------------------------------------------------------------------------------------------
  const R = 3.2, CX = 8.1, HI = 7;   // the round room: its radius, where it stands, how high it goes
  let Z = null, bulb = null, lamp = null, shirt = null, leaf = null, needle = null, holes = [], chairs = [], doorSolid = null, glowL = [];
  const tex = (w, h, f, srgb = true) => ctx.canvasTex(w, h, f);
  function plasterTex() { return tex(512, 256, (c, w, h) => { c.fillStyle = '#8c7a5e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * h, r = 4 + rnd() * 46, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rnd() < .5 ? '60,44,26' : '170,150,116'},${.05 + rnd() * .1})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(20,12,6,.45)'); g.addColorStop(.35, 'rgba(0,0,0,0)'); g.addColorStop(.8, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(16,9,4,.6)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }); }
  // the portrait: somebody sat for it, in a collar
  function portraitTex() { return tex(420, 520, (c, w, h) => {
    const g = c.createRadialGradient(w * .5, h * .4, 20, w * .5, h * .5, h * .7); g.addColorStop(0, '#3c6fa8'); g.addColorStop(.55, '#1c3f70'); g.addColorStop(1, '#0a1730'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.strokeStyle = `rgba(${90 + rnd() * 80},${140 + rnd() * 70},${190 + rnd() * 50},${rnd() * .1})`; c.lineWidth = 1 + rnd() * 3; const x = rnd() * w, y = rnd() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - .5) * 40, y + 10 + rnd() * 30); c.stroke(); }
    c.fillStyle = '#0a0d14'; c.beginPath(); c.moveTo(10, h); c.quadraticCurveTo(30, 392, 150, 366); c.lineTo(270, 366); c.quadraticCurveTo(392, 392, 412, h); c.fill(); c.fillStyle = '#dcd9cc'; c.beginPath(); c.moveTo(160, 368); c.lineTo(210, 452); c.lineTo(262, 368); c.lineTo(238, 350); c.lineTo(182, 350); c.fill();
    const fur = (cx, cy, rx, ry, n, col, len) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r, l = len * (.5 + rnd()), d = Math.atan2(y - cy, x - cx); c.strokeStyle = col[Math.floor(rnd() * col.length)]; c.lineWidth = .8 + rnd() * 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(d) * l * .5, y + Math.sin(d) * l * .5, x + Math.cos(d) * l + (rnd() - .5) * 5, y + Math.sin(d) * l + 3); c.stroke(); } };
    fur(211, 224, 104, 134, 3800, ['#1a2436', '#25344e', '#101826', '#3a4f72', '#0c121e'], 26);   // the head
    c.fillStyle = '#5d7ea6'; c.beginPath(); c.ellipse(178, 206, 40, 36, .1, 0, 7); c.ellipse(244, 206, 40, 36, -.1, 0, 7); c.fill(); c.fillStyle = '#6b8bb0'; c.beginPath(); c.ellipse(211, 278, 56, 50, 0, 0, 7); c.fill();
    fur(178, 206, 40, 36, 420, ['#7a9ac0', '#4a688e', '#8fb0d2'], 9); fur(244, 206, 40, 36, 420, ['#7a9ac0', '#4a688e', '#8fb0d2'], 9); fur(211, 280, 56, 48, 700, ['#88a7c9', '#54739a', '#9dbbd8'], 10);
    c.strokeStyle = 'rgba(8,12,22,.8)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(138, 176); c.quadraticCurveTo(178, 158, 204, 180); c.moveTo(218, 180); c.quadraticCurveTo(244, 158, 284, 176); c.stroke();   // the brow
    for (const x of [180, 242]) { c.fillStyle = '#0a0c12'; c.beginPath(); c.ellipse(x, 208, 19, 14, 0, 0, 7); c.fill(); c.fillStyle = '#e8e2d2'; c.beginPath(); c.ellipse(x, 208, 15, 9, 0, 0, 7); c.fill(); c.fillStyle = '#6a4a26'; c.beginPath(); c.arc(x + 1, 207, 8, 0, 7); c.fill(); c.fillStyle = '#060504'; c.beginPath(); c.arc(x + 1, 207, 4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 4, 203, 1.8, 0, 7); c.fill(); }   // the eyes are a man's
    c.fillStyle = '#141c2a'; c.beginPath(); c.ellipse(200, 262, 7, 5, .5, 0, 7); c.ellipse(222, 262, 7, 5, -.5, 0, 7); c.fill(); c.strokeStyle = '#1a2436'; c.lineWidth = 4; c.beginPath(); c.moveTo(172, 300); c.quadraticCurveTo(211, 308, 250, 298); c.stroke();
    const v = c.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, h * .72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = v; c.fillRect(0, 0, w, h); }); }
  // the same sitter, the same coat. After the round room he has turned round, and it is a man's head, and it has been combed
  function turnedTex() { return tex(420, 520, (c, w, h) => {
    const g = c.createRadialGradient(w * .5, h * .4, 20, w * .5, h * .5, h * .7); g.addColorStop(0, '#3c6fa8'); g.addColorStop(.55, '#1c3f70'); g.addColorStop(1, '#0a1730'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.strokeStyle = `rgba(${90 + rnd() * 80},${140 + rnd() * 70},${190 + rnd() * 50},${rnd() * .1})`; c.lineWidth = 1 + rnd() * 3; const x = rnd() * w, y = rnd() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - .5) * 40, y + 10 + rnd() * 30); c.stroke(); }
    c.fillStyle = '#0a0d14'; c.beginPath(); c.moveTo(10, h); c.quadraticCurveTo(30, 392, 150, 366); c.lineTo(270, 366); c.quadraticCurveTo(392, 392, 412, h); c.fill(); c.strokeStyle = 'rgba(70,96,140,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(211, 380); c.lineTo(211, h); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = '#7e94b4'; c.beginPath(); c.ellipse(211 + s * 86, 246, 15, 30, s * .16, 0, 7); c.fill(); c.fillStyle = '#4d6488'; c.beginPath(); c.ellipse(211 + s * 82, 248, 8, 20, s * .16, 0, 7); c.fill(); }
    { const q = c.createLinearGradient(160, 0, 262, 0); q.addColorStop(0, '#4a6286'); q.addColorStop(.5, '#8ea4c2'); q.addColorStop(1, '#4a6286'); c.fillStyle = q; c.fillRect(162, 270, 98, 92); } c.fillStyle = '#dcd9cc'; c.beginPath(); c.moveTo(150, 372); c.quadraticCurveTo(211, 344, 272, 372); c.lineTo(268, 350); c.quadraticCurveTo(211, 326, 154, 350); c.fill(); c.fillStyle = '#121a28'; c.beginPath(); c.ellipse(211, 208, 88, 112, 0, 0, 7); c.fill();
    c.save(); c.beginPath(); c.ellipse(211, 206, 90, 114, 0, 0, 7); c.clip(); for (let i = 0; i < 2600; i++) { const s = rnd() < .32 ? -1 : 1, u = rnd(), y0 = 98 + rnd() * 26, x0 = 180, x1 = s > 0 ? 180 + u * 150 : 180 - u * 78, y1 = 130 + u * 60 + rnd() * 170; c.strokeStyle = ['#0c121e', '#1d2a40', '#2f4362', '#4a6388', '#0f1726'][Math.floor(rnd() * 5)]; c.globalAlpha = .55; c.lineWidth = .7 + rnd() * 1.3; c.beginPath(); c.moveTo(x0 + s * 2, y0); c.quadraticCurveTo(x1, y0 + 20, x1 + (rnd() - .5) * 6, y1); c.stroke(); } c.globalAlpha = 1; c.strokeStyle = '#93a8c6'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(180, 92); c.quadraticCurveTo(177, 130, 182, 168); c.stroke(); c.restore();
    const v = c.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, h * .72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = v; c.fillRect(0, 0, w, h); }); }
  function shirtTex() { return tex(256, 300, (c, w, h) => { c.clearRect(0, 0, w, h); const body = () => { c.beginPath(); c.moveTo(98, 8); c.quadraticCurveTo(128, 34, 158, 8); c.lineTo(206, 24); c.quadraticCurveTo(226, 40, 232, 90); c.lineTo(240, 262); c.lineTo(212, 266); c.lineTo(200, 100); c.lineTo(204, 288); c.quadraticCurveTo(128, 300, 52, 288); c.lineTo(56, 100); c.lineTo(44, 266); c.lineTo(16, 262); c.lineTo(24, 90); c.quadraticCurveTo(30, 40, 50, 24); c.closePath(); };
    body(); c.fillStyle = '#f4eddc'; c.fill(); c.save(); body(); c.clip(); for (const x of [76, 180]) { const q = c.createLinearGradient(x - 3, 0, x + 3, 0); q.addColorStop(0, 'rgba(70,52,34,0)'); q.addColorStop(.5, 'rgba(70,52,34,.3)'); q.addColorStop(1, 'rgba(255,255,255,.2)'); c.fillStyle = q; c.fillRect(x - 3, 40, 6, 260); } c.restore();
    c.strokeStyle = 'rgba(80,60,40,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(121, 30); c.lineTo(121, 290); c.moveTo(136, 30); c.lineTo(136, 290); c.moveTo(56, 100); c.lineTo(50, 30); c.moveTo(200, 100); c.lineTo(206, 30); c.stroke(); c.fillStyle = '#6a5a44'; for (let y = 52; y < 280; y += 38) { c.beginPath(); c.arc(128.5, y, 2.6, 0, 7); c.fill(); }
    c.fillStyle = '#e9dfca'; c.strokeStyle = 'rgba(80,60,40,.7)'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(128, 34); c.lineTo(128 + s * 32, 6); c.lineTo(128 + s * 40, 22); c.lineTo(128 + s * 17, 50); c.closePath(); c.fill(); c.stroke(); } }); }
  function chair(n, x, z, yaw) {
    const g = new THREE.Group(), m = std(0xc9c0aa, .6), b = (w, h, d, px, py, pz) => mesh(g, new THREE.BoxGeometry(w, h, d), m, px, py, pz); g.position.set(x, 0, z); g.rotation.y = yaw; Z.group.add(g); g.userData.noBatch = true;
    b(.42, .03, .42, 0, .44, 0); for (const a of [-1, 1]) { b(.035, .44, .035, a * .18, .22, .18); b(.035, .9, .035, a * .18, .45, -.18); } b(.4, .3, .025, 0, .74, -.19);
    const t = tex(128, 96, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#2a1c10'; c.font = '700 74px "IBM Plex Mono", monospace'; c.textAlign = 'center'; c.fillText(String(n), w / 2, 74); });
    for (const s of [-1, 1]) { const p = mesh(g, new THREE.PlaneGeometry(.24, .18), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 0, .74, -.19 + s * .014); if (s < 0) p.rotation.y = Math.PI; p.castShadow = false; } return g;
  }
  function build() {
    if (Z) return; Z = ctx.newZone('loft', 0x0b0805, .05, { minX: -3.1, maxX: CX + R - .35, minZ: -3, maxZ: 3 }, [-2.5, 0, 0]); Z.ambient.intensity = .1; Z.moon.intensity = 0; const g = Z.group, B = (x, y, z, w, h, d, m) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);
    const pl = std(0xc8b797, .96, { map: plasterTex() }), floor = std(0x4a3320, .85), steel = std(0x8b8a84, .42, { metalness: .75 }), beam = std(0x3a2817, .95);
    for (let i = 0; i < 17; i++) B(-3.3 + i * .42, -.03, 0, .405, .06, 5.2, i % 3 ? floor : std(0x553c26, .9)); B(0, 2.76, 0, 7, .12, 5.2, std(0x7c6b52, 1)); for (const x of [-2, .2, 2.4]) B(x, 2.62, 0, .16, .18, 5.2, beam);
    B(0, 1.35, -2.55, 7, 2.7, .1, pl); B(0, 1.35, 2.55, 7, 2.7, .1, pl); B(3.45, 1.35, -1.53, .12, 2.7, 1.96, pl); B(3.45, 1.35, 1.53, .12, 2.7, 1.96, pl); B(3.45, 2.4, 0, .12, .6, 1.1, pl);
    B(-3.45, .6, 0, .12, 1.2, 5.1, pl); B(-3.45, 2.5, 0, .12, .4, 5.1, pl); B(-3.45, 1.75, -1.6, .12, 1.4, 1.9, pl); B(-3.45, 1.75, 1.6, .12, 1.4, 1.9, pl);   // round the window he came in by
    { const f = mesh(g, new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ color: 0x20262c, fog: false }), -3.5, 1.78, 0); f.rotation.y = Math.PI / 2; f.castShadow = false; B(-3.44, 1.78, 0, .05, 1.2, .04, beam); B(-3.44, 1.9, 0, .05, .04, 1.3, beam); B(-3.4, 1.19, 0, .16, .05, 1.44, beam); }
    // the bulb
    B(-.2, 2.35, 0, .008, .7, .008, dark); bulb = mesh(g, new THREE.SphereGeometry(.045, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffc070, fog: false }), -.2, 1.98, 0); bulb.castShadow = false;
    lamp = new THREE.PointLight(0xffc48a, 13, 9, 1.4); lamp.position.set(-.2, 1.95, 0); lamp.castShadow = ctx.shadows !== false; lamp.shadow.mapSize.set(512, 512); lamp.shadow.bias = -.004; g.add(lamp);
    // the shirt
    shirt = new THREE.Group(); shirt.position.set(1.0, 2.5, -.95); g.add(shirt); B(1.0, 2.52, -.95, .02, .06, .02, steel); mesh(shirt, new THREE.CylinderGeometry(.004, .004, .3, 5), steel, 0, -.15, 0); { const h = mesh(shirt, new THREE.CylinderGeometry(.007, .007, .42, 6), steel, 0, -.32, 0); h.rotation.z = Math.PI / 2;
      const q = new THREE.PlaneGeometry(.78, .92, 16, 12), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, (x * x - .07) * -.55 + Math.sin(x * 16) * .006); p.setY(i, p.getY(i) - .46); } q.computeVertexNormals(); const m = std(0xfff4e0, .95, { map: shirtTex(), alphaTest: .5, side: THREE.DoubleSide }); mesh(shirt, q, m, 0, -.27, .03); const k = mesh(shirt, q.clone(), m, 0, -.27, -.03); k.rotation.y = Math.PI; }
    // the picture, where nobody will mention it
    { const p = mesh(g, new THREE.PlaneGeometry(.72, .9), std(0xffffff, .55, { map: portraitTex(), emissive: 0x2a4a78, emissiveIntensity: .25 }), -1.35, 1.55, -2.488); S.pic = p; S.turned = turnedTex(); p.material.emissiveMap = p.material.map; for (const [w, h, x, y] of [[.82, .05, 0, .475], [.82, .05, 0, -.475], [.05, 1.0, .385, 0], [.05, 1.0, -.385, 0]]) B(-1.35 + x, 1.55 + y, -2.48, w, h, .04, beam); p.castShadow = false; }
    // the chairs: fourteen, against the far wall, facing the door
    for (let i = 0; i < 14; i++) chairs.push(chair(i + 1, -2.7 + (i % 7) * .78, i < 7 ? 2.1 : 1.45, Math.PI / 2 + (rnd() - .5) * .1)); Z.solids.push({ minX: -3.0, maxX: 2.3, minZ: 1.15, maxZ: 2.6 });
    B(-2.2, .36, -2.15, 1.1, .72, .5, beam); { const iron = mesh(g, new THREE.BoxGeometry(.24, .05, .12), steel, -2.4, .75, -2.12); iron.rotation.y = .4; mesh(g, new THREE.CapsuleGeometry(.016, .12, 4, 8), dark, -2.4, .84, -2.12).rotation.z = Math.PI / 2; } Z.solids.push({ minX: -2.75, maxX: -1.65, minZ: -2.6, maxZ: -1.9 });
    // the door: no handle on this side
    leaf = new THREE.Group(); leaf.position.set(3.45, 0, -.54); g.add(leaf); mesh(leaf, new THREE.BoxGeometry(.06, 2.08, 1.08), steel, 0, 1.05, .54); for (const y of [.25, 1.0, 1.85]) mesh(leaf, new THREE.BoxGeometry(.075, .06, 1.08), steel, 0, y, .54); for (let i = 0; i < 10; i++) mesh(leaf, new THREE.SphereGeometry(.014, 6, 5), steel, -.036, .25 + (i % 5) * .4, .07 + (i > 4 ? .94 : 0)); mesh(leaf, new THREE.BoxGeometry(.07, .05, .26), dark, -.004, 1.55, .54);
    doorSolid = { minX: 3.3, maxX: 3.6, minZ: -.6, maxZ: .6 }; const knock = new THREE.Object3D(); knock.position.set(3.4, 1.45, 0); g.add(knock);
    Z.solids.push(doorSolid, { minX: -3.6, maxX: -3.3, minZ: -3, maxZ: 3 }, { minX: -3.5, maxX: 3.5, minZ: -2.8, maxZ: -2.46 }, { minX: -3.5, maxX: 3.5, minZ: 2.46, maxZ: 2.8 }, { minX: 3.35, maxX: 3.6, minZ: -2.6, maxZ: -.6 }, { minX: 3.35, maxX: 3.6, minZ: .6, maxZ: 2.6 }, { minX: 3.5, maxX: CX - R + .3, minZ: -1.2, maxZ: -.62 }, { minX: 3.5, maxX: CX - R + .3, minZ: .62, maxZ: 1.2 });
    Z.interactables.push({ id: 'loft-door', type: 'social', object: knock, point: knock.position, radius: 2.1, off: () => S.open || S.asked, prompt: '[ E ] KNOCK', run: ask });
    const out = new THREE.Object3D(); out.position.set(-3.3, 1.7, 0); g.add(out); Z.interactables.push({ id: 'loft-out', type: 'social', object: out, point: out.position, radius: 1.7, prompt: '[ E ] CLIMB BACK OUT', run: () => climb(false) });
    round(g, steel);
  }
  // ---- the round room -----------------------------------------------------------------------------------------------------------
  const at = (i) => { const a = Math.PI + (i + 1) / 15 * Math.PI * 2; return { a, x: CX + Math.cos(a) * R, z: Math.sin(a) * R }; };   // fourteen of them; the doorway is where the fifteenth would be
  // the boards go up into the dark, and one does not see where they stop
  const upInto = (m, lo, hi) => { m.onBeforeCompile = (q) => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 upP = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nupP = instanceMatrix * upP;\n#endif\nvUp = (modelMatrix * upP).y;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <dithering_fragment>', `gl_FragColor.rgb *= 1.0 - smoothstep(${lo.toFixed(2)}, ${hi.toFixed(2)}, vUp);\n#include <dithering_fragment>`); }; m.customProgramCacheKey = () => 'up' + lo + hi; return m; };
  function round(g, steel) {
    const B = (x, y, z, w, h, d, m) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z), tun = std(0x55524a, .7, { metalness: .4 }); const L = CX - R + .12 - 3.5; B(3.5 + L / 2, 1.1, -.62, L, 2.2, .06, tun); B(3.5 + L / 2, 1.1, .62, L, 2.2, .06, tun); B(3.5 + L / 2, 2.2, 0, L, .06, 1.3, tun); B(3.5 + L / 2, -.03, 0, L, .06, 1.3, tun);
    const cv = tex(2048, 1024, (c, w, h) => { c.fillStyle = '#77736a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = rnd() * w, y = rnd() * h, l = 30 + rnd() * 260; c.fillStyle = `rgba(${rnd() < .55 ? '40,26,14' : '190,176,150'},${rnd() * .09})`; c.fillRect(x, y, 1 + rnd() * 6, l); } for (let i = 0; i < 90; i++) { const x = rnd() * w; const q = c.createLinearGradient(0, h, 0, h - 60 - rnd() * 240); q.addColorStop(0, 'rgba(70,34,12,.5)'); q.addColorStop(1, 'rgba(70,34,12,0)'); c.fillStyle = q; c.fillRect(x, 0, 6 + rnd() * 30, h); }
    });
    const wall = upInto(std(0xffffff, .5, { map: cv, metalness: .55, side: THREE.DoubleSide }), 5.4, 7.6), gap = .42 / R * 1.05, tube = mesh(g, new THREE.CylinderGeometry(R, R, HI, 72, 1, true, -Math.PI / 2 + gap * .5 + .02, Math.PI * 2 - gap - .04), wall, CX, HI / 2, 0); tube.castShadow = false;
    mesh(g, new THREE.CylinderGeometry(R, R, HI - 2.2, 12, 1, true, -Math.PI / 2 - gap, gap * 2), wall, CX, 2.2 + (HI - 2.2) / 2, 0).castShadow = false;
    // boards, all the way up, and none of them ends where the next one does
    { const N = 60, im = new THREE.InstancedMesh(new THREE.BoxGeometry(.05, 1, .318), upInto(std(0xffffff, .78), 5.4, 7.6), N), o = new THREE.Object3D(), c = new THREE.Color(); let n = 0; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; if (Math.abs(a - Math.PI) < .2) continue; const near = Array.from({ length: 14 }, (_, k) => at(k).a).some(b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < .13), y0 = near ? .56 + rnd() * .07 : rnd() * .05, r = R - .05 - (i % 2) * .03 - rnd() * .02; o.position.set(CX + Math.cos(a) * r, (HI + y0) / 2, Math.sin(a) * r); o.rotation.set(0, -a, (rnd() - .5) * .006); o.scale.set(1, HI - y0, 1); o.updateMatrix(); im.setMatrixAt(n, o.matrix); im.setColorAt(n++, c.setHex([0x66594c, 0x28221d, 0x4a4037, 0x756859][i * 7 % 4]).multiplyScalar(.75 + rnd() * .4)); } im.count = n; im.receiveShadow = true; im.userData.noBatch = true; g.add(im); }
    // somebody has been counting, on the boards, with a nail. The last group stops at three
    { const t = tex(1024, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.lineCap = 'round'; for (let r = 0; r < 5; r++) for (let k = 0; k < 16; k++) { if (r === 4 && k > 9) break; const last = r === 4 && k === 9, X = 24 + k * 62, Y = 14 + r * 48; c.strokeStyle = `rgba(214,150,92,${.4 + rnd() * .35})`; c.lineWidth = 2.4; for (let j = 0; j < (last ? 3 : 4); j++) { c.beginPath(); c.moveTo(X + j * 9 + rnd() * 2, Y + rnd() * 4); c.lineTo(X + j * 9 + rnd() * 4 - 2, Y + 30 + rnd() * 4); c.stroke(); } if (!last) { c.beginPath(); c.moveTo(X - 6, Y + 24); c.lineTo(X + 35, Y + 6); c.stroke(); } } });
      const o = mesh(g, new THREE.CylinderGeometry(R - .115, R - .115, .62, 40, 1, true, .45, 1.55), new THREE.MeshBasicMaterial({ map: t, color: 0xb08658, transparent: true, opacity: .8, side: THREE.BackSide, depthWrite: false, fog: false }), CX, 1.5, 0); o.castShadow = false; t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; }
    const fl = mesh(g, new THREE.CircleGeometry(R, 48), std(0x1c1c1b, .9), CX, .001, 0); fl.rotation.x = -Math.PI / 2; const top = mesh(g, new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ color: 0x000000 }), CX, HI, 0); top.rotation.x = Math.PI / 2;
    { const N = 700, im = new THREE.InstancedMesh(new THREE.BoxGeometry(.2, .004, .006), std(0xffffff, 1), N), o = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < N; i++) { const a = rnd() * 6.283, r = R * .96 * Math.pow(rnd(), .38); o.position.set(CX + Math.cos(a) * r, .008 + rnd() * .03, Math.sin(a) * r); o.rotation.set((rnd() - .5) * .3, rnd() * 6.283, (rnd() - .5) * .3); o.scale.x = .4 + rnd(); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHSL(.085 + rnd() * .03, .42, .1 + rnd() * .3)); } im.receiveShadow = true; im.userData.noBatch = true; g.add(im); }
    // the openings: an oval, a steel lip, thick glass. Straw and a low amber light behind it
    const lipM = std(0x1b1b1c, .4, { metalness: .5 }), back = tex(256, 192, (c, w, h) => { const q = c.createRadialGradient(w * .5, h * .55, 4, w * .5, h * .5, w * .6); q.addColorStop(0, '#ffcf80'); q.addColorStop(.35, '#e08c34'); q.addColorStop(1, '#3a1a06'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(${rnd() < .5 ? '70,38,12' : '240,190,110'},.5)`; c.lineWidth = 1 + rnd() * 1.6; const x = rnd() * w, y = h - rnd() * 44; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - .5) * 70, y + (rnd() - .5) * 16); c.stroke(); } });
    // the clear one: straw, light, and a pair of shoes seen from behind, the left heel worn on the outside
    const shoes = tex(256, 192, (c, w, h) => { const q = c.createRadialGradient(w * .5, h * .4, 4, w * .5, h * .5, w * .62); q.addColorStop(0, '#ffd58c'); q.addColorStop(.45, '#d8842e'); q.addColorStop(1, '#3a1a06'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(60,32,10,.7)'; c.fillRect(0, h - 40, w, 40);
      for (const [x, worn] of [[92, 1], [162, 0]]) { c.fillStyle = '#17130f'; c.fillRect(x - 21, 0, 42, 92); c.fillStyle = '#231a12'; c.fillRect(x - 23, 78, 46, 16); c.fillStyle = '#0e0b09'; c.beginPath(); c.moveTo(x - 22, 92); c.quadraticCurveTo(x - 27, 130, x - 25, 148); c.lineTo(x + 25, 148); c.quadraticCurveTo(x + 27, 130, x + 22, 92); c.fill(); c.strokeStyle = 'rgba(210,150,80,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 94); c.lineTo(x, 146); c.stroke(); c.fillStyle = '#050403'; c.beginPath(); c.moveTo(x - 26, 146); c.lineTo(x + 26, 146); c.lineTo(x + 26, 164); c.lineTo(x - 26, worn ? 157 : 164); c.fill(); }
      for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(${rnd() < .5 ? '90,52,18' : '240,190,110'},.6)`; c.lineWidth = 1 + rnd() * 1.5; const x = rnd() * w, y = h - rnd() * 34; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - .5) * 60, y + (rnd() - .5) * 12); c.stroke(); } });
    // the others are clouded, and there is a light on behind them, and it is somebody's evening in there
    const pane = tex(256, 192, (c, w, h) => { const q = c.createRadialGradient(w * .5, h * .56, 6, w * .5, h * .5, w * .56); q.addColorStop(0, '#d9c6a8'); q.addColorStop(.5, '#cdb594'); q.addColorStop(.85, '#a27c52'); q.addColorStop(1, '#5a3216'); c.fillStyle = q; c.fillRect(0, 0, w, h); const d = c.createRadialGradient(w * .5, h * .62, 4, w * .5, h * .62, w * .24); d.addColorStop(0, 'rgba(60,40,26,.42)'); d.addColorStop(1, 'rgba(60,40,26,0)'); c.fillStyle = d; c.fillRect(0, 0, w, h); });
    for (let i = 0; i < 14; i++) { const p = at(i), h = new THREE.Group(); h.position.set(CX + Math.cos(p.a) * (R - .035), .3, Math.sin(p.a) * (R - .035)); h.rotation.y = -p.a - Math.PI / 2; g.add(h); const clear = i === 13, oval = new THREE.CircleGeometry(.24, 32), sx = 1, sy = .78;
      const b = mesh(h, oval, new THREE.MeshBasicMaterial({ map: clear ? shoes : pane, color: clear ? 0x2a1a0e : 0xb89674, fog: false }), 0, 0, clear ? 0 : -.002); b.scale.set(sx, sy, 1); b.castShadow = false; const lip = mesh(h, new THREE.TorusGeometry(.245, .022, 10, 36), lipM, 0, 0, .012); lip.scale.set(sx, sy, 1);
      const fog = mesh(h, oval, new THREE.MeshBasicMaterial({ map: ctx.softTex(), color: 0xdfe6e8, transparent: true, opacity: 0, depthWrite: false, fog: false }), 0, -.02, .012); fog.scale.set(sx * 1.15, sy * 1.1, 1); fog.castShadow = false; h.traverse(o => { o.userData.noBatch = true; }); holes.push({ h, b, fog, clear, ph: rnd() * 6, sp: .85 + rnd() * .5, k: 1 }); }
    for (const [i, k] of [[2, 1.1], [6, 1.1], [10, 1.1], [13, .9]]) { const p = at(i), l = new THREE.PointLight(0xffb27a, k * 1.7, 5, 1.5); l.position.set(CX + Math.cos(p.a) * (R - .5), .32, Math.sin(p.a) * (R - .5)); l.userData.k = k * 1.7; g.add(l); glowL.push(l); }
    { const sky = new THREE.SpotLight(0xc4dcea, 620, 13, .62, .7, 1.35); sky.position.set(CX - .3, HI - .1, .2); sky.castShadow = ctx.shadows !== false; sky.shadow.mapSize.set(1024, 1024); sky.shadow.bias = -.002; const mid = new THREE.PointLight(0x9fc0d4, 42, 9, 1.3); mid.position.set(CX - 1.7, 3.0, .9); g.add(mid); S.sky = sky; S.mid = mid; sky.target.position.set(CX + .25, 0, -.1); g.add(sky, sky.target); }   // a very little from above, as at the bottom of a well
    for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; if (Math.abs(a - Math.PI) < .22) continue; const x = CX + Math.cos(a) * (R + .2), z = Math.sin(a) * (R + .2); Z.solids.push({ minX: x - .3, maxX: x + .3, minZ: z - .3, maxZ: z + .3 }); }
    // thirteen of them have run, over the years, and all of it has gone the same way. The fourteenth is clean
    { const gore = createGore(THREE), fl2 = gore.flood(R * 2, R * 2, (x, z) => { const d = Math.hypot(x, z); if (d > R - .06) return 1.02; if (d < .42) return .1 + d * .3; let best = 1.02; for (let i = 0; i < 13; i++) { const a = at(i).a, u = x * Math.cos(a) + z * Math.sin(a), s = Math.abs(-x * Math.sin(a) + z * Math.cos(a) + Math.sin(u * 5 + i * 1.7) * .05 + Math.sin(u * 13 + i) * .016); if (u < 0) continue; const w = .035 + .05 * Math.pow(u / R, 2) + .02 * Math.sin(u * 9 + i * 3) + .14 * Math.exp(-(((u - R + .1) / .16) ** 2)); if (s < w) best = Math.min(best, .2 + s); } return best; }, { px: 768, rough: .2 }); fl2.position.set(CX, .024, 0); fl2.material.color.setHex(0x480604); fl2.userData.reach(1); g.add(fl2);
      const w = gore.wetMat({ color: 0x480404 }), dr = new THREE.Group(); dr.position.set(CX, .03, 0); g.add(dr); mesh(dr, new THREE.CylinderGeometry(.17, .17, .012, 28), dark); for (let i = 0; i < 6; i++) mesh(dr, new THREE.BoxGeometry(.3, .012, .014), steel, 0, .008, (i - 2.5) * .05); mesh(dr, new THREE.TorusGeometry(.17, .014, 8, 30), steel, 0, .006, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 13; i++) { const h = holes[i].h; for (let q = 0; q < 5; q++) { const L = .05 + rnd() * .1, o = mesh(h, new THREE.CapsuleGeometry(.004 + rnd() * .007, L, 4, 8), w, (q - 2) * .05 + rnd() * .02, -.2 - L / 2 + Math.abs(q - 2) * .022, .026); o.scale.z = .5; } } }
    // by the fourteenth: a matchbox
    const p = at(13), m = needle = new THREE.Group(); m.position.set(CX + Math.cos(p.a) * (R - .5), .04, Math.sin(p.a) * (R - .5) - .16); m.rotation.y = .5; g.add(m); mesh(m, new THREE.BoxGeometry(.075, .02, .05), std(0x9a3a24, .9)); mesh(m, new THREE.BoxGeometry(.02, .017, .046), std(0xe6d9b8, 1), .043, 0, 0); mesh(m, new THREE.BoxGeometry(.05, .001, .034), std(0xe8dcc0, 1), 0, .0106, 0); m.userData.noBatch = true;
    m.visible = false; Z.interactables.push({ id: 'needle', type: 'social', object: m, get point() { return m.position; }, radius: 2.3, off: () => F.has('has-needle') || !m.visible, prompt: '[ E ] A MATCHBOX', run: () => take() });
    const eye = new THREE.Object3D(); eye.position.set(CX + Math.cos(at(13).a) * (R - .1), .5, Math.sin(at(13).a) * (R - .1)); g.add(eye); Z.interactables.push({ id: 'fourteenth', type: 'social', object: eye, point: eye.position, radius: 1.9, off: () => !F.has('has-needle'), prompt: '[ E ] LOOK THROUGH IT', run: () => peer(true) });
    const hole = new THREE.Object3D(); hole.position.copy(eye.position); g.add(hole); Z.interactables.push({ id: 'hand-in', type: 'social', object: hole, point: hole.position, radius: 1.9, off: () => F.has('has-needle') || m.visible || !!S.arm || spent, prompt: '[ E ] PUT YOUR HAND IN  —  HOLD', run: handIn });
    works(g);
  }
  // What it is for, nobody says. Over the straw hangs a riveted drum, and from every opening a ribbed pipe goes up the
  // boards and bends over to it: fourteen pipes in and nothing out, except at the bottom, where it drips. It moves
  // with the breathing, a finger's breadth. Above it a big slow fan stands between the room and the day
  function works(g) {
    const rust = tex(512, 512, (c, w, h) => { c.fillStyle = '#6d7274'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const x = rnd() * w, y = rnd() * h, r = 3 + rnd() * 34, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rnd() < .55 ? `rgba(92,44,20,${.1 + rnd() * .3})` : `rgba(158,170,174,${rnd() * .22})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 120; i++) { const x = rnd() * w, y = rnd() * h; c.fillStyle = `rgba(52,24,12,${.08 + rnd() * .2})`; c.fillRect(x, y, 1 + rnd() * 4, 40 + rnd() * 160); } });
    const iron = std(0xffffff, .62, { map: rust, metalness: .5 }), black = std(0x23272a, .55, { metalness: .6 }), pipe = std(0x7f888b, .5, { metalness: .55, map: rust }), D = S.drum = new THREE.Group(); D.position.set(CX, 3.55, 0); D.userData.noBatch = true; g.add(D);
    const prof = [[.05, -.62], [.2, -.6], [.24, -.5], [.52, -.36], [.74, -.1], [.76, 0], [.7, .03], [.7, .5], [.76, .53], [.76, .6], [.7, .63], [.68, .95], [.5, 1.16], [.24, 1.24], [.2, 1.6], [.2, 3.4]]; mesh(D, new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 40), iron);
    { const N = 72, im = new THREE.InstancedMesh(new THREE.SphereGeometry(.017, 7, 5), black, N), o = new THREE.Object3D(); for (let i = 0; i < N; i++) { const a = (i % 36) / 36 * Math.PI * 2; o.position.set(Math.cos(a) * .762, i < 36 ? -.03 : .565, Math.sin(a) * .762); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } D.add(im); }
    mesh(D, new THREE.CylinderGeometry(.055, .075, .2, 14), black, 0, -.7, 0); const wheel = mesh(D, new THREE.TorusGeometry(.13, .012, 7, 24), std(0x7a1c14, .6), .3, -.56, 0); wheel.rotation.x = Math.PI / 2; for (const a of [0, 1.05, 2.1]) { const sp = mesh(D, new THREE.BoxGeometry(.25, .012, .016), black, .3, -.56, 0); sp.rotation.y = a; }
    // three gauges with nothing to say, and a small round window. It is wet on the inside
    for (const a of [2.6, 3.15, 3.7]) { const q = new THREE.Group(); q.position.set(Math.cos(a) * .72, .27, Math.sin(a) * .72); q.rotation.y = -a + Math.PI / 2; D.add(q); const big = a === 3.15; const rim = mesh(q, new THREE.CylinderGeometry(big ? .17 : .085, big ? .17 : .085, .07, 26), black, 0, 0, 0); rim.rotation.x = Math.PI / 2; const f = mesh(q, new THREE.CircleGeometry(big ? .135 : .07, 26), big ? new THREE.MeshStandardMaterial({ color: 0x3a0906, roughness: .08, metalness: .1, emissive: 0x5a0c06, emissiveIntensity: .55 }) : std(0xd8dcd6, .5), 0, 0, .037); f.castShadow = false; if (!big) { const n = mesh(q, new THREE.BoxGeometry(.004, .055, .003), dark, 0, .02, .041); n.rotation.z = a; } }
    // the pipes: ribs and all
    const rings = [], o = new THREE.Object3D(), up = V(0, 1, 0); S.pipes = [];
    for (let i = 0; i < 14; i++) { const p = at(i), c = Math.cos(p.a), s = Math.sin(p.a), h = 2.7 + (i * 5 % 4) * .22, pt = (r, y, k = 0) => V(CX + c * r - s * k, y, s * r + c * k), j = (rnd() - .5) * .3, cv = new THREE.CatmullRomCurve3([pt(R - .17, .5), pt(R - .2, 1.2, j * .3), pt(R - .24, h - .3, j), pt(R - .62, h + .55, j), pt(1.5, h + .95 - (i % 3) * .1, j * .6), pt(.95, 3.98, 0), pt(.66, 3.86, 0)], false, 'centripetal'), L = cv.getLength();
      const m = mesh(g, new THREE.TubeGeometry(cv, 60, .062, 10), pipe); m.receiveShadow = true; const N = Math.floor(L / .062); for (let k = 1; k < N; k++) { const u = k / N; rings.push([cv.getPointAt(u), cv.getTangentAt(u)]); } }
    { const im = new THREE.InstancedMesh(new THREE.TorusGeometry(.066, .011, 5, 14), pipe, rings.length), z = V(0, 0, 1); rings.forEach(([p, t], i) => { o.position.copy(p); o.quaternion.setFromUnitVectors(z, t); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.userData.noBatch = true; im.frustumCulled = false; g.add(im); }
    // an iron gallery round the top, and no ladder up to it
    for (const y of [4.75, 5.35]) { const r = mesh(g, new THREE.TorusGeometry(R - .55, .02, 7, 64), black, CX, y, 0); r.rotation.x = Math.PI / 2; } const walk = mesh(g, new THREE.RingGeometry(R - .58, R - .08, 64, 1), std(0x3b4246, .6, { metalness: .5, side: THREE.DoubleSide, map: tex(256, 256, (c, w, h) => { c.fillStyle = '#8d979b'; c.fillRect(0, 0, w, h); c.fillStyle = '#15181a'; for (let i = 0; i < 16; i++) for (let k = 0; k < 16; k++) c.fillRect(i * 16 + 3, k * 16 + 3, 10, 10); }) }), CX, 4.4, 0); walk.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * Math.PI * 2, x = CX + Math.cos(a) * (R - .55), z = Math.sin(a) * (R - .55); mesh(g, new THREE.CylinderGeometry(.013, .013, .98, 6), black, x, 4.87, z); }
    // on it a chair, turned to the rail
    { const q = new THREE.Group(), a = .55; q.position.set(CX + Math.cos(a) * (R - .3), 4.41, Math.sin(a) * (R - .3)); q.rotation.y = -a - Math.PI / 2; g.add(q); const w = std(0xa9b0ae, .7); mesh(q, new THREE.BoxGeometry(.36, .025, .34), w, 0, .42, 0); for (const x of [-.16, .16]) { mesh(q, new THREE.BoxGeometry(.03, .42, .03), w, x, .21, .15); mesh(q, new THREE.BoxGeometry(.03, .86, .03), w, x, .43, -.15); } mesh(q, new THREE.BoxGeometry(.34, .16, .02), w, 0, .76, -.15); S.high = q; }
    const F2 = S.fan = new THREE.Group(); F2.position.set(CX, 6.35, 0); F2.userData.noBatch = true; g.add(F2); for (let i = 0; i < 5; i++) { const b = mesh(F2, new THREE.BoxGeometry(2.3, .02, .62), black); const a = i / 5 * Math.PI * 2; b.position.set(Math.cos(a) * 1.35, 0, Math.sin(a) * 1.35); b.rotation.set(.22, -a, 0, 'YXZ'); } mesh(F2, new THREE.CylinderGeometry(.24, .24, .24, 20), black);
    const day = mesh(g, new THREE.CircleGeometry(R - .5, 48), new THREE.MeshBasicMaterial({ color: 0xa9c3d0, fog: false }), CX, HI - .03, 0); day.rotation.x = Math.PI / 2; day.castShadow = false;
    S.drip = mesh(g, new THREE.SphereGeometry(.014, 8, 6), std(0x4a0705, .1), CX, 2.7, 0); S.drip.scale.y = 1.5; S.drip.userData.noBatch = true;
    // the cold that comes out through the door when it opens
    const cold = S.cold = new THREE.SpotLight(0xbfd8e6, 0, 9, .5, .6, 1.1); cold.position.set(5.6, 2.0, 0); cold.target.position.set(-1.8, 0, .3); g.add(cold, cold.target);
  }
  // iron that has not been moved for years: it sticks and lets go, thirty times, lower every time, and lands
  function creak() {
    let t = 0; for (let i = 0; i < 30; i++) { const u = i / 30, f = 410 - u * 190 + Math.random() * 90, v = .055 * (.5 + Math.random() * .7), d = .07 + Math.random() * .16; ctx.after(t, () => { A()?.mechanicalTone(f, f * (.72 + Math.random() * .5), d * 1.5, 'sawtooth', v, .1); A()?.mechanicalTone(f * 2.42, f * 2.1, d, 'square', v * .22, .16); A()?.mechanicalNoise(d * 1.3, f * 3.1, 6, v * 1.5, .1); }, 'loft'); t += .04 + Math.random() * .13 + (Math.random() < .16 ? .38 : 0); }
    ctx.after(t + .1, () => { A()?.mechanicalNoise(1.3, 120, .9, .3, .1); A()?.mechanicalTone(58, 33, 1.8, 'sine', .22, 0); A()?.mechanicalTone(174, 169, 2.6, 'triangle', .03, .1); }, 'loft'); return t;
  }

  // ---- who is knocking ------------------------------------------------------------------------------------------------------------
  function ask() {
    if (S.asked || S.open || !ctx.canAct()) return; S.asked = true; const kn = () => { A()?.mechanicalNoise(.07, 420, 2.4, .22, .1); A()?.mechanicalTone(150, 92, .22, 'sine', .14, .1); }; [0, .34, .68].forEach(s => ctx.after(s, kn, 'loft'));
    const k = visitor.who(); if (k) ctx.after(1.5, () => ctx.line(visitor.sign()), 'loft');
    ctx.after(k ? 4.6 : 2.4, () => { ctx.line(k ? 'A VOICE: Who’s knocking, Tobia?' : S.tries ? 'A VOICE: Who’s knocking?' : 'A VOICE: (through the steel, quite close) Who’s knocking?'); ctx.queue(() => ctx.offer('THE DOOR', '', [['“Tobia.”', () => wrong('A VOICE: Not yet.')], ['“Dario.”', () => wrong(ctx.mortality.here('dario') ? 'A VOICE: He’s at the table.' : 'A VOICE: He’s in already.')], ['“Il Primo.”', () => wrong('A VOICE: He has a key.')], ['“The wind.”', right], ...(k ? [['(Say nothing. Step back.)', () => { visitor.spare(); ctx.after(11, () => { S.asked = false; }, 'loft'); }]] : [])], { timeout: 30, onTimeout: () => { S.asked = false; ctx.line('(Nobody asks again.)'); } })); }, 'loft');
  }
  // js/visitor.js: somebody the other side of it, who has been waiting for him to ask
  const visitor = createVisitor(ctx, { aim: (v, k) => G.aim(v, k), door: (v) => { S.door = Math.max(S.door, v); S.held = v; }, cold: (v) => { S.slam = v; } });
  function wrong(t) { S.tries++; ctx.line(t); ctx.after(1.6, () => { S.dark = 14; A()?.mechanicalNoise(.04, 1900, 5, .1, 0); }, 'loft'); ctx.after(16, () => { S.asked = false; if (S.tries === 3) ctx.line('A VOICE: (kindly) You must have heard something. What do they tell you it is, when you hear something?'); }, 'loft'); }
  function right() { ctx.line('A VOICE: Then it’s nobody. Come in.'); F.add('loft-door'); ctx.after(2.2, () => { S.open = true; if (visitor.S.k && !visitor.S.gone) { S.dim = 1; ctx.after(.3, creak, 'loft'); if (visitor.open()) return; } const i = Z.solids.indexOf(doorSolid); if (i >= 0) Z.solids.splice(i, 1); opening(); }, 'loft'); }
  // seen from behind the chairs, and from behind the shirt: the bulb goes down, the iron gives, and a cold day comes in along the floor
  function opening() {
    const T = ctx.emptying?._tp?.(); A()?.mechanicalNoise(.12, 900, 3, .24, .1); S.dim = 1; ctx.after(.9, creak, 'loft'); S.slowDoor = true;
    if (T && !S.open2) { S.open2 = { pos: V(-2.75, 1.02, 1.15), look: V(3.3, 1.0, -.12), fov: 38, hide: false }; T.shot = S.open2; T.snap = true; ctx.block('loft', true); ctx.after(8.2, shutShot, 'loft'); }
    ctx.after(6.2, () => ctx.line('(There is nobody behind it.)'), 'loft');
  }
  function shutShot() { const T = ctx.emptying?._tp?.(); if (T && S.open2 && T.shot === S.open2) { T.shot = null; T.snap = true; } if (S.open2 && S.open2 !== true) { S.open2 = true; ctx.block('loft', false); } S.dim = 0; }
  function peer(again) {   // down on one knee at the fourteenth
    const p = at(13), T = ctx.emptying?._tp?.(), eye = V(CX + Math.cos(p.a) * (R - .62), .36, Math.sin(p.a) * (R - .62)), look = V(CX + Math.cos(p.a) * R, .3, Math.sin(p.a) * R); if (!T || S.peer) return; S.peer = { pos: eye, look, fov: 42, hide: true }; T.shot = S.peer; ctx.block('loft', true);
    ctx.line(again ? '(You move your foot. It moves.)' : '(This one is clean. Straw, a lamp, and a pair of shoes from behind. The left heel is worn on the outside.)'); if (!again) ctx.line('(You move your foot. It moves.)');
    ctx.after(again ? 4.2 : 9, unpeer, 'loft');
  }
  function unpeer() { const T = ctx.emptying?._tp?.(); if (T && T.shot === S.peer) { T.shot = null; T.snap = true; } S.peer = null; ctx.block('loft', false); }
  function take(given) {
    if (F.has('has-needle') || !given && !ctx.canAct()) return; F.add('has-needle'); needle.visible = false; holes[13].b.material.color.setHex(0xffffff); if (S.pic) S.pic.material.map = S.pic.material.emissiveMap = S.turned; A()?.mechanicalNoise(.1, 2600, 4, .05, 0); S.stop = ctx.elapsed;   // the breathing stops, on all thirteen at once
    ctx.line('(Cotton wool, and one gramophone needle. It has been used once.)'); ctx.journal({ id: 'needle', title: 'The needle', description: 'In a matchbox, by the fourteenth opening. Steel, the old kind, played once. The arm over the platter in the cellar has nothing on the end of it. I had thought it was a silence they were listening to.', kind: 'evidence', zone: 'loft' }); ctx.truth('You took the needle from the round room over the works.');
    ctx.after(5.2, function look() { if (ctx.zone !== 'loft') return; ctx.canAct() && ctx.quiet() ? peer(false) : ctx.after(1, look, 'loft'); }, 'loft'); if (shirt) shirt.visible = false; const c = chairs[13]; if (c) { c.position.set(-.2, 0, .2); c.rotation.y = Math.PI / 2; Z.solids.push({ minX: -.4, maxX: 0, minZ: 0, maxZ: .4 }); }   // when he goes back through, the hook is bare and one chair has been set out under the bulb
  }
  // ---- the same thing, from in there --------------------------------------------------------------------------------------------------
  // Built a long way under the room. Boards, a hole with light in it, and somebody sitting with his back to us whose hair has just been
  // combed. An arm comes in through the light. He has been expecting it. His own hands are a joint too long
  const IN = V(-70, -46, 0); let inn = null;
  function inside() {
    if (inn) return inn; const g = new THREE.Group(); g.position.copy(IN); g.userData.noBatch = true; ctx.zones.loft.group.add(g);
    const bone = new THREE.MeshStandardMaterial({ color: 0xcfc6b6, roughness: .55 }), his = new THREE.MeshStandardMaterial({ color: 0xb98f76, roughness: .6 }), wool = new THREE.MeshStandardMaterial({ color: 0x15120f, roughness: 1 }), cuff = new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: .9, side: THREE.DoubleSide }), wall = new THREE.MeshStandardMaterial({ color: 0x24211e, roughness: .95 });
    { const s = new THREE.Shape(); s.moveTo(-1.6, -.32); s.lineTo(1.6, -.32); s.lineTo(1.6, 1.6); s.lineTo(-1.6, 1.6); s.closePath(); const h = new THREE.Path(); h.absellipse(0, 0, .2, .155, 0, Math.PI * 2); s.holes.push(h); mesh(g, new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false, curveSegments: 40 }), wall, 0, 0, -.05); }
    for (let i = 0; i < 9; i++) mesh(g, new THREE.BoxGeometry(.31, .02, 2.4), wall, -1.3 + i * .325, -.33 + (i % 3) * .004, 1.1);
    const lit = mesh(g, new THREE.CircleGeometry(.6, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 0, 0, -.5); lit.material.color.setRGB(2.2, 2.15, 2); lit.castShadow = false;
    const haze = mesh(g, new THREE.PlaneGeometry(1.1, .9), new THREE.MeshBasicMaterial({ map: ctx.softTex(), color: 0xe8e4da, transparent: true, opacity: .34, depthWrite: false, fog: false }), 0, 0, .04); haze.castShadow = false;
    const l1 = new THREE.PointLight(0xf2ece0, 3.4, 2.6, 1.7), l2 = new THREE.PointLight(0xd6dde2, .8, 2.2, 1.8); l1.position.set(.1, .24, .16); l2.position.set(.5, .62, .95); g.add(l1, l2);
    // his arm, coming in
    const arm = new THREE.Group(); g.add(arm); const roll = new THREE.Group(); arm.add(roll); const wr = new THREE.Group(); wr.rotation.x = -Math.PI / 2; roll.add(wr); const H = buildHand(wr, his, 1, 1, false); { const c = new THREE.CylinderGeometry(.036, .056, .7, 24, 26, true), q = c.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), a = Math.atan2(q.getZ(i), q.getX(i)), f = 1 + Math.sin(y * 60 + a * 2) * .035 + Math.sin(y * 23 + a * 3) * .04; q.setX(i, q.getX(i) * f); q.setZ(i, q.getZ(i) * f); } c.computeVertexNormals(); mesh(wr, c, std(0x1a1715, 1, { side: THREE.DoubleSide }), 0, .37, 0); }
    // and the other two, from this side: white, and a joint too long
    const long = (sd) => { const o = new THREE.Group(), w = new THREE.Group(); o.add(w); g.add(o); const h = buildHand(w, bone, 1, sd, false); h.fingers.forEach(f => { f.base.scale.set(.86, 1.34, .86); f.tip.scale.set(.9, 1.22, .9); }); h.thumb.base.scale.set(.9, 1.2, .9); mesh(w, new THREE.CylinderGeometry(.034, .037, .05, 24, 1, true), cuff, 0, .03, 0); mesh(w, new THREE.CylinderGeometry(.044, .066, .6, 24, 1, true), wool, 0, .34, 0); return { o, w, H: h, sd }; }, A = long(1), B = long(-1);
    const box = new THREE.Group(); g.add(box); mesh(box, new THREE.BoxGeometry(.062, .015, .04), std(0x8a1c12, .9)); mesh(box, new THREE.BoxGeometry(.044, .001, .028), std(0xe8dcc0, 1), 0, .0081, 0); mesh(box, new THREE.BoxGeometry(.012, .012, .036), std(0xe6d9b8, 1), .034, 0, 0);
    // the back of a head, too near to be sharp
    const hd = tex(512, 640, (c, w, h) => { c.filter = 'blur(13px)'; c.fillStyle = '#050404'; c.beginPath(); c.ellipse(256, 250, 138, 178, 0, 0, 7); c.fill(); c.fillRect(196, 380, 120, 130); c.beginPath(); c.moveTo(-40, 660); c.quadraticCurveTo(-10, 500, 190, 470); c.lineTo(322, 470); c.quadraticCurveTo(520, 500, 560, 660); c.fill(); c.fillStyle = '#b8b0a2'; c.fillRect(206, 432, 100, 34); c.fillStyle = '#cfc8ba'; c.fillRect(188, 472, 136, 14); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(256 + s * 140, 290, 13, 34, s * .15, 0, 7); c.fill(); } c.filter = 'blur(5px)'; c.lineWidth = 3; for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(150,146,138,${.05 + rnd() * .2})`; const x = 150 + i * 8.6; c.beginPath(); c.moveTo(290 + (x - 256) * .25, 82); c.quadraticCurveTo(x, 170, x + (x - 256) * .12, 400); c.stroke(); } });
    const head = mesh(g, new THREE.PlaneGeometry(.38, .475), new THREE.MeshBasicMaterial({ map: hd, transparent: true, depthWrite: false, fog: false }), .2, .1, .86); head.castShadow = false; head.renderOrder = 5;
    g.visible = true; return (inn = { g, arm, roll, H, A, B, box, l1, head, shot: { pos: IN.clone().add(V(.0, .2, 1.32)), look: IN.clone().add(V(0, 0, 0)), fov: 34, hide: true } });
  }
  const Yv = V(), Zv = V(), Xv = V(), Mv = new THREE.Matrix4(), aim = (o, y, z) => { Yv.copy(y).normalize(); Xv.crossVectors(Yv, z).normalize(); Zv.crossVectors(Xv, Yv); Mv.makeBasis(Xv, Yv, Zv); o.quaternion.setFromRotationMatrix(Mv); };
  // u: how far in he is. q: seconds since it was taken
  function within(Q, dt) {
    const I = inside(), ss = THREE.MathUtils.smoothstep, q = Q.took ? Q.t - Q.took : -1, u = ss(Q.k, .1, 1), t = Q.t; if (Q.took) Q.qi = (Q.qi || 0);
    const turn = ss(q, 1.9, 3.1), z = -.2 + u * .42 + ss(q, .9, 1.5) * .05, y = -.045 + Math.sin(t * 2.1) * .003 + Math.sin(t * 17) * .0009 * (q > 0 ? 2.4 : 1); I.arm.position.set(Math.sin(t * .9) * .006, y, z); I.roll.rotation.z = turn * Math.PI; I.roll.rotation.x = .1 * (1 - turn);
    const palm = V(I.arm.position.x, y + .004, z + .075);
    // the hand feels about; then it is held; then it is open, and full, and shut for him, one finger at a time
    if (q < 0) poseHand(I.H, Math.sin(t * 1.3) > .2 ? 'spread' : 'open', 1, dt, 1); else if (q < 5.0) poseHand(I.H, 'open', 1, dt, 1); I.H.fingers.forEach((f, i) => { if (q > 5.0) { const c = ss(q, 5.05 + (3 - i) * .55, 5.5 + (3 - i) * .55), a = Math.min(1, dt * 14); f.base.rotation.x += (.08 + 1.0 * c - f.base.rotation.x) * a; f.mid.rotation.x += (.06 + 1.35 * c - f.mid.rotation.x) * a; f.tip.rotation.x += (.05 + .8 * c - f.tip.rotation.x) * a; } });
    // the one that holds: from below and the left, round the wrist
    { const k = q < 0 ? 0 : ss(q, 0, .16), wait = V(-.34, -.2, .5), at = V(I.arm.position.x - .05, y - .062, z + .055); I.A.o.position.copy(wait).lerp(at, k); aim(I.A.o, V(-.55, -.45, .72), V(-.35, -.85, -.3)); poseHand(I.A.H, k > .7 ? 'grip' : 'spread', 1, dt, 1); }
    // the one that gives: from the right, with the box between finger and thumb
    { const c = ss(q, 3.1, 4.0), lay = ss(q, 4.0, 4.5), press = q > 5 ? Math.min(3, Math.floor((q - 5.0) / .55)) : -1, off = ss(q, 7.3, 7.9), base = V(.42, .2, .6).lerp(V(palm.x + .085, palm.y + .105 - lay * .02, palm.z + .085), c); if (press >= 0) { const f = I.H.fingers[3 - press], tp = I.g.worldToLocal(f.tip.getWorldPosition(V())); base.lerp(V(tp.x + .075, tp.y + .115, tp.z + .075), ss(q, 4.8, 5.1)); } base.lerp(V(.42, .24, .7), off); I.B.o.position.lerp(base, q < 3.2 ? 1 : Math.min(1, dt * 9)); aim(I.B.o, V(.62, .62, .5), V(-.1, .55, -.8)); poseHand(I.B.H, press >= 0 ? 'point' : lay > .8 ? 'open' : 'purse', 1, dt, -1);
      I.box.visible = q > 2.6; if (lay < 1) { const w = I.g.worldToLocal(I.B.H.fingers[0].tip.getWorldPosition(V())); I.box.position.copy(w).add(V(-.012, -.016, -.006)).lerp(V(palm.x, palm.y + .021, palm.z), lay); I.box.rotation.set(.3 * (1 - lay), .5, .2 * (1 - lay)); } else I.box.position.set(palm.x, palm.y + .021, palm.z); }
    I.head.position.x = .2 + Math.sin(t * .4) * .006; I.head.rotation.z = -.05 * ss(q, 2, 3.4) - .03; I.l1.intensity = 3.4 * (.94 + .06 * Math.sin(t * 5));
    const near = ss(q, 1.7, 3.4), P = I.shot; P.pos.copy(IN).add(V(-.04 - near * .1, .21 + near * .13, 1.34 - near * .5)); P.look.copy(IN).add(V(near * .01, -.02 - near * .02, .1 + near * .18)); P.fov = 34 - near * 4; I.head.material.opacity = 1 - near;
  }
  // ---- the hand in the hole ---------------------------------------------------------------------------------------------------------
  // the fourteenth has no glass in it. As long as E is held the arm goes on in. Somebody takes the hand. He may take it back
  // the finger itself: taking the controls away empties the game's own list of keys, and he is still holding this one
  let eDown = false, spent = false; addEventListener('keydown', (e) => { if (e.code === 'KeyE') eDown = true; }, true); addEventListener('keyup', (e) => { if (e.code === 'KeyE') eDown = spent = false; }, true); addEventListener('blur', () => { eDown = spent = false; });   // spent: it has been answered once, and is not asked again until he has let go
  function handIn() {
    if (S.arm || spent || S.given || !ctx.canAct()) return; const p = at(13), c = Math.cos(p.a), s = Math.sin(p.a); S.arm = { t: 0, k: 0, c, s, hole: V(CX + c * (R - .06), .31, s * (R - .06)) }; ctx.block('loft', true); ctx.toast('HOLD E');
    ctx.anchor.position.set(CX + c * (R - .84) - s * -.16, 0, s * (R - .84) + c * -.16); G.look(Math.atan2(-c, -s), -.3); const T = ctx.emptying._tp(); S.arm.shot = T.shot = { pos: V(CX + c * (R - 1.0) - s * 1.3, .46, s * (R - 1.0) + c * 1.3), look: V(CX + c * (R - .5) - s * -.05, .42, s * (R - .5) + c * -.05), fov: 40, hide: false };
    ctx.emptying.RITE.pose = armPose; ctx.open('loft-hand', () => handOut(true)); A()?.setMuffle?.(true, 1.4);
  }
  function armPose(P, dt) {   // down on both knees, his cheek against the boards, one arm in to the shoulder
    const Q = S.arm; if (!Q) return; const yaw = Math.atan2(Q.c, Q.s); P.root.rotation.set(0, yaw, 0); const hy = .92 * (P.k || 1); P.root.position.y = .49 - hy; P.legs.forEach((l, i) => { l.th.rotation.set(-.2 - i * .1, 0, (i ? 1 : -1) * .07); l.kn.rotation.x = 1.72; l.an.rotation.x = .6; }); const k = Q.k; P.spine.rotation.set(.5 + k * .42, 0, 0); P.chest.rotation.set(.24 + k * .16, .1, 0); P.head.rotation.set(-.45 * k, -1.1 * k, .1 * k); P.eyesShut = Q.t > 4 ? .7 : 0; P.root.updateMatrixWorld(true);
    const i = P.arms.map((a, j) => [a.sh.getWorldPosition(V()).distanceTo(Q.hole), j]).sort((a, b) => a[0] - b[0])[0][1], pull = Q.took ? Math.max(0, Math.sin(Math.min(1, (Q.t - Q.took) * 2) * Math.PI)) * .1 + .06 + Math.sin(Q.t * 9) * .004 : 0, inn = V(Q.c, 0, Q.s), T = Q.hole.clone().addScaledVector(inn, -.26 + k * .5 + pull); G.reach(P, i, T, V(-Q.c * .3, -.6, -Q.s * .3), 1); G.pose(P.arms[i].H, Q.k < .5 ? 'spread' : 'open', 1, dt, P.arms[i].sd);
    const o = 1 - i, w = P.arms[o].sh.getWorldPosition(V()); G.reach(P, o, V(w.x + Q.c * .1, .035, w.z + Q.s * .1), V(-Q.c, .2, -Q.s), 1); G.pose(P.arms[o].H, 'spread', 1, dt, P.arms[o].sd);
  }
  function handTick(dt) {
    const Q = S.arm; if (!Q || Q.out) return; const held = eDown || ctx.keys.has('KeyE') || S.force; Q.t += dt; Q.idle = held ? 0 : (Q.idle || 0) + dt; if (held) Q.k = Math.min(1, Q.k + dt / 2.6);
    if (Q.k > .5 && !Q.hush) { Q.hush = true; S.stop = ctx.elapsed; if (!ctx.nephewSays?.('you · or him · or · which')) ctx.line('A VOICE: Is that you, or him?'); }
    if (Q.k >= 1 && !Q.took && Q.t > 4.6) { Q.took = Q.t; ctx.shake?.(.5); A()?.mechanicalTone(70, 44, .3, 'sine', .3, 0); A()?.mechanicalNoise(.12, 240, 1.4, .3, 0); if (S.arms) ctx.after(1.2, () => ctx.line('A VOICE: This one’s loose.'), 'loft'); }
    if (Q.idle > .45) { const t = !!Q.took; S.arms = (S.arms || 0) + 1; if (S.arms > 1) { needle.visible = true; } handOut(false); if (t) { ctx.wound?.(); ctx.line('(Four red marks across the back of your hand, and the fifth on the palm. They are longer than fingers.)'); } else ctx.line('(Your sleeve is wet to the elbow. It is warm.)'); if (needle.visible) ctx.after(3.4, () => ctx.line('(Something is pushed out over the lip. A matchbox.)'), 'loft'); return; }
    // where it is looked at from: this side, until the sleeve is in; that side; this side again when it is taken, for as long as a start lasts
    { const T = ctx.emptying?._tp?.(), q = Q.took ? Q.t - Q.took : -1, far = q < 0 ? Q.k > .56 && Q.t > 1.7 : q > .75; within(Q, dt); if (T && (T.shot === Q.shot || T.shot === inn.shot)) { const w = far ? inn.shot : Q.shot; if (T.shot !== w) { T.shot = w; T.snap = true; } } }
    if (Q.took && Q.t - Q.took > 8.1) { F.add('hand-given'); S.given = true; handOut(false); ctx.line('(It turned your hand over. It put something in it, and closed your fingers one at a time.)'); take(true); }
  }
  function handOut(cut) { const Q = S.arm; if (!Q) return; Q.out = true; S.arm = null; spent = eDown; const T = ctx.emptying?._tp?.(); if (T && (T.shot === Q.shot || inn && T.shot === inn.shot)) { T.shot = null; T.snap = true; } if (ctx.emptying?.RITE?.pose === armPose) ctx.emptying.RITE.pose = null; ctx.close('loft-hand'); ctx.block('loft', false); A()?.setMuffle?.(false, .5); if (cut) S.force = false; }
  // the platter has an arm, and nothing on it
  function intercept(item) {
    if (S.hold) { put(); return true; }
    if (item?.id === 'listen' && F.has('darkroom-cleared') && !F.has('has-needle')) { ctx.line('(The arm is down. There is nothing on the end of it. It takes a needle, the old kind.)'); if (!S.toldNeedle) { S.toldNeedle = true; ctx.line('(Somebody keeps a light on, over the works.)'); } return true; }
    return false;
  }

  // ---- every frame ------------------------------------------------------------------------------------------------------------------
  let slow = 0, pic = false, made = false;
  // the room takes a second to paint: it is done while the game loads (game.js), not while he is on his way up to it
  function ready() { if (pic) return; pic = true; build(); inside(); G.warm(Z.group).then(() => { made = true; }); }
  function tick(dt) {
    S.t += dt; const r = ctx.emptying?.RITE; if (r && S.hold) r.carry = hug;
    if (ctx.zone === 'road') {
      winObj.position.set(WALL, 2.75, winZ()); const p = ctx.anchor.position;
      if (S.hold) { if (p.x < 10 || p.z < 11.6 || p.z > 32.4 || p.x > 22) { put(true); ctx.line('(You put it back where it was. It is no use anywhere else.)'); }
        else if (ctx.elapsed - (S.hugged || 0) > .2) { const f = G.facing(); S.hold.g.position.set(p.x + f.x * .8, G.ground() + .5, p.z + f.z * .8); S.hold.g.rotation.y = Math.atan2(f.x, f.z); } }
      // up at it, it is not a glow any more: it is a window, with a room on one side of it and him on the other
      const at = F.has('visited-home') ? 1 : 0, up = G.ground() > .5 && Math.hypot(p.x - WALL, p.z - winZ()) < 2.5; if (!pic && (up || at && (S.hold || p.x > 12 && Math.abs(p.z - winZ()) < 9))) ready();
      if (up && made) { if (shirt) shirt.rotation.y = Math.sin(S.t * .21) * 1.9; G.through(at, Z.group, dt); }
    } else if (S.hold) put(true);
    if (Z && ctx.zone === 'loft') {
      const sw = Math.sin(S.t * 1.7) * .05; bulb.position.z = sw; lamp.position.z = sw; if (S.dark > 0) S.dark -= dt; const on = S.dark <= 0; bulb.material.color.setHex(on ? 0xffc070 : 0x1a0f06); lamp.intensity = on ? 13 + Math.sin(S.t * 31) * .25 : .25;
      if (shirt) shirt.rotation.y = Math.sin(S.t * .21) * 1.9; { const inn = ctx.anchor.position.x > 3.6; Z.ambient.intensity = inn ? .75 : .1; Z.ambient.color.setHex(inn ? 0x9db8c6 : 0x9ba4a0); }
      if (S.fan) { const still = S.stop && ctx.elapsed - S.stop < 24; S.fanV = (S.fanV ?? .5) + ((still ? 0 : .5) - (S.fanV ?? .5)) * Math.min(1, dt * .5); S.fan.rotation.y += S.fanV * dt; S.drum.position.y = 3.55 + (still ? 0 : Math.sin(S.t * .9) * .022); S.drum.rotation.z = Math.sin(S.t * .37) * .006; S.dripT = ((S.dripT || 0) + dt) % 3.4; const q = S.dripT; S.drip.visible = q < .74; S.drip.position.y = 2.74 - 4.9 * q * q; if (q >= .72 && !S.dripped) { S.dripped = true; if (ctx.anchor.position.x > 2) A()?.mechanicalTone(720, 300, .07, 'sine', .02, 0); } if (q < .5) S.dripped = false; S.cold.intensity = 60 * S.door * (ctx.anchor.position.x > 3.6 ? .15 : 1); }
      S.dimK = (S.dimK || 0) + ((S.dim ? 1 : 0) - (S.dimK || 0)) * Math.min(1, dt * 1.4); if (on) { lamp.intensity *= 1 - .8 * S.dimK; if (S.dimK > .1) bulb.material.color.setRGB(1 - .55 * S.dimK, .75 - .5 * S.dimK, .44 - .34 * S.dimK); }
      visitor.tick(dt); if (visitor.S.on) { S.cold.intensity = S.slam || 0; if (S.slam) S.dim = 0; }
      if (S.open && !visitor.S.on && !S.held) S.door = S.slowDoor ? Math.min(1, S.door + dt * .2 * (.25 + .95 * Math.max(0, Math.sin(S.t * 5.3) + .45 * Math.sin(S.t * 13.7)))) : 1; leaf.rotation.y = S.door * 1.45;
      const held = S.stop && ctx.elapsed - S.stop < 24; for (const h of holes) { if (h.clear) continue; const b = .5 + .5 * Math.sin(S.t * h.sp + h.ph); h.k += ((held ? 0 : .25 + .75 * b) - h.k) * Math.min(1, dt * (held ? .8 : 2)); const d = Math.hypot(ctx.anchor.position.x - (h.wx ??= h.h.getWorldPosition(V()).x), ctx.anchor.position.z - (h.wz ??= h.h.getWorldPosition(V()).z)); h.b.material.color.setRGB(.5 + h.k * .22, .39 + h.k * .18, .28 + h.k * .14); h.fog.material.opacity = h.k * .5 * Math.max(0, 1 - d / 2.6); } handTick(dt);
      if (!held && S.open && ctx.anchor.position.x > 4.4 && (S.nb = (S.nb || 0) - dt) < 0) { S.nb = 2.2 + Math.random() * 1.6; A()?.mechanicalNoise(1.1, 480, .8, .018, (Math.random() - .5) * 1.4); }
    }
    slow += dt; if (slow < .5) return; slow = 0; if (!ctx.running) return; if (G.stylus()) G.stylus().visible = F.has('has-needle');
    // two people have heard it, and neither says so to the other
    if (F.has('talked-widow') && !F.has('wind-widow') && ctx.zone === 'ruin' && ctx.quiet() && ctx.canAct()) { F.add('wind-widow'); ctx.line('WIDOW: I heard knocking, over there, all last winter. I asked. They told me it was the wind.'); page(); }
    if (F.has('talked-remo') && !F.has('wind-remo') && ctx.zone === 'church' && ctx.quiet() && ctx.canAct()) { F.add('wind-remo'); ctx.line('DON REMO: Whoever knocks, you ask who it is. There is only one answer, and it is not a name.'); page(); }
    if (!F.has('window-seen') && ctx.zone === 'road' && F.has('visited-home') && ctx.quiet()) { const p = ctx.anchor.position; if (p.x > 14 && Math.abs(p.z - winZ()) < 6) { F.add('window-seen'); ctx.attend?.(V(WALL, 3.1, winZ()), { dur: 2.4, strength: .4, tag: 'loft' }); ctx.line('(The sill is a metre above your head. There are crates in the yard.)'); } }
  }
  function page() { const w = F.has('wind-widow'), m = F.has('wind-remo'); ctx.journal({ id: 'knocking', title: 'Knocking', description: [w && 'The Widow heard knocking over the works, all last winter. She asked. They told her it was the wind.', m && 'Don Remo: whoever knocks, you ask who it is. There is only one answer, and it is not a name.'].filter(Boolean).join(' '), kind: 'observation', zone: w ? 'ruin' : 'church' }); }
  settle();
  return { S, visitor, settle, tick, height, intercept, put, build, ready, onKey(code) { if (code !== 'KeyE' || !S.hold || !ctx.canAct()) return false; put(); return true; }, get holding() { return !!S.hold; }, ANSWER,
    onEnterZone(n) { if (n !== 'loft') { ctx.cancel('loft'); S.asked = false; if (S.peer) unpeer(); shutShot(); handOut(true); } }, comeTo() { visitor.reset(); S.slam = S.held = 0; if (S.open && !S.open2) { S.open = false; S.door = 0; F.delete('loft-door'); if (!Z.solids.includes(doorSolid)) Z.solids.push(doorSolid); } shutShot(); handOut(true); ctx.cancel('loft'); S.asked = false; S.going = false; if (S.peer) unpeer(); if (S.hold) put(true); ctx.block('loft', false); } };
}
