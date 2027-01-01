// EPISTASSI — Franco, who cuts. There was an apron here; it never sat right on him and it is gone. What says what he does now is
// on him: the knife in an aluminium scabbard at his hip, on a chain, as they wear it at the slaughterhouse; what came off the knife,
// thrown in lines across the goat on his shirt, one of them as far as his cheek; and his arms, brown to the elbow.
import * as THREE from 'three';

const rng = (s) => () => ((s = (s * 9301 + 49297) % 233280) / 233280);
const INK = [[196, 16, 10], [140, 9, 8], [226, 34, 18], [112, 8, 10]];   // on black cloth it has to be redder than it is to be seen at all
// a line thrown off the end of a blade: drops that start round and close together and end long, thin and far apart, all leaning the way it went
function cast(g, r, x, y, a, len, size, dark = 1) {
  let d = 0, k = 0; while (d < len) {
    const t = d / len, s = size * (1 - t * .62) * (.55 + r() * .8), wob = (r() - .5) * size * 2.2, c = INK[Math.floor(r() * INK.length)], px = x + Math.cos(a) * d - Math.sin(a) * wob, py = y + Math.sin(a) * d + Math.cos(a) * wob;
    g.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(.72 + r() * .28) * dark})`; g.beginPath(); g.ellipse(px, py, s * (1.1 + t * 2.1), s * (.9 - t * .35), a, 0, 7); g.fill();
    if (r() < .35) { g.beginPath(); g.arc(px + Math.cos(a) * s * (3 + r() * 3), py + Math.sin(a) * s * (3 + r() * 3), s * .28, 0, 7); g.fill(); }
    d += s * (2.2 + t * 4) + 2; k++;
  } return k;
}
// what has run down from the thickest of them and dried on the way
function run(g, r, x, y, len, w, up = 1) { const c = INK[1]; g.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},.85)`; g.lineCap = 'round'; for (let i = 0; i < 14; i++) { const t = i / 14; g.lineWidth = w * (1 - t * .6); g.beginPath(); g.moveTo(x, y + up * len * t); x += (r() - .5) * 1.6; g.lineTo(x, y + up * len * (t + 1 / 14)); g.stroke(); } g.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},.95)`; g.beginPath(); g.ellipse(x, y + up * len, w * .75, w * 1.1, 0, 0, 7); g.fill(); }
const over = (map, draw, size) => { const im = map?.image; if (!im) return null; const c = document.createElement('canvas'); c.width = size?.[0] || im.width; c.height = size?.[1] || im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); draw(g, c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = map.colorSpace; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.flipY = map.flipY; t.anisotropy = map.anisotropy || 1; t.repeat.copy(map.repeat); t.offset.copy(map.offset); return t; };

// the cloth runs once round him with the front at the seam, and upside down
export function bloodShirt(map) { return over(map, (g, w, h) => { const r = rng(311), X = (u) => ((u % 1) + 1) % 1 * w;
  // on him, down is up here: y .6 is the goat, .1 the hem
  for (const [u, y, a, l, s] of [[-.12, .18, .95, 330, 12], [.03, .10, 1.95, 300, 10], [.12, .5, -2.5, 260, 9], [-.15, .55, -.35, 250, 8], [.16, .22, 2.3, 300, 11], [-.05, .36, .2, 220, 7], [.3, .4, -.5, 120, 6], [.08, .78, -2.2, 160, 6]]) for (const q of [-w, 0, w]) cast(g, rng(Math.round((u + 2) * 977 + y * 100)), X(u) + q, h * y, a, l, s);
  for (const [u, y, l, k] of [[-.1, .34, 90, 9], [-.083, .3, 60, 6], [.05, .28, 80, 8], [.13, .36, 84, 7], [.145, .33, 50, 5], [-.03, .5, 56, 5], [.018, .44, 70, 6]]) run(g, r, X(u), h * y, l, k, -1);
  // where he wipes them, both sides, low: two hands' worth, many times over
  for (const u of [-.1, .1]) for (const q of [-w, 0, w]) for (let i = 0; i < 90; i++) { const c = INK[i % 4]; g.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${.12 + r() * .26})`; g.lineWidth = 5 + r() * 12; g.lineCap = 'round'; const x = X(u) + q + (r() - .5) * 110, y = h * (.06 + r() * .2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 24, y + 14 + r() * 40); g.stroke(); }
}); }
// below the chest the cloth is cut from a smaller piece, and everything on it comes out three times as wide
function bloodHem(map) { return over(map, (g, w, h) => { g.save(); g.scale(.3, 1); const r = rng(77), W = w / .3; for (let i = 0; i < 9; i++) cast(g, r, r() * W, r() * h, (r() - .5) * 1.2 - 1.57, h * (.2 + r() * .3), h * .012 * (1 + r()), .85); for (let i = 0; i < 7; i++) run(g, r, r() * W, h * (.5 + r() * .5), h * (.15 + r() * .25), h * .012, -1); g.restore(); }, [512, 512]); }
export function bloodFace(mat) { const go = () => { const t = over(mat.map, (g, w, h) => { const k = w / 1024, r = rng(97); for (const [x, y, a, l, s] of [[690, 300, 2.62, 330, 5.2], [650, 560, 3.6, 150, 3.2], [380, 250, -1.2, 90, 2.6]]) cast(g, r, x * k, y * k, a, l * k, s * k, .9); run(g, r, 640 * k, 318 * k, 34 * k, 3.4 * k, -1); }); if (t) { mat.map = t; mat.needsUpdate = true; } };
  const im = mat.map?.image; if (im && (im.complete ?? true) && im.width) go(); else { let n = 0; const wait = setInterval(() => { const i = mat.map?.image; if (i && (i.complete ?? true) && i.width) { clearInterval(wait); go(); } else if (++n > 200) clearInterval(wait); }, 250); } }
