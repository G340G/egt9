#!/usr/bin/env node
// What stops the picture. A frame that has to build a shader is a frame that waits, on any machine: a second on some of them.
// The game is drawn for real, one frame at a time, and every program linked, every picture sent to the card and every long
// piece of work is written against what was happening. In a scene, once it is up, there must be none.
//   node tests/stutter.mjs [--only=home] [--list]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { quietPointer } from './pointer.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=') || true]; })), require = createRequire(import.meta.url);
let playwright; for (const w of [ROOT, process.env.PLAYWRIGHT_PATH, '/opt/node-tools/node_modules/playwright'].filter(Boolean)) { try { playwright = require(require.resolve('playwright', { paths: [w] })); break; } catch (e) { /* next */ } }
const THREE_DIR = process.env.THREE_DIR || (() => { try { return path.resolve(path.dirname(require.resolve('three', { paths: [ROOT] })), '..'); } catch (e) { return null; } })();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const rel = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(ROOT, rel.endsWith('/') ? rel + 'index.html' : rel); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${server.address().port}`;
const browser = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ viewport: { width: 256, height: 144 } })).newPage(), errs = []; page.on('pageerror', e => errs.push(e.message)); page.setDefaultTimeout(200000);
await page.route(u => u.origin !== BASE, r => { const m = r.request().url().match(/cdn\.jsdelivr\.net\/npm\/three@[\d.]+\/(.*)$/); if (m && THREE_DIR) r.fulfill({ path: path.join(THREE_DIR, m[1].split('?')[0]), contentType: 'text/javascript' }); else if (m) r.continue(); else r.abort(); });
await quietPointer(page);
await page.addInitScript(() => {
  let q = []; window.requestAnimationFrame = (f) => { q.push(f); return q.length; }; window.cancelAnimationFrame = () => {};
  const C = window.__c = { ahead: new Set(), link: 0, tex: 0, names: [] }, P = WebGL2RenderingContext.prototype, link = P.linkProgram; P.linkProgram = function (p) { if (window.__epi?.lamps?.S.building) { C.ahead.add(p); return link.call(this, p); } C.link++; if (C.why) { const f = (this.getAttachedShaders(p) || []).map(x => this.getShaderSource(x) || ''), d = f.join('\n'); C.names.push([(d.match(/#define SHADER_NAME (\S*)/) || [])[1], ...['USE_INSTANCING_COLOR', 'USE_INSTANCING', 'USE_SKINNING', 'USE_FOG', 'USE_MAP', 'USE_NORMALMAP', 'USE_COLOR', 'DOUBLE_SIDED', 'FLAT_SHADED', 'DEPTH_PACKING 3201', 'OPAQUE'].filter(k => d.includes('#define ' + k)), 'P' + (d.match(/pointLights\[ (\d+)/) || [])[1], 'S' + (d.match(/spotLights\[ (\d+)/) || [])[1], 'pS' + (d.match(/pointShadowMap\[ (\d+)/) || [])[1], 'sS' + (d.match(/spotShadowMap\[ (\d+)/) || [])[1], 'dS' + (d.match(/directionalShadowMap\[ (\d+)/) || [])[1]].join(' ')); } return link.call(this, p); };
  // built ahead, but asked for before the card had finished with it: that is waiting too
  const ask = P.getProgramParameter; for (const k of ['useProgram', 'getProgramInfoLog', 'getProgramParameter']) { const f = P[k]; P[k] = function (p, w) { if (p && w !== 0x91B1 && C.ahead.has(p)) { C.ahead.delete(p); if (ask.call(this, p, 0x91B1) === false) { C.link++; if (C.why) C.names.push('asked for too early'); } } return f.call(this, p, w); }; }
  for (const k of ['texImage2D', 'texSubImage2D']) { const f = P[k]; P[k] = function (...a) { const s = a[a.length - 1]; if (s && typeof s === 'object') C.tex++; return f.apply(this, a); }; }
  // one frame: what it cost to think (without the drawing itself, which here is done by the processor), and what it had to make
  window.__step = () => { const now = performance.now(), l = C.link, x = C.tex, L = q; q = []; for (const f of L) f(now); const E = window.__epi; return { ms: performance.now() - now, link: C.link - l, tex: C.tex - x }; };
  window.__run = async (n, each) => { const out = { frames: n, link: 0, tex: 0, late: 0, slow: 0, at: [] }; for (let i = 0; i < n; i++) { const s = window.__step(); each?.(i); out.link += s.link; out.tex += s.tex; if (i > 1) out.late += s.link; out.slow = Math.max(out.slow, Math.round(s.ms)); if (s.link) out.at.push(i + ':' + s.link); await new Promise(r => setTimeout(r, 17)); } return out; };
});
await page.goto(`${BASE}/index.html?test&warm`, { timeout: 120000 }); await page.waitForFunction(() => { window.__step(); return !!window.__epi; }, null, { polling: 100 });
const run = (js, a) => page.evaluate(js, a); let bad = 0;
const say = async (name, r, strict = true) => { if (args.why) { const w = await run(() => window.__c.names.splice(0)); if (w.length < 400) w.forEach(x => console.log('        ' + x)); } const ok = !strict || !r.link; if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${name.padEnd(44)} shaders ${String(r.link).padStart(3)}  pictures ${String(r.tex).padStart(3)}  longest frame ${String(r.slow).padStart(5)} ms  ${r.at.join(' ')}`); };
await run(async () => { for (let i = 0; i < 12000 && window.__epi.lamps?.left; i++) { window.__step(); await new Promise(r => setTimeout(r, 4)); } });
console.log(`  the card can${await run(() => { const g = document.querySelector('#world canvas, canvas#world, canvas').getContext('webgl2'); return !!g?.getExtension('KHR_parallel_shader_compile'); }) ? '' : 'not'} say when a shader is ready`);
console.log(`  before he starts: ${await run(() => window.__c.link)} shaders built, ${await run(() => window.__epi.lamps?.left)} places left`);
if (args.why) await run(() => { window.__c.why = true; });
await run(async () => { const E = window.__epi; E.startGame(); for (let i = 0; i < 12; i++) { window.__step(); E.skip?.(); if (E.docOpen()) E.closeDocument(); await new Promise(r => setTimeout(r, 30)); } });
for (const z of ['road', 'home', 'church', 'cellar', 'darkroom', 'abattoir'].filter(z => !args.only || args.only.split(',').includes(z))) {
  await say(z + ': going in', await run(async (z) => { const E = window.__epi, s = E.zones[z].spawn || { x: 0, z: 5 }; E.society().S.introDone = true; E.enterZone(z, [s.x, 0, s.z]); return window.__run(10); }, z), false);
  await say(z + ': standing there', await run(() => window.__run(24)));
  if (z === 'road') {
    await run(async () => { const E = window.__epi, S = E.loft().S, c = S.crates, s = (i, x, z, l) => { c[i].x = x; c[i].z = z; c[i].lvl = l; }; E.ctx.flags.add('visited-home'); s(0, 21.28, 19.2, 0); s(1, 21.28, 19.2, 1); s(2, 20.47, 19.2, 0); S.hold = c[2]; E.loft().comeTo(); c[2].x = 20.47; c[2].z = 19.2; c[2].lvl = 0; c[2].g.position.set(20.47, 0, 19.2); });
    await say('road: climbing up to the lit window', await run(async () => { const E = window.__epi; E.playerAnchor.position.set(21.2, 0, 19.2); E.camera.rotation.set(0, -Math.PI / 2, 0); return window.__run(24); }));
    await run(async () => { window.__epi.playerAnchor.position.set(0, 0, 20); await window.__run(3); });
  }
  for (const id of await run((z) => window.__epi.zones[z].interactables.filter(i => i.type === 'clue' && i.object?.parent).map(i => i.id), z)) for (const third of [false, true]) {
    if (args.why) await run(() => { window.__c.names.length = 0; });
    await say(`${z}: ${id}, ${third ? 'from outside' : 'his eyes'}`, await run(async ([z, id, third]) => { const E = window.__epi, it = E.zones[z].interactables.find(i => i.id === id), M = E.emptying(), at = it.object.getWorldPosition(E.playerAnchor.position.clone()); E.playerAnchor.position.set(at.x + .8, 0, at.z + .8); M.TP.on = third; await window.__run(2);
      M.find(it, () => {}); const r = await window.__run(14); M.drop?.(); M._dropFind?.(); await window.__run(4); return r; }, [z, id, third])); }
}
if (!args.only || args.only.includes('nephew')) {   // his scenes, at the moment they begin
  await say('nephew: out of a sack', await run(async () => { const E = window.__epi; E.enterZone('road', [-1, 0, 16]); E.camera.rotation.set(0, .9, 0); await window.__run(20); E.nephew().watching(.01, 'sack'); return window.__run(30); }), false);
  await say('nephew: the calf on the road', await run(async () => { const E = window.__epi; for (const f of ['visited-home', 'primo-gone']) E.ctx.flags.add(f); E.playerAnchor.position.set(3, 0, 17); E.camera.rotation.set(0, .3, 0); await window.__run(8); E.nephew().startLegs(); return window.__run(24); }));
  await say('nephew: the washroom', await run(async () => { const E = window.__epi; E.nephew().finishLegs(true); E.enterZone('home', [6, 0, 1]); await window.__run(10); E.nephew().washroom(); E.enterZone('washroom', [-2.3, 0, 2.2]); return window.__run(20); }), false);
  await say('nephew: his bath', await run(async () => window.__run(24)));
  await say('nephew: good evening', await run(async () => { const E = window.__epi; E.enterZone('home', [-3, 0, 5]); E.ctx.flags.add('nephew-bath'); E.ctx.flags.add('nephew-saw'); await window.__run(30); E.nephew().evening(() => {}); return window.__run(30); }));
}
if (!args.only || args.only.includes('five')) {   // the pictures of the fifth round, at the moment they begin
  await say('five: the shoes', await run(async () => { const E = window.__epi; E.enterZone('road', [-20, 0, 7]); await window.__run(20); E.seeming().ready(); await window.__run(10); E.zones.road.interactables.find(i => i.id === 'the-shoes').run(); const r = await window.__run(20); E.seeming().comeTo(); return r; }));
  await say('five: the buttons', await run(async () => { const E = window.__epi; E.enterZone('abattoir', [2.2, 0, 1]); await window.__run(20); E.zones.abattoir.interactables.find(i => i.id === 'dressed').run(); return window.__run(30); }), false);
  await say('five: the jacket', await run(async () => { const E = window.__epi; E.enterZone('home', [0, 0, 5]); E.ctx.flags.delete('primo-gone'); await window.__run(30); E.emptying().primo._start(); return window.__run(60); }), false);
}
if (!args.only || args.only.includes('six')) {   // and of the sixth
  await say('six: the barrow', await run(async () => { const E = window.__epi; for (const f of ['visited-home', 'primo-gone']) E.ctx.flags.add(f); E.enterZone('road', [8.4, 0, 21.6]); await window.__run(20); E.barrow().start(); return window.__run(30); }));
  await say('six: the corridor', await run(async () => { const E = window.__epi; E.barrow().end(true); await window.__run(6); E.enterZone('corridoio', [0, 0, -1.6]); E.fondo().startCorridor(); return window.__run(30); }), false);
  await say('six: the square', await run(async () => { const E = window.__epi; E.enterZone('piazza', [0, 0, 9]); E.fondo().startSquare(); return window.__run(30); }), false);
  await say('six: the dark', await run(async () => { const E = window.__epi; E.fondo().dark(); return window.__run(30); }), false);
}
if (!args.only || args.only.includes('ride')) {   // the road to the hospital, the hands, and the accident
  await say('ride: the road', await run(async () => { const E = window.__epi, m = E.emptying(); E.enterZone('home', [0, 0, 5]); Object.assign(m.RITE, { canalDone: true, canalAt: -1000, hospital: null, hospitalDone: false }); await window.__run(10); m._collapse(); m._hospital(); return window.__run(60); }), false);
  await say('ride: the hands', await run(async () => { const H = window.__epi.emptying()._hospR(); H.skipTo = 54; await window.__run(40); return window.__run(160); }));   // the first forty: the dark he arrives in
  await say('ride: the accident', await run(async () => { const H = window.__epi.emptying()._hospR(), R = H.road, t = R.things.find(o => o.what === 'plane' && o.l > 0 && o.s > 60), w = R.world(t.s, t.l), h = R.at(t.s).h - .12; if (H.att) { H.att.tugAt = 1e9; H.att.tug = 0; } H.h = h; H.v = 11; H.past = []; H.steer = 0; H.pos.set(w.x - Math.sin(h) * 9, 0, w.z - Math.cos(h) * 9); const l = R.locate(H.pos.x, H.pos.z, t.s - 9); H.s = l.s; H.lat = H.latPrev = l.lat; const r = await window.__run(420); window.__ph = H.phase + ' ' + H.crash?.D.kind; return r; })); console.log('      ' + await run(() => window.__ph));
}
if (args.lights) for (const z of ["road","home","church","cellar","darkroom","abattoir","ruin","forest","loft","provinciale"]) console.log(z, JSON.stringify(await run(async (z) => { const E = window.__epi; if (!E.zones[z]) return null; const s = E.zones[z].spawn || { x: 0, z: 0 }; E.renderer.render = () => {}; E.enterZone(z, [s.x, 0, s.z]); await window.__run(30); const n = {}, all = {}; (() => { let q = E.zones.road.group; while (q.parent) q = q.parent; return q; })().traverse(o => { if (!o.isLight) return; let v = true, top = o; for (let q = o; q; q = q.parent) { v = v && q.visible; } let inZ = false; for (let q = o; q; q = q.parent) if (q === E.zones[z].group) inZ = true; const k = o.type.replace("Light", "") + (o.castShadow ? "+S" : ""); if (v) n[k] = (n[k] || 0) + 1; if (inZ) all[k] = (all[k] || 0) + 1; }); return { on: n, all }; }, z)));
if (errs.length) { bad++; console.log('  ✗ errors: ' + [...new Set(errs)].slice(0, 4).join(' | ')); }
console.log(bad ? `FAIL — ${bad}` : 'PASS'); await browser.close(); server.close(); process.exit(bad ? 1 : 0);
