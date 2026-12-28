#!/usr/bin/env node
// =============================================================================
// Killed in the middle of something, and then not: does he really come back?
//
//   npm run test:coming-to                 every way of dying that can be forced
//   npm run test:coming-to -- --fast       the ones that used to leave him unable to move (about a minute)
//   npm run test:coming-to -- --only=ditch
//
// Each case starts a scene, kills him inside it, presses the button under the death, waits for the porch, and then:
// nobody holds the controls, no scene is open, no veil is over the picture, the way he sees is upright, and with a key
// held down he walks two metres. All of them in one game, one death after another, as it would be.
// =============================================================================
import { open, quit, args } from './harness.mjs';

const die = () => window.__epi.triggerDeath('THE TEST', 'He stopped.');
const E = 'window.__epi';
const CASES = [
  // name, stage, where, how it starts, when it has begun, seconds into it, how he dies (default: he just does)
  { n: 'an accident', to: 'night', zone: 'road', fast: true },
  { n: 'with a crate in his arms', to: 'without', zone: 'road', start: () => { const E = window.__epi, c = E.loft().S.crates[1]; E.playerAnchor.position.set(c.x - 1, 0, c.z); E.zones.road.interactables.find(i => i.id === 'crate-1').run(); }, on: () => window.__epi.loft().holding, wait: 1, after: () => window.__epi.loft().holding ? 'he is still carrying it' : '', fast: true },
  { n: 'at the steel door', to: 'without', zone: 'road', start: () => { const E = window.__epi; E.loft().build(); E.enterZone('loft', [2.4, 0, 0]); E.zones.loft.interactables.find(i => i.id === 'loft-door').run(); }, on: () => window.__epi.loft().S.asked, wait: 4 },
  { n: 'while Franco bleeds', to: 'night', zone: 'home', start: () => { window.__t.table(); window.__epi.emptying().RITE.gameDone = 'refused'; window.__epi.emptying()._hemo('self'); }, on: () => window.__epi.tragedyBusy().scene, wait: 6, fast: true },
  { n: 'while Il Primo stands up', to: 'night', zone: 'home', start: () => { window.__t.table(); window.__epi.emptying().primo._start(); }, on: () => window.__epi.emptying().primo.busy, wait: 7, after: () => window.__epi.storyFlags.has('primo-gone') ? '' : 'Il Primo has not gone out' , fast: true },
  { n: 'lost under the water of the ditch', to: 'ditch', zone: 'road', start: () => { window.__epi.playerAnchor.position.set(-44, 0, -53.4); window.__epi.emptying()._drown('accuse'); }, on: () => !!window.__epi.emptying().RITE.drown, wait: 0, how: 'wait', fast: true },
  { n: 'killed while he is held under', to: 'ditch', zone: 'road', start: () => { const m = window.__epi.emptying(); m.RITE.ditch = null; m.RITE.canalDone = false; m.RITE.drown = null; window.__epi.playerAnchor.position.set(-44, 0, -53.4); m._drown('accuse'); }, on: () => !!window.__epi.emptying().RITE.drown, wait: 4 },
  { n: 'with a question open', to: 'without', zone: 'home', start: () => { window.__asked = ''; window.__epi.ctx.offer('A TEST', '', [['Yes.', () => {}]], { lost: (w) => { window.__asked = w; } }); }, on: () => !!window.__epi.society().S.ui, wait: 1, after: () => window.__asked === 'came-to' ? '' : `the question was never closed (${window.__asked})`, fast: true },
  { n: 'carrying somebody out to the car', to: 'without', zone: 'home', start: () => { const m = window.__epi.emptying(); m.RITE.canalDone = true; m.RITE.canalAt = -1000; window.__t.table(); m._collapse(); m._hospital(); }, on: () => window.__epi.kernel.held('hospital'), wait: .5 },
  { n: 'falling, with the earplugs', to: 'ledger', zone: 'home', start: () => { window.__t.table(); window.__epi.emptying()._plugs(); window.__epi.emptying()._fall('went'); }, on: () => window.__epi.kernel.held('plugs'), wait: 1.5, fast: true },
  { n: 'at the shrine on the road', to: 'without', zone: 'road', start: () => { window.__epi.kernel.block('padania', true); window.__epi.kernel.open('padania', () => {}); }, on: () => window.__epi.kernel.held('padania'), wait: .5 },
  ...['hands', 'cup', 'cord', 'van', 'cleaver'].map(k => ({ n: 'by somebody of the house: ' + k, to: 'without', zone: 'home', how: `(() => { const S = ${E}.society(), k = ['walter','dario','franco','marta','livia'].find(k => S.ext.alive(k)); S._kill(k, '${k}'); })()`, fast: k === 'hands' }))
].filter(c => (!args.fast || c.fast) && (!args.only || c.n.includes(args.only)));

