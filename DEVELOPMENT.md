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
| **0. Foundation** | Owned input blocks, game-time scheduler, offers that always resolve, `mortality.js`, system registry, `coming-to` and `removal` tests | **done** |
| **1. The change in Tobia** | `belief.js`, a host for the table, `white.js` (the cellar and the six endings), ledger as notebook, the whisper, the collar and the jacket | built and tested; review by engineer and playtester still to do |
| **1b. Faces** | Who they look at, how they react, expression (the playtester's first complaint) | **done**: `attention.js`; expressions still barely read at table distance |
| **2. The house as people** | Each member's private Bianco, feuds, his chair, the carton that cannot be put down | built and tested. `confide.js`: standing still near one of the eleven makes them talk (`test:confide`). `carton.js`: the round of milk before the knife, a semitone a mouthful; then it is in his hand, and only the earth by the ditch will take it. `chair.js`: from Il Primo's place he moves people; parted, a feud goes out, side by side it grows (`test:carton` for both) |
| **3. The gun** | `gun.js`, aftermath by witness, the second round | built and tested (`npm run test:gun`): the radio, two rounds, light or gun, the basin, the one who asks, the man in the field, half his hearing. Reviewed by the engineer: seven defects, all fixed (a missed shot that froze Pino in the field; the one who waits by the van moved by two systems; a dead Don Remo saying Mass; the aftermath lost if he died straight after; torch, first-sight lines, pistol on the death screen) and by the playtester: nine more, all fixed (see 6c). Brought forward before 2 because the author asked for it by name |
| **4. Images and prose** | The label, the beam, the man on all fours; dates; "nobody" and "somebody" halved; dead code cut | `figure.js`: the head-and-body drawing on the label (the face turns, the shadow does not), cut unfinished into Marta's beam, and Walter on all fours under a lamp. About 210 reflexive "nobody / somebody" sentences removed or replaced with something that can be seen (from about 470 to about 270). 28 unused functions deleted (480 lines) |

After every milestone the engineer and the playtester review it separately, then `test:path`, `test:killers`, `removal` and photographs. Nothing is called done that has not been seen working in the running game.

## 6. What the playtester found, and where it stands

Scores for version 71: gameplay 4, design 5, horror 6, characters 5, places 8, uniqueness 8, writing 7, technical 5. Full report: `docs/reports/4-playtest.md`.

| Problem | State |
|---|---|
| Characters do not look or react | they turn to whoever speaks, each in their own time (1b) |
| The climax collapses after the earplugs | Earplugs shortened (13 s of looks, at most 40 s standing), nobody chatters during them; the 130 s of voice-over are gone |
| No final choice; endings ignore the night; the dead are named as alive | Six endings, each a physical act; nobody dead is named as alive |
| The dead and vanished keep acting | Fixed where found; `test:removal` guards it |
| 169 seconds of opening without control | about 80 s; seven of the eleven now introduce themselves when he comes near. Target still 60 |
| Text cut at a colon | fixed |
| Red screen over scenes | a scene is no longer seen through the nosebleed |
| Table picture flat, white patch on Il Primo's face on the porch | open |
| Violence without consequences | done for the pistol (each person differently, the place laid, the absence later, one who does not forgive); Walter's and the attackers' deaths still open |
| The interface narrates the horror | the worst lines removed, the rest open |
| Dates and ages that contradict each other | fixed (5 January 2006 everywhere; Franco, Dario, the Widow, the photograph) |

Also open: the wall note that opens during the drive; clues lost with a dead owner are now told by somebody else or found on paper; there is no saved game.

## 6b. The six endings (`js/white.js`)

He touches the platter. The picture hangs at the lamp, over a man on his hands and knees. E lets go. Then he is on his feet with the needle down, and nothing asks him anything.

| What he does | Ending | Needs |
|---|---|---|
| Forces the shutter, three times | *The Window* | nothing |
| Sits in the fourteenth chair | *The Fourteenth Place* | easier the more he believes; a sceptic has to sit three times |
| Says who was in each of the thirteen chairs | *Thirteen Chairs* | the burned photograph |
| Goes up the stairs | *Still Turning* | |
| Goes up in the jacket | *The First* | the jacket on, and he has come to resemble him; two people alive |
| Goes up to an empty house | *The Laid Table* | three or fewer alive |

Lifting the needle does nothing, every time. The social ending of version 71 (exclusion, disintegration, abandonment, departure, witness) is the second paragraph of the last page.

## 6c. Second review (after 0.3.0)

Playtester's scores for the new parts: gameplay 6 (was 4), horror 7 (6), characters 6 (5), writing 8 (7), technical 6 (5). Not a full night, and not a person at the keyboard.

| Seen | Now |
|---|---|
| The table went on talking about cards after a shot | Everybody looks at the floor, one after another, then at him; forty seconds in which nobody changes the subject; one chair scrapes. Whoever is shot at the table stays at the table |
| Shots at some seats always missed | The beam of the lamp over the table is a mesh, and stopped them. Nothing transparent does any more |
| Bodies toppled like planks | The knees go first; the way they fall is the way there is room |
| The endings told a second, contradicting story | Only what he did is listed under them |
| Whoever asked to meet him by the wall never came (broken by the shorter introductions) | Two functions had the same name. Fixed |
| The disc went blank for three seconds | The door it passed through is out of the picture |
| The man in the field was named before he was reached, had no bag and no jacket | He has both, passes near enough to be seen, and is nobody until Tobia stands over him |
| Missing words hit directions and questions | Places, questions and his own voice are exempt; a missing word is a dash |
| The handwriting came from the internet, and its sevens have no bar | The typefaces are in `assets/fonts`; the clue is now that the sevens have **no** bar, in a country where everybody bars them |

## 6d. Third review (0.5.0: the milk, his chair, the head and the body)

An engineer read the new modules; every finding was a real one and is fixed. The rest was found in the running game.

| Found | Now |
|---|---|
| From his chair Tobia could send somebody to change places with a man at the harpsichord, or at the fridge | Only the people who are at the table |
| He could sit in Ines, once she has taken that place | The place is hers while she is alive |
| One feud stirred up from the chair counted as several, and decided the ending | Counted once |
| Leaving in the middle of the milk: it went on, and its lines arrived on the road | It stops on somebody without him |
| Whoever has the carton is killed: the dead man could still drink | The round is over, and it is on the floor |
| "X didn't drink" could never be offered: the only one who pretends was not at the table | It is Livia, and it is Gabri who takes it out of the fridge |
| Walter shot on his hands and knees stood up first in order to fall | He goes down from where he is |
| "Where is he?" could wait for ever for a silence at the table; the night stopped there | It waits, then cuts across them |
| Finding a clear view of whoever is drinking cost a tenth of a second a ray | It looks only at what stands on the cloth |

## 7. Limits of what is known

The reports on story, systems and engineering come mostly from reading the code. The playtester's report comes from the running game and may change the order above. Heat on a real computer has not been measured: this machine has no graphics card.

- **A hitch at the wheelbarrow.** `stutter.mjs --only=six` says one shader (instanced, not transparent: probably the drops in `gore.spray`) is still built on the first frame of that scene. It is older than round 10. Everything else in that test is built ahead.
- **Memory in tests.** A page is about 1.1 GB. More than three at a time and the browser is killed, or scenes run so late that they fail (`nephew`, `stutter`); `removal` needs more than 15 minutes in one go, so run it by `--part=` or `--only=`.
- **Going into a room** (round 11). What used to be built in the doorway: the torch's visible beam, the white door and the black window in the house, the lens's second pass for every number of lamps, faces with normals, and every geometry of the room. Now `emptying.ready()` makes the things, and `lamps.js` builds the shaders, asks each what it takes, and draws every shape once out of sight, before he starts. `stutter.mjs --only=home`: 0 shaders on going in, the longest frame 641 ms before and 161 ms after (software rendering). If a new scene stops for a moment, it is nearly always something made the first time it is shown: make it in a `ready()`.
