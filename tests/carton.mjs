// EPISTASSI — the milk that cannot be put down, and his chair (egt9).   npm run test:carton
import { open, quit, args } from './harness.mjs';
let bad = 0; const say = (ok, t, d = '') => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${t}${d ? '  ' + d : ''}`); };
const want = (n) => !args.part || args.part === n, jobs = [];
const near = (G) => G.ev(() => { const E = window.__epi, T = E.storyRef.tableSeats; E.playerAnchor.position.set(T.top[0] + 2.1, 0, T.top[1] + 1.6); E.look.yaw = Math.PI / 2; });
const clean = (G, t) => say(!G.errs.length, t + ': no script errors', G.errs.slice(0, 2).join(' | '));
// the whole round, answered one way or another: it always ends, and then Il Primo gets up
async function round(name, prefer, check) {
  const G = await open(); await G.ev(() => { window.__t.jump('night'); window.__t.home(); }); await G.run(3); await near(G);
  const on = await G.until(() => window.__epi.carton().S.on, { max: 420, step: 1 }); say(on, `${name}: it goes round the table`); if (!on) { console.log(await G.ev(() => JSON.stringify([window.__epi.carton().S.done, window.__epi.ctx.canAct()]))); return G.close(); }
  await near(G); const t0 = await G.ev(() => window.__epi.ctx.elapsed), over = await G.until(() => window.__epi.carton().S.done, { max: 240, step: .5, prefer });
  const r = await G.ev(() => { const S = window.__epi.carton().S; return { loser: S.loser, used: S.used, at: S.at, t: window.__epi.ctx.elapsed, blood: window.__epi.storyFlags.has('milk-blood'), shot: !!window.__epi.emptying().TP.shot }; });
  say(over && r.used === 12 && !!r.loser, `${name}: it runs out on somebody`, `${r.loser}, ${Math.round(r.t - t0)} s`); say(r.blood && !r.shot, `${name}: the drop has gone round the lid, and the picture is his again`);
  say(await G.until(() => window.__epi.emptying().RITE.gameDone === 'milk', { max: 40 }), `${name}: and that is all the evening’s business`); await check?.(G, r); if (name === 'accusing') say(await G.ev(() => window.__epi.carton().S.called === 'livia'), 'and he can say which of them did not drink'); clean(G, name); await G.close();
}
if (want('long')) jobs.push(() => round('long mouthfuls', 'long one', async (G) => { say(await G.until(() => !!window.__epi.emptying().primo._P.scene, { max: 200, step: 1 }), 'and after a while Il Primo stands up'); }));
if (want('fake')) jobs.push(() => round('pretending', 'pretend'));
if (want('accuse')) jobs.push(() => round('accusing', 'didn'));
if (want('earth')) jobs.push(async () => {   // in his hand: nobody takes it, it will not stand, the earth takes it
  const G = await open(); await G.ev(() => { window.__t.jump('without'); window.__t.home(); const S = window.__epi.carton().S; S.done = true; S.endAt = 0; S.at = 'tobia'; S.heldAt = 0; }); await G.run(3);
  say(await G.ev(() => !window.__epi.carton().S.mesh?.visible), 'it is inside his coat: nobody walks about with it'); await G.ev(() => { const S = window.__epi.carton().S; S.outUntil = window.__epi.ctx.elapsed + 3; }); await G.run(1); say(await G.ev(() => { const S = window.__epi.carton().S; return !!S.mesh?.visible && !!S.mesh.parent; }), 'and in his hand when it is wanted'); await G.run(3);
  const ask = async (k) => { const v = await G.ev((k) => { const E = window.__epi, n = E.ctx.person(k); return E.carton().intercept(n); }, k); await G.run(1); return v; };
  const T = []; for (const k of ['franco', 'anna', 'walter', 'gabri', 'pino']) T.push(await ask(k)); say(T.join() === 'true,true,true,true,false', 'four of them say no, and then people can be talked to again', T.join()); say(!(await ask('franco')), 'nobody is asked twice');
  const put = await G.ev(() => { const it = window.__epi.zones.home.interactables.find(i => i.id === 'milk-kitchen'); const p = it.prompt; it.run(); return [p, it.off(), window.__epi.carton().S.at]; }); say(/PUT IT DOWN/.test(put[0]) && put[1] && put[2] === 'tobia', 'the kitchen board: it rolls to the edge, and he has it again');
  await G.ev(() => window.__epi.enterZone('road', [-42, 0, -52])); await G.run(3); await G.until(() => window.__t.free(), { max: 30 });
  const n = await G.ev(() => window.__epi.carton().S.planted.length); say(n === 13, 'thirteen at the ditch', String(n));
  await G.ev(() => { const it = window.__epi.zones.road.interactables.find(i => i.id === 'milk-earth'); window.__epi.playerAnchor.position.set(it.point.x, 0, it.point.z + 1.4); it.run(); }); await G.run(18);
  const e = await G.ev(() => ({ n: window.__epi.carton().S.planted.length, at: window.__epi.carton().S.at, f: window.__epi.storyFlags.has('milk-staked'), free: window.__t.free(), l: window.__epi.carton().ledger().length })); say(e.n === 14 && !e.at && e.f && e.l === 1, 'and his is the fourteenth', JSON.stringify(e)); clean(G, 'the earth'); await G.close(); });
if (want('floor')) jobs.push(async () => {   // it was in the hand of somebody who is no longer there
  const G = await open(); await G.ev(() => { window.__t.jump('without'); window.__t.home(); const S = window.__epi.carton().S; S.done = true; S.endAt = 0; S.at = 'franco'; S.heldAt = 0; }); await G.run(2);
  await G.ev(() => window.__epi.mortality.remove('franco', 'dead', { fate: 'dead' })); await G.run(2);
  const f = await G.ev(() => { const it = window.__epi.zones.home.interactables.find(i => i.id === 'milk-floor'); if (!it) return null; it.run(); return window.__epi.carton().S.at; }); say(f === 'tobia', 'when he is gone it is on the floor, and can be picked up', String(f)); clean(G, 'the floor'); await G.close(); });
if (want('chair')) jobs.push(async () => {
  const G = await open(); await G.ev(() => { window.__t.jump('without'); window.__t.home(); window.__epi.carton().S.done = true; }); await G.run(4); await G.until(() => window.__epi.ctx.quiet(), { max: 60 });
  const where = () => G.ev(() => { const o = {}; for (const n of window.__epi.ctx.present()) { const p = n.object.position; o[window.__epi.ctx.keyOf(n)] = [+p.x.toFixed(2), +p.z.toFixed(2), !!n.seated]; } return o; }); const a = await where();
  await G.ev(() => { const S = window.__epi.confide().S; S.at['dario>franco'] = 1e9; window.__epi.society().S.between['franco>dario'] = 3; });
  const sat = await G.ev(() => { window.__epi.storyFlags.add('sat-his-chair'); return window.__epi.chair().sit(); }); await G.run(3); const q = await G.ev(() => document.getElementById('social').innerText); say(sat && /Get up/.test(q), 'he sits, and they wait', q.replace(/\s+/g, ' ').slice(0, 330));
  await G.ev(() => [...document.querySelectorAll('#social button')].find(b => /Change with|sit by/.test(b.textContent))?.click()); await G.run(3); await G.until(() => window.__epi.ctx.present().filter(n => n.walking).length === 0, { max: 40, answer: false }); const b = await where(), moved = Object.keys(a).filter(k => b[k] && Math.hypot(a[k][0] - b[k][0], a[k][1] - b[k][1]) > .4);
  say(await G.ev(() => window.__epi.chair().read().L.every(q => !['gabri', 'ottavio'].includes(q.k) || Math.abs(q.x - window.__epi.storyRef.tableSeats.top[0]) < 1.3)), 'only people who are at the table are told'); say(moved.length === 2 && moved.every(k => b[k][2]), 'two of them have changed places, and are sitting', moved.join(' and ')); if (moved.length === 2) say(Math.hypot(a[moved[0]][0] - b[moved[1]][0], a[moved[0]][1] - b[moved[1]][1]) < .15, 'each in the other’s place');
  await G.run(12); const s = await G.ev(() => ({ on: window.__epi.chair().S.on, m: window.__epi.chair().S.moved, f: window.__epi.storyFlags.has('seated-them') })); say(s.on && s.m === 1 && s.f, 'he is still sitting there', JSON.stringify(s));
  await G.ev(() => window.__epi.society().standExt()); await G.run(3); say(await G.ev(() => window.__t.free() && !window.__epi.chair().S.on), 'and gets up when he likes');
  // side by side, it grows; parted, it goes out
  const fed = await G.ev(() => { const C = window.__epi.chair(), X = window.__epi.society().ext; C.S.fed.set('franco+dario', -1e9); return true; }); await G.until(() => window.__epi.storyFlags.has('feud-fed'), { max: 60 }); say(await G.ev(() => !!window.__epi.society()._req.feudRipe || !!window.__epi.society()._req.feud), 'the two he put side by side stop eating');
  await G.ev(() => window.__epi.society().ext.calmPair('dario', 'franco')); say(await G.ev(() => !window.__epi.society()._req.feudRipe), 'parted, it goes out'); clean(G, 'the chair'); await G.close(); });
if (want('walter')) jobs.push(async () => {   // under the lamp, coming back from the ditch
  const G = await open(); await G.ev(() => { window.__t.jump('without'); const E = window.__epi, R = E.emptying().RITE; Object.assign(R, { canalDone: true, canalAt: -1000, ropeFound: true, ditch: { phase: 'done', who: [] } }); for (const k in E.society()._req.motives) E.society()._req.motives[k].alive = false; window.__t.home(); }); await G.run(3);
  const seat = () => G.ev(() => { const n = window.__epi.ctx.person('walter'), o = n.object.position; return [+o.x.toFixed(2), +o.z.toFixed(2), n.object.parent === window.__epi.zones.home.group, !!n.seated]; }), a = await seat();
  await G.ev(() => window.__epi.enterZone('road', [-11, 0, -22])); const on = await G.until(() => !!window.__epi.figure().S.walter, { max: 60 }); say(on, 'he is on the road, on his hands and knees'); if (!on) return G.close();
  const use = () => G.ev(() => { const it = window.__epi.zones.road.interactables.find(i => i.id === 'walter-road'); window.__epi.playerAnchor.position.set(it.point.x + 1.5, 0, it.point.z); it.run(); }); await use(); await G.run(2); await use(); await G.run(1);
  await G.ev(() => [...document.querySelectorAll('#social button')].find(b => /Untie/.test(b.textContent))?.click()); say(await G.ev(() => window.__epi.storyFlags.has('walter-untied')), 'the line can be untied');
  await G.ev(() => window.__epi.enterZone('home', [0, 0, 5])); await G.run(3); const b = await seat(); say(b[2] && b[3] === a[3] && Math.hypot(a[0] - b[0], a[1] - b[1]) < .3, 'and then he is in his chair again', JSON.stringify([a, b]));
  say(await G.ev(() => window.__epi.figure().S.done && !window.__epi.ctx.person('walter').bodyPose), 'once is enough'); clean(G, 'Walter'); await G.close(); });
for (const how of ['out', 'dead']) if (want('cut')) jobs.push(async () => {   // it is interrupted: he goes out, or whoever has it dies
  const G = await open(); await G.ev(() => { window.__t.jump('night'); window.__t.home(); }); await G.run(3); await near(G); await G.until(() => window.__epi.carton().S.on, { max: 420, step: 1 }); await near(G);
  if (how === 'out') { await G.ev(() => window.__epi.enterZone('road', [-5, 0, -8])); await G.run(3);
    const r = await G.ev(() => { const S = window.__epi.carton().S; return { on: !!S.on, done: S.done, l: S.loser, free: !window.__epi.kernel.held('milk'), shot: !!window.__epi.emptying().TP.shot }; }); say(!r.on && r.done && r.l && r.l !== 'tobia' && r.free && !r.shot, 'he goes out in the middle of it: it stops on somebody without him', JSON.stringify(r)); }
  else { const k = await G.until(() => { const S = window.__epi.carton().S; return S.on && S.at && S.at !== 'tobia' && S.on.t > .6; }, { max: 40, step: .2 }) && await G.ev(() => { const k = window.__epi.carton().S.at; window.__epi.mortality.remove(k, 'gun', { fate: 'dead' }); return k; }); await G.run(3);
    const r = await G.ev(() => { const S = window.__epi.carton().S; return { on: !!S.on, done: S.done, floor: !!S.floor, seen: !!S.mesh?.visible, free: !window.__epi.kernel.held('milk'), shot: !!window.__epi.emptying().TP.shot }; }); say(k && !r.on && r.done && r.floor && r.seen && r.free && !r.shot, 'whoever has it dies: it is on the floor, and nobody drinks any more', k + ' ' + JSON.stringify(r)); }
  clean(G, 'interrupted, ' + how); await G.close(); });
if (want('crawl')) jobs.push(async () => {   // he dies on his hands and knees: he stays as he was laid
  const G = await open(); await G.ev(() => { window.__t.jump('without'); const E = window.__epi, R = E.emptying().RITE; Object.assign(R, { canalDone: true, canalAt: -1000, ropeFound: true, ditch: { phase: 'done', who: [] } }); for (const k in E.society()._req.motives) E.society()._req.motives[k].alive = false; window.__t.home(); }); await G.run(3);
  await G.ev(() => window.__epi.enterZone('road', [-11, 0, -22])); await G.until(() => !!window.__epi.figure().S.walter, { max: 60 }); await G.ev(() => window.__epi.mortality.remove('walter', 'gun', { fate: 'dead', body: 'lay' })); await G.run(4);
  const r = await G.ev(() => { const n = window.__epi.figure().S, w = [...window.__epi.zones.road.interactables].some(i => i.id === 'walter-road' && !i.off?.()); return { gone: !n.walter, w }; });
  const lies = await G.ev(() => { const n = window.__epi.society().people?.().find?.(q => q.key === 'walter')?.npc || window.__epi.npcOf?.('walter') || window.__epi.ctx.person('walter'); return n ? { x: +n.object.rotation.x.toFixed(2), posed: n.posed, dead: n.dead } : null; });
  say(r.gone && !r.w && (!lies || lies.posed && Math.abs(lies.x + Math.PI / 2) < .4), 'killed on his hands and knees, he stays as he fell', JSON.stringify([r, lies])); clean(G, 'the crawl'); await G.close(); });
const line = jobs.map((j, i) => [j, i]); await Promise.all([0, 1].map(async (w) => { for (const [j, i] of line) if (i % 2 === w) await j(); }));
console.log(bad ? `\nFAIL — ${bad}` : '\nPASS'); await quit(bad ? 1 : 0);
