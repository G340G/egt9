# 3. Engineering audit of EPISTASSI (egt2, HEAD 0a3f6c2, v71)

Static reading plus `node --check` (all pass). **Nothing was run**: no browser, tests or frame timings. "Confirmed" means followed in the code, not reproduced. Performance gains are estimates. Line numbers refer to egt2. violence, rig, padania and outings were not read in full.

## 1. Architecture

- Plain ES modules, Three 0.160 from a CDN, no build. `js/game.js` is 9,576 lines (947 KB) and owns the globals: zones, `storyFlags`, `collected`, `journal`, the loop, input, doors, tragedies. `society.js` is 3,325 lines (relations, offers, motives, errands, feuds), `emptying.js` 2,710 (Tobia's body, knife, ditch, hospital, plugs).
- **Wiring**: game.js 9487-9576. About ten factories `createX(G)`, each with a hand-made bag of closures. The same helpers are rewritten in many bags. emptying builds primo.js itself (2698).
- **Loop** (`loop`, 5239): frame cap; player, targets, zone and rigs; missions, notebook, outings; society; emptying (with primo); vanishing; horror, weather, director, HUD (`elapsed` advances here); lens; `storyTick`; peril; padania, deaths, dread, church; lights, shadows; batcher; render. One exception before `composer.render` freezes the picture for good.
- **State**: memory only. localStorage holds settings, view and low-strain. `EVIDENCE_SAVE_KEY` is only ever removed (5166), so **there is no save game**. Restart reloads the page, so nothing leaks. The risk is `comeTo()` (5187), which continues in the same memory.
- **Flags**: two sets, `storyFlags` (game) and `R.flags` (society `has/set`, 771), plus `RITE`, `tragedy`, `V.told`. Read by `missionSteps` (3861), `STAGE_FLAGS` (5929), `requiresFlag`, and TRAGEDY `ripe`.
- **Clocks**: emptying `later` is wall-clock setTimeout (24); society uses game time (`R.timers`); vanishing uses `elapsed`. game.js has about 90 raw `setTimeout` lines.

## 2. Defects

**A. Hard softlock: drowned at the ditch, then "open your eyes". Confirmed.**
`drownStart` calls `G.block(true)` (emptying 1609); only `drownEnd` unblocks (1729). Losing the breath calls `G.die` (1671). `canComeTo` is true on the road, and `emptying.comeTo` (1739) only nulls `RITE.drown`. `emptyBlock` stays true, so `playerInputEnabled()` (game 2203) is false for good. The `#drown` murk stays on screen; lantern, fill light and stake stay on the road; the attackers keep their lean and 'YXZ' rotation order. The test bot always wins.
*Fix*: one `cleanup()` for `drownEnd` and `comeTo`, which also clears the block.

**B. A clue locked behind a person who can die. Mechanism confirmed; how often is unknown.**
`collectClue` (2952) refuses the list, fork, mass register, photograph and CD player until `talked-ines`, `-ottavio`, `-remo`, `-widow` are set (1857, 1858, 1979, 5684, 5686). Only the dialogue sets those flags (3091-3097). The old cult deaths handle Ines and Ottavio by ending the game (1038-1041); feuds (`stageFeud`, society 1768) do not, and `feudCandidate` (1729) does not exclude either as victim. Any gun makes this certain.

**C. `returnHome` resurrects the dead. Confirmed.**
society 785 has no death check: it re-parents the body, seats it and makes it visible. `sendTo`, `walkTo` and `keepHome` (784-787) have none either. Reachable whenever someone dies during a walk or a delayed return: `endTalk` after 3 s (837), `ditchEnd` (1743), plugs `wake` (2325).

**D. The footprints question can be lost. Confirmed, consequence only.**
vanishing.js about 98-107: `V.told='asking'`, then an offer with no `leave`. `offer` closes silently on distance, zone change or a newer offer (society 367, 651, 1094). Neither `told-prints` nor `kept-prints` is ever set. The tragedy sign (game 6047) has the same hole: neither "spoke" nor "looked away" is recorded.

**E. Walking away from the knife can stall Act I. Confirmed by reading, medium.**
`refuse('left')` sets `RITE.hemoPending` (emptying 748). The haemorrhage then waits until he is **seated** (2700), and Il Primo's exit refuses to start while it is pending (primo.js 115). If `S.placeDenied`, his own chair refuses him (society 322); only the spare seats work, and nothing says so.
*Fix*: after 40 s in the room, run it standing.

**F. Threads that stop when Il Primo leaves. Confirmed for the caller, effect suspected.**
`gatherStart` returns without him (society 562), and `gatherEnded` (3111) is the only caller of `pinoGoes`, `darioGoesDown` and `sergioCanal`. If they have not fired by the end of Act I they never do. Feuds survive through `feudTick`.

**G. Late timers. Confirmed.**
Emptying's `later` runs while paused, after death and across `comeTo`; under 25 fps game time slows and these do not. The hazard death (game 3061) fires 1.1 s later whatever zone he is in.

**H. Lost queue actions. Suspected.**
`clearLines()` drops queued actions, offers included; there are about a dozen callers. Hospital, ditch and plugs recover by themselves.

**I. Dead code, about 60 KB. Confirmed by callers.**
`startStationOld` and its tables (game 6210-6660), `placeStalkerOld`, `updatePresenceOld`, `updatePorchPrimoOld`, `MISSIONS` (3832, used only for a difficulty tier), and the canal killing in emptying (1332 onwards, `startCanal` 1763, `canalReportTick` 1799), test hook only.

**Checked and fine**: the car crash (an ending; `canComeTo` excludes that zone); the wardrobe (`enterZone` resets it); tragedies (cast rechecked); hospital and plugs with few people left; duplicate listeners (none found).

## 3. Performance

Already good: 60 fps cap, GPU-timed resolution scaler (pace.js), batching (batch.js), fixed light counts (`lightBudget` 9061), shadows every second frame, point-light cubes every fourth.

Likely main costs. CPU: rigs (`driveRig`, everyone in the visible zone), drawing bodies, `missionSteps`. GPU: per-pixel lights (up to 13), 4x MSAA, two shadowed point lights (six faces each), the 17-sample lens, bloom.

| # | Saving | Expected gain | Risk |
|---|---|---|---|
| 1 | Compute `missionSteps()` once per frame. It is built at least 4 times (3926, 3941, 3942, 5247), each time a list of closures and joined strings | Small CPU, clearly less garbage and stutter | Low; invalidate when a flag or clue is added |
| 2 | Freeze corpses: skip `driveRig` once settled (5147 and 7162 have no death check, so bodies are fully posed every frame) and stop their matrix updates | One rig less per body; needed if the gun adds bodies | Low; walls, sheets and drowned bodies need a look |
| 3 | `driveRig` at 20 Hz for people out of view or beyond 20 m (no such gate now) | Possibly the largest CPU gain at a table of 12 | Medium: contact poses and scenes must opt out |
| 4 | Let the scaler drop MSAA from 4 to 2 before it drops resolution (296) | Good on integrated GPUs | Low; targets are rebuilt once, a brief hitch |
| 5 | Second shadowed point light static unless something near it moves | Up to six room renders every fourth frame | Medium: frozen shadows of walkers |

**Gun rule**: a muzzle flash must not add a light, because a changed light count recompiles every shader (a visible hitch). Use a sprite and briefly raise an existing lamp.

## 4. A gun and arbitrary deaths

**Two truths today**: `R.dead` (society) and `npc.fate` (game). `alive()` (society 779) checks both, `aliveP` (game 5935) only `fate`. Five removal paths each do a different part: `memberDies` (society 794), `memberGone` (3310, sets no `fate`), `feudDone` (1790), `retireNPC`/`leaveBody` (game 6131/6109), `hideMember` (emptying 1942).

**Places that assume somebody is alive**

- *Progress*: the five clue gates in B; Il Primo until `primo-gone` (primo.js `start`; society 562); Don Remo for the Franco tragedy (5981).
- *Movement*: society 784-787; emptying 1743 and 2325.
- *Old deaths*: game 1041 ends the game if Ines or Ottavio falls.
- *Stage directions naming people*. `deadSpeaker` (game 4392) filters only "NAME:" lines, and only `fate === 'dead'`, not 'gone':
  - primo.js 203-204, 441-442 (Ines, Dario), epilogue 454-455 (Marta, Ines);
  - emptying 647, 740, 749 (Dario), 696 and 916 (Ines), 1046-1056 (Franco, Ines, Il Primo), 1932-1951 (Walter, Franco, Ines), 1986 (Pino), 2189, 2233;
  - vanishing.js answers (Walter, Franco, Sergio, Pino, Dario);
  - game 6104 (Ines sets the place);
  - society 738-760 (endings), 3242 (`plotScene`).
- *Line rewrite*: after `primo-gone`, "IL PRIMO:" becomes "INES:" (game 4399) even if Ines is dead.

**Already safe**: tragedies, hospital, plugs, short-handed knife game, empty ditch, church service.

**Smallest safe design**: one module `js/mortality.js`.

1. `remove(k, how, {zone, x, z, body})` is the only door. It sets `fate` and `R.dead` together; removes the person from interactables, moves, beckon, private walk, talk, feud, meeting, errands and motives; closes an open offer **through its `leave`**; releases pose, override and weapon; lays the body; then calls every `onGone(k)`. The five old paths become calls to it.
2. Guards at the top of `returnHome`, `sendTo`, `walkTo`, `keepHome`: dead means return.
3. `clueOpen(item)`: the flag is set **or** that person is gone. The "talk" objective counts as done when the person is gone.
4. `them(k, text, otherwise)` for stage directions. A missing `otherwise` drops the line.
5. While a scene is running the gun cannot be raised. This removes most of the matrix.
6. The gun is found **only after `primo-gone`**, and holds few rounds.

Aim with the existing target finder, not physics. Consequences can reuse `witnesses`, `affect`, `conflict`, `buildAftermath` and `leaveBody`, with no new per-frame work.

## 5. Adding features without growing game.js

Pattern: `createX(ctx)` returns `{ tick, onEnterZone, onGone, comeTo }`, registered in one list. The loop runs the list with a try/catch per system, so a broken feature is switched off instead of freezing the picture.

**First refactor (small, do it before any feature):**

1. **Owned blocks**: `block('ditch', true)` in a Set; input is blocked while the Set is not empty; `comeTo` clears it. Fixes the whole class of A.
2. **One scheduler**: `after(seconds, fn, scope)` on game time, `cancel(scope)`. Emptying's `later` becomes this; `comeTo` cancels open scenes.
3. **One shared `ctx`** for new modules; leave the old bags alone.
4. **`offer` always resolves**: with no `leave`, closing it calls `onTimeout`. Fixes D for every caller.

Then `mortality.js`, then the gun. Do not split game.js now: high risk, no gain. Delete the dead code (I) in egt9 in its own commit.

## 6. Tests

**Covered**: the whole road by a bot (`mandatory-path.mjs`, also busy and idle), killers outside, the photograph, a generic `comeTo`, some lost questions.

**Not covered**: losing at the ditch; wrong ditch answers; walking off from the knife; the denied chair; the crash; losing the footprints question; anybody missing at any step; frame cost.

**Worth writing, in order**

1. **Watchdog in every run**: fail if input is blocked for more than 20 s with no scene, page or offer open.
2. **comeTo matrix**: die from each source, wake, walk 2 m. Finds A at once.
3. **Removal matrix**: remove each member at each step and finish the road. Required before the gun ships.
4. **No resurrection**: after a removal, that person is never visible and upright again.
5. **Static lint in node**: offers without `leave` or `onTimeout`; `block(true)` without an owner; new raw `setTimeout` in modules; stage directions naming a member outside `them()`.
6. **Budget**: draw calls and visible lights per zone against a stored baseline from egt2.

**Order of work**: A with owned blocks; offers; `mortality.js`; tests 1-4; savings 1 and 2; then the gun.
