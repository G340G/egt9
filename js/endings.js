// =============================================================================
// EPISTASSI — THE TABLE IN THE FIELD (egt9)
// There is no ending. There are thirteen, and none of them is the whole of it: each is one way of looking, with its own picture, and
// it leaves one sentence that breaks off. Whoever it happened to sits down at a table in a field, on the first page, and stays there
// from one night to the next. In the order of the chairs the thirteen sentences are one account of what was heard in 1977. The last
// word of it is a place. When everybody has come there is nothing left to do but take it, and that is the fourteenth ending:
// being told all of it at once. Nobody is killed by any one of these. It is the sum.
//
//   seatOf()   which chair an ending belongs to (some chairs can be reached by more than one road)
//   keep()     it has happened. Called from the three places where a night can stop (game.js)
//   plate()    the picture behind the last page, for as long as a breath, and then the page over it
//   front()    the first page; finale(), what the fourteenth chair does when there are thirteen people at the table
// =============================================================================
import { paint, supper, arrive, CHAIRS } from './pictures.js';
import { wind } from './wind.js';
export const SEATS = [
  { id: 'guest', name: 'The Guest', line: 'There were thirteen of them, and they had eaten, and one of them said that it was cold, and' },
  { id: 'road', name: 'The Driver', line: 'somebody went and fetched a heater from his car. It had come a long way, on a road without lights, and it was very quiet, and' },
  { id: 'door', name: 'The One Who Knocked', line: 'the door was shut behind it, so as not to lose the warmth. There was a gap under the door the height of a finger, and' },
  { id: 'water', name: 'The Swimmer', line: 'the windows began to run with water on the inside. It is not like drowning. One thinks: I am tired, and' },
  { id: 'pistol', name: 'The One With the Pistol', line: 'there was one thing in a car outside that would have opened that door, and it was with a child, and the child had been told to wait, and' },
  { id: 'pills', name: 'The Friend', line: 'their heads were heavy, and they were all very fond of each other. Nobody wanted to be the first to get up, and' },
  { id: 'empty', name: 'The One Left Over', line: 'somebody counted the chairs out loud, and it came to one more than there were people, and they laughed, and' },
  { id: 'hair', name: 'The Uncle', line: 'one of them put out a hand and touched the hair of the one in front, to wake him, and' },
  { id: 'foam', name: 'The Watcher', line: 'the one by the door had wax in his ears. He saw their mouths move. He had a watch, and' },
  { id: 'ear', name: 'The Only One Who Heard', line: 'the tape had run out an hour before. What they were listening to was the machine, and the gas, and each other, and' },
  { id: 'needle', name: 'The Listener', line: 'there was nothing on it. There was nothing on it, and so they leaned in, because that is what one does, and' },
  { id: 'window', name: 'The One Who Left', line: 'any one of them could have opened a window. It was not even locked. But it was so quiet by then, and' },
  { id: 'jacket', name: 'The First', line: 'in the morning he put on his jacket and told people that it had been beautiful, and that there was still one place, and' }
];
export const LAST = 'you sat down.';
const KEY = 'epistassi-places', MAP = { assassination: 'guest', ditch: 'road', drowned: 'water', shot: 'pistol', satragnosium: 'pills', exclusion: 'empty', disintegration: 'empty', nephew: 'hair', watcher: 'foam', open: 'ear', listen: 'needle', fill: 'needle', air: 'window', names: 'window', leave: 'window', departure: 'window', abandonment: 'window', host: 'jacket', laid: 'jacket', witness: 'jacket' };
export function seatOf(E, { shot = false } = {}) {
  if (!E) return 'guest'; const id = String(E.id || '').replace(/^white-/, ''); if (E.door) return 'door'; if (SEATS.some(s => s.id === id)) return id; if (/SCOLO/.test(E.title || '') || id === 'assassination' && /Ditch/.test(E.title || '')) return 'water'; if (/CEMETERY/.test(E.title || '')) return 'pistol';
  const s = MAP[id] || 'guest'; return s === 'guest' && shot ? 'pistol' : s;
}
export function places() { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return new Set((Array.isArray(a) ? a : []).filter(i => Number.isInteger(i) && i >= 0 && i < 14)); } catch (e) { return new Set(); } }
const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch (e) { /* private window: nobody stays */ } };

