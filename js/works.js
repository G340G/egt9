// EPISTASSI — the works, seen from the lane (egt9), and what has been put where the dead used to lie.
//   fence      old chain link along the verge, torn at the height of a face, ivy over the tear. Through it: the slaughterhouse,
//              one window lit under the roof. When he has been indoors and looks again, it is another window
//   shirts     thirteen, washed tonight and dripping; the fourteenth is dry, and it is his size
//   bed        nobody in it. The hollow, and a hot-water bottle that is hot
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const seeded = (s) => () => ((s = (s * 9301 + 49297) % 233280) / 233280);

function wireTexture(canvasTex, w, h, cell, hole) {
  return canvasTex(w, h, (c) => {
    c.clearRect(0, 0, w, h); const rnd = seeded(11);
    for (const [o, lw, col] of [[2, 5, 'rgba(20,12,6,.75)'], [0, 3.4, '#a89474']]) { c.lineWidth = lw * cell / 64; c.strokeStyle = col;
      for (let x = -h; x <= w + h; x += cell) { c.beginPath(); c.moveTo(x + o, o); c.lineTo(x + h + o, h + o); c.moveTo(x + o, h + o); c.lineTo(x + h + o, o); c.stroke(); } }
    c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < w * h / 900; i++) { c.fillStyle = rnd() < .5 ? 'rgba(70,42,22,.5)' : 'rgba(150,104,64,.4)'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 2 + rnd() * 7, 0, 7); c.fill(); }
    if (!hole) return;
    // the tear: cut out, and the loose ends of the wire curl back from it
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; const [hx, hy, rx, ry] = hole, edge = []; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = .82 + rnd() * .36; edge.push([hx + Math.cos(a) * rx * r, hy + Math.sin(a) * ry * r]); }
    c.beginPath(); edge.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over'; c.lineWidth = 3.4; c.lineCap = 'round';
    for (const [x, y] of edge) { const a = Math.atan2(y - hy, x - hx) + (rnd() - .5) * 1.6, l = 12 + rnd() * 30; c.strokeStyle = rnd() < .4 ? '#a06a3c' : '#6e4426'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - Math.cos(a) * l, y - Math.sin(a) * l * .6, x - Math.cos(a) * l * .5 + (rnd() - .5) * 14, y - Math.sin(a) * l + 8); c.stroke(); }
  });
}
function leafShape() { const s = new THREE.Shape(), P = [[0, -.42], [.16, -.4], [.4, -.24], [.33, -.04], [.42, .14], [.2, .2], [0, .56]]; s.moveTo(...P[0]); for (const p of P.slice(1)) s.lineTo(...p); for (const [x, y] of P.slice(1, -1).reverse()) s.lineTo(-x, y); s.closePath(); return new THREE.ShapeGeometry(s); }

