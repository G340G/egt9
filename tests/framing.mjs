// EPISTASSI — from where he is seen, the tool room and its mirror (egt9).   node tests/framing.mjs
import { open, quit } from './harness.mjs';
let bad = 0; const say = (ok, t, d = '') => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${t}${d ? '  ' + d : ''}`); };
const G = await open(); await G.ev(() => { window.__t.jump('without'); }); await G.run(2);
const shot = () => G.ev(() => { const E = window.__epi, F = E.framing(); return { on: F.S.on?.D.id || null, held: !!E.emptying()._tp().shot, can: E.ctx.canAct() }; });
for (const [id, z, x, zz] of [['tools', 'abattoir', 0, 6], ['bench', 'church', .5, 7], ['cupboard', 'ruin', 0, 3.5], ['demijohns', 'cellar', 0, 3], ['trees', 'road', -5, -30]]) {
  await G.ev(([z, x, zz]) => window.__epi.enterZone(z, [x, 0, zz]), [z, x, zz]); await G.until(() => window.__t.free(), { max: 40 });
  const ok = await G.ev((id) => { const F = window.__epi.framing(); F.end(false); window.__epi.emptying()._tp().shot = null; return F.begin(F.PLACES.find(d => d.id === id)); }, id); await G.run(1); const s = await shot(); say(ok && s.on === id && s.held && s.can, id + ': he is seen, and can still walk', JSON.stringify(s));
  await G.run(9); const e = await shot(); say(!e.on, id + ': and it ends by itself');
}
// looking back
await G.ev(() => { const E = window.__epi, F = E.framing(); E.enterZone('church', [.5, 0, 7]); }); await G.until(() => window.__t.free(), { max: 40 });
await G.ev(() => { const E = window.__epi, F = E.framing(), D = F.PLACES.find(d => d.id === 'bench'); E.emptying()._tp().shot = null; F.begin(D); const p = E.playerAnchor.position; E.camera.rotation.set(0, Math.atan2(-(D.pos[0] - p.x), -(D.pos[2] - p.z)), 0); }); await G.run(3); say(await G.ev(() => !window.__epi.framing().S.on), 'if he looks straight at it, it shuts'); await G.run(2); say(await G.ev(() => window.__epi.storyFlags.has('looked-back')), 'and he is told something');
// the mirror
await G.ev(() => window.__epi.enterZone('abattoir', [8.3, 0, 8.4])); await G.until(() => window.__t.free(), { max: 40 }); await G.ev(() => { window.__epi.emptying()._tp().shot = null; window.__epi.framing().end(false); window.__epi.framing().look(); }); await G.run(5.5);
const m = await G.ev(() => { const E = window.__epi, F = E.framing(); return { on: !!F.S.mirror, there: F.Q.swarm.visible, eyes: F.Q.eyes.filter(e => e.visible).length, alive: ['ines', 'ottavio', 'anna', 'dario', 'sergio', 'marta', 'pino', 'gabri', 'walter', 'livia', 'franco'].filter(k => E.mortality.here(k)).length }; }); say(m.on && m.there && m.eyes === m.alive, 'as many pairs of eyes as there are of them', JSON.stringify(m)); await G.run(7); say(await G.ev(() => !window.__epi.framing().S.mirror && window.__t.free()), 'and then an empty door');
say(!G.errs.length, 'no script errors', G.errs.slice(0, 3).join(' | ')); await quit(bad ? 1 : 0);
