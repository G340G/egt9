// EPISTASSI — Il Primo goes out for a smoke (egt9).   node tests/primo.mjs
import { open, quit } from './harness.mjs';
let bad = 0; const say = (ok, t, d = '') => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${t}${d ? '  ' + d : ''}`); };
const G = await open(); await G.ev(() => { window.__t.jump('night'); window.__t.home(); }); await G.run(3);
await G.ev(() => { const E = window.__epi, R = E.emptying().RITE, T = E.storyRef.tableSeats; E.carton().S.done = true; E.carton().S.endAt = 0; R.gameDone = 'refused'; R.gameDoneAt = E.ctx.elapsed; R.hemoDone = true; R.hemoEndAt = E.ctx.elapsed; E.playerAnchor.position.set(T.top[0] + 2.1, 0, T.top[1] + 1.6); });
const t0 = await G.ev(() => window.__epi.ctx.elapsed), on = await G.until(() => !!window.__epi.emptying().primo._P.scene, { max: 90, step: .5 }), t1 = await G.ev(() => window.__epi.ctx.elapsed);
say(on, 'he stands up', Math.round(t1 - t0) + ' s after the hand');
const seen = []; for (let i = 0; i < 90; i++) { await G.run(1); const s = await G.ev(() => { const S = window.__epi.emptying().primo._P.scene; return S && [S.phase, S.leg, S.chair]; }); if (!s) break; if (seen[seen.length - 1]?.[0] !== s[0]) seen.push(s); }
const r = await G.ev(() => { const E = window.__epi, n = E.storyRef.primo || E.ctx.person?.('primo'); return { gone: E.storyFlags.has('primo-gone'), free: window.__t.free(), t: E.ctx.elapsed }; });
say(r.gone, 'he has gone', seen.map(s => s.join('/')).join(' ') + ', ' + Math.round(r.t - t1) + ' s'); say(r.t - t1 < 52, 'in less than fifty seconds'); say(r.free, 'and Tobia can move');
say(!G.errs.length, 'no script errors', G.errs.slice(0, 3).join(' | ')); await quit(bad ? 1 : 0);
