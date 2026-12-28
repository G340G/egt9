#!/usr/bin/env node
// Attacked while somebody is talking to him: the talk is put away, he gets the time to turn round, and answering lives.
//   node tests/interrupted.mjs [--part=strike|floor|wipe|after]
import { open, quit, args } from './harness.mjs';
let bad = 0; const ok = (v, t, x = '') => { console.log(`  ${v ? '✓' : '✗'} ${t}${x ? '  ' + x : ''}`); if (!v) bad++; };
const begin = async (who = 'franco', off = [0, 2.0]) => {
  const G = await open(); await G.ev(() => { window.__t.jump('without'); const E = window.__epi, w = E.storyRef.widow || E.zones.ruin.interactables.find(i => /widow/i.test(i.name || '')); window.__w = w; E.enterZone('ruin', [0, 0, 0]); }); await G.run(4); await G.until(() => window.__t.free(), { max: 20 });
  await G.ev(() => { const E = window.__epi, w = window.__w, p = w.object.position; E.playerAnchor.position.set(p.x + .9, 0, p.z + 1.4); w.talkedOnce = false; E.talk(w); }); await G.run(.6);
  ok(await G.ev(() => window.__epi.inTalk()), 'the widow is talking to him'); return G;
};
const hunt = (G, k) => G.ev((k) => { const E = window.__epi, R = E.society()._req, p = E.playerAnchor.position, n = E.cultRoster.find(q => q.socialKey === k || q.name.toLowerCase() === k); E.society()._click(k, 'test'); E.society().ext?.sendTo(k, 'ruin', p.x + .7, p.z + .7, 0); window.__k = k; const m = R.motives[k]; m.alive = true; return { m: m && m.kind, vis: n.object.visible }; }, k);
const parts = {
  async strike() {
    for (const answer of [true, false]) { const G = await begin(); console.log('   ', JSON.stringify(await hunt(G, 'franco')));
      const s = await G.ev(() => { const E = window.__epi, m = E.society()._req.motives.franco; E.vio().strike(m, 'knife'); const r = E.peril.reflex; return { talk: E.inTalk(), lead: r && r.open, opts: document.getElementById('dialogue-options').children.length }; });
      ok(s.lead > 1.9 && !s.talk && !s.opts, 'the talk is put away and there is time to turn', JSON.stringify(s)); let line = '', hint = ''; for (let i = 0; i < 9; i++) { await G.run(.2); line ||= await G.ev(() => document.getElementById('subtitle-wrap').classList.contains('visible') ? document.getElementById('speaker').textContent + ' ' + document.getElementById('subtitle').textContent : ''); hint ||= await G.ev(() => document.getElementById('reflex-hint')?.style.opacity === '1' ? document.getElementById('reflex-hint').textContent : ''); }
      ok(/behind you/i.test(line), 'she says so', line); ok(hint, 'the keys are on the screen', hint); ok(!(await G.ev(() => window.__t.ended())), 'he is not dead yet');
      if (answer) { for (let i = 0; i < 90; i++) { await G.ev(() => window.__t.answer()); await G.run(.1); } ok(!(await G.ev(() => window.__t.ended())) && await G.ev(() => window.__t.free()), 'answered: he lives and has his legs back'); }
      else { await G.run(9); ok(await G.ev(() => /death|ending/.test(window.__t.ended()) || window.__epi.society().S.ending), 'not answered: it still kills'); }
      ok(!G.errs.length, 'no errors', G.errs.slice(0, 2).join(' | ')); await G.close(); }
  },
  async floor() {
    const G = await begin(); await G.ev(() => { window.__epi.nbHazard('ruin'); }); await G.run(8); ok(await G.ev(() => window.__epi.inTalk() && !window.__epi.peril.reflex && !window.__t.ended()), 'the floor waits for her to finish');
    await G.ev(() => { document.getElementById('dialogue-options').querySelector('button').click(); }); await G.run(1); await G.ev(() => document.getElementById('dialogue-end')?.click()); await G.run(1); ok(!(await G.ev(() => window.__epi.inTalk())), 'she has finished');
    ok(await G.until(() => !!window.__epi.peril.reflex || window.__epi.peril.fell, { max: 40, answer: false, step: .2 }), 'then it goes'); await G.run(6); ok(!(await G.ev(() => window.__t.ended())), 'the first time it does not kill him'); ok(await G.until(() => window.__t.free(), { max: 10 }), 'and he gets up'); ok(!G.errs.length, 'no errors', G.errs.slice(0, 2).join(' | ')); await G.close();
  },
  async after() {
    const G = await begin(); await hunt(G, 'franco'); await G.ev(() => { const E = window.__epi, S = E.society(), m = S._req.motives.franco, n = E.cultRoster.find(q => q.name === 'Franco'); m.hunt = { state: 'stalk', where: 'ruin', t: 0, seenT: 0, cd: 0 }; m.kind = 'stalk'; const p = E.playerAnchor.position; n.object.visible = true; n.object.position.set(p.x + .6, 0, p.z + .6); }); await G.run(6);
    ok(await G.ev(() => window.__epi.inTalk() && !window.__epi.peril.reflex && !window.__t.ended()), 'he stands behind and waits while she talks'); await G.ev(() => document.getElementById('dialogue-options').querySelector('button').click()); await G.run(.5); await G.ev(() => document.getElementById('dialogue-end')?.click());
    let t = 0; while (t < 30 && !(await G.ev(() => !!window.__epi.peril.reflex))) { await G.run(.2); t += .2; } const lead = await G.ev(() => window.__epi.peril.reflex?.open || 0); ok(t + lead > 1.9, 'not in the same second she stops', t.toFixed(1) + ' s, then ' + lead.toFixed(1) + ' s to turn round'); await G.close();
  }
};
for (const [k, f] of Object.entries(parts)) if (!args.part || args.part === k) { console.log(k); try { await f(); } catch (e) { console.log('  ✗', e.message.split('\n')[0]); bad++; } }
console.log(bad ? `FAILED ${bad}` : 'PASS'); await quit(bad ? 1 : 0);
