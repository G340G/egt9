// EPISTASSI — what they say to a man who says nothing, and what he does with it (egt9).   npm run test:confide
import { open, quit, args } from './harness.mjs';
let bad = 0; const say = (ok, t, d = '') => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${t}${d ? '  ' + d : ''}`); };
const CASES = [['anna', 'ines', 'Repeat', 'end'], ['walter', 'pino', 'Repeat', 'feud'], ['sergio', 'pino', 'kind half', 'mended'], ['livia', 'marta', 'Keep it', 'kept']].filter(c => !args.only || args.only === c[0]);
await Promise.all([0, 1].map(async (w) => { for (const [a, b, what, how] of CASES.filter((_, i) => i % 2 === w)) {
  const G = await open(); await G.ev(() => { window.__t.jump('without'); window.__t.home(); window.__epi.emptying().primo._P.goneAt = 0; }); await G.run(3);
  // everybody at some distance from everybody; he is put in front of one of them, and stands
  const stand = (k) => G.ev((k) => { const E = window.__epi, s = E.society(); if (!/You know something/.test(document.getElementById('social').textContent)) window.__t.answer(); if (E.docOpen()) E.closeDocument(); if (s.S.gather.active) s.S.gather.active = null; s.S.gather.next = 1e9; for (const m in s._req.motives) s._req.motives[m].alive = false; if (s.S.seated) s.standExt(); E.emptying().RITE.game = null;
    for (const q in s.S.rel) s.S.rel[q].grievance = 0;   // with somebody who holds something against him it does not work, and should not
    [...new Set(E.people().map(n => E.ctx.keyOf(n)))].filter(q => q && q !== 'primo').forEach((q, i) => { const n = E.ctx.person(q); if (!n || n.dead || n.object.parent !== E.zones.home.group || n.hunting) return; n.seated = false; n.walking = false; n.object.position.set(-8 + (i % 4) * 4.2, 0, -7 + Math.floor(i / 4) * 5); });
    const o = E.ctx.person(k).object.position; o.set(0, 0, 3.6);   // open floor, by the door
    E.playerAnchor.position.set(o.x, 0, o.z + 1.4); E.look.yaw = 0; E.look.pitch = 0; }, k);
  const until = async (f, k, max = 150) => { for (let t = 0; t < max; t++) { await stand(k); await G.run(1); if (await G.ev(f, [a, b])) return t; } return -1; };
  const t = await until(([a, b]) => !!window.__epi.confide().S.knows[a + '>' + b], a, 260); say(t >= 0, `${a}: three things, and the third is about ${b}`, t + ' s'); if (t < 0) { console.log(await G.ev((a) => JSON.stringify({ S: window.__epi.confide().S.told, still: window.__epi.confide().S.still, q: window.__epi.ctx.quiet(), c: window.__epi.ctx.canAct(), z: window.__epi.ctx.zone, own: [...window.__epi.kernel.owners], story: window.__epi.sceneNow()?.type, doc: window.__epi.docOpen(), ended: window.__t.ended(), ui: window.__epi.society().S.ui?.title, sc: window.__epi.society()._req.scene, dlg: document.getElementById('dialogue-options').textContent.slice(0, 80), who: (() => { const E = window.__epi, n = E.ctx.person(a), r = E.society().S.rel[a]; return [n.object.position.toArray(), n.walking, n.hunting, E.ctx.present().includes(n), r.trust, r.grievance, E.society().ext?.motive?.(a)?.alive]; })(), lines: (window.__lines || []).slice(-4) }), a)); continue; }
  const u = await until(() => /You know something/.test(document.getElementById('social')?.textContent || ''), b); say(u >= 0, `${b} can see that he knows something`);
  await G.ev((rx) => [...document.querySelectorAll('#social button')].find(x => new RegExp(rx).test(x.textContent))?.click(), what);
  if (how === 'end') { await G.ev(() => { const S = window.__epi.confide().S; for (const i in S.at) S.at[i] = 0; }); say(await until(([a]) => window.__epi.storyFlags.has('feud-end-' + a), b, 60) >= 0, 'repeated: it ends without blood'); }
  if (how === 'feud') { await G.ev(() => { const S = window.__epi.confide().S; for (const i in S.at) S.at[i] = 0; }); say(await until(() => window.__epi.storyFlags.has('feud-fed'), b, 60) >= 0, 'repeated: one of them stops eating'); }
  if (how === 'mended') say(await G.ev(() => window.__epi.storyFlags.has('mended') && !Object.keys(window.__epi.confide().S.at).length), 'the kind half: nothing comes of it, which is the point');
  if (how === 'kept') say(await G.ev(() => !Object.keys(window.__epi.confide().S.at).length && !window.__epi.storyFlags.has('mended')), 'kept: nothing said');
  say(!G.errs.length, 'no script errors', G.errs.slice(0, 2).join(' | '));
} }));
if (!args.only || args.only === 'wall') {   // whoever asked to meet him by the wall is there
  const G = await open(); await G.ev(() => { window.__t.jump('without'); const E = window.__epi, R = E.society()._req; for (const m in R.motives) R.motives[m].alive = false; R.meet = { w: 'pino', k: 'dario', honest: true, until: E.ctx.elapsed + 240, met: false }; E.enterZone('road', [0, 0, 5]); }); await G.run(3);
  const at = await G.ev(() => { const o = window.__epi.ctx.person('pino').object; return o.parent === window.__epi.zones.road.group ? [o.position.x, o.position.z] : null; }); say(!!at, 'the wall: somebody has come out');
  if (at) { for (let i = 0; i < 12; i++) { await G.ev(([x, z]) => { const E = window.__epi; E.playerAnchor.position.set(x + 1.4, 0, z + .4); if (E.docOpen()) E.closeDocument(); }, at); await G.run(1); } say(await G.ev(() => !!window.__epi.society()._req.meet?.met || window.__epi.society()._req.meet === null), 'and says it'); } say(!G.errs.length, 'no script errors', G.errs.slice(0, 2).join(' | '));
}
console.log(bad ? `\nFAIL — ${bad}` : '\nPASS'); await quit(bad ? 1 : 0);
