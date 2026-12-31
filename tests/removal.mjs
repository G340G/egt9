#!/usr/bin/env node
// =============================================================================
// Anybody can go missing from the house. Does the house notice, and can the road still be finished?
//
//   npm run test:removal                    each of the thirteen, before the knife, before the ditch and before the end
//   npm run test:removal -- --fast          every one of them once, at one of the three moments, and everybody at the end (about a minute)
//   npm run test:removal -- --only=ines
//
// They are taken out with mortality.remove, the one door (js/mortality.js). Then two minutes of the house: they must never
// be seen standing again, nobody may walk or seat them, no question may be left open in their name. And the next step of
// the road must still begin: the clue they guarded is open, the knife is laid out or given up, two (or one, or nobody)
// come to the ditch, somebody goes down at the table, the earplugs are found.
// =============================================================================
import { open, quit, args } from './harness.mjs';

const WHO = ['ines', 'dario', 'walter', 'franco', 'marta', 'livia', 'sergio', 'pino', 'gabri', 'anna', 'ottavio', 'remo', 'widow'], AT = ['night', 'ditch', 'ledger'];
let cases = args.fast ? WHO.map((k, i) => [[k], AT[i % 3]]) : WHO.flatMap(k => AT.map(a => [[k], a]));
cases.push([['franco', 'walter', 'marta', 'dario'], 'night'], [['ines', 'dario', 'walter', 'franco', 'marta', 'livia', 'sergio', 'pino'], 'ditch'], [WHO.slice(0, 11), 'ledger']);
if (args.only) cases = cases.filter(([k, a]) => (k.join('+') + ' ' + a).includes(args.only));
if (args.part) { const [i, n] = String(args.part).split('/').map(Number); cases = cases.filter((_, j) => j % n === i - 1); }

// what has to happen next, at each of the three moments
const NEXT = {
  night: { go: () => { window.__t.home(); window.__t.table(); }, done: () => !!window.__epi.laid().S.on || !!window.__epi.emptying().RITE.gameDone, what: 'he stands up for the fourteenth, or the evening is over' },
  ditch: { go: () => { const E = window.__epi; E.enterZone('road', [0, 0, -5]); E.playerAnchor.position.set(-44, 0, -53.0); E.emptying().RITE.ropeFound = true; E.emptying()._ditchStart(); }, done: () => { const R = window.__epi.emptying().RITE; return !!R.canalDone; }, what: 'the ditch comes to an end' },
  ledger: { go: () => { window.__t.home(); window.__t.table(); }, done: () => !!window.__epi.emptying().RITE.plugs || !!window.__epi.emptying().RITE.plugsDone, what: 'the earplugs' }
};
// never upright again, wherever they are; and nobody's list has them
const risen = (ks) => { const E = window.__epi, out = []; for (const k of ks) { const n = E.mortality.npc(k); if (!n) continue; const o = n.object, up = o.visible && Math.abs(o.rotation.x) < .7 && !o.parent?.isScene && o.parent && Math.abs(o.parent.rotation?.x || 0) < .7;
  if (up) out.push(`${k} is standing at ${o.position.toArray().map(v => v.toFixed(1))}`); if (n.walking) out.push(k + ' walks'); if (E.society()._req.moves.some(m => m.k === k)) out.push(k + ' is on the way somewhere'); if (E.society().S.ui?.k === k) out.push(`a question is still open in ${k}'s name`);
  if (Object.values(E.zones).some(z => z.interactables.includes(n))) out.push(k + ' can be spoken to'); if (E.society()._req.motives[k]?.alive) out.push(k + ' still wants him dead'); } return out.join('; '); };
