// EPISTASSI — the lit window: crates, climbing, who is knocking, the needle (egt9).   node tests/loft.mjs
import { open, quit } from './harness.mjs';
let bad = 0; const say = (ok, t, d = '') => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${t}${d ? '  ' + d : ''}`); };
const G = await open(); await G.ev(() => { window.__t.jump('without'); window.__epi.enterZone('road', [18, 0, 24]); }); await G.run(3);
const stand = (x, z, tx, tz, ty = 1) => G.ev(([x, z, tx, tz, ty]) => { const E = window.__epi, p = E.playerAnchor.position; p.set(x, 0, z); const c = E.ctx.camera, y = c.position.y; c.rotation.set(Math.atan2(ty - y, Math.hypot(tx - x, tz - z)), Math.atan2(-(tx - x), -(tz - z)), 0); }, [x, z, tx, tz, ty]);
const key = async (k, s = .1) => { await G.page.keyboard.down(k); await G.run(s); await G.page.keyboard.up(k); await G.run(.4); };
const free = () => G.until(() => window.__t.free() && !window.__epi.ctx.linesBusy(), { max: 40 });
const st = () => G.ev(() => { const E = window.__epi, S = E.loft().S; return { hold: S.hold?.i ?? null, c: S.crates.map(c => [+c.x.toFixed(2), +c.z.toFixed(2), c.lvl]), h: E.loft().height(E.playerAnchor.position.x, E.playerAnchor.position.z), y: E.ctx.camera.position.y, p: window.__t.at(), t: document.getElementById('prompt').textContent, z: window.__t.zone() }; });
let first = true;
for (const [i, dx] of [[0, 20.1], [1, 20.1], [2, 19.2]]) {
  await free(); let s = await st(); const [x, z] = s.c[i]; await stand(x - 1.1, z, x, z, .5); await G.run(.4); await key('KeyE'); s = await st(); say(s.hold === i, `crate ${i} lifted`, s.hold === i ? '' : s.t); await free();
  if (first) { first = false; await stand(9.9, 25, 5, 25); await G.run(.5); s = await st(); say(s.hold === null && s.c[0][0] === x, 'taken out of the yard it goes back where it was'); await free(); await stand(x - 1.1, z, x, z, .5); await G.run(.4); await key('KeyE'); await free(); }
  await stand(dx, 19.2, 25, 19.2, 1.2); await G.run(.4); await key('KeyE'); s = await st(); say(s.hold === null, `crate ${i} set down`, JSON.stringify(s.c[i]));
}
await free(); await stand(19.2, 19.2, 25, 19.2, 1.5); await G.run(.3); await key('KeyW', 1.4); let s = await st(); say(s.h > 1.2, 'he walks up onto the second', `${s.h.toFixed(2)} at ${s.p.map(v => v.toFixed(1))}`);
await stand(21.2, 19.2, 25, 19.2, 3); await G.run(1.5); s = await st(); say(s.y > 2.7 && /CLIMB IN/.test(s.t), 'his eyes are over the sill', `${s.y.toFixed(2)} ${s.t}`);
await key('KeyE'); await G.run(2.5); s = await st(); say(s.z === 'loft', 'he is in the room', s.z); await free();
const knock = async (what) => { await stand(2.3, 0, 3.4, 0, 1.45); await G.run(.4); const t = (await st()).t; await key('KeyE'); const o = await G.until(() => [...document.querySelectorAll('#social button')].some(b => /wind/.test(b.textContent)), { max: 15, answer: false }); if (o) await G.ev((w) => window.__t.answer(w), what); return o ? '' : t; };
for (const n of ['Tobia', 'Dario']) { const e = await knock(n); say(!e, `“${n}.” is asked for and refused`, e); await G.run(4); say(await G.ev(() => window.__epi.loft().S.dark > 0 && !window.__epi.loft().S.open), 'the light goes out, the door stays shut'); await G.run(17); }
say(!(await knock('wind')), '“The wind.”'); await G.run(9); say(await G.ev(() => window.__epi.loft().S.open), 'the door opens'); await free();
await stand(2.6, 0, 9, 0, 1.4); await key('KeyW', 1.9); s = await st(); say(s.p[0] > 5, 'he can walk through it', s.p.map(v => v.toFixed(1)).join());
await G.ev(() => { const it = window.__epi.zones.loft.interactables.find(i => i.id === 'hand-in'), p = it.point; window.__n = [p.x, p.z]; }); const n = await G.ev(() => window.__n), atHole = async () => { await free(); await stand(n[0] + 1, n[1] + .3, n[0], n[1], .5); await G.run(.5); }, has = () => G.ev(() => window.__epi.storyFlags.has('has-needle'));
for (const [i, sec] of [[1, 6.4], [2, 1.5]]) { await atHole(); const t = (await st()).t; await key('KeyE', sec); await G.run(1); say(/HAND IN/.test(t) && !(await has()) && await G.ev(() => !window.__epi.loft().S.arm), `he takes his hand back (${i})`, t); await G.run(7); }
say(await G.ev(() => window.__epi.zones.loft.interactables.find(i => i.id === 'needle').object.visible), 'after two, a matchbox lies on the floor'); await G.ev(() => { window.__epi.zones.loft.interactables.find(i => i.id === 'needle').object.visible = false; });
await atHole(); const t3 = (await st()).t; await key('KeyE', 14.5); say(await has(), 'he leaves it there, and is given the needle', t3 + ' ' + JSON.stringify(await G.ev(() => [window.__epi.loft().S.arm?.t, window.__epi.storyFlags.has('hand-given'), window.__epi.ctx.canAct()])));
await G.run(20); await free(); say(await G.ev(() => window.__t.free() && !window.__epi.loft().S.peer), 'and has looked through the fourteenth');
await stand(-2.4, 0, -3.3, 0, 1.7); await G.run(.4); await key('KeyE'); await G.run(2.5); s = await st(); say(s.z === 'road', 'he climbs back out', s.z);
say(!G.errs.length, 'no script errors', G.errs.slice(0, 3).join(' | ')); await quit(bad ? 1 : 0);