const G = await open(); let bad = 0; const t0 = Date.now();
for (const c of CASES) {
  const fail = await play(c).catch(e => e.message); if (fail) bad++;
  console.log(`${fail ? '  ✗' : '  ✓'} ${c.n.padEnd(40)} ${String(Math.round((Date.now() - t0) / 1000)).padStart(4)} s real${fail ? '\n      ' + fail : ''}`);
}
async function play(c) {
  G.errs.length = 0; await G.ev((c) => { window.__t.jump(c.to); if (c.zone === 'home') window.__t.home(); else window.__epi.enterZone('road', [0, 0, -5]); }, { to: c.to, zone: c.zone });
  await G.run(2); if (!(await G.until(() => window.__t.free(), { max: 60 }))) return 'he is not free before it starts';
  if (c.start) { await G.ev(c.start); await G.run(.2); if (!(await G.until(c.on, { max: 20, answer: false }))) return 'the scene did not start'; if (c.wait) await G.run(c.wait); }
  if (c.how !== 'wait') await G.ev(c.how || die);
  if (!(await G.until(() => !!window.__t.ended(), { max: 90, answer: false }))) return 'he did not die';
  await G.run(3);
  const b = await G.ev(() => { const b = ['cometo-death', 'cometo-ending'].map(i => document.getElementById(i)).find(b => b && b.style.display !== 'none' && b.closest('.active')); if (!b) return false; b.click(); return true; }); if (!b) return `no way back is offered (${await G.ev(() => window.__t.ended())})`;
  if (!(await G.until(() => !window.__t.ended() && window.__t.zone() === 'road' && window.__t.free(), { max: 40 }))) return 'he does not get the controls back: ' + await G.ev(() => JSON.stringify({ zone: window.__t.zone(), block: [...window.__epi.kernel.owners], open: [...window.__epi.kernel.scenes.keys()], what: window.__epi.sceneNow()?.type || '', ...window.__epi.tragedyBusy() }));
  const held = await G.ev(() => { const K = window.__epi.kernel, v = document.getElementById('empty-veil'), r = window.__epi.emptying().bodyRoot?.()?.rotation, cam = window.__epi.ctx.camera.rotation, L = [];
    if (K.owners.size) L.push('held by ' + [...K.owners]); if (K.scenes.size) L.push('still open: ' + [...K.scenes.keys()]); if (v && +v.style.opacity > .01) L.push('a veil over the picture');
    if (Math.abs(cam.z) > .2) L.push('he sees sideways ' + cam.z.toFixed(2)); if (r && Math.abs(r.x) > .3) L.push('his body is lying down ' + r.x.toFixed(2)); if (window.__epi.emptying().RITE.drown) L.push('the drowning goes on'); return L.join('; '); });
  if (held) return held;
  const a = await G.ev(() => window.__t.at()); let far = 0;
  for (const k of ['KeyS', 'KeyW', 'KeyD', 'KeyA']) { await G.page.keyboard.down(k); for (let i = 0; i < 8 && far < 2; i++) { await G.run(.4); const b = await G.ev(() => window.__t.at()); far = Math.max(far, Math.hypot(b[0] - a[0], b[1] - a[1])); } await G.page.keyboard.up(k); if (far >= 2) break; }
  if (far < 2) return `he walks ${far.toFixed(2)} m`;
  if (c.after) { const m = await G.ev(c.after); if (m) return m; }
  return G.errs.length ? 'script errors: ' + [...new Set(G.errs)].slice(0, 3).join(' | ') : '';
}
console.log(`\n${bad ? 'FAIL' : 'PASS'} — ${CASES.length - bad} of ${CASES.length}`);
await quit(bad ? 1 : 0);
