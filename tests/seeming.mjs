// Things that are somebody from far away: a coat, some cuttings, a saint, the damp, four aprons. Each is a thing from near, has a slip in it,
// is not quite as he left it afterwards; seven slips, and then there are fourteen pairs of shoes on the bank.
import { open, quit } from './harness.mjs';
const G = await open(); let bad = 0; const say = (ok, what, more = '') => { console.log(`${ok ? '✓' : '✗'} ${what}${ok ? '' : ' ' + more}`); if (!ok) bad++; };
const W = (f, a) => G.ev(f, a), free = () => G.until(() => window.__t.free() && window.__epi.ctx.quiet(), { max: 60 }), into = (z, p) => G.ev(([z, p]) => window.__epi.enterZone(z, p), [z, p]);
await W(() => { const E = window.__epi; E.enterZone('road', [0, 0, 14]); E.storyFlags.add('visited-home'); E.storyFlags.add('primo-gone'); }); await free();
await W(() => { const E = window.__epi; E.playerAnchor.position.set(-20, 0, 1); E.camera.rotation.set(0, Math.atan2(11, 4), 0); });
say(await G.until(() => { const s = window.__epi.seeming(); return s.L[0].met && s.grain() > .2; }, { max: 20 }), 'from the road the coat is somebody');
await W(() => { window.__epi.playerAnchor.position.set(-29.6, 0, -1.6); }); await G.run(2.5); say(await W(() => window.__epi.seeming().L[0].known && window.__epi.seeming().grain() < .1), 'from near it is a coat');
const read = async (zone, id, at) => { await into(zone, at); await G.run(1); await free(); await W((i) => { const E = window.__epi, z = E.zones[Object.keys(E.zones).find(k => E.zones[k].interactables.some(q => q.id === 'seem-' + i))]; z.interactables.find(q => q.id === 'seem-' + i).run(); }, id); await G.run(1); };
await read('road', 'coat', [-29.6, 0, -1.6]); await read('road', 'cuttings', [-11, 0, 13]); await read('church', 'saint', [-6, 0, 4]); await read('ruin', 'damp', [6, 0, 2]); await read('abattoir', 'aprons', [-10, 0, 2]);
say(await W(() => window.__epi.seeming().S.n) === 5, 'five slips in five things', String(await W(() => window.__epi.seeming().S.n)));
await into('road', [0, 0, 14]); await G.run(1); say(await W(() => window.__epi.seeming().L.every(o => o.moved || o.zone === 'road')), 'behind his back they are not as he left them');
await into('home', [0, 0, 6]); await G.run(.5); await read('road', 'coat', [-29.6, 0, -1.6]); await read('church', 'saint', [-6, 0, 4]); say(await W(() => window.__epi.seeming().S.n === 7 && window.__epi.storyFlags.has('shoes-out')), 'seven, and the shoes are on the bank');
await into('road', [-20, 0, 7]); await G.run(1); await free(); await W(() => window.__epi.zones.road.interactables.find(i => i.id === 'the-shoes').run()); await G.run(6); say(await W(() => !!window.__epi.seeming().S.scene), 'he counts them');
await G.run(20); say(await W(() => !window.__epi.seeming().S.scene && window.__epi.storyFlags.has('shoes-counted')) && await free(), 'and may go');
say(!G.errs.length, 'no script errors', G.errs.slice(0, 3).join(' | ')); await quit(bad ? 1 : 0);
