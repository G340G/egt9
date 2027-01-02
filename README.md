# EPISTASSI — egt9

A psychological horror game for the browser (Three.js, no build step), set in the Po Valley in one night of January 2006.

This repository starts as an exact copy of version 71 of `egt2` and goes its own way from there. `egt2` stays as it was.

To play, run this in the folder and open `http://localhost:8765/`. Nothing needs installing.

    python3 -m http.server 8765

The first load needs the internet: Three.js 0.160 comes from jsDelivr.

- `STORY.md`: what happens, and what is true
- `ART_DIRECTION.md`: how it must look
- `docs/HISTORY-egt2.md`: the history of the game up to version 71
- `DEVELOPMENT.md`: the plan, the decisions, what is done and what is known to be wrong

## What is different from version 71

- **The end of the night.** The picture hangs at the cellar lamp above a man on his hands and knees. Then the ending is something he does: six of them, none on a menu.
- **What he believes.** Two hidden measures change what he writes, what he can say and how the night can end.
- **The ledger** is in the hand of his own notebook, and lists what the player did. The names crossed out of the notebook die first.
- **The jacket** has other people's names in the collar, and he can put it on.
- **The table** goes on without Il Primo: somebody calls it, and it can be him.
- **The last line** is the player's. In the next game Il Primo whispers it.
- **There is a pistol in the house.** Nothing tells you so.
- **Thirteen endings and a table.** None is complete; each leaves a broken-off sentence and somebody in a chair on the first page. When the table is full there is a fourteenth.
- **The sick one on the back seat** tries to kill him while he drives. Any accident will do, if it is the right one: it is computed from speed, angle and what is hit.
- **The safe in the weigh-house** can only be read by the headlamps of a car that will not start.
- Anybody can die at any moment and the night can still be finished.

## Tests

`npm install`, then `npm run test:path`, `test:killers`, `test:coming-to`, `test:removal`, `test:endings`, `test:belief`, `test:gun`, `test:confide`, `test:place`, `test:who-opens`, `test:solid`, `test:wreck`, `test:ride`, `test:places`, `test:safe`, `test:walls`, `test:wardrobe`. Long ones take `--part=`.
