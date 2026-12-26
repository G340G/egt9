# 2. Gameplay and systems

**Basis.** Source reading of `/home/user/egt2/js`, plus one full bot run of `mandatory-path.mjs` in a scratch copy that logged the society's state (it passed). Not played by hand; one sample. The specification is untested. `soc` = society.js, `emp` = emptying.js. **[D]** = lead decides.

## 1. How it really works

**Player:** clues and talk (`missionSteps`, game 3861), gestures (`soc.gesture` 131), being questioned (`soc.ask` 388), favours (`REQ` 843, `ERRAND` 1571), repairs (`JOBS`), knife game, ditch, dodging (`startReflex`).

**House alone:** rumours (`tellRumour` 153), motives into attacks (`click`, `planFor`), feuds (`feudTick` 1734), a death quota (`tragedyOwed`), `attention` (2063).

**They meet** at the table, in `reactScene` (violence.js 405) and in the notebook.

**Where it is cut off**

1. **The table dies with Il Primo.** `gatherStart` (561) returns without him: no dinner, `feudSign`, denied place or `chooseSituation` after Act I. In my run gatherings stayed at 1 to the end. Three departures hang on the same call (engineering).
2. **La Veglia is almost unreachable.** `vegliaReady` (2176) needs him present, attention 4 and five people. My run reached 4 only as he left.
3. **Endings collapse.** `computeEnding` (723) tries Exclusion, then Disintegration if conflicts + 1.5 x deaths >= 3. Three witnessed deaths are owed, so Abandonment, Departure and Witness are normally shut. My run got Exclusion.
4. **STORY.md's four final acts are never offered.** `revealEndingChoices` (3214) skips its menu; `resolveEnding`'s texts are dead code.
5. **`S.between`, the feud data, is invisible** until the ending's ledger.
6. **`houseLean` (7205) and `BODY.implicated`** measure complicity but change little.
7. **Dying helps Tobia:** `comeTo` caps grievances and defuses motives.

## 2. Walking and pressing E

- **Errands:** newspaper, list, fork, beam, register, photograph, Discman, six darkroom records, three candles; all of `outings.js` (which also never clears if its asker dies).
- **Real play:** knife game, ditch, plugs, and hospital, the strongest choice in the game.
- **Real but unseen:** "where is he?" creates victims; the player never learns it.
- **False agency:** "Say something" at an armed death (`showSign`) only postpones it. The final act does not exist.

## 3. Specification, by value against cost

### 0. Give the table a host
`host()` replaces `primoPresent()` in `gatherStart`, `vegliaReady` and the departures. After `primo-gone`: Tobia if in the chair, else the first living of Ines, Dario, Walter, Anna.

> INES: He would say something now. (Nobody says it.) Eat.

*Failure:* under three alive, no gathering; host dies mid-meal, close through `gatherEnded`. *Test:* two gatherings and a veglia after `primo-gone`, none during a rite.

### (a) Believing: `js/belief.js`

**Data.** `{ primo, bianco: 0..1, log }`. Never shown or announced. Each act counts once, at most .12. States: sceptic (<.35), drawn, taken (>.7). Absorbs `houseLean` and `BODY.implicated`.

| Act | Hook | Effect |
|---|---|---|
| Sits in his chair; wears his jacket | `gesture` | primo ++ |
| Answers for him | vanishing.js `answer` | primo ++ |
| Asks what he whispered; follows prints or his own misreading | `WHISPER`, `misreadTick` | primo + |
| Watches a death without looking down | deaths.js | bianco ++ |
| Says Aurelio's words at the ditch | `ditchAsk` | bianco ++ |
| Earplugs; Discman to the end | plugs, Discman | bianco + |
| Reads the heater report | `collectClue` | bianco - |
| Drives to hospital; stops a feud | `hospitalTick`, `feudInterrupted` | both - |

**Changes**
- *Perception:* a cigarette end still warm; one set of prints too many; the B flat drops out a second *before* something happens. Each has an ordinary explanation.
- *Notebook:* a sceptic writes measurements, a taken Tobia conclusions (`nbHand`, misreading rate).
- *Choices:* a sceptic can say "It was the heater." A taken Tobia sees it begun and struck out.
- *People:* the faithful speak lower; Sergio stops confiding. WALTER: "You used to ask what it was. I liked you then."

*Failure:* missions never read belief; if every option would be withheld, show all. *Tests:* each act counts once; the four extremes finish the path; no empty offer.

### (b) The gun: `js/gun.js`, on engineering's `js/mortality.js`

**Where.** I back the creative report: Sergio's father's old pistol, inside Sergio's radio (`JOBS.radio`). It opens **only after `primo-gone`**; if Sergio is dead the set stays on the sideboard and still opens. No mission mentions it. He can leave it, return it, or drop it in the ditch.

**Rounds [D].** Creative says one. I propose **two**: the first can be called an accident, the second cannot.

**Handling.** `R` draws (R, G, X, B are free). Right mouse or `Z` (now zoom, `updateZoom` 4004) raises. Left click fires if raised and pointer-locked. It takes the torch hand: **light or gun**. No crosshair or counter. The shot uses the logical first-person camera: a narrow cone like `findTarget` (3375), then `soc.los` (2753). Fear widens the tremor.

**Refused** during dialogue, documents, any `storyScene`, `R.scene` or `V.scene`, while seated, in any rite, carry or drive, during a reflex. It can never be turned on himself.

**Who.** The eleven, Remo, the Widow. Never Il Primo: a figure in the fog leaves a hole in a sheet on a line.

