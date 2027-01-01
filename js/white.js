// EPISTASSI — the last part of the night (egt9): the platter, the head in the disc, and what he does with his hands.
//   begin()      he touches the platter. The picture is hung at the lamp, on a cord that goes into the back of a man's
//                collar. The man is on his hands and knees and knows where he is going. The keys move the lamp. E lets go.
//   then         he is in the cellar again, on his feet, with the needle down. No menu: the ending is whatever he does.
//                the shutter · the fourteenth chair · the thirteen chairs, by name · the stairs
//   the stairs   end three ways: he leaves it turning; or he goes up in the jacket and they are waiting for him to begin;
//                or there is nobody left up there but the bowls.
import * as THREE from 'three';
import { reachArm } from './anatomy.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAMES = [
  ['BRUNA', 'She had brought a cushion.'], ['EZIO', 'He had walked. Eleven kilometres.'], ['WANDA', 'She was going to be married in April.'], ['IVO', 'He carried the heater in from the van.'],
  ['GEMMA', 'She sat by it, because she felt the cold.'], ['NELLO', 'He laughed at the wrong place, and then nobody laughed.'], ['IOLE', 'Her shoes were off. They were under the chair, side by side.'], ['ARTURO', 'He had a train at six.'],
  ['ELSA', 'She was nineteen.'], ['REMIGIO', 'He was a bit deaf.'], ['FOSCA', 'She had left a light on at home, for the dog.'], ['UGO', 'He was the only one who had asked if it was safe.'], ['AURELIO', 'No. He was late. He has been late ever since.']
];
// hold: seconds the last picture stays. `what` is said in the present, by the house; nobody dead is named in it
const ENDS = {
  air: { title: 'The Window', small: 'ENDING · AIR', copy: 'You forced the shutter and the cold came down into the cellar like water into a boat. The candles, which had been small and blue all night, stood up and turned yellow. You had not noticed they were blue. You sat under the window with your mouth open until it was light, and you were sick, and you were alive. When you went to look, the heater on the stairs was off. It had been off for a long time. In the spring you will be tuning a piano in a school, and somebody will open a window behind you, and you will cry in front of children and not be able to say why.', voice: 'There was never anything on it. You are allowed to be sorry.' },
  fill: { title: 'The Fourteenth Place', small: 'ENDING · THE FOURTEENTH PLACE', copy: 'You sat down. It was the right height. After a while you stopped listening for the end of it, and a while after that you stopped listening, and it was still there, the way a room is there. You had been going to say something. It was a good word. It would have explained everything, and there was nobody it needed explaining to.', voice: 'Now you know. Now you cannot say.' },
  names: { title: 'Thirteen Chairs', small: 'ENDING · THE NAMES', copy: 'You went round the ring and put your hand on the back of every chair, and said who had been in it. It took less time than a song. At the last one you noticed that the platter had stopped, and you did not know when, and you did not mind. Nothing had been filled and nobody had been saved. Thirteen people had gone to hear some music on a cold night. That was all that had ever been on the record, and you were the first person in twenty-nine years to play it.', voice: 'Bruna. Ezio. Wanda. Ivo. They can go home.' },
  leave: { title: 'Still Turning', small: 'ENDING · STILL TURNING', copy: 'You did not touch it. You went up the stairs and through the kitchen and down the lane, and nobody asked you to stay. It was a long walk to the provinciale. Sometimes, in a bank, in a lift, in the half second after you close a piano, you can hear that it is still going round. You have never told anybody. You have noticed that you have begun to choose who you do not tell.', voice: 'You left it on. Somebody will come down and listen.' },
  host: { title: 'The First', small: 'ENDING · THE FIRST', copy: 'They had waited for you to begin. You sat where the cup was, because that was where the cup was. You said it, and they picked up their spoons. In the morning you wrote a letter to somebody you had never met, a careful letter, kind, with a time in it and an address, and you were surprised to see how you make your sevens.', voice: 'Your body is already listening.' },
  listen: { title: 'Nothing on It', small: 'ENDING · NOTHING ON IT', copy: 'You stayed with it. You thought that it might be very quiet, and then that it might be very slow. You turned the lamp down in order to hear better, and then you could not have said whether you had turned it down. Somebody at the top of the stairs shut the door, gently, so as not to disturb you. There was nothing on it. You leaned in. In the morning they found you with your cheek on the disc, still going round a little, and ' + 'one of them lifted your head and put the needle back at the beginning.', voice: 'He was so close. They are always so close.' },
  laid: { title: 'The Laid Table', small: 'ENDING · THE LAID TABLE', copy: 'You laid it for all of them. You remembered who had the chipped one. You filled every bowl, and you sat down at your own place, and waited to be asked to pass something. It was very quiet. It was, in fact, perfectly quiet: you had wanted for so long to know what it sounded like, and you had made it yourself, one chair at a time.', voice: 'Everybody is here.' }
};
const CSS = `#disc{position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity 1.6s linear;background:radial-gradient(circle at 50% 50%,rgba(0,0,0,0) 0,rgba(0,0,0,0) 40.5vh,rgba(3,3,2,.9) 41.6vh,#030302 43vh)}
#disc i{position:absolute;left:50%;top:50%;width:82vh;height:82vh;margin:-41vh 0 0 -41vh;border-radius:50%;background:linear-gradient(90deg,rgba(2,2,2,.9) 0,rgba(2,2,2,.7) 22%,rgba(2,2,2,0) 34%);box-shadow:inset 0 0 9vh rgba(0,0,0,.75)}
#disc.on{opacity:1}#disc.cut{transition:none;opacity:0}#disc b{position:absolute;left:0;right:0;bottom:4.2vh;text-align:center;font:400 12px "IBM Plex Mono",monospace;letter-spacing:.28em;color:#b9ae97;opacity:0;transition:opacity 2s}#disc.key b{opacity:.85}
.he-said{margin:1.6em auto 0;max-width:30em;text-align:center}.he-said label{display:block;font:400 12px "IBM Plex Mono",monospace;letter-spacing:.18em;opacity:.7;margin-bottom:.7em}
.he-said input{width:100%;background:none;border:0;border-bottom:1px solid rgba(220,210,190,.35);color:#e8dfca;font:400 34px "Reenie Beanie",cursive;text-align:center;outline:none;padding:.1em 0}.he-said p{opacity:0;transition:opacity 1.4s;font-style:italic}.he-said.done p{opacity:.75}`;
const KEY = 'epistassi-whisper';
export const lastWhisper = () => { try { return String(localStorage.getItem(KEY) || '').replace(/\s+/g, ' ').trim().slice(0, 60); } catch (e) { return ''; } };

