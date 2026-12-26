// =============================================================================
// EPISTASSI — WHAT THEY SAY TO A MAN WHO SAYS NOTHING (egt9)
// Tobia listens for a living. If he stands near one of them, still, and lets the quiet go on, they fill it: first with what
// Il Bianco really is for them (nobody's is the same, and none of it is what they say at the table), then with the thing
// that does not fit, then with somebody else's name. What he does with the name is his business, and it is not nothing:
//   repeat it    the two of them are one step nearer the wall in the yard
//   mend it      he says the kind half, and one step back
//   keep it      both of them know that he knows
// At the second step the ones who can do harm do it (society.js, the feud); the others end it without blood.
// Il Primo has to have gone: while he is there they look at him before they open their mouths.
// =============================================================================
export function createConfide(ctx) {
  const { THREE } = ctx, V = new THREE.Vector3(), W = new THREE.Vector3(), F = ctx.flags;
  const S = { told: {}, still: 0, near: null, px: 0, pz: 0, next: 0, knows: {}, heat: {}, over: new Set(), at: {} };
  const X = () => ctx.society?.ext, R = () => ctx.society?._req, here = (k) => ctx.mortality.here(k), nm = (k) => X()?.nm(k) || k, UP = (k) => nm(k).toUpperCase();
  const line = (t) => ctx.line(t, 3);

  // each: what it is · what does not fit · the other one, what is said about them
  const SAY = {
    ines: ['INES: You know what it is, really? The minute after. The hand’s still warm and it doesn’t want anything from you. I’ve never told them that. They’d think it was sad.', 'INES: I can’t sit with anybody who’s well. Have you noticed? I’m up and down, up and down. Eleven letters, blank blank blank. I never put the last word in.', 'dario', 'INES: He wants them awake for it. Awake and frightened, so it counts. (She wipes a clean part of the table.) I’d like five minutes with him and a pillow. That’s a joke. Don’t tell him that.'],
    ottavio: ['OTTAVIO: A motor stopping. That’s all. You don’t know it’s been on until it stops, and then your whole back lets go. Thirty years of Bach, and what I miss is the fridge.', 'OTTAVIO: I think it’s blank. The record. I’ve put my nail in the groove. (He looks at your mouth to see what you have said, and you have not said anything.) I still buy two tickets. Front row, in the middle.', 'livia', 'OTTAVIO: She writes down what I might have played. Everybody’s very moved. Ask her for one page that I did.'],
    anna: ['ANNA: It’s him coming in with his boots on, asking what there is. That’s all it is. I’d say, take them off. … That’s all it is.', 'ANNA: The trowel’s on the nail in the wash-house, the mortar’s still white on it. It ought to be grey by now. If he came in I don’t know what I’d do with him. I play his number plate, Wednesdays and Saturdays.', 'ines', 'ANNA: She puts salt in after I’ve salted. Every night. I’ve never said. You tell me who does that to somebody’s soup.'],
    dario: ['DARIO: Being looked at by something that doesn’t need me to be nice. (He thinks about whether that was the right word.) Nice. Yes.', 'DARIO: I faint at needles. I’ve practised the face, for when it comes, in the mirror. Is it wrong to practise? If it isn’t true, I’ve been very rude to my mother.', 'franco', 'DARIO: He held the door. In 1977. From outside. My thirteen saints were locked in by a boy with a bicycle chain, and he passes me the bread as if I didn’t know.'],
    sergio: ['SERGIO: It’s gas and nobody opening a window. And if you ask me nicely it’s a windscreen with frost on the inside. You scratch it with your nail and there’s more frost.', 'SERGIO: I tell everybody to run, have you noticed? Take the van, go. (He takes something out of his pocket, black, the size of a walnut, and puts it back.) That’s the rotor arm. It’s always the rotor arm.', 'pino', 'SERGIO: He sits in it at night with his hands on the wheel. If he ever finds out who’s got the bit that makes it go, I’d rather be at the other end of the province.'],
    marta: ['MARTA: Wood before I’ve touched it. There’s nothing wrong with it yet.', 'MARTA: The gold sells. I put it on with a hairdryer. The best thing I ever did was a price card for sardines, in Casalmaggiore. People cried.', 'livia', 'MARTA: I carved her with her mouth open. She’s never forgiven me. It’s the only one of all of them that looks like it’s about to be late for something.'],
    pino: ['PINO: Forty kilometres. You get there and you can’t remember one of them. So who was driving? That’s it. That’s him. I’d let him drive all the time.', 'PINO: I pay the motorway pass every month. I post my daughter the receipts, the toll ones. She’s in Trento. She thinks I’m in Trento.', 'walter', 'PINO: He counts the seats. I came down one night and he was sitting in the back of my van in the dark, counting out loud. There are three. He was on nine.'],
    gabri: ['GABRI: Like, everybody’s looking and nobody can change channel. Do I look better from there, or from there?', 'GABRI: They wrote back, you know. From the quiz. “Not this season.” So there’s another season. (He has it on him. It has been folded so often that it is four letters.)', 'marta', 'GABRI: She said there’s nothing in me to cut. She said it like it was, like, information. I went and stood outside for a bit.'],
    walter: ['WALTER: A wall, when it’s stopped holding and it hasn’t fallen. You’ve got about a third of a second. You could put your hand flat on it.', 'WALTER: Nobody was hurt. I rang the hospital every week for a year to check. They asked me to stop. (On his palm there is a bridge made of matchwood, as long as a finger. He closes the hand carefully.) For my sister’s boy.', 'pino', 'WALTER: The van does eleven to the litre and he’s put in for sixty this month. He’s going somewhere, nights. You don’t take a man’s measurements out of the room without saying.'],
    livia: ['LIVIA: (She is peeling a potato, and says aloud, in a perfectly ordinary voice:) A note that doesn’t belong to anybody. I talk when my hands are busy. Nobody’s noticed.', 'LIVIA: (Peeling.) I know every jingle since 1980. The mattresses, the amaro. At night they come up like hiccups. It was never my voice. It was where my mother kept hers.', 'marta', 'LIVIA: (Peeling.) Marta cheats at cards. I let her. That’s also cheating. She did my mouth open because she’s never once heard it shut.'],
    franco: ['FRANCO: Half a second. When the animal stops minding. That’s all I’ve got to be proud of and I’m proud of it.', 'FRANCO: Take it. No, no, I’ve had mine. (You have never seen him eat meat. He watches you understand that, and he goes red to the ears.) Since I was fifteen.', 'ines', 'FRANCO: Slow is cruel. I don’t care how clean the sheets are. Ask her how long hers take. Go on. She’ll know, she writes it down.']
  };
  // what the other one does when it is repeated · when only the kind half is
  const TOLD = {
    'ines>dario': ['DARIO: With a pillow. (He tries the sentence again without moving his lips.) She would be asleep to it. She’d do it asleep. That’s what is wrong with her.', 'DARIO: She worries about them? She said that? … I could wait until they’ve eaten.'],
    'ottavio>livia': ['(Livia listens to all of it. She goes to the drawer, takes out the whole notebook, thirty years, and squares the edges on the table, tap, tap.)', '(Livia puts two fingers on her throat, and then, across the table, on nothing, about where his would be.)'],
    'anna>ines': ['INES: I salt it because she can’t taste any more. She hasn’t for two years. (She folds the cloth.) Now you know something and I’d rather you didn’t.', 'INES: Did she? (She takes the salt off the table and puts it on the high shelf, where Anna will have to ask for it.)'],
    'dario>franco': ['FRANCO: I was fifteen. It was my uncle’s chain and they told me it was for the wind. (He puts down whatever was in his hands, very gently.) Where is he?', 'FRANCO: He knows? He’s known all this time and he takes the bread from me? (He cuts the next slice thicker.)'],
    'sergio>pino': ['PINO: Who’s got it. (You tell him. He nods for quite a long time.) I pushed that van to Viadana. On my own. In August.', 'PINO: He thinks I should go? He said that? He’s all right, Sergio. He’s all right.'],
    'marta>livia': ['(Livia shuts her mouth. You had not noticed until now that it was always a little open.)', '(Livia writes on a napkin: IT IS A GOOD LIKENESS. I WAS LATE.)'],
    'pino>walter': ['WALTER: Nine is correct. He hasn’t looked under the floor. (He takes out the notebook and writes your name next to the time.)', 'WALTER: I couldn’t sleep. It’s a good van. Tell him it’s well kept.'],
    'gabri>marta': ['MARTA: It was information.', 'MARTA: Outside? In that jacket? (She looks at him across the room, for the first time as if there might be something in the way of the knife.)'],
    'walter>pino': ['PINO: He reads the pump? He goes out and reads the pump? (His hand is opening and closing on nothing.) Tell him sixty-one.', 'PINO: Tell him I go to the toll booth and I look at it and I come back. Tell him that. It’s nineteen kilometres. He’ll like that it’s nineteen.'],
    'livia>marta': ['MARTA: She talks? (It takes some time to reach her hands.) She talks. Nineteen beams, and she let me do every one of them wrong.', 'MARTA: She lets me win? (She is delighted. She deals.)'],
    'franco>ines': ['INES: Eleven minutes. The last one. I had hold of his thumb. (To you.) He thinks it’s the time that’s cruel. Tell him to come and see me when he can’t sleep.', 'INES: He doesn’t eat it, you know. I give him the egg when nobody’s looking.']
  };
  // the ones who would not raise a hand: how it ends all the same
  const ENDS = {
    'ottavio>livia': ['livia', '(The stove door is open. Livia is feeding it thirty years of Ottavio, one page at a time, unhurried, each one read to the end first. He is watching her mouth. She is humming, and he cannot know what, and he is smiling at her.)'],
    'anna>ines': ['anna', '(There are twelve bowls on the table, and Anna counted them out herself. Ines’s place has the cloth on it, smoothed, and nothing on the cloth. Neither of them mentions it. Ines eats standing at the sink, with a spoon, out of the pan.)'],
    'sergio>pino': ['pino', '(In the yard the van starts. Everybody at the table stops with their mouths full. It runs for as long as it takes to say a short prayer. Then it stops, and Pino comes in, and puts the rotor arm on the cloth in front of Sergio’s plate, and sits down, and asks for the bread.)'],
    'marta>livia': ['livia', '(One of the heads on the beam has no mouth any more. It has been done neatly, with a kitchen knife, and somebody has swept up. Marta is standing under it with her hand on her own chin.)'],
    'livia>marta': ['marta', '(Marta sets the cards down in the middle of a hand and says, to nobody: say something, then. Livia looks at her cards. The whole table waits. It is the longest you have ever heard anyone not speak.)'],
    'pino>walter': null, 'walter>pino': null, 'dario>franco': null, 'gabri>marta': null, 'ines>dario': null, 'franco>ines': null
  };
  // who goes for whom when it is one of those: the one who can, first
  const HAND = { 'pino>walter': ['walter', 'pino'], 'walter>pino': ['walter', 'pino'], 'dario>franco': ['franco', 'dario'], 'gabri>marta': ['gabri', 'marta'], 'ines>dario': ['dario', 'ines'], 'franco>ines': ['franco', 'ines'] };

  const dist = (n) => { n.object.getWorldPosition(W); return Math.hypot(W.x - ctx.anchor.position.x, W.z - ctx.anchor.position.z); };
  const facing = (n) => { n.object.getWorldPosition(W); ctx.camera.getWorldDirection(V); const dx = W.x - ctx.anchor.position.x, dz = W.z - ctx.anchor.position.z; return (V.x * dx + V.z * dz) / ((Math.hypot(V.x, V.z) || 1) * (Math.hypot(dx, dz) || 1)); };
  const between = (a, b) => { const A = ctx.person(a), B = ctx.person(b); if (!A || !B) return 99; A.object.getWorldPosition(V); B.object.getWorldPosition(W); return V.distanceTo(W); };
  const able = () => ctx.zone === 'home' && F.has('primo-gone') && ctx.canAct() && !document.body.classList.contains('armed') && !ctx.emptying?.RITE?.plugs, calm = () => able() && ctx.quiet();

  function speak(k, n) {
    const T = SAY[k], i = S.told[k] || 0, about = T[2]; if (i >= 3) return false;
    if (i === 2 && (!here(about) || between(k, about) < 2.3)) return false;      // not in front of them
    const st = X()?.motive(k); if (st?.alive || ((ctx.society.S.rel[k]?.trust || 0) - (ctx.society.S.rel[k]?.grievance || 0)) < -.8) return false;
    S.told[k] = i + 1; S.next = ctx.elapsed + 50; n.stareUntil = ctx.elapsed + 7; ctx.affect(k, { t: .35 }, 'You stood there and let them talk.');
    if (!F.has('confided')) { F.add('confided'); ctx.after(9, () => ctx.notebook?.thought?.('If I stand near one of them and say nothing, they go on. It is the oldest trick there is. You leave the note hanging and somebody will resolve it.'), 'confide'); }
    line(i < 2 ? T[i] : T[3]);
    if (i === 0) ctx.journal({ id: 'bianco-' + k, title: 'Il Bianco, ' + nm(k), description: T[0].replace(/^[A-Z ]+: /, ''), kind: 'thought' });
    if (i === 2) { S.knows[k + '>' + about] = ctx.elapsed; F.add('knows-' + k); }
    return true;
  }
  // near the other one, with something to say
  function carry(k, n) {
    for (const id in S.knows) {
      const [a, b] = id.split('>'); if (b !== k || S.over.has(id) || !here(a) || ctx.elapsed - S.knows[id] < 25 || between(a, b) < 2.3 || !ctx.person(a)) continue;
      const T = TOLD[id]; S.next = ctx.elapsed + 45; n.stareUntil = ctx.elapsed + 12; S.over.add(id);
      ctx.offer(UP(k), `(You know something ${nm(a)} said about ${['ines', 'anna', 'marta', 'livia'].includes(k) ? 'her' : 'him'}.)`, [
        ['Repeat it, word for word.', () => { S.heat[id] = 2; line(T[0]); ctx.affect(a, { g: .6 }, `You repeated to ${nm(k)} what ${nm(a)} had told you.`); X()?.set?.('told-on-' + a); ctx.truth(`You told ${nm(k)} what ${nm(a)} says when nobody is listening.`); S.at[id] = ctx.elapsed + 150; }],
        ['Say the kind half of it.', () => { S.heat[id] = -1; line(T[1]); ctx.affect(a, { t: .5 }); ctx.affect(k, { t: .8 }, `You brought ${nm(k)} the kind half of something.`); F.add('mended'); ctx.truth(`Between ${nm(a)} and ${nm(k)} you carried half a sentence, the better half.`); }],
        ['(Keep it.)', () => { S.heat[id] = 0; line(`(${nm(k)} waits. ${['ines', 'anna', 'marta', 'livia'].includes(k) ? 'She' : 'He'} knows the look of somebody who has decided not to say a thing.)`); ctx.affect(k, { f: .4 }, 'You knew something, and let them see that you did.'); }]
      ], { leave: () => {}, who: k }); return true;
    }
    return false;
  }
  function ripen() {
    for (const id in S.at) {
      if (ctx.elapsed < S.at[id] || !calm()) continue; const [a, b] = id.split('>'), r = R(); if (!here(a) || !here(b)) { delete S.at[id]; continue; }
      const E = ENDS[id], H = HAND[id];
      if (E) { delete S.at[id]; line(E[1]); F.add('feud-end-' + a); ctx.journal({ id: 'end-' + a + b, title: `${nm(a)} and ${nm(b)}`, description: E[1].replace(/^\(|\)$/g, '') + ' I carried one sentence across a kitchen.', kind: 'thought' }); ctx.truth(`${nm(a)} and ${nm(b)} are finished with each other. It took one sentence, and you carried it.`); return; }
      if (H && r && !r.feud && !r.feudRipe && !r.scene) { delete S.at[id]; r.feudRipe = { a: H[0], b: H[1], why: `you repeating to ${nm(b)} what ${nm(a)} had said`, at: ctx.elapsed, signed: true }; F.add('feud-fed'); line(`(${nm(H[0])} is not eating. ${nm(H[0])} is looking at ${nm(H[1])}’s hands.)`); return; }
    }
  }
  let acc = 0;
  function tick(dt) {
    acc += dt; if (acc < .25) return; const d = acc; acc = 0;
    if (!ctx.running || !able()) { S.still = 0; return; }   // the others may go on talking: it is he who is quiet
    const p = ctx.anchor.position, moved = Math.hypot(p.x - S.px, p.z - S.pz) > .06; S.px = p.x; S.pz = p.z; S.still = moved ? 0 : S.still + d;
    if (S.still > 3) ripen();
    if (S.still < 4.5 || ctx.elapsed < S.next || !calm()) return;
    let best = null, bd = 1.95; for (const n of ctx.present()) { const k = ctx.keyOf(n); if (!SAY[k] || n.walking || n.hunting || n.dead) continue; const q = dist(n); if (q < bd && facing(n) > .72) { bd = q; best = [k, n]; } }
    if (!best) return; if (carry(...best) || speak(...best)) S.still = 0; else S.still = 2;
  }
  return { S, tick, SAY, TOLD, ENDS, HAND, comeTo() { S.still = 0; }, onGone(k) { for (const id in S.at) if (id.split('>').includes(k)) delete S.at[id]; } };
}
