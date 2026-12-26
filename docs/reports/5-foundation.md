# EPISTASSI egt9 — the foundation (engineer)

Working tree of /home/user/egt9, nothing committed. egt2 untouched.

## 1. What changed, by file

**New**
- `js/kernel.js`: controls by owner (`block`), one game-time scheduler (`after`, `cancel`), open scenes (`open`, `close`, `abortScenes`), systems (`use`, `tick`, `emit`) with try/catch per hook; a system that fails 8 times in a row is put to sleep and says so.
- `js/mortality.js`: `remove(k, how, opts)`, `gone`, `here`, `them`, `told`, `clueOpen`.
- `tests/harness.mjs`, `tests/coming-to.mjs`, `tests/removal.mjs`; scripts `test:coming-to`, `test:removal`.

**js/game.js**: `emptyBlock` is gone. Timers and systems run after `updateHud`, only while the game runs, so pause and death stop them. `comeTo` aborts every open scene and emits `comeTo`. The tragedy sign recovers by itself if its question is lost. The old removals (cult fates, bell, chair, combine, off-screen deaths, Pino leaving) call `mortality.remove`; `retireNPC` is gone. Clues, the wall and the sixth statue use `mortality.told`. "IL PRIMO:" becomes "INES:" only if she is there, otherwise the line is dropped. `missionSteps` is built once a frame (again if a flag, clue or candle changes). A body stops being animated 2 s after it is laid. `ctx` is built just before `__epi`.

**js/emptying.js**: every block named; `later` is game time (`wall` only for sound and veil under an ending screen); ditch, knife, blood, hospital, earplugs, pills, finds: one end each, shared with coming to. After 40 s at home on his feet the hemorrhage runs. `onGone` drops whoever left from the knife, ditch, earplugs, pills, hospital. If nobody is left to play the knife, it is passed over after 90 s (it used to need 4 people present and then could not start).

**js/society.js**: `offer` always resolves (`leave`, `lost`, `onTimeout`); `alive`, `keepHome`, `returnHome`, `sendTo`, `walkTo` refuse whoever is out; `forget(k)` closes requests, whispers, feuds, plots, traps, motives of somebody who leaves; `memberDies`, `feudDone`, `memberGone`, Pino leaving go through `remove`. `lateThreads`: see 4.

**js/vanishing.js, primo.js, padania.js, violence.js, outings.js, deaths.js**: owners, scenes, `them()`, `remove`; the footprints question is asked once more if lost, then counts as kept to himself.

**Removed (each checked by grep in js/ and tests/)**: `startStationOld`, `updateStation`, the station tables and pastorale projector, `placeStalkerOld`, `updatePresenceOld`, `updatePorchPrimoOld`, the canal killing with its smile and its report, `ext.killed`, and what only they used. **Kept**: `MISSIONS` (still sets the difficulty tier), `fishPulse` (society calls it). Also unreferenced but not on my list, so left: `triggerKillScene`, `triggerAnnaScene`, `startFirstTeaScene`, `startPinoCombineScene`, `updateFinale`, `moveStalkerOld` and about 25 small helpers.

## 2. API for a new module

One object, `ctx` (game.js, before `__epi`), getters for state, functions for actions. `ctx.kernel.use(name, system)` plugs in.

```js
// js/gun.js
export function createGun(ctx) {
  const S = { t: 0 };
  function shoot(k) {
    ctx.block('gun', true);                                   // only 'gun' can let go of it
    ctx.open('gun', () => { /* he died in the middle: put lamp and poses back */ });
    ctx.after(.4, () => ctx.remove(k, 'gun', { body: 'lay' }), 'gun');   // 'gun' timers go with the scene
    ctx.after(3, () => { ctx.block('gun', false); ctx.close('gun'); }, 'gun');
    ctx.line(ctx.them('ines', '(Ines puts the plate down.)', '(Nobody gets up.)'));
  }
  return { shoot,
    tick(dt, t) { S.t += dt; },
    onEnterZone(name) {},
    onGone(k, how, info) {},       // info.fate: 'dead' or 'gone'
    comeTo() {} };                 // after a death, when he is on the porch again
}
// game.js, after ctx:  const gun = ctx.use('gun', createGun(ctx));
```

- `remove(k, how, { fate: 'dead' | 'gone', body: 'lay' | 'hide' | 'keep', zone, x, z, count, fear })`. Twice is harmless. 'gone' does not count among the dead unless `count: true`.
- `offer(title, text, options, { timeout, onTimeout, leave, lost, who })`. `lost(why)` when it is closed by something else; `lost: false` if the module asks again by itself. `who: 'ines'` closes it if she goes.
- `open` needs a matching `close`; a scene left open is only cleaned at the next coming to.

## 3. Tested, with real output

Run by the lead agent on the finished code: `test:path` PASS (1,910 s of game), `test:killers` 15 of 15, `test:coming-to` 16 of 16, `test:removal -- --fast` 16 of 16. The full removal matrix (42 cases) has not been run.

## 4. Decisions to look at

- **Threads F** (Pino's van, Dario's cellar, Sergio at the canal) now also start without Il Primo: 90 s of a quiet house at a time, one after another, only if promised before, never while the knife, blood, ditch, hospital, pills or earplugs are open. New lines only where the old ones named him ("Nobody watches him go."). For a player who accepted those requests and then had no gathering, this is the one visible change in a normal playthrough, and it was asked for.
- `gatherEnded` repeated Pino's and Dario's exits at every gathering; it no longer does while they are out.
- Three endings that put Il Primo on the porch after he had gone now say "Somebody".
- The Ines and Ottavio "KILLED" endings of the old cult fates are unchanged. They are not needed any more to protect the clues.

## 5. Not covered

- Sentences naming members outside the places I listed (journal entries, death scenes, `people.js`).
- Two members removed in the same second as a cutscene that is showing them.
- Matrix updates of bodies still run; only their animation is frozen.
