// =============================================================================
// EPISTASSI — WHO IS LOOKING AT WHOM, AND WITH WHAT FACE (egt9)
// The house has always known where everybody sits and what everybody has done to everybody. This is where it shows.
//
//   onSay(text, who)   a line on the screen. Whoever is there turns to the one speaking (or to the one a sentence
//                      in brackets is about): the eyes, then the head, then a little of the shoulders (rig.js, turnHead),
//                      each after their own delay and for as long as it is worth to them. Some never do.
//   drive(n, …)        called by driveRig, once a frame, for whoever is being moved: decides nothing on most frames,
//                      only follows with the point of the eyes what was decided on one of the frames before.
//   feel(n, base)      what the face holds: temperament and history (emotionFor in game.js), and over it, for a few
//                      seconds, what was just said or done. The same thing said lands differently on everybody: REACT.
//
// It stays out of the way of anybody a scene has posed (n.posed, n.lookAt, an arm or a body pose): their faces still
// answer, unless the scene has given them one (n.forceEmo), but their heads and eyes are the scene's.
// =============================================================================

// lag: seconds before the eyes move, from, to · keep: how much of the line they stay for · miss: how often they do not look
// at all · to: what part of the speaker · reach: how much of the turn the head makes · torso: the shoulders · speed: of the
// head · side: the corner of the mouth that moves first · blink: longer than 1, fewer blinks · idle: where the eyes go when
// nobody is talking, and how often
const WAYS = {
  ines:    { lag: [.35, 1.0], keep: .55, miss: .08, reach: .8, torso: .35, speed: 4.6, side: 1, blink: 1, idle: { bowls: 5, hands: 2, tobia: 2, face: 1, chair: 1 } },
  ottavio: { lag: [1.1, 2.4], keep: .95, miss: .1, to: 'throat', reach: .9, torso: .25, speed: 2.8, side: -1, blink: 1.3, idle: { others: 4, table: 4, tobiahands: 2, chair: 1 }, deaf: true },
  anna:    { lag: [.4, 1.2], keep: .4, miss: .22, reach: .7, torso: .2, speed: 4, side: -1, blink: .9, idle: { bowl: 5, table: 2, tobiahands: 2, chair: 2, door: 1 } },
  dario:   { lag: [.95, 1.6], keep: 1.3, miss: 0, reach: 1, torso: .5, speed: 3.2, side: 1, blink: 2.2, idle: { tobia: 4, face: 3, chair: 3, table: 1 }, before: 'amused' },
  sergio:  { lag: [.5, 1.5], keep: .4, miss: .22, reach: .6, torso: .1, speed: 3.4, side: -1, blink: .8, idle: { down: 5, bowl: 3, tobia: 1, away: 2, chair: 1 } },
  marta:   { lag: [.15, .55], keep: .85, miss: .05, reach: .9, torso: .3, speed: 5.4, side: 1, blink: 1.4, idle: { table: 3, others: 3, face: 2, tobia: 2, up: 1 } },
  pino:    { lag: [.35, .9], keep: .4, miss: .18, reach: .75, torso: .3, speed: 5.2, side: -1, blink: 1, idle: { door: 5, tobia: 2, down: 2, chair: 1 } },
  gabri:   { lag: [.08, .35], keep: .5, miss: .05, reach: .85, torso: .45, speed: 7.5, side: 1, blink: .55, idle: { tobia: 4, face: 3, fridge: 3, door: 1, chair: 1 } },
  walter:  { lag: [.5, 1.3], keep: .6, miss: .12, reach: .85, torso: .4, speed: 3.4, side: -1, blink: 1.2, idle: { door: 4, up: 3, table: 2, tobia: 1, chair: 1 }, doorFirst: .45 },
  livia:   { lag: [.3, .9], keep: 1, miss: .06, to: 'mouth', reach: .85, torso: .2, speed: 2.9, side: 1, blink: 1.8, idle: { mouths: 4, down: 3, away: 2, chair: 1 } },
  franco:  { lag: [.3, .9], keep: .6, miss: .1, reach: .8, torso: .4, speed: 4.2, side: -1, blink: 1, idle: { hands: 3, bowl: 3, tobia: 2, face: 2, chair: 1 } },
  primo:   { lag: [.2, .6], keep: 1.4, miss: 0, reach: .95, torso: .3, speed: 2.6, side: 1, blink: 3, idle: { tobia: 6, face: 4 } },
  remo:    { lag: [.5, 1.2], keep: .7, miss: .05, reach: .8, torso: .3, speed: 2.6, side: -1, blink: 1, idle: { tobia: 4, down: 3, up: 2 } },
  widow:   { lag: [.6, 1.4], keep: .8, miss: 0, reach: .8, torso: .2, speed: 2.2, side: 1, blink: 1.6, idle: { tobia: 3, down: 3, away: 2 } },
};
const ANY = { lag: [.4, 1.2], keep: .6, miss: .1, reach: .8, torso: .3, speed: 4, side: 1, blink: 1, idle: { tobia: 3, down: 2, away: 2 } };

