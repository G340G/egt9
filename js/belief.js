// EPISTASSI — what Tobia has come to believe (egt9). Two measures, and nobody is ever shown them.
//   primo    towards Il Primo: a stranger, a man who knew his name, the only question worth asking, himself
//   bianco   towards Il Bianco: a gas heater, a sound just under the others, the only thing in the room
// Each act counts once. The missions never read this: only what he writes, what he can still bring himself to say,
// and how the night can end. A sceptic writes measurements; a man who has been taken writes conclusions.
const ACTS = {
  // towards him                          primo  bianco
  'drank-his-tea':                        [.14, .02], 'sat-his-chair': [.16, 0], 'seated-them': [.08, 0], 'seated-them-2': [.07, 0], 'chair-unasked': [.10, .02], 'milk-blood': [0, .05], 'milk-staked': [.03, .08], 'asked-whisper': [.05, .01], 'asked-whisper-3': [.09, .02], 'asked-whisper-5': [.10, .04],
  'prints-end':                           [.05, .02], 'told-prints': [-.04, 0], 'kept-prints': [.08, .02], 'jacket-on': [.24, .04], 'host-spoke': [.14, .02], 'collar-read': [.06, 0], 'collar-tape': [.10, .03], 'jacket-hung': [-.12, -.04], 'saw-the-bridge': [.07, .02],
  // towards it
  'santella-ditch':                       [0, .05], 'santella-graves': [0, .05], 'voicemail': [0, .08], 'played-knife': [.03, .07], 'refused-knife': [0, -.03], 'marta-mouth': [.03, .04],
  'ditch-blood':                          [0, .06], 'drove': [-.03, -.06], 'let-them': [.02, .08], 'came-to-1': [0, .10], 'came-to-2': [0, .10], 'came-to-3': [0, .10],
  'watched-1':                            [0, .07], 'watched-2': [0, .07], 'watched-3': [0, .08], 'looked-down': [0, -.04],
  'gun-killed':                           [.10, .10], 'gun-asked': [.02, .05], 'gun-given': [-.05, -.10], 'gun-refused': [-.04, -.05],
  'heater':                               [0, -.12], 'sergio-truth': [0, -.06], 'pills': [0, .06], 'ledger-read': [.10, .06], 'crossed-out': [.04, .04], 'earplugs-out': [0, .06]
};
// what he writes in the margin when something shifts: first line for a sceptic, then drawn, then taken
const MARGIN = {
  bianco: { sceptic: ['The fridge hums a flat B. A hundred and sixteen and a half. Old compressor.', 'Thirteen people, one gas heater, no window open. That is the whole song.', 'I have a fork in my bag. The house is a quarter-tone under it, everywhere. Wood does that in the damp.'],
    drawn: ['The B stopped tonight for about a second. Then something happened. I am not saying the two are connected.', 'I keep turning my good ear to the floor.', 'I have tuned four thousand pianos and never once waited for one to finish.'],
    taken: ['It stops before. Not after. Before.', 'I stopped hearing the fridge. It was a relief, like being forgiven.', 'I used to think it was a sound. It is what sounds are taken out of.'] },
  primo: { sceptic: ['A man goes out for a smoke. People do.', 'He knew my name because it was on the envelope.'],
    drawn: ['Everybody heard him say something different. I was the nearest and I am the only one who heard nothing. He would have found that funny.', 'I asked where he was again. I could hear how I was asking.'],
    taken: ['I hold the cup the way he held it. It is a better way to hold a cup.', 'I know what he would say. I know it before they ask.'] }
};
export function createBelief(ctx, G = {}) {
  const B = { primo: .05, bianco: .04, done: new Set(), log: [], said: new Set(), t: 0, at: -1e9 };
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const state = (w) => B[w] >= .62 ? 'taken' : B[w] >= .3 ? 'drawn' : 'sceptic';
  function act(id) {
    const A = ACTS[id]; if (!A || B.done.has(id)) return false; B.done.add(id);
    const was = [state('primo'), state('bianco')]; B.primo = clamp(B.primo + A[0]); B.bianco = clamp(B.bianco + A[1]); B.log.push(id);
    if (state('primo') !== was[0]) B.due = 'primo'; if (state('bianco') !== was[1]) B.due = 'bianco'; return true;
  }
  // the acts are read from what the night already remembers: nothing has to call this file
  function read() {
    const F = ctx.flags, R = ctx.emptying?.RITE || {}, P = ctx.emptying?.primo?._P, T = G.tragedy?.() || {};
    for (const f of ['drank-his-tea', 'sat-his-chair', 'seated-them', 'seated-them-2', 'chair-unasked', 'milk-blood', 'milk-staked', 'host-spoke', 'prints-end', 'told-prints', 'kept-prints', 'jacket-on', 'collar-read', 'collar-tape', 'jacket-hung', 'marta-mouth', 'ditch-blood', 'sergio-truth', 'gun-killed', 'gun-asked', 'gun-given', 'gun-refused']) if (F.has(f)) act(f);
    const n = P?.asked?.size || 0; if (n >= 1) act('asked-whisper'); if (n >= 3) act('asked-whisper-3'); if (n >= 5) act('asked-whisper-5'); if (P?.bridgeSeen) act('saw-the-bridge');
    if (F.has('santella-ditch')) act('santella-ditch'); if (F.has('santella-graves')) act('santella-graves');
    if (ctx.collected.has('voicemail')) act('voicemail'); if (ctx.collected.has('butcher-ledger')) act('ledger-read'); if (F.has('dark-heater')) act('heater');
    if (R.gameDone) act(/refus|left|wait/.test(String(R.gameDone)) ? 'refused-knife' : 'played-knife');
    if (R.hospital?.driven) act('drove'); else if (R.hospitalDone && R.hospital?.phase === 'done') act('let-them');
    if ((ctx.emptying?.BODY?.pills || 0) > 0) act('pills'); if (R.plugsDone) act('earplugs-out');
    const c = G.cameTo?.() || 0; for (let i = 1; i <= Math.min(3, c); i++) act('came-to-' + i);
    const w = (T.witnessed || 0); for (let i = 1; i <= Math.min(3, w); i++) act('watched-' + i); for (const f of F) if (f.startsWith('floor-')) { act('looked-down'); break; }
    if ((ctx.notebook?.NB?.crossed || 0) > 0) act('crossed-out');
  }
  // one line in the margin of the notebook, now and then, in a quiet minute; never two for the same shift
  function margin() {
    const w = B.due || (Math.random() < .5 ? 'primo' : 'bianco'), L = MARGIN[w][state(w)].filter(t => !B.said.has(t)); B.due = null; if (!L.length) return;
    const t = L[0]; B.said.add(t); B.at = ctx.elapsed; ctx.notebook?.thought?.(t);
  }
  return { act, state, get primo() { return B.primo; }, get bianco() { return B.bianco; }, log: B.log, B,
    is: (w, ...s) => s.includes(state(w)), pick: (w, o) => o[state(w)] ?? o.drawn,
    tick(dt) { B.t -= dt; if (B.t > 0 || !ctx.running) return; B.t = 1; read(); if (ctx.flags.has('visited-home') && ctx.quiet() && ctx.elapsed - B.at > (B.due ? 40 : 260)) margin(); } };
}
