// EPISTASSI — the change in Tobia (egt9): what he believes, who calls the table, whose hand the ledger is in, the jacket,
// and what the player wrote on the last page.   npm run test:belief
import { open, quit } from './harness.mjs';
let bad = 0; const say = (ok, t, d = '') => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${t}${d ? '  ' + d : ''}`); };
const G = await open(); await G.ev(() => { window.__t.jump('without'); window.__t.home(); window.__epi.emptying().primo._P.goneAt = 0; });
await G.run(4);
const b0 = await G.ev(() => ({ p: window.__epi.belief().primo, b: window.__epi.belief().bianco, s: window.__epi.belief().state('primo') }));
say(b0.s === 'sceptic', 'he starts as a sceptic', JSON.stringify(b0));
await G.ev(() => { for (const f of ['drank-his-tea', 'sat-his-chair', 'collar-read', 'kept-prints']) window.__epi.storyFlags.add(f); }); await G.run(3);
const b1 = await G.ev(() => ({ p: window.__epi.belief().primo, s: window.__epi.belief().state('primo') })); await G.run(5);
say(b1.s === 'drawn' && b1.p === await G.ev(() => window.__epi.belief().primo), 'what he does draws him, and each thing counts once', JSON.stringify(b1));
// the table finds somebody to call it
const host = () => G.ev(() => window.__epi.society().ext?.host?.() ?? window.__epi.society().host?.());
say(await host() === 'tobia', 'he sat in the chair: the table waits for him', String(await host()));
await G.ev(() => window.__epi.storyFlags.delete('sat-his-chair')); say(await host() === 'ines', 'otherwise Ines calls it');
await G.ev(() => window.__epi.mortality.remove('ines', 'x', { body: 'hide' })); await G.run(1); say(await host() === 'dario', 'and without her, Dario');
await G.ev(() => { window.__epi.clearLines(); window.__epi.ctx.line('IL PRIMO: The bread.'); }); await G.run(1);
say(await G.ev(() => document.getElementById('speaker').textContent) === 'DARIO', 'nobody speaks with the voice of a man who has gone', await G.ev(() => document.getElementById('speaker').textContent));
// a dinner does not outlive his leaving the house: it used to hold up the service, and the deaths, for ever
await G.ev(() => { const E = window.__epi, S = E.society().S; E.enterZone('home', [0, 0, 5]); S.gather.active = { t: 0, beats: [{ at: 50, fn() {} }], sat: false }; }); await G.run(1); await G.ev(() => window.__epi.enterZone('road', [0, 0, 0])); await G.run(1);
say(await G.ev(() => !window.__epi.society().S.gather.active), 'leaving the house ends the dinner'); await G.ev(() => window.__epi.enterZone('home', [0, 0, 5])); await G.run(1);
// the ledger
await G.ev(() => { const E = window.__epi; E.tragedy.away = { ines: 7 }; const N = E.notebook().NB.notes; N.push({ i: 9901, from: 'marta', t: 'x', mark: 'x', kind: 'note' }); E.openDocument('butcher-ledger'); });
const L = await G.ev(() => document.getElementById('doc-reader').innerText); await G.ev(() => window.__epi.closeDocument());
say(/I looked at the floor/.test(L) && /7 s/.test(L) && /crossed out/.test(L), 'the ledger knows what he looked at and whom he crossed out');
await G.run(3); say(await G.ev(() => window.__epi.storyFlags.has('ledger-hand')), 'and he has something to say about the hand');
// the jacket, on his own chair
await G.ev(() => { const E = window.__epi, R = E.emptying().RITE; E.storyFlags.add('jacket-missing'); Object.assign(R, { canalDone: true, hospitalDone: true, hospital: { phase: 'reported' } }); R.hospitalAt = 1e9; E.enterZone('home', [0, 0, 5]); }); await G.run(4);
say(await G.ev(() => window.__epi.zones.home.interactables.some(i => i.id === 'my-jacket')), 'the jacket comes back to his chair');
await G.ev(() => window.__epi.inspectTarget(window.__epi.zones.home.interactables.find(i => i.id === 'my-jacket')));
say(await G.until(() => window.__epi.storyFlags.has('jacket-on'), { max: 20, prefer: 'Put it on' }), 'and he can put it on');
await G.run(2); say(await G.ev(() => window.__epi.belief().is('primo', 'drawn', 'taken')), 'which is not nothing', await G.ev(() => window.__epi.belief().state('primo')));
say(!G.errs.length, 'no script errors', [...new Set(G.errs)].slice(0, 3).join(' | '));
console.log(`\n${bad ? 'FAIL' : 'PASS'}`); await quit(bad ? 1 : 0);
