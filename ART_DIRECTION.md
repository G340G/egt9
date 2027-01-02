# EPISTASSI — Art direction (v41–v42)

**The question for every scene: what is being emptied here, and what remains afterwards?**

Il Bianco is an album that does not exist. The house is organised around getting closer to it, and the only way anyone knows to get closer to an absence is to empty something: the body, the self, the group, the sound. Nobody in the house agrees on what Il Bianco is. The player is never told.

## 1. Audit: what already serves the thesis, what works against it

| Existing system | Verdict | What it becomes |
|---|---|---|
| Relationship / grievance / rumour engine (`society.js`: `affect`, `CIRCLE` readings, `S.truths`, `buildAftermath`, three-way retellings) | **Keep, it is the spine.** Already ambiguous: each circle reads the same act differently. | Every rite feeds it. The finger game and the canal both end in `truths`, retellings and changed behaviour, not in text. |
| Member-on-member killing by the yard wall (`feudTick`) | Keep, but it is staged like an action event (struggle, collar grab). | The canal killing: ambiguous intimacy, then a short, quiet act seen through fog, with Il Primo on the bridge. Reuses `buildAftermath`. |
| Epistaxis as a perception change (wood toward skin), blood splat, wounds | Keep. It is first-person and subjective, and stays so. | Blood now also **stays on Tobia** (shirt, bandage) and is visible in third person. |
| Skull from the willow, Dario's kiss (v34) | Keep. | The head now has a body waiting for it: Aurelio, seated at the table. Dario completes him. |
| `BIANCO` lines in `people.js` (each member's private reading) | Keep, they already contradict each other. | Given a sound and objects: tape hiss, the four-note fragment that stops on a fifth note made of breath, blank tapes with labels in several hands. |
| Il Primo puts in earplugs (farmhouse, `setEarplugs(first)`) | **Contradicts** the brief (he explains himself with the gesture). | Not shown as a gesture. In v42 the earplugs are a set-piece instead: everyone already has them in when Tobia looks (see below). |
| Random "THE RECORDING IS NOT BEHIND YOUR EYES" over-shoulder pull (`updateCameraDirector`) | **Contradicts**: an arbitrary effect. | Disabled in third person; authored framings replace it. |
| Stalker / chaser leftovers (`updatePresenceOld`, `makeStalker`) | Already dormant. | Not touched. |
| First-person death fall (v40) | Keep. Subjective by design. | Stays first person even in third-person mode. |

## 2. Sources → principles → choices

| Source | Principle extracted | Adapted in EPISTASSI as | Why it is ours |
|---|---|---|---|
| *Barton Fink* (Coen, 1991) — [AFI catalog](https://catalog.afi.com/Film/58764-BARTON-FINK) | Banal behaviour sitting next to atrocity; the room seems to sweat; violence happens just out of frame and the aftermath is shown in detail. | The canal killing starts as tenderness (a hand at the back of the neck, foreheads close). The act is three seconds long, low in the reeds. Afterwards the house keeps eating, and the dead man's bowl is kept full. | The horror is in the ordinary ritual around the act, not in the act. |
| *The Turin Horse* (Tarr, 2011) — [BFI interview](https://www.bfi.org.uk/sight-and-sound/interviews/this-definitely-closing-movie-because-i-collected-everything-bela-tarr-his-final-film-turin-horse) | Repetition of domestic routine while the world runs out; long holds after nothing happens. | The finger game is a routine with a tape loop, not an event. The camera holds on the table after it, with no line. | Emptying as repetition, not spectacle. |
| *Eraserhead* (Lynch, 1977) — [Criterion](https://www.criterion.com/current/posts/3295-i-see-myself-eraserhead); [Lynch on sound, Pitchfork](https://pitchfork.com/features/interview/8910-david-lynch/) | An industrial room tone that never stops, so its interruption is the event. | Il Bianco's sound: a tape-hiss bed with wow and flutter that rises as things are emptied, and **drop-outs** where the whole soundscape goes silent for about a second. | The album is present as absence of sound, which is what the cult says it is. |
| *Metal Machine Music* thesis, SUNY — [record](https://dspace.sunyconnect.suny.edu/items/77bdeb7a-052b-4ad3-a35a-3876e97cd2e1) | Tape-based practice; indeterminacy; noise as material. | The four-note fragment is played through a band-limited, detuned tape voice from no fixed direction; tapes labelled Il Bianco are blank. | No "reveal" track: only degraded carriers. |
| Francis Bacon — [MoMA](https://www.moma.org/calendar/galleries/5522) | Figures enclosed by thin frames in empty space. | The table framed from a fixed, slightly high camera: Tobia small at the end of the table, inside the lines of the table and the pendant lamp. | Social enclosure shown by composition, not by text. |
| Gabriele Basilico — [Archivio](https://www.archiviogabrielebasilico.it/en/scopri/conoscere-gabriele-basilico) | Industrial edges, flat frontal light, building and road as subject. | The road kept wide and flat; the canal bank and its concrete bridge as the stage for the killing. | Padania's real geography, not a Gothic forest. |
| Guido Guidi — [ICCD](https://iccd.cultura.gov.it/it/194/fondi-fotografici/4585/guido-guidi) | The Po Valley's in-between places: ditches, poplar rows, sheds. | A poplar row and reeds along the drainage canal; the event happens in a place nobody would photograph. | Specific to Lombardy and Emilia. |
| Ex-voto, Museo Diocesano di Brescia — [Sala XIX](https://museodiocesano.brescia.it/le-collezioni/gallerie/sala-xix/); Catalogo Beni Culturali — [Gli ex voto](https://catalogo.cultura.gov.it/approfondimento/le-collezioni/gli-ex-voto) | A painted accident or wound, offered in thanks; the body's damage turned into an object of devotion. | A wound from the finger game is read by the faithful as an offering ("he opened"); Marta draws it. Blood on the tablecloth is never washed. | Corrupts ordinary devotion instead of using occult decoration. The cult is fiction, not a claim about real practice. |
| *Silent Hill 2* developer interview on the camera change — [bukuro-souken](https://bukuro-souken.com/en/article/71300/amp/) | Fixed cameras author emotion; over-the-shoulder gives control; fog can express a state. | Hybrid third person: close follow while walking, authored compositions at the table, in conversation and at a distance, and first person kept for the body (nosebleed, death, the hand under the knife). | Each mode is tied to a meaning, not to a location only. |

## 3. Rules

- **Body:** blood stays where it fell, on cloth and on Tobia. Injuries persist on the rig (bandage) and in play (a hand tremor).
- **Substances** appear as consequence only (the glass before the game, sickness afterwards), interpreted differently by each circle. No method, no glamour.
- **Il Primo** is seen at a distance, or partially, and smiles once, in the dark, after something has happened.
- **Camera:** fixed and slow by default. It moves only when a relation changes (someone speaks, someone is watched, someone is hurt). No random shake.
- **Mystery:** each member keeps their own reading of Il Bianco. Nothing in the game confirms any of them.

## 4. Signature set-pieces

| Set-piece | Status |
|---|---|
| **The finger game** (dangerous game at the table, on a tape loop; act on the beat, keep still in the silence) | **Playable.** |
| **Aurelio at the table** (a seated skeleton, his bowl kept full, the head returned by Dario) | **Built.** |
| **The canal** (a killing witnessed through fog, Il Primo on the bridge, persistent aftermath) | **Playable.** Since v43 what he saw can be told at the table, to Il Primo alone, or not at all, and each answer is kept. |
| **Il Bianco** (sound bed, drop-outs, blank tapes) | **Built.** |
| **The hospital journey** (a passenger in his car, the breathing that stops, what he says at the table) | **Playable** (v42). |
| **The earplugs** (only Tobia without them; a fall into the void) | **Playable** (v42). |

**The hospital journey (built in v42).** Somebody goes down at the house after the canal: Gabri if his cut was allowed to go bad, otherwise someone from the glass. Tobia chooses whether to carry them to his car or let the house put them to bed. The drive uses his own car and the road. The car is his to keep on the road (it wanders on the camber), the fog thickens, and past the end of the lane the road starts again. There is no music; the passenger's breathing is the only sound besides the engine, and it gets longer and then stops inside a drop-out. The camera holds on the passenger's face from the dashboard, on a long lens, a few times and once more at the end. He keeps driving until the player stops the car. The body stays in the passenger seat afterwards. At the table, what he says (the truth, "at the hospital", or nothing) is kept in `S.truths` like the canal.

In v43 his own hands are on the wheel, lit by the dashboard, and the held shots alternate between the passenger's face and his hands.

*Changed from the design:* the passenger's illness comes from the table (the wound, the glass) rather than from `PERIL.poison`, so the hospital follows from the rites. There is no mirror shot, because the car's mirrors are exterior.

**The earplugs (built in v42).** Everyone already has orange foam in their ears when Tobia looks. The attention camera passes over ears, three of them and then Il Primo's. Nobody hears him: speaking to anyone gets the look you give a radio with the sound down. The front door is held from outside. The hiss rises and the drop-outs lengthen to four and a half seconds. They stand and come close on the far side from the cellar hatch, which opens on its own. The fall is first person and slow, into black and silence. It lands not in the dark room but in **white**: no horizon, and a long table of thirteen empty chairs with his place laid, which recedes as he walks to it. He wakes on the cellar floor with a nosebleed and a tone in his ears, and the journal keeps two memories that cannot both be true.

*Changed from the design:* he lands in the white instead of the dark room, because the dark room already has its own events (the intruder, the six records), and Il Bianco is described by the house as white. If he never goes to the hatch, after two minutes he is falling anyway, and remembers it differently.

## 5. Third person: what was built and why

See `README.md`, section v41, for the prototype, its test results and the first-person comparison.


## 6. Meat and the dead (v46)

All flesh in the game comes from one painted look (`js/flesh.js`). Nothing is copied from a painting: the textures are drawn in code from the palette and the direction of the brushwork.

| Source | What it gives | Used for |
|---|---|---|
| Rembrandt, *Slaughtered Ox* (1655, Louvre; public domain) — [Wikipedia](https://en.wikipedia.org/wiki/Slaughtered_Ox) | The carcass hung from a beam by the spread hind legs, lit warm in a dark barn. | The rig and the spreader; the meat carrying a little of its own light. |
| Chaïm Soutine, *Carcass of Beef* (c. 1925, several versions) — [Google Arts & Culture](https://artsandculture.google.com/asset/carcass-of-beef/LAFza1IYvw51tg); [Soutine/Bacon exhibition](https://www.francis-bacon.com/bacons-world/exhibitions/soutinebacon-2011) | Raw red against blue; paint dragged thick and fast; a peeled flap. | The meat palette and strokes; the flap on one flank. |
| Francis Bacon, *Figure with Meat* (1954, Art Institute of Chicago; in copyright) — [AIC](https://www.artic.edu/artworks/4884); [Wikipedia](https://en.wikipedia.org/wiki/Figure_with_Meat) | Two sides of meat behind a seated figure; the thin space-frame; vertical shuttering; the open mouth. | The empty chair and frame in the slaughterhouse; the streaked back wall; the choir as smeared figures. |
| USDA Farmers' Bulletin, *Beef Slaughtering, Cutting, Preserving, and Cooking on the Farm* (public domain) — [Project Gutenberg #62848](https://gutenberg.org/ebooks/62848); USDA AMS beef carcass standards — [PDF](https://www.ams.usda.gov/sites/default/files/media/CarcassBeefStandard.pdf) | The anatomy of a dressed side: hung from the hocks, the rump at the top, ribs and spine in the cavity, the fore-shanks at the bottom. | The shape of each side. |

Rules: no smooth surfaces on flesh. Red always meets a cold violet somewhere. Bone is ochre and cream, never white. Blood is painted as a wet body with a darker drying edge and a flung arc, never as a flat disc.

## 7. The provinciale: gotico padano (v47)

The drive to the hospital is built from the flat country of the lower Po valley at night, as Italian film and photography have shown it. Nothing is copied: the road is laid out and furnished in code.

| Source | What it gives | Used for |
|---|---|---|
| Pupi Avati, *La casa dalle finestre che ridono* (1976) and the "gotico padano" that came from it — [Wikipedia](https://en.wikipedia.org/wiki/The_House_with_Laughing_Windows); [Rolling Stone Italia interview](https://www.rollingstone.it/cinema-tv/interviste-cinema-tv/pupi-avati-la-casa-dalle-finestre-che-ridono-e-uno-dei-film-piu-spaventosi-che-vedrete-ancora-oggi/1034187/); *Il gotico padano. Dialogo con Pupi Avati* (Bietti) — [book](https://www.libreriauniversitaria.it/gotico-padano-dialogo-pupi-avati/libro/9788882485900) | Horror in daylight-flat farmland, in churches, in farmhouses and on embankments. Rural Catholic objects that watch you. | The shrines before the bends, the cemetery, the campanile, the watcher who is gone when you look back. |
| Luigi Ghirri and Gianni Celati, *Verso la foce* and the *Strada provinciale delle anime* journey (1991) — [Rolling Stone Italia](https://www.rollingstone.it/cultura/arte/passare-la-vita-davanti-alle-foto-di-luigi-ghirri-insieme-a-gianni-celati/1037373/); [Quotidiano.net](https://www.quotidiano.net/magazine/luigi-ghirri-e-gianni-celati-46bc8c74) | The ordinary provinciale: poplars, cascine, road signs, poles, fog that erases the horizon. | The cascine with porticoes and dovecotes, poplar rows, poles and wires, blue signs, km stones, the fog banks. |
| Regolamento di attuazione del Codice della Strada, art. 173 (delineators) — [motorimagazine](https://www.motorimagazine.it/regolamento-codice-della-strada/articolo-173/); [leggeinchiaro](https://leggeinchiaro.it/articolo-173-regolamento-codice-strada/) | Delineator posts, their spacing on straights and bends, white on the left and amber on the right; chevron boards on bends. | The posts and chevrons, which are how you read the road in the fog. |

Rules: the road is the brightest thing on screen and the only thing you can rely on. Everything off it (fields, ditch, trees) is grey-on-grey and swallowed by fog within 60 m. Red light only at the shrines.

## 8. SATRAGNOSIUM and the wardrobe (v50)

| Source | What it gives | Used for |
|---|---|---|
| FDA, SPL [shape](https://www.fda.gov/drugs/data-standards-manual-monographs/data-standards-manual-monographs-spl-shape-drugs) and [colour](https://www.fda.gov/drugs/data-standards-manual-monographs/data-standards-manual-monographs-spl-color) standards; NLM Pillbox data; [Drugs.com on imprint codes](https://www.drugs.com/article/imprint-codes.html) | The shapes, colours, sizes, score lines and imprints that real tablets and capsules have. | The eight pill kinds in `js/pills.js`. |
| [Drug packaging (Wikipedia)](https://en.wikipedia.org/wiki/Drug_packaging); [StatPearls NBK559201](https://ncbi.nlm.nih.gov/books/NBK559201); [CPSC Poison Prevention Packaging Act guide](https://www.cpsc.gov/s3fs-public/384.pdf) | Blister packs and cartons, brown pharmacy bottles, child-resistant caps. | The dresser's contents and the bottle at the wall. |
| [Sony TPS-L2 (walkman.land)](https://walkman.land/id/1); [Cooper Hewitt collection](https://collection.cooperhewitt.org/objects/1141960831) | The first personal cassette player: 133.5 × 88 × 29 mm, blue and silver, light on-ear headphones. | The intruder's tape player. |
| Feuerhand Baby Special 276 ([SCP listing](https://www.scp.co.uk/products/hurricane-lantern-baby-special-276)) | The tubular hurricane lantern, 265 × 150 × 135 mm: globe, side tubes, guard and bail. | The lantern, which hangs upright from the hand and swings. |
| Wardrobe depth guides ([Tint Tone & Shade](https://tinttoneandshade.com/resources/standard-wardrobe-depth)) | A carcass depth of about 600 mm, for hangers about 450 mm wide. | The proportions of the louvred armadio. |

Rule: when he is in the room, his flame is the only light. Everything you see of him, you see through louvres, in bands.

## 9. The engraving, the church, and the people (v70)

**The engraving.** The worst seconds of a death are drawn in black dots on white paper, like an old plate of an anatomy book left in the rain. Two rules keep it strong. It is only for the moment of violence, never for atmosphere. And only blood keeps its colour: brick, wood and skin go to black and white, so the eye goes where the wound is. It cuts in on a change of shot; it does not fade in.

**One light, again.** In each death there is one lamp, and it has a reason to be there: the altar candles, the pendant over the cellar table, the shed on fire, the ceiling light of a car, a stove, Franco’s lamp. The faces of the people who are doing it are lit as gently as the face of the person it is being done to.

**The church** is Po Valley brick Gothic, not cathedral Gothic: low, broad, warm, with bands of brick and pale stone, limewash coming off in sheets, and small windows set high. The references are Sant’Andrea in Vercelli, San Francesco in Piacenza and Chiaravalle della Colomba. The light is always from the altar end, and the door end is always the dark one.

**The people** should look like somebody met once at a petrol station: real bones, tired skin, clothes that have been slept in. No face is monstrous. What is wrong is how still they are.

**The farmhouse** is a cascina, not a cabin: brick under failing plaster, brick courses, iron tie-plates, slatted shutters closed upstairs, a round breathing hole under the ridge, a tiled roof, a brick arch. One lamp over the arch does all the work, and the rest of the front is what that lamp leaves.

**The night is blue-black.** Outside there is no brown any more, except under a lamp. The sodium lamps are the only warm thing on the plain, which is why it matters when they go out.

## 10. Bone (egt9)
The lamps in the Bassa are orange, and an orange picture is a comfortable one. As the night goes on the colour goes out of it (`bone` in the last pass; how much is decided in `js/nephew.js`): a little after the porch, half when Il Primo has gone, nearly all by the hospital, all of it whenever the nephew is there.
- **Three things are left**: black as a shape and not as a shadow, the white of an old shirt, and one red, joined up, which is always wet.
- **The foreground is in the way.** A fence, branches, a shoulder, his own fingers: a quarter of the picture or more, and out of focus.
- **A long lens and nothing written.** 24 to 36 degrees; the interface goes away (`#hud.pic`); one thing moves, slowly.
- **The round room** is boards all the way up into the dark, lit from the level of the floor: fourteen clouded panes, a little orange on the wood next to them, the straw, and what has run to the drain. Dim. It is the only warm room in the night, and that is what is wrong with it.
- **Out of doors it is still the world.** Walking about he has colours, but tired ones: brown fog and lamps that are nearly brown. Nothing outside is brighter than the light over the arch. They go at the cut to a scene and come back at the cut out of it (`tone(t)` in `js/deaths.js`).
- **Fire is white.** The flames are bone and the people in front of them are black; what is red is what is burning.
- **What seems.** No apparitions. The picture is poor enough (grain, low light, distance) for a coat to be a man, and the game uses that instead of a monster. From near it must be plainly a thing, and well made. The way into the crack in the wall is one move of the camera and a lens that loses the plaster and finds the lamp behind it.
- **Framed by whoever is looking.** Branches, wire, a lattice, a keyhole, cloth, a crack with hair on it: black, soft, taking up more than half the picture, with Tobia small and in focus in what is left. Never show what is behind the frame.
- **Symmetry is a threat.** One vanishing point, the same on the left as on the right, and one thing in the middle that should not be there. The corridor, the bath, the two men at the barrow.
- **Tilt-shift is for being shut in.** A narrow band is sharp and the rest swims: small rooms, and scenes watched from above. Never on the road.
- **One place with no dark in it.** The yard: a drained sky, pale earth, long shadows that are only flat shapes. It frightens because everything can be seen and it goes on. The mood of an empty noon, and no quotation of anybody's picture.
- **One thing at a time in a field.** On the left of the road there is a shrine, a willow, and then fog, with somebody small standing in it. No building and no fence.
- **Walls go up into black.** Where a room is tall one does not see where it stops.

## Round 8: framing, layers, the red room

- **Framing is a point of view, not a filter.** Real things stand between the lens and Tobia (pierced oak, bottles, hanging blades, candle ends, trunks), always from a child's hiding place, always with the covered bowl in the picture. No blur cards for these.
- **Layers that do not speak to each other.** The seated people in front, Il Primo at the door behind them, and the white behind him. Nobody at the table turns round.
- **Symmetry is Il Primo's.** Only he is framed dead centre, with the choir stall as a crown and later the white door. Everybody else is off axis.
- **Colour.** Brown and ochre in the house, cold steel in the round room, one saturated room only: the oxide red of the tools.
- **Cloth is cloth.** The two jackets on the chairs are the jacket Il Primo wears, dropped on the chair back by a cloth simulation (`scripts/drape-jacket.mjs`) and baked.

## Round 9: the first page, and the fourteen pictures

- **One picture, one word.** The first page is a field at dusk, from above and past a bare tree: a long white table set across it, thirteen dark chairs, a white one for us with a white record where the bowl should be, one lit window. Slate, mud and fog; the white things are the only light (il Bianco), and the lettering is one of them. Made from the game's own bodies and ground (`scripts/start-picture.mjs`), in two photographs, empty and full. Whoever sits there is the same man every time. No paragraph. The controls and the notice are in a drawer; how hard the night is is a number of drops.
- **The first page is a dirty old painting.** The cloth has been folded for years, rained on, bled on and dragged through mud; the chairs come from thirteen kitchens and no two stand alike; the bowls are where somebody left them. Behind: a cascina losing its plaster and its roof, silos, a gravel belt, a pylon, a hose reel, and a loader holding up a skinned Friesian with the head still on. Brushwork, varnish and crackle over all of it, sharp only along the table (`scripts/start-picture.mjs`). In front, out of focus, the black branches and the grass are drawn live and the wind is in them (`js/wind.js`).
- **The progress is the picture.** People who have come sit down. Nothing is counted for the player.
- **Fourteen plates, drawn in code** (`js/pictures.js`): flat shapes under the same dusk as the field (fog, scratches, grain), at most one red thing. Only the fourteenth is white. A poster each, not an illustration of the scene. First alone, as long as a breath; then the page over it.
- **The accident** is filmed as if somebody had been standing in the field: from the mirror, from in front, from inside, through the glass, from far away with no music, and then the face. Every frame of it comes from the same calculation.
- **Franco** has no apron. The knife, the splashes up the forearms and across the goat on his shirt are on him, not on a garment that has to hang.

## Round 10: the first page, everywhere

"The start screen has the feeling I want." So the game is now made of what that picture is made of.

- **Dirt is worked out, not painted on** (`js/weather.js`). What a wall, a floor, a board, the road or a field is made of decides what the damp has done to it: wet climbing from the floor, what ran down from the roof, cracks, plaster that let go over the brick, dried rings, mud, frost, standing water. It is calculated from the place in the world, from one small texture, so it does not tile and costs no geometry. New rooms only need `weatherAll`.
- **Three colours for every place** (`PALETTE` in `js/game.js`): the shadow, the middle and the light. The first page is slate, mud and tallow; each place leans a little from there (the house to amber, the slaughterhouse to green, the cellar to rust), and walking from one to the next they run into each other. Lamps and blood are left out of it. Full bone black and white is only for pictures that are meant to be bone: in play what goes away is colour, and it goes to slate.
- **What stands in the picture stands in the fields** (`js/plain.js`): silos, the belt and its heap, the pylon, the hose reel, the loader with the Friesian. They are met one at a time.
- **Indoors** the cloth is the cloth from the picture. Webs, straw, fallen plaster. And boots on the boards, from the door to the fourteenth chair. None go back. Nobody says so.
- The place is lighter than it was. What is frightening should be seen badly, not be invisible.

## Round 11: eleven notes

- **The Mass in the dark room** (`js/society.js`, `rite`). It is made of things that are really used in a church and things that are really in that room: three keys of a tape machine for the bell, the paper label of a record for the host, his own nose for the wine. He never does anything towards the wardrobe until the end, and then only with one hand. Nothing jumps. While he is there the page shows nothing but what can be seen between the slats, and a small line under it.
- **Bodies in a car weigh something** (`js/ride.js`). Head first, a slow turn, arms and legs that come after, and then he lies there. Cuts are short before the blow and long after it.
- **Hands are told what to do in the hand's own words.** In the ditch the keys are two large caps in the middle, the next one lit, and everything else written on the screen goes away until it is over.
- **A find leaves the table upwards**, and only then comes to him.
- The camera no longer turns by itself, and nothing on the screen says what the recording can see. If he is being looked at he will have to notice.
