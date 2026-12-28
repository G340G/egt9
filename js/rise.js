// EPISTASSI — the rising note (egt9). Sixteen strings on one G. They slide apart by quarter tones, then all of them climb,
// and just before the thing happens they stop: no last chord, no tail. The silence is the point; the climb only pays for it.
// Never over a puzzle, and four times a night at the most: an ear that hears it every ten minutes stops believing it.
export function createRise(audio) {
  const N = 16, R = { left: 4, on: null };
  // sec: how long until the top. If the cut comes later than that the strings hold on up there; if sooner, all the better
  function start(sec = 26, level = .5) {
    const A = audio(); if (!A?.ctx || !A.ready || !A.master || R.on || R.left <= 0) return false; R.left--;
    const c = A.ctx, t = c.currentTime, out = c.createGain(), lp = c.createBiquadFilter(), voices = [];
    const wave = R.wave || (R.wave = c.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, .5, .36, .2, .16, .08, .07, .03])));
    lp.type = 'lowpass'; lp.Q.value = .3; lp.frequency.setValueAtTime(500, t); lp.frequency.exponentialRampToValueAtTime(4200, t + sec); lp.connect(out); out.gain.value = level; out.connect(A.master);
    for (let i = 0; i < N; i++) {
      const o = c.createOscillator(), g = c.createGain(), f1 = 196 * Math.pow(2, (i - (N - 1) / 2) / 24), at = t + sec * (.1 + Math.random() * .2), mid = at + sec * (.25 + Math.random() * .15);
      o.setPeriodicWave(wave); o.frequency.setValueAtTime(196, t); o.frequency.setValueAtTime(196, at); o.frequency.linearRampToValueAtTime(f1, mid); o.frequency.exponentialRampToValueAtTime(f1 * Math.pow(2, .33 + Math.random() * .4), t + sec);
      g.gain.setValueAtTime(0, t + Math.random() * sec * .06); g.gain.linearRampToValueAtTime(.5 / N, t + sec * (.16 + Math.random() * .1)); g.gain.linearRampToValueAtTime(1.3 / N, t + sec);
      o.connect(g); g.connect(lp); o.start(t); voices.push(o);
    }
    A.duckMusic?.(.3, sec * .6); R.on = { c, out, voices }; return true;
  }
  // fade 0: cut with a knife. fade > 0: he walked away from it, and it lets go of him
  function stop(fade = 0) {
    const O = R.on; if (!O) return; R.on = null; const t = O.c.currentTime, d = fade || .03;
    O.out.gain.cancelScheduledValues(t); O.out.gain.setValueAtTime(O.out.gain.value, t); O.out.gain.linearRampToValueAtTime(0, t + d);
    O.voices.forEach(o => o.stop(t + d + .05)); setTimeout(() => O.out.disconnect(), (d + .2) * 1000); if (fade) audio()?.duckMusic?.(1, fade);
  }
  return { start, stop, get playing() { return !!R.on; }, get left() { return R.left; } };
}
