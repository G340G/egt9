// =============================================================================
// EPISTASSI — A WINDOW WITH A LIGHT BEHIND IT
// An iron window in the wall of the works: two panes by three, one of them cardboard. What is behind the glass is the
// room itself, drawn from the window and seen at its own depth, so it slides as he moves his head. Then everything that
// is in the way of it: a net curtain pulled half across, the wet on the inside, four winters of dust on the outside, a
// place where somebody has wiped it with a hand. And on top, as on any window at night, the yard, and him.
//   pane.look(room, eye, dt)   while he is up at it: `room(camera, target)` draws the room, `yard(camera, target)` the outside
// =============================================================================
export const PANE_W = 1.0, PANE_H = 1.25;
const VERT = /* glsl */`
varying vec2 vUv; varying vec3 vP; varying vec3 vE; varying vec4 vM; uniform mat4 mirror;
void main() { vUv = uv; vec4 w = modelMatrix * vec4( position, 1.0 ); vP = position; vE = transpose( mat3( modelMatrix ) ) * ( cameraPosition - modelMatrix[ 3 ].xyz ); vM = mirror * w; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = /* glsl */`
varying vec2 vUv; varying vec3 vP; varying vec3 vE; varying vec4 vM;
uniform sampler2D room, yard, dirt, net, man; uniform float has, near, t, manX, torch; uniform vec2 span;
float h2( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
void main() {
  vec4 d = texture2D( dirt, vUv ); vec2 cell = floor( vUv * vec2( 2.0, 3.0 ) );
  // drawn glass: every pane leans its own way, and none of them is flat
  vec2 wave = vec2( n2( vP.xy * vec2( 9.0, 5.0 ) + cell * 7.0 ), n2( vP.xy * vec2( 6.0, 10.0 ) + cell * 3.0 + 40.0 ) ) - 0.5; wave += ( vec2( h2( cell ), h2( cell + 3.0 ) ) - 0.5 ) * 0.5;
  vec3 v = normalize( vP - vE ); v.xy += wave * 0.055; float deep = max( 0.12, - v.z ); vec2 slope = v.xy / deep;
  // the room, at the depth of its far wall. What is wet or dusty on the way spreads it
  vec2 q = 0.5 + 0.5 * ( vP.xy / 3.6 + slope ) / span; float blur = 0.9 + d.g * 4.6 + d.r * 2.2; vec3 inside = vec3( 0.0 );
  for ( float i = 0.0; i < 6.0; i ++ ) { float a = i * 2.4 + h2( gl_FragCoord.xy ) * 6.28; inside += texture2D( room, clamp( q + vec2( cos( a ), sin( a ) ) * sqrt( ( i + 0.5 ) / 6.0 ) * blur * 0.0045, 0.004, 0.996 ), blur * 0.55 ).rgb; }
  inside /= 6.0; vec3 glow = mix( vec3( 1.0, 0.55, 0.2 ), vec3( 0.42, 0.15, 0.035 ), smoothstep( 0.05, 0.85, distance( vUv, vec2( 0.62, 0.72 ) ) ) ) * 0.85; inside = mix( glow, inside, has );
  // somebody crossing, a step behind the curtain
  vec2 b = vUv + slope * 0.5 / vec2( 1.0, 1.25 ); inside *= 1.0 - texture2D( man, vec2( ( b.x - 0.5 ) * 1.0 + 0.5 + manX, b.y ), 2.5 ).a * 0.93 * step( 0.0, b.y ) * step( b.y, 1.0 );
  vec2 c = vUv + slope * 0.11 / vec2( 1.0, 1.25 ); vec4 lace = texture2D( net, c ); float hang = lace.a * step( 0.0, c.y ); vec3 lit = mix( glow, vec3( 0.9, 0.52, 0.22 ), 0.4 ) * lace.r;
  inside = mix( inside, inside * 0.34 + lit * 0.34, hang );
  // light caught in what is on the glass
  float dust = clamp( d.r, 0.0, 1.0 ), wet = clamp( d.g, 0.0, 1.0 ); vec3 around = mix( glow, texture2D( room, clamp( q, 0.05, 0.95 ), 6.5 ).rgb * 1.15, has );
  vec3 col = inside * ( 1.0 - dust * 0.86 ) * ( 1.0 - wet * 0.42 ) + around * ( wet * 0.36 + dust * 0.10 ); col *= vec3( 0.86, 0.95, 0.84 );
  // and the outside, on top of all of it. Glass gives back more the more you look along it
  float f = 0.075 + 0.925 * pow( 1.0 - clamp( - normalize( vP - vE ).z, 0.0, 1.0 ), 4.2 ); vec2 m = vM.xy / vM.w + wave * vec2( 0.05, 0.035 ); vec3 back = vec3( 0.0 );
  for ( float i = 0.0; i < 4.0; i ++ ) { float a = i * 1.571 + 0.6; back += texture2D( yard, clamp( m + vec2( cos( a ), sin( a ) ) * ( 0.0016 + dust * 0.006 ), 0.0, 1.0 ) ).rgb; } back *= 0.25;
  vec3 sky = vec3( 0.040, 0.043, 0.034 ) * ( 0.5 + vUv.y ); back = mix( sky, back, near ); col = col * ( 1.0 - f ) + back * ( f * 3.7 + 0.13 ) * ( 1.0 - dust * 0.55 );
  float spot = smoothstep( 0.42, 0.0, distance( vP.xy, vE.xy + vec2( 0.12, -0.16 ) ) ) * torch * near; col += vec3( 0.30, 0.27, 0.21 ) * ( dust * 0.75 + wet * 0.12 + 0.035 ) * ( spot * 1.5 + 0.075 );
  col += vec3( 0.9, 0.62, 0.34 ) * d.b * ( 0.10 + spot * 0.7 );
  gl_FragColor = vec4( max( col, 0.0 ), 1.0 );
}`;

export function createGlass(THREE, { canvasTex, seeded, wood, rust }) {
  const linear = (t) => { t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; };
  const dirt = (seed) => linear(canvasTex(512, 640, (c, w, h) => { const r = seeded(seed); c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'lighter'; const cw = w / 2, ch = h / 3;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const x = i * cw, y = j * ch; c.save(); c.beginPath(); c.rect(x, y, cw, ch); c.clip();
      // dust lies in the corners and along the putty; the wet climbs from the bottom
      for (const [x0, y0, x1, y1, a] of [[x, 0, x + 52, 0, .62], [x + cw, 0, x + cw - 44, 0, .55], [0, y + ch, 0, y + ch - 78, .85], [0, y, 0, y + 34, .5]]) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(255,0,0,${a})`); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; c.fillRect(x, y, cw, ch); }
      const g = c.createLinearGradient(0, y + ch, 0, y + ch * (.1 + r() * .3)); g.addColorStop(0, 'rgba(0,255,0,.95)'); g.addColorStop(.55, 'rgba(0,255,0,.5)'); g.addColorStop(1, 'rgba(0,255,0,.1)'); c.fillStyle = g; c.fillRect(x, y, cw, ch);
      for (let k = 0; k < 60; k++) { const q = 5 + r() * 34, X = x + r() * cw, Y = y + r() * ch, b = c.createRadialGradient(X, Y, 0, X, Y, q); b.addColorStop(0, `rgba(${r() < .7 ? 255 : 0},${r() < .4 ? 150 : 0},0,${.05 + r() * .13})`); b.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = b; c.fillRect(X - q, Y - q, q * 2, q * 2); }
      for (let k = 0; k < 13; k++) { let X = x + r() * cw, Y = y + r() * ch * .5; c.strokeStyle = `rgba(255,0,0,${.08 + r() * .22})`; c.lineWidth = .8 + r() * 2.4; c.beginPath(); c.moveTo(X, Y); while (Y < y + ch) { Y += 9 + r() * 14; X += (r() - .5) * 2.6; c.lineTo(X, Y); if (r() < .07) break; } c.stroke(); } c.restore(); }
    // somebody's hand, from the inside, at the height of a face: it left the wet in ridges
    c.globalCompositeOperation = 'source-over'; c.lineCap = 'round'; for (let k = 0; k < 15; k++) { const q = k / 14; c.strokeStyle = k % 4 === 3 ? 'rgba(60,96,0,.8)' : `rgba(${14 + r() * 14 | 0},${10 + r() * 26 | 0},0,.86)`; c.lineWidth = 9; c.beginPath(); c.arc(306, 470, 96 + q * 112, -2.36, -1.02 + r() * .1); c.stroke(); }
    c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 9; k++) { let X = 210 + r() * 190, Y = 350 + r() * 34; c.strokeStyle = 'rgba(0,40,70,.9)'; c.lineWidth = 1 + r() * 1.6; c.beginPath(); c.moveTo(X, Y); for (let m = 0; m < 5 + r() * 9; m++) { Y += 10; X += (r() - .5) * 3; c.lineTo(X, Y); } c.stroke(); }
    for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(${r() < .5 ? 190 : 60},0,${r() < .12 ? 220 : 0},${.12 + r() * .4})`; c.fillRect(r() * w, r() * h, .8 + r() * 1.8, .8 + r() * 1.8); }
    // a crack that has been there as long as anybody
    c.strokeStyle = 'rgba(40,0,255,.95)'; for (const P of [[[508, 214], [462, 262], [430, 276], [398, 330], [352, 352]], [[430, 276], [402, 252], [374, 250]], [[462, 262], [470, 318], [452, 372], [458, 424]]]) { c.lineWidth = 1.3; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); }
    // and a spider's, in the top corner, with nobody in it
    c.strokeStyle = 'rgba(90,0,110,.42)'; c.lineWidth = .9; for (let a = 0; a < 6; a++) { c.beginPath(); c.moveTo(262, 4); c.lineTo(262 + Math.cos(a * .3 + .04) * 120, 4 + Math.sin(a * .3 + .04) * 96); c.stroke(); } for (let q = 16; q < 110; q += 13) { c.beginPath(); for (let a = 0; a < 6; a++) { const s = q * (.94 + (a % 2) * .07); c.lineTo(262 + Math.cos(a * .3 + .04) * s, 4 + Math.sin(a * .3 + .04) * s * .8); } c.stroke(); } }));
  const net = linear(canvasTex(512, 640, (c, w, h) => { const r = seeded(77); c.clearRect(0, 0, w, h); const edge = (y) => 214 + Math.sin(y * .011) * 22 + Math.sin(y * .05) * 5 + y * .05; const im = c.getImageData(0, 0, w, h), D = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = edge(y), rag = x > 452 - y * .03, on = x < e || rag; if (!on) continue; const fold = .5 + .5 * Math.sin(x * .16 + Math.sin(y * .012) * 1.6 + Math.sin(x * .043) * 2), holes = ((x + (y >> 2) % 2) % 4 < 1.4 || y % 4 < 1.2) ? 1 : .62, X = (x % 46) - 23, Y = (y % 58) - 29, flower = Math.abs(Math.hypot(X, Y) - 11 - 3 * Math.cos(5 * Math.atan2(Y, X))) < 2.4 ? 1 : 0, i = (y * w + x) * 4, hem = Math.abs(x - e) < 5 ? 1 : 0;
      D[i] = 70 + fold * 185; D[i + 1] = D[i + 2] = D[i]; D[i + 3] = 255 * Math.min(1, (.42 + (1 - fold) * .4) * holes + flower * .24 + hem * .3) * (r() < .003 ? .3 : 1); }
    c.putImageData(im, 0, 0); }));
  const iron = new THREE.MeshStandardMaterial({ color: 0x4c5348, roughness: .88, metalness: .2, map: rust }), sillM = new THREE.MeshStandardMaterial({ color: 0x6b675d, roughness: 1 }), card = new THREE.MeshStandardMaterial({ roughness: 1, map: canvasTex(256, 256, (c, w, h) => { const r = seeded(5); c.fillStyle = '#6a5238'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 5) { c.fillStyle = `rgba(${r() < .5 ? '40,26,14' : '140,112,80'},.13)`; c.fillRect(x, 0, 2, h); } c.fillStyle = 'rgba(30,16,8,.5)'; c.font = 'bold 34px sans-serif'; c.save(); c.translate(30, 196); c.rotate(-.06); c.fillText('LATTE', 0, 0); c.fillText('FRAGILE', 0, 34); c.restore(); const g = c.createRadialGradient(200, 40, 6, 200, 40, 130); g.addColorStop(0, 'rgba(20,10,4,.75)'); g.addColorStop(1, 'rgba(20,10,4,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(196,184,150,.75)'; c.fillRect(0, 6, w, 20); c.fillRect(6, 0, 18, h); }) });
  return function pane(group, man, seed = 3) {
    const flat = new THREE.DataTexture(new Uint8Array([90, 44, 14, 255]), 1, 1); flat.needsUpdate = true;
    const U = { room: { value: flat }, yard: { value: flat }, dirt: { value: dirt(seed) }, net: { value: net }, man: { value: man }, manX: { value: 1.2 }, has: { value: 0 }, near: { value: 0 }, torch: { value: 0 }, t: { value: 0 }, span: { value: new THREE.Vector2(1, 1) }, mirror: { value: new THREE.Matrix4() } };
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(PANE_W, PANE_H), new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG })); glass.position.z = -.055; group.add(glass);
    const box = (x, y, z, w, h, d, m = iron) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; group.add(o); return o; };
    for (const s of [-1, 1]) { box(s * (PANE_W / 2 + .02), 0, -.01, .055, PANE_H + .1, .13); box(0, s * (PANE_H / 2 + .02), -.01, PANE_W + .1, .055, .13); }
    box(0, 0, -.035, .032, PANE_H, .05); for (const s of [-1, 1]) box(0, s * PANE_H / 6, -.035, PANE_W, .03, .05); box(.03, -PANE_H / 6 + .06, .0, .016, .1, .03); box(.075, -PANE_H / 6 + .1, .015, .1, .018, .018);
    box(0, -PANE_H / 2 - .075, .05, PANE_W + .3, .06, .22, sillM); box(0, PANE_H / 2 + .1, .01, PANE_W + .3, .11, .1, sillM);
    const cb = new THREE.Mesh(new THREE.PlaneGeometry(PANE_W / 2 - .02, PANE_H / 3 - .02), card); cb.position.set(-PANE_W / 4, PANE_H / 3, -.05); cb.rotation.z = .012; group.add(cb);
    const rtR = new THREE.WebGLRenderTarget(640, 640, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), rtY = new THREE.WebGLRenderTarget(384, 480, { type: THREE.HalfFloatType });
    const inCam = new THREE.PerspectiveCamera(104, 1.15, .05, 30), out = new THREE.PerspectiveCamera(60, PANE_W / PANE_H, .1, 18), n = new THREE.Vector3(), o = new THREE.Vector3(), e = new THREE.Vector3(), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), was = new THREE.Vector3(1e6, 0, 0); U.span.value.set(Math.tan(52 * Math.PI / 180) * 1.15, Math.tan(52 * Math.PI / 180));
    const P = { U, glass, roomAt: 9, yardAt: 9,
      look({ room, yard }, world, dt) {
        P.used = 2; glass.updateWorldMatrix(true, false); P.roomAt += dt; P.yardAt += dt; let drawn = false; if (P.roomAt > .2) { P.roomAt = 0; drawn = true; room(inCam, rtR); U.room.value = rtR.texture; } U.has.value = Math.min(1, U.has.value + dt * 1.6); U.near.value = Math.min(1, U.near.value + dt * 1.6);
        // the yard is drawn again when he has moved, or when half a second has gone by, and never in the same frame as the room
        if (drawn || P.yardAt < .5 && (P.yardAt < .05 || was.distanceToSquared(world) < .0009)) return; P.yardAt = 0; was.copy(world);
        o.setFromMatrixPosition(glass.matrixWorld); n.set(0, 0, 1).transformDirection(glass.matrixWorld); const far = e.copy(world).sub(o).dot(n); if (far < .05) return;
        out.position.copy(world).addScaledVector(n, -2 * far); out.up.set(0, 1, 0); out.lookAt(o); const L = out.position.distanceTo(o); out.fov = Math.min(120, 2 * Math.atan(PANE_H * .62 / Math.max(.25, L * .9)) * 180 / Math.PI + 14); out.near = .05; out.far = L + 17; out.updateProjectionMatrix(); out.updateMatrixWorld(true);
        // nothing on the wrong side of the glass
        plane.setFromNormalAndCoplanarPoint(n, o).applyMatrix4(out.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const M = out.projectionMatrix, E = M.elements; q.set((Math.sign(clip.x) + E[8]) / E[0], (Math.sign(clip.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14]); clip.multiplyScalar(2 / clip.dot(q)); E[2] = clip.x; E[6] = clip.y; E[10] = clip.z + 1 - .003; E[14] = clip.w; out.projectionMatrixInverse.copy(M).invert();
        glass.visible = false; yard(out, rtY); glass.visible = true; U.yard.value = rtY.texture; U.mirror.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(M).multiply(out.matrixWorldInverse);
      },
      // the glow round it belongs to the distance: close to, there is only the glass
      tick(dt, halo) { if (P.used-- <= 0) { U.near.value = Math.max(0, U.near.value - dt * .8); U.has.value = Math.max(0, U.has.value - dt * .4); } if (halo) halo.material.opacity = .2 * (1 - U.near.value * .94); } };
    group.traverse(m => { m.userData.noBatch = true; }); return P;
  };
}
