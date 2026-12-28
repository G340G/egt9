// EPISTASSI — still lifes, and a crack in a wall (egt9).
// The worst of it is quiet. A red thread turning in a bowl of milk that nobody has touched; among the sides of beef,
// one that somebody has dressed in an ironed shirt; and the room behind the plaster, of which a finger's width shows.
export function createStill(G) {
  const { THREE } = G, V = (x, y, z) => new THREE.Vector3(x, y, z), S = { on: false, t: 0 };
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const rng = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ---- the bowl: white, full of milk, and one thread of red in it that goes on turning -------------------
  function bowl(group, x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.name = 'milk-thread'; g.userData.noBatch = true; g.visible = false; group.add(g);
    const pr = [[.03, 0], [.045, .004], [.07, .024], [.092, .055], [.1, .078], [.096, .078], [.088, .056], [.066, .028], [0, .016]].map(p => new THREE.Vector2(...p));
    const pot = new THREE.Mesh(new THREE.LatheGeometry(pr, 40), new THREE.MeshStandardMaterial({ color: 0xd9d4c8, roughness: .34 })); pot.castShadow = pot.receiveShadow = true; g.add(pot);
    const map = canvas(512, 512, (c) => {
      const q = c.createRadialGradient(256, 256, 60, 256, 256, 256); q.addColorStop(0, '#efeadd'); q.addColorStop(.86, '#e6dfcf'); q.addColorStop(1, '#c9c0ae'); c.fillStyle = q; c.fillRect(0, 0, 512, 512); c.lineCap = 'round';
      // it goes in thin, is wound by whatever stirred it, and opens at the end like smoke
      for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 900; i++) { const u = i / 900, a = u * 11.5 + .5, r = 18 + 176 * Math.pow(u, .8) + Math.sin(a * 2.3) * 9 * u, X = 256 + Math.cos(a) * r, Y = 256 + Math.sin(a) * r * .97, w = [14, 6, 2.2][pass] * (.35 + 1.1 * u * (1 - u) * 2 + (pass ? 0 : u * 1.4)); c.fillStyle = [`rgba(190,70,58,${.018 + .012 * u})`, 'rgba(150,18,14,.1)', `rgba(112,4,6,${.75 * (1 - u * .8)})`][pass]; c.beginPath(); c.arc(X, Y, w, 0, 7); c.fill(); } });
    const milk = new THREE.Mesh(new THREE.CircleGeometry(.0935, 48), new THREE.MeshStandardMaterial({ map, roughness: .22 })); milk.rotation.x = -Math.PI / 2; milk.position.y = .066; milk.receiveShadow = true; g.add(milk);
    const look = G.look(group, x, y + .08, z, 'A bowl of milk', 'It is full to the line. There is one red thread in it, and it is turning. You hold the table still with both hands. It goes on turning.', 1.7); look.off = () => !g.visible;
    S.bowl = { g, milk, look };
  }

  // ---- the one that is dressed: a man's shirt, washed, starched, and buttoned over a side of beef ----------
  function shirt(rig, side) {
    side.updateWorldMatrix(true, true); const R = rng(31), g = new THREE.Group(); g.name = 'beef-shirt'; rig.add(g);
    const map = canvas(1024, 1024, (c) => {
      c.fillStyle = '#e4e0d4'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 1024; i += 3) { c.fillStyle = `rgba(90,86,76,${.03 + R() * .035})`; c.fillRect(i, 0, 1, 1024); c.fillRect(0, i, 1024, 1); }
      for (const x of [300, 724, 512]) { const q = c.createLinearGradient(x - 9, 0, x + 9, 0); q.addColorStop(0, 'rgba(70,66,58,0)'); q.addColorStop(.45, 'rgba(70,66,58,.2)'); q.addColorStop(.55, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x - 9, 0, 18, 1024); }   // the iron has been over it, folded in four
      for (const y of [340, 680]) { c.fillStyle = 'rgba(70,66,58,.13)'; c.fillRect(0, y, 1024, 3); }
      c.strokeStyle = 'rgba(80,74,64,.4)'; c.lineWidth = 2; c.strokeRect(486, -4, 52, 1040);                              // the band the buttons are on
      const q = c.createRadialGradient(618, 372, 3, 618, 372, 26); q.addColorStop(0, 'rgba(84,4,6,.98)'); q.addColorStop(.72, 'rgba(110,10,10,.95)'); q.addColorStop(.86, 'rgba(140,40,30,.5)'); q.addColorStop(1, 'rgba(150,70,50,0)'); c.translate(618, 0); c.scale(.46, 1); c.translate(-618, 0); c.fillStyle = q; c.beginPath(); c.arc(618, 372, 26, 0, 7); c.fill(); });   // the size of a coin, over the heart
    const cloth = new THREE.MeshStandardMaterial({ map, color: 0xa8a294, roughness: .92, side: THREE.DoubleSide }), plain = new THREE.MeshStandardMaterial({ color: 0x827d70, roughness: .92, side: THREE.DoubleSide });
    // how thick it is at every height is read off the meat itself, so that nothing comes through
    const inv = rig.matrixWorld.clone().invert(), N = 26, top = 2.02, bot = .82, hw = new Float32Array(N + 1), hf = new Float32Array(N + 1), hb = new Float32Array(N + 1), v = V(0, 0, 0); rig.updateWorldMatrix(true, false); inv.copy(rig.matrixWorld).invert();
    side.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); const j = Math.round((v.y - bot) / (top - bot) * N); if (j < -1 || j > N + 1) continue; for (let k = Math.max(0, j - 1); k <= Math.min(N, j + 1); k++) { hw[k] = Math.max(hw[k], Math.abs(v.x)); hf[k] = Math.max(hf[k], v.z); hb[k] = Math.max(hb[k], -v.z); } } });
    const W = Math.min(.62, Math.max(...hw.slice(0, Math.floor(N * .74)))), F = Math.max(...hf, .12), B = Math.max(...hb, .12);
    const geo = new THREE.CylinderGeometry(1, 1, 1, 72, N, true); { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const h = p.getY(i) + .5, a = Math.atan2(p.getX(i), p.getZ(i)), sh = Math.pow(THREE.MathUtils.smoothstep(h, .74, 1), 1.6), sx = Math.sin(a), cz = Math.cos(a), e = 2.4, k = 1 / Math.pow(Math.abs(sx) ** e + Math.abs(cz) ** e, 1 / e), fold = Math.sin(a * 9 + h * 2) * .016 * (1 - h) + Math.sin(a * 5 - h * 6) * .011;
      const w = (W + .045) * (1 - .62 * sh) + fold, d = (cz > 0 ? F : B) + .04 + fold; p.setXYZ(i, sx * k * w, bot + (top - bot) * h - sh * Math.abs(sx) * .05, cz * k * d * (1 - .45 * sh)); let u = .5 + a / Math.PI * .5; uv.setXY(i, u, h); } geo.computeVertexNormals(); }
    const body = new THREE.Mesh(geo, cloth); body.castShadow = body.receiveShadow = true; g.add(body);
    for (const sd of [-1, 1]) {   // the sleeves are empty, and have been ironed flat
      const s = new THREE.CylinderGeometry(.1, .07, .62, 18, 10, true), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const h = .5 - p.getY(i) / .62; p.setXYZ(i, p.getX(i) + sd * (.04 * h), p.getY(i) + Math.sin(h * 9) * .004, p.getZ(i) * (.55 - .2 * h) + Math.sin(h * 7 + sd) * .012); } s.computeVertexNormals(); const m = new THREE.Mesh(s, plain); m.position.set(sd * (W + .02), top - .4, .02); m.rotation.z = sd * .1; m.castShadow = true; g.add(m);
      const cu = new THREE.Mesh(new THREE.CylinderGeometry(.076, .076, .06, 18, 1, true), plain); cu.scale.z = .42; cu.position.set(sd * (W + .09), top - .73, .02); cu.rotation.z = sd * .1; g.add(cu);
      const c = new THREE.Mesh(new THREE.BoxGeometry(.13, .055, .006), plain); c.position.set(sd * .066, top + .0, F * .55 + .045); c.rotation.set(-.35, sd * -.25, sd * -.5); c.castShadow = true; g.add(c); }
    const bt = new THREE.MeshStandardMaterial({ color: 0xa8a498, roughness: .3 }), bg = new THREE.CylinderGeometry(.0075, .0075, .004, 12); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(bg, bt); b.rotation.x = Math.PI / 2; b.position.set(0, top - .2 - i * .15, F + .047); g.add(b); }
    return g;
  }

  // ---- the crack ----------------------------------------------------------------------------------------
  // It is built far under the house and only looked at. What shows: a lamp, wallpaper, a chair under a beam, and
  // the shadows of whoever is talking. They are never seen; when he asks where to stand, one shadow is shown the chair.
  const AT = V(-60, -40, 0);
  function man(kind) {
    return canvas(256, 768, (c) => { c.fillStyle = '#000'; c.filter = 'blur(5px)'; const head = kind === 1 ? 36 : 33, hx = 128 + (kind === 3 ? 6 : 0); c.beginPath(); c.ellipse(hx, 78, head, 46, 0, 0, 7); c.fill();
      if (kind === 2) { c.beginPath(); c.moveTo(hx - 38, 66); c.quadraticCurveTo(hx - 54, 130, hx - 44, 186); c.lineTo(hx + 44, 186); c.quadraticCurveTo(hx + 54, 130, hx + 38, 66); c.fill(); } if (kind === 3) for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(hx - 34 + i * 8.5, 42 + Math.abs(i - 4) * 5, 12, 0, 7); c.fill(); }
      c.fillRect(hx - 13, 108, 26, 50); const w = kind === 1 ? 74 : kind === 2 ? 66 : 58; c.beginPath(); c.moveTo(hx - 14, 136); c.quadraticCurveTo(hx - w, 146, hx - w, 200); c.lineTo(hx - w + 4, 440); if (kind === 1) { c.lineTo(hx - w - 14, 768); c.lineTo(hx + w + 14, 768); } else { c.lineTo(hx - 46, 470); c.lineTo(hx - 42, 768); c.lineTo(hx - 6, 768); c.lineTo(hx, 500); c.lineTo(hx + 8, 768); c.lineTo(hx + 44, 768); c.lineTo(hx + 46, 470); } c.lineTo(hx + w - 4, 440); c.lineTo(hx + w, 200); c.quadraticCurveTo(hx + w, 146, hx + 14, 136); c.fill(); });
  }
  function room() {
    if (S.room) return S.room; const g = new THREE.Group(); g.position.copy(AT); G.zones.home.group.add(g); g.userData.noBatch = true; g.name = 'crack';
    const paper = canvas(512, 512, (c) => { c.fillStyle = '#7a5b3c'; c.fillRect(0, 0, 512, 512); const R = rng(8); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.strokeStyle = 'rgba(58,30,18,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x * 64 + (y % 2) * 32, y * 64 + 32, 11, 21, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(x * 64 + (y % 2) * 32, y * 64 + 32, 4, 0, 7); c.stroke(); } for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(30,16,8,${R() * .12})`; c.fillRect(R() * 512, R() * 512, 4 + R() * 60, 40 + R() * 200); } });
    paper.wrapS = paper.wrapT = THREE.RepeatWrapping; paper.repeat.set(3.4, 2.2);
    const lit = canvas(256, 256, (c) => { const q = c.createRadialGradient(128, 104, 8, 128, 104, 140); q.addColorStop(0, '#fff'); q.addColorStop(.5, '#9a9a9a'); q.addColorStop(1, '#161616'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); });
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; }, basic = (o) => new THREE.MeshBasicMaterial({ fog: false, ...o });
    const wall = add(new THREE.PlaneGeometry(5.6, 3.4), basic({ map: paper, color: 0xe0a468 }), 0, 1.7, -3.4), shade = add(new THREE.PlaneGeometry(5.6, 3.4), basic({ map: lit, transparent: true, blending: THREE.MultiplyBlending, premultipliedAlpha: true, depthWrite: false }), 0, 1.7, -3.396); shade.renderOrder = 1;
    wall.material.color.setRGB(3.4, 2.1, 1.05); shade.material.opacity = .8;
    const dark = basic({ color: 0x140b06 }), wood = basic({ color: 0x2a170c }); wood.color.setRGB(.16, .08, .035); add(new THREE.PlaneGeometry(5.6, 3), wood, 0, 0, -2).rotation.x = -Math.PI / 2; add(new THREE.BoxGeometry(5.6, .26, .3), dark, 0, 2.62, -2.7);
    const ch = new THREE.Group(); ch.position.set(.1, 0, -2.7); ch.rotation.y = .5; g.add(ch); for (const [w, h, d, x, y, z] of [[.42, .04, .42, 0, .45, 0], [.04, .45, .04, -.18, .225, .18], [.04, .45, .04, .18, .225, .18], [.04, .98, .04, -.18, .49, -.18], [.04, .98, .04, .18, .49, -.18], [.36, .07, .03, 0, .92, -.18], [.36, .05, .03, 0, .72, -.18]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), dark); o.position.set(x, y, z); ch.add(o); }
    const men = [1, 2, 3].map((k) => { const m = add(new THREE.PlaneGeometry(.82, 2.3), basic({ map: man(k), transparent: true, opacity: .8, depthWrite: false }), 0, 1.15, -3.38 + k * .002); m.renderOrder = 2; m.visible = false; return m; });
    // his side of it: black, and a gap no wider than a finger, that the lath crosses twice
    const s = new THREE.Shape(); s.moveTo(-1.4, -1.2); s.lineTo(1.4, -1.2); s.lineTo(1.4, 1.2); s.lineTo(-1.4, 1.2); s.closePath(); const h = new THREE.Path(), R = rng(12), L = [], Q = []; for (let i = 0; i <= 30; i++) { const y = -.2 + i / 30 * .4, w = .04 * Math.sin(Math.PI * i / 30) ** .55, x = Math.sin(i * .5) * .008 + (R() - .5) * .006; L.push([x - w - R() * .006, y]); Q.push([x + w + R() * .006, y]); } h.moveTo(...L[0]); for (const p of L.slice(1)) h.lineTo(...p); for (const p of Q.reverse()) h.lineTo(...p); h.closePath(); s.holes.push(h);
    const f = add(new THREE.ShapeGeometry(s), basic({ color: 0x020101 }), 0, 1.35, -.2); add(new THREE.BoxGeometry(.2, .012, .01), basic({ color: 0x050302 }), 0, 1.41, -.205).rotation.z = .07; add(new THREE.BoxGeometry(.2, .009, .01), basic({ color: 0x050302 }), 0, 1.262, -.205).rotation.z = -.05;
    g.visible = false; return (S.room = { g, men, ch, f, wall });
  }
  function open(who) { const r = room(); r.g.visible = true; r.men.forEach((m, i) => { m.visible = who.includes(i + 1); m.position.x = [-.52, .6, 1.3][i]; }); if (!who.includes(2)) r.men[2].position.x = .6; S.on = true; S.t = 0; S.look = { pos: AT.clone().add(V(0, 1.35, .02)), look: AT.clone().add(V(0, 1.34, -3)), fov: 50, hide: true }; return S.look; }
  // t: seconds since the crack; step: 0 to 1, he goes to the chair and stands behind it
  function tick(t, step) { const r = S.room; if (!S.on) return; const breath = Math.sin(t * 1.5) * .0035; S.look.pos.set(AT.x + Math.sin(t * .37) * .03 + breath, AT.y + 1.35 + breath, .02); S.look.look.set(AT.x - Math.sin(t * .37) * .2, AT.y + 1.34, -3); r.men[0].position.x = -.52 + Math.sin(t * .31) * .05; if (r.men[1].visible) r.men[1].position.x = .6 + Math.sin(t * .23 + 1) * .06; const x0 = r.men[1].visible ? 1.3 : .6; r.men[2].position.x = x0 + (.16 - x0) * step; r.men[2].position.y = 1.15 + .42 * THREE.MathUtils.smoothstep(step, .7, 1); }
  function close() { S.on = false; if (S.room) S.room.g.visible = false; S.look = null; }

  function update(dt) { const b = S.bowl; if (!b) return; b.g.visible = !!G.bloodInMilk(); if (b.g.visible) b.milk.rotation.z += dt * .21; }
  return { S, bowl, shirt, open, tick, close, update };
}
