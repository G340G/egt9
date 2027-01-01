// The game as one self-contained folder for a private playable page: only the assets it loads, plain file names, sound as mp3.
//   node scripts/prepare-playable.mjs <out dir>      (needs ffmpeg)
import { cp, mkdir, rm, readFile, writeFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process'; import path from 'node:path';
const OUT = path.resolve(process.argv[2] || '_playable'); await rm(OUT, { recursive: true, force: true }); await mkdir(path.join(OUT, 'assets/inspiration'), { recursive: true });
for (const f of ['index.html', 'style.css', 'favicon.svg', 'ASSET_CREDITS.md']) await cp(f, path.join(OUT, f));
await cp('js', path.join(OUT, 'js'), { recursive: true });
for (const d of ['heads', 'fonts', 'sfx', 'textures']) await cp(`assets/${d}`, path.join(OUT, 'assets', d), { recursive: true });
for (const f of ['creeps-loop.mp3', 'creeps-loop.ogg', 'geatd-loop.mp3', 'geatd-loop.ogg']) await cp(`assets/${f}`, path.join(OUT, 'assets', f));
await cp('assets/start.jpg', path.join(OUT, 'assets/start.jpg'));
await cp('assets/start-seated.jpg', path.join(OUT, 'assets/start-seated.jpg'));
await cp('assets/epi logo.png', path.join(OUT, 'assets/epi-logo.png'));
const game = await readFile('js/game.js', 'utf8'), covers = [...game.matchAll(/file: '([^']+)'/g)].map(m => m[1]); for (const f of new Set([...covers, 'clue.png'])) await cp(`assets/inspiration/${f}`, path.join(OUT, 'assets/inspiration', f));
for (const [a, b] of [['lips.m4a', 'lips.mp3'], ['krautmeth.m4a', 'krautmeth.mp3'], ['drumss - 17_12_26, 22.32.m4a', 'disc.mp3']]) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `assets/${a}`, '-vn', '-b:a', '160k', path.join(OUT, 'assets', b)]);
const swap = [['epi%20logo.png', 'epi-logo.png'], ['drumss%20-%2017_12_26%2C%2022.32.m4a', 'disc.mp3'], ['assets/lips.m4a', 'assets/lips.mp3'], ['assets/krautmeth.m4a', 'assets/krautmeth.mp3']];
for (const f of ['index.html', 'style.css', ...(await readdir('js')).map(f => 'js/' + f)]) { const p = path.join(OUT, f); let t = await readFile(p, 'utf8'); for (const [a, b] of swap) t = t.replaceAll(a, b);
  if (f === 'index.html') t = t.replace(/<title>[^<]*<\/title>/, '<title>EPISTASSI, the first ten minutes</title>\n  <meta name="claude:search" content="Playable build of EPISTASSI, a first-person horror game set in a farmhouse on the Po plain in January 2006. This version reworks the first ten minutes: the lane, the dinner, the small chair beside Il Primo, the lit window over the works and the night Il Primo goes out for a smoke. Played with keyboard, mouse and headphones.">');
  await writeFile(p, t); }
console.log(OUT);
