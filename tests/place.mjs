// EPISTASSI — the evening of the small chair, and what comes of the answer (egt9).   node tests/place.mjs
import { open, quit } from './harness.mjs';
let bad = 0; const say = (ok, t, d = '') => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${t}${d ? '  ' + d : ''}`); };
for (const [how, prefer] of [['told', 'word for word'], ['kept', 'hear anything'], ['named', 'He said a name']]) {
  const G = await open(); await G.ev(() => { window.__t.jump('night'); window.__t.home(); }); await G.run(3); await G.ev(() => { window.__t.table(); window.__epi.ctx.primo.object.visible = true; });
  say(await G.until(() => !!window.__epi.laid().S.on, { max: 300 }), how + ': he stands up'); say(await G.until(() => window.__epi.laid().S.done, { max: 120, prefer }), how + ': the evening ends'); await G.run(2);
  const s = await G.ev(() => { const E = window.__epi; return { how: E.laid().S.how, name: E.laid().S.name, flag: ['told', 'kept', 'named'].filter(k => E.storyFlags.has('nephew-' + k)).join(), game: E.emptying().RITE.gameDone }; }); say(s.how === how && s.flag === how, how + ': and the answer is kept', JSON.stringify(s)); say(await G.until(() => window.__t.free(), { max: 60 }), how + ': and Tobia can move');
  if (how === 'kept') await after(G); say(!G.errs.length, how + ': no script errors', G.errs.slice(0, 3).join(' | ')); await G.close();
}
async function after(G) {
  await G.ev(() => { window.__t.jump('without'); const E = window.__epi; E.enterZone('road', [-5, 0, -30]); }); await G.run(2); await G.until(() => window.__t.free(), { max: 40 });
  const w = await G.ev(() => { const E = window.__epi; E.tragedy.armed = { id: 'walter', at: E.ctx.elapsed + 1e4 }; return { a: E.laid().fore('road', true), told: [...E.laid().S.told.keys()] }; }); say(w.a === true && w.told[0] === 'walter', 'he is told how somebody will go, before it happens', JSON.stringify(w)); await G.run(6);
  say(await G.ev(() => { const E = window.__epi; return E.laid().intercept(E.mortality.npc('walter')); }) === true, 'he can go and say so'); await G.until(() => window.__epi.storyFlags.has('warned-walter'), { max: 12 });
  say(await G.ev(() => { const E = window.__epi; return E.storyFlags.has('warned-walter') && !E.tragedy.armed && E.spared.walter > E.ctx.elapsed; }), 'and that one does not go');
}
await quit(bad ? 1 : 0);