// what each thing does to each of them. `*` is whoever is not named. Up to two faces at once.
const REACT = {
  dead:   { '*': 'listening .8', ines: 'shut .9', ottavio: 'ashamed .4', anna: 'ashamed .9', dario: 'hungry .9 amused .35', sergio: 'ashamed 1', marta: 'listening 1', pino: 'afraid .8', gabri: 'afraid 1', walter: 'shut 1', livia: 'tender 1', franco: 'shut .7 amused .3', primo: 'tender .8', remo: 'tender .6', widow: 'shut 1' },
  white:  { '*': 'listening .9', ines: 'tender .8', anna: 'shut .7', dario: 'hungry 1', sergio: 'shut .8', marta: 'hungry .6', pino: 'shut 1', gabri: 'hungry .8 afraid .3', walter: 'listening 1', livia: 'tender .9', franco: 'ashamed .7', primo: 'amused .7' },
  leave:  { '*': 'listening .8', ines: 'tender .7', anna: 'afraid .7', dario: 'shut .9', sergio: 'ashamed .7', pino: 'hungry 1', gabri: 'afraid .8', walter: 'shut .8', livia: 'listening 1', franco: 'amused .7', primo: 'amused .9' },
  shout:  { '*': 'shut .7', ines: 'shut .5 tender .3', ottavio: 'listening .4', anna: 'ashamed .8', dario: 'amused .8', sergio: 'ashamed .9', marta: 'hungry .5', pino: 'shut 1', gabri: 'afraid 1', walter: 'shut 1', livia: 'afraid .7', franco: 'amused .9', primo: 'tender .7' },
  laugh:  { '*': 'amused .8', anna: 'shut .8', ottavio: 'listening .5', dario: 'amused .5', sergio: 'amused 1', marta: 'shut .6', gabri: 'amused 1', walter: 'shut .9', livia: 'ashamed .5', primo: 'tender .7' },
  sorry:  { '*': 'listening .8', ines: 'tender 1', anna: 'tender .7', dario: 'hungry .7', sergio: 'ashamed 1', marta: 'shut .6', pino: 'shut .5', gabri: 'tender .8', walter: 'ashamed .8', livia: 'tender .9', franco: 'ashamed .8', primo: 'amused .7', remo: 'tender 1' },
  blood:  { '*': 'afraid .8', ines: 'tender 1', ottavio: 'listening .7', anna: 'afraid .8', dario: 'amused 1 hungry .4', sergio: 'ashamed .9', marta: 'hungry .8', pino: 'afraid .9', gabri: 'afraid .8 hungry .3', walter: 'shut 1', livia: 'tender .8', franco: 'hungry .9', primo: 'tender 1', remo: 'afraid .8', widow: 'shut 1' },
  food:   { '*': 'listening .4', ines: 'tender .8', anna: 'tender .7', dario: 'serene .5', sergio: 'hungry .8', gabri: 'hungry .7', walter: 'listening .4', livia: 'ashamed .4', franco: 'hungry .9' },
  soft:   { '*': 'tender .7', ottavio: 'ashamed .4', dario: 'amused .5', marta: 'shut .6', pino: 'ashamed .6', walter: 'ashamed .7', livia: 'afraid .4', franco: 'ashamed .8' },
  tobia:  { '*': 'listening .8', ines: 'tender .7', ottavio: 'listening 1', anna: 'shut .4', dario: 'hungry .6', sergio: 'ashamed .3', pino: 'listening 1', gabri: 'amused .7', walter: 'shut .5', livia: 'listening 1', franco: 'amused .4', primo: 'amused .6 tender .4' },
  asked:  { '*': 'listening .8', ines: 'shut .4', anna: 'afraid .4', dario: 'amused .6', sergio: 'ashamed .8', marta: 'listening 1', pino: 'shut .8', walter: 'shut .6', livia: 'ashamed .7', franco: 'amused .5', primo: 'amused .7' },
  name:   { '*': 'listening 1', ines: 'tender .5', ottavio: 'listening .6', anna: 'afraid .5', dario: 'amused .9', sergio: 'ashamed .8', marta: 'shut .8', pino: 'shut .9', gabri: 'amused 1', walter: 'shut .7', livia: 'afraid .8', franco: 'amused .4 ashamed .3', primo: 'tender .8' },
  talk:   { '*': 'listening .6', ines: 'tender .4', ottavio: 'listening .5', anna: 'shut .3', dario: 'amused .4', sergio: 'ashamed .4', marta: 'listening .8', pino: 'shut .5', gabri: 'listening .9', walter: 'shut .4', livia: 'tender .5', franco: 'amused .4', primo: 'amused .5' },
};
for (const k in REACT) for (const w in REACT[k]) { const q = REACT[k][w].split(' '), out = []; for (let i = 0; i < q.length; i += 2) out.push([q[i], +q[i + 1]]); REACT[k][w] = out; }
// what a line is about: the first of these that is in it
const ABOUT = [
  ['laugh', /\blaugh|\bha\b|haha|grin|joke/i],
  ['blood', /blood|bleed|nose\b|\bcut\b|wound|stake|knife|cleaver|burin/i],
  ['dead', /\b(dead|died?|dies|dying|kill|drown|grave|buried|body|bodies|hanged|coffin|funeral|murder)|stopped breathing/i],
  ['sorry', /sorry|forgive|asham|my fault|guilt|confess|\bcry|\bcries|weep|tears/i],
  ['shout', /[a-z]!|\bshut (up|the)|damn|cazzo|merda|vaffanculo|puttana|porco|stronz|shout|slams?\b|spits?\b|liar/i],
  ['leave', /\bleave|\bleft\b|\bgo home|go out|gone\b|come back|coming back|the road\b|the door\b|\bvan\b|keys\b/i],
  ['white', /il bianco|the white|\bwhite\b|the record|the sound|\bfull\b|filled|silence|\blisten|1977|thirteen|the tape|aurelio/i],
  ['soft', /thank you|tender|gently|softly|quietly|kiss|mother|father|child|love[ds]?\b|hold(s)? (his|her|your) hand/i],
  ['food', /\beat|\bsoup|bread|bowls?\b|salt|coffee|\btea\b|wine|hungry|spoon|kettle/i],
];
// and what it does to the mouth it comes out of
const SPOKEN = { laugh: 'amused', dead: 'ashamed', sorry: 'ashamed', shout: 'anger', leave: 'listening', white: 'hungry', soft: 'tender', food: 'tender', blood: 'listening' };
const NAMES = { ines: 'ines', ottavio: 'ottavio', anna: 'anna', dario: 'dario', sergio: 'sergio', marta: 'marta', pino: 'pino', gabri: 'gabri', walter: 'walter', livia: 'livia', franco: 'franco', 'il primo': 'primo', 'the first': 'primo', 'don remo': 'remo', remo: 'remo', widow: 'widow', tobia: 'tobia', you: 'tobia', your: 'tobia' };
const NAME_RX = /\b(ines|ottavio|anna|dario|sergio|marta|pino|gabri|walter|livia|franco|il primo|the first|don remo|remo|widow|tobia|your?)\b/gi;
const STATES = ['listening', 'amused', 'ashamed', 'afraid', 'tender', 'shut', 'hungry', 'serene', 'anger'];

