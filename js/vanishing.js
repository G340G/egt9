// =============================================================================
// EPISTASSI — WHERE IS HE? (v65)
// js/primo.js plays the night itself: after the knife and the tape Il Primo bends to Tobia's ear, says something
// nobody hears, goes out for a smoke and does not come back. This file is what the table does about it.
// Tobia was the only one close enough to hear, so Dario asks him: "where is he?" The answer decides who comes for whom.
//   · "He isn't coming back"  → the faithful take it as blasphemy; Franco (or Walter) comes for him.
//   · names a member          → the faithful take that member out to the wall. Tobia can run and stop it.
//   · "I didn't hear it"      → the doubters decide he is lying; Pino comes for him with the wrench.
// Later, what he found at the end of the footprints can be told or kept.
// Nothing here says what happened to Il Primo (see STORY.md).
// =============================================================================
export function createVanishing(G) {
  const V = { phase: 'before', t: 0, blamed: null, answer: null, told: null };
  const them = (k, a, b) => G.mortality.them(k, a, b);
  const X = () => G.society()?.ext;
  const later = (sec, fn) => G.later(sec, fn);
  const FAITHFUL = ['franco', 'walter', 'dario', 'marta'], DOUBTERS = ['pino', 'sergio', 'gabri'];
  const alive = (k) => !!X()?.alive?.(k);
  const nm = (k) => X()?.nm?.(k) || k;
  const presentKeys = () => (X()?.present?.() || []).map(q => q.key).filter(k => k !== 'primo');

  // ---- after the night: long enough for one cigarette, then somebody says it ---------------------
  // it is not said over anybody; but this house is never quiet for long, and after a while whoever asks cuts across them
  function gap(dt) { if (G.zone() !== 'home' || !G.canAct() || G.busy()) return false; if (!G.talking()) { V.wait = 0; return true; } if ((V.wait = (V.wait || 0) + dt) < 12) return false; V.wait = 0; G.clearLines(); return true; }
  function tick(dt) {
    if (!G.running()) return;
    if (V.phase === 'before') {
      if (!G.flags().has('primo-gone') || G.nightBusy()) return;
      V.t += dt; if (V.t > 9 && gap(dt)) ask();
      return;
    }
    // the night cannot go on until it is answered. If he walks off, if somebody talks over it, if a blow lands, they wait and ask again
    if (V.phase === 'asking') {
      const u = G.ui(); if (u && u.title === TITLE) V.t = 0;
      else if (!V.answer && (V.t += dt) > (V.pending ? 45 : 7) && gap(dt)) { V.t = 0; ask(); }
    }
    if (V.phase === 'asked' && V.after) V.after(dt);
    if (V.phase === 'asked') toldTick(dt);
  }

  // ---- the question --------------------------------------------------------------------------
  function asker() { return ['dario', 'walter', 'franco', 'ines'].find(k => alive(k)) || null; }
  function scapegoat() {
    const here = presentKeys(); const pool = ['sergio', 'pino', 'gabri', 'anna', 'livia', 'ottavio'].filter(k => alive(k));
    return pool.find(k => here.includes(k)) || pool[0] || null;
  }
  const TITLE = 'WHERE IS HE?';
  function ask() {
    if (G.hushed?.()) { V.phase = 'asking'; V.t = 0; return; }   // not over somebody who has just been shot
    const again = V.phase === 'asking'; V.phase = 'asking'; V.t = 0; const a = asker(), goat = scapegoat(); V.goat = goat;
    G.line(!a ? 'VOICE: Where is he?' : again ? `${nm(a).toUpperCase()}: You didn’t answer. Where is he?` : `${nm(a).toUpperCase()}: Nobody takes this long over a cigarette. It was you he spoke to, Tobia. Where is he?`);
    const opts = [
      ['“He isn’t coming back.”', () => answer('left')],
      ...(goat ? [[`“Ask ${nm(goat)}. ${goat === 'anna' || goat === 'livia' ? 'She' : 'He'} went to the door after him.”`, () => answer('named')]] : []),
      ['“I don’t know. I didn’t hear what he said.”', () => answer('unknown')]
    ];
    V.pending = true; G.queue(() => { V.pending = false; if (!V.answer) G.offer(TITLE, '', opts, { timeout: 18, onTimeout: () => answer('unknown'), lost: false }); });
  }
  function answer(how) {
    if (V.answer) return; V.answer = how; V.phase = 'asked'; G.flags().add('doubt-answered'); G.flags().add('doubt-' + how);
    const x = X(); if (!x) return;
    if (how === 'left') {
      G.line(`(A tap drips.${them('walter', ' Walter puts down his spoon.')}${them('franco', ' Franco looks at the door, and then at you, for a long time.', ' They look at the door, and then at you, for a long time.')})`);
      FAITHFUL.forEach(k => x.affect(k, { g: 1.3 }, 'You said Il Primo was not coming back.'));
      DOUBTERS.forEach(k => x.affect(k, { t: .4 }));
      x.truths().push('You told the table Il Primo was not coming back. The faithful heard blasphemy.');
      const k = ['franco', 'walter', 'dario'].find(alive);
      if (k) { x.click(k, 'He says Il Primo is not coming back. How would he know that?'); hunter(k, 70); }
      G.journal({ id: 'doubt', title: 'Where is he?', description: 'I said he was not coming back. I do not know where I got that from. ' + them('franco', 'Franco has', 'They have') + ' not stopped looking at me.', kind: 'what you said', zone: 'home' });
    } else if (how === 'named') {
      const goat = V.goat; V.blamed = goat; G.flags().add('blamed-' + goat);
      G.line(`(Everyone at the table turns to look at ${nm(goat)}. ${nm(goat)} laughs, once, and stops.)`);
      FAITHFUL.forEach(k => x.affect(k, { t: .5 }));
      x.affect(goat, { g: 2.2, f: .8 }, `You told the table ${nm(goat)} went to the door after Il Primo.`);
      ['sergio', 'pino', 'gabri', 'ines', 'anna', 'livia'].filter(k => k !== goat && (x.circle(k) === x.circle(goat))).forEach(k => x.affect(k, { g: 1 }, `You gave them ${nm(goat)}.`));
      x.truths().push(`You told the table ${nm(goat)} went to the door after him. You did not see that.`);
      G.journal({ id: 'doubt', title: 'Where is he?', description: `I gave them ${nm(goat)}. I do not know why I said it. It was the first name in my mouth.`, kind: 'what you said', zone: 'home' });
      // when Tobia is next out of the house, the faithful take the one he named out to the wall
      V.after = (() => { let w = 0; return (dt) => { w += dt; if (V.fed || w < 45) return; const by = ['walter', 'franco', 'dario'].find(k => alive(k) && k !== goat); if (!by || !alive(goat)) { V.fed = true; return; }
        if ((G.zone() === 'road' && w > 45) || w > 160) { V.fed = true; x.feud(by, goat, `what Tobia said at the table about ${nm(goat)} and Il Primo`); G.flags().add('scapegoat-taken'); } }; })();
    } else {
      G.line(`(${them(['sergio', 'pino'], 'Sergio looks at Pino. ')}${them('pino', 'Pino looks at your hands. ', 'They look at your hands. ')}The bread goes round.)`);
      DOUBTERS.forEach(k => x.affect(k, { g: 1.2 }, 'Il Primo spoke in his ear and he says he did not hear it.'));
      FAITHFUL.forEach(k => x.affect(k, { g: .4 }));
      x.truths().push('You said you did not hear what Il Primo whispered. The doubters decided you had.');
      const k = ['pino', 'walter', 'franco'].find(alive);
      if (k) { x.click(k, 'Il Primo said it in his ear. He knows, and he is not telling us.'); hunter(k, 110); }
      G.journal({ id: 'doubt', title: 'Where is he?', description: 'I said I had not heard it. It is true. ' + them('pino', 'Pino has', 'They have') + ' been watching my hands ever since, as if they were the answer.', kind: 'what you said', zone: 'home' });
    }
    G.notebook?.('vanish', how);
  }
  // the one who decided comes after him once he is outside, on his own
  function hunter(k, delay) {
    let w = 0; const prev = V.after;
    V.after = (dt) => { prev?.(dt); w += dt; if (V.hunted || w < delay) return; if (G.zone() === 'home') return; V.hunted = true; X()?.hunt?.(k); G.flags().add('hunted-' + k); };
  }

  // ---- what he found at the end of the footprints: told or kept ----------------------------------------------
  const kept = () => { V.told = 'kept'; G.flags().add('kept-prints'); };
  function toldTick(dt) {
    // egt9: the question can be lost before it is ever on the screen (a blow, a scene). He waits, and asks once more; then he has his answer
    if (V.told === 'asking') {
      if (G.busy() || G.talking()) { V.lost = 0; return; } if ((V.lost = (V.lost || 0) + dt) < 6) return; V.lost = 0;
      if (V.askedTold > 1) kept(); else { V.told = null; V.toldAt = G.now() + 50; } return;
    }
    if (V.told || G.now() < (V.toldAt || 0) || !G.flags().has('prints-end') || G.zone() !== 'home' || !G.flags().has('doubt-answered') || !gap(dt)) return;
    const k = ['sergio', 'ottavio', 'pino', 'gabri', 'ines'].find(q => alive(q) && presentKeys().includes(q)); if (!k) return;
    V.told = 'asking'; V.askedTold = (V.askedTold || 0) + 1; const x = X();
    G.line(`${nm(k).toUpperCase()}: (low, not looking at you) You followed them. His footprints. Where do they go?`);
    G.queue(() => G.offer(nm(k).toUpperCase(), '', [
      ['“Nowhere. They stop in the middle of the field.”', () => { V.told = 'truth'; G.flags().add('told-prints');
        G.line(`(${nm(k)} closes ${k === 'ines' ? 'her' : 'his'} eyes.${them('dario', ' Behind you, Dario has heard. Dario says, to the table: "Then he was lifted."')})`);
        x.affect(k, { t: 1.2 }); ['ines', 'anna', 'livia'].forEach(q => x.affect(q, { t: .5 })); ['dario', 'walter', 'franco'].forEach(q => x.affect(q, { g: .6 }, 'He told the doubters first.'));
        x.truths().push('You told them the footprints stop in the middle of the field.'); }],
      ['“To the road. He walked to the road.”', () => { V.told = 'kept'; G.flags().add('kept-prints'); x.affect(k, { t: -.4 }); x.truths().push(`You told ${nm(k)} the footprints go to the road. They do not.`); }]
    ], { timeout: 14, onTimeout: kept, lost: (why) => { if (why === 'walked' || why === 'door' || why === 'gone') kept(); } }));   // anything else, and he asks again
  }

  return { tick, V, _answer: answer, _ask: ask };
}
