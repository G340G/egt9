// EPISTASSI — the weigh-house: the car on its starter, the lamps on the safe, the dial, nothing (egt9).   node tests/safe.mjs
import { open, quit } from './harness.mjs';
let bad = 0; const say = (ok, t, d = '') => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${t}${d ? '  ' + d : ''}`); };
const G = await open(); await G.ev(() => { const E = window.__epi; window.__t.jump('without'); E.storyRef.tobiaCar.at = 'porch'; E.storyRef.tobiaCar.car.position.set(3.6, 0, 9); E.safe().home(); E.enterZone('road', [12.4, 0, -2.1]); }); await G.run(3);
const stand = (x, z, tx, tz, ty = 1) => G.ev(([x, z, tx, tz, ty]) => { const E = window.__epi, p = E.playerAnchor.position; p.set(x, 0, z); const c = E.ctx.camera; c.rotation.set(Math.atan2(ty - c.position.y, Math.hypot(tx - x, tz - z)), Math.atan2(-(tx - x), -(tz - z)), 0); }, [x, z, tx, tz, ty]);
const down = (k) => G.page.keyboard.down(k), up = (k) => G.page.keyboard.up(k), key = async (k, s = .1) => { await down(k); await G.run(s); await up(k); await G.run(.4); };
const free = () => G.until(() => window.__t.free() && !window.__epi.ctx.linesBusy(), { max: 40 }), prompt = () => G.ev(() => document.getElementById('prompt').textContent);
const st = () => G.ev(() => { const E = window.__epi, S = E.safe().S, c = E.storyRef.tobiaCar.car; return { lit: S.lit, ph: S.ph, B: +S.B.toFixed(2), step: S.step, n: ((Math.round(S.v) % 100) + 100) % 100, car: [c.position.x, c.position.z, c.rotation.y].map(v => +v.toFixed(2)), me: window.__t.at().map(v => +v.toFixed(2)) }; });
await free(); await stand(14.6, -2.1, 15.9, -1.8); await G.run(.6); say(/SAFE/.test(await prompt()), 'the safe is there', await prompt());
await key('KeyE'); let s = await st(); say(!s.ph && await G.ev(() => window.__epi.ctx.canAct()), 'without light it cannot be opened'); await free();
await stand(1.9, 9.3, 3.6, 9); await G.run(.5); say(/CAR/.test(await prompt()), 'the car', await prompt()); await key('KeyE'); await G.run(1.5); s = await st(); say(s.ph === 'car', 'he is at the wheel');
await down('KeyW'); await G.run(3); await down('KeyD'); for (let i = 0; i < 40; i++) { await G.run(.4); s = await st(); if (s.car[2] < -1.02) break; } await up('KeyD'); await up('KeyW'); await G.run(.5); s = await st(); say(s.car[2] < -.95 && s.car[0] > 4.2, 'it comes round on the starter', JSON.stringify(s)); say(s.B > .25, 'and the battery holds', s.B);
await key('KeyE', .2); await G.run(1); s = await st(); say(!s.ph && s.lit && await G.ev(() => window.__t.free()), 'he gets out, and the hut is lit', JSON.stringify(s));
await free(); await stand(14.6, -2.1, 15.9, -1.8); await G.run(.6); await key('KeyE'); s = await st(); say(s.ph === 'dial', 'he kneels to the dial', JSON.stringify(s));
for (const t of [13, 77, 14]) for (let i = 0; i < 60; i++) { s = await st(); const d = t - s.n; if (!d) { await G.run(.9); break; } await key(d > 0 ? 'KeyA' : 'KeyD', Math.abs(d) > 30 ? 1.6 : Math.abs(d) > 6 ? .5 : .1); }
s = await st(); say(s.step === 3 && s.ph === 'open', 'thirteen, seventy-seven, fourteen', JSON.stringify(s)); await G.run(16); await free(); s = await st();
say(await G.ev(() => window.__epi.storyFlags.has('safe-empty') && window.__t.free()), 'there is nothing in it, and he has the controls'); say(s.car[0] === 3.6 && s.car[1] === 9 && s.car[2] === 0, 'the car is at the porch', s.car.join());
say(!(await G.ev(() => window.__epi.safe().wants())), 'and it is done'); say(!G.errs.length, 'no script errors', G.errs.slice(0, 3).join(' | ')); await quit(bad ? 1 : 0);