export function createWorks(zones, G) {
  const { canvasTex, softTex } = G, S = { lit: 0, t: 0 };
  // ---- the fence -----------------------------------------------------------------------------------------------
  const R = zones.road, f = new THREE.Group(); f.name = 'WORKS_FENCE'; R.group.add(f);
  const X = 9.7, Z0 = 32.4, Z1 = 17.4, H = 2.15, holeZ = 21.6, rnd = seeded(5);
  const rust = new THREE.MeshStandardMaterial({ color: 0x6e6252, roughness: .95, metalness: 0 });
  const wire = (map) => new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: .08, depthWrite: false, roughness: .7, metalness: 0, side: THREE.DoubleSide, color: 0xffffff });
  const tile = wireTexture(canvasTex, 256, 256, 64); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.anisotropy = 4;
  const torn = wireTexture(canvasTex, 1216, 832, 32, [608, 270, 330, 215]); torn.anisotropy = 8;
  const panel = (za, zb, map, tx) => { const L = Math.abs(za - zb), g = new THREE.PlaneGeometry(L, H - .1, 14, 6), p = g.attributes.position, sag = .05 + rnd() * .07;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / L + .5, v = p.getY(i) / H + .5; p.setZ(i, Math.sin(u * Math.PI) * sag * (1 - v * .5) + Math.sin(u * 9 + v * 4) * .015); p.setY(i, p.getY(i) - Math.sin(u * Math.PI) * v * .07); }
    if (tx) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L * 3, uv.getY(i) * H * 3); } g.computeVertexNormals();
    const m = new THREE.Mesh(g, map); m.rotation.y = -Math.PI / 2; m.position.set(X, H / 2, (za + zb) / 2); m.receiveShadow = true; m.userData.noBatch = true; f.add(m); return m; };
  const plain = wire(tile), posts = [Z0, 29.6, 26.6, holeZ + 1.6, holeZ - 1.6, Z1];
  posts.forEach((z, i) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, H + .12, 8), rust); p.position.set(X, H / 2, z); p.rotation.set((rnd() - .5) * .07, 0, (i === 4 ? .1 : (rnd() - .5) * .06)); p.castShadow = true; f.add(p); });
  for (let i = 0; i < posts.length - 1; i++) { const a = posts[i], b = posts[i + 1]; panel(a, b, i === 3 ? wire(torn) : plain, i !== 3); const bar = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, Math.abs(a - b), 6), rust); bar.rotation.x = Math.PI / 2; bar.position.set(X, H - .03, (a + b) / 2); f.add(bar); }
  R.solids.push({ minX: X - .16, maxX: X + .16, minZ: Z1 - .1, maxZ: Z0 + .1 });
  // the ivy: up two posts, along the top, hanging into the tear
  const leaves = [], stem = new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 });
  const vine = (pts, n, r = .2) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); f.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, .011, 5), stem)); for (let i = 0; i < n; i++) { const p = c.getPoint(rnd()); leaves.push([p.x + (rnd() - .5) * .16, p.y + (rnd() - .5) * r * 1.6, p.z + (rnd() - .5) * r * 2.2]); } };
  const a = holeZ + 1.6, b = holeZ - 1.6;
  vine([[X - .03, 0, a + .1], [X - .05, .8, a - .06], [X - .04, 1.6, a + .05], [X - .04, H, a - .3], [X - .05, H + .03, holeZ + .5], [X - .06, H - .12, holeZ - .2]], 190);
  vine([[X - .04, H, holeZ + .9], [X - .08, 1.85, holeZ + .75], [X - .07, 1.62, holeZ + .8]], 34, .1); vine([[X - .04, H, holeZ - .1], [X - .08, 1.9, holeZ - .16], [X - .06, 1.74, holeZ - .1]], 26, .09);
  vine([[X - .03, 0, b - .3], [X - .05, .5, b], [X - .04, 1.3, b - .1], [X - .04, H, b + .2], [X - .05, H, holeZ - .7]], 130); vine([[X, 0, 30.4], [X - .04, .9, 30], [X - .04, H, 29.7], [X - .04, H, 28.6]], 80); vine([[X, 0, 26.3], [X - .04, 1, 26.6], [X - .04, H, 26.2]], 60);
  { const im = new THREE.InstancedMesh(leafShape(), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .7 }), leaves.length), o = new THREE.Object3D(), c = new THREE.Color(); im.userData.noBatch = true; im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true;
    leaves.forEach((p, i) => { o.position.set(...p); o.rotation.set((rnd() - .5) * 1.1, -Math.PI / 2 + (rnd() - .5) * 1.2, Math.PI + (rnd() - .5) * 1.4); o.scale.setScalar(.075 + rnd() * .07); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHex([0x4a5230, 0x3e4a2a, 0x5c562e, 0x34402a, 0x444c2c][Math.floor(rnd() * 5)])); }); f.add(im); }
  // ---- the window: under the roof of the works, on the side he can see. First this one, then the other ----------
  const lit = (z) => { const g = new THREE.Group(); g.position.set(21.74, 3.15, z); g.rotation.y = -Math.PI / 2; R.group.add(g);
    const tex = canvasTex(96, 128, (c, w, h) => { const q = c.createRadialGradient(w * .6, h * .25, 4, w * .5, h * .4, h * .8); q.addColorStop(0, '#ffe0a0'); q.addColorStop(.4, '#e89a44'); q.addColorStop(1, '#6a3410'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(40,18,6,.8)'; c.fillRect(w / 2 - 2, 0, 4, h); c.fillRect(0, h * .45, w, 4); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), new THREE.MeshBasicMaterial({ map: tex, fog: false })); g.add(p);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: 0xff9a40, transparent: true, opacity: .3, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })); h.scale.set(3.4, 3.2, 1); h.position.z = .3; g.add(h); g.traverse(o => { o.userData.noBatch = true; }); return g; };
  const W = S.windows = [lit(22.4), lit(19.2)]; W[1].visible = false;
  // somebody crosses behind the glass, not often
  { const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: canvasTex(96, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(14,7,3,.94)'; c.beginPath(); c.ellipse(48, 44, 13, 17, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(18, h); c.quadraticCurveTo(18, 66, 48, 62); c.quadraticCurveTo(78, 66, 78, h); c.fill(); }) });
    m.map.wrapS = THREE.ClampToEdgeWrapping; for (const g of W) { const o = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), m); o.position.z = .01; o.userData.noBatch = true; g.add(o); } S.man = m; m.map.offset.x = 1.2; S.pass = 0; S.next = 6; }

  // ---- the shirts ----------------------------------------------------------------------------------------------
  { const A = zones.abattoir, g = new THREE.Group(); g.position.set(-7.6, 0, 5.2); A.group.add(g); const r2 = seeded(23), line = new THREE.MeshStandardMaterial({ color: 0x8a7a60, roughness: 1 });
    // one shirt, painted with its folds, on a cloth that has some
    const paint = canvasTex(256, 300, (c, w, h) => { c.clearRect(0, 0, w, h); const body = () => { c.beginPath(); c.moveTo(98, 8); c.quadraticCurveTo(128, 34, 158, 8); c.lineTo(206, 24); c.quadraticCurveTo(226, 40, 232, 90); c.lineTo(240, 262); c.lineTo(212, 266); c.lineTo(200, 100); c.lineTo(204, 288); c.quadraticCurveTo(128, 300, 52, 288); c.lineTo(56, 100); c.lineTo(44, 266); c.lineTo(16, 262); c.lineTo(24, 90); c.quadraticCurveTo(30, 40, 50, 24); c.closePath(); };
      body(); c.fillStyle = '#f2ead8'; c.fill(); c.save(); body(); c.clip(); const r = seeded(31); for (let i = 0; i < 46; i++) { const x = r() * w, y0 = r() * 140, l = 60 + r() * 190, d = (r() - .5) * 26, wd = 3 + r() * 10, q = c.createLinearGradient(x - wd, 0, x + wd, 0), a = .1 + r() * .16; q.addColorStop(0, 'rgba(70,52,34,0)'); q.addColorStop(.5, `rgba(70,52,34,${a})`); q.addColorStop(1, 'rgba(255,250,235,.1)'); c.fillStyle = q; c.save(); c.translate(0, y0); c.transform(1, 0, d / l, 1, 0, 0); c.fillRect(x - wd, 0, wd * 2, l); c.restore(); }
      const g2 = c.createLinearGradient(0, 200, 0, h); g2.addColorStop(0, 'rgba(60,44,28,0)'); g2.addColorStop(1, 'rgba(60,44,28,.35)'); c.fillStyle = g2; c.fillRect(0, 0, w, h); c.restore();
      c.strokeStyle = 'rgba(80,60,40,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(121, 30); c.lineTo(121, 290); c.moveTo(136, 30); c.lineTo(136, 290); c.stroke(); c.fillStyle = '#6a5a44'; for (let y = 52; y < 280; y += 38) { c.beginPath(); c.arc(128.5, y, 2.6, 0, 7); c.fill(); }
      c.fillStyle = '#e6dcc6'; c.strokeStyle = 'rgba(80,60,40,.7)'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(128, 34); c.lineTo(128 + s * 32, 6); c.lineTo(128 + s * 40, 22); c.lineTo(128 + s * 17, 50); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(56, 100); c.lineTo(50, 30); c.moveTo(200, 100); c.lineTo(206, 30); c.stroke(); });
    const cloth = (color, roughness) => new THREE.MeshStandardMaterial({ map: paint, alphaTest: .5, color, roughness, side: THREE.DoubleSide }), wet = cloth(0xb8ab92, .42), dry = cloth(0xfff6e4, .95), tape = new THREE.MeshStandardMaterial({ color: 0xe8e0cc, roughness: 1, side: THREE.DoubleSide }), pud = new THREE.MeshStandardMaterial({ color: 0x120d09, roughness: .06, metalness: .3, transparent: true, opacity: .72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const geos = [0, 1, 2].map(k => { const q = new THREE.PlaneGeometry(.68, .8, 18, 14), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = .5 - p.getY(i) / .8; p.setZ(i, (Math.sin(x * 22 + k * 2 + v * 1.6) * .026 + Math.sin(x * 47 + k) * .009) * (.25 + v) + (x * x - .06) * -.5 * (1 - v * .5)); p.setY(i, p.getY(i) - .4); } q.computeVertexNormals(); return q; });
    S.drops = [];
    for (const [k, z, n] of [[0, -.75, 7], [1, .55, 7]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 4.2, 5), line); w.rotation.z = Math.PI / 2; w.position.set(0, 2.16, z); g.add(w);
      for (let i = 0; i < n; i++) { const his = k === 1 && i === 6, m = new THREE.Mesh(geos[i % 3], his ? dry : wet), x = -1.8 + i * .6; m.position.set(x, 2.14, z); m.rotation.set((r2() - .5) * .06, (r2() - .5) * .5, (r2() - .5) * .05); m.scale.set(his ? 1.04 : .92 + r2() * .16, his ? 1.04 : .9 + r2() * .2, 1); m.castShadow = true; m.receiveShadow = true; g.add(m);
        const t = new THREE.Mesh(new THREE.PlaneGeometry(.05, .014), tape); t.position.set(0, -.05, .06); m.add(t); if (his) continue;
        const q = new THREE.Mesh(new THREE.CircleGeometry(.16 + r2() * .14, 18), pud); q.rotation.x = -Math.PI / 2; q.position.set(x, .014, z); q.scale.y = .7; g.add(q);
        const d = new THREE.Mesh(S.dropGeo || (S.dropGeo = new THREE.SphereGeometry(.008, 6, 5).scale(1, 1.7, 1)), pud); d.userData.noBatch = true; d.position.set(x + (r2() - .5) * .3, 0, z); g.add(d); S.drops.push({ d, y: r2() * 1.4, v: 0, wait: r2() * 3 }); } }
    A.group.updateMatrixWorld(true); }

  // ---- the bed -------------------------------------------------------------------------------------------------
  { const g = new THREE.Group(); g.position.set(4.6, .222, 4.6); g.rotation.y = -.2; zones.ruin.group.add(g);
    const hollow = canvasTex(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); const e = (x, y, rx, ry, a) => { c.save(); c.translate(x, y); c.scale(rx, ry); const q = c.createRadialGradient(0, 0, .2, 0, 0, 1); q.addColorStop(0, `rgba(30,18,10,${a})`); q.addColorStop(.6, `rgba(30,18,10,${a * .7})`); q.addColorStop(1, 'rgba(30,18,10,0)'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); }; e(30, 64, 24, 26, .75); e(88, 64, 54, 42, .7); e(144, 64, 40, 34, .6); e(200, 47, 54, 15, .62); e(200, 82, 54, 15, .62); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.75, .82), new THREE.MeshStandardMaterial({ map: hollow, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; m.position.y = .004; g.add(m);
    const rub = new THREE.MeshStandardMaterial({ color: 0x7c4a38, roughness: .5 }), bottle = new THREE.Group(); bottle.position.set(-.05, .045, .02); bottle.rotation.y = .5; bottle.scale.setScalar(1.35); g.add(bottle);
    const body = new THREE.Mesh(new THREE.SphereGeometry(.12, 18, 12), rub); body.scale.set(1.25, .32, .88); bottle.add(body); const neck = new THREE.Mesh(new THREE.CylinderGeometry(.026, .034, .07, 10), rub); neck.rotation.z = Math.PI / 2; neck.position.x = -.17; bottle.add(neck); const cap = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .022, 10), new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: .6 })); cap.rotation.z = Math.PI / 2; cap.position.x = -.215; bottle.add(cap);
    for (let i = -3; i <= 3; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(.2, .004, .005), rub); q.position.set(0, .037 - Math.abs(i) * .0035, i * .021); bottle.add(q); }
    S.steam = []; for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: 0xe8d4b4, transparent: true, opacity: 0, depthWrite: false })); s.userData.noBatch = true; bottle.add(s); S.steam.push(s); }
    g.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); }

  // ---- the church: mist to the knee, from the altar half-way down the nave ---------------------------------------
  S.mist = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 5), new THREE.MeshBasicMaterial({ map: softTex(), color: 0xc99a60, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set((i % 3 - 1) * 3.6, .14 + (i % 4) * .13, -15 + Math.floor(i / 3) * 3); m.userData.noBatch = true; m.renderOrder = 3; zones.church.group.add(m); S.mist.push(m); }

  return { S, tick(dt, t, zone) {
    S.t += dt;
    if (zone === 'road') { const w = G.flag('visited-home') ? 1 : 0; if (w !== S.lit) { S.lit = w; W.forEach((o, i) => { o.visible = i === w; }); }
      const p = G.pos(); if (!S.seen && !w && p.z < 23.4 && p.z > 18.5 && p.x > -4) { S.seen = true; S.next = Math.min(S.next, .5); G.attend?.(V(21.7, 3.1, 22.4), { dur: 3, strength: .45, tag: 'works' }); }
      S.next -= dt; if (S.next < 0) { S.pass = (S.pass || 0) + dt / 2.6; S.man.map.offset.x = 1.1 - S.pass * 2.2; if (S.pass >= 1) { S.pass = 0; S.next = 14 + Math.random() * 20; } } }
    else if (zone === 'abattoir') for (const D of S.drops) { if (D.wait > 0) { D.wait -= dt; D.d.visible = false; continue; } D.v += 9.8 * dt; D.y += D.v * dt; D.d.visible = true; D.d.position.y = 1.38 - D.y; if (D.y > 1.37) { D.y = 0; D.v = 0; D.wait = .8 + Math.random() * 3.4; if (Math.random() < .35) G.audio()?.mechanicalTone(900 + Math.random() * 700, 420, .05, 'sine', .012, (Math.random() - .5) * .8); } }
    else if (zone === 'church') S.mist.forEach((m, i) => { m.position.x = (i % 3 - 1) * 3.6 + Math.sin(S.t * .07 + i * 1.9) * 1.2; m.material.opacity = .085 + Math.sin(S.t * .13 + i) * .03; });
    else if (zone === 'ruin') S.steam.forEach((s, i) => { const u = (S.t * .16 + i / 5) % 1; s.position.set(Math.sin(i * 2.1 + S.t * .4) * .04, .06 + u * .42, Math.cos(i * 1.7) * .03); s.scale.setScalar(.07 + u * .22); s.material.opacity = Math.sin(u * Math.PI) * .13; });
  } };
}
