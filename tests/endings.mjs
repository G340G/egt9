// EPISTASSI — the end of the night (egt9): the platter, the head in the disc, the hands, and the six ways it can end.
//   npm run test:endings              every ending; --only=air,host for some of them
// Each one is reached the way a player reaches it: E on the platter, the lamp, E to let go, then what he does.
import { open, quit } from './harness.mjs';
const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const press = (G, k) => G.page.keyboard.press(k);
async function disc(G, belief, prep) {
  await G.ev(() => { window.__t.jump('ledger'); const R = window.__epi.emptying().RITE; R.plugsDone = true; });
  if (prep) await G.ev(prep);
  await G.ev(([p, b]) => { const E = window.__epi; E.enterZone('cellar', [6.4, 0, -4.9]); const B = E.belief().B; if (p !== null) B.primo = p; if (b !== null) B.bianco = b; }, belief);
  await G.run(3); await G.ev(() => { const E = window.__epi; E.inspectTarget(E.zones.cellar.interactables.find(i => i.id === 'listen')); });
  if (!(await G.until(() => window.__epi.white().phase === 'disc', { max: 8 }))) throw new Error('the platter did nothing');
  await G.page.keyboard.down('KeyD'); await G.run(9); await G.page.keyboard.up('KeyD');
  const D = await G.ev(() => { const D = window.__epi.white().S.disc; return { x: D.x, gone: D.gone, input: window.__epi.tragedyBusy().input }; });
  if (Math.abs(D.x) < .1) throw new Error('the keys do not move the lamp'); if (D.gone < 1) throw new Error('the man does not crawl'); if (D.input) throw new Error('he can walk about while he is the lamp');
  await G.page.keyboard.down('KeyE'); await G.run(.4); await G.page.keyboard.up('KeyE');
  if (!(await G.until(() => window.__epi.white().free && window.__epi.tragedyBusy().input, { max: 14 }))) throw new Error('he does not get his body back');
}
const use = (G, id, n = 1) => G.ev(([id, n]) => { const E = window.__epi, it = E.zones.cellar.interactables.find(i => id === 'stairs' ? i.type === 'door' && i.destination === 'home' : i.id === id); if (!it) throw new Error('no ' + id); for (let i = 0; i < n; i++) E.inspectTarget(it); }, [id, n]);
const CASES = {
  air: { b: [.1, .1], act: (G) => use(G, 'w-shut', 3) },
  fill: { b: [.2, .8], act: (G) => use(G, 'w-chair') },
  names: { b: [.1, .1], prep: () => window.__epi.collected.add('photo'), act: async (G) => { for (let i = 0; i < 13; i++) { await use(G, 'w-name-' + i); await G.run(.5); } } },
  leave: { b: [.1, .1], act: (G) => use(G, 'stairs') },
  host: { b: [.9, .5], prep: () => window.__epi.storyFlags.add('jacket-on'), act: (G) => use(G, 'stairs') },
  laid: { b: [.1, .1], prep: () => { const E = window.__epi; for (const k of ['ottavio', 'anna', 'dario', 'sergio', 'marta', 'pino', 'gabri', 'walter', 'livia', 'franco']) if (E.mortality.here(k)) E.mortality.remove(k, 'collapse', { body: 'hide' }); }, act: (G) => use(G, 'stairs') }
};
const res = [];
for (const [id, C] of Object.entries(CASES)) {
  if (only.length && !only.includes(id)) continue; const G = await open(); let note = '';
  try {
    await disc(G, C.b, C.prep); if (id === 'air') { await use(G, 'listen', 4); }
    const t0 = await G.ev(() => performance.now()); await C.act(G);
    if (!(await G.until(() => window.__t.ended(), { max: 90, answer: false }))) throw new Error('no ending: ' + JSON.stringify(await G.ev(() => ({ p: window.__epi.white().phase, s: window.__epi.sceneNow()?.type, z: window.__t.zone() }))));
    const E = await G.ev(() => ({ end: window.__epi.white().end, at: performance.now(), title: document.getElementById('ending-title').textContent, text: document.querySelector('.ending-content').innerText.length, ask: !!document.getElementById('he-said'), copy: document.getElementById('ending-ledger').textContent }));
    if (E.end !== id) throw new Error(`expected ${id}, got ${E.end}`); if (!E.ask) throw new Error('the last question is missing');
    await G.page.click('#he-said'); await G.page.keyboard.type('Ti <b>aspettavano</b>'); await press(G, 'Enter');
    const w = await G.ev(() => [window.__epi.white().lastWhisper(), document.querySelector('.he-said p').textContent]); if (w[0] !== 'Ti <b>aspettavano</b>' || !w[1]) throw new Error('what he said was not kept: ' + w);
    note = `“${E.title}”, ${Math.round((E.at - t0) / 1000)} s from the act to the page`; if (G.errs.length) throw new Error(G.errs.slice(0, 3).join(' | '));
    res.push([id, true, note]);
  } catch (e) { res.push([id, false, String(e.message || e) + (G.errs.length ? ' ERR ' + G.errs.slice(0, 3).join(' | ') : '')]); }
  console.log(`  ${res.at(-1)[1] ? '✓' : '✗'} ${id}  ${res.at(-1)[2]}`); await G.close();
}
const bad = res.filter(r => !r[1]).length; console.log(`\n${bad ? 'FAIL' : 'PASS'} — ${res.length - bad} of ${res.length}`); await quit(bad ? 1 : 0);
