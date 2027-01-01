// =============================================================================
// EPISTASSI — WHO OPENS (egt9)
// The steel door over the works is opened from the other side. To somebody the table can live with, nobody opens it. If one of them
// cannot forgive him, that one got there first, and has been standing in the dark with the light off, listening to him knock.
//
//   the signs  two shoes under the door; something he knows the smell of; and the voice calls him by a name he has not given
//   the way    say nothing, and step back. They go. What they had brought is left on the other side, and the door opens to the next knock
//   otherwise  it opens as it always opens, and there is nobody behind it, and then there is
// =============================================================================
const SMELL = { ines: 'Camphor, and starch.', dario: 'Candle wax. Wooden beads, one against the next.', sergio: 'Tobacco, and wet wool.', gabri: 'Milk of magnesia and bread.', walter: 'Chalk line. Cold iron.', pino: 'Diesel.', franco: 'Cold fat, and the soap he uses for it.', anna: 'Onion, and a struck match.', marta: 'Linseed, and cut wood.', livia: 'Somebody humming, with their mouth shut.', ottavio: 'Hair oil. He is breathing too loudly, the way the deaf do.' };
const WITH = { ines: 'cloth', dario: 'cord', sergio: 'belt', gabri: 'knife', walter: 'hands', pino: 'hands', franco: 'butcher', anna: 'knife', marta: 'burin', livia: 'cushion', ottavio: 'hands' };
const LEFT = { cloth: ['A white cloth', 'Folded in four, and then in four again. It is damp in the middle.'], cord: ['A rosary', 'Laid in a coil on the iron. Two of the beads are warm.'], belt: ['A belt', 'Rolled up, with the buckle in the middle, the way one puts it away.'], knife: ['A bread knife', 'On the floor, the handle toward you. It has been put down by somebody polite.'], hands: ['A pair of gloves', 'Work gloves, one on top of the other. They are still the shape of the hands.'], butcher: ['A boning knife', 'Wiped, and laid on a sheet of butcher’s paper.'], burin: ['A burin', 'There is a start of something cut in the door, at the height of your face. It has your parting.'], cushion: ['A cushion', 'From the settle. There is a dent in it, and the dent is not from a head.'] };
export function createVisitor(ctx, G) {
  const S = { k: null, gone: false, on: null, left: null }, V = (x = 0, y = 0, z = 0) => new ctx.THREE.Vector3(x, y, z), A = () => ctx.audio, soc = () => ctx.society, X = () => soc()?.ext;
  // whoever holds the most against him, if it is enough; a motive already decided counts as enough
  function who() {
    if (S.gone) return null; const R = soc()?.S?.rel; if (!R) return null; const need = [3.2, 2.3, 1.9, 1.5][Math.min(3, ctx.difficulty)]; let best = null, b = 0;
    for (const k of Object.keys(WITH)) { const r = R[k]; if (!r || !ctx.alive(k) || !X().npcOf(k)) continue; const m = X().motive(k), w = r.grievance + r.fear * .4 - Math.max(0, r.trust) * .5 + (m?.alive ? 2.4 : 0); if (w >= need && w > b) { b = w; best = k; } }
    return (S.k = best);
  }
  const sign = () => `(Under the door, where there was only dark, two shoes. ${SMELL[S.k]})`;
  // he says nothing, and takes a step back. It is enough: it was never going to be done to somebody who had not asked to come in
  function spare() {
    const k = S.k; if (!k) return; S.gone = true; const p = ctx.anchor.position; p.x = Math.max(p.x - .9, -1); ctx.affect(k, { g: -.8 }, 'You knocked, and did not come in.');
    ctx.line('(You do not say anything. You take one step back. The shoes do not move.)');
    ctx.after(5, () => { for (let i = 0; i < 7; i++) ctx.after(i * .55, () => A()?.mechanicalNoise(.06, 260 - i * 14, 2, .1 - i * .011, .1), 'loft'); ctx.line('(Something is put down on the iron, gently. Then the shoes go, one, and the other.)'); }, 'loft');
    if (!S.left) { const [t, d] = LEFT[WITH[k]]; S.left = true; ctx.look(ctx.zones.loft.group, 4.0, .06, -.38, t, d, 1.7); }
  }
  // the same door, the same iron, the same sentence
  function open() {
    const k = S.k, n = X().npcOf(k); if (!n) return false; S.gone = true; S.on = { k, n, t: 0 }; ctx.block('loft', true); ctx.el('hud')?.classList.add('pic'); ctx.keys.clear(); ctx.clearLines();
    X().sendTo(k, 'loft', 5.5, 0, -Math.PI / 2); n.hunting = true; n.borrowed = true; n.object.visible = false; n.forceEmo = { anger: .9, contempt: .3 }; n.stareUntil = ctx.elapsed + 60; const w = WITH[k]; if (w !== 'hands') ctx.wield(n, w === 'butcher' ? 'knife' : w);
    ctx.journal({ id: 'who-opened', title: 'The steel door', description: 'The voice used my name. I had not said my name.', kind: 'thought', zone: 'loft' }); return true;
  }
  function tick(dt) {
    const Q = S.on; if (!Q) return; Q.t += dt; const t = Q.t, n = Q.n, p = ctx.anchor.position, at = V(3.5, 1.5, 0), a = Math.min(1, dt * 3);
    // he is square to the door, a step from it, and looks at the gap
    if (!Q.hit) { p.x += (2.05 - p.x) * a; p.z += (0 - p.z) * a; G.aim(at, Math.min(1, dt * 4)); }
    if (t < 3.6) G.door(Math.min(.42, t / 3.6 * .42)); else if (t < 6.3) G.door(.42);
    if (t > 3.9 && !Q.nobody) { Q.nobody = true; ctx.line('(There is nobody behind it.)'); A()?.setMuffle?.(true, .8); }
    if (t > 6.3 && !Q.there) {
      Q.there = true; n.object.visible = true; G.door(1); G.cold(150); A()?.setMuffle?.(false, .02); ctx.clearLines(); ctx.el('subtitle-wrap')?.classList.remove('visible'); A()?.killSting?.(); A()?.mechanicalNoise(.5, 900, .6, .8, 0); A()?.mechanicalNoise(.9, 90, .7, .7, 0); A()?.mechanicalTone(620, 180, .5, 'sawtooth', .16, 0); ctx.shake(1.1); ctx.shock?.(1);
    }
    if (Q.there && !Q.hit) { const u = Math.min(1, (t - 6.3) / .34), e = 1 - (1 - u) ** 3, x = 4.3 + (p.x + .62 - 4.3) * e; n.posed = true; n.walking = false; n.object.position.set(x, 0, 0); n.object.rotation.set(.16 * Math.sin(u * 3.14), -Math.PI / 2, 0); const w = WITH[Q.k]; ['knife', 'butcher', 'burin'].includes(w) ? ctx.pose(n, 'knifeHold', 'knifeCock', e) : ctx.pose(n, 'gripBehind', 'gripBehind', 1); const h = n.rig?.head?.getWorldPosition(V()); if (h) G.aim(h, .5);
      if (t > 6.78) { Q.hit = true; S.on = null; ctx.block('loft', false); ctx.el('hud')?.classList.remove('pic'); X().atDoor(Q.k, w); } }
  }
  return { S, who, sign, spare, open, tick, reset() { const Q = S.on; S.on = null; if (Q && Q.n) X()?.returnHome(Q.n); S.k = null; } };
}
