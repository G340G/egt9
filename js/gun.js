// =============================================================================
// EPISTASSI — SERGIO'S FATHER'S PISTOL (egt9)
// In 1977 he left it in the Fiat with a sleeping boy, and went in to listen. It has been in the back of a radio since.
// No mission names it and the night can be finished without knowing that it exists. Two rounds: the first can be called an
// accident. It takes the torch hand, light or gun; there is no crosshair and no counter, and it never opens a door.
//
//   found      the radio by the wall, only when Il Primo has gone. It can be left there, put back, given to Sergio, or to Don Remo
//   R          takes it out, puts it away · right button or Z raises it · left button fires
//   shot(k)    mortality.remove, then what the house does about it: who saw, who heard, the hands in the basin, his place
//              laid again, the one who asks for the second. And half his hearing: words go missing from what people say
//   Il Primo is never at the end of it. A man in his jacket crossing the field in the fog can be: it is Pino, going home
// =============================================================================
import { buildHand, poseHand } from './anatomy.js';
export function createGun(ctx, G) {
  const { THREE } = ctx, V = (x, y, z) => new THREE.Vector3(x, y, z), F = ctx.flags, has = (f) => F.has(f), rnd = (a, b) => a + Math.random() * (b - a);
  const S = { have: false, out: false, up: 0, rounds: 2, shots: [], killed: [], at: -1e9, busy: false, model: null, radio: null, said: new Set(), aimT: 0, aimK: null, kick: 0, deaf: 0, torch: false, asked: 0, field: null, flash: null, seen: new Set() };
  const soc = () => ctx.society, X = () => soc()?.ext, M9 = ctx.mortality, here = (k) => M9.here(k), nm = (k) => X()?.nm(k) || k, UP = (k) => nm(k).toUpperCase();
  const SHE = ['ines', 'anna', 'marta', 'livia', 'widow'], he = (k) => SHE.includes(k) ? 'she' : 'he', his = (k) => SHE.includes(k) ? 'her' : 'his';
  const line = (t) => ctx.line(t, 3), inHouse = () => (X()?.present?.() || []).map(p => p.key).filter(k => k !== 'primo');
  // somebody of these who is alive and in the room says it; otherwise the sentence is not said
  const one = (...ks) => ks.find(k => inHouse().includes(k));

  // ---- the thing itself -------------------------------------------------------------------------------
  function pistol() {
    const g = new THREE.Group(), blue = new THREE.MeshStandardMaterial({ color: 0x23262a, roughness: .38, metalness: .75 }), worn = new THREE.MeshStandardMaterial({ color: 0x6d6f70, roughness: .4, metalness: .8 }), grip = new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: .8 });
    const box = (w, h, d, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.x = rx; g.add(o); return o; };
    box(.021, .022, .148, blue, 0, .012, -.045); box(.019, .012, .12, worn, 0, .029, -.035); box(.017, .018, .09, blue, 0, -.007, -.03);       // slide, its worn top, frame
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.0065, .0065, .03, 12), worn); b.rotation.x = Math.PI / 2; b.position.set(0, .016, -.128); g.add(b);
    box(.022, .088, .034, grip, 0, -.05, .022, .2); box(.024, .012, .046, blue, 0, -.095, .034, .2);                                       // the grip, and the foot of the magazine with its spur
    const t = new THREE.Mesh(new THREE.TorusGeometry(.014, .0022, 6, 16, Math.PI), blue); t.rotation.set(0, Math.PI / 2, Math.PI); t.position.set(0, -.016, -.016); g.add(t);
    box(.003, .006, .005, worn, 0, .038, -.105); box(.009, .006, .005, blue, 0, .038, .018); box(.006, .012, .008, blue, 0, .03, .032, -.4);   // sights, hammer
    return g;
  }
  function hold() {
    if (S.model) return S.model; const g = new THREE.Group(), p = pistol(); g.add(p);
    const skin = new THREE.MeshStandardMaterial({ color: 0xa07c66, roughness: .78 }), wool = new THREE.MeshStandardMaterial({ color: 0x2c2a27, roughness: 1 });
    // the same hand everybody in the house has (anatomy.js), closed on the grip: the arm's -y goes forward, the thumb up
    const wr = new THREE.Group(), H = buildHand(wr, skin, 1, -1); wr.matrixAutoUpdate = true; wr.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0))); wr.position.set(.034, -.054, .094); g.add(wr);
    for (let i = 0; i < 40; i++) poseHand(H, 'hold', 1, .1, -1); const I = H.fingers[0], sg = Math.sign(I.base.rotation.x || I.rest[0] || 1); I.base.rotation.x = .16 * sg; I.mid.rotation.x = .34 * sg; if (I.tip) I.tip.rotation.x = .3 * sg;   // the first finger along the frame
    H.thumb.base.rotation.set(.5, .35, .12); H.thumb.mid.rotation.x = .12; H.thumb.tip.rotation.x = .08;   // and the thumb forward, on the other side of it
    const from = V(.036, -.056, .1), dir = V(.16, -.5, 1).normalize(), arm = (r0, r1, a, b, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, b - a, 18, 1, true), m); o.quaternion.setFromUnitVectors(V(0, 1, 0), dir); o.position.copy(from).addScaledVector(dir, (a + b) / 2); m.side = THREE.DoubleSide; g.add(o); };
    arm(.027, .031, -.012, .06, skin); arm(.041, .046, .03, .075, wool); arm(.038, .062, .05, .5, wool);
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.softTex(), color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); fl.scale.setScalar(.34); fl.position.set(0, .016, -.2); g.add(fl); S.flash = fl;
    g.traverse(o => { o.castShadow = false; o.frustumCulled = false; }); g.visible = false; ctx.camera.add(g); return S.model = g;
  }

  // ---- when it can be in his hand -----------------------------------------------------------------------
  function free() {
    const s = soc(), R = s?._req, RT = ctx.emptying?.RITE;
    return ctx.canAct() && !S.busy && !s?.S?.ui && !R?.scene && !s?.S?.seated && !s?.violence?.()?.V?.scene && !RT?.plugs && !G.white?.()?.on && !G.reflex?.() && !G.carrying?.();
  }
  function draw(on = !S.out, quiet = false) {
    if (on === S.out) return; if (on && (!S.have || !free())) return; S.out = on; S.up = 0; S.aimK = null;
    const TP = ctx.emptying?._tp?.();   // he does not watch himself do this from behind
    if (on) { S.third = !!TP?.on; if (TP?.on) { TP.on = false; TP.snap = true; } document.body.classList.add('armed');
      S.torch = ctx.torch; if (S.torch) G.torch(false); hold().visible = true; if (!has('gun-drawn')) { F.add('gun-drawn'); ctx.toast('IT TAKES THE HAND THAT HELD THE LIGHT. — RIGHT BUTTON OR Z'); } }
    else { if (S.third && TP) { TP.on = true; TP.snap = true; } S.third = false; document.body.classList.remove('armed', 'aiming'); if (S.model) S.model.visible = false; if (S.torch && ctx.running) G.torch(true); }
    if (!quiet) ctx.audio?.mechanicalNoise(.09, on ? 1500 : 900, 3, .06, .2);
  }
  const raised = () => S.out && S.up > .75;

  // ---- the radio -------------------------------------------------------------------------------------------
  function buildRadio() {
    if (S.radio || !ctx.zones.home) return; const Z = ctx.zones.home, [x, z] = G.radioAt, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI / 2; Z.group.add(g);
    const wood = ctx.mat(0x5b3a22, .5), dk = ctx.mat(0x2a1c13, .8), cloth = ctx.mat(0x9a8358, 1), brass = ctx.mat(0xa58f5a, .35, { metalness: .7 }), dial = new THREE.MeshStandardMaterial({ color: 0xc9b683, roughness: .5, emissive: 0x5a3d12, emissiveIntensity: .5 });
    const box = (w, h, d, m, X0, y, zz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(X0, y, zz); o.userData.noBatch = true; g.add(o); return o; };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.035, .5, .035, dk, sx * .2, .25, sz * .13); box(.5, .03, .34, dk, 0, .515, 0);              // a stool
    box(.52, .32, .22, wood, 0, .69, 0); box(.54, .02, .24, dk, 0, .86, 0); box(.27, .22, .01, cloth, -.09, .7, .112); box(.15, .12, .008, dial, .145, .75, .112); for (const kx of [.1, .19]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.017, .019, .025, 16), brass); k.rotation.x = Math.PI / 2; k.position.set(kx, .615, .122); g.add(k); }
    const it = { id: 'sergio-radio', type: 'social', object: g, point: V(x + .1, .72, z), radius: 1.9, get prompt() { return S.busy ? '' : has('gun-given') ? '' : S.have ? '[ E ] PUT IT BACK' : '[ E ] SERGIO’S RADIO'; }, run: openRadio };
    Z.interactables.push(it); S.radio = { g, it };
  }
  function openRadio() {
    if (has('gun-given')) return; const offer = soc()?.offerExt; if (!offer) return; const S1 = one('sergio');
    if (S.have) { offer('THE RADIO', '(The back is still off. There is a hole in the shape of it, in the dust.)', [['Put it back.', () => { drop('back'); line('(You wrap it in the vest and slide it behind the speaker. The radio crackles, once, and is quiet.)'); ctx.truth('You put Sergio’s father’s pistol back in the radio.'); }], ['Keep it.', () => {}]], { leave: () => {} }); return; }
    if (!has('gun-found')) {
      offer('SERGIO’S RADIO', '(Warm. It has been on all evening, too low to hear. Every time the floor moves, it crackles.)', [
        ['Take the back off.', () => { F.add('gun-found'); ctx.audio?.mechanicalNoise(.5, 900, 2, .08, 0);
          line('(Two screws, and both have been turned many times. The dry joint is where you thought it was. Next to it, wrapped in a child’s woollen vest with an S sewn on it, there is a pistol. Small, old, looked after.)');
          if (S1) line('SERGIO: (from the table, to his plate) I said I never opened it.'); ctx.after(3, take, 'gun'); }],
        ['Leave it crackling.', () => line('(Dry joint. You could mend it with your eyes shut. You leave it.)')]], { leave: () => {} });
    } else take();
  }
  function take() {
    if (S.have || has('gun-given') || !ctx.canAct()) return;
    soc()?.offerExt?.('IN THE CHILD’S VEST', has('gun-back') ? '(It is where you put it. It is warmer than the radio.)' : '(Calibre 7.65. Two in the magazine. There is room for seven.)', [
      ['Take it.', () => { S.have = true; F.add('gun'); F.delete('gun-back'); hold(); line('(It weighs less than the tuning hammer. It goes into the inside pocket as if the pocket had been cut for it.)'); ctx.toast('R'); ctx.notebook?.thought?.('There is a pistol in Sergio’s radio. There was.');
        const s = one('sergio'); if (s) { ctx.affect(s, { g: .4, f: .5 }, 'You took his father’s pistol out of the radio, and he watched you do it.'); ctx.after(5, () => { if (one('sergio')) line('SERGIO: He left it on the back seat. Next to me. I was six, I thought it was a present.'); }, 'gun'); } }],
      ['Leave it there.', () => { line('(You fold the vest over it again, the S on the outside, the way it was.)'); F.add('gun-left'); const s = one('sergio'); if (s) ctx.affect(s, { t: 1.2 }, 'You found what is in his radio, and put the back on again without a word.'); }]], { leave: () => {} });
  }
  function drop(how) { draw(false, true); S.have = false; F.delete('gun'); F.add('gun-' + how); }

  // giving it to somebody: E on them with it in his hand
  function intercept(item) {
    if (!S.out || item?.type !== 'npc' || S.busy) return false; const k = ctx.keyOf(item); if (k !== 'sergio' && k !== 'remo') return false; S.up = 0;
    const Sg = k === 'sergio';
    soc()?.offerExt?.(Sg ? 'SERGIO' : 'DON REMO', Sg ? '(He has seen what is in your hand. He does not look at it. He looks at the vest pocket of his own cardigan.)' : '(He holds out both hands, together, the way he would for the bread.)', [
      [Sg ? 'Give it back to him.' : 'Give it to him.', () => { drop('given');
        if (Sg) { ctx.affect('sergio', { t: 2.2 }, 'You gave him back his father’s pistol.'); line('SERGIO: (He weighs it.) ' + (S.shots.length ? (S.rounds ? 'One left. (He does not ask where the other one is.)' : 'Empty. Well. Then it’s finished. That’s all I wanted from it, for twenty-nine years.') : 'He could have shot the lock. That’s what I think about. The door opened inwards, he was a mechanic, he had this in the car.')); line('(He puts it in his cardigan. For the rest of the evening that side hangs lower.)'); }
        else { line('DON REMO: It can stay with Him. (He opens the tabernacle, moves the cup to one side, and turns the key on it.) He has looked after worse.' + (S.killed.length ? ' And you? Where shall I put you?' : '')); }
        ctx.truth(Sg ? 'You gave Sergio his father’s pistol back.' : 'There is a pistol in the tabernacle. You gave it to Don Remo.'); }],
      ['Keep it.', () => { line(Sg ? 'SERGIO: No. Right. It’s a good make.' : 'DON REMO: (He keeps his hands out a moment longer, and then uses them to straighten his sleeves.)'); }]], { leave: () => {} });
    return true;
  }

  // ---- in front of people -----------------------------------------------------------------------------------
  // the first time each of them sees it
  const SEES = {
    dario: 'DARIO: (He gets up, comes round the table, and kneels where there is room.) Tell me where to stand. I mean it. Is this all right?', ines: 'INES: Not at the table. (As if it were a wet umbrella.)', sergio: 'SERGIO: That was my father’s.', gabri: 'GABRI: Is it heavy? It looks heavy. Does it — can I just hold it.', walter: 'WALTER: Finger off. Flat along the side. Who taught you?', pino: 'PINO: Okay. (Both his hands are on the table, open.) Okay.', franco: 'FRANCO: That’s for people who can’t stand to be near it.', anna: 'ANNA: (She moves Gabri’s chair a hand’s width to the left, so that she is in front of it, and goes on eating.)', marta: 'MARTA: Your face has gone very simple.', livia: '(Livia puts her hands over her ears, a long time before there is any reason to.)', ottavio: 'OTTAVIO: (He looks at the barrel the way he looks at a mouth.) Say it, then.', remo: 'DON REMO: Not in here. Outside, if you must. No. Not outside either.', widow: 'WIDOW: They all come back with one of those. Put it by the stove, the grip swells.'
  };
  // the first time it is pointed at them
  const AIMED = {
    dario: 'DARIO: Lower. That’s bone. … There.', ines: 'INES: Have you eaten?', sergio: 'SERGIO: Go on, then. (His voice has gone up.) He’d have liked it to get some use.', gabri: 'GABRI: (laughing) No. No. No, hang on, no.', walter: 'WALTER: You’re shutting the wrong eye.', pino: 'PINO: I’ve got a daughter. She’s nine. (A pause.) Ten. She’s ten.', franco: 'FRANCO: Look at me, not at the shirt. You have to look at them, or it goes bad.', anna: 'ANNA: There’s a pan on.', marta: 'MARTA: Stay like that. (She is looking for a pencil.)', livia: '(Livia hums. It is an A. It is a perfect A.)', ottavio: 'OTTAVIO: I won’t hear it, you know. I’ll only see you flinch.', remo: 'DON REMO: Tobia. That is your name, isn’t it? I should like to get it right.', widow: 'WIDOW: Is that you, Aurelio?'
  };
  function shown() {   // it is in his hand, and there are people
    if ((S.hush || 0) > ctx.elapsed) return;
    const p = ctx.anchor.position; for (const n of ctx.present()) { const k = ctx.keyOf(n); if (!k || k === 'primo' || n.fieldFigure || (S.seen.has(k) && (S.said.has('see-' + k) || S.sayT > 0 || ctx.linesBusy()))) continue; const w = n.object.getWorldPosition(V(0, 0, 0)), d = Math.hypot(w.x - p.x, w.z - p.z); if (d > 7) continue;
      if (SEES[k] && S.sayT <= 0 && !ctx.linesBusy()) { S.said.add('see-' + k); line(SEES[k]); S.sayT = 11; }
      if (S.seen.has(k)) return; S.seen.add(k); n.stareUntil = ctx.elapsed + 9;
      ctx.affect(k, ['dario', 'ines'].includes(k) ? { t: .3 } : k === 'franco' ? { g: .3 } : { f: 1, g: .3 }, 'You had a pistol in your hand, in the room, and did not put it away at once.'); return; }
  }

  // ---- aiming, without a crosshair ---------------------------------------------------------------------------
  const _c = V(0, 0, 0), _d = V(0, 0, 0), _w = V(0, 0, 0), ray = new THREE.Raycaster();
  function chest(n, v) { const P = n.rig; if (P?.head) { P.head.getWorldPosition(v); v.y -= .3; } else { n.object.getWorldPosition(v); v.y += 1.15; } return v; }
  function inFront(widen = 0) {
    ctx.camera.getWorldPosition(_c); ctx.camera.getWorldDirection(_d); let best = null, bd = 1e9;
    for (const n of ctx.present()) { if (n === ctx.primo || ctx.keyOf(n) === 'primo' || n.dead) continue; chest(n, _w).sub(_c); const d = _w.length(); if (d > 26 || d > bd) continue; const off = d * Math.sin(_d.angleTo(_w)); if (_d.dot(_w) > 0 && off < .27 + d * (.012 + widen)) { best = n; bd = d; } }
    return best ? { n: best, k: ctx.keyOf(best), d: bd } : null;
  }
  // so near that nothing can be in between but a chair back, or what is on the table, unless his head is behind it as well
  function between(T) { const a = wall(Math.max(.5, T.d - .45)); if (!a || T.d > 4 || !T.n.rig?.head) return a; const d0 = _d.clone(); T.n.rig.head.getWorldPosition(_w); _d.copy(_w).sub(_c); const L = _d.length(); _d.normalize(); const b = wall(Math.max(.5, L - .3)); _d.copy(d0); return b ? a : null; }
  // what is between the two: one ray, once a shot. People, glass, light (a lampshade's beam is a mesh) and what cannot be seen do not stop it
  function wall(far) {
    ray.camera = ctx.camera; ray.set(_c, _d); ray.near = .3; ray.far = far; const own = new Set(ctx.present().map(n => n.object)); let hits = []; try { hits = ray.intersectObjects(ctx.zoneObj.group.children.filter(o => o.visible && !own.has(o)), true); } catch (e) { return null; }
    return hits.find(h => { const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; if (!h.object.isMesh || !m || m.visible === false || m.transparent) return false; for (let o = h.object; o; o = o.parent) if (!o.visible) return false; return true; }) || null;
  }

  function fire() {
    if (!raised() || !free()) return false;
    if (S.rounds <= 0) { ctx.audio?.mechanicalNoise(.04, 2600, 5, .16, .1); if (!S.said.has('empty')) { S.said.add('empty'); line('(A small dry click.)'); } return 'empty'; }
    S.rounds--; S.kick = 1; const n0 = S.shots.length, F0 = fieldHit(), T = F0 || inFront(Math.min(.012, ctx.fear * .012)), stop = T ? between(T) : wall(30), hit = T && !stop ? T : null;
    S.shots.push({ k: hit?.k || null, zone: ctx.zone, t: ctx.elapsed, n: n0 + 1 }); S.at = ctx.elapsed; F.add('gun-fired'); F.add('gun-fired-' + (n0 + 1));
    if (hit?.field) { S.field = null; hit.n.fieldFigure = false; hit.n.walking = false; F.add('gun-field-shot'); }
    bang(); if (stop && !hit) mark(stop); if (hit) down(hit, n0 + 1); else missed(n0 + 1);
    return hit ? hit.k : 'miss';
  }
  function bang() {
    const A = ctx.audio; A?.mechanicalNoise(.05, 3200, .4, .95, 0); A?.mechanicalNoise(.35, 420, .5, .8, 0); A?.mechanicalTone(140, 34, .3, 'sine', .7, 0); if (S.flash) { S.flash.material.opacity = 1; S.flash.material.rotation = Math.random() * 6; } G.flash?.(.09); ctx.shake?.(.5);
    // and then very little, for a while
    G.silence?.(2.6); A?.setMuffle?.(true, .05); ctx.after(1.2, () => ctx.audio?.mechanicalTone(3950, 3910, 9, 'sine', .03, 0), 'gun-ear'); ctx.after(16, () => ctx.audio?.setMuffle?.(false, 14), 'gun-ear'); S.deaf = 1; ctx.scare(.35);
  }
  function mark(h) { const m = new THREE.Mesh(new THREE.CircleGeometry(.018, 12), new THREE.MeshBasicMaterial({ color: 0x070605 })); m.position.copy(h.point).addScaledVector(_d, -.012); const nrm = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : _d.clone().negate(); m.lookAt(m.position.clone().add(nrm)); ctx.zoneObj.group.add(m); }

  // ---- what it does ---------------------------------------------------------------------------------------------
  const DOWN = { ines: '(She sits down first. She has always sat down first. Then she puts one hand on the floor, to find out where it is.)', dario: '(He says: oh. He says it with great interest.)', sergio: '(He looks down at his cardigan as if you had spilt something on it. He starts to say that it is all right.)', gabri: '(He is still laughing. It takes his face a moment to be told.)', walter: '(He nods. He folds from the knees, a tall thing, coming down where it was meant to.)', pino: '(One hand goes to the pocket with the keys. They are the only sound.)', franco: '(He looks at the hole, and then at you, and he is disappointed. It is not clean.)', anna: '(The ladle does not fall. She puts it on the table. Then she lets go of the table.)', marta: '(She turns her head a little, to the light. She would have wanted it from the left.)', livia: '(The A goes on after her, or you think it does.)', ottavio: '(He does not flinch. You do. He was right, he sees it.)', remo: '(He gets one word out. It is not Latin. It is a girl’s name.)', widow: '(She steps aside, as you would for a coffin, or a wardrobe.)' };
  const AFTER = {   // the room without them. Something small, later, that nobody explains
    ines: '(The bowls are on the table, one at each place. All of them are empty.)', gabri: '(The fridge door has been open since this morning. The little light is on.)', anna: '(Upstairs there was always a lamp under one door. The landing is dark. You had not known that you steered by it.)', franco: 'WALTER: I did the meat. (Every slice is eleven millimetres.)', dario: '(On the shelf his recorder is still running. The tape has come off the end. It goes round, tick, tick, and everybody stops talking to let it.)', walter: '(His keys are on their hook. All of them, labelled, in his capitals. The one that says ROAD is worn bright.)', pino: '(Out in the yard the radio in the van is playing. It will play until the battery goes. He had the keys.)', sergio: '(Two people begin to say something funny at the same moment, and look at his chair, and don’t.)', marta: '(On her stand the clay is under its wet cloth. One corner has been lifted. It has all of your face except the mouth.)', livia: '(Ottavio puts one finger on the table and presses, as if there were a key there. He holds it down for a long time.)', ottavio: '(Livia is tearing her notes into strips. She is happy. She keeps looking up, frightened, to see who has noticed.)', remo: '(The church windows are dark. Nobody has explained the candles to anybody. There is a box of them, open, on the step.)', widow: '(Across the road her door is standing open. In this cold. You can see the stove, and it is lit.)'
  };
  // whoever would never forgive it
  const DEAR = { gabri: ['anna', 'ines', 'pino'], anna: ['gabri', 'sergio'], ines: ['walter', 'dario', 'anna'], sergio: ['anna', 'franco'], franco: ['walter', 'sergio'], walter: ['franco', 'ines'], pino: ['gabri', 'anna'], dario: ['marta', 'ines'], marta: ['dario', 'livia'], livia: ['ottavio', 'marta'], ottavio: ['livia'], remo: ['anna', 'livia'], widow: ['ines'] };
  function down({ n, k, field }, which) {
    const w = n.object.getWorldPosition(V(0, 0, 0)), zone = ctx.zone, home = zone === 'home', saw = home ? inHouse().filter(q => q !== k) : [];
    S.busy = true; S.killed.push(k); F.add('gun-killed'); F.add('gun-killed-' + k); ctx.block('gun', true); let told = false; const after = () => { if (told) return; told = true; S.busy = false; field ? (S.reveal = { k, which, saw, zone, p: S.fall?.to.clone() || w }) : aftermath(k, which, saw, zone, field); }; ctx.open('gun', after);   // also if he dies before it is over
    fall(n, k, zone, w); if (home) still(saw, S.fall.to);
    ctx.after(2.4, () => { line(field ? '(He goes down without a sound. The fog closes over the place.)' : S.fall?.prone ? '(He goes down on the forty-third. The rule is still open underneath him.)' : DOWN[k] || '(It is very quick, and it does not look like anything.)'); }, 'gun');
    ctx.after(5.6, () => { ctx.block('gun', false); ctx.close('gun'); after(); }, 'gun');
    ctx.after(.2, () => ctx.splat?.(.4), 'gun');
  }
  // ten seconds of nobody moving. They look at the floor, one after another, then at him; then a chair, and nobody has got up.
  // The house does not go on talking about cards
  function still(who, at) {
    S.hush = ctx.elapsed + 42; ctx.clearLines?.(); document.getElementById('subtitle-wrap')?.classList.remove('visible'); const spot = at.clone().setY(.35);
    for (const q of who) { const m = ctx.person(q); if (!m || m.hunting) continue; const d = .25 + Math.random() * 1.1; m.still = ctx.elapsed + 11; m.stareUntil = 0;
      ctx.after(d, () => { if (!m.dead && !m.walking) m.lookAt = spot; }, 'gun-after'); ctx.after(6.2 + d * 2, () => { if (m.lookAt === spot) { m.lookAt = null; m.stareUntil = ctx.elapsed + 9; } }, 'gun-after'); }
    ctx.after(10.5, () => { ctx.audio?.mechanicalNoise(.32, 310, 3, .22, .3); ctx.audio?.mechanicalNoise(.18, 760, 6, .07, .3); line('(One chair scrapes. They are all sitting down.)'); }, 'gun-after');
  }
  // what is seen is the way there. The pool comes after, and slowly
  // at the table they stay at the table: forward, on to the cloth, with the bowl. Nobody moves them
  function fall(n, k, zone, w) {
    const o = n.object, yaw0 = o.rotation.y, sat = !!n.seated, prone = n.prone || null, grp = ctx.zones[zone].group, was = new Set(grp.children), Z = ctx.zones[zone];
    M9.remove(k, 'shot', { npc: n, body: 'lay', zone, x: w.x, z: w.z }); const pool = grp.children.find(c => !was.has(c) && c.geometry?.type === 'CircleGeometry');
    // back, the way he was not facing; if there is a wall there, whichever way there is not
    const room = (y) => { for (let r = .3; r < 2; r += .3) { const x = w.x - Math.sin(y) * r, z = w.z - Math.cos(y) * r; if (x < Z.bounds.minX + .2 || x > Z.bounds.maxX - .2 || z < Z.bounds.minZ + .2 || z > Z.bounds.maxZ - .2 || (Z.solids || []).some(b => x > b.minX - .12 && x < b.maxX + .12 && z > b.minZ - .12 && z < b.maxZ + .12)) return false; } return true; };
    const yaw = sat ? yaw0 : yaw0 + ([0, .6, -.6, 1.2, -1.2, 1.9, -1.9, Math.PI].find(q => room(yaw0 + q)) ?? 0), f = V(Math.sin(yaw), 0, Math.cos(yaw)), to = sat ? V(w.x, 0, w.z) : V(w.x - f.x * .1, .1, w.z - f.z * .1);
    if (pool) { if (sat) pool.position.set(w.x + f.x * .62, (zone === 'home' && ctx.seats?.topY || .78) + .012, w.z + f.z * .62); else pool.position.set(to.x - f.x * 1.15, .015, to.z - f.z * 1.15); pool.scale.setScalar(.02); }
    const L = Z.interactables, i = L.findIndex(q => q.type === 'look' && q.title === n.name); if (i >= 0) L.splice(i, 1);   // body() below speaks for this one
    n.falling = true; n.slumped = sat; if (prone) { to.set(prone.x, .125, prone.z); pool?.position.set(prone.x + Math.sin(yaw0) * 1.25, .015, prone.z + Math.cos(yaw0) * 1.25); } S.fall = { n, k: 0, o, yaw0, yaw, sat, prone, from: V(w.x, 0, w.z), to, pool, t: 0 };
    n.bodyPose = (P) => { const c = S.fall?.n === n ? S.fall.k : 1;
      if (sat) { P.spine.rotation.x += .52 * c; P.chest.rotation.x += .44 * c; P.head.rotation.set(P.head.rotation.x * (1 - c) + .3 * c, P.head.rotation.y * (1 - c) + 1.05 * c, P.head.rotation.z * (1 - c)); return; }
      const G2 = P.legs, u = n._fold || 0; if (prone) { P.spine.rotation.set(-.05, 0, 0); P.chest.rotation.set(-.08, 0, 0); P.head.rotation.set(-.12, .95 * c * 2.5, 0); const a = c * 2.5; P.arms.forEach((A, j) => { A.sh.rotation.set(-1.4 - (j ? 1.35 : 1) * a, 0, (j ? 1 : -1) * A.sd * .35 * a); A.el.rotation.x = -.35 * a * (j ? 1 : 2.4); }); P.legs.forEach(L => { L.an.rotation.x = 1.1 * a; }); } for (const q of [0, 1]) { G2[q].th.rotation.set(-(1.25 * u + (q ? .62 : .12) * c), 0, (q ? -.1 : .14) * c); G2[q].kn.rotation.x = 2.05 * u + (q ? 1.05 : .2) * c; } };
    falling(0); body(k, zone, to);
  }
  // standing, the knees go first and he is on his heels before he goes back
  function falling(dt) {
    const L = S.fall; if (!L) return; L.t += dt; const o = L.o; o.rotation.order = 'YXZ';
    if (L.sat) { const k = Math.max(0, Math.min(1, (L.t - .55) / .75)); L.k = k * k; o.rotation.set(0, L.yaw, 0); o.position.copy(L.to); if (k >= 1 && !L.down) { L.down = true; ctx.shake?.(.1); ctx.audio?.mechanicalNoise(.12, 900, 2, .16, 0); } }
    else if (L.prone) { const k = Math.min(1, L.t / .55), e = k * k; L.k = e * .4; L.n._fold = .9 * (1 - e); o.rotation.set(1.42 + .1 * e, L.yaw0, .1 * e); o.position.lerpVectors(L.prone, L.to, e); if (k >= 1 && !L.down) { L.down = true; ctx.shake?.(.1); ctx.audio?.mechanicalNoise(.12, 500, 2, .14, 0); } }   // he was on his hands and knees: the hands go
    else { const down = Math.min(1, L.t / .75), k = Math.max(0, Math.min(1, (L.t - .94) / .8)), e = k * k, low = -.5 * down * down; L.k = e; L.n._fold = down * down * (1 - e);
      o.rotation.set(-Math.PI / 2 * e + .22 * L.n._fold, L.yaw0 + (L.yaw - L.yaw0) * down, 0); o.position.lerpVectors(L.from, L.to, e); o.position.y = low + (L.to.y - low) * e; if (k >= 1 && !L.down) { L.down = true; ctx.shake?.(.15); } }
    if (L.pool) L.pool.scale.setScalar(Math.max(.02, Math.min(1, (L.t - 1.6) / 11)) ** .5 * (L.sat ? .42 : 1)); if (L.t > 13) { L.n.falling = false; S.fall = null; }
  }
  // he has opened his eyes on the porch himself. They have not
  function body(k, zone, w) {
    const him = SHE.includes(k) ? 'her' : 'him'; let tries = 0;
    ctx.interactable(zone, { id: 'shot-' + k, type: 'social', object: new THREE.Object3D(), point: V(w.x, .35, w.z), radius: 1.7, get prompt() { return S.busy || tries > 2 ? '' : '[ E ] OPEN YOUR EYES'; }, run: () => {
      tries++; line(tries === 1 ? `(You say it to ${him}, close, the way it was said to you. You wait as long as it took with you. Nothing opens.)` : tries === 2 ? `(You count to thirteen. You have the feeling that ${he(k)} is being polite.)` : `(Somebody has put a folded napkin under ${his(k)} head. You did not hear them come.)`); if (tries === 1) ctx.truth(`You told ${nm(k)} to open ${his(k)} eyes. It only ever works on you.`); } });
  }
  function aftermath(k, which, saw, zone, field) {
    const N = nm(k), T = ctx.truth, dear = (DEAR[k] || []).filter(here), all = Object.keys(DEAR).filter(q => q !== k && here(q) && q !== 'remo' && q !== 'widow');
    ctx.journal({ id: 'shot-' + k, title: which === 1 ? 'An accident' : 'Not an accident', description: which === 1 ? `${N}. I had it in my hand and it went off. I have written that three times now and it is a true sentence. It leaves something out.` : `${N}. The first one I called an accident. I looked for another word for this and there is a perfectly good one.`, kind: 'thought' });
    T(which === 1 ? `You shot ${N}. In the ledger it already had the seconds next to it.` : `You shot ${N} too. The question did not come up.`);
    for (const q of all) { const d = dear.includes(q), s = saw.includes(q); ctx.affect(q, q === 'dario' ? { t: 1.6 } : d ? { g: s ? 3.2 : 2.2, f: .8 } : { f: s ? 1.6 : .9, g: .5 }, `You shot ${N}${s ? ', and it was in front of them' : ''}.`); }
    // they do not call anybody. They make room for it
    const wash = () => { const w = one('ines', 'anna', 'livia'); if (!w) return; line(w === 'ines' ? 'INES: Warm water. Give me your hands. It comes off if you don’t rub.' : w === 'anna' ? 'ANNA: (She has filled the basin and is standing next to it with the towel over her arm. She does not look at you, and she does not go away.)' : '(Livia holds the towel out to you at the full length of her arm.)'); if (one('dario')) line('DARIO: How long was it, after? Before you heard anything. Roughly.'); if (one('anna') && w !== 'anna') line(k === 'gabri' ? '(Anna has laid his place. She has cut the meat up small. She goes on cutting.)' : `(Anna lays ${his(k)} place. The bowl, the spoon on the right, the bread on the rim. She fills it.)`); };
    if (zone === 'home') ctx.after(9.4, wash, 'gun-after'); else S.wash = wash;
    S.after = { k, at: ctx.elapsed + rnd(170, 230) };
    // and one of them does not
    const v = dear.find(q => q !== 'dario' && q !== 'livia' && q !== 'ottavio'); if (v) ctx.after(rnd(150, 210), () => { if (here(v) && ctx.running) soc()?.clickExt?.(v, `You shot ${N}.`); }, 'gun-dear');
    if (field === 'seen') ctx.after(.3, () => line('(It is not him. It was never going to be him. It is Pino, with a bag, in a jacket that is too big for him, because it is cold.)'), 'gun-after');
    if (S.rounds === 1) S.asks = ctx.elapsed + rnd(260, 340);
    // the first was an accident. After the second they finish what is in their bowls, and get up
    if (which === 2) S.due = ctx.elapsed + (zone === 'home' ? 16 : 5);
  }
  function reckon() {
    if (!S.due || ctx.elapsed < S.due || ctx.zone !== 'home' || S.busy || !ctx.canAct?.()) return; const K = S.killed.map(nm);
    if (ctx.emptying?.surround?.({ id: 'shot', title: 'Two Rounds', small: 'ENDING · THE PISTOL', copy: `${K.join(' and ')}. Nobody telephoned anybody. They washed the bowls, and dried them, and then they came and stood round you, and there were so many hands that you could not have said whose any of them were. It did not take long and it was not done in anger. Afterwards somebody opened a window, because of the smell of powder, and shut it again, because of the cold.`, voice: 'It was with the child. That was the whole trouble with it.', ledger: [`You shot ${K.join(', and then ')}.`, 'There were two rounds. Somebody had counted.', 'What would have stopped it: leaving it in the radio.'] })) { S.due = 0; S.hush = ctx.elapsed + 26; } else S.due = ctx.elapsed + 6;
  }
  // whoever it was in the fog, he does not know until he is standing over him
  function reveal(seen) { const Q = S.reveal; S.reveal = null; aftermath(Q.k, Q.which, Q.saw, Q.zone, seen ? 'seen' : 'left'); if (!seen) ctx.truth('You shot a man in a field in the fog, and did not walk over to see who it was.'); }
  function missed(which) {
    const home = ctx.zone === 'home'; if (home) { for (const k of inHouse()) ctx.affect(k, k === 'dario' ? { t: .8 } : { f: 1.4, g: .8 }, 'You fired a pistol inside the house.'); const w = one('ines', 'anna', 'walter');
      ctx.after(4, () => { line(w === 'ines' ? 'INES: (into the quiet) Well. Now we know what that sounds like.' : w === 'anna' ? 'ANNA: (She is picking plaster out of the soup, piece by piece, and putting it on the edge of the plate.)' : w ? 'WALTER: That’s a supporting wall.' : '(The plaster goes on falling for some time.)'); }, 'gun-after'); }
    else ctx.after(3.5, () => line('(The fog takes it. It does not even give back the echo.)'), 'gun-after');
    ctx.truth(which === 1 ? 'You fired once, at the fog. It is still one less.' : 'The last one went into nothing.'); if (S.rounds === 1) S.asks = ctx.elapsed + rnd(260, 340);
  }

  // ---- the second round: somebody asks for it -------------------------------------------------------------------
  const ASKS = { walter: 'WALTER: There’s one left. I counted. (He is folding his napkin into four.) I’m not asking you to. I’m only telling you where I’ll be. By the van. I’ll have my back to you, it’s easier.', dario: 'DARIO: You have one more. You don’t have to say anything. I’ll be outside, by the van, I’ll be listening. That’s all it is. Somebody listening.', sergio: 'SERGIO: Funny thing, there’s one left and I’m the only one here it belongs to. I’ll be by the van. If you were passing.' };
  function ask() {
    const k = ['walter', 'dario', 'sergio'].find(q => q !== S.killed[0] && inHouse().includes(q) && !taken(q)); S.asks = null; if (!k || !S.have) return; const n = ctx.person(k); if (!n || n.hunting || n.walking) return;
    F.add('gun-asked'); line(ASKS[k]); S.wait = { k, n, stage: 'going', at: ctx.elapsed, until: 0 }; ctx.truth(`${nm(k)} counted your rounds, and told you where ${he(k)} would be.`);
  }
  // somebody else is moving him: a grudge, a hunt, the ditch, the floor, another death. Then he is theirs, and this is over
  function taken(k) { const n = ctx.person(k), RT = ctx.emptying?.RITE, r = soc()?._req; return !n || n.hunting || !!X()?.motive(k)?.alive || JSON.stringify(RT?.ditch?.phase !== 'done' && RT?.ditch?.who || '').includes(k) || (RT?.hospital && RT.hospital.k === k && RT.hospital.phase !== 'reported' && RT.hospital.phase !== 'done') || !!r?.feud && (r.feud.a === k || r.feud.b === k) || !!G.playing?.(); }
  function waiting() {
    const W = S.wait; if (!W) return; if (!here(W.k) || (W.stage !== 'back' && taken(W.k))) { S.wait = null; return; }
    // he goes out while Tobia is not looking: the next time there is a road, he is on it
    if (W.stage === 'going' && ctx.zone === 'road') { const [x, z, yaw] = G.vanAt; ctx.sendTo(W.k, 'road', x, z, yaw); W.stage = 'there'; W.until = ctx.elapsed + 150; }
    else if (W.stage === 'going' && ctx.elapsed - W.at > 420) S.wait = null;
    else if (W.stage === 'there') { const p = ctx.anchor.position, o = W.n.object.position; W.n.posed = false; if (ctx.zone === 'road' && !W.near && Math.hypot(p.x - o.x, p.z - o.z) < 4) { W.near = true; line(W.k === 'walter' ? 'WALTER: (without turning round) Mind the ice.' : W.k === 'dario' ? 'DARIO: (without turning round) Don’t tell me when.' : 'SERGIO: (without turning round) I had a joke for this.'); }
      if (ctx.elapsed > W.until && (ctx.zone !== 'road' || Math.hypot(p.x - o.x, p.z - o.z) > 9)) { ctx.returnHome(W.n); W.stage = 'back'; W.at = ctx.elapsed; } }
    else if (W.stage === 'back' && ctx.zone === 'home' && ctx.quiet()) { S.wait = null; F.add('gun-refused'); ctx.affect(W.k, { t: 1, f: -.5 }, 'He waited for you by the van, and you let him get cold.'); line(W.k === 'walter' ? 'WALTER: Cold out. (He puts his hands round a cup. It is a while before he drinks from it.)' : W.k === 'dario' ? 'DARIO: I heard you not do it. It was very clear.' : 'SERGIO: Nobody passing, then. (He sits down, and eats everything that is put in front of him.)'); }
  }

  // ---- the man in the black jacket, crossing the field ------------------------------------------------------------
  // the only time he is seen. He has the bag in one hand. It is Pino, going home
  function field(dt) {
    let Q = S.field;
    if (!Q) {
      if (!S.have || S.rounds < 1 || has('gun-field') || !has('jacket-missing') || has('jacket-back') || ctx.zone !== 'road' || !ctx.quiet() || !free() || !here('pino') || has('pino-gone') || ctx.elapsed - (S.roadAt ?? 1e9) < 12) return;
      const n = ctx.person('pino'); if (!n || n.hunting || n.walking || soc()?._req?.motives?.pino?.alive) return;
      const p = ctx.anchor.position, way = G.fieldPath(p); if (!way) return; const [x0, z0, x1, z1] = way; F.add('gun-field'); ctx.sendTo('pino', 'road', x0, z0, Math.atan2(x1 - x0, z1 - z0)); Q = S.field = { n, x0, z0, x1, z1, t: 0, dress: jacket(n) }; const i = ctx.zones.road.interactables.indexOf(n); if (i >= 0) ctx.zones.road.interactables.splice(i, 1); n.fieldFigure = true;
      ctx.audio?.mechanicalNoise(.5, 500, .8, .05, .4); line('(Steps, out on the hard ground. They are not yours: you are standing still.)'); ctx.notebook?.thought?.('Black leather, in the fog, going away. I called him. He walked a little faster.');
    }
    if (!here('pino')) { S.field = null; return; }
    Q.t += dt; const L = Math.hypot(Q.x1 - Q.x0, Q.z1 - Q.z0), k = Math.min(1, Q.t * .95 / L); Q.n.object.visible = true; Q.n.walking = true;
    if (!ctx.walk) return; ctx.walk(Q.n, Q.x1, Q.z1, .95, dt, true);
    const near = Math.hypot(Q.n.object.position.x - ctx.anchor.position.x, Q.n.object.position.z - ctx.anchor.position.z) < 5; if (near && !Q.met) { Q.met = true; line('(It is Pino.)'); line('PINO: Christ. Don’t — Christ. I thought you were him.'); F.add('gun-met-pino'); Q.t = L / .95 - 7; }
    if (k >= 1 || ctx.zone !== 'road') { const n = Q.n; S.field = null; n.walking = false; n.fieldFigure = false; Q.dress(); ctx.returnHome(n); F.add('gun-let-go'); S.pino = ctx.elapsed + 40; }
  }
  function fieldHit() { const Q = S.field; if (!Q) return null; ctx.camera.getWorldPosition(_c); ctx.camera.getWorldDirection(_d); chest(Q.n, _w).sub(_c); const d = _w.length(), off = d * Math.sin(_d.angleTo(_w)); if (_d.dot(_w) <= 0 || off > .35 + d * .03) return null; return { n: Q.n, k: 'pino', d, field: true }; }