let bad = 0; const t0 = Date.now();
for (const [who, at] of cases) {
  let G = null, fail; try { G = await open(); fail = await play(G, who, at); } catch (e) { fail = e.message; } finally { await G?.close(); }
  if (fail) bad++; const name = `${who.length > 3 ? who.length + ' of them' : who.join(', ')} — before the ${at === 'night' ? 'knife' : at === 'ditch' ? 'ditch' : 'earplugs'}`;
  console.log(`${fail ? '  ✗' : '  ✓'} ${name.padEnd(38)} ${String(Math.round((Date.now() - t0) / 1000)).padStart(4)} s real${fail ? '\n      ' + fail : ''}`);
}
async function play(G, who, at) {
  await G.ev((a) => { window.__t.jump(a); window.__t.home(); if (a === 'night') ['talked-ines', 'talked-ottavio'].forEach(f => window.__epi.storyFlags.delete(f)); if (a === 'night') ['list', 'fork'].forEach(c => window.__epi.collected.delete(c)); }, at);
  await G.run(6); await G.until(() => window.__t.free(), { max: 40 });
  // half of them have made up their mind about him, one of them is talking to him: it all goes with them
  const once = await G.ev((ks) => { const E = window.__epi, M = E.mortality; ks.forEach((k, i) => { if (i % 2 === 0 && E.society()._req.motives) { try { E.society()._click(k, 'a test'); } catch (e) { /* not one of the house */ } } });
    let gone = 0; E.kernel.use('a test', { onGone: () => { gone++; } }); ks.forEach(k => { M.remove(k, 'test', { body: k === 'widow' || k === 'remo' ? 'hide' : 'lay' }); M.remove(k, 'test again'); }); return gone; }, who);
  if (once !== who.length) return `onGone was called ${once} times for ${who.length}`;
  let up = await G.ev(risen, who); if (up) return 'at once: ' + up;
  // everything that used to bring somebody back
  await G.ev((ks) => { const X = window.__epi.society().ext; ks.forEach(k => { const n = window.__epi.mortality.npc(k); X.returnHome(n); X.sendTo(k, 'home', 0, 0, 0); X.walkTo(k, [[1, 1]], () => {}); }); }, who);
  await G.run(1); up = await G.ev(risen, who); if (up) return 'sent for: ' + up;
  // what they were keeping
  const shut = await G.ev(() => { const E = window.__epi, L = []; const g = { 'talked-ines': 'ines', 'talked-ottavio': 'ottavio', 'talked-remo': 'remo', 'talked-widow': 'widow' };
    for (const Z of Object.values(E.zones)) for (const it of Z.interactables) if (it.type === 'clue' || it.requiresFlag) { const k = g[it.requiresFlag]; if (k && E.mortality.gone(k) && !E.mortality.clueOpen(it)) L.push(it.id); } const s = E.currentStep(); if (s && /SPEAK WITH/.test(s.text)) for (const [f, k] of Object.entries(g)) if (E.mortality.gone(k) && s.text.includes(k === 'widow' ? 'THE WIDOW' : k.toUpperCase())) L.push('the objective still sends him to ' + k); return L.join('; '); });
  if (shut) return shut;
  if (at === 'night') await G.ev(() => { ['talked-ines', 'talked-ottavio'].forEach(f => window.__epi.storyFlags.add(f)); ['list', 'fork'].forEach(c => window.__epi.collected.add(c)); });
  for (let i = 0; i < (args.fast ? 3 : 8); i++) { await G.run(5); await G.ev(() => window.__t.answer()); up = await G.ev(risen, who); if (up) return `after ${(i + 1) * 5} s: ` + up; }
  const N = NEXT[at]; await G.until(() => window.__t.free(), { max: 60 }); await G.ev(N.go); await G.ev((ks) => { window.__who = ks; }, who);
  if (!(await G.until(N.done, { max: 420, step: 1 }))) return `it never comes: ${N.what} · ` + await G.ev(() => JSON.stringify({ zone: window.__t.zone(), step: window.__epi.currentStep()?.text, block: [...window.__epi.kernel.owners], people: window.__epi.ctx.present().length, end: window.__t.ended(), ...window.__epi.tragedyBusy() }));
  up = await G.ev(risen, who); if (up) return 'at the end: ' + up;
  const asleep = await G.ev(() => window.__epi.kernel.systems.filter(s => s.errors).map(s => `${s.name}: ${s.last?.message}`).join('; ')); if (asleep) return asleep;
  return G.errs.length ? 'script errors: ' + [...new Set(G.errs)].slice(0, 3).join(' | ') : '';
}
console.log(`\n${bad ? 'FAIL' : 'PASS'} — ${cases.length - bad} of ${cases.length}`);
await quit(bad ? 1 : 0);
