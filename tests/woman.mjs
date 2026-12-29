// The woman by the canal: she comes by herself, says one thing to a man who stands still, is not there if he walks up to her,
// says the seven things once each, and then there are fourteen pairs of shoes on the bank.
import { open, quit } from './harness.mjs';
const G = await open(); let bad = 0; const say = (ok, what, more = '') => { console.log(`${ok ? '✓' : '✗'} ${what}${ok ? '' : ' ' + more}`); if (!ok) bad++; };
const W = (f, a) => G.ev(f, a);
await W(() => { const E = window.__epi; E.enterZone('road', [0, 0, 14]); E.storyFlags.add('visited-home'); });
const free = () => G.until(() => window.__t.free() && window.__epi.ctx.quiet(), { max: 60 }), put = (x, z, yaw) => G.ev(([x, z, y]) => { const E = window.__epi; E.playerAnchor.position.set(x, 0, z); E.camera.rotation.set(0, y, 0); }, [x, z, yaw]);
await free(); await put(0, 14, 0); await W(() => { window.__epi.woman().S.next = 0; });
say(await G.until(() => !!window.__epi.woman().S.on, { max: 40 }), 'she comes by herself');
await W(() => { const E = window.__epi, w = E.woman(); if (w.S.on) w.S.on.q.set(1.5, 0, 3); }); await G.run(.1);
say(await G.until(() => window.__epi.woman().S.n === 1, { max: 40 }), 'he stands still and she says the first thing', JSON.stringify(await W(() => { const S = window.__epi.woman().S; return [S.n, S.on, S.speed]; })));
await put(1.2, 5.5, 0); await G.run(2); say(await W(() => !window.__epi.woman().S.on), 'he walks up to her and she is not there');
for (let i = 1; i < 7; i++) { await free(); await put(0, 14, 0); await W(() => { const E = window.__epi; E.woman().come(new E.ctx.THREE.Vector3(1.5, 0, 3)); }); await W((i) => { window.__want = i; }, i); await G.until(() => window.__epi.woman().S.n > window.__want, { max: 40 }); await put(1.2, 5.5, 0); await G.run(2.2); }
say(await W(() => window.__epi.woman().S.n) === 7, 'seven things, once each', String(await W(() => window.__epi.woman().S.n)));
say(await W(() => window.__epi.storyFlags.has('shoes-out')), 'there are shoes on the bank'); await free();
await W(() => window.__epi.zones.road.interactables.find(i => i.id === 'the-shoes').run()); await G.run(6); say(await W(() => !!window.__epi.woman().S.scene), 'he counts them');
await G.run(21); say(await W(() => !window.__epi.woman().S.scene && window.__epi.woman().tone() === 0) && await free(), 'and may go');
say(!G.errs.length, 'no script errors', G.errs.slice(0, 3).join(' | ')); await quit(bad ? 1 : 0);
