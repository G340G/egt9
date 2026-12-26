# 4. Critical playtest, EPISTASSI v71

**How I played.** One complete bot run (`qa/path-qa.mjs`, my copy of `mandatory-path.mjs`, PASS, no script errors), logging every line on screen (`qa/text.log`) and taking about 120 player's-eye frames (`qa/out`), plus 30 staged photographs. Times below are game-clock.

**Not covered.** I heard no sound: music, whispers and silences are unjudged. I did not play by hand, so difficulty, control feel and frame rate on a real GPU are unjudged. The bot teleports, takes first answers, refuses the knife and never wipes his nose; a person needs perhaps 10–20 minutes more. The script itself forced two deaths and two stuck states (about 15:45–18:35 below). I saw one ending, and no Anna or Sergio death. Items marked *code* I read, not saw.

## 1. The night

| Clock | What happens | Verdict |
|---|---|---|
| 0:00–1:00 | Road, 1977 newspaper, santella | **Grips.** An ideal first minute. |
| 0:47 | Il Primo's first words | **Fails.** A white blob covers his face (§3.3). |
| 1:23–4:12 | Introductions | **169 seconds without control** except three menu picks. Eleven people define Il Bianco in turn. Good lines, as a roll call; mystery explained before it is felt. |
| 4:12–5:20 | Ines, list, Ottavio, fork, beam | Errand chain. The seating list is excellent. |
| 5:20–6:30 | Knife game | Declining leaves you watching backs. Franco's cut ("that's the pump") is strong, but the shot is of a shirt. |
| 6:30–8:50 | Salt, coffee, cards, van | **Boring.** Over two minutes of unconnected small talk. |
| 8:50–10:20 | Whispers; Il Primo leaves | **Best scene in the game.** Jacket, twelve chairs, earplugs. |
| 10:33–12:00 | "Where is he?" | The key question sits behind a red screen, interrupted by a tablecloth, and asked twice. |
| 12:10–12:55 | Franco on the altar | **Grips.** "Not there. A finger lower." |
| 12:55 | Don Remo, 0.3 s later | **Unintentionally funny.** He offers small talk about vocations beside the corpse, then you light candles there. |
| 13:00–15:10 | Widow, Discman, dark room | Fetch list. The Widow gets one line. |
| 16:30–17:50 | Ditch, drowning, stake | **Grips.** "Then nobody ever held anybody." Then Walter's neck wound is ignored (§3.5). |
| 19:00–20:30 | Drive | Handsome, hollow: he dies at 72 seconds whatever you do. |
| 21:40–22:35 | Walter counts to ten | **Superb.** "Write down ten." |
| 22:50 | The ledger | **Superb idea.** Seconds per person, from this playthrough. |
| 24:40–26:00 | Livia, church falls | "I have a headache, Dario." / "So did they." Outstanding, and hidden by red. |
| 26:45–29:20 | The earplugs | **Collapses.** After the choice: two and a half minutes of soup, cats and a third "We were talking about the weather". |
| 29:20–33:00 | Cellar, ending | People depart by toast. No choice. Three and a half minutes, mostly voice-over. |

The player lacked control for about 886 of 1,977 seconds (45%). "Tobia wrote down what comes next" appeared 19 times, "THIRTEEN BREATHS. ONE IS OUT OF TIME" 17 times.

## 2. Looks

Photographs in `scratchpad/ph` unless noted.

1. **Road** (`qa-road-spawn`): outstanding. Symmetry, amber, clock at 03:17.
2. **Farmhouse front** (`qa-farm-front`): strong.
3. **Porch** (`qa-farm-porch`): good brick and arch. Il Primo is a stiff doll with a glow at his head.
4. **Il Primo talking** (`qa-primo-talk`, `qa-primohd-talk`): **worst frame.** Face erased.
5. **Table, introductions** (`out/006`, `007`, `011`): **weak.** Ink outlines plus orange grade flatten cast and wall into one tan. Marta and Anna look naked.
6. **Table, from the end** (`out/014`): well composed, faces unreadable.
7. **Franco** (`p1-franco`): best everyday face. Beard strands float.
8. **Dario** (`p0-dario`): readable.
9. **Marta** (`p1-marta`): waxen; hands posed on air.
10. **Anna, Livia, Sergio** (`qa/s8`): different heads, one body. Franco and Sergio could be brothers.
11. **Don Remo** (`qa-remo-face`): best aged face; cassock speckled like lichen.
12. **Widow** (`qa-widow-face`): striking white face. Her ruin has beams hanging from nothing.
13. **Nave** (`qa-church-nave`): beautiful, credible. Too evenly lit to be feared.
14. **Cellar** (`qa-cellar-a`): good vault and dated barrels.
15. **Dark room** (`qa-dark-a`): **weak.** Grey boxes and chairs. Nothing says archive.
16. **Abattoir** (`qa-abat-a`): strong symmetrical shot; carcasses lit like posters.
17. **Forest** (`qa-forest-a`): **weak**, generic lamp in a void. Seen only in the ending, where trees look like broccoli (`out/109`).
18. **Drive** (`qa-drive-road`): excellent headlamps and dashboard. No fog, though the story depends on it.
19. **Gabri's death** (`gabri-31.0`): **best image in the game**: hands, waterline, engraving. The thermos stays red, breaking the rule that only blood keeps colour.
20. **Marta's death** (`marta-9.0`, `27.0`): staging good, bodies fail. Livia's wrists fold wrongly, her hands do not hold the burin, and Marta's forearm is a separate tube.

