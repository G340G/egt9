// EPISTASSI — the small things every part of the game stands on (egt9).
//   block(owner, on)        who is holding the controls. A Set of names: letting go of yours never lets go of another's.
//   after(sec, fn, scope)   one clock for "a little later": it is the game's own (`elapsed`), so a death or an ending
//                           stops it and a slow machine does not run ahead of the picture. cancel(scope) drops a scene's.
//   open(name, abort)       a scene that has taken the picture or somebody's body. If he dies in the middle of it, `abort` puts
//   close(name)             everything back (props, lights, poses); its timers (scope = name) and its block go with it.
//   use(name, sys)          a system: { tick(dt, t), onEnterZone(name), onGone(k, how, info), comeTo() }. Each hook runs in
//                           its own try/catch: one that throws is reported, and put to sleep after a few in a row.
export function createKernel({ now, onHold = () => {}, report = (e) => console.error(e) }) {
  const owners = new Set(), timers = [], systems = [], scenes = new Map();
  function block(owner, on = true) {
    if (typeof owner !== 'string') throw new TypeError('block(owner, on): the owner is a name');
    if (on) { owners.add(owner); onHold(); } else owners.delete(owner);
  }
  function after(sec, fn, scope = '') { const T = { at: now() + Math.max(0, sec || 0), fn, scope }; timers.push(T); return T; }
  // cancel(scope): everything a scene had pending; cancel(timer): one of them. Unscoped timers are only ever cancelled one by one
  function cancel(what) {
    if (!what) return 0; let n = 0;
    for (let i = timers.length - 1; i >= 0; i--) if (timers[i] === what || timers[i].scope === what) { timers[i].off = true; timers.splice(i, 1); n++; }
    for (const T of running) if ((T === what || T.scope === what) && !T.off) { T.off = true; n++; }
    return n;
  }
  function open(name, abort) { scenes.set(name, abort); }
  function close(name) { scenes.delete(name); }
  // coming to: whatever was going on is put away, and nobody is holding the controls any more
  function abortScenes() {
    for (const [name, abort] of [...scenes]) { scenes.delete(name); cancel(name); owners.delete(name); try { abort?.('came-to'); } catch (e) { report(e); } }
    owners.clear();
  }
  const due = []; let running = [];
  function runTimers() {
    if (!timers.length) return; const t = now(); let any = false;
    for (const T of timers) if (t >= T.at) { any = true; break; }
    if (!any) return;
    // taken out before they run, in the order they were meant for: what one of them schedules waits for the next frame
    for (let i = timers.length - 1; i >= 0; i--) if (t >= timers[i].at) due.push(...timers.splice(i, 1));
    due.reverse().sort((a, b) => a.at - b.at);
    running = due.splice(0); for (const T of running) if (!T.off) { T.off = true; try { T.fn(); } catch (e) { report(e); } }
    running = [];
  }
  function guard(S, hook, args) {
    const f = S.sys[hook]; if (!f || S.asleep) return;
    try { f.apply(S.sys, args); if (hook === 'tick') S.bad = 0; }
    catch (e) { S.errors++; S.last = e; if (S.bad++ < 3) report(e); if (S.bad >= 8) { S.asleep = true; report(new Error(`system "${S.name}" put to sleep after ${S.bad} errors: ${e?.message || e}`)); } }
  }
  function use(name, sys) {
    const i = systems.findIndex(S => S.name === name), S = { name, sys, bad: 0, errors: 0, asleep: false, last: null };
    if (i >= 0) systems[i] = S; else systems.push(S); return sys;
  }
  return { block, blocked: () => owners.size > 0, held: (o) => owners.has(o), owners, open, close, abortScenes, scenes,
    after, cancel, runTimers, timers, use, systems,
    tick: (dt, t) => { for (const S of systems) guard(S, 'tick', [dt, t]); },
    emit: (hook, ...args) => { for (const S of systems) guard(S, hook, args); } };
}