// the leather over what he had on, and a bag in his hand; both come off again when he is home
  function jacket(n) {
    const P = n.rig, was = ['garment', 'shirt', 'belly', 'sleeves', 'chestMesh', 'jacketMesh', 'layer', 'trousers', 'handMesh', 'bareArms', 'collarMats', 'lapelMat', 'quiet'].map(q => [q, P[q]]), old = (P.garment || []).map(o => [o, o.parent]);
    if (P.dress) { const M = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), legs = P.trousers?.material; P.garment = [...P.garment]; P.dress('leather', { top: M(0x12100f, .4), face: M(0x1c1a18, .34), steel: M(0xa8a69e, .3) }); if (legs && P.trousers) P.trousers.material = legs; }
    const bag = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ color: 0x2a2f33, roughness: .9 }), b = new THREE.Mesh(new THREE.CapsuleGeometry(.13, .3, 4, 10), cloth), h = new THREE.Mesh(new THREE.TorusGeometry(.1, .009, 6, 14, Math.PI), cloth); b.rotation.x = Math.PI / 2; b.position.y = -.32; h.rotation.y = Math.PI / 2; h.position.y = -.2; h.scale.y = 1.3; bag.add(b, h); P.arms?.[1]?.wr?.add(bag);
    return () => { bag.removeFromParent(); if (P.dress) { (P.garment || []).forEach(o => o.removeFromParent()); for (const [q, v] of was) P[q] = v; old.forEach(([o, p]) => p?.add(o)); } };
  }

  // ---- half his hearing ----------------------------------------------------------------------------------------------
  // what is said to him, with holes in it: a dash where a word was. Never what is in brackets, a question he may have to answer,
  // a place or a thing he is being sent to, or his own voice, which he hears from inside
  const NEED = /\b(ditch|poplar|church|altar|cellar|hatch|platter|road|van|keys?|ledger|shrine|lane|canal|barn|slaughter|abattoir|dark ?room|candles?|widow|earplugs|don remo|butcher|door|stairs|porch)\b/i;
  function heard(text, who = '') {
    if (!S.deaf || typeof text !== 'string' || /^(tobia|you)$/i.test(who.trim())) return text; const near = Math.max(0, 1 - (ctx.elapsed - S.at) / 300), p = .06 + .14 * near; let gap = false;
    return text.split(/(\([^)]*\)|[^.!?…()]*[.!?…]+)/).map(s => { if (!s || s[0] === '(' || s.includes('?') || NEED.test(s)) return s;
      return s.split(/(\s+)/).map(w => { if (!/[a-zà-ù]{2}/i.test(w)) return w; if (!gap && Math.random() < p) { gap = true; return w.replace(/[A-Za-zÀ-ÿ’'-]+/, '—'); } gap = false; return w; }).join(''); }).join('');
  }

  // ---- frame ------------------------------------------------------------------------------------------------------------
  S.sayT = 0;
  function tick(dt) { reckon();   // the clock is ctx.elapsed, the one everything here is written down in: the loop's own runs ahead of it
    const t = ctx.elapsed;
    if (!ctx.running) { if (S.out) draw(false, true); return; }
    if (has('primo-gone') && !S.radio) buildRadio();
    if (S.sayT > 0) S.sayT -= dt;
    if (S.out && ctx.emptying?._tp?.()?.on) draw(false);   // V: he puts it away
    if (S.out) {
      const ok = free() || S.busy, want = ok && !S.busy && (ctx.keys.has('KeyZ') || G.rightMouse()) ? 1 : 0; if (!ok && !ctx.canAct() && !S.busy) { draw(false, true); return; }
      S.up += (want - S.up) * Math.min(1, dt * 7); S.kick = Math.max(0, S.kick - dt * 4.5); if (S.flash) S.flash.material.opacity = Math.max(0, S.flash.material.opacity - dt * 16);
      const m = hold(), u = S.up * S.up * (3 - 2 * S.up), f = .0025 + ctx.fear * .011, K = S.kick * S.kick, sx = (Math.sin(t * 2.1) + Math.sin(t * 13.7) * .35) * f, sy = (Math.sin(t * 2.9 + 1) + Math.sin(t * 17.3) * .35) * f;
      m.visible = true; m.position.set(.15 - u * .145 + sx * u, -.158 + u * .09 + Math.sin(t * 1.4) * .003 + sy * u + K * .03, -.38 - u * .03 + K * .06); m.rotation.set(-.24 + u * .24 + sy * 1.6 * u + K * .45, .1 - u * .1 + sx * 1.6 * u, .1 - u * .1);
      document.body.classList.toggle('aiming', u > .5); shown(); if (raised()) { S.aimT -= dt; if (S.aimT <= 0) { S.aimT = .15; const A = S.field ? null : inFront(); if (A && A.d < 9) { A.n.stareUntil = t + 3; if (A.k === S.aimK) S.aimN = (S.aimN || 0) + 1; else { S.aimK = A.k; S.aimN = 0; } if (S.aimN === 5 && !S.said.has('aim-' + A.k)) { S.said.add('aim-' + A.k); if (AIMED[A.k]) line(AIMED[A.k]); S.sayT = 6; ctx.affect(A.k, A.k === 'dario' ? { t: .6 } : { f: 1.4, g: 1 }, 'You pointed a pistol at them.'); ctx.truth(`You pointed it at ${nm(A.k)}, and ${he(A.k)} spoke to you, and you listened.`); } } else S.aimK = null; } }
    }
    falling(dt); waiting(); field(dt);
    if (S.reveal && !S.busy && Math.hypot(S.reveal.p.x - ctx.anchor.position.x, S.reveal.p.z - ctx.anchor.position.z) < 2.8) reveal(true);
    if (S.asks && t > S.asks && ctx.zone === 'home' && ctx.quiet()) ask();
    if (S.wash && ctx.zone === 'home' && ctx.quiet()) { const w = S.wash; S.wash = null; ctx.after(4, w, 'gun-after'); }
    if (S.after && t > S.after.at && ctx.zone === (['remo', 'widow'].includes(S.after.k) ? 'road' : 'home') && ctx.quiet()) { const k = S.after.k; S.after = null; if (AFTER[k] && (k !== 'franco' || here('walter')) && (k !== 'livia' || here('ottavio')) && (k !== 'ottavio' || here('livia'))) ctx.ambient(AFTER[k]); }
    if (S.pino && t > S.pino && ctx.zone === 'home' && ctx.quiet() && one('pino')) { S.pino = null; line('PINO: I got as far as the shrine. (His shoes are wet to the ankle.) Ines lent me his jacket. It was cold. ' + (has('gun-met-pino') ? 'You had something in your hand.' : 'Was that you, calling?')); }
  }
  return { S, tick, intercept, heard, fire, draw, free, get raised() { return raised(); }, get out() { return S.out; }, get hush() { return (S.hush || 0) > ctx.elapsed && ctx.zone === 'home'; }, take: () => { S.have = true; F.add('gun'); F.add('gun-found'); hold(); },
    key(code) { if (code !== 'KeyR' || !S.have || (!S.out && !free())) return false; draw(); return true; },
    onEnterZone(z) { if (S.reveal && z !== 'road') reveal(false); S.roadAt = z === 'road' ? ctx.elapsed : null; S.aimK = null; }, comeTo() { S.busy = false; S.hush = 0; draw(false, true); S.torch = false; if (S.field) { const Q = S.field; S.field = null; Q.n.walking = false; Q.dress(); ctx.returnHome(Q.n); } },
    ledger: () => [has('gun-found') && !S.shots.length && ['opened the radio', '—'], ...S.shots.map((s, i) => [s.k ? `${i ? 'and' : ''} ${nm(s.k)}. ${i ? 'on purpose' : 'it went off'}`.trim() : 'fired. nobody', i ? '1 s' : '3 s'])].filter(Boolean) };
}