export function createAttention(ctx, G) {
  const { THREE } = ctx, V = () => new THREE.Vector3(), R = Math.random, rnd = (a, b) => a + R() * (b - a);
  const recs = [], now = () => ctx.elapsed;
  const EYES = V(), _q = V();                       // where Tobia's eyes are
  const L = { id: 0, at: -99, end: -99, who: null, to: null, about: null, subject: null, object: null, quiet: 0 };   // the line on the screen
  const S = { bled: false, all: -99 };

  function rec(n) {
    if (n._att) return n._att;
    const key = ctx.keyOf(n) || (/widow/i.test(n.name || '') ? 'widow' : /remo/i.test(n.name || '') ? 'remo' : ''), W = WAYS[key] || ANY, P = n.rig;
    const A = { n, P, key, W, idle: Object.keys(W.idle), seen: -99, at: V(), mouth: V(), kind: 'tobia', whom: null, spot: V(), next: 0, headAt: 0,
      line: 0, due: 0, till: 0, goes: false, second: 0,                                  // this line: when they turn to it, and when they have had enough
      rx: null, rxAt: 0, rxTill: 0, emo: {}, base: {}, baseAt: 0, own: null, ownTill: 0,
      att: { on: false, live: false, eye: V(), head: V(), y: 0, x: 0, z: 0, vy: 0, vx: 0, vz: 0, vt: 0, turn: 0, put: 0, aside: 0, reach: W.reach, torso: W.torso, speed: W.speed },
      say: { text: '', t: 0, cps: 14, force: 1, round: 0 } };
    P.att = A.att; P.goodSide = W.side; P.blinkK = W.blink; P.speech = A.say; n._att = A; recs.push(A); return A;
  }
  const here = (A) => now() - A.seen < .4 && !A.n.dead && (A.n.fate || 'present') === 'present';
  const find = (key) => { for (const A of recs) if (A.key === key && here(A)) return A; return null; };

  // ---- a line ---------------------------------------------------------------------------------------
  function namesIn(text, not) { const out = []; for (const m of text.matchAll(NAME_RX)) { const k = NAMES[m[1].toLowerCase()]; if (k && k !== not && !out.includes(k)) out.push(k); } return out; }
  function about(text) { for (const [k, rx] of ABOUT) if (rx.test(text)) return k; return null; }
  function onSay(raw, name = '') {
    let text = String(raw || ''), m = /^([A-ZÀ-Ý][^:.,;!?()“”\n]{0,34})(?: ?\(([^):]{1,40})\))?:\s+/.exec(text), who = String(name || (m ? m[1] : '')).replace(/\(.*$/, '').trim().toLowerCase(), aside = m && m[2] || '';
    if (/^recording/.test(who)) return; if (m) text = text.slice(m[0].length);
    who = NAMES[who] || who; const spoken = !!who, dirs = (text.match(/\(([^)]*)\)/g) || []).join(' '), words = text.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim(), t = now();
    const all = namesIn(spoken ? aside + ' ' + dirs : text, who), said = spoken ? namesIn(words, who) : [];
    L.id++; L.at = t; L.who = spoken ? who : null; L.about = about(text) || (!spoken ? null : /\?/.test(words) ? 'asked' : null);
    L.subject = spoken ? null : all[0] && all[0] !== 'tobia' ? all[0] : null; L.object = spoken ? null : all.find(k => k !== L.subject) || null;
    // who it is said to: whoever the direction names; else the one called by name at one end of it; else Tobia, or, if he said it, whoever he is with
    const called = said.find(k => new RegExp('(^|[.!?] )' + k + '[,.!?]|, ' + k + '[.!?]', 'i').test(words)), T = G.talkingTo?.();
    L.to = !spoken ? null : all[0] || called || (who === 'tobia' ? (T && ctx.keyOf(T)) || S.last || null : 'tobia');
    const secs = Math.max(1.6, Math.min(7.5, (spoken ? words.length : text.length) / 13.5)); L.end = t + secs + .6;
    const me = spoken && who !== 'tobia' ? find(who) : null; if (spoken && who !== 'tobia') S.last = who;
    if (me && words) {   // the mouth says it; the face is in it
      const Y = me.say; Y.text = words.toLowerCase(); Y.t = 0; Y.cps = Math.max(12.5, Y.text.length / 7.4); Y.force = L.about === 'shout' ? 1.15 : /quiet|whisper|low/i.test(aside + dirs) ? .5 : .85; me.n.talkT = Math.max(me.n.talkT || 0, Y.text.length / Y.cps + .15); me.P.talk = me.n.talkT;
      own(me, /laugh/i.test(dirs) ? 'amused' : /shout|angr|spit|stand/i.test(dirs) ? 'anger' : /quiet|soft|gentl/i.test(dirs) ? 'tender' : SPOKEN[L.about] || null, .7, secs + 1.2);
    }
    for (const A of recs) {
      if (!here(A) || A === me) continue;
      const W = A.W, mine = A.key === L.to, mentioned = said.includes(A.key) || (!spoken && all.includes(A.key));
      A.line = L.id; A.second = 0; A.goes = false;
      if (!L.who && !L.subject) { if (!L.about) continue; }            // a sentence about nobody: the room hears nothing
      else {
        A.goes = mine || mentioned || R() > W.miss; const lag = rnd(W.lag[0], W.lag[1]) * (mine ? .5 : mentioned ? .6 : 1);
        A.due = t + lag; A.till = A.due + Math.max(1.3, secs * W.keep * rnd(.75, 1.25) + (mine ? 2.4 : 0)); if (W.doorFirst && !mine && R() < W.doorFirst) { A.kind = 'door'; A.next = A.due += rnd(.5, 1); A.till += 1; A.headAt = t + .15; }
        if (W.before && A.goes && L.about !== 'dead') react(A, [[W.before, .75]], t + .15, 2);   // Dario: the smile first, then the eyes
      }
      if (W.deaf && !mine) { react(A, [['listening', .5]], A.due + .5, secs); continue; }          // he has not heard it. He has seen it
      const ev = mentioned && spoken ? 'name' : !spoken && A.key === L.subject ? null : L.about || (who === 'tobia' ? 'tobia' : spoken || L.subject ? 'talk' : null); if (!ev) continue;
      const row = REACT[ev] || REACT.talk; react(A, row[A.key] || row['*'], t + (A.goes ? Math.min(A.due - t, W.lag[1]) : rnd(W.lag[0], W.lag[1])) + rnd(.05, .4), secs + rnd(1.5, 4.5), ev === 'talk' ? .85 : 1);
    }
    // the one a sentence in brackets is about does it: looks at the other one it names, or at Tobia
    if (L.subject) { const A = find(L.subject); if (A) { A.goes = false; if (/look|watch|turn|smil|star|glanc|nod|point|lean|sees/i.test(text) && L.object) { aim(A, L.object === 'tobia' ? 'tobia' : 'person', L.object === 'tobia' ? null : find(L.object)); A.next = t + secs; A.headAt = t + .25; } const k = L.about && (SPOKEN[L.about] || L.about); own(A, /smil|laugh|grin/i.test(text) ? 'amused' : /cry|weep|down\b/i.test(text) ? 'ashamed' : STATES.includes(k) ? k : null, .8, secs + 2); } }
  }
  // ---- what is happening to a face ---------------------------------------------------------------------
  function react(A, what, at, secs, k = 1) { if (!what) return; A.rx = what; A.rxK = k * rnd(.85, 1.12); A.rxAt = at; A.rxTill = at + secs; }
  function own(A, state, k, secs) { A.own = state; A.ownK = k; A.ownTill = now() + secs; }
  function event(kind, whom, delay = 0) { const t = now(); for (const A of recs) if (here(A) && A !== whom) { const row = REACT[kind]; react(A, row[A.key] || row['*'], t + delay + rnd(A.W.lag[0], A.W.lag[1]) * .7, rnd(6, 11), 1.1); } }
  function feel(n, base) {
    const A = rec(n), t = now(), E = A.emo; A.seen = t;
    if (n.dead) { for (const k in E) E[k] = 0; return E; }
    if (t >= A.baseAt || t < A.baseAt - 5) { A.baseAt = t + rnd(.35, .7); A.base = base(n); const r = ctx.society?.S?.rel?.[A.key]; A.fear = r ? r.fear : 0; A.grudge = r ? r.grievance : 0; A.trust = r ? r.trust : 0; }
    const on = A.rx && t >= A.rxAt && t < A.rxTill, mine = A.own && t < A.ownTill; let hold = on || mine ? .45 : 1;
    for (const k in E) E[k] = 0;
    for (const k in A.base) E[k] = A.base[k] * hold;
    // how it is between them, when it is Tobia who is speaking or being looked at
    if (A.kind === 'tobia') { if (A.fear > .35) E.afraid = Math.min(.8, A.fear * .5); if (A.grudge > .8) E.shut = Math.min(.9, A.grudge * .3); else if (A.trust > 1) E.tender = Math.min(.6, (A.trust - .8) * .4); }
    if (on) { const k = A.rxK * Math.min(1, (A.rxTill - t) / 1.5); for (let i = 0; i < A.rx.length; i++) { const q = A.rx[i]; E[q[0]] = Math.min(1.1, (E[q[0]] || 0) + q[1] * k); } }
    if (mine) E[A.own] = Math.max(E[A.own] || 0, A.ownK);
    return E;
  }

  // ---- where the eyes are ------------------------------------------------------------------------------
  function aim(A, kind, whom = null) {
    if (kind === 'person' && !whom) kind = 'down'; A.kind = kind; A.whom = whom; const o = A.at;
    if (kind === 'away' || kind === 'down' || kind === 'up') {   // somewhere nobody is: a little to one side
      const y = A.n.object.rotation.y + (R() - .5) * (kind === 'away' ? 2.2 : .9), d = kind === 'down' ? .55 : 2.4; A.spot.set(o.x + Math.sin(y) * d, kind === 'down' ? o.y - .75 : kind === 'up' ? o.y + 1.3 : o.y - .25 + R() * .3, o.z + Math.cos(y) * d); }
    else if (kind === 'door') A.spot.set(0, 1.35, 8.6);
    else if (kind === 'fridge') A.spot.set(-6, 1.2, -8.3);
    else if (kind === 'chair') { const T = ctx.seats; if (T && T.north) A.spot.set(T.north[0], 1.05, T.north[1]); }
    else if (kind === 'bowl' || kind === 'table' || kind === 'bowls') {
      const T = ctx.seats, y = A.n.object.rotation.y, side = kind === 'bowl' ? 0 : (R() - .5) * 1.8, f = kind === 'bowl' ? .5 : .75;
      if (kind === 'bowls' && T) A.spot.set(T.top[0] + (R() - .5) * .6, T.topY, T.top[1] + (R() - .5) * 4); else A.spot.set(o.x + Math.sin(y) * f + Math.cos(y) * side, T ? T.topY + .03 : .8, o.z + Math.cos(y) * f - Math.sin(y) * side); }
  }
  // somebody in the room, nearest more often; `talked` prefers the last to speak
  function other(A) { let best = null, b = 1e9; for (const B of recs) { if (B === A || !here(B)) continue; const d = A.at.distanceTo(B.at) * rnd(.4, 1.6); if (d < b && d < 9) { b = d; best = B; } } return best; }
  function idle(A) {
    const W = A.W, home = ctx.zone === 'home'; let sum = 0; for (const k of A.idle) sum += W.idle[k]; let r = R() * sum, k = A.idle[0]; for (const q of A.idle) { r -= W.idle[q]; if (r <= 0) { k = q; break; } }
    if (k === 'chair' && (ctx.primo || !home)) k = 'tobia'; if (!home && (k === 'door' || k === 'fridge' || k === 'bowl' || k === 'bowls' || k === 'table')) k = 'away';
    if (k === 'tobia' && A.shun) k = 'down';
    if (k === 'face' || k === 'mouths' || k === 'others') { const B = other(A); aim(A, B ? 'person' : 'down', B); A.part = k === 'mouths' ? 'mouth' : k === 'others' ? 'hands' : null; }
    else if (k === 'hands') { aim(A, 'person', A); A.part = 'hands'; }
    else if (k === 'tobiahands') { aim(A, 'tobia'); A.part = 'hands'; }
    else { aim(A, k); A.part = null; }
    // a look at somebody is short; a look at nothing is long
    const t = now(); A.next = t + (k === 'tobia' || k === 'face' ? rnd(.8, 2.6) : k === 'chair' ? rnd(1.2, 2.4) : rnd(1.8, 5)) * (A.key === 'gabri' ? .55 : A.key === 'dario' || A.key === 'primo' ? 1.6 : 1); A.headAt = t + rnd(.18, .5); A.lazy = R() < .45;
  }
  const head = (P, v, up = .13) => { const e = P.head.matrixWorld.elements; return v.set(e[12] + e[4] * up, e[13] + e[5] * up, e[14] + e[6] * up); };
  const hand = (P, v) => { const e = P.arms[1].wr.matrixWorld.elements; return v.set(e[12], e[13], e[14]); };
  function follow(A) {   // the point, wherever it has got to
    const v = A.att.eye, W = A.W, part = A.part;
    if (A.kind === 'tobia') { v.copy(EYES); if (part === 'hands') v.y -= .55; else if (part === 'throat') v.y -= .14; else if (part === 'mouth') v.y -= .07; }
    else if (A.kind === 'person' && A.whom) { const B = A.whom.P; if (part === 'hands') hand(B, v); else head(B, v, part === 'mouth' ? .065 : part === 'throat' ? -.02 : .13); }
    else v.copy(A.spot);
    return v;
  }
  // which part of a speaker they look at: Ottavio reads the throat, then the hands
  const partOf = (A) => A.W.to === 'throat' ? R() < .55 ? 'throat' : 'hands' : A.W.to || null;
  function look(A, t) {   // to the one the line belongs to
    const k = L.who || L.subject; if (k === 'tobia' || (!k && L.object === 'tobia')) { if (A.shun) { aim(A, 'down'); } else aim(A, 'tobia'); } else { const B = k && find(k); if (!B || B === A) return false; aim(A, 'person', B); }
    A.part = partOf(A); A.next = Math.max(A.till, t + .9); A.headAt = t + rnd(.12, .4); A.lazy = false; return true;
  }
  function drive(n, P, d) {
    const A = rec(n), a = A.att, t = now(); A.seen = t; head(P, A.at);
    // out of reach, or in the hands of a scene: the rig does what it always did
    if (d > 17 || n.dead || n.posed || n.lookAt || n.armPose || n.bodyPose || n.walking || P.rise || P.pose === 'sleep' || !P.head) { a.on = false; return; }
    if (!a.on) { a.on = true; A.next = 0; }
    const stare = (n.stareUntil || 0) > t, T = G.talkingTo?.() === n; let pinned = false;
    if (t >= A.gz || A.gz === undefined || t < A.gz - 3) { A.gz = t + rnd(.4, .9); const g = ctx.society?.gazeFor?.(n); A.want = g; A.shun = g === 0; if (A.shun && A.kind === 'tobia' && !stare) { A.next = 0; } }
    if (P.look !== 'cam' && P.look && P.look.isVector3) { A.spot.copy(P.look); A.kind = 'point'; A.part = null; A.next = t + .3; pinned = true; if (A.was !== 'point') A.headAt = t + rnd(.15, .4); }   // two people talking apart, the light of the fridge
    else if (stare || A.want === 1) { if (A.kind !== 'tobia' || A.part) { if (!A.pinAt || t - A.pinAt > 6) A.pinAt = t + rnd(.1, .9); if (t >= A.pinAt) { aim(A, 'tobia'); A.part = null; A.headAt = t + rnd(.1, .35); A.next = t + 1; } } else { A.next = t + 1; A.pinAt = t; } pinned = A.kind === 'tobia'; }
    if (!pinned) {
      const talking = L.who === A.key && t < L.end;
      if (talking) {   // whoever speaks looks away to begin, then at the one it is for, and round the others in the middle of it
        if (A.spoke !== L.id) { A.spoke = L.id; aim(A, R() < .6 ? 'down' : 'away'); A.part = null; A.next = t + rnd(.25, .7); A.headAt = t + 9; }
        else if (t >= A.next) { const B = L.to && L.to !== 'tobia' ? find(L.to) : null, round = A.kind !== 'down' && A.kind !== 'away' && R() < .4 && L.end - t > 1.2 ? other(A) : null; if (round) aim(A, 'person', round); else if (B) aim(A, 'person', B); else if (A.key === 'livia') aim(A, 'down'); else aim(A, 'tobia'); A.part = null; A.next = t + (round ? rnd(.6, 1.2) : rnd(1.4, 2.8)); A.headAt = t + rnd(.08, .3); A.lazy = false; }
      } else if (A.goes && A.line === L.id && t >= A.due) { A.goes = false; look(A, t); }
      else if (t >= A.next) {
        // the line is still going: some come back to it for a moment, and to the one it was said to, to see how he takes it
        if (A.line === L.id && t < L.end && A.second < 2 && L.to && R() < .6) { A.second++; const B = L.to !== 'tobia' ? find(L.to) : null; if (R() < .5 && (B ? B !== A : L.to === 'tobia' && !A.shun)) { aim(A, B ? 'person' : 'tobia', B); A.part = null; } else if (!look(A, t)) idle(A); A.next = t + rnd(.8, 1.8); A.headAt = t + rnd(.1, .35); }
        else if (T) { if (A.kind === 'tobia' && !A.part && R() < .5) { aim(A, R() < .5 ? 'down' : 'away'); A.next = t + rnd(.6, 1.3); A.lazy = true; } else { aim(A, 'tobia'); A.part = null; A.next = t + rnd(2, 5); A.lazy = false; } A.headAt = t + rnd(.1, .3); }
        else idle(A);
      }
    }
    if (A.kind !== A.was || A.whom !== A.wasWhom) { if (A.was && R() < .4 && P.blinkT > .3) P.blinkT = .11; A.was = A.kind; A.wasWhom = A.whom; }   // one blinks on the way
    follow(A); if (t >= A.headAt) { if (!A.lazy) a.head.copy(a.eye); else a.head.lerpVectors(A.at, a.eye, .5).addScaledVector(_q.set(Math.sin(n.object.rotation.y), 0, Math.cos(n.object.rotation.y)), .6); }
    a.aside = n.smoker?.on && n.smoker.exhaling ? .75 * A.W.side : 0;   // the smoke goes to one side: nobody blows it in a guest's face
  }

  function tick(dt) {
    const p = ctx.anchor.position; EYES.set(p.x, p.y + (ctx.society?.S?.seated ? 1.16 : 1.6), p.z);
    const b = !!G.bleeding?.(); if (b !== S.bled) { S.bled = b; if (b) { L.id++; L.at = now(); L.end = now() + 4; L.who = null; L.subject = null; L.object = 'tobia'; L.to = null; for (const A of recs) if (here(A) && !A.n.posed) { A.line = L.id; A.goes = R() > .15; A.due = now() + rnd(A.W.lag[0], A.W.lag[1]); A.till = A.due + rnd(1.5, 4); A.second = 2; } event('blood', null); } }
  }
  return { tick, onSay, drive, feel, event, recs, line: L,
    // somebody is not there any more: the ones who are left hear it one after another
    onGone(k, how, info) { const dead = info?.fate !== 'gone', A = recs.find(B => B.key === k); event(dead ? 'dead' : 'leave', A, .3); if (A) for (const B of recs) if (B !== A && here(B) && !B.n.posed) { aim(B, R() < .3 ? 'down' : 'person', A); B.part = null; B.next = now() + rnd(2, 6); B.headAt = now() + rnd(.2, .9); } },
    comeTo() { L.end = -99; for (const A of recs) { A.rx = null; A.own = null; A.goes = false; } } };
}
