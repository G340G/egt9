// EPISTASSI — blood (egt9).
// It is quiet for a long time, and then there is a great deal of it at once. Three things: what is thrown (drops that
// fly, and stay where they land), what is thrown against something (a splash, all in one instant), and what creeps
// (a flood, which has a shape: a halo on the linen, a road down the aisle). And a waltz, because it is Sunday.
export function createGore(THREE) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), rng = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rnd = (a, b) => a + Math.random() * (b - a), ss = THREE.MathUtils.smoothstep, clamp = THREE.MathUtils.clamp;
  const wetMat = (o = {}) => new THREE.MeshPhysicalMaterial({ color: 0x6e0505, emissive: 0x240000, roughness: .13, clearcoat: .9, clearcoatRoughness: .15, ...o });
  const texOf = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };

  // a splash: a heart of it, long teardrops flung out of the heart, and a mist of dots. Three of them, drawn once
  const SPLASH = {}; const splashTex = (k) => SPLASH[k] ||= texOf(1024, 1024, (c, W) => { const R = rng(400 + k * 31), m = W / 2, lean = R() * 6.28; c.fillStyle = '#000'; c.fillRect(0, 0, W, W); c.fillStyle = '#fff';
    const blob = (x, y, r) => { c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.283, q = r * (.8 + .4 * R()); i ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); };
    for (let i = 0; i < 26; i++) { const a = R() * 6.28, d = R() ** 1.6 * 130; blob(m + Math.cos(a) * d, m + Math.sin(a) * d, 26 + R() * 46); }
    for (let i = 0; i < 90; i++) { const a = lean + (R() - .5) * (R() < .7 ? 3.4 : 6.28), d0 = 70 + R() * 90, d1 = d0 + 40 + R() ** 2 * 330, w = 2 + R() * 11, n = 30; for (let q = 0; q < n; q++) { const u = q / n, d = d0 + (d1 - d0) * u, r = w * (1 - u * .82) * (u > .9 ? 2.2 : 1); c.beginPath(); c.arc(m + Math.cos(a) * d, m + Math.sin(a) * d, Math.max(.6, r), 0, 7); c.fill(); } }
    for (let i = 0; i < 900; i++) { const a = lean + (R() - .5) * (R() < .75 ? 3.6 : 6.28), d = 90 + R() ** .7 * 400, r = .7 + R() ** 5 * 13; c.beginPath(); c.ellipse(m + Math.cos(a) * d, m + Math.sin(a) * d, r * (1 + R()), r, a, 0, 7); c.fill(); } });
  let sm = {}; const splashMat = (k) => sm[k] ||= wetMat({ alphaMap: splashTex(k), transparent: true, alphaTest: .08, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5 });
  const onBlack = (w, h, f) => texOf(w, h, (c, W, H) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); f(c, W, H); });
  const quad = new THREE.PlaneGeometry(1, 1);
  function splash(group, at, normal, size, k = Math.floor(Math.random() * 3), sx = 1) { const m = new THREE.Mesh(quad, splashMat(k)); m.position.copy(at); m.quaternion.setFromUnitVectors(V(0, 0, 1), normal.clone().normalize()); m.rotateZ(rnd(0, 6.28)); m.scale.set(size * sx, size, 1); m.receiveShadow = true; m.renderOrder = 3; m.userData.noBatch = true; group.add(m); return m; }

  // what is thrown. `lands`: tables and altars as { y, x0, x1, z0, z1 }; the floor is always there. `walls`: { axis, at, dir }
  const drop = new THREE.SphereGeometry(1, 7, 5), dotTex = () => SPLASH.dot ||= onBlack(128, 128, (c) => { const R = rng(9); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, q = 36 * (.86 + .3 * R()); i ? c.lineTo(64 + Math.cos(a) * q, 64 + Math.sin(a) * q) : c.moveTo(64 + q, 64); } c.fill(); for (let i = 0; i < 12; i++) { const a = R() * 6.28, d = 42 + R() * 18; c.beginPath(); c.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 1.5 + R() * 3.4, 0, 7); c.fill(); } });
  function spray(group, { max = 520, lands = [], walls = [], floor = .006 } = {}) {
    const fly = new THREE.InstancedMesh(drop, wetMat(), max), lie = new THREE.InstancedMesh(quad, wetMat({ alphaMap: dotTex(), transparent: true, alphaTest: .4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), max); for (const m of [fly, lie]) { m.count = 0; m.frustumCulled = false; m.userData.noBatch = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); } lie.receiveShadow = true;
    const D = []; let laid = 0; const o = new THREE.Object3D(), Z = V(0, 0, 1), Y = V(0, 1, 0), v = V(0, 0, 0);
    function stain(p, n, r, along) { o.position.copy(p); o.quaternion.setFromUnitVectors(Z, n); if (along) o.rotateZ(Math.atan2(along.x, along.z)); else o.rotateZ(rnd(0, 6.28)); o.scale.set(r, r * (along ? rnd(1.2, 2.6) : rnd(.9, 1.4)), 1); o.updateMatrix(); lie.setMatrixAt(laid % max, o.matrix); laid++; lie.count = Math.min(max, laid); lie.instanceMatrix.needsUpdate = true; }
    function burst(at, dir, n, k = 1, spread = .7, size = 1) { for (let i = 0; i < n && D.length < max; i++) { const s = rnd(.35, 1.15) * k; D.push({ p: at.clone(), v: V(dir.x * s + rnd(-spread, spread) * k * .5, dir.y * s + rnd(-spread, spread) * k * .5, dir.z * s + rnd(-spread, spread) * k * .5), r: (.0035 + Math.random() ** 3 * .014) * size, wait: rnd(0, .05) }); } }
    function tick(dt) { let c = 0; for (const d of D) { if ((d.wait -= dt) > 0) continue; d.v.y -= 9.8 * dt; const y0 = d.p.y; d.p.addScaledVector(d.v, dt); let hit = null; for (const L of lands) if (y0 >= L.y && d.p.y < L.y && d.p.x > L.x0 && d.p.x < L.x1 && d.p.z > L.z0 && d.p.z < L.z1) { d.p.y = L.y + .003; hit = Y; } if (!hit) for (const W of walls) if ((d.p[W.axis] - W.at) * W.dir < 0 && d.p.y > (W.lo ?? 0) && d.p.y < (W.hi ?? 9)) { d.p[W.axis] = W.at + W.dir * .004; hit = v.set(W.axis === 'x' ? W.dir : 0, 0, W.axis === 'z' ? W.dir : 0); } if (!hit && d.p.y < floor) { d.p.y = floor; hit = Y; } if (hit) { stain(d.p, hit, d.r * rnd(4, 8), hit === Y ? d.v : null); d.dead = true; continue; }
        o.position.copy(d.p); o.lookAt(v.copy(d.p).add(d.v)); const sp = d.v.length(); o.scale.set(d.r, d.r, d.r * (1 + Math.min(5, sp * .9))); o.updateMatrix(); fly.setMatrixAt(c++, o.matrix); } for (let i = D.length; i--;) if (D[i].dead) D.splice(i, 1); fly.count = c; if (c) fly.instanceMatrix.needsUpdate = true; }
    return { burst, tick, stain, fly, lie, get busy() { return D.length > 0; } };
  }

  // what creeps. A picture of when each point is reached (white first, black last), and an edge that moves through it.
  function flood(w, d, when, { px = 384, rough = .1 } = {}) {
    const H = Math.round(px * d / w), t = texOf(px, H, (c) => { const I = c.createImageData(px, H), a = I.data; for (let y = 0; y < H; y++) for (let x = 0; x < px; x++) { const k = clamp(when((x / (px - 1) - .5) * w, (y / (H - 1) - .5) * d), 0, 1.02), i = (y * px + x) * 4; a[i] = a[i + 1] = a[i + 2] = k >= 1 ? 0 : Math.round(255 * (1 - k * .96)); a[i + 3] = 255; } c.putImageData(I, 0, 0); });
    const m = wetMat({ alphaMap: t, alphaTest: .999, roughness: rough, color: 0x5a0304, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6 }), g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.userData.noBatch = true; o.visible = false;
    o.userData.reach = (u) => { o.visible = u > .004; m.alphaTest = Math.max(.03, 1 - u * .97); }; o.userData.free = () => { t.dispose(); m.dispose(); g.dispose(); }; return o;
  }
  // noise for the edges
  const lat = (() => { const R = rng(77), T = Array.from({ length: 4096 }, R); return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), q = (a, b) => T[((a & 63) + (b & 63) * 64)]; return (q(X, Y) * (1 - u) + q(X + 1, Y) * u) * (1 - v) + (q(X, Y + 1) * (1 - u) + q(X + 1, Y + 1) * u) * v; }; })();
  // a saint's halo: round, with a rim, and rays that get there before it does
  const halo = (r) => flood(r * 2, r * 2, (x, z) => { const d = Math.hypot(x, z) / r, a = Math.atan2(z, x), ray = Math.pow(Math.abs(Math.cos(a * 18)), 22); const rim = .8 + .012 * lat(a * 20 + 40, 3); if (d > rim && (ray < .25 + (d - rim) * 3.4 || d > .985)) return 1.02; return clamp(d * .92 - (d > .56 ? ray * .1 : 0) + (lat(x * 60 + 9, z * 60 + 9) - .5) * .05 + (d > .5 && d < .56 ? .1 : 0), 0, .985); }, { px: 512 });
  // down an aisle: it keeps to the joints between the slabs first, and then fills them
  const road = (w, len, slab = .52) => flood(w, len, (x, z) => { const u = z / len + .5, jx = Math.abs(((x / slab + 100.5) % 1) - .5) * 2, jz = Math.abs(((z / slab + 100.5) % 1) - .5) * 2, joint = Math.max(ss(jx, .9, .98), ss(jz, .9, .98)), side = Math.abs(x) / (w / 2), edge = .62 + .36 * lat(z * 2.3 + 5, x > 0 ? 7 : 19); if (side > edge) return 1.02; return clamp(.05 + u * .74 + side * side * .24 + (1 - joint) * .11 + (lat(x * 5 + 30, z * 5 + 30) - .5) * .1, 0, .985); }, { px: 256, rough: .07 });

  // a waltz for an accordion, from a radio in another room: three in a bar, much too cheerful
  function waltz(A, bars = 12, vol = 1) {
    const timers = [], beat = 330, T = (f, d, k, type, at, pan = .25) => timers.push(setTimeout(() => A?.mechanicalTone?.(f, f * .998, d, type, k * vol, pan), at)), n = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const ch = [[48, 64, 67, 72], [48, 64, 67, 72], [43, 62, 65, 71], [43, 62, 65, 71], [43, 62, 65, 71], [43, 62, 65, 71], [48, 64, 67, 72], [48, 64, 67, 72]], tune = [[76, 2, 79, 1], [84, 2, 79, 1], [77, 2, 74, 1], [71, 3], [74, 2, 77, 1], [83, 2, 77, 1], [76, 1, 79, 1, 76, 1], [72, 3]];
    for (let b = 0; b < bars; b++) { const c = ch[b % 8], t0 = b * beat * 3; T(n(c[0]), .3, .11, 'triangle', t0); for (const q of [1, 2]) for (const m of c.slice(1)) T(n(m), .14, .018, 'sawtooth', t0 + q * beat); let u = 0; const m = tune[b % 8]; for (let i = 0; i < m.length; i += 2) { for (const det of [1, 1.006]) T(n(m[i]) * det, m[i + 1] * beat / 1000 * .95, .034, 'sawtooth', t0 + u * beat); u += m[i + 1]; } }
    return () => timers.forEach(clearTimeout);
  }
  return { splash, spray, flood, halo, road, waltz, wetMat, rng };
}