**Do they look alive?** No. They look like good mannequins. Heads are strongest. What kills them: nobody looks at whoever is speaking; faces hold one expression through grief, cards and murder; shoulders share one inflated shape; nearly everyone at the table is 25 to 40, in a story twenty-nine years old. Il Primo, supposedly a survivor of 1977, looks about 35.

## 3. Objective defects

1. **Narration loses its beginning.** `storyLineNow` (`game.js` 4407) deletes everything before the first colon, including inside parentheses. Seen nine times, clues included: "A. — and a phone number…", "grey, fine, long. Aurelio wore his long.)", "the white stake…)", "I'm going to bed.)". *Reproduce:* light the santella; second line starts "for a grace received". About 25 more source lines are at risk.
2. **Bleeding cannot be stopped in a scene.** `wipe()` needs `canAct()`, false in cutscenes, so red blur covers whole deaths. *Reproduce:* start bleeding, enter the church for the service. (My bot never wiped; a person would suffer this less.)
3. **White blob over Il Primo's face** in his first conversation. Three of three attempts, torch on and off. Cause not established.
4. **The dead are still used.** After Sergio's death: "Marta is laughing at something Sergio said", twice. The ending has Walter drive the cars and count seats after he was blown up.
5. **Walter takes a stake in the neck at 17:50**, comes up in table talk one second later, and is unhurt at 21:40.
6. **Il Primo is present after vanishing:** "Marta leans to Il Primo's ear. He only nods at the bread" (27:35). `plotScene`, `society.js` 3249.
7. **The final choice does not exist.** STORY.md promises fill / open / touch nothing / read the names. `revealEndingChoices` always returns first through `computeEnding()` (*code*, and seen). The "Departure" ending puts Il Primo on the porch (*code*).
8. **Continuity:** Dario, on the first night: "You have been here a week". Franco: thirty years, then twenty. The Widow: "Eleven winters", should be twenty-nine (*code*). A faded photograph dated 2009 in a 2006 story (*code*). Tobia repairs a guitar, is a piano tuner in the brief, and comes by phone call or by letter.
9. **Lines leak between scenes:** the footprints hint "With the torch held close…" plays over Franco's murder.
10. **A wall-note opens full screen during the drive** (19:24).
11. **The drive ignores driving.** Stationary for the whole scene, the car still gets "the streetlight goes across his face", the death and the end.
12. **Whispers scene repeats** (three times), with Ines given Il Primo's line.
13. **Interface collisions:** at 800 and 960 wide, torch, inventory and Discman text prints through subtitles; the notebook slip covers toasts; "[E] SIT" stays over scenes. Clear at 1280, in the one frame I took.
14. **Cameras blocked or headless:** Ines's torso fills the frame for "He goes out in his shirt" (`out/036`); Franco's cut hand is a shirt front (`out/024`).
15. **Tone-breaking text:** "DARIO IS COMING FOR YOU", "MARTA HAS STOPPED HOLDING THEMSELVES UP".

**Taste, not defects:** the orange grade, letterboxing, amount of narration. The closing voice quotes Svevo (1923) at length; check it against the "everything original" rule.

## 4. Is it frightening?

It is disturbing, often; frightening, seldom. Dread comes from gentle people being practical. Fear dies whenever the interface speaks.

**Best three**
- *Walter counts.* Pride outlives the man.
- *Livia in the confessional.* The victim is polite, the killer patient, and the method is 1977 again.
- *Il Primo's exit.* Nothing happens, and everyone knows.

**Weakest three**
- *The earplugs.* The climax has no threat, clock or silence; ambient chatter keeps running.
- *Attacks on Tobia.* A banner names the killer, keys are pressed, and the attacker goes back to the table.
- *Red screen and "thirteen breaths".* Seventeen warnings become weather.

## 5. Ten problems, ranked

| # | Problem | I am convinced when |
|---|---|---|
| 1 | Characters do not react or look | In ten random table frames, listeners face the speaker and three expressions differ |
| 2 | Climax falls apart after the earplugs | Choice to fall under 45 s, zero ambient lines |
| 3 | No final choice; endings ignore the night | Every ending follows from an act of the player and names nobody dead as alive |
| 4 | Dead and vanished people keep acting | A test kills each member and finds no later line or role for them |
| 5 | Introductions: 169 s passive | Control within 40 s; names learned by moving round the table |
| 6 | Clue text cut at the colon | No displayed line has an unmatched bracket |
| 7 | Red screen hides key scenes | All seven deaths readable while bleeding |
| 8 | Table picture flat, faces lost, blob on Il Primo | A stranger can name six people from one frame, and describe his face |
| 9 | Killing and violence lack consequence (Walter, attackers, Don Remo) | The house visibly differs one minute after each act. **Essential before any gun is added** |
| 10 | Interface narrates the horror | No capital-letter message names a feeling, threat or death; "breaths" once a night |

## 6. Scores

| | /10 | |
|---|---|---|
| Gameplay | 4 | Walk, press E, wait. Knife and drowning are the exceptions. |
| Design | 5 | Ledger is brilliant; agency mostly decorative. |
| Horror | 6 | Superb deaths, no sustained fear. |
| Characters | 5 | Written 8, embodied 3. |
| Places | 8 | Road, church, abattoir. Dark room and forest lag. |
| Uniqueness | 8 | Little else looks or thinks like this. |
| Writing | 7 | Individual lines 9; repetition and contradictions cost it. |
| Technical care | 5 | No script errors, but text, state and cameras leak. |

**Keep untouched:** the road, santella, seating list, Il Primo's exit, ledger, Walter, Livia, the engraving.