export function createWhite(ctx, G) {
  const S = { phase: 'idle', said: 0, end: null, props: null, idle: 0 };
  const Z = () => ctx.zones.cellar, TP = () => ctx.emptying.TP, R = () => ctx.emptying.RITE, bel = G.belief;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const disc = document.createElement('div'); disc.id = 'disc'; disc.innerHTML = '<i></i><b>[ E ]  LET GO</b>'; document.body.appendChild(disc);
  const on = () => S.phase !== 'idle';

  // ------------------------------------------------------------------ the things in the cellar he can put his hands on
  function build() {
    if (S.props) return; const z = Z(), g = z.group, P = S.props = {};
    const iron = ctx.mat(0x2a2723, .7, { metalness: .5 }), wood = ctx.mat(0x3d3226, .95), box = (w, h, d, m, x, y, zz, to = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, zz); to.add(o); return o; };
    // the low window in the west wall, at the level of the yard: a shutter nailed across, rags pushed into the gaps
    P.dawn = new THREE.MeshBasicMaterial({ color: 0x06080a }); box(.03, .52, 1.0, P.dawn, -8.72, 2.12, 3.1);
    for (const s of [-1, 1]) { box(.12, .07, 1.16, wood, -8.7, 2.12 + s * .295, 3.1); box(.12, .52, .07, wood, -8.7, 2.12, 3.1 + s * .54); } for (const k of [-.25, 0, .25]) box(.02, .52, .018, iron, -8.68, 2.12, 3.1 + k);
    P.shut = new THREE.Group(); P.shut.position.set(-8.62, 2.12, 2.6); g.add(P.shut); for (let i = 0; i < 4; i++) box(.03, .5, .235, wood, 0, 0, .125 + i * .25, P.shut); for (const y of [-.15, .15]) box(.02, .05, .98, iron, .02, y, .5, P.shut);
    P.rags = []; for (const [y, zz] of [[1.86, 2.8], [1.86, 3.3], [2.38, 3.0]]) { const r = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), ctx.mat(0x8d8573, 1)); r.scale.set(.6, .7, 2.2); r.position.set(-8.58, y, zz); g.add(r); P.rags.push(r); }
    // the fourteenth chair: at the end of the table, pulled out a little, as you do for a guest
    P.chair = V(-6.0, 0, .9); G.chair(g, -6.0, .9, Math.PI * .78, .95);
    P.chairs = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * Math.PI * 2, x = Math.cos(a) * 5, q = Math.sin(a) * 4.1 + .3; return V(x, .95, Math.abs(q + 1) < 1.02 ? (q < -1 ? -2.12 : .12) : q); });
    // the cord: a rope of short turns, one mesh. It goes from under the lens to the back of his collar
    const seg = new THREE.CylinderGeometry(.0135, .0135, 1, 7), N = P.N = 46; seg.rotateX(Math.PI / 2); P.cord = new THREE.InstancedMesh(seg, new THREE.MeshStandardMaterial({ color: 0x9a8468, roughness: .62 }), N); P.cord.frustumCulled = false; P.cord.visible = false; g.add(P.cord);
    for (let i = 0; i < N; i++) P.cord.setColorAt(i, new THREE.Color(i % 2 ? 0x8f7a60 : 0x5b3c30));
    P.drop = new THREE.Mesh(new THREE.SphereGeometry(.008, 8, 6), new THREE.MeshStandardMaterial({ color: 0x8a0806, roughness: .12, emissive: 0x200000 })); P.drop.visible = false; g.add(P.drop);
    P.blots = []; const bm = new THREE.MeshStandardMaterial({ color: 0x5a0705, roughness: .18, polygonOffset: true, polygonOffsetFactor: -4 }), bg = new THREE.CircleGeometry(.022, 10); bg.rotateX(-Math.PI / 2);
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(bg, bm); m.visible = false; g.add(m); P.blots.push(m); }
    g.traverse(o => { if (o.isPointLight) { const p = o.getWorldPosition(V()); if (Math.abs(p.x - 4.6) < .4 && Math.abs(p.z + 3.4) < .4) P.lamp = o; } });
    // the candles have been small and blue for some time. Nobody says so
    for (const c of G.candles()) if (c.flame && c.root.parent === g) { c.flame.material = c.flame.material.clone(); c.flame.material.color.setRGB(.22, .34, 1); S.wick = S.wick || c; }
    P.flames = []; G.batcher?.();
  }

  // ------------------------------------------------------------------ on his hands and knees
  const WAY = [V(5.7, 0, 5.6), V(6.1, 0, 4.2), V(7.75, 0, 3.0), V(7.8, 0, -4.4), V(7.35, 0, -5.45)], path = new THREE.CatmullRomCurve3(WAY, false, 'centripetal'), LONG = path.getLength();
  const _a = V(), _b = V(), _c = V(), _t = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(), UP = V(0, 1, 0), FWD = V(0, 0, 1);
  function crawl(P, dt) {
    const D = S.disc; if (!D) return; const u = Math.min(1, D.gone / LONG); path.getPointAt(u, _a); path.getTangentAt(Math.min(.999, u), _t);
    const yaw = Math.atan2(_t.x, _t.z), th = 1.43, w = D.walk, moving = D.v > .05 ? 1 : 0, hipY = .49; D.sway += (moving - D.sway) * Math.min(1, dt * 3);
    P.root.rotation.order = 'YXZ'; const hy = P.hips.position.y; P.root.rotation.set(th, yaw, Math.sin(w) * .035 * D.sway);
    P.root.position.set(_a.x - Math.sin(yaw) * hy * Math.sin(th), hipY - hy * Math.cos(th), _a.z - Math.cos(yaw) * hy * Math.sin(th));
    P.spine.rotation.x = -.06 + Math.sin(w * 2) * .02; P.head.rotation.set(-.12 + Math.sin(D.t * .7) * .05, Math.sin(w * .5) * .12, Math.sin(D.t * .43) * .09);
    for (let i = 0; i < 2; i++) { const L = P.legs[i], q = Math.sin(w + i * Math.PI) * .34 * D.sway; L.th.rotation.set(-th + q, 0, 0); L.kn.rotation.x = Math.PI / 2 - q * .9; L.an.rotation.x = .75; }
    P.root.updateMatrixWorld(true);
    for (const j of [0, 1]) { const sh = P.arms[j].sh.getWorldPosition(_b), ph = Math.sin(w + (j ? 0 : Math.PI)), lift = Math.max(0, Math.cos(w + (j ? 0 : Math.PI))) * .07 * D.sway;
      const f = .2 + ph * .15 * D.sway, o = (sh.x - _a.x) * Math.cos(yaw) - (sh.z - _a.z) * Math.sin(yaw) > 0 ? .09 : -.09; _c.set(sh.x + Math.sin(yaw) * f + Math.cos(yaw) * o, .055 + lift, sh.z + Math.cos(yaw) * f - Math.sin(yaw) * o); reachArm(P, j, _c, _t.clone().multiplyScalar(-.6).add(V(0, .1, 0)), 1); }
    (P.neck || P.head).getWorldPosition(D.neck); D.neck.y += .055; D.yaw = yaw; P.head.getWorldPosition(D.headAt);
  }
  function cord(slack) {
    const P = S.props, D = S.disc, n = P.N; _a.copy(D.lens); _b.copy(D.neck); const sag = .12 + slack * 1.1, len = _a.distanceTo(_b) / n * 1.18;
    let px = _a.x, py = _a.y, pz = _a.z;
    for (let i = 1; i <= n; i++) { const u = i / n, b = Math.sin(u * Math.PI); const x = _a.x + (_b.x - _a.x) * u + Math.sin(u * 21 + D.t * 1.3) * .016 * b + D.vx * -.05 * b, z = _a.z + (_b.z - _a.z) * u + Math.cos(u * 21 + D.t * 1.3) * .016 * b + sag * .35 * b, y = Math.max(.03, _a.y + (_b.y - _a.y) * u - sag * b * .5);
      _t.set(x - px, y - py, z - pz); _c.set((x + px) / 2, (y + py) / 2, (z + pz) / 2); const L = _t.length(); _q.setFromUnitVectors(FWD, _t.divideScalar(L || 1)); _m.compose(_c, _q, _s.set(1, 1, L * 1.25 || len)); P.cord.setMatrixAt(i - 1, _m);
      if (Math.abs(u - D.bead) < .5 / n) P.drop.position.set(x, y - .015, z); px = x; py = y; pz = z; }
    P.cord.instanceMatrix.needsUpdate = true;
  }

  // ------------------------------------------------------------------ the picture hung at the lamp
  function begin() {
    if (on()) return; build(); S.phase = 'disc'; G.hush(true); ctx.clearLines(); ctx.audio?.setMuffle?.(true, 1.5);
    const D = S.disc = { t: 0, gone: 0, v: 0, walk: 0, sway: 0, x: 0, z: 0, vx: 0, vz: 0, lens: V(), neck: V(6, .7, 5.6), headAt: V(), yaw: 0, bead: 0, nextBlot: 2, blot: 0, let: 0, keyAt: ctx.keys.has('KeyE'), i: 0 };
    S.door = Z().interactables.find(i => i.destination === 'darkroom')?.object; if (S.door) S.door.visible = false;   // it is as high as the lamp, and in the way of it
    R().pose = crawl; const P = S.props; P.cord.visible = true; P.drop.visible = true; P.blots.forEach(b => { b.visible = false; });
    if (P.lamp) P.lampAt = P.lampAt || { p: P.lamp.position.clone(), i: P.lamp.intensity };
    G.fade(1, .05); ctx.after(.9, () => G.fade(0, 2.6), 'white'); ctx.after(1.2, () => disc.classList.add('on'), 'white');
    ctx.audio?.mechanicalTone?.(116.5, 116.2, 40, 'sawtooth', .012, 0);
    const lines = [[3.2, '(The needle is down. From up here you can see a man on the floor.)'], [9.5, bel.pick('bianco', { sceptic: '(He is moving quite well, for a man who does not know where he is going.)', drawn: '(He seems to know where it is. You do not remember telling him.)', taken: '(He is nearly there. You are proud of him.)' })],
      [16, '(You try to tell him to get up. It is a good word. It goes a little way down the cord.)'], [23, bel.pick('primo', { sceptic: '(There is blood on the floor. You wonder who has to clean it.)', drawn: '(From here his coat looks like another man’s.)', taken: '(So this is where He stood.)' })]];
    G.story({ update: (s, dt) => {
      D.t += dt; const k = ctx.keys, ax = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0), az = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0);
      while (D.i < lines.length && D.t > lines[D.i][0] && !D.let) ctx.line(lines[D.i++][1]);
      // he goes when he goes; he stops to breathe
      const want = D.t < 4 || D.gone >= LONG || Math.sin(D.t * .55) > .86 ? 0 : .5; D.v += (want - D.v) * Math.min(1, dt * 2.5); D.gone += D.v * dt; D.walk += D.v * dt * 7.4;
      // the lamp swings on what the keys give it, and comes back by itself
      D.vx += (ax * 1.5 - D.x * 3.1 - D.vx * .7) * dt; D.vz += (az * 1.5 - D.z * 3.1 - D.vz * .7) * dt; D.x += D.vx * dt; D.z += D.vz * dt;
      const u = Math.min(1, D.gone / LONG); path.getPointAt(u, _a); const drift = Math.sin(D.t * .5) * .05;
      const cx = _a.x + (D.camX ?? 0) + D.x + drift, cz = _a.z + D.z + .25 + Math.cos(D.t * .37) * .05; let y = 2.62;
      if (D.let) { D.let += dt; const f = Math.min(1, D.let / .78), e = f * f * f; y = 2.62 + (D.headAt.y + .12 - 2.62) * e; }
      const post = Math.exp(-((cz - .15) ** 2) * 1.4) + Math.exp(-((cz + 5) ** 2) * 1.4), px0 = cx + (Math.max(7.5, Math.min(8.3, cx)) - cx) * Math.min(1, post);   // between the posts and the wall
      const px = px0 + (D.headAt.x - px0) * (D.let ? Math.min(1, D.let / .78) ** 2 : 0), pz = cz + (D.headAt.z - cz) * (D.let ? Math.min(1, D.let / .78) ** 2 : 0);
      const roll = Math.sin(D.t * .21) * .1 + D.x * .12 + (D.let ? D.let * D.let * 2.2 : 0);
      TP().shot = { pos: V(px, y, pz), look: V(_a.x - D.x * .25, .3, _a.z - .02), fov: 54, roll, up: null };
      D.lens.set(px + Math.cos(roll) * .0, y - .34, pz + .2); D.bead = (D.bead + dt * .11) % 1; cord(D.let ? 1 : 0);
      if (P.lamp) { P.lamp.parent.worldToLocal(_b.set(px, y + .08, pz)); P.lamp.position.copy(_b); P.lamp.intensity = P.lampAt.i * 2.6; }
      if (D.t > D.nextBlot && D.blot < P.blots.length) { const b = P.blots[D.blot++]; b.visible = true; b.position.set(D.headAt.x + (Math.random() - .5) * .05, .012, D.headAt.z + (Math.random() - .5) * .05); b.scale.setScalar(.6 + Math.random() * .8); D.nextBlot = D.t + .9 + Math.random() * 1.6; if (Math.random() < .5) ctx.audio?.mechanicalNoise?.(.03, 1500, 5, .02, 0); }
      disc.classList.toggle('key', D.t > 11 && !D.let);
      const e = k.has('KeyE'); if (!e) D.keyAt = false; if ((e && !D.keyAt && D.t > 6) || D.t > 62) { if (!D.let) letGo(); }
      if (D.let > .8 && !D.cut) { D.cut = true; land(); }
    } });
  }
  // one flame, near: a small blue bead on the wick, and what it turns into when there is air
  function burn(C, y, t) {
    let B = S.burn; if (!B) {
      const tex = (stops, w0) => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.filter = 'blur(5px)';
        for (const [k, col] of stops) { const w = w0 * k, h = 216 * k, b = 244 - (1 - k) * 16; g.fillStyle = col; g.beginPath(); g.moveTo(64, b - h); g.bezierCurveTo(64 + w * .35, b - h * .62, 64 + w, b - h * .42, 64 + w * .72, b - h * .13); g.quadraticCurveTo(64, b + 5, 64 - w * .72, b - h * .13); g.bezierCurveTo(64 - w, b - h * .42, 64 - w * .35, b - h * .62, 64, b - h); g.fill(); }
        const q = new THREE.CanvasTexture(c); q.colorSpace = THREE.SRGBColorSpace; return q; };
      const spr = (map) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.center.set(.5, .05); s.position.set(0, .203, 0); C.root.add(s); return s; };
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(.0016, .002, .02, 5), new THREE.MeshBasicMaterial({ color: 0x080504 })); wick.position.y = .208; C.root.add(wick);
      B = S.burn = { low: spr(tex([[1, 'rgba(18,40,150,.55)'], [.7, 'rgba(50,90,235,.6)'], [.36, 'rgba(8,10,40,.9)']], 40)), high: spr(tex([[1, 'rgba(190,78,14,.7)'], [.8, 'rgba(255,160,48,.85)'], [.52, 'rgba(255,226,150,.95)'], [.2, 'rgba(70,70,150,.5)']], 34)) };
    }
    C.flame.visible = false; const w = 1 + Math.sin(t * 9.3) * .03 + Math.sin(t * 23) * .02 * y; B.low.material.opacity = 1 - y * .85; B.low.scale.set(.026, .034 * w, 1); B.high.material.opacity = y; B.high.scale.set(.03 + .024 * y, (.036 + .096 * y) * w, 1); B.high.material.rotation = Math.sin(t * 2.1) * .03 * (1 - y * .5);
    C.light.color.setRGB(.25 + .75 * y, .4 + .24 * y, 1 - .71 * y); C.base = .18 + 1.1 * y;
  }
  function letGo() { const D = S.disc; D.let = .001; disc.classList.remove('key'); ctx.clearLines(); document.getElementById('subtitle-wrap')?.classList.remove('visible'); ctx.audio?.mechanicalNoise?.(.5, 260, .6, .2, 0); }
  function land() {
    G.fade(1, 0); disc.classList.add('cut'); disc.classList.remove('on'); ctx.shake(1); ctx.audio?.mechanicalTone?.(58, 24, .5, 'sine', .5, 0); G.silence(4.2);
    ctx.after(3.4, () => {
      const P = S.props; R().pose = null; TP().shot = null; TP().snap = true; P.cord.visible = P.drop.visible = false; if (P.lampAt) { P.lamp.position.copy(P.lampAt.p); P.lamp.intensity = P.lampAt.i; }
      const root = ctx.emptying.bodyRoot?.(); if (root) { root.rotation.order = 'XYZ'; root.rotation.set(0, Math.PI, 0); }
      G.endStory(); disc.classList.remove('cut'); S.disc = null; S.phase = 'hands'; if (S.door) S.door.visible = true; ctx.anchor.position.set(7.75, 0, -4.3); G.look(-.3, .02); G.fade(0, 3); ctx.audio?.setMuffle?.(false, 3); hands();
    }, 'white');
  }

  // ------------------------------------------------------------------ on his feet, with the needle down
  function hands() {
    S.idle = 0; S.at = ctx.elapsed; const P = S.props;
    [196, 233, 220, 175].forEach((f, i) => ctx.after(2.6 + i * .7, () => ctx.audio?.mechanicalTone?.(f * .944, f * .93, .8, 'triangle', .032, 0), 'white'));
    ctx.after(6.4, () => ctx.line(bel.pick('bianco', { sceptic: 'TOBIA: Four notes. The needles have not moved. It is the fridge, upstairs, through the floor.', drawn: 'TOBIA: Four notes. The needles have not moved. I am waiting for the fifth.', taken: 'TOBIA: There. That is my voice. Not speaking. Before.' })), 'white');
    ctx.after(13, () => { ctx.line('(The door is open. The stairs are empty. You can do what you like.)'); G.objective('THE NEEDLE IS DOWN. DO WHAT YOU LIKE.'); }, 'white');
    const add = (o) => S.off.push(ctx.interactable('cellar', Object.assign({ type: 'social', radius: 2.1 }, o))); S.off = [];
    const at = (p) => { const o = new THREE.Object3D(); o.position.copy(p); Z().group.add(o); return o; };
    add({ id: 'w-shut', object: P.shut, point: V(-8.5, 1.9, 3.1), radius: 2.3, prompt: '[ E ] THE SHUTTER', run: () => shutter() });
    add({ id: 'w-chair', object: at(P.chair), point: V(P.chair.x, .8, P.chair.z), radius: 1.5, prompt: '[ E ] SIT DOWN', run: () => sit() });
    P.chairs.forEach((p, i) => { const it = { id: 'w-name-' + i, object: at(p), point: p, radius: 1.35, get prompt() { return it.done ? '' : S.said ? '[ E ] THIS ONE' : '[ E ] THE CHAIR'; }, run: () => name(i, it) }; add(it); });
    const plat = Z().interactables.find(i => i.type === 'listen'); if (plat) { S.plat = plat; S.platP = plat.prompt; plat.prompt = '[ E ] LIFT THE NEEDLE'; }
  }
  const N = { shut: 0, sit: 0, needle: 0 };
  function shutter() {
    N.shut++; const P = S.props; if (N.shut === 1) { ctx.line('(Nailed. Rags in every gap, pushed in with a knife, from this side.)'); ctx.audio?.mechanicalNoise?.(.2, 400, 1, .2, -.5); ctx.shake(.2); return; }
    if (N.shut === 2) { ctx.line('(One of the nails is new.)'); P.rags.forEach((r, i) => { r.position.y -= 1.75; r.position.x += .1 + i * .07; }); ctx.audio?.mechanicalNoise?.(.35, 300, 1.2, .3, -.5); ctx.shake(.35); return; }
    finish('air');
  }
  function sit() {
    N.sit++; if (bel.is('bianco', 'sceptic') && N.sit < 3) { ctx.line(N.sit === 1 ? 'TOBIA: It is a chair. (You sit. You get up again.) It is a chair.' : '(You sit down again. It is less uncomfortable.)'); return; }
    if (N.sit === 1 && !bel.is('bianco', 'taken')) { ctx.line('(It is the right height. You had not noticed that every other chair in this house was a little wrong. You get up. It takes a moment.)'); return; }
    finish('fill');
  }
  function name(i, it) {
    if (it.done) return; if (!ctx.collected.has('photo') && !S.said) { ctx.line('(Somebody sat here in 1977. You never found out who.)'); if (!ctx.flags.has('talked-widow')) return; }
    it.done = true; const [n, t] = NAMES[S.said++]; ctx.line(`TOBIA: ${n.charAt(0) + n.slice(1).toLowerCase()}. (${t})`); ctx.audio?.mechanicalTone?.(196 * (1 - S.said * .012), 190, 1.1, 'triangle', .02 * (1 - S.said / 15), 0); ctx.audio?.mechanicalNoise?.(.06, 700, 2, .05, 0);
    if (S.said === 1) G.objective('THEIR CHAIRS.'); if (S.said === 13) { S.phase = 'last'; ctx.after(4.2, () => finish('names'), 'white'); }
  }
  const NEEDLE = ['(You lift the needle. It goes on.)', '(You put your palm flat on the disc and stop it. Four notes. It goes on.)', '(You take the disc off and hold it. It weighs what a record weighs. There is no groove in it. It goes on.)', '(You put it back. You are careful with it.)'];
  function door() {   // the stairs
    const alive = G.house(); finish(ctx.flags.has('jacket-on') && bel.is('primo', 'taken') && alive.length >= 2 ? 'host' : alive.length <= 3 ? 'laid' : 'leave');
  }
  // every E in the cellar passes here first while he is free to choose
  function intercept(item) {
    if (S.phase === 'idle') return false; if (S.phase !== 'hands') return true;
    if (item.type === 'listen') { if (N.needle >= NEEDLE.length) { finish('listen'); return true; } ctx.line(NEEDLE[N.needle++]); if (N.needle === NEEDLE.length && S.plat) S.plat.prompt = '[ E ] PUT YOUR EAR TO IT'; return true; }
    if (item.type === 'door') { if (item.destination === 'home') { door(); return true; } ctx.line('(You have been in there.)'); return true; }
    return false;
  }

  // ------------------------------------------------------------------ the last picture, and the page
  function finish(id) {
    if (S.phase === 'end') return; S.phase = 'end'; S.end = id; (S.off || []).forEach(f => f()); S.off = []; if (S.plat) S.plat.prompt = S.platP; ctx.clearLines(); ctx.cancel('white');
    const P = S.props, T = { t: 0, i: 0 }, shot = (p, l, f) => { TP().shot = { pos: p, look: l, fov: f, hide: true }; };
    const run = (dur, lines, update) => G.story({ update: (s, dt) => { T.t += dt; while (T.i < lines.length && T.t > lines[T.i][0]) ctx.line(lines[T.i++][1]); update(T.t, dt); if (T.t > dur - 1.6 && !T.f) { T.f = true; G.fade(1, 1.5); } if (T.t > dur && !T.done) { T.done = true; TP().shot = null; G.endStory(); road(id); } } });
    if (id === 'air') { ctx.audio?.mechanicalNoise?.(.6, 240, .9, .5, -.6); ctx.shake(.6);
      run(15, [[1.6, '(The cold comes down into the cellar like water into a boat.)'], [6.6, '(The candles stand up. They had been blue.)']], (t) => { const C = S.wick; if (C) { const y = THREE.MathUtils.smoothstep(t, 6.2, 9.2); burn(C, y, t); if (t > 5.4 && t < 10.4) { C.flame.getWorldPosition(_c); shot(V(_c.x + .5, _c.y + .09, _c.z + .34 - (t - 5.4) * .008), V(_c.x, _c.y + .01, _c.z), 24); return; } } const k = THREE.MathUtils.smoothstep(t, 0, 1.1), d = THREE.MathUtils.smoothstep(t, .4, 9); P.shut.rotation.y = 1.95 * k; P.dawn.color.setRGB(.02 + .62 * d, .03 + .69 * d, .04 + .74 * d); if (Z().mist) Z().mist.visible = true;
        if (P.lamp) { P.lamp.parent.worldToLocal(_b.set(-7.6, 2.3, 3.1)); P.lamp.position.copy(_b); P.lamp.color.setHex(0xb9cbd6); P.lamp.intensity = 34 * d; } shot(V(-3.9 - t * .06, 1.05, 4.9 - t * .03), V(-8.6, 1.95, 3.0), 46 - t * .5); }); }
    else if (id === 'fill') { for (const o of Z().group.children) if (o.visible && !o.isLight && Math.hypot(o.position.x - P.chairs[7].x, o.position.z - P.chairs[7].z) < .2) o.visible = false;   // nobody sits between him and it
      run(17, [[2, '(It is the right height.)'], [8.5, '(You had been going to say something.)']], (t) => { const k = THREE.MathUtils.smoothstep(t, 0, 16); shot(V(-6.0 + .1, 1.18 - k * .06, .75), V(-2 + k * 1.2, 1.0, -.5 - k * .4), 60 - k * 26); if (P.lamp) P.lamp.intensity = P.lampAt.i * (1 - k * .9); }); }
    else if (id === 'listen') { const pl = S.plat?.point || V(0, 1.54, -2.2), C = S.wick; ctx.audio?.setMuffle?.(true, 6);
      run(25, [[1.6, '(You put your ear to it. It is a little warm.)'], [7.5, '(If you could stop breathing for a moment, you would hear it.)'], [13.5, '(The candles are blue. They have been blue for some time.)'], [19, '(At the top of the stairs somebody shuts the door, gently, so as not to let the warmth out.)']], (t) => { if (P.lamp) P.lamp.intensity = (P.lampAt ||= { p: P.lamp.position.clone(), i: P.lamp.intensity }).i * (1 - THREE.MathUtils.smoothstep(t, 3, 17) * .93); if (C && t > 12 && t < 18) { burn(C, .9 - .9 * THREE.MathUtils.smoothstep(t, 12.4, 16.5), t); C.flame.getWorldPosition(_c); shot(V(_c.x + .46, _c.y + .07, _c.z + .36 - (t - 12) * .01), V(_c.x, _c.y + .01, _c.z), 24); return; } const k = THREE.MathUtils.smoothstep(t, 0, 24); shot(V(pl.x + .95 - k * .55, pl.y + .62 - k * .42, pl.z + .9 - k * .5), V(pl.x, pl.y + .04, pl.z), 50 - k * 20); }); }
    else if (id === 'names') run(16, [[2.2, '(You did not hear it stop.)'], [8, '(Thirteen chairs. They will have to be carried up, two at a time.)']], (t) => { const a = -.5 + t * .05; shot(V(Math.cos(a) * 7.0, 1.5, Math.sin(a) * 5.4 + .4), V(0, .7, .2), 50); });
    else if (id === 'leave') { G.fade(1, 0); G.enter('road', [0, 0, -4]); ctx.after(.4, () => G.fade(0, 2.2), 'white-end'); run(15, [[1.6, '(The kitchen light is on. You go through it.)'], [7.5, '(Behind you, under the ground, it goes round.)']], (t) => shot(V(.35, 1.62, 1.5 + t * .55), V(0, 2.0, -10), 48 - t * .8)); }
    else { G.fade(1, 0); G.enter('home', [0, 0, 5]); ctx.after(.4, () => G.fade(0, 2.2), 'white-end'); const Q = ctx.seats, n = Q.north, ty = Q.topY; const who = G.house(), first = who.includes('ines') ? 'INES' : null;
      if (id === 'host') run(24, [[1.8, '(They have waited for you to begin.)'], [6.5, first ? 'INES: We didn’t like to start.' : '(The cup has been moved a little nearer to your hand.)'], [12, 'YOU: Thank you for coming.'], [17, '(The bread goes round.)']], (t, dt) => { G.facing(n, dt); shot(V(n[0], 1.2 + Math.sin(t * .8) * .004, n[1] + .12), V(Q.top[0], ty + .22, Q.top[1] + .4), 58 - Math.min(1, t / 18) * 16); });
      else run(20, [[2, who.length ? '(You lay it for all of them. You remember who had the chipped one.)' : '(Eleven bowls. You remember who had the chipped one.)'], [9, '(You sit down at your place, and wait to be asked to pass something.)'], [15, '( … )']], (t) => { if (!T.empty) { T.empty = true; G.clearTable(); } shot(V(Q.top[0] + .02, 1.24, Q.top[1] + 3.1 - t * .045), V(Q.top[0], ty + .1, Q.top[1] - 1), 48); }); }
  }
  // then the road again. Headlights. Under the porch lamp somebody is waiting for whoever is driving: it is you who are driving
  function road(id) {
    G.loop({ me: id === 'host', done: () => page(id) });
  }
  function page(id) {
    const E = ENDS[id], H = G.houseEnding(); S.phase = 'page';
    G.card({ id: 'white-' + id, title: E.title, small: E.small, copy: E.copy, voice: E.voice, after: '', ledger: H?.ledger || [] });
    ask();
  }
  // the last line is the player's: what he said. In the next night Il Primo will say it
  function ask() {
    const host = document.querySelector('.epilogue-blank') || document.getElementById('ending-ledger'); if (!host) return;
    const w = document.createElement('div'); w.className = 'he-said'; w.innerHTML = '<label for="he-said">YOU WERE THE NEAREST. WHAT DID HE SAY?</label><input id="he-said" type="text" maxlength="60" autocomplete="off" spellcheck="false"><p></p>';
    if (host.classList.contains('epilogue-blank')) host.replaceWith(w); else host.appendChild(w);
    const inp = w.querySelector('input'), p = w.querySelector('p'); inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    const keep = () => { const v = inp.value.replace(/\s+/g, ' ').trim().slice(0, 60); try { if (v) localStorage.setItem(KEY, v); } catch (e) { /* private window */ } if (v) { p.textContent = 'Yes. That was it.'; w.classList.add('done'); } }; inp.addEventListener('change', keep); inp.addEventListener('blur', keep);
  }
  return { begin, intercept, lastWhisper, get on() { return on(); }, get phase() { return S.phase; }, get free() { return S.phase === 'hands'; }, get end() { return S.end; }, S, _finish: (id) => { build(); finish(id); }, _build: build,
    tick(dt) { if (S.phase === 'hands') { S.idle += dt; if (S.idle > 135) { finish('listen'); return; } if (S.idle > 75 && !S.told) { S.told = true; ctx.line('(It goes on. There is a shutter, and there are the stairs, and a chair, with a coat on it.)'); } } } };
}
