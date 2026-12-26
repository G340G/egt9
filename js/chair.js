// =============================================================================
// EPISTASSI — HIS CHAIR (egt9)
// The place at the head of the table. When Il Primo has gone Tobia may sit in it, and from there he can see who has been sat
// next to whom; and they are waiting to be told. He moves one of them and it works: the pair he parts stops, the house is
// quieter, everybody sleeps better. That is the trap. Nothing ever asks him to sit down, and the night can be finished
// without it. The third time he has not opened his mouth yet, and they are already getting up.
//
//   PAIRS      who should not be beside whom, and who does better there. Side by side it grows, parted it goes out
//   sit()      from his place (primo.js): the view down the table, and what he can say
// =============================================================================
const SHE = ['ines', 'anna', 'marta', 'livia'];
export function createChair(ctx, G) {
  const F = ctx.flags, S = { on: false, n: 0, calm: new Set(), fed: new Map(), moving: 0, last: '', got: 0 };
  const X = () => ctx.society?.ext, nm = (k) => X()?.nm(k) || k, his = (k) => SHE.includes(k) ? 'her' : 'his', he = (k) => SHE.includes(k) ? 'she' : 'he', cap = (s) => s[0].toUpperCase() + s.slice(1), line = (t) => ctx.line(t, 3);
  // [what is to be seen of it from the head of the table, the one who would act on it]
  const PAIRS = {
    'walter+pino': ['Walter is measuring the distance between Pino’s plate and his own with his thumb', 'walter'], 'franco+dario': ['Franco cuts Dario’s bread for him, very small, and Dario says thank you each time', 'franco'],
    'gabri+marta': ['Marta is looking at Gabri’s jaw, and Gabri has stopped chewing', 'gabri'], 'dario+ines': ['Dario moves Ines’s glass every time she puts it down', 'dario'], 'franco+ines': ['Franco has his elbow where Ines’s would go', 'franco'],
    'ottavio+livia': ['Livia turns her face away whenever Ottavio looks for her mouth', null], 'anna+ines': ['Anna and Ines are both holding the ladle', null], 'sergio+pino': ['Sergio asks Pino what time he is leaving. Pino has a key in his fist', null], 'marta+livia': ['Marta is talking for Livia. Livia lets her', null]
  };
  const pid = (a, b) => PAIRS[a + '+' + b] ? a + '+' + b : PAIRS[b + '+' + a] ? b + '+' + a : null;
  const at = () => (X()?.present?.() || []).filter(p => p.key !== 'primo' && p.npc.seated && ctx.mortality.here(p.key) && !p.npc.hunting && !p.npc.dead && Math.abs(p.npc.object.position.x - ctx.seats.top[0]) < 1.3 && Math.abs(p.npc.object.position.z - ctx.seats.top[1]) < 3.1).map(p => ({ k: p.key, n: p.npc, x: p.npc.object.position.x, z: p.npc.object.position.z }));
  const beside = (a, b) => { const dz = Math.abs(a.z - b.z), same = Math.abs(a.x - b.x) < .6; return same ? dz < 1.05 : dz < .4 && Math.abs(a.x - b.x) < 2.3; };
  function read() {   // the pairs that matter, as they are sitting now
    const L = at(), near = [], far = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const id = pid(L[i].k, L[j].k); if (!id) continue; (beside(L[i], L[j]) ? near : far).push([id, L[i], L[j]]); } return { L, near, far };
  }
  function seat() { const T = ctx.seats; return S.seat || (S.seat = { id: 'north0', side: 'north', k: 0, x: T.north[0], z: T.north[1], face: [0, 1], entry: { prompt: '' } }); }
  function sit() {
    if (!ctx.seats || !ctx.canAct()) return false; const N = ctx.seats.north; if (ctx.present().some(n => !n.dead && Math.hypot(n.object.position.x - N[0], n.object.position.z - N[1]) < .6)) return false; X().sitAt(seat()); S.on = true; S.n++; S.got = 0;
    { const T = ctx.seats, tp = ctx.emptying?._tp?.(), V = (x, y, z) => new ctx.THREE.Vector3(x, y, z); if (tp?.on) S.shot = tp.shot = { pos: V(T.north[0] + .5, 1.74, T.north[1] - 1.05), look: V(T.top[0], .86, T.top[1] + .5), fov: 50, hide: false }; }   // down the table, over his shoulder
    ctx.after(1.6, () => { if (S.on) S.n >= 3 && S.moved ? unasked() : ask(); }, 'chair'); return true;
  }
  // whom to swap with, so that `b` ends up far from `a` (or, near, beside `a`)
  function other(R, a, b, want) {
    const ok = R.L.filter(q => q !== a && q !== b && (want ? beside(q, a) : !beside(q, a) && !beside(q, b))); const bad = (q) => R.L.filter(p => p !== q && p !== b && beside(p, b) && pid(p.k, q.k)).length; return ok.sort((p, q) => bad(p) - bad(q))[0] || null;
  }
  function ask() {
    const R = read(), O = [], seen = R.near.slice(0, 2);
    for (const [id, a, b] of seen) { const c = other(R, a, b, false); if (c) O.push([`“${nm(b.k)}. Change with ${nm(c.k)}.”`, () => move(b.k, c.k, id, true)]); }
    const f = R.far.filter(([id]) => PAIRS[id][1]).sort(() => Math.random() - .5)[0]; if (f && O.length < 3) { const [id, a, b] = f, c = other(R, a, b, true); if (c) O.push([`“${nm(b.k)}, sit by ${nm(a.k)}.”`, () => move(b.k, c.k, id, false)]); }
    O.push(['Say nothing.', () => { line('(You say nothing. They wait for a while longer, and then somebody reaches for the salt.)'); }]); O.push(['Get up.', () => up()]);
    const see = seen.length ? seen.map(([id]) => PAIRS[id][0] + '.').join(' ') : 'Everybody has their spoon in their hand. Nobody has started.';
    ctx.offer('HIS CHAIR', `(${S.n === 1 ? 'From here the whole table is in front of you, and you can see the join between every one of them and the next. ' : ''}${see})`, O, { leave: () => {} });
  }
  // the third time nobody waits for him to speak
  function unasked() {
    const R = read(), p = R.near[0]; if (!p) return ask(); const [id, a, b] = p, c = other(R, a, b, false); if (!c) return ask();
    line(`(You have not said anything yet. You were only looking at ${nm(b.k)}. ${cap(he(b.k))} is already getting up.)`); ctx.after(1.5, () => move(b.k, c.k, id, true, true), 'chair'); F.add('chair-unasked'); ctx.truth('You looked at one of them, and they changed places.');
  }
  function move(b, c, id, part, silent = false) {
    if (!X().swapSeats(b, c)) { line('(They look at you as if you had said it in another language, and stay where they are.)'); return; }
    S.moving = ctx.elapsed; S.moved = (S.moved || 0) + 1; F.add('seated-them'); if (S.moved > 1) F.add('seated-them-2'); const [p, q] = id.split('+'); ctx.audio?.mechanicalNoise(.3, 480, .9, .05, 0);
    if (!silent) line(S.moved === 1 ? `(${nm(b)} gets up at once, with ${his(b)} bowl. So does ${nm(c)}. It had not occurred to you that they would.)` : `(${nm(b)} and ${nm(c)} change places. They do not take their bowls. Each of them goes on eating the other’s.)`);
    if (part) { S.calm.add(id); S.fed.delete(id); G.calm(p, q); X().calmPair(p, q); ctx.after(9, () => { line(['(It is quieter. The spoons start, and nobody is counting anybody’s. You did that.)', '(Somebody laughs, at the far end, at nothing much. You have not heard that in this house. You have not got up yet.)', '(They eat. They all lift their spoons a little after you look at them.)'][Math.min(2, S.moved - 1)]); ctx.scare(-.25); X().easeHouse(.3); }, 'chair-after'); }
    else { S.calm.delete(id); S.fed.set(id, ctx.elapsed); ctx.after(9, () => line(`(${PAIRS[id][0]}. You put them there.)`), 'chair-after'); }
    for (const w of ctx.present()) { const k = ctx.keyOf(w); ctx.affect(k, k === 'dario' ? { g: .9 } : { t: .25, f: .2 }, 'You told people where to sit, from his chair.'); } ctx.truth(part ? `You sat in his chair and moved ${nm(b)} away from ${nm(p === b ? q : p)}.` : `You sat in his chair and put ${nm(p)} next to ${nm(q)}.`);
  }
  function up() { if (S.on && ctx.society?.seated === S.seat) ctx.society.standExt(); S.on = false; ctx.cancel('chair'); }
  const unlens = () => { const tp = ctx.emptying?._tp?.(); if (S.shot && tp?.shot === S.shot) { tp.shot = null; tp.snap = true; } S.shot = null; };
  let acc = 0;
  function tick(dt) {
    if (S.shot && (!ctx.canAct() || ctx.emptying?.RITE?.plugs)) unlens();   // something else wants the picture
    if (S.on && ctx.society?.seated !== S.seat) { S.on = false; unlens(); ctx.cancel('chair'); if (S.moved && !S.told) { S.told = true; line('(When you stand up, the talk stops. When you have gone a few steps, it goes on.)'); } }
    acc += dt; if (acc < 1) return; acc = 0; if (!ctx.running || !S.fed.size || ctx.zone !== 'home') return;
    // what he put side by side goes on by itself
    for (const [id, t] of S.fed) { if (ctx.elapsed - t < 70 || !ctx.quiet()) continue; const [a, b] = id.split('+'), A = PAIRS[id][1]; if (!ctx.mortality.here(a) || !ctx.mortality.here(b)) { S.fed.delete(id); continue; } if (X().feedPair(A, A === a ? b : a, 'you putting the two of them side by side')) { S.fed.delete(id); F.add('feud-fed'); line(`(${nm(A)} is not eating. ${nm(A)} is looking at ${nm(A === a ? b : a)}’s hands.)`); } return; }
  }
  return { S, sit, up, tick, read, PAIRS, calmed: (a, b) => S.calm.has(pid(a, b)), comeTo() { ctx.cancel('chair'); ctx.cancel('chair-after'); unlens(); S.on = false; }, onGone(k) { for (const id of S.fed.keys()) if (id.split('+').includes(k)) S.fed.delete(id); },
    ledger: () => S.moved ? [['said who sits by whom. they moved', S.moved === 1 ? 'once' : S.moved + ' times']] : [] };
}