// his arms: dried, cracked where the wrist bends, thinner toward the elbow
export function bloodArms(P) {
  if (!P.bareArms) return null; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(53);
  for (let i = 0; i < 900; i++) { const y = Math.pow(r(), .6) * 256, q = INK[1 + i % 3]; g.fillStyle = `rgba(${q[0] * .8 | 0},${q[1]},${q[2]},${.05 + .2 * y / 256})`; g.beginPath(); g.ellipse(r() * 256, y, 4 + r() * 16, 3 + r() * 9, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 12; i++) cast(g, r, r() * 256, 40 + r() * 120, -1.57 + (r() - .5) * .6, 50 + r() * 60, 2.4 + r() * 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = new THREE.SkinnedMesh(P.bareArms.geometry, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.bind(P.skeleton, new THREE.Matrix4()); m.boundingSphere = P.bareArms.boundingSphere; m.renderOrder = 1; P.root.add(m); P.garment?.push(m); return m;
}
// the scabbard: two plates of aluminium riveted with a gap, on a chain, and the knife in it up to the handle
export function scabbard(P) {
  const k = P.k || 1, W = P.spec?.w || 1, g = new THREE.Group(), alu = new THREE.MeshStandardMaterial({ color: 0xa9aca8, metalness: .8, roughness: .42 }), dark = new THREE.MeshStandardMaterial({ color: 0x5a3820, roughness: .6 }), brass = new THREE.MeshStandardMaterial({ color: 0xa88a4c, metalness: .8, roughness: .4 }), red = new THREE.MeshStandardMaterial({ color: 0x4a0a08, roughness: .35 });
  const put = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; g.add(o); return o; };
  const sh = new THREE.Shape(); sh.moveTo(-.034, 0); sh.lineTo(.034, 0); sh.lineTo(.029, -.2); sh.quadraticCurveTo(.02, -.225, 0, -.226); sh.quadraticCurveTo(-.022, -.225, -.029, -.2); sh.closePath();
  for (const x of [-.008, .006]) put(new THREE.ExtrudeGeometry(sh, { depth: .0018, bevelEnabled: false }), alu, x, 0, 0, 0, Math.PI / 2, 0);
  for (const [y, z] of [[-.02, .026], [-.02, -.026], [-.11, .026], [-.11, -.026], [-.2, .02], [-.2, -.02]]) put(new THREE.CylinderGeometry(.0042, .0042, .02, 8), brass, 0, y, z, 0, 0, Math.PI / 2);
  const knife = new THREE.Group(); g.add(knife); const h = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; knife.add(o); return o; };
  h(new THREE.CapsuleGeometry(.0125, .095, 4, 10), dark, 0, .075, -.004).scale.set(.8, 1, 1.25); h(new THREE.BoxGeometry(.003, .03, .046), alu, 0, .008, 0); for (const y of [.05, .095]) h(new THREE.CylinderGeometry(.004, .004, .024, 8), brass, 0, y, -.004).rotation.z = Math.PI / 2;
  put(new THREE.BoxGeometry(.0035, .05, .03), red, .0095, -.03, .008);
  // the chain round him, link by link, under the shirt's hem
  const ring = new THREE.Group(), n = 66, link = new THREE.TorusGeometry(.0075, .0016, 5, 10), im = new THREE.InstancedMesh(link, alu, n), d = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rx = .176 * W, rz = .146 * W; d.position.set(Math.sin(a) * rx, .012 * k - .022 * Math.max(0, Math.sin(a * (1)) * .9), Math.cos(a) * rz + .008 * W); d.rotation.set(i % 2 ? Math.PI / 2 : 0, a, 0); d.scale.set(1.35, 1, 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } ring.add(im); P.hips.add(ring);
  g.position.set(.142 * W, -.03 * k, .128 * W); g.rotation.set(.1, .95, .12); P.hips.add(g); P.scabbard = { g, knife, ring };
  // it hangs: it goes with the thigh beside it, late, and never into it
  let s = 0, v = 0; const leg = P.legs[P.legs[0].sd > 0 ? 0 : 1]; P.hang = (dt) => { const th = -(leg?.th.rotation.x || 0), want = Math.min(.95, Math.max(-.25, th * .62)); v += ((want - s) * 60 - v * 9) * Math.min(dt, .05); s += v * Math.min(dt, .05); g.rotation.z = .12 + s * .9; g.position.z = .128 * W + Math.max(0, s) * .03; };
  return P.scabbard;
}
export function dressButcher(P) {
  const m = P.chestMesh?.material; if (m?.map) { const t = bloodShirt(m.map); if (t) { m.map = t; m.needsUpdate = true; } }
  const b = P.belly?.material; if (b && b !== m && b.map) { const t = bloodHem(b.map); if (t) { P.belly.material = b.clone(); P.belly.material.map = t; } }
  if (P.headMat?.map) bloodFace(P.headMat); bloodArms(P); scabbard(P);
}
