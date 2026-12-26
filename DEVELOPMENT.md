# egt9: central development document

The lead agent keeps this page. It says what the game is, what has been decided, what is being built and what is known to be wrong. The specialists' full reports are in `docs/reports/`.

## 1. What the game is

**One sentence.** A piano tuner who can explain every sound comes to a house where everybody dies of one that does not exist, and stops wanting the explanation.

**The engine.** Il Bianco needs a witness who came out alive. Il Primo needs a god who cannot contradict him. Each is the other's only proof, so when Il Primo vanishes the faith gets stronger: *he is gone, so it is real; it is real, so nobody killed him.*

**Tobia's two arcs.** Towards Il Primo: skeptic, recognised, obsessed with the mystery, and at last imitating him. Towards Il Bianco: skeptic, believer, obsessed. The player causes both and is never told so.

**The logos** is one word nobody heard. Each member translates it wrongly, and feeds, spares or kills by that translation. Death is "knowledge" because the dead cannot correct anybody.

## 2. Principles

1. Atmosphere first: still fog, one light source, a frontal picture. No rain, nothing bright in the air.
2. Nobody explains. The heater, the drug and the tape are there for whoever looks; the game never chooses between them and the miracle.
3. The members are people with a void, not monsters. Every one of them is right about something.
4. The house forgives everything. That is the horror. No killing is punished by a game over.
5. The game's own rules can be used against the player, but never cheat: whatever turns on them was visible before.
6. Red only for what is wet. No gore without a person in it.
7. No more work per frame than version 71. The game must not heat an ordinary computer.
8. The road can always be finished, whoever is dead.

## 3. Decisions

| Question | Decision | Why |
|---|---|---|
| Which night? Brief: January. Ledger and notebook: December. | The night of 5 January 2006, the eve of Epiphany; the Mass was on the same night in 1977. | Epiphany is the showing of a god. It is also the night the plain burns the *vecia*: one far glow in the fog, never reached. |
| Il Primo is 38, so he was nine in 1977. | Kept, and noticed. He cannot be the man in the ledger. | It prepares the first twist. |
| Is Il Primo a man or a place? | A place at the table. His jacket has had other owners, and the last tape in the collar is blank. | It joins the search for him, Tobia's obsession and the ending called *The Host*. |
| Rounds in the gun: one (creative) or two (systems)? | Two. | The first can be a mistake. The second cannot, and the house itself will ask for it. |
| Is the gun announced? | No. No mission names it, and the game can be finished without knowing it exists. | It is a temptation, not equipment. |
| Can Il Primo be shot? | No. A figure in his jacket can: it is Pino, finally leaving. | The search for him must not end with a body. |
| Do dinners go on after Act I? | Yes. The table finds a host, and it can be Tobia. | The house stopped living when Il Primo left. This was the largest hole in version 71. |
| How is belief shown? | Never as a number. In what the notebook writes, what people stop saying, and what he can no longer say himself. | |
| New stories or repairs first? | Repairs first. | A gun in version 71 would have closed the road for good. |

## 4. The three turns

1. **The collar** (Act III). Name tapes sewn one over another; the fourth is blank with the needle still in it.
2. **The ledger is your notebook** (slaughterhouse). Same hand. It lists what the player did, down to the seconds spent looking away. The names he crossed out since Act I moved to the front of the queue to die. Only deaths that were already due change order.
3. **The head in the disc** (cellar). The picture hangs at the lamp, above a man on his hands and knees, with a cord from the lens into his collar. The keys move the lamp. The body goes to the platter without being asked.

And the last page: the player writes what was whispered. In the next game Il Primo says it.

## 5. Build plan

One integrator writes `js/game.js`, `js/society.js` and `js/emptying.js`. Everything else is a module with one owner and its own test.

| Milestone | Pieces | State |
|---|---|---|
| **0. Foundation** | Owned input blocks, game-time scheduler, offers that always resolve, `mortality.js`, system registry, `coming-to` and `removal` tests | being built |
| **1. The change in Tobia** | `belief.js`, a host for the table, `endings.js`, ledger as notebook, the whisper, the collar, the cellar, his trade | next |
| **2. The house as people** | Each member's private Bianco, `feuds.js`, his chair, the carton that cannot be put down | |
| **3. The gun** | `gun.js`, aftermath by witness, the second round | after 0, 1 and 2 |
| **4. Images and prose** | The label, the beam, the man on all fours; dates; "nobody" and "somebody" halved; dead code cut | |

After every milestone the engineer and the playtester review it separately, then `test:path`, `test:killers`, `removal` and photographs. Nothing is called done that has not been seen working in the running game.

## 6. Known problems in version 71

- Drowning at the ditch and then waking froze the controls (fixed in `egt2` 71.1; fixed here by milestone 0).
- Clues held by Ines, Ottavio, Don Remo and the Widow are lost if that person dies.
- Dinners, the vigil and three departures stop when Il Primo leaves.
- Most nights end in the same two endings; four final acts are written and never offered.
- Somebody who dies while walking can be put back on their feet.
- There is no saved game.

## 7. Limits of what is known

The reports on story, systems and engineering come mostly from reading the code. The playtester's report comes from the running game and may change the order above. Heat on a real computer has not been measured: this machine has no graphics card.
