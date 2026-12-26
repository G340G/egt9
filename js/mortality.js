// EPISTASSI — the one door by which anybody leaves the house (egt9).
//   remove(k, how, opts)   k: 'ines', 'remo', 'widow', 'primo'…; how: a word for the books ('feud', 'gun', 'hospital', 'left'…)
//     fate   'dead' (default) or 'gone' (alive, somewhere else, not coming back)
//     body   'lay'  a body, where they are or at { zone, x, z }  ·  'hide'  nothing to see  ·  'keep' (default) whoever calls has placed it
//     count  the table counts them among its dead (society R.dead): default, for 'dead'
//     fear   everybody who is left is a little more afraid: default, when they are counted
//     npc    the figure, if it is not the one the house knows by that name
//   Calling it twice for the same person is harmless: the second call only does what the first left undone (an open
//   hospital, say: gone from the house first, counted later).
//   gone(k) · here(k) · them(k, text, otherwise): a stage direction is only true if the ones it names are in the house.
//   clueOpen(item) · told(flag): what somebody had to tell him first does not wait for somebody who cannot talk any more.
const ALIAS = { 'the first': 'primo', 'il primo': 'primo', 'don remo': 'remo', 'father remo': 'remo', 'the widow': 'widow', 'la vedova': 'widow' };
const TELLER = { 'talked-ines': 'ines', 'talked-ottavio': 'ottavio', 'talked-remo': 'remo', 'talked-widow': 'widow' };

export function createMortality(G) {
  const gone0 = new Map();
  const key = (k) => { const s = String(k || '').toLowerCase(); return ALIAS[s] || s; };
  const out = (n) => !!n && (n.dead === true || n.fate === 'dead' || n.fate === 'gone');
  function gone(k) { k = key(k); return gone0.has(k) || (k === 'primo' ? G.flags.has('primo-gone') : out(G.npc(k))); }
  const here = (k) => !gone(k);
  const them = (k, text, otherwise = '') => (Array.isArray(k) ? k : [k]).every(here) ? text : typeof otherwise === 'function' ? otherwise() : otherwise;

  function remove(k0, how = 'gone', { fate = 'dead', body = 'keep', count, fear, npc, zone, x, z } = {}) {
    const k = key(k0), n = npc || G.npc(k), first = !gone0.has(k);
    const rec = gone0.get(k) || { k, how, fate, at: G.now(), counted: false, feared: false }; gone0.set(k, rec);
    if (first && n) {
      n.fate = fate; n.walking = false; n.seated = false; n.hunting = false; n.lookAt = null; n.talkT = 0; n.stareUntil = 0;
      for (const Z of Object.values(G.zones())) { const i = Z.interactables.indexOf(n); if (i >= 0) Z.interactables.splice(i, 1); }
      G.release?.(n);
    } else if (n && rec.fate === 'gone' && fate === 'dead') { rec.fate = n.fate = 'dead'; }
    const c = count ?? fate === 'dead';
    if (first) G.society()?.forget?.(k, how);            // whatever they were in the middle of, in the house
    if (c && !rec.counted) { rec.counted = true; G.society()?.countDead?.(k); }
    if ((fear ?? c) && !rec.feared) { rec.feared = true; G.society()?.afraid?.(k); }
    if (n) {
      if (body === 'lay') G.body?.(n, zone, x, z);
      else if (body === 'hide') { n.object.visible = false; n.posed = false; }
    }
    if (first) { G.emit('onGone', k, how, rec); G.society()?.closeFor?.(k); }
    return rec;
  }

  const told = (flag) => G.flags.has(flag) || (!!TELLER[flag] && gone(TELLER[flag]));
  const clueOpen = (item) => (!item?.requiresFlag || told(item.requiresFlag)) && (!item?.requiresFlags || item.requiresFlags.every(told));
  return { remove, npc: (k) => G.npc(key(k)), gone, here, them, told, clueOpen, out, list: gone0, reset: () => gone0.clear() };
}