export function createEndings(G) {
  const el = (t, c, h = '') => { const o = document.createElement(t); if (c) o.className = c; o.innerHTML = h; return o; }, $ = (id) => document.getElementById(id);
  function keep(id) { const s = places(), i = id === 'last' ? 13 : SEATS.findIndex(q => q.id === id), fresh = i >= 0 && !s.has(i); if (i >= 0) { s.add(i); save(s); } return { i, fresh, n: Math.min(13, [...s].filter(q => q < 13).length) }; }
  const bowls = (hot) => { const s = places(); return `<div class="bowls" role="img" aria-label="${[...s].filter(i => i < 13).length} of thirteen">${SEATS.map((_, i) => `<i class="${s.has(i) ? 'on' : ''}${i === hot ? ' hot' : ''}"></i>`).join('')}<i class="ours${s.has(13) ? ' on' : ''}"></i></div>`; };
  // the picture, and under the page the sentence this one leaves
  function plate(screen, id, { into = null } = {}) {
    const k = keep(id), S = SEATS[k.i]; screen.querySelectorAll('.plate,.fragment').forEach(o => o.remove()); const c = el('canvas', 'plate'); c.dataset.id = id; paint(id === 'last' ? 'fill' : id, c); screen.prepend(c); screen.classList.add('pictured'); screen.classList.remove('told'); void screen.offsetWidth; screen.classList.add('told');
    if (S) { const f = el('div', 'fragment', `${bowls(k.i)}<p>…${S.line}…</p>`); const host = into || screen.querySelector('.ending-rule'); host?.after(f); } return k;
  }

  // ---- the first page -----------------------------------------------------------------------------------------------------
  let hot = -1;
  const ROUND = () => { const s = $('start-screen'), w = 1920, h = 1080, k = Math.max(s.clientWidth / w, s.clientHeight / h) * 1.012; return { k, x: (s.clientWidth - w * k) / 2, y: (s.clientHeight - h * k) * .72 }; };
  function front() {
    const s = $('start-screen'), c = $('start-table'); if (!s || !c) return; const who = places(), draw = () => supper(c, places(), { hot });
    if (who.size) arrive(draw); else draw(); s.classList.toggle('all', [...who].filter(i => i < 13).length === 13); s.classList.toggle('over', who.has(13));
    const lay = () => { const r = ROUND(); for (const o of [$('start-field'), c]) { o.style.width = 1920 * r.k + 'px'; o.style.height = 1080 * r.k + 'px'; o.style.left = r.x + 'px'; o.style.top = r.y + 'px'; } const [x, y] = CHAIRS[13], b = $('start-button'); b.style.left = Math.max(90, r.x + x * r.k) + 'px'; b.style.top = Math.min(s.clientHeight - 236, r.y + (y - 30) * r.k) + 'px'; };
    lay(); if (!front.on) { front.on = true; front.wind = wind(s, [$('start-field'), c]); addEventListener('resize', lay);
      s.addEventListener('pointermove', (e) => { const r = ROUND(), q = s.getBoundingClientRect(), x = (e.clientX - q.left - r.x) / r.k, y = (e.clientY - q.top - r.y) / r.k; let i = CHAIRS.findIndex(([a, b], n) => n < 13 && Math.abs(a - x) < 38 && y > b - 70 && y < b + 80); if (i >= 0 && !places().has(i)) i = -1; if (i !== hot) { hot = i; supper(c, places(), { hot }); show(i); } }); }
    $('start-button').querySelector('span').textContent = s.classList.contains('all') && !who.has(13) ? 'sit down' : 'enter';
  }
  // over somebody who has come: how he came, and his half of the sentence
  function show(i) { const b = $('start-plate'); if (!b) return; if (i < 0) { b.classList.remove('on'); return; } const S = SEATS[i]; b.innerHTML = ''; const c = document.createElement('canvas'); paint(S.id, c, 960, 540); b.append(c, el('b', '', S.name), el('p', '', `…${S.line}…`)); b.classList.add('on'); }
  // true if the fourteenth chair has something to say before, or instead of, another night
  function finale(then) {
    const s = places(); if (s.has(13) || [...s].filter(i => i < 13).length < 13) return false;
    const o = el('div'); o.id = 'the-fill'; document.body.append(o); const A = G.audio?.(), pics = SEATS.map(q => { const c = el('canvas'); paint(q.id, c); return c; }), p = el('p'), w = el('i'); o.append(...pics, w, p); let i = -1; const T = G.fast ? 60 : 3900;
    const next = () => { i++; if (i < 13) { pics.forEach((c, k) => c.classList.toggle('on', k === i)); w.style.opacity = String((i / 13) ** 1.7 * .86); o.classList.toggle('pale', i > 8); p.textContent = SEATS[i].line; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; A?.mechanicalTone?.(196 * (1 - i * .03), 190 * (1 - i * .03), 2.6, 'triangle', .03 + i * .004, 0); A?.mechanicalNoise?.(3.6, 300 + i * 90, .4, .01 + i * .006, 0); setTimeout(next, i < 2 ? T * 1.15 : T * (1 - i * .022)); return; }
      pics.forEach(c => c.classList.remove('on')); w.style.opacity = '1'; o.classList.add('pale'); p.textContent = ''; A?.stopMusic?.('mysterious', .05); setTimeout(() => { p.textContent = LAST; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; o.append(el('b')); keep('last'); setTimeout(() => { o.classList.add('gone'); then(); setTimeout(() => o.remove(), 3000); }, T * 1.7); }, T * 1.2); };
    next(); return true;
  }
  return { plate, keep, front, finale, places, clear() { save(new Set()); front(); }, seatOf, SEATS };
}
