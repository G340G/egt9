// =============================================================================
// EPISTASSI — THE PLACE (egt9)
// The head of the table is a plastic chair, and behind it stands the back of a choir stall that came out of a church before the
// church did. At Il Primo's right hand there is a smaller chair, the only wooden one, with a place laid at it: a bowl under a
// saucer, a comb where the knife should be. It is his nephew's. Nobody is ever sitting in it.
//
//   the evening   he stands, opens his arms, counts them and gets to fourteen. Then he bends down to the small chair, and listens, and
//                 passes on what he has been told. For Tobia there is something too, and that is not passed on: it is said
//   what he says  comes true. The whole house wants to know what it was, and what Tobia answers is kept:
//                   told    they trust him more, and from then on he only gets the first half of it
//                   kept    they trust him less, and he gets all of it
//                   named   he has said that the nephew named somebody. That one is who goes down after the table. And the nephew, who never
//                           names anybody, starts to lie: when he lies the letters stand up straight
//   the warned    before one of them dies he hears how. If he says so to whoever it is, they do not go; and somebody else does
// Nobody in the game explains any of it (STORY.md).
// =============================================================================
export function createPlace(ctx, G) {
  const { THREE } = ctx, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), F = ctx.flags, ss = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
  const S = { on: null, done: false, endAt: 1e9, how: null, name: null, told: new Map(), warned: new Set(), arms: 0, ear: 0 };
  const X = () => ctx.society?.ext, nm = (k) => X()?.nm(k) || k, UP = (k) => nm(k).toUpperCase(), here = (k) => ctx.mortality.here(k), TP = () => ctx.emptying?._tp?.(), rite = () => ctx.emptying?.RITE || {}, A = () => ctx.audio;
  const say = (t) => ctx.line(t, 3);

  // ---- what stands there -----------------------------------------------------------------------------------------
  function build() {
    const Z = ctx.zones.home, T = ctx.seats; if (S.built || !Z || !T?.north) return; S.built = true;
    const g = S.g = new THREE.Group(), [nx, nz] = T.north, wood = G.wood(), dark = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: .62 }), oak = new THREE.MeshStandardMaterial({ map: wood, color: 0x6b4a34, roughness: .58 }), z = nz - 1.72, W = 2.5, H = 2.5;
    Z.group.add(g); const box = (w, h, d, x, y, zz, m = oak) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(nx + x, y, zz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    // five panels, each a pointed arch cut right through, and a small eye over it: what is behind them can be seen, a strip at a time
    const n = 5, w = W / n; for (let i = 0; i < n; i++) {
      const hi = i === 2 ? .34 : Math.abs(i - 2) === 1 ? .14 : 0, h = H - .42 + hi, s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - .2); s.quadraticCurveTo(w * .22, h - .16, 0, h + .12); s.quadraticCurveTo(-w * .22, h - .16, -w / 2, h - .2); s.closePath();
      const arch = (cx, y0, y1, r) => { const p = new THREE.Path(); p.moveTo(cx - r, y0); p.lineTo(cx - r, y1); p.quadraticCurveTo(cx - r, y1 + r * 1.25, cx, y1 + r * 1.9); p.quadraticCurveTo(cx + r, y1 + r * 1.25, cx + r, y1); p.lineTo(cx + r, y0); p.closePath(); return p; };
      s.holes.push(arch(-w * .2, 1.12, h - .86, w * .13), arch(w * .2, 1.12, h - .86, w * .13)); const e = new THREE.Path(); e.absarc(0, h - .36, w * .15, 0, Math.PI * 2, true); s.holes.push(e);
      const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .045, bevelEnabled: true, bevelSize: .009, bevelThickness: .009, bevelSegments: 2, curveSegments: 14 }), oak); { const u = o.geometry.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * .8 + i * .3, u.getY(k) * .35); } o.position.set(nx + (i - 2) * w, .1, z); o.castShadow = o.receiveShadow = true; g.add(o);
      box(w * .74, .8, .02, (i - 2) * w, .58, z + .06, dark); box(w * .62, .68, .02, (i - 2) * w, .58, z + .072);
    }
    for (let i = 0; i <= n; i++) { const c = Math.abs(i - 2.5), h = H + .06 - (c > 2 ? .3 : c > 1 ? .1 : -.06); box(.075, h, .11, (i - 2.5) * w, h / 2, z + .02, dark); const f = new THREE.Mesh(new THREE.ConeGeometry(.05, .22, 6), dark); f.position.set(nx + (i - 2.5) * w, h + .1, z + .02); g.add(f); const b = new THREE.Mesh(new THREE.SphereGeometry(.042, 10, 8), dark); b.position.set(nx + (i - 2.5) * w, h + .02, z + .02); g.add(b); }
    box(W + .16, .12, .2, 0, .06, z + .03, dark); box(W, .05, .13, 0, 1.03, z + .05, dark);
    Z.solids.push({ minX: nx - W / 2 - .06, maxX: nx + W / 2 + .06, minZ: z - .1, maxZ: z + .16 });
    // his chair, turned to the corner of the table, and what is laid at it
    const cx = nx + .86, cz = nz - .02; G.chair(g, cx, cz, -.95, .8); S.chair = V(cx, 0, cz); Z.solids.push({ minX: cx - .24, maxX: cx + .24, minZ: cz - .24, maxZ: cz + .24 });
    const y = T.topY, px = T.top[0] + .34, pz = T.top[1] - 2.14, bone = new THREE.MeshStandardMaterial({ color: 0xcfc8b6, roughness: .42 }), lid = new THREE.MeshStandardMaterial({ color: 0xb9b1a0, roughness: .4 }); const add = (geo, m, x, yy, zz) => { const o = new THREE.Mesh(geo, m); o.position.set(x, yy, zz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    add(new THREE.LatheGeometry([[.0, .004], [.032, .004], [.034, .012], [.058, .032], [.074, .058], [.071, .058], [.05, .03]].map(p => new THREE.Vector2(...p)), 28), bone, px, y, pz); add(new THREE.CylinderGeometry(.082, .07, .007, 28), lid, px, y + .063, pz); add(new THREE.TorusGeometry(.03, .004, 8, 22), lid, px, y + .068, pz).rotation.x = Math.PI / 2;
    S.comb = new THREE.Group(); const cm = new THREE.MeshStandardMaterial({ color: 0x1a1310, roughness: .35 }); const cb = (w1, h1, d1, x, zz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w1, h1, d1), cm); o.position.set(x, 0, zz); S.comb.add(o); }; cb(.15, .006, .014, 0, -.011); for (let i = 0; i < 24; i++) if (i !== 8 && i !== 9) cb(.0026, .004, .028, -.071 + i * .0062, .01); S.comb.position.set(px + .115, y + .006, pz + .01); S.comb.rotation.y = 1.45; g.add(S.comb); S.comb.userData.noBatch = true;
    // one light of his own, high and from the front: it stops at the wood behind him
    const l = new THREE.SpotLight(0xffe0b4, 26, 9, .5, .75, 1.3); l.position.set(nx, 3.0, nz + 1.9); l.target.position.set(nx, 1.35, z); g.add(l, l.target);
    // something that goes by on the other side of the panels, once. It takes the light out of them one after the other
    S.by = new THREE.Mesh(new THREE.PlaneGeometry(.52, 2.0), new THREE.MeshBasicMaterial({ color: 0x030202, fog: false })); S.by.position.set(nx, 1.0, z - .16); S.by.visible = false; S.by.userData.noBatch = true; S.by.castShadow = false; g.add(S.by);
    ctx.look(Z.group, px, y + .1, pz, 'A place', 'A small chair, a bowl with a saucer over it, and a comb where the knife should be. The bowl is warm.', 1.5);
  }

  // ---- the evening ------------------------------------------------------------------------------------------------
  const pic = (pos, look, fov, o = {}) => { const T = TP(); if (T) T.shot = S.shot = { pos, look, fov, hide: true, ...o }; }, unpic = () => { const T = TP(); if (T && S.shot && T.shot === S.shot) { T.shot = null; T.snap = true; } S.shot = null; };
  const people = () => (X()?.present?.() || []).filter(p => p.key !== 'primo' && here(p.key) && p.npc?.object.visible);
  // 'busy' while it lasts, 'done' when it is over. Whatever happens to it in the middle, it is over
  function round() {
    if (S.done) return ctx.elapsed > S.endAt ? 'done' : 'busy'; if (S.on) return 'busy';
    const n = ctx.primo, T = ctx.seats; build(); if (!n?.rig || !n.object.visible || !here('primo') || !T?.north || people().length < 2) { S.done = true; S.endAt = 0; return 'done'; }
    const [nx, nz] = T.north; S.on = { t: -.5, i: 0, n, said: new Set(), was: [n.object.position.clone(), n.object.rotation.y] }; ctx.open('place', abandon); ctx.clearLines(); ctx.block('place', true); S.arms = S.ear = 0;
    n.object.position.set(nx, 0, nz - .62); n.object.rotation.y = 0; n.walking = n.seated = false; n.posed = true; n.lookAt = null; G.override(n, body); return 'busy';
  }
  // he fills the end of the room, and then he folds himself down to the height of a boy
  function body(P, t, dt) {
    const T = ctx.seats, [nx, nz] = T.north, k = S.arms, e = S.ear, q = S.chair;
    if (e > .002) { P.stoopIn = .62 * e; P.head.rotation.y += .5 * e; P.head.rotation.x += .1 * e; }
    P.spine.rotation.y = .3 * e; P.spine.rotation.z = -.2 * e; P.head.rotation.z = .24 * e; if (e <= .002) P.stoopIn = 0;
    for (const i of [0, 1]) { const sh = P.arms[i].sh.getWorldPosition(V()), s = Math.sign(sh.x - ctx.primo.object.position.x) || 1;
      if (e > .02) { if (s > 0) { G.reach(P, i, V(q.x - .12, .98, q.z - .2), V(.6, -1, -.3), e); G.pose(P.arms[i].H, 'open', e, dt, P.arms[i].sd); } else { G.reach(P, i, V(nx - .16, .86, nz - .2), V(-.8, -.6, -.4), e); G.pose(P.arms[i].H, 'grip', e, dt, P.arms[i].sd); } }
      else if (k > .002) { G.reach(P, i, V(nx + s * lerp(.4, .74, k), lerp(.95, 1.34, k), nz - lerp(.4, .3, k)), V(s * .3, -1, -.25), k); G.pose(P.arms[i].H, 'spread', k, dt, P.arms[i].sd); } }
  }
  const TEXT = 'there will be · a rope · nobody was holding it · he went in · by himself';
  function play(dt) {
    const R = S.on; if (!R) return; const T = ctx.seats, [nx, nz] = T.north, [cx, cz] = T.top, n = R.n; R.t += dt; const t = R.t, at = (k, s, f) => { if (t >= s && !R.said.has(k)) { R.said.add(k); f(); } };
    if (!here('primo') || ctx.zone !== 'home' && t < 30) return abandon();
    S.arms = ss(t, .9, 2.6) * (1 - ss(t, 9.2, 10.4)); S.ear = ss(t, 10.6, 12.4) * (1 - ss(t, 19.4, 20.8)); for (const p of people()) if (!p.npc._stage) p.npc.lookAt = t < 10 ? V(nx, 1.6, nz - .6) : t < 24 ? V(p.npc.object.position.x * .75 + cx * .25, .8, p.npc.object.position.z) : ctx.anchor.position.clone().setY(1.55);
    if (t < 9.6) pic(V(cx, 1.62 - t * .012, cz + 3.55 - t * .13), V(nx, 1.42, nz - .8), 31);   // straight down the table: he is in the middle of it, and so is everything else
    else if (t < 20.6) pic(V(cx - .3, 1.36, cz - .85 - (t - 9.6) * .012), V(nx + .36, 1.02, nz - .3), 44);   // over their hands: the small chair, and him bent to it
    else if (t < 25.4) pic(V(nx + .05, 1.5, nz + 1.5 - (t - 20.6) * .05), V(nx, 1.56, nz - .62), 30);
    else { const p = ctx.anchor.position; if (!R.eye) { const a = Math.atan2(nx - p.x, nz - p.z); R.eye = V(p.x + Math.sin(a + .5) * 1.25, 1.52, p.z + Math.cos(a + .5) * 1.25); } pic(R.eye, V(p.x, 1.5, p.z), 36, { hide: false }); }
    at('a', 1.4, () => say('IL PRIMO: Good evening. We are all here.')); at('b', 4.6, () => say('(He counts them with his eyes, down one side of the table and up the other. He gets to fourteen.)'));
    at('c', 10.4, () => say('IL PRIMO: My nephew is eating with us. He’s shy. You needn’t look at him.')); at('by', 13.6, () => { S.byT = 0; A()?.mechanicalNoise(1.4, 210, .8, .05, .3); });
    if (S.byT != null) { S.byT += dt; const u = S.byT / 2.4; S.by.visible = u < 1; S.by.position.x = nx + 1.5 - u * 3; if (u >= 1) S.byT = null; }
    at('d', 14.8, () => say('(He bends down to the small chair, and listens. Nobody at the table is chewing.)')); at('e', 18.6, () => say('IL PRIMO: He says that one of us has been counted twice.'));
    at('f', 21.2, () => { n.lookAt = null; say('IL PRIMO: And there is something for Tobia. He’ll only say it the once.'); });
    at('g', 25.6, () => { ctx.clearLines(); A()?.duckMusic?.(0, .2); A()?.setMuffle?.(true, .2); G.whisper(TEXT, { hold: 3.6, force: true }); F.add('nephew-first'); ctx.truth('At the table, from the small chair or from nowhere, somebody told you: there will be a rope; nobody was holding it; he went in by himself.'); });
    at('h', 36.2, () => { A()?.setMuffle?.(false, .4); A()?.duckMusic?.(1, 3); const w = here('walter') && people().some(p => p.key === 'walter') ? 'walter' : people()[0]?.key; if (!w) return finish('kept'); R.w = w; say(`${UP(w)}: What did he say to you?`); ask(); });
    if (t > 58 && !R.ended) finish('kept');
  }
  function ask() {
    ctx.queue(() => ctx.offer('THE TABLE', '(They have all put down their spoons.)', [['Tell them, word for word.', () => finish('told')], ['“Nothing. I didn’t hear anything.”', () => finish('kept')], ['“He said a name.”', () => names()]], { timeout: 15, onTimeout: () => finish('kept'), leave: () => finish('kept') }));
  }
  function names() {
    const L = people().map(p => p.key).filter(k => ['ottavio', 'pino', 'livia', 'sergio', 'marta', 'franco', 'walter', 'gabri', 'ines', 'anna'].includes(k)).sort(() => Math.random() - .5).slice(0, 3); if (!L.length) return finish('kept');
    ctx.after(.3, () => ctx.offer('A NAME', '(You can feel your own mouth getting ready.)', L.map(k => [`“${nm(k)}.”`, () => finish('named', k)]), { timeout: 12, onTimeout: () => finish('named', L[0]), leave: () => finish('named', L[0]) }), 'place');
  }
  function finish(how, k) {
    const R = S.on; if (!R || R.ended) return; R.ended = true; S.how = how; S.name = k || null; F.add('nephew-' + how); if (k) F.add('named-' + k); const w = R.w || 'walter', all = people().map(p => p.key);
    if (how === 'told') { say(here('ines') ? 'INES: Don’t say it again. He has only the one voice.' : '(Somebody makes a sign over the bread.)'); say('(They pass you the bread first. The small chair has been pushed back, by a hand’s width.)'); for (const q of all) ctx.affect(q, { t: .5, f: .2 }, 'You told them what the nephew said, when they asked.'); ctx.truth('You told the table what the nephew said to you. They were grateful. He was not.'); }
    else if (how === 'kept') { say(`${UP(w)}: Nobody hears nothing.`); say('(Close to your ear, on the side where there is no one, somebody lets out his breath.)'); ctx.affect(w, { g: .5 }, 'You said the nephew had told you nothing.'); ctx.truth('You told the table that the nephew had said nothing. Whoever he is, he heard you say it.'); }
    else { say('IL PRIMO: He doesn’t use names.'); say(`(Then everybody goes on eating. Somebody has taken away ${nm(k)}’s spoon, and is washing it.)`); ctx.affect(k, { g: 1.8, f: .6 }, 'You said my name, at the table, and said it was the nephew who said it.'); rite().named = k; ctx.truth(`You said that the nephew had named ${nm(k)}. He had not named anybody.`); }
    ctx.journal({ id: 'nephew-place', title: 'The small chair', description: `Il Primo has a place laid for his nephew, beside him. He bent down to it and listened. Then somebody said to me: there will be a rope; nobody was holding it; he went in by himself. ${how === 'told' ? 'They asked me what it was, and I told them.' : how === 'kept' ? 'They asked me what it was. I said I had heard nothing.' : `They asked me what it was. I said it was a name. I said ${nm(k)}.`}`, kind: 'the table', zone: 'home' });
    ctx.after(4.6, close, 'place');
  }
  function close() {
    const R = S.on; if (!R) return; S.on = null; S.done = true; S.endAt = ctx.elapsed + 2; ctx.close('place'); unpic(); ctx.block('place', false); ctx.cancel('place'); G.release(R.n); if (R.n.rig) R.n.rig.stoopIn = 0; R.n.posed = false; S.by && (S.by.visible = false); S.byT = null; for (const p of people()) p.npc.lookAt = null; A()?.setMuffle?.(false, .3); A()?.duckMusic?.(1, 2);
  }
  function abandon() { const R = S.on; if (!R) return; if (!S.how) { S.how = 'kept'; F.add('nephew-kept'); } close(); S.endAt = 0; }

  // ---- what he says afterwards -------------------------------------------------------------------------------------
  // each of them before the thing itself. Whoever has read all of this file will still not know who is speaking
  const WAY = { dario: 'he will ask · where to stand · it will be kinder · to lie down', anna: 'she will say · thank you · for the wall', marta: 'she will lose · the name · of the dog · and they will wait · with the needle in', walter: 'he will count · eleven · it will be · ten', gabri: 'he will knock · seven times · from the inside', livia: 'she will turn it · four times · burning', sergio: 'she will tell him · it is · the sun' };
  const OTHER = [
    { id: 'loft', zones: ['road'], when: () => F.has('primo-gone') && !F.has('loft-in') && !G.loftOpen(), text: 'it will ask · who is knocking · nobody is · say what · everybody says', lie: 'it will ask who is knocking · say your name · it is waiting for your name' },
    { id: 'hook', zones: ['road', 'abattoir'], when: () => F.has('visited-abattoir') && F.has('primo-gone'), text: 'where they hang · if the chain · begins to count · do not be · where you were' },
    { id: 'sleep', zones: ['home', 'road'], when: () => rite().canalDone && !rite().hospitalDone && !rite().hospital, text: 'one of them · will fall asleep · beside you · the road is longer · than the sign', lie: 'one of them will be ill · it is four kilometres · you will be in time' },
    { id: 'lead', zones: ['home', 'road'], when: () => F.has('primo-gone') && here('walter'), text: 'the one · who measures · will ask you · to hold something · let it go' },
    { id: 'cup', zones: ['home'], when: () => F.has('primo-gone') && here('ines'), text: 'when the cup · comes twice · let her · drink first' }];
  function tell(text, id, force) { const parts = text.split(' · '), half = S.how === 'told' && parts.length > 2 ? parts.slice(0, Math.ceil(parts.length / 2)).join(' · ') + ' · …' : text; return G.whisper(half, { hold: 3.2, first: 'fore-' + id, force }); }
  // called when the house is quiet and he could say something. true if he did
  function fore(zone, force = false) {   // force: he turned round and asked for it

    const id = G.next(); if (id && WAY[id] && !S.told.has(id) && here(id) && zone !== 'abattoir') { if (!tell(WAY[id], id, force)) return false; S.told.set(id, ctx.elapsed); F.add('told-' + id); G.grace(id); ctx.truth(`Before it happened you were told how ${nm(id)} would go: ${WAY[id].replaceAll(' · ', ' ')}.`); return true; }
    const o = OTHER.find(q => q.zones.includes(zone) && !F.has('fore-' + q.id) && q.when()); if (!o) return false; const lie = S.how === 'named' && o.lie; if (!(lie ? G.whisper(o.lie, { hold: 3.2, first: 'fore-' + o.id, straight: true, force }) : tell(o.text, o.id, force))) return false; F.add('fore-' + o.id); return true;
  }
  const THANKS = { dario: 'DARIO: (He puts his hand flat on your head, as one does to a child.) Then not tonight.', anna: 'ANNA: I like a wall. (She looks at her hands.) I’ll stay up here with the pots, then.', marta: 'MARTA: It was called Lampo. The dog. Write it down for me. I won’t go down.', walter: 'WALTER: Ten. (He looks into the palm of his hand for a long time.) Ten. Yes. I carried a one.', gabri: 'GABRI: From the inside? (He gives you the key of the car. He has to open his fingers with the other hand.)', livia: '(Livia puts two fingers on your lips, and then on her own. She does not hum again that evening.)', sergio: 'SERGIO: It’s the middle of the night. (He laughs.) No. I’ll sit here.' };
  // he goes up to one of them knowing something about them
  function intercept(item) {
    if (S.on || item?.type !== 'npc' || !ctx.canAct()) return false; const k = ctx.keyOf(item); if (!S.told.has(k) || S.warned.has(k) || !here(k)) return false; S.warned.add(k);
    ctx.offer(UP(k), `(${nm(k)} looks up. You know something about ${nm(k)}.)`, [['Say what you were told.', () => { F.add('warned-' + k); G.spare(k); say(THANKS[k]); say('(At the end of the table, or out in the fog, a chair is moved. It has to be somebody.)'); ctx.affect(k, { t: 2, g: -1.5 }, 'You told me something about myself, and it was true.'); ctx.truth(`You told ${nm(k)} what was going to happen. It did not happen to ${nm(k)}.`); }], ['Ask how they are.', () => { say(`(${nm(k)} is very well.)`); ctx.truth(`You knew something about ${nm(k)}, and asked how they were.`); }]], { timeout: 14, onTimeout: () => S.warned.delete(k), leave: () => S.warned.delete(k), who: k }); return true;
  }
  build();
  let slow = 0;
  function tick(dt) { play(dt); slow += dt; if (slow < .5) return; slow = 0; if (ctx.running) build(); if (S.comb && F.has('primo-gone') && S.comb.visible && ctx.zone !== 'home') S.comb.visible = false; }
  return { S, round, tick, fore, intercept, build, TEXT, WAY, seek(t) { if (S.on) S.on.t = t; }, comeTo() { if (S.on) abandon(); } };
}
