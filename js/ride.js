// =============================================================================
// EPISTASSI — THE ROAD TO THE HOSPITAL (egt9)
// He drives. Somebody is lying on the back seat and breathing. There is a mirror. There is one belt in use in the car.
//
//   the lull    forty seconds of a provincial road in fog. The breathing gets longer; it stops. E looks into the mirror
//   the mirror  first he is lying down. Then he is sitting up. Then he is not in it
//   the hands   round the neck, from behind. The picture closes. What throws the one behind about (the brakes, the wheel) gives a
//               breath back; nothing makes him let go. There is no blow to strike and nothing in reach
//   the road    plane trees, culverts, a ditch on each side, a shrine, a trailer without a light, a lorry on the other lane. Anything
//               can be used. What happens then is worked out by js/wreck.js, for both of them, and nobody corrects it
//   the film    the same seconds again, from outside and slowly; then what is left
// =============================================================================
import * as THREE from 'three';
import { makePerson, updatePerson } from './rig.js';
import { poseHand, reachArm } from './anatomy.js';
import { ROAD, headBeams } from './drive.js';
import { simulate, verdict, travel, TOBIA } from './wreck.js';
import { bloodTexture } from './flesh.js';
import { bloodFace } from './butcher.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ss = THREE.MathUtils.smoothstep, cl = THREE.MathUtils.clamp, UP = V(0, 1, 0), Q0 = () => new THREE.Quaternion(), TURN = new THREE.Quaternion().setFromAxisAngle(UP, Math.PI);
export const SEAT = { lie: [.3, .0, 1.16], up: [-.1, .02, 1.16], on: [-.2, .05, 1.04] };
export const WHEN = { stop: 40, up: 46, gone: 51.5, hands: 54 };
export function createRide(G, E) {
  const cam = G.camera, A = () => G.audio(), X = () => G.society()?.ext, nm = (k) => X().nm(k), rng = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let mirror = null;

  // ---- what the car needs besides, made under the black before the engine starts ------------------------------------------------
  function prepare(H) {
    const c = G.car(), car = c.car, cab = c.cabin;
    // in the yard it was gathered with everything else that stands still (js/batch.js). It does not any more
    car.userData.noBatch = true; car.traverse(o => { if (o.name === 'gathered') o.visible = false; else if (o.isMesh && o.layers.mask === 32) o.layers.mask = 1; });
    for (const o of car.children) if (Math.abs(o.position.x - .43) < .02 && Math.abs(o.position.z - .42) < .02 && Math.abs(o.position.y - .96) < .02) o.visible = false;   // the thermos is not on the seat tonight
    // the back seat, which until now nobody has had to look at
    if (!car.userData.bench) { const m = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: .98 }), g = new THREE.Group(); for (const [w, h, d, y, z, rx] of [[1.34, .2, .5, .46, 1.26, 0], [1.34, .62, .14, .84, 1.58, .14]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(0, y, z); o.rotation.x = rx; g.add(o); } car.add(g); car.userData.bench = g; }
    if (!car.userData.rear) { const l = new THREE.PointLight(0xff3a20, .0, 2.0, 1.6); l.position.set(.12, 1.5, .55); car.add(l); car.userData.rear = l; const k = new THREE.PointLight(0xa9bfd6, 0, 26, 1.7); k.position.set(0, 4, 0); H.road.zone.group.add(k); car.userData.key = k; }
    // the mirror is a mirror now
    if (cab?.mirror && !mirror) { const rt = new THREE.WebGLRenderTarget(512, 168, { samples: 2 }); rt.texture.colorSpace = THREE.SRGBColorSpace; rt.texture.wrapS = THREE.RepeatWrapping; rt.texture.repeat.x = -1; rt.texture.offset.x = 1; const k = new THREE.PerspectiveCamera(21, 512 / 168, .06, 60); mirror = { rt, k, m: new THREE.MeshBasicMaterial({ map: rt.texture, fog: false, toneMapped: false }), old: cab.mirror.material, n: 0 }; }
    if (cab?.mirror) { cab.mirror.material = mirror.m; cab.mirror.scale.set(1.62, 1.95, 1); cab.mirrorBox.scale.set(1.62, 1.75, 1); }
    shell(car); H.P.root.position.set(...SEAT.lie); debris(H); splash(H); frost(H);
  }
  function glance(H, car, every) {   // what is in the mirror: the back of the car, and the road going away
    if (!mirror || !G.aside || (mirror.n++ % every)) return; const k = mirror.k; car.updateMatrixWorld(true); k.position.copy(V(-.02, 1.60, -.1).applyMatrix4(car.matrixWorld)); k.up.copy(UP).transformDirection(car.matrixWorld); k.lookAt(V(H.seat === 0 ? .02 : -.16, H.seat === 0 ? 1.1 : 1.24, 1.15).applyMatrix4(car.matrixWorld)); k.updateMatrixWorld(true); G.aside(k, mirror.rt, 'provinciale');
  }

  // ---- him ----------------------------------------------------------------------------------------------------------------------------
  // where he is (0 lying, 1 sitting up, 2 out of sight behind the seat, 3 on him)
  function other(H, dt, t) {
    const P = H.P, c = G.car().car, a = H.att; P.pose = 'sit'; updatePerson(P, dt, E.now(), cam.getWorldPosition(V())); if (H.phase !== 'drive') return;
    const to = H.seat === 0 ? SEAT.lie : H.seat === 1 ? SEAT.up : H.seat === 2 ? [-.3, -.55, 1.2] : SEAT.on, k = Math.min(1, dt * (H.seat === 1 ? .9 : 5)); P.root.position.x += (to[0] - P.root.position.x) * k; P.root.position.y += (to[1] - P.root.position.y) * k; P.root.position.z += (to[2] - P.root.position.z) * k;
    const L = H.lean = (H.lean ?? 1) + ((H.seat === 0 ? 1 : 0) - (H.lean ?? 1)) * k, b = H.dead === null ? Math.max(0, Math.sin(t * 2.3)) * .03 : 0;
    P.spine.rotation.set(.1 + b, 0, -.42 * L); P.chest.rotation.set(.05 + b, 0, -.2 * L); P.head.rotation.set(.3 * L - .04 * (1 - L), .25 * L, -.45 * L); P.eyesShut = H.seat === 0 ? 1 : 0; P.forceEmo = null;
    if (H.seat === 3 && a) {
      const q = (x, y, z) => V(x, y, z).applyMatrix4(c.matrixWorld), g = a.grip, sh = Math.sin(t * 23) * .004 * g, sway = a.sway; P.spine.rotation.set(.42, 0, sway * .5); P.chest.rotation.set(.22, 0, sway * .3); P.head.rotation.set(-.38, .1 + Math.sin(t * 1.7) * .08, .16 + sway * .5);
      for (const i of [0, 1]) { const s = P.arms[i].sh.getWorldPosition(V()).sub(c.position).dot(V(1, 0, 0).transformDirection(c.matrixWorld)) > P.root.position.x ? 1 : -1, near = q(-.4 + s * (.105 + .1 * (1 - g)) + sway * .1, 1.318 + .03 * (1 - g) + sh, .43 + .06 * (1 - g)); reachArm(P, i, near, V(s * .8, .35, .2).transformDirection(c.matrixWorld), 1); poseHand(P.arms[i].H, g > .5 ? 'grip' : 'spread', 1, dt, P.arms[i].sd); }
    }
  }

  // ---- driving --------------------------------------------------------------------------------------------------------------------------
  function tick(s, dt) {
    const H = E.H(); if (H?.skipTo) { s.t = Math.max(s.t, H.skipTo); H.skipTo = 0; } const c = G.car(), car = c.car, K = G.keys?.() || new Set(), t = s.t; if (!H || (H.phase !== 'drive' && H.phase !== 'wreck')) return; G.anchor.position.set(0, 0, 0);
    if (H.phase === 'wreck') { film(H, car, c, dt); return; }
    // v47: a car you drive. Throttle, brake and a steering wheel that turns the front wheels (a bicycle model: the yaw rate is
    // speed × tan(steer) / wheelbase), less lock at speed, weight that leans in the bends. Keyboard or a gamepad
    const pad = (navigator.getGamepads?.() || [])[0] || null, ax = (i) => pad ? (Math.abs(pad.axes[i] || 0) > .12 ? pad.axes[i] : 0) : 0, bt = (i) => pad?.buttons?.[i]?.value || 0, on = !!H.eng;
    const thr = on ? Math.max(K.has('KeyW') || K.has('ArrowUp') ? 1 : 0, bt(7), Math.max(0, -ax(1))) : 0, brk = Math.max(K.has('KeyS') || K.has('ArrowDown') ? 1 : 0, bt(6), Math.max(0, ax(1) * 1.2)), keyS = (K.has('KeyA') || K.has('ArrowLeft') ? 1 : 0) - (K.has('KeyD') || K.has('ArrowRight') ? 1 : 0), padS = -ax(0), want = padS || keyS;
    const rate = padS ? 6 : keyS ? (Math.sign(keyS) !== Math.sign(H.steer) && Math.abs(H.steer) > .05 ? 3.6 : 1.6) : 4.2; H.steer += cl(want - H.steer, -rate * dt, rate * dt); if (H.att) H.steer = cl(H.steer + H.att.tug * dt, -1, 1);
    const v = H.v, RD = H.road, edge = Math.abs(H.lat) > ROAD.half, acc = thr * 3.3 * (1 - v / 27) - brk * 8.5 - .3 - v * v * .0011 - (edge ? 2.2 + v * .15 : 0); H.v = Math.max(0, Math.min(26, v + acc * dt));
    const delta = H.steer * .45 / (1 + H.v * H.v / 45), yawRate = H.v * Math.tan(delta) / 2.6; H.h += yawRate * dt; const fw = V(Math.sin(H.h), 0, Math.cos(H.h)), rt = V(-Math.cos(H.h), 0, Math.sin(H.h));
    H.drift += ((Math.sin(t * .37) * .6 + Math.sin(t * 1.1 + 1) * .3) - H.drift) * dt * .5; H.pos.addScaledVector(fw, H.v * dt).addScaledVector(rt, H.drift * .22 * Math.min(1, H.v / 8) * dt);
    const lc = RD.locate(H.pos.x, H.pos.z, H.s); H.s = lc.s; H.lat = lc.lat; H.dist += H.v * dt;
    if (edge && H.v > 1) { H.verge -= dt; if (H.verge <= 0) { H.verge = .12; A()?.mechanicalNoise(.14, 260, .9, .07 + H.v * .006, H.lat > 0 ? .6 : -.6); G.peril?.shake?.(.05 + H.v * .004); } H.steer += (Math.random() - .5) * .25 * dt * H.v; }
    // off the gravel, or on to something: from here on it is not his to steer
    const out = Math.abs(H.lat) - (ROAD.shoulder + .12), outward = Math.abs(H.lat) > Math.abs(H.latPrev ?? H.lat) + 1e-4; H.latPrev = H.lat; const hit = RD.touching(H.pos.x, H.pos.z, H.h, H.s);
    if (hit || out > 0 && (H.v > 1.6 || H.v > .3 && outward || out > .9)) { if (hit && H.v < 1.2) { H.v = 0; H.pos.addScaledVector(fw, -.25); } else { crash(H, yawRate, delta, brk); return; } }
    const T = RD.truck; if (T.on && T.s - H.s < 75 && T.s > H.s && !T.honked && H.lat < .9) { T.honked = true; A()?.mechanicalTone?.(330, 311, 1.6, 'sawtooth', .07, -.3); A()?.mechanicalTone?.(415, 392, 1.6, 'sawtooth', .05, -.3); }
    if (H.s > RD.L - 46) { const o = RD.world(40, H.lat); H.pos.set(o.x, 0, o.z); H.h = RD.at(40).h + (H.h - lc.h); H.s = 40; H.wraps++; RD.cart.on = false; RD.cart.g.visible = false; if (H.att) H.att.cartAt = 0; E.dropOut(.7); }   // past the end of it is the start of it again
    car.position.set(H.pos.x, 0, H.pos.z); H.pitch += ((-acc * .006) - H.pitch) * Math.min(1, dt * 3); H.roll += ((-yawRate * H.v * .004) - H.roll) * Math.min(1, dt * 3);
    car.rotation.set(H.pitch, H.h + Math.PI, H.roll + Math.sin(t * 13) * .002 * (on ? 1 : 0) + (edge ? Math.sin(t * 31) * .012 : 0)); car.userData.wheels?.forEach(w => { w.rotation.x -= H.v * dt * 3; }); H.wheel = delta * 9;
    if (G.scene.fog) G.scene.fog.density += (RD.fogAt(H.s) * (1 + Math.max(0, t - 30) / 200) * (H.att ? .78 : 1) - G.scene.fog.density) * Math.min(1, dt * .8);
    RD.update(dt, t, { s: H.s }); const rpm = 800 + (H.v % 7.5) / 7.5 * 2600 * Math.min(1, H.v / 2) + thr * 300; H.eng?.setRpm?.(rpm);
    c.cabin?.update(dt, { on, v: H.v, rpm, lean: yawRate * H.v * .06, acc, belt: !!H.att && t % .9 < .55, radio: t > 26 && t < WHEN.stop ? 'RDS  PTY' : H.att ? '- - - -' : 'FM 98.5', clock: '3:17' }); G.carEntry?.();
    { const q = H.past ||= []; q.push([t, H.pos.x, H.pos.z, H.h, H.v]); while (q.length > 2 && t - q[1][0] > 1.1) q.shift(); }   // the last second of it, for the film
    car.updateMatrixWorld(true); H.acc = acc; H.yr = yawRate; story(H, t, dt, brk, c); if (H.phase !== 'drive') return; other(H, dt, t);
    const R = car.userData.rear; if (R) { const base = H.seat === 0 ? .9 : H.att ? 2.6 : 2.0; R.intensity += (base + brk * 2.2 - R.intensity) * Math.min(1, dt * 7); R.color.setHex(brk > .2 ? 0xff2a14 : 0xbfae98); }
    eyes(H, car, t, dt, K, on); glance(H, car, H.look > .15 || H.seat > 0 ? 2 : 4);
  }

  // ---- what happens in the car, by the clock ---------------------------------------------------------------------------------------------------
  function story(H, t, dt, brk, c) {
    const p = E.pr(H.k), N = nm(H.k), say = (id, x) => { if (!H.told.has(id)) { H.told.add(id); G.line(x); } };
    if (H.dead === null) {
      H.nextBreath -= dt; if (H.nextBreath <= 0) { const u = Math.min(1, t / WHEN.stop); H.nextBreath = 2.4 + u * 4.2; const v = .05 + u * .025; A()?.mechanicalNoise(.75, 900, .9, v, .2); E.later(.9, () => A()?.mechanicalNoise(1.1, 420, .7, v * 1.2, .2)); if (t > 24) E.later(1.4, () => A()?.mechanicalTone(92, 70, .5, 'sawtooth', .012, .2)); }
      if (t > 15) say('belt', `(${N} is lying along the back seat. You did not think of the belt. There is only one in use.)`); if (t > 27) say('word', `(${p.He} says something. It is not a word.)`);
      if (t >= WHEN.stop) { H.dead = t; E.dropOut(2.2); E.raise(.12); say('stop', '(The breathing behind you has stopped.)'); }
      return;
    }
    // he sits up when nobody is looking, or after a while whether anybody is or not
    if (H.seat === 0 && t > WHEN.up && (H.look < .3 || t > WHEN.up + 3)) { H.seat = 1; A()?.mechanicalNoise(.5, 300, 1, .035, 0); }
    if (H.seat === 1 && t > WHEN.gone && H.look < .2 || H.seat === 1 && t > WHEN.gone + 5) { H.seat = 2; H.goneAt = t; H.P.root.position.set(-.3, -.5, 1.2); A()?.setMuffle?.(true, .6); }
    if (!H.att) { if (H.seat === 2 && t > H.goneAt + 2.3 && t > WHEN.hands) attack(H, t); return; }
    const a = H.att, lateral = Math.abs(H.yr * H.v), slam = H.acc < -6 && H.v > 3 ? 1 : 0, jolt = slam || lateral > 4.2; a.t += dt;
    // a breath: when he is thrown against the seat, or the door
    a.loose = Math.max(0, a.loose - dt); if (jolt && (a.jolt = (a.jolt || 0) + dt) > .35 && !a.loose && t > (a.next || 0)) { a.loose = 1.5; a.next = t + 3.4; a.n = (a.n || 0) + 1; A()?.mechanicalNoise(.3, 180, 1.2, .25, 0); A()?.mechanicalNoise(1.1, 1300, .8, .16, 0); G.peril?.shake?.(.5); } if (!jolt) a.jolt = 0;
    a.grip += ((a.loose > 0 ? .15 : 1) - a.grip) * Math.min(1, dt * (a.loose > 0 ? 9 : 2.6)); a.air = cl(a.air - dt / a.last * (.35 + .65 * a.grip) + (a.loose > 0 ? dt * .11 : 0), 0, 1); a.sway += ((cl(H.yr * H.v * -.09, -.5, .5)) - a.sway) * Math.min(1, dt * 5);
    if (t > a.tugAt) { a.tugAt = t + 2.6 + Math.random() * 2.4; a.tug = (Math.random() < .5 ? -1 : 1) * (.6 + Math.random() * .6) * (.5 + .5 * a.grip); a.tugT = .45; G.peril?.shake?.(.22); } if ((a.tugT -= dt) < 0) a.tug = 0;
    E.veil('#120000', .0 + (1 - a.air) * .55); H.tunnel = 1 - a.air; if ((a.beat -= dt) < 0) { a.beat = .9 - .45 * (1 - a.air); A()?.mechanicalTone(54, 38, .16, 'sine', .16 + .12 * (1 - a.air), 0); if (a.grip > .6) A()?.mechanicalNoise(.3, 1500, 3, .03, 0); }
    if (a.t > 5) say('nobelt', `(You are wearing a belt. ${p.He} is not. If the car stopped dead, only one of you would stop with it.)`); if (a.t > 9 && !H.told.has('how')) { H.told.add('how'); G.toast?.(H.again ? 'DRIVE INTO A TREE, BONNET FIRST, AT 30 TO 50 KM/H' : 'DRIVE INTO SOMETHING. NOT TOO FAST.'); } if (a.t > 17) say('trees', '(They paint a white band round the trees, so that you will miss them.)'); if (a.air < .35) say('last', '(The road has gone very narrow. You can hear the sea.)');
    // the other things that can be met: a trailer, and somebody coming
    const RD = H.road, T = RD.truck; if (!a.cartAt && a.t > 4) { a.cartAt = 1; RD.leaveCart(Math.round(H.s + 130)); } if (!T.on && a.t > a.lorryAt) { a.lorryAt = a.t + 19; T.next.push(H.s + 168); T.honked = false; }
    if (a.air <= 0) { strangled(H); }
  }
  function attack(H, t) {
    H.seat = 3; H.P.root.position.set(-.2, -.2, 1.1); H.att = { t: 0, air: 1, grip: 1, loose: 0, sway: 0, tug: 0, tugT: 0, tugAt: t + 1.8, beat: 0, last: [78, 58, 46, 38][Math.min(3, G.difficulty())] * (1 + .3 * Math.min(3, H.again || 0)), lorryAt: 9 }; A()?.setMuffle?.(false, .02); A()?.killSting?.(); A()?.mechanicalNoise(.5, 700, .7, .6, 0); A()?.mechanicalTone(540, 120, .7, 'sawtooth', .14, 0); G.peril?.shake?.(1); G.peril?.shock?.(.8); H.steer += .35 * (Math.random() < .5 ? -1 : 1);
    G.toast?.(`${E.pr(H.k).he === 'she' ? 'SHE' : 'HE'} IS NOT WEARING A BELT`); E.raise(.25);
  }
  function eyes(H, car, t, dt, K, on) {
    const a = H.att, sh = (on ? .002 + H.v * .0003 : 0) + (a ? .004 * a.grip : 0), pull = a ? .07 * a.grip : 0, seat = V(-.4, 1.42 + pull * .25, .66 + pull).applyMatrix4(car.matrixWorld); cam.position.copy(seat); cam.position.x += (Math.random() - .5) * sh; cam.position.y += (Math.random() - .5) * sh * 1.4;
    H.look = (H.look || 0) + ((K.has('KeyE') ? 1 : 0) - (H.look || 0)) * Math.min(1, dt * 5); const u = H.look; cam.rotation.order = 'YXZ'; cam.rotation.set(-.035 + .245 * u + (a ? .05 * a.grip + Math.sin(t * 3.3) * .012 : 0), car.rotation.y - .44 * u + (a ? a.sway * .2 : 0), car.rotation.z * 2 + (a ? Math.sin(t * 2.1) * .03 + a.tug * .05 : 0));
    const fov = 68 - 42 * u - (a ? (1 - a.air) * 12 : 0); if (Math.abs(cam.fov - fov) > .1) { cam.fov = fov; cam.updateProjectionMatrix(); } E.mist(u > .5 ? .02 : Math.min(.26, .08 + t * .004)); tunnel(a ? 1 - a.air : 0);
  }
  function tunnel(k) { let el = document.getElementById('ride-tunnel'); if (!el) { if (k <= 0) return; el = document.createElement('div'); el.id = 'ride-tunnel'; el.style.cssText = 'position:fixed;inset:0;z-index:41;pointer-events:none'; document.body.appendChild(el); } el.style.background = k <= 0 ? 'none' : `radial-gradient(ellipse at 50% 46%, rgba(8,0,0,0) ${(62 - k * 50).toFixed(1)}%, rgba(8,0,0,${(.35 + k * .63).toFixed(2)}) ${(112 - k * 62).toFixed(1)}%)`; }
  function strangled(H) {
    H.phase = 'dead'; E.raise(.3); A()?.setMuffle?.(true, 1.2); A()?.mechanicalNoise(1.4, 200, .6, .2, 0); H.eng?.stop?.(); H.eng = null; E.veil('#000', 1, 2.2); const N = nm(H.k), p = E.pr(H.k);
    E.wall(2.6, () => { clear(); over(H, 'backseat', 'The Back Seat', `The car rolled for a while with nobody asking it to, and came to rest with two wheels in the gravel and the lights on. ${N} let go when it stopped. ${p.He} sat with ${p.his} hands in ${p.his} lap. You had brought ${p.him} all that way with your eyes on the road.`, ['The belt was round one of you.', 'Everything that could have been driven into was driven past.']); });
  }

  // ---- the wreck --------------------------------------------------------------------------------------------------------------------------------
  function crash(H, yawRate, delta, brk) {
    const W = H.road.wreckWorld(H.s), R = simulate({ x: H.pos.x, z: H.pos.z, h: H.h, v: Math.max(H.v, 1.8), yawRate }, W, { steer: -delta, brake: .2 + .8 * brk }), D = verdict(R), had = !!H.att, T0 = before(H, R); H.sim = R; H.ver = D;
    // the moment of it: what was hit, or the hardest the car was ever stopped
    let ti = R.first?.t ?? 0; if (!R.first) { let m = 0; for (let i = 5; i < R.path.length; i++) { const d = R.path[i - 5].v - R.path[i].v; if (d > m) { m = d; ti = R.path[i - 3].t; } } ti = Math.max(ti, T0); } if (!had && !D.tobia.dead && D.other.dead) D.kind = 'other';
    const C = H.crash = { R, D, W, ti, T0, t: 0, sim: 0, shot: 0, kt: 0, seen: new Set(), brk, what: R.first?.what || (R.wet || R.under[0] + R.under[1] > 0 ? 'ditch' : 'field'), side: Math.sign(H.lat) || 1, rnd: rng(H.dist * 100 | 0), v0: H.v };
    H.phase = 'wreck'; H.look = 0; tunnel(0); E.veil('#000', 0, .1); E.mist(0); G.clearLines(); G.el('subtitle-wrap')?.classList.remove('visible'); G.block('crash', true); H.eng?.setRpm?.(4600); A()?.mechanicalNoise(.9, 2400, 1.6, .2, C.side * .5); A()?.mechanicalNoise(.6, 3600, 3, .08, 0);
    // too little to change anything: a bang, and they are both still there
    C.small = D.kind === 'nobody'; if (C.small) C.sim = T0; C.lorry = W.lorry; C.cuts = C.small ? [] : cuts(C, H); C.pose = RITEpose(H); E.RITE.pose = C.pose; deformTargets(H);
  }
  // the second before it is put in front of what was worked out, so that it can be seen coming. Everything is told from there
  function before(H, R) {
    const Q = H.past || [], st = R.path[1].t - R.path[0].t; if (Q.length < 3) return 0; const end = Q[Q.length - 1][0], n = Math.floor(Math.min(1, end - Q[0][0]) / st), T0 = n * st, pre = [], a0 = R.path[0]; H.past = [];
    for (let i = 0; i < n; i++) { const t = end - T0 + i * st; let k = 0; while (k < Q.length - 2 && Q[k + 1][0] < t) k++; const a = Q[k], b = Q[k + 1], u = cl((t - a[0]) / Math.max(1e-4, b[0] - a[0]), 0, 1), m = (j) => a[j] + (b[j] - a[j]) * u, h = (m(3) + Math.PI) / 2; pre.push({ t: i * st, p: [m(1), a0.p[1], m(2)], q: [0, Math.sin(h), 0, Math.cos(h)], v: m(4), o: null, l: [...a0.l], wet: 0 }); }
    for (const p of R.path) p.t += T0; for (const h of R.hits) h.t += T0; for (const d of R.dents) { d.t += T0; d.t1 += T0; } for (const q of R.rodIn) q.t += T0; for (const k of ['t', 'land', 'at']) if (R.loose[k] != null) R.loose[k] += T0; if (R.end) R.end.t += T0; R.path.unshift(...pre); const a = R.path[n - 1]?.q, b = R.path[n].q; if (a && a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0) for (let i = 0; i < n; i++) R.path[i].q = R.path[i].q.map(v => -v); return T0;
  }
  // one person in the air: where he was sitting, then where wreck.js says, turning over as he goes
  function flying(C, H, t, dt) {
    const P = H.P, car = G.car().car, R = C.R, f = at(R, t); P.pose = 'sit';
    if (!f.o) { if (P.root.parent !== car) { car.add(P.root); } const l = f.l || [0, .5, 1.3], drop = f.l ? 0 : 0; P.root.scale.setScalar(.96); P.root.quaternion.copy(TURN); P.root.position.set(l[0], l[1] + .52 - 1.07 - drop, l[2] + .12); updatePerson(P, dt, E.now(), cam.getWorldPosition(V())); const go = cl((.95 - l[2]) / 1.3, 0, 1); P.root.rotateX(go * .75); P.spine.rotation.set(.3 + go * .4, 0, 0); P.head.rotation.set(-.3 - go * .3, 0, 0); P.eyesShut = 0; for (const i of [0, 1]) { const A1 = P.arms[i]; A1.sh.rotation.set(-1.5 - go * .9, 0, (i ? 1 : -1) * A1.sd * -.25); A1.el.rotation.x = -.5 + go * .3; poseHand(A1.H, 'spread', 1, dt, A1.sd); } P.root.updateWorldMatrix(true, false); C.was = { t, p: P.chest.getWorldPosition(V()), q: P.root.getWorldQuaternion(Q0()) }; return; }
    const z = H.road.zone.group; if (P.root.parent !== z) { z.add(P.root); if (!P.cut) { P.cut = true; if (P.headMat?.map) bloodFace(P.headMat); } } const q = t - R.loose.t, land = R.loose.land ? Math.max(0, t - R.loose.land) : 0, dir = C.dir ||= (() => { const v = R.path.find(p => p.o && p.t > R.loose.t + .1)?.o || f.o, a = R.path.find(p => p.o).o; return Math.atan2(v[0] - a[0], v[2] - a[2]); })();
    // a body has weight: it goes head first the way the car was going, turns over slowly, and everything that hangs from it comes after it.
    // On the ground it slides on its front, and the arms and legs stop last
    P.pose = 'stand'; updatePerson(P, dt, E.now(), cam.getWorldPosition(V())); const lay = R.loose.afloat ? ss(land, 0, .8) : ss(land, 0, .3), fall = Math.min(q, 1.1), ang = 1.38 + fall * .42, roll = C.rollTo ??= (C.rnd() - .5) * .9, turn = roll * ss(fall, 0, .8) * (1 - ss(land, 0, .55)); P.root.quaternion.setFromEuler(new THREE.Euler(ang + (Math.PI / 2 - ang) * lay, dir, 0, 'YXZ')).multiply(_q2.setFromAxisAngle(UP, turn)); if (lay > 0 && !R.loose.afloat) { const G0 = C.W.ground, x = f.o[0], z = f.o[2], n = V(-(G0(x + .5, z) - G0(x - .5, z)), 1, -(G0(x, z + .5) - G0(x, z - .5))).normalize(); P.root.quaternion.premultiply(_q1.setFromUnitVectors(UP, n.lerp(UP, 1 - lay).normalize())); }   // along the bank, if that is where he is
    const mid = V(0, .95, 0).applyQuaternion(P.root.quaternion); P.root.position.set(f.o[0], f.o[1] + .015 * lay, f.o[2]).sub(mid);
    // from the seat into the air without a seam
    const W0 = C.was; if (W0 && t - W0.t < .3 && t >= W0.t && q < .2) { const k = ss(q, 0, .2); P.root.quaternion.copy(W0.q.clone().slerp(P.root.quaternion, k)); P.root.position.set(0, 0, 0); P.root.updateWorldMatrix(true, true); const c0 = P.chest.getWorldPosition(V()); C.off ||= W0.p.clone().sub(V(...f.o)); P.root.position.copy(V(...f.o).addScaledVector(C.off, 1 - k).sub(c0)); } else if (q >= .2) C.was = null;
    // which way the face is left lying: toward whoever is looking
    const up = C.armUp ??= C.rnd() < .5 ? 0 : 1, face = C.face ??= (() => { const S = C.cuts.find(s => s.id === 'him'), rt = V(1, 0, 0).applyAxisAngle(UP, dir), to = S?.p ? S.p.clone().sub(V(...R.path[R.path.length - 1].o)) : rt; return Math.sign(rt.dot(to)) || 1; })();
    const air = ss(fall, 0, .55), slack = Math.sin(q * 5.2) * .07 * (1 - lay), late = ss(land, .05, .75);   // the limbs come to rest after the trunk has
    P.spine.rotation.set(.1 - .16 * air + .04 * lay, 0, .05 * roll); P.chest.rotation.set(.04, 0, .06 * roll * lay); P.head.rotation.set(-.12 + .3 * air * (1 - lay) - .05 * lay, face * 1.25 * late, face * .12 * late);
    for (const i of [0, 1]) { const a = P.arms[i], out = i ? 1 : -1, high = i === up;
      // in the air they trail back along him from where they were held out; on the ground they lie in the plane of it, one up beside the head
      const fx = -2.35 + (1.75 + .25 * (i === up ? 0 : 1)) * air + slack * (i ? 1 : -1), fq = _a1.setFromEuler(_e1.set(fx, 0, out * (.16 + .2 * air))), ab = high ? 2.25 : .42, lq = _a2.setFromAxisAngle(FWD, out * ab).multiply(_a3.setFromAxisAngle(UP, out * (high ? 1.45 : -1.2)));
      a.sh.quaternion.copy(fq.slerp(lq, late)); a.el.rotation.x = -(.28 + .3 * air) * (1 - late) - (high ? 1.15 : .35) * late; a.wr.rotation.x = .15; poseHand(a.H, 'relaxed', 1, .05, a.sd); }
    for (const i of [0, 1]) { const l = P.legs[i], out = i ? 1 : -1, bent = i !== up; const fq = _a1.setFromEuler(_e1.set(-.75 + .95 * air + slack * out * .8, 0, out * .07)), lq = _a2.setFromAxisAngle(FWD, out * (bent ? .42 : .1)).multiply(_a3.setFromAxisAngle(UP, out * (bent ? 1.15 : .2))); l.th.quaternion.copy(fq.slerp(lq, late)); l.kn.rotation.x = (.95 - .6 * air + .12 * (1 + out * .5)) * (1 - late) + (bent ? .8 : .06) * late; if (l.an) l.an.rotation.x = .5 * late + .3 * (1 - late); }
  }
  // he stays where the belt keeps him
  function RITEpose(H) {
    return (P, dt) => { const car = G.car().car, C = H.crash; if (!C) return; car.updateMatrixWorld(true); P.pose = 'sit'; P.root.quaternion.copy(car.quaternion).multiply(TURN); P.root.position.copy(V(-.42, .02, .62).applyMatrix4(car.matrixWorld)); const q = C.sim - C.ti, j = q < 0 ? 0 : Math.exp(-q * 2.6) * Math.min(1, q / .05), d = C.D.tobia.dead && q > .3 ? ss(q, .3, 1.4) : 0;
      P.spine.rotation.set(.06 + j * .24 + d * .24, .1 * j, d * .06); P.chest.rotation.set(.04 + j * .2 + d * .14, .12 * j, d * .08); P.head.rotation.set(j * .62 - Math.max(0, Math.sin(Math.max(0, q - .14) * 9)) * Math.exp(-Math.max(0, q) * 5) * .5 + d * .34 - (q < 0 ? .1 : 0), .12 * j + d * .55, d * .34); P.eyesShut = d; const w = E.wheelOf(car); if (!w) return; for (const i of [0, 1]) { const arm = P.arms[i], tgt = V(Math.cos(i ? 2.9 : .24) * .2, Math.sin(i ? 2.9 : .24) * .2, .012).applyMatrix4(w.matrixWorld); if (d > .5) tgt.add(V(0, -.35 * d, 0)); reachArm(P, i, tgt, V((i ? -1 : 1) * .6, -.7, .2).transformDirection(car.matrixWorld), 1); poseHand(arm.H, d > .5 ? 'relaxed' : 'grip', 1, dt, arm.sd); } };
  }
  const _q1 = Q0(), _q2 = Q0(), _a1 = Q0(), _a2 = Q0(), _a3 = Q0(), _e1 = new THREE.Euler(), FWD = V(0, 0, 1);
  function at(R, t) {   // the path is kept fifty times a second; between two of them, half way
    const P = R.path, i = Math.min(P.length - 2, Math.max(0, Math.floor(t / (P[1].t - P[0].t)))), a = P[i], b = P[i + 1], u = cl((t - a.t) / (b.t - a.t), 0, 1), m = (x, y) => x && y ? x.map((v, k) => v + (y[k] - v) * u) : (u < .5 ? x : y) || x || y; _q1.set(...a.q); _q2.set(...b.q); const fly = b.o && !a.o ? u > .5 : !!a.o; return { p: m(a.p, b.p), q: _q1.slerp(_q2, u), v: a.v + (b.v - a.v) * u, o: fly ? m(a.o || b.o, b.o) : null, l: fly ? null : m(a.l, b.l || a.l), wet: a.wet };
  }
  function place(C, car, t) { const f = at(C.R, t), o = V(0, .52, 0).applyQuaternion(f.q); car.quaternion.copy(f.q); car.position.set(f.p[0], f.p[1], f.p[2]).sub(o); car.updateMatrixWorld(true); return f; }

  // ---- where it is seen from ---------------------------------------------------------------------------------------------------------------------------
  // a shot: which seconds of it, how slowly, how long it is held after, and a camera that knows the time
  function cuts(C, H) {
    const R = C.R, ti = C.ti, end = R.end.t, hit = at(R, ti), P = V(...hit.p), q = hit.q.clone(), fw = V(0, 0, -1).applyQuaternion(q).setY(0).normalize(), rt = V(1, 0, 0).applyQuaternion(q).setY(0).normalize(), g = (x, z) => C.W.ground(x, z), last = R.path[R.path.length - 1], E0 = V(...last.p), O = last.o ? V(...last.o) : null, out = !!R.loose.out, tl = R.loose.t ?? ti, dead = C.D.tobia.dead;
    const free = (p, a) => C.W.posts.every(o => { const dx = a.x - p.x, dz = a.z - p.z, L = dx * dx + dz * dz || 1, u = cl(((o.x - p.x) * dx + (o.z - p.z) * dz) / L, 0, .9); return Math.hypot(p.x + dx * u - o.x, p.z + dz * u - o.z) > o.r + .28; });
    const clear = (p, a) => { for (const u of [.15, .3, .45, .6, .75, .9]) { const x = p.x + (a.x - p.x) * u, z = p.z + (a.z - p.z) * u; if (g(x, z) > p.y + (a.y - p.y) * u - .06) return false; } return true; };   // no bank of earth between
    const spot = (c, a0, r, y, aim = c) => { for (const up of [0, .5]) for (const k of [0, .35, -.35, .7, -.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2]) { const a = a0 + k, p = V(c.x + Math.sin(a) * r, 0, c.z + Math.cos(a) * r); p.y = Math.max(g(p.x, p.z) + .28, C.W.water(p.x, p.z) ?? -9, 0 - 9) + y + up; if (p.y < g(c.x, c.z) + .1) p.y = g(c.x, c.z) + y; if (free(p, aim) && clear(p, aim)) return p; } const p = V(c.x + Math.sin(a0) * r, 0, c.z + Math.cos(a0) * r); p.y = g(p.x, p.z) + y + .6; return p; };
    const yaw = Math.atan2(fw.x, fw.z), sd = C.side, L = [], body = (t) => { const f = at(R, t); return f.o ? V(...f.o) : V(...f.l || [0, .5, 1]).applyQuaternion(f.q).add(V(...f.p)); };
    L.push({ id: 'eyes', a: C.T0, b: Math.max(C.T0, ti) + .07, rate: 1 });
    { const p = spot(P, yaw - sd * 1.9, 5.4, .55); L.push({ id: 'coming', a: Math.max(0, ti - .95), b: ti + .06, rate: .62, cam: (t) => { const f = at(R, t); return { pos: p, look: V(...f.p).lerp(P, .6), fov: 34 }; } }); }
    L.push({ id: 'inside', a: Math.max(0, ti - .01), b: ti + Math.max(.16, Math.min(.34, tl - ti + .03)), rate: .12, car: true, cam: (t, u) => ({ pos: V(.6 - u * .05, 1.5, -.62), look: V(-.2, 1.2, .8 - u * .6), fov: 60 }) });
    if (out) { const b0 = body(tl + .02), p = spot(b0, yaw - sd * .95, 3.1, 1.0, b0); L.push({ id: 'through', a: Math.max(0, tl - .05), b: Math.min(end, tl + .5), rate: .3, cam: (t) => ({ pos: p, look: body(t).lerp(V(...at(R, t).p).add(V(0, .3, 0)), .35), fov: 46 }) }); }
    { const mid = O ? E0.clone().lerp(O, .45) : E0, away = O ? Math.atan2(O.x - E0.x, O.z - E0.z) : 0, near = O && E0.distanceTo(O) > 2.2, p = near ? spot(O, away + .5, 3.6, 1.25, O) : spot(mid, yaw + Math.PI - sd * .8, 7.4 + (O ? E0.distanceTo(O) * .45 : 0), 2.1), t0 = Math.min(end - .1, out ? tl + .3 : ti + .15); L.push({ id: 'far', a: t0, b: end, rate: 1, hold: 3.0, cam: (t, u, h) => ({ pos: p.clone().lerp(mid, .05 * u + .04 * h / 3.4), look: near ? V(...at(R, t).p).lerp(O, .8).add(V(0, .1, 0)) : V(...at(R, t).p).lerp(mid, .5 + .5 * u).add(V(0, .35, 0)), fov: near ? 46 : 33 }) }); }
    if (O && !dead) { const p = spot(O, yaw + sd * 1.5, 1.75, .16), he = V(0, 0, 0); L.push({ id: 'him', p, a: end, b: end, rate: 1, hold: 4.2, cam: (t, u, h) => { H.P.head.getWorldPosition(he); return { pos: p.clone().lerp(he, h * .03), look: he.clone().add(V(0, .03, 0)), fov: 30 }; } }); }
    if (!dead) L.push({ id: 'after', a: end, b: end, rate: 1, hold: 6.2 }); else { const face = V(-.4, 1.16, .5), low = C.D.tobia.of === 'water'; L.push({ id: 'window', a: end, b: end, rate: 1, hold: 5, cam: (t, u, h) => { const car = G.car().car, f = face.clone().applyMatrix4(car.matrixWorld);
      // the one of his windows that is not against the ground, and that somebody could stand at
      C.win ||= [V(-1.5, 1.3, -.75), V(-1.7, 1.25, .5), V(.5, 1.5, -1.9), V(1.75, 1.4, -.3), V(-.2, 1.35, -2.3)].find(n => { const p = n.clone().applyMatrix4(car.matrixWorld); return p.y > Math.max(g(p.x, p.z) + .25, (C.W.water(p.x, p.z) ?? -9) + .12) && free(p, f) && p.y < f.y + 1.1; }) || V(-1.5, 1.3, -.75);
      const p = C.win.clone().lerp(face, h * .03).applyMatrix4(car.matrixWorld); p.y = Math.max(p.y, g(p.x, p.z) + .3, (C.W.water(p.x, p.z) ?? -9) + .16); return { pos: p, look: V(-.4, low ? 1.1 : 1.16, .5).applyMatrix4(car.matrixWorld), fov: 40 }; } }); }
    return L;
  }
  // the lorry does in the film what it did in the sum
  function other3(C, t) { const L = C.lorry, tr = E.H().road.truck; if (!L) return; const q = t - C.T0; E.H().road.lorryTo(L.s - L.v * (q < 0 ? q : travel(q, C.R.tb))); void tr; }
  const ONCE = (C, id) => !C.seen.has(id) && !!C.seen.add(id);
  function film(H, car, c, dt) {
    const C = H.crash, TP = E.TP, R = C.R; C.t += dt; if (C.small) { bump(H, car, c, dt); return; }
    const S = C.cuts[C.shot]; if (!S) return; if (!S.on) { S.on = true; S.t = 0; C.sim = S.a; S.h = 0; TP.snap = true; begin(H, S, car, c); }
    const run = S.b > S.a && C.sim < S.b, sdt = run ? Math.min(dt * S.rate, S.b - C.sim) : 0; if (run) C.sim += sdt; else S.h += dt; const u = S.b > S.a ? (C.sim - S.a) / (S.b - S.a) : 1; place(C, car, C.sim); other3(C, C.sim); flying(C, H, C.sim, Math.max(sdt, run ? 0 : dt * .0001)); car.userData.wheels?.forEach(w => { w.rotation.x -= R.path[0].v * sdt * 2 * Math.exp(-Math.max(0, C.sim - C.ti) * 2); });
    dent(car, C.sim); loose(C, C.sim, car); events(H, C, c, S);
    if (S.id === 'eyes' || S.id === 'after') own(H, C, S, car, dt); else { const q = S.cam(C.sim, u, S.h), pos = S.car ? q.pos.applyMatrix4(car.matrixWorld) : q.pos, look = S.car ? q.look.applyMatrix4(car.matrixWorld) : q.look; TP.shot = { pos, look, fov: q.fov, hide: false, roll: 0 }; const K = car.userData.key; if (K) { K.position.copy(pos).lerp(look, S.id === 'him' ? .2 : .35).add(V(0, S.id === 'far' ? 3.2 : 1.5, 0)).addScaledVector(V(0, 1, 0).cross(look.clone().sub(pos)).normalize(), S.id === 'far' ? 3 : 1.1); K.intensity = { coming: 40, inside: 0, through: 75, far: 210, him: 20, window: 26 }[S.id] || 0; } }
    if (!run && S.h >= (S.hold || 0)) { C.shot++; if (!C.cuts[C.shot]) finish(H); else if (C.cuts[C.shot].id === 'after' || C.cuts[C.shot].id === 'window') { E.veil('#000', 1, .01); E.veil('#000', 0, 1.6); } }
  }
  function begin(H, S, car, c) {
    const C = H.crash, inside = S.id === 'eyes' || S.id === 'after' || S.id === 'inside'; c.cabin?.show(inside); G.el('hud')?.classList.add('pic'); headBeams(car).forEach(b => b.visible = S.id === 'coming'); for (const o of car.userData.shell || []) if (o.m.userData.oldDash && S.id === 'inside') o.m.visible = o.m === car.userData.roofM;
    if (S.id === 'coming') { A()?.setMuffle?.(true, .05); A()?.mechanicalTone(41, 30, 2.4, 'sine', .2, 0); } if (S.id === 'inside') { A()?.mechanicalTone(33, 24, 4, 'sine', .28, 0); } if (S.id === 'far') A()?.setMuffle?.(false, .8); if (S.id === 'eyes') E.TP.shot = null;
    if (G.scene.fog) { C.fog ??= G.scene.fog.density; G.scene.fog.density = Math.min(C.fog, S.id === 'far' ? .02 : .03); } const r = car.userData.rear; if (r) { r.color.setHex(0xd8c8a8); r.intensity = S.id === 'inside' ? 5 : .9; }
  }
  // what is heard, once each, when the picture gets there; and the big one again, from outside
  function events(H, C, c, S) {
    const t = C.sim, near = S.rate > .5 ? 1 : .7; if (t >= C.ti && ONCE(C, 'hit-' + S.id) && ['eyes', 'inside', 'coming'].includes(S.id)) { A()?.mechanicalNoise(.5, 130, 1.8, .6 * near, 0); A()?.mechanicalNoise(.3, 2600, 1.1, .35 * near, 0); A()?.mechanicalTone(72, 26, .9, 'sine', .4 * near, 0); G.peril?.shake?.(S.id === 'inside' ? .25 : .9); }
    if (t >= C.ti && ONCE(C, 'dead')) { H.eng?.stop?.(); H.eng = null; c.heads.forEach((h, i) => { h.intensity = i ? 130 : 0; }); c.dashGlow.material.color.set(0x3a1408); } if (c.heads[1]) c.heads[1].intensity = t < C.ti ? 1000 : 260 * (Math.sin(C.t * 31) > -.7 ? 1 : .3) * Math.exp(-Math.max(0, C.t - 6) * .05);
    const L = C.R.loose; if (L.out && t >= L.t && ONCE(C, 'glass-' + S.id) && S.id !== 'far') { A()?.mechanicalNoise(.7, 5200, 1.4, .28, 0); A()?.mechanicalNoise(.2, 340, 1, .3, 0); } if (L.land && t >= L.land && ONCE(C, 'land')) { A()?.mechanicalNoise(.18, 150, 1.2, .5, 0); A()?.mechanicalNoise(.4, 700, .8, .12, 0); }
    if (at(C.R, t).wet > 2 && ONCE(C, 'water')) { A()?.mechanicalNoise(1.6, 420, .5, .4, 0); A()?.mechanicalNoise(2.6, 1400, .5, .14, 0); } if (S.id === 'far' && S.h > .6 && ONCE(C, 'tick')) { for (let i = 0; i < 9; i++) E.later(i * .62, () => A()?.mechanicalNoise(.02, 2100, 9, .06, .2)); A()?.mechanicalNoise(6, 2600, .6, .035, 0); }
  }
  // through his own eyes: up to it, and afterwards
  function own(H, C, S, car, dt) {
    const TP = E.TP; TP.shot = null; const a = S.id === 'after', h = S.h; cam.rotation.order = 'YXZ'; const e = new THREE.Euler().setFromQuaternion(car.quaternion, 'YXZ'); if (!a) { const sh = (.01 + C.t * .02); cam.position.copy(V(-.4, 1.42, .66).applyMatrix4(car.matrixWorld)).add(V((Math.random() - .5) * sh, (Math.random() - .5) * sh, 0)); cam.rotation.set(e.x - .03, e.y, e.z); setFov(66); return; }
    const up = ss(h, .5, 2.6), look = ss(h, 3.1, 4.4); cam.position.copy(V(-.38, 1.2 + .2 * up, .36 + .28 * up).applyMatrix4(car.matrixWorld)); cam.rotation.set(e.x - .75 * (1 - up) + .2 * look, e.y - .1 * (1 - up) - .44 * look, e.z + .22 * (1 - up)); setFov(64 - 32 * look); glass(H, C.R.loose.out && C.R.loose.how === 'screen').style.opacity = String(.85 * up * (1 - look * .8)); glance(H, car, 2); if (h > .6 && ONCE(C, 'breath')) for (let i = 0; i < 5; i++) E.later(i * 1.1, () => A()?.mechanicalNoise(.6, 1100, .8, .07, 0)); if (h > 4.3 && ONCE(C, 'empty')) G.line(C.R.loose.out ? '(There is nobody in the mirror.)' : '(In the mirror there is a hand. It is not holding anything.)');
  }
  const setFov = (f) => { if (Math.abs(cam.fov - f) > .05) { cam.fov = f; cam.updateProjectionMatrix(); } };
  // it was not enough: the bonnet is bent, and there are still two people in the car
  function bump(H, car, c, dt) {
    const C = H.crash, end = Math.min(C.R.end.t, C.ti + 1.3); C.sim = Math.min(end, C.sim + dt); place(C, car, C.sim); dent(car, C.sim); const e = new THREE.Euler().setFromQuaternion(car.quaternion, 'YXZ'), j = C.sim > C.ti ? Math.exp(-(C.sim - C.ti) * 4) : 0; cam.position.copy(V(-.4, 1.42, .66 - .25 * j).applyMatrix4(car.matrixWorld)); cam.rotation.order = 'YXZ'; cam.rotation.set(e.x - .03 - .3 * j, e.y, e.z); other2(H, dt);
    if (C.sim >= C.ti && ONCE(C, 'hit')) { A()?.mechanicalNoise(.3, 170, 1.4, .4, 0); A()?.mechanicalNoise(.2, 2200, 1, .18, 0); G.peril?.shake?.(.8); G.bleed?.(); }
    if (C.sim < end) return; if (C.out) return; C.out = true; E.veil('#000', 1, .5); E.later(.8, () => { if (H.phase !== 'wreck') return;
      const s = Math.max(24, H.s - 3), o = H.road.world(s, H.att ? 1.0 : ROAD.lane); H.pos.copy(o); H.h = H.road.at(s).h; H.s = s; H.lat = 1; H.v = 0; H.steer = 0; H.pitch = H.roll = 0; car.quaternion.identity(); car.rotation.order = 'XYZ'; H.phase = 'drive'; H.crash = null; E.RITE.pose = null; G.block('crash', false); H.eng ||= A()?.engineStart?.() || null; A()?.starter?.(); if (H.att) { H.att.loose = 2.5; H.att.air = Math.min(1, H.att.air + .12); H.att.t = Math.max(H.att.t, 7.1); } H.bumps = (H.bumps || 0) + 1; E.veil('#000', 0, .7); G.line(H.att ? (H.bumps > 1 ? '(Reverse. First. Not enough.)' : '(Reverse. First. It was not enough to hurt anybody.)') : '(Reverse. First. Nobody saw.)'); });
  }
  function other2(H, dt) { const P = H.P; P.pose = 'sit'; updatePerson(P, dt, E.now(), cam.getWorldPosition(V())); }

  // ---- the metal --------------------------------------------------------------------------------------------------------------------------------------------
  // every panel gets a fine enough skin once, while nobody is looking, or a tree could only push in the corners of it
  function tess(geo, max) {
    if (geo.type === 'ExtrudeGeometry') { const q = geo.parameters.options; geo = new THREE.ExtrudeGeometry(geo.parameters.shapes, { ...q, bevelSegments: 1, curveSegments: 3 }); geo.translate(0, 0, -q.depth / 2); }   // the same panel with plainer corners
    let g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position.array, u = g.attributes.uv?.array || new Float32Array(p.length / 3 * 2);
    for (let pass = 0; pass < 6; pass++) { const np = [], nu = []; let split = false; const mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
      for (let i = 0; i < p.length; i += 9) { const v = [0, 1, 2].map(k => [p[i + k * 3], p[i + k * 3 + 1], p[i + k * 3 + 2], u[(i / 3 + k) * 2], u[(i / 3 + k) * 2 + 1]]), L = [0, 1, 2].map(k => Math.hypot(v[k][0] - v[(k + 1) % 3][0], v[k][1] - v[(k + 1) % 3][1], v[k][2] - v[(k + 1) % 3][2]) > max), n = L.filter(Boolean).length, put = (...q) => q.forEach(w => { np.push(w[0], w[1], w[2]); nu.push(w[3], w[4]); });
        if (!n) { put(...v); continue; } split = true; if (n === 3) { const a = mid(v[0], v[1]), b = mid(v[1], v[2]), c = mid(v[2], v[0]); put(v[0], a, c, a, v[1], b, c, b, v[2], a, b, c); } else { const k = n === 1 ? L.indexOf(true) : (L.indexOf(false) + 1) % 3, [A0, B0, C0] = [v[k], v[(k + 1) % 3], v[(k + 2) % 3]], m = mid(A0, B0); if (n === 1) put(A0, m, C0, m, B0, C0); else { const m2 = mid(B0, C0); put(m, B0, m2, A0, m, m2, A0, m2, C0); } } }
      p = np; u = nu; if (!split) break; }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); o.computeVertexNormals(); return o;
  }
  function shell(car) {
    if (car.userData.shell) return; const S = car.userData.shell = []; car.updateMatrixWorld(true); const bench = car.userData.bench, cabG = car.children.find(o => o.name === 'cabin');
    for (const m of [...car.children]) { if (!m.isMesh || m.name === 'gathered' || m.geometry.type === 'ConeGeometry' || m.geometry.type === 'TorusGeometry' || m.geometry.type === 'CapsuleGeometry' && !m.userData.oldDash) continue; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, big = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z); if (big < .05) continue; { const fine = tess(m.geometry, big > .7 ? .2 : .14); S.push({ m, whole: m.geometry, fine, base: fine.attributes.position.array.slice() }); } if (big > 1.9 && b.max.y - b.min.y < .25) car.userData.roofM = m; }
    void bench; void cabG;
  }
  // the car as it was before anything happened to it
  function reset(car) {
    clear(); for (const q of car.userData.shell || []) { q.m.geometry = q.whole; q.now = false; q.moved = false; const a = q.fine.attributes.position; a.array.set(q.base); a.needsUpdate = true; q.fine.computeVertexNormals(); q.m.scale.setScalar(1); }
    for (const { w, p } of car.userData.wheels0 || []) { w.position.copy(p); w.rotation.y = 0; } car.quaternion.identity(); car.rotation.order = 'XYZ';
  }
  function deformTargets(H) {
    const C = H.crash, car = G.car().car, DD = C.R.dents.filter(d => !C.small || d.k > .08), hash = (x, y, z) => { const s = Math.sin(x * 91.7 + y * 47.3 + z * 73.1) * 43758.5; return s - Math.floor(s) - .5; };
    for (const q of car.userData.shell) { const a = q.fine.attributes.position; q.from = q.now ? a.array.slice() : a.array.slice(); q.to = q.from.slice(); q.moved = false; q.m.updateMatrix(); const v = V(), inv = q.m.matrix.clone().invert();
      for (let i = 0; i < a.count; i++) { v.fromArray(q.from, i * 3).applyMatrix4(q.m.matrix); const x0 = v.x, y0 = v.y, z0 = v.z;
        for (const d of DD) { const k = d.k; if (d.ax === undefined) { const px = d.p[0], py = d.p[1] + .52, pz = d.p[2], r = Math.hypot(v.x - px, v.y - py, v.z - pz), f = Math.exp(-r * r / .18) * k; v.y -= f * Math.sign(py - .6 || 1); continue; }
          const end = d.ax < 2, o = end ? v.x - d.p[0] : v.z - d.p[2], r = (d.r || .3) + .05, ao = Math.abs(o), cut = ao < r ? k - (r - Math.sqrt(Math.max(0, r * r - o * o))) : (k - r * .55) * Math.exp(-(ao - r) / .42), lim = end ? 1.97 : .88, sgn = d.ax === 0 || d.ax === 2 ? -1 : 1, cur = end ? v.z * sgn : v.x * sgn, face = lim - Math.max(0, cut); if (cur <= face - .0001 - .5 || cut <= 0) continue; const over = cur - face, tall = end ? v.y > .72 ? ss(v.y, .72, 1.0) : 1 : v.y > 1.4 ? .35 : 1; if (over > 0) { const take = over * (.86 + .12 * hash(v.x, v.y, v.z)) * (end && v.y > .9 ? .8 : 1); if (end) v.z -= take * sgn; else v.x -= take * sgn; v.y += over * .42 * (end && tall > .1 && v.y > .75 ? 1 : .05) + hash(v.z, v.x, v.y) * Math.min(.06, over * .1); v.x += hash(v.y, v.z, v.x) * Math.min(.05, over * .08); } else v.y += Math.max(0, .5 + over) ** 2 * k * .18 * (end && v.y > .85 ? 1 : 0); }
        if (Math.abs(v.x - x0) + Math.abs(v.y - y0) + Math.abs(v.z - z0) > .002) q.moved = true; v.applyMatrix4(inv); v.toArray(q.to, i * 3); } }
    C.k = -1; car.userData.wheels0 ||= (car.userData.wheels || []).map(w => ({ w, p: w.position.clone() })); C.wheels = car.userData.wheels0; C.DD = DD;
  }
  function dent(car, t) {
    const C = E.H().crash, t0 = C.DD[0]?.t ?? 9e9, t1 = Math.max(t0 + .05, ...C.DD.map(d => d.t1 || 0)), k = C.DD.length ? Math.round(ss(t, t0, Math.min(t1, t0 + .28)) * 24) / 24 : 0; if (k === C.k) return; C.k = k;
    for (const q of car.userData.shell) { if (!q.moved) continue; if (k > 0 && q.m.geometry !== q.fine) { q.m.geometry = q.fine; q.now = true; } const a = q.fine.attributes.position; for (let i = 0; i < a.array.length; i++) a.array[i] = q.from[i] + (q.to[i] - q.from[i]) * k; a.needsUpdate = true; if (k === 1 || k === 0 || C.sim) q.fine.computeVertexNormals(); }
    for (const d of C.DD) if (d.ax === 0) C.wheels.forEach(({ w, p }) => { if (p.z < -1 && Math.abs(p.x - d.p[0]) < .6) { w.position.z = p.z + Math.max(0, d.k - .35) * .8 * k; w.rotation.y = .35 * k * Math.sign(p.x) * Math.min(1, d.k); } });
    for (const o of car.userData.shell) if (o.m.material?.transparent && o.m.geometry !== o.whole || o.m.geometry.type === 'PlaneGeometry') { if (o.m.material.transparent && Math.abs(o.m.position.z + .77) < .05) o.m.scale.setScalar(C.R.loose.out && C.R.loose.how === 'screen' && t >= C.R.loose.t ? .0001 : 1); }
  }

  // ---- small things in the air: each of them is a place, a speed and the time ----------------------------------------------------------------------------------
  let bits = null, drops = null, white = null, stain = null; const _o = new THREE.Object3D();
  const swarm = (geo, mat, n, H) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.visible = false; m.userData.noBatch = true; H.road.zone.group.add(m); return m; };
  function debris(H) { bits ||= swarm(new THREE.TetrahedronGeometry(.013), new THREE.MeshStandardMaterial({ color: 0xbcd0cc, roughness: .08, metalness: .1, emissive: 0x2a3634 }), 260, H); stain ||= (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshStandardMaterial({ map: bloodTexture(77, { size: 512 }), transparent: true, depthWrite: false, roughness: .15, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.visible = false; H.road.zone.group.add(m); return m; })(); }
  function splash(H) { drops ||= swarm(new THREE.SphereGeometry(.022, 6, 5), new THREE.MeshStandardMaterial({ color: 0x3a463f, roughness: .15, metalness: .2 }), 240, H); }
  function frost(H) { white ||= swarm(new THREE.PlaneGeometry(.018, .018), new THREE.MeshBasicMaterial({ color: 0xcfdbe6, side: THREE.DoubleSide, transparent: true, opacity: .85 }), 420, H); }
  function loose(C, t, car) {
    const R = C.R, L = R.loose, t0 = R.first ? C.ti : 9e9, g = C.W.ground;
    if (!C.bits) { const r = C.rnd, f = at(R, C.ti), q = f.q.clone(), o = V(...f.p), vel = (() => { const a = at(R, Math.max(0, C.ti - .08)), b = at(R, C.ti); return V(b.p[0] - a.p[0], 0, b.p[2] - a.p[2]).multiplyScalar(1 / .08); })(); C.bits = []; const tg = L.out ? L.t : t0;
      for (let i = 0; i < 260; i++) C.bits.push({ t0: tg + r() * .03, p: V((r() - .5) * 1.3, .5 + r() * .55, -.6 - r() * .45).applyQuaternion(q).add(o), v: vel.clone().multiplyScalar(.35 + r() * .55).add(V((r() - .5) * 5, r() * 3.4, (r() - .5) * 5)), s: .5 + r() * 1.3, a: r() * 6 });
      C.frost = []; const hitP = R.hits.find(h => ['plane', 'tree'].includes(h.what)); if (hitP) { const w = V(hitP.p[0], 0, hitP.p[2] - .3).applyQuaternion(at(R, hitP.t).q).add(V(...at(R, hitP.t).p)); for (let i = 0; i < 420; i++) C.frost.push({ t0: hitP.t + r() * 1.6, p: V(w.x + (r() - .5) * 8, 4.2 + r() * 6.5, w.z + (r() - .5) * 8), v: 1.1 + r() * 1.5, a: r() * 6, w: (r() - .5) * .7 }); }
      C.drop = []; const wt = R.path.find(p => p.wet > 1); if (wt) { const w = V(...wt.p); for (let i = 0; i < 240; i++) { const a = r() * 6.28, s = 1 + r() * 4; C.drop.push({ t0: wt.t + r() * .35, p: w.clone().add(V((r() - .5) * 2, -.6, (r() - .5) * 2)), v: V(Math.cos(a) * s, 2 + r() * 5.5, Math.sin(a) * s), s: .5 + r() * 1.8 }); } } C.extra = 0; }
    const E1 = C.cuts[C.shot], tt = t + (E1?.h || 0), set = (m, list, f) => { m.visible = false; list.forEach((b, i) => { const q = tt - b.t0; if (q < 0) { _o.scale.setScalar(0); _o.position.set(0, -50, 0); } else { m.visible = true; f(b, q); } _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }); m.instanceMatrix.needsUpdate = true; };
    set(bits, C.bits, (b, q) => { _o.position.set(b.p.x + b.v.x * q, b.p.y + b.v.y * q - 4.9 * q * q, b.p.z + b.v.z * q); const y = g(_o.position.x, _o.position.z) + .01; if (_o.position.y < y) { const land = (b.v.y + Math.sqrt(Math.max(0, b.v.y ** 2 + 19.6 * (b.p.y - y)))) / 9.8; _o.position.set(b.p.x + b.v.x * land, y, b.p.z + b.v.z * land); _o.rotation.set(b.a, b.a * 2, 0); } else _o.rotation.set(b.a + q * 17, b.a + q * 11, 0); _o.scale.setScalar(b.s); });
    set(white, C.frost, (b, q) => { _o.position.set(b.p.x + Math.sin(q * 1.3 + b.a) * .25 + b.w * q, Math.max(.02, b.p.y - b.v * q), b.p.z + Math.cos(q + b.a) * .2); _o.rotation.set(b.a + q * 2, b.a + q, 0); _o.scale.setScalar(1); if (b.p.y - b.v * q < 0) _o.scale.setScalar(.6); });
    set(drops, C.drop, (b, q) => { const y = b.p.y + b.v.y * q - 4.9 * q * q; _o.position.set(b.p.x + b.v.x * q, y, b.p.z + b.v.z * q); _o.rotation.set(0, 0, 0); _o.scale.setScalar(y < -1.5 ? 0 : b.s); });
    if (L.land && t > L.land) { const o = at(R, t).o, w = C.W.water(o[0], o[2]); if (o && w === null) { stain.visible = true; stain.position.set(o[0], g(o[0], o[2]) + .025, o[2]); stain.scale.setScalar(.25 + .85 * ss(tt - L.land, 0, 9)); } } else stain.visible = false; void car;
  }
  function glass(H, bare) { let el = document.getElementById('crash-glass'); if (el) return el; el = document.createElement('canvas'); el.id = 'crash-glass'; el.width = 960; el.height = 540; el.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:45;pointer-events:none;opacity:0'; const g = el.getContext('2d'), cx = 430, cy = 205;
    if (!bare) { g.strokeStyle = 'rgba(235,240,240,.75)'; g.lineWidth = 1.2; for (let i = 0; i < 34; i++) { const a = Math.random() * 6.28; let x = cx, y = cy; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += Math.cos(a + (Math.random() - .5) * .5) * (20 + Math.random() * 70); y += Math.sin(a + (Math.random() - .5) * .5) * (20 + Math.random() * 70); g.lineTo(x, y); } g.stroke(); } }
    { const r = rng(91), at = [[660, 130], [300, 250], [820, 360]]; for (const [x, y] of at) for (let i = 0; i < 130; i++) { const a = r() * 6.28, d = r() ** 2.2 * 260, q = 1 + r() ** 4 * 17 * (1 - d / 330), px = x + Math.cos(a) * d * 1.3, py = y + Math.sin(a) * d * .8; g.fillStyle = `rgba(${58 + r() * 40 | 0},${2 + r() * 5 | 0},4,${.55 + r() * .4})`; g.beginPath(); g.ellipse(px, py, q * (1 + r() * .8), q, a, 0, 7); g.fill(); if (q > 7) { const l = 30 + r() * 150; g.beginPath(); g.moveTo(px - q * .34, py); g.lineTo(px + q * .34, py); g.lineTo(px + q * .2, py + l); g.arc(px, py + l, q * .3, 0, Math.PI); g.closePath(); g.fill(); } } }
    document.body.appendChild(el); return el; }

  // ---- what is left ---------------------------------------------------------------------------------------------------------------------------------------------------
  function clear() { document.getElementById('crash-glass')?.remove(); tunnel(0); E.TP.shot = null; E.TP.snap = true; E.RITE.pose = null; const b = E.bodyRoot(); if (b) b.rotation.set(0, 0, 0); for (const m of [bits, drops, white, stain]) if (m) m.visible = false; G.el('hud')?.classList.remove('pic'); G.block('crash', false); E.mist(0); E.veil('#120000', 0, .05); A()?.setMuffle?.(false, .5); if (mirror) { const c = G.car()?.cabin; if (c?.mirror) { c.mirror.material = mirror.old; c.mirror.scale.set(1, 1, 1); c.mirrorBox.scale.set(1, 1, 1); } } const r = G.car()?.car.userData.rear; if (r) r.intensity = 0; const k = G.car()?.car.userData.key; if (k) k.intensity = 0; }
  const WHAT = { plane: 'a plane tree', tree: 'a tree', pole: 'a pole', parapet: 'the parapet of a culvert', shrine: 'a shrine', stone: 'a kilometre stone', cart: 'a trailer without a light', rod: 'the trunks on a trailer', lorry: 'the lorry', bale: 'a bale of hay', ditch: 'the ditch', field: 'the field' };
  function finish(H) {
    const C = H.crash, D = C.D, N = nm(H.k), p = E.pr(H.k), w = WHAT[C.what] || 'the ditch', kmh = Math.round(C.v0 * 3.6); H.how = { what: C.what, kmh, side: C.side, out: C.R.loose.out, by: D.other.of, had: !!H.att };
    if (!D.tobia.dead) { C.cuts = []; X().truths()?.push(`At ${kmh} km an hour you drove into ${w}, with ${N} on the back seat. You were wearing your belt.`); clear(); H.phase = 'drive'; H.crash = null; E.home(H); return; }
    H.phase = 'dead'; E.veil('#000', 1, 1.4); X().truths()?.push(`At ${kmh} km an hour you drove into ${w}.`);
    const T = { water: ['ditch', 'The Ditch', `The car lay down on your side of the water. The belt held. It is made to hold. The sound of the engine went, and then the sound of the road, and the sound of ${N} went, and it was the first quiet you had been in since you came. It had been here all along, a metre below the asphalt. You had always thought of silence as something that was played.`], rod: ['trailer', 'The Trailer', `Somebody had left it there to go home and eat. The trunks came in through the glass at the height of a face, without hurrying, and stopped. ${D.other.dead ? 'Both heads were where the trees were going.' : `${N} had leaned back at the right moment, and was not touched. ${p.He} got out, and shut the door, and started walking home.`}`], lorry: ['lorry', 'The Lorry', `He did not brake. Nobody on the provinciale brakes at that hour. He said that the fog had lit up, and there had been a face in it, and another face behind that one.`] }[D.tobia.of === 'rod' ? 'rod' : D.tobia.of === 'water' ? 'water' : C.what === 'lorry' ? 'lorry' : ''] || ['tree', C.what === 'plane' || C.what === 'tree' ? 'The White Band' : C.what === 'parapet' ? 'The Parapet' : C.what === 'shrine' ? 'The Shrine' : 'Off the Road', `${w[0].toUpperCase() + w.slice(1)}, at ${kmh} km an hour. ${D.other.dead ? 'It had been the right idea. There was too much of it.' : `${N} was not hurt.`} The sign two hundred metres back said HOSPITAL, 4 km. It always says four.`];
    E.wall(1.7, () => { clear(); over(H, T[0], T[1], T[2], [`${kmh} km an hour, into ${w}${D.tobia.of === 'door' ? ', on your own side' : ''}.`, D.other.dead ? `${N} died first, by about a second.` : `${N} lived.`, D.tobia.of === 'water' ? 'The ditch on the right is the same depth. The water would have been on the other side.' : 'A belt is enough up to about fifty. There are brakes.']); });
  }
  function over(H, id, title, copy, lines) {
    const km = Math.round(H.dist / 100) / 10; G.end({ id: 'ditch', fate: id, title, copy, small: `S.P. 41 DELLE VALLI · KM ${km}`, voice: 'He was taking someone to the hospital. There is no hospital on that road.', ledger: [`You were driving ${nm(H.k)} to the hospital.`, ...lines], again: () => E.again() }); G.endStory(); E.wall(2.3, () => E.veil('#000', 0, 2.4));
  }
  return { prepare, tick, clear, reset, crash, at, film, get mirror() { return mirror; }, over, WHEN };
}
