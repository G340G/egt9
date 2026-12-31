// =============================================================================
// EPISTASSI — THE CROOKED WHISPER (egt9)
// The nephew does not speak in the line at the bottom of the picture, where everybody else speaks. He is breath, a word at a
// time, on one side of the head and then on the other, and the words are written where the breath was: crooked, some of the letters
// the wrong way round. He never says I, he never says a name, and he puts what comes after before what came first.
//
// What he says keeps to one rule, which nobody in the game states (STORY.md): Il Primo is called the First, and nobody has ever asked
// him of how many. This is the one who was not counted. He says what Il Primo thinks and would never be so rude as to say.
// =============================================================================
export function createWhisper(ctx, G = {}) {
  let el = null; const st = { until: 0, n: 0, heard: [] };
  // `straight`: what he says when it is not true. Nothing in it leans
  const box = () => { if (!el) { el = document.createElement('div'); el.id = 'whisper'; document.body.appendChild(el); } return el; };
  // one word, breathed: noise through two mouths that do not agree, no voice in it at all
  function breath(word, pan, at) {
    const A = ctx.audio, C = A?.ctx; if (!C || !A.ready || G.muted?.()) return; const t = C.currentTime + at, d = .16 + word.length * .045, src = C.createBufferSource(); src.buffer = A.noiseBuffer(d + .3);
    const out = C.createGain(), pn = C.createStereoPanner ? C.createStereoPanner() : C.createGain(); if (pn.pan) { pn.pan.setValueAtTime(pan, t); pn.pan.linearRampToValueAtTime(pan * .5, t + d); } out.gain.setValueAtTime(.0001, t); out.connect(pn); pn.connect(A.master); if (A.reverbSend) pn.connect(A.reverbSend);
    const VOW = { a: [820, 1250], e: [520, 1950], i: [310, 2350], o: [480, 900], u: [340, 760], y: [330, 2100] }, vs = [...word.toLowerCase()].filter(c => VOW[c]), seq = vs.length ? vs : ['e'];
    for (const [j, Q, k] of [[0, 7, 1], [1, 10, .75]]) { const b = C.createBiquadFilter(), g = C.createGain(); b.type = 'bandpass'; b.Q.value = Q; g.gain.value = k; seq.forEach((c, i) => b.frequency.setTargetAtTime(VOW[c][j] * (.94 + Math.random() * .16), t + i / seq.length * d, .025)); src.connect(b); b.connect(g); g.connect(out); }
    { const s = C.createBiquadFilter(), g = C.createGain(); s.type = 'highpass'; s.frequency.value = 5200; g.gain.setValueAtTime(/[sfcxzth]/.test(word[0]) ? .3 : .05, t); g.gain.exponentialRampToValueAtTime(.02, t + .12); if (/[stxc]$/.test(word)) g.gain.setTargetAtTime(.22, t + d * .8, .02); src.connect(s); s.connect(g); g.connect(out); }
    seq.forEach((c, i) => { const s0 = t + i / seq.length * d; out.gain.exponentialRampToValueAtTime(.62, s0 + .04); out.gain.exponentialRampToValueAtTime(.16, s0 + d / seq.length * .9); }); out.gain.exponentialRampToValueAtTime(.0001, t + d + .18); src.start(t); src.stop(t + d + .28);
  }
  // `text`: words, with · for where the breath is taken. `at`: where on the picture, [x, y] in hundredths
  function say(text, { at = null, hold = 3.4, pace = .42, force = false, straight = false } = {}) {
    if (!force && G.awake && !G.awake()) return false; const E = box(), side = st.n++ % 2 ? 1 : -1, now = ctx.elapsed; if (now < st.until - 1.2) return false; const parts = text.split(' '), P = at || [side < 0 ? 9 + Math.random() * 6 : 60 + Math.random() * 6, 16 + Math.random() * 26], line = document.createElement('p'); line.style.left = P[0] + '%'; line.style.top = P[1] + '%'; line.style.transform = `rotate(${straight ? 0 : (side * -(2 + Math.random() * 5)).toFixed(1)}deg)`; line.setAttribute('aria-label', text.replaceAll(' · ', ' '));
    let t = 0, y = 0; for (const w of parts) { if (w === '·') { t += pace * 1.5; y += .35; const b = document.createElement('br'); line.appendChild(b); continue; } const s = document.createElement('span'); s.className = 'w'; s.style.animationDelay = t.toFixed(2) + 's'; s.style.marginLeft = (Math.random() * .9).toFixed(2) + 'em';
      for (const c of w) { const l = document.createElement('i'); l.textContent = c; const odd = Math.random(), flip = odd < .1; if (!straight) l.style.transform = `translateY(${((Math.random() - .5) * .3).toFixed(2)}em) rotate(${((Math.random() - .5) * 26).toFixed(0)}deg) scale(${flip ? '-1,1' : `1,${(.85 + Math.random() * .4).toFixed(2)}`})`; s.appendChild(l); } line.appendChild(s); breath(w, side * (.95 - (t * .3) % 1.1), t + .03); t += pace * (.7 + w.length * .07); }
    line.style.animationDelay = (t + hold - .9).toFixed(2) + 's'; E.appendChild(line); st.until = now + t + hold; setTimeout(() => line.remove(), (t + hold + .4) * 1000); st.heard.push(text); return true;
  }
  const once = new Set(); const first = (id, text, o) => { if (once.has(id)) return false; if (!say(text, o)) return false; once.add(id); return true; };
  return { say, first, once, st, clear() { if (el) el.textContent = ''; st.until = 0; } };
}
