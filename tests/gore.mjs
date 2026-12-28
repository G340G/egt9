// EPISTASSI — the bloody scenes play to their end, and he can move afterwards (egt9).   node tests/gore.mjs [--part=dario]
import { open, quit, args } from './harness.mjs';
let bad = 0; const say = (ok, t, d = '') => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${t}${d ? '  ' + d : ''}`); };
const jobs = [['dario', 'church'], ['marta', 'cellar'], ['anna', 'cellar']].map(([id, zone]) => [id, async () => {
  const G = await open(); await G.ev((z) => { window.__t.jump('without'); window.__epi.enterZone(z, z === 'church' ? [-.9, 0, -3.2] : [0, 0, 5]); }, zone); await G.run(3); await G.until(() => window.__t.free(), { max: 40 });
  say(await G.ev((id) => window.__epi.ctx.deaths.play(id), id), `${id}: it begins`); await G.run(60); await G.until(() => !window.__epi.ctx.deaths.on, { max: 20 });
  const r = await G.ev(() => ({ on: !!window.__epi.ctx.deaths.on, shot: !!window.__epi.emptying().TP.shot, scene: window.__epi.sceneNow()?.type || '' })); say(!r.on && !r.shot && !r.scene, `${id}: it is over, and the picture is his again`, JSON.stringify(r)); say(!G.errs.length, `${id}: no script errors`, G.errs.slice(0, 3).join(' | ')); await G.close(); }]);
jobs.push(['shirt', async () => {
  const G = await open(); await G.ev(() => { window.__t.jump('without'); window.__epi.enterZone('abattoir', [2.2, 0, .8]); }); await G.run(3); await G.until(() => window.__t.free(), { max: 40 });
  for (let i = 0; i < 6; i++) { await G.until(() => window.__t.free(), { max: 20 }); await G.ev(() => window.__epi.zones.abattoir.interactables.find(i => i.id === 'dressed').run()); await G.run(.6); } await G.run(1.5);
  say(await G.ev(() => window.__epi.still().S.sh.open >= 1), 'six buttons, and it opens'); await G.run(14); say(await G.ev(() => window.__t.free() && !window.__epi.emptying().TP.shot && window.__epi.storyFlags.has('shirt-open')), 'he has seen it, and can walk away'); say(!G.errs.length, 'the shirt: no script errors', G.errs.slice(0, 3).join(' | ')); await G.close(); }]);
const L = jobs.filter(([n]) => !args.part || args.part === n); await Promise.all([0, 1].map(async (w) => { for (let i = w; i < L.length; i += 2) await L[i][1](); }));
console.log(bad ? `\nFAIL — ${bad}` : '\nPASS'); await quit(bad ? 1 : 0);
