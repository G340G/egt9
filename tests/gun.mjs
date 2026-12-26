// EPISTASSI — the pistol in Sergio's radio (egt9): found, refused where it must be, used, and what comes after.
//   npm run test:gun            --part=house | field
import { open, quit, args } from './harness.mjs';
let bad = 0; const say = (ok, t, d = '') => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${t}${d ? '  ' + d : ''}`); };
const part = (n) => !args.part || args.part === n;
async function fresh(to = 'without') { const G = await open(); await G.ev((to) => { window.__t.jump(to); window.__t.home(); window.__epi.emptying().primo._P.goneAt = 0; }, to); await G.run(4);
  G.lines = () => G.ev(() => (window.__lines || []).map(l => l[1])); G.pick = (rx) => G.ev((rx) => { const b = [...document.querySelectorAll('#social button')].find(b => new RegExp(rx).test(b.textContent)); b?.click(); return !!b; }, rx);
  // quiet: nothing else going on, on his feet
  G.calm = async () => { for (let i = 0; i < 40; i++) { await G.ev(() => { window.__t.answer(); window.__epi.clearLines(); const s = window.__epi.society(); if (s.S.seated) s.standExt(); }); await G.run(1); if (await G.ev(() => window.__epi.gun().free())) return true; } return false; };
  // stand in front of somebody and look at the middle of them
  G.face = (k, d = 2.2) => G.ev(([k, d]) => { const E = window.__epi, n = E.ctx.person(k), T = E.ctx.THREE, w = n.object.getWorldPosition(new T.Vector3()), y = n.object.rotation.y, a = E.playerAnchor.position; a.set(w.x + Math.sin(y) * d, 0, w.z + Math.cos(y) * d); n.rig.head.getWorldPosition(w); w.y -= .3; const e = E.ctx.camera.getWorldPosition(new T.Vector3()); E.ctx.camera.position.set(0, 1.63, 0); const dx = w.x - a.x, dz = w.z - a.z; E.look.yaw = Math.atan2(-dx, -dz) - Math.PI * 0; E.look.pitch = Math.atan2(w.y - 1.63, Math.hypot(dx, dz)); E.ctx.camera.rotation.order = 'YXZ'; E.ctx.camera.rotation.set(E.look.pitch, E.look.yaw, 0); E.ctx.camera.updateMatrixWorld(true); }, [k, d]);
  return G; }

if (part('house')) {
  const G = await fresh();
  say(await G.ev(() => !!window.__epi.zones.home.interactables.find(i => i.id === 'sergio-radio')), 'the radio is there when Il Primo is not');
  await G.calm(); await G.ev(() => { window.__epi.zones.home.interactables.find(i => i.id === 'sergio-radio').run(); }); await G.pick('back off'); await G.run(9); say(await G.pick('Take it'), 'the back comes off, and there is something in it'); await G.run(1);
  say(await G.ev(() => window.__epi.gun().S.have && !window.__epi.gun().out), 'it goes into his pocket, not his hand'); await G.calm();
  await G.ev(() => window.__epi.gun().key('KeyR')); say(await G.ev(() => window.__epi.gun().out && !window.__epi.ctx.torch), 'light or gun');
  say(await G.ev(() => window.__epi.gun().fire()) === false, 'it does not fire if it is not raised');
  await G.ev(() => { const s = window.__epi.society(); s.offerExt('A QUESTION', '(?)', [['Yes', () => {}]], {}); window.__epi.gun().S.up = 1; }); say(await G.ev(() => window.__epi.gun().fire()) === false && await G.ev(() => window.__epi.gun().S.rounds) === 2, 'nor in the middle of a question'); await G.pick('Yes'); await G.calm();
  // the first: an accident
  const before = await G.ev(() => ({ w: window.__epi.society().S.rel.walter.grievance, d: window.__epi.society().S.rel.dario.trust }));
  await G.ev(() => { if (!window.__epi.gun().out) window.__epi.gun().key('KeyR'); window.__epi.ctx.keys.add('KeyZ'); }); await G.run(1.5); let who = false; for (let i = 0; i < 6 && who !== 'franco'; i++) { await G.calm(); await G.ev(() => { if (!window.__epi.gun().out) window.__epi.gun().key('KeyR'); window.__epi.gun().S.up = 1; }); await G.face('franco', 1.6); who = await G.ev(() => { const g = window.__epi.gun(); g.S.rounds = 2; g.S.shots.length = 0; g.S.up = 1; return g.fire(); }); if (who === false) await G.run(2); }
  say(who === 'franco', 'it hits the one it is pointed at', String(who)); await G.ev(() => window.__epi.ctx.keys.delete('KeyZ')); await G.run(1.2);
  say(await G.ev(() => { const E = window.__epi, n = E.ctx.person('franco'); return E.mortality.gone('franco') && n.dead && n.object.visible && Math.abs(n.object.rotation.x + Math.PI / 2) < .05; }), 'he is dead, and on the floor');
  await G.run(22); const after = await G.ev(() => ({ w: window.__epi.society().S.rel.walter.grievance, d: window.__epi.society().S.rel.dario.trust })); say(after.w > before.w && after.d > before.d, 'it is not the same thing for everybody', JSON.stringify([before, after]));
  const L = (await G.lines()).join('\n'); say(/Warm water/.test(L), 'they do not call anybody. They fill the basin');
  say(await G.ev(() => window.__epi.gun().heard('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one').includes('\u2003')), 'half of what they say does not arrive');
  say(await G.ev(() => window.__epi.gun().heard('(He looks at the chair for a long time and at the window for a long time.)') === '(He looks at the chair for a long time and at the window for a long time.)'), 'what he sees has no holes in it');
  if (args.why) console.log(await G.ev(() => { const E = window.__epi, s = E.society(), r = s._req; return JSON.stringify({ t: E.ctx.elapsed, zone: E.ctx.zone, asks: E.gun().S.asks, at: E.gun().S.at, busy: E.gun().S.busy, ui: s.S.ui?.title, scene: r.scene, seated: !!s.S.seated, v: E.society().violence().V.scene?.type, own: [...E.kernel.owners], it: !!E.zones.home.interactables.find(i => i.id === 'shot-franco'), ended: window.__t.ended(), story: E.sceneNow()?.type }); }));
  await G.calm(); await G.ev(() => { window.__epi.zones.home.interactables.find(i => i.id === 'shot-franco').run(); }); await G.run(14); say(/You say it to/i.test((await G.lines()).slice(-6).join(' ')), 'and it only ever works on him', (await G.lines()).slice(-6).join(' / '));
  say(await G.ev(() => /by hand/.test(window.__epi.ledgerHtml?.() ?? 'by hand')), 'the ledger has it');
  // the second: somebody asks
  await G.calm(); await G.ev(() => { window.__epi.gun().S.asks = 1; window.__epi.clearLines(); }); for (let i = 0; i < 60 && !(await G.ev(() => window.__epi.storyFlags.has('gun-asked'))); i++) { await G.ev(() => { window.__t.answer(); if (window.__epi.society().S.gather.active) window.__epi.society().S.gather.active = null; }); await G.run(1); }
  const W = await G.ev(() => window.__epi.gun().S.wait?.k); say(!!W, 'somebody asks for the second one', String(W));
  await G.ev(() => window.__epi.enterZone('road', [0, 0, 5])); await G.run(2); say(await G.ev(() => { const w = window.__epi.gun().S.wait; return w?.stage === 'there' && w.n.object.parent === window.__epi.zones.road.group && w.n.object.visible; }), 'and is where he said he would be');
  await G.run(3); await G.ev(() => { window.__epi.gun().S.wait.until = 1; window.__epi.gun().S.asks = null; window.__epi.enterZone('home', [0, 0, 5]); }); for (let i = 0; i < 40 && !(await G.ev(() => window.__epi.storyFlags.has('gun-refused'))); i++) { await G.ev(() => { window.__t.answer(); }); await G.run(1); }
  say(await G.ev((W) => window.__epi.storyFlags.has('gun-refused') && window.__epi.ctx.person(W).object.parent === window.__epi.zones.home.group, W), 'nobody comes, and he goes back in');
  // he comes to on the porch. They do not
  await G.ev(() => { window.__epi.triggerDeath('A TEST', 'x'); }); await G.run(6); await G.ev(() => { const b = [...document.querySelectorAll('#death-screen button')].find(b => /eyes/i.test(b.textContent)); b?.click(); }); await G.run(12); say(await G.ev(() => window.__epi.mortality.gone('franco') && !window.__epi.gun().out && window.__epi.ctx.canAct() !== undefined), 'the dead stay dead when he comes to');
  // given back
  await G.ev(() => window.__epi.enterZone('home', [0, 0, 5])); await G.run(1); await G.calm(); await G.ev(() => { const g = window.__epi.gun(); if (!g.out) g.key('KeyR'); g.intercept(window.__epi.ctx.person('sergio')); }); await G.pick('Give it'); await G.run(1); say(await G.ev(() => window.__epi.storyFlags.has('gun-given') && !window.__epi.gun().S.have && !window.__epi.gun().out), 'it can be given back');
  say(!G.errs.length, 'no script errors', G.errs.slice(0, 3).join(' | ')); await G.page?.close?.();
}
if (part('field')) for (const shoot of [true, false]) {
  const G = await fresh('ditch'); await G.ev(() => { const E = window.__epi; E.gun().take(); E.storyFlags.delete('jacket-back'); E.storyFlags.add('jacket-missing'); for (const k in E.society()._req.motives) E.society()._req.motives[k].alive = false; E.enterZone('road', [0, 0, 5]); });
  let on = false; for (let i = 0; i < 60 && !on; i++) { await G.ev(() => { window.__t.answer(); window.__epi.clearLines(); window.__epi.storyFlags.delete('jacket-back'); }); await G.run(1); on = await G.ev(() => !!window.__epi.gun().S.field); }
  say(on, 'somebody is crossing the field in his jacket'); if (!on) continue;
  if (shoot) {
    // something in the way: a miss, and he goes on walking
    say(await G.ev(() => { const E = window.__epi, g = E.gun(), T = E.ctx.THREE, Q = g.S.field, w = Q.n.object.position, a = E.playerAnchor.position, m = new T.Mesh(new T.BoxGeometry(4, 6, 4), new T.MeshBasicMaterial()); m.position.set((w.x + a.x) / 2, 1.5, (w.z + a.z) / 2); E.zones.road.group.add(m); m.updateMatrixWorld(true); E.clearLines(); if (!g.out) g.key('KeyR'); const dx = w.x - a.x, dz = w.z - a.z; E.look.yaw = Math.atan2(-dx, -dz); E.look.pitch = 0; const c = E.ctx.camera; c.rotation.order = 'YXZ'; c.rotation.set(0, E.look.yaw, 0); c.updateMatrixWorld(true); g.S.up = 1; const r = g.fire(); E.zones.road.group.remove(m); g.S.rounds = 2; return r === 'miss' && !!g.S.field && !E.storyFlags.has('gun-field-shot'); }), 'with something in the way it is a miss, and he goes on walking');
    await G.run(3); const r = await G.ev(() => { const E = window.__epi, g = E.gun(), T = E.ctx.THREE, Q = g.S.field, w = Q.n.rig.head.getWorldPosition(new T.Vector3()), a = E.playerAnchor.position; E.clearLines(); if (!g.out) g.key('KeyR'); w.y -= .3; const dx = w.x - a.x, dz = w.z - a.z; E.look.yaw = Math.atan2(-dx, -dz); E.look.pitch = Math.atan2(w.y - 1.63, Math.hypot(dx, dz)); const c = E.ctx.camera; c.rotation.order = 'YXZ'; c.rotation.set(E.look.pitch, E.look.yaw, 0); c.updateMatrixWorld(true); g.S.up = 1; return [g.out, g.free(), g.fire(), Object.keys({ ui: E.society().S.ui, scene: E.society()._req.scene, seated: E.society().S.seated, act: !E.ctx.canAct() }).filter(k => ({ ui: E.society().S.ui, scene: E.society()._req.scene, seated: E.society().S.seated, act: !E.ctx.canAct() })[k]).join(), [...E.kernel.owners].join(), E.emptying().RITE.hospital?.phase, !!E.emptying().RITE.game, E.sceneNow()?.type, !!E.emptying().RITE.plugs, E.white().on, E.society().violence().V.scene?.type]; });
    await G.run(12); say(await G.ev(() => window.__epi.mortality.gone('pino') && window.__epi.storyFlags.has('gun-field-shot')), 'it was Pino', JSON.stringify(r)); say(/It is not him/.test((await G.lines()).join('\n')), 'and he sees who it was');
  } else { for (let i = 0; i < 60 && await G.ev(() => !!window.__epi.gun().S.field); i++) { await G.ev(() => window.__epi.clearLines()); await G.run(1); } say(await G.ev(() => window.__epi.storyFlags.has('gun-let-go') && window.__epi.mortality.here('pino') && window.__epi.ctx.person('pino').object.parent === window.__epi.zones.home.group), 'let go, he is back in the house'); }
  say(!G.errs.length, 'no script errors', G.errs.slice(0, 3).join(' | '));
}
console.log(bad ? `\nFAIL — ${bad}` : '\nPASS'); await quit(bad ? 1 : 0);
