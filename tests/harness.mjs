// The game in a headless browser for the short tests (coming-to, removal): a server for the repository, a page whose
// clock is ours, no drawing. The long one (mandatory-path.mjs) keeps its own copy, with the options it needs.
import http from 'node:http';
import { quietPointer } from './pointer.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const require = createRequire(import.meta.url);
let playwright;
for (const where of [ROOT, process.env.PLAYWRIGHT_PATH, '/opt/node-tools/node_modules/playwright'].filter(Boolean)) {
  try { playwright = require(require.resolve('playwright', { paths: [where] })); break; } catch (e) { /* next */ }
}
if (!playwright) { console.error('Playwright not found. Run: npm install && npx playwright install chromium'); process.exit(2); }
const THREE_DIR = process.env.THREE_DIR || (() => { try { return path.resolve(path.dirname(require.resolve('three', { paths: [ROOT] })), '..'); } catch (e) { return null; } })();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname), file = path.join(ROOT, rel.endsWith('/') ? rel + 'index.html' : rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, body) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' }); res.end(body); });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const browser = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
export const quit = async (code) => { await browser.close().catch(() => {}); server.close(); process.exit(code); };

// a fresh game, Tobia on his feet on the road
export async function open() {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR_/.test(m.text())) errs.push(m.text()); });
  await page.route(u => u.origin !== BASE, r => { const m = r.request().url().match(/cdn\.jsdelivr\.net\/npm\/three@[\d.]+\/(.*)$/); if (m && THREE_DIR) r.fulfill({ path: path.join(THREE_DIR, m[1].split('?')[0]), contentType: 'text/javascript' }); else if (m) r.continue(); else r.abort(); });
  await page.clock.install(); await quietPointer(page);
  await page.addInitScript(() => { window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 40); window.cancelAnimationFrame = (h) => clearTimeout(h); });
  await page.goto(`${BASE}/index.html?test`, { timeout: 120000 });
  for (let i = 0; i < 240 && !(await page.evaluate(() => !!window.__epi)); i++) await page.clock.runFor(500);
  if (!(await page.evaluate(() => !!window.__epi))) throw new Error('the game did not load: ' + errs.join(' | '));
  await page.evaluate(() => {
    const E = window.__epi, $ = (id) => document.getElementById(id); E._r = E.renderer.render; E.renderer.render = () => {};
    const still = document.createElement('style'); still.id = 'harness-still'; still.textContent = '#world{display:none!important}*,*::before,*::after{animation:none!important;transition:none!important}'; document.head.appendChild(still);
    const T = window.__t = {
      zone: () => Object.entries(E.zones).find(([, z]) => z.group.visible)?.[0],
      ended: () => $('death-screen').classList.contains('active') ? 'death: ' + $('death-title').textContent : $('ending-screen').classList.contains('active') ? 'ending' : '',
      // the missions behind him: 'night' (the three first clues), 'without' (Il Primo gone), 'ditch' (the archive searched), 'ledger' (back from the hospital)
      jump(to) {
        const R = E.emptying().RITE, F = (...f) => f.forEach(x => E.storyFlags.add(x)), C = (...c) => c.forEach(x => E.collected.add(x)), S = E.society().S;
        F('santella-road', 'primo-first-contact', 'visited-home', 'talked-ines', 'talked-ottavio'); C('clipping', 'list', 'fork', 'beam'); S.introDone = true;
        window.__epi.society().S.introAt = window.__epi.ctx.elapsed - 400;
        if (to === 'night') return;
        F('primo-gone', 'first-tea', 'doubt-answered', 'porch-watch', 'prints-end', 'talked-remo', 'talked-widow', 'altar-lit', 'darkroom-cleared'); C('mass', 'photo', 'voicemail');
        Object.assign(R, { gameDone: R.gameDone || 'refused', gameDoneAt: -1000, hemoDone: true, hemoPending: null, hemoEndAt: -1000 }); if (to === 'without' || to === 'ditch') return;
        F('visited-abattoir', 'has-needle'); C('butcher-ledger'); Object.assign(R, { canalDone: true, canalAt: -1000, hospital: { phase: 'reported', driven: true }, hospitalDone: true, hospitalAt: -1000 }); F('service-seen'); E.crollo.done = true;   // the church is down already

      },
      home() { E.enterZone('home', [0, 0, 5]); }, table() { const T = E.storyRef.tableSeats; E.playerAnchor.position.set(T.top[0] + 1.2, 0, T.top[1] + 2.4); },
      // papers are closed, questions get their first answer (or the one that matches), a blow gets the key it asks for
      answer(prefer) {
        if (E.docOpen()) E.closeDocument();
        const o = [...$('dialogue-options').querySelectorAll('button')]; if ($('subtitle-wrap').classList.contains('visible') && o.length) (o.find(b => b.id === 'dialogue-end') || o[0]).click();
        const s = [...$('social').querySelectorAll('button')]; if ($('social').classList.contains('visible') && s.length) (prefer && s.find(b => new RegExp(prefer, 'i').test(b.textContent)) || s[0]).click();
        const RX = E.peril.reflex; if (RX && !RX.done) { if (RX.chain) { const w = RX.chain.steps[RX.chain.i]; if (w) E.reflexKey(w[0]); } else if (RX.t >= RX.open && RX.t <= RX.close) E.reflexKey(Object.keys(RX.def.keys)[0]); }
        const D = E.emptying().RITE.drown, m = E.emptying(); if (D?.ph === 'under') m._drownKey(D.found ? 'KeyE' : D.last === 'L' ? 'KeyD' : 'KeyA');
      },
      free: () => E.tragedyBusy().input,
      at: () => { const p = E.playerAnchor.position; return [p.x, p.z]; }
    };
    E.startGame();
  });
  const G = { page, errs, run: (s) => page.clock.runFor(Math.round(s * 1000)), ev: (f, a) => page.evaluate(f, a), close: () => ctx.close() };
  // let it run until something is true; answers what opens unless told not to
  G.until = async (f, { max = 60, step = .5, answer = true, prefer = null } = {}) => {
    for (let t = 0; t <= max; t += step) { if (await page.evaluate(f)) return true; if (answer) await page.evaluate((p) => window.__t.answer(p), prefer); await G.run(step); } return false; };
  await G.run(20); if (!(await G.until(() => window.__t.free(), { max: 60 }))) throw new Error('Tobia never gets the controls');
  return G;
}