**After a killing:** `mortality.remove(k, 'shot')`, then:
1. *Witnesses* (`witnesses` 105, plus the zone by sound): protectors and confidants gain grievance, others fear, the faithful **trust**.
2. *Body* stays (`leaveBody`), also after Tobia "opens his eyes".
3. *Chair:* the place is laid, the bowl filled. The next table plays `reactScene`.
4. *The house makes room for it.* INES, washing his hands: "Warm water. It comes off if you don't rub." DARIO: "How long, after?"
5. *Ledger* (`ledgerHtml` 2843): the shot is already in it, with the seconds, the ink wet.

**What each absence does.** *Ines:* bowls laid empty. *Gabri:* Ines sets two places, sits at neither. *Anna:* her lamp stays out. *Franco:* Walter does his work, badly. *Dario:* the recorder runs on. *Walter:* his keys, a way out. *Pino:* the van radio plays until the battery dies. *Sergio:* "That was my father's." *Marta:* the sculpture keeps no face. *Livia:* Ottavio plays one note. *Ottavio:* Livia tears up her notes, happy, and frightened by it. *Remo:* nobody explains the candles. *Widow:* her door stands open.

**The second round.** One of the faithful sits down opposite him. WALTER: "I'm not asking you to. I'm only telling you where I'll be."

**Always finishable.** The register needs `talked-remo`; photograph and Discman need `talked-widow`: if that person is gone, open the clue and pass the talk step (`clueOpen`). Ditch, hospital and plugs already pass with few or no people. `tragedyOwed` and the path test must count his killings. `epilogue` (primo.js 449) and `finaleThenV6` name people who may be dead: filter them.

**Endings.** Opens *The Laid Table*; closes Abandonment if the promised person is dead.

**Tests.** Each of 13 shot at each phase after `primo-gone`, then finish; five random pairs; firing in every refused state does nothing; the dead stay dead after `comeTo`; gun never found, path unchanged.

### (c) Feuds: `js/feuds.js`

**Data.** Per pair `{ heat, state, cause, knows }`, seeded from `SOCIAL` and `S.between`. States: quiet, cold, ripe, outside, over.

**Seeing it.** At table, who is not passed the bread; in the notebook, a line between two names, once witnessed.

**Verbs,** in `requestGate` (1015), one per visit: *repeat* what he heard (heat +), *twist* it (++, `exposeLater` may catch him), *carry* an object back (-), *say nothing* (both remember).
- **Feed:** `stageFeud` comes sooner.
- **Calm:** interrupting still works; mending needs an act with each.
- **Exploit:** a ripe rival draws off a hunter (`outsideTick` 2782), and then owns Tobia's secret.

**First four:** Ottavio/Livia (her notes), Dario/Sergio (recording against witness), Franco/Pino (leaving), Ines/Anna (feeding). OTTAVIO: "She writes down what I might have played. Ask her for one page that I did."

`feudCandidate` (1729) needs violence >= .55, so only Dario, Walter, Franco and Gabri attack. Others end differently: Livia burns the notes; Anna stops laying a place. One feud ends in relief.

*Failure:* one side dies, state is over and the survivor lays that place; one ripe feud at a time, never during a rite or hunt. *Tests:* each verb once; calm all four with no feud death; feed one through sign, scene, aftermath; remove either side in every state.

### (d) Two further mechanics

**His chair.** After Act I Tobia may take it and decide who sits beside whom, which feeds or calms feuds. The house sleeps better. That is the trap: primo ++. *Test:* never sitting is always possible.

**Three ways to witness.** Holding E already looks at the floor. Standing still and looking writes the seconds in his notebook, beside Il Primo's. Stepping in gives "Say something" a real chance, once per person, if trust is high or the feud known. *Test:* all three resolve every played death, and a save still leaves the quota satisfiable.

### Endings: `js/endings.js`

| Physical act at the platter | Offered |
|---|---|
| Open the windows; touch nothing | always |
| Sit in the fourteenth place | bianco drawn |
| Say the thirteen names | he testified, or is a sceptic |
| *The Host:* they wait at the head of the table, and he uses Il Primo's sentence without noticing | primo taken |
| *The Laid Table:* twelve bowls, nobody; he must sit | three or fewer alive, one by his hand |

Exclusion and Abandonment colour these. *Test:* every act reachable, no dead person speaks.

## 4. Cut or merge

- **Cut:** `*Old` functions, old `MISSIONS` (3831), `false &&` branches, cemetery sniper, `cleaverScene`, abattoir hooks.
- **Merge:** outings into feuds, as objects carried between two people; `chairsTick`, `huddleTick`, `warningTick` into one visible table sign.
- **Shorten:** six darkroom records to three.
- **Fix:** `V` both changes the view and wipes blood.

## 5. Build order

| # | Piece | Owns | Needs |
|---|---|---|---|
| 0 | Engineering's fixes | engineering | - |
| 1 | `host()` | integrator | 0 |
| 2 | Mortality | mortality.js | 0 |
| 3 | Belief | belief.js | 0 |
| 4 | Feuds, chair | feuds.js | 1, 2, 3 |
| 5 | Endings | endings.js | 2, 3 |
| 6 | Gun | gun.js | 2, 3, 5 |
| 7 | Witnessing | deaths.js | 3 |
| 8 | Cuts | integrator | all |

Each piece owns its test file. 1, 2 and 3 can run together, then 4 and 5. **Only the integrator edits `game.js`, `society.js` and `emptying.js`,** from each author's list of hook lines. If time is short, ship 0, 1, 2, 3 and 5; the gun without them is only a gun.

**Not checked:** feel of aiming, frame cost, how often feuds ripen in play, whether dinners after Act I slow the pace.
