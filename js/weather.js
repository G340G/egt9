// =============================================================================
// EPISTASSI — WHAT THE DAMP HAS DONE (egt9)
// The first page is a dirty painting, and the rest of the game was clean walls. This is the same dirt, worked out in the material from
// where a thing stands in the world: the wet climbing out of the floor, what ran down from the roof, cracks, the plaster that let go
// and the brick under it, dried rings, mud, standing water. One small texture feeds all of it, and nothing tiles where it can be seen.
//   weather(material, kind)      plaster, brick, floor, stone, wood, iron, road, earth
// =============================================================================
import * as THREE from 'three';
const KINDS = ['plaster', 'brick', 'floor', 'stone', 'wood', 'iron', 'road', 'earth'];

// r: blotches   g: what ran down   b: cracks   a: specks
export const GRIME = (() => {
  const n = 512, d = new Uint8Array(n * n * 4), h = (x, y, k) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
  const grid = (c, k, cy = c) => { const A = new Float32Array(c * cy); for (let i = 0; i < A.length; i++) A[i] = h(i % c, Math.floor(i / c), k); return (x, y) => { const X = x / n * c, Y = y / n * cy, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, r) => A[((p % c) + c) % c + (((r % cy) + cy) % cy) * c]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
  const N = [[4, .42], [9, .26], [19, .16], [41, .1], [90, .06]].map(([c, w], i) => [grid(c, i + 1), w]), S = [[grid(64, 11, 3), .5], [grid(150, 12, 5), .3], [grid(23, 13, 2), .4]], W1 = grid(24, 21), W2 = grid(24, 22), M = grid(6, 23), CE = 8, P = [...Array(CE * CE)].map((_, i) => [h(i, 3, 31), h(i, 7, 32)]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; let r = 0; for (const [f, w] of N) r += f(x, y) * w; r = (r - .5) * 1.75 + .5; const s = S[0][0](x, y) * .5 + S[1][0](x, y) * .25 + S[2][0](x, y) * .25;
    const px = (x + (W1(x, y) - .5) * 46) / n * CE, py = (y + (W2(x, y) - .5) * 46) / n * CE, ix = Math.floor(px), iy = Math.floor(py); let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const c = P[((ix + k) % CE + CE) % CE + ((iy + j) % CE + CE) % CE * CE], e = Math.hypot(ix + k + c[0] - px, iy + j + c[1] - py); if (e < a) { b = a; a = e; } else if (e < b) b = e; }
    const cr = Math.max(0, 1 - (b - a) / .035) * Math.min(1, Math.max(0, (M(x, y) - .42) * 6)), sp = h(x, y, 41); d[i] = 255 * Math.min(1, Math.max(0, r)); d[i + 1] = 255 * Math.min(1, Math.max(0, (s - .3) * 2)); d[i + 2] = 255 * cr; d[i + 3] = sp > .985 ? 255 : sp * 120; }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();
const U = { uGrime: { value: GRIME }, uBrick: { value: null } };

const LAY = {
  // the plaster comes off in sheets, lower down first; the brick behind it is older than the house
  plaster: `float y = vWp.y, low = 1. - clamp(y / 1.7, 0., 1.), q = A.r * .72 + B.r * .28 + low * .07 - step(.6, abs(vWn.y)) * .07, bare = smoothstep(.66, .70, q + (C.r - .5) * .05), rim = smoothstep(.62, .665, q) * (1. - bare), damp = smoothstep(.15, 1.15, 1.2 - y * .95 + (A.r - .5) * 1.5), run = smoothstep(.45, .95, T.g) * smoothstep(.25, .75, A.r + .1);
    vec3 br = texture2D(uBrick, wu * .6).rgb * vec3(.46, .40, .36); c *= mix(vec3(1.), vec3(1.10, 1.04, .86), smoothstep(.35, .65, B.r)); c *= 1. - run * .52; c *= mix(vec3(1.), vec3(.40, .41, .31), damp * .85); c *= 1. - C.b * .62; c *= 1. - rim * .5; c *= 1. - smoothstep(.62, .9, 1. - B.r) * .28;
    c = mix(c, br * (1. - damp * .4), bare); wH = -bare * .012 - C.b * .004 + C.r * .0012; wR = mix(1., .62, damp * smoothstep(.5, .7, C.r));`,
  brick: `float damp = smoothstep(.1, 1.1, 1.3 - vWp.y * .8 + (A.r - .5) * 1.6), run = smoothstep(.5, .95, T.g); c *= 1. - run * .5; c *= mix(vec3(1.), vec3(.40, .43, .32), damp * .8); c = mix(c, c * .3 + vec3(.20, .19, .16), smoothstep(.56, .95, B.r * .8 + C.r * .2) * .34); c *= 1. - C.b * .5; wH = C.r * .003; wR = mix(1., .6, damp * .7);`,
  // boards that have been walked on in boots for fifty years and never washed, except in some places, and one knows with what
  floor: `float ring = 1. - smoothstep(0., .016, abs(A.r - .6)), wet = smoothstep(.66, .82, B.r * .5 + A.r * .5); c *= mix(vec3(1.18, 1.12, 1.), vec3(.54, .48, .40), smoothstep(.24, .82, A.r * .8 + C.r * .2)); c *= 1. - ring * .3; c = mix(c, vec3(.21, .185, .14), smoothstep(.45, .85, B.r) * smoothstep(.35, .8, C.r) * .55); c *= 1. - wet * .55; c *= 1. - smoothstep(.9, 1., C.a) * .5; wH = C.r * .002; wR = mix(1., .24, wet);`,
  stone: `float up = step(.5, abs(vWn.y)), ring = 1. - smoothstep(0., .014, abs(A.r - .6)), wet = smoothstep(.58, .92, B.r * .4 + A.r * .5 + C.r * .1) * up, damp = (1. - up) * smoothstep(.1, 1.1, 1.3 - vWp.y * .7 + (A.r - .5) * 1.5), run = (1. - up) * smoothstep(.5, .95, T.g); c *= mix(vec3(1.1, 1.06, .97), vec3(.58, .56, .48), smoothstep(.22, .86, A.r * .8 + C.r * .2)); c *= 1. - ring * .16; c *= 1. - run * .45; c *= mix(vec3(1.), vec3(.44, .46, .35), damp * .8); c *= 1. - C.b * .6; c *= 1. - wet * .5; wH = C.r * .0024 - C.b * .004; wR = mix(1., .2, wet);`,
  wood: `float up = smoothstep(.6, .9, vWn.y); c *= mix(1.12, .5, smoothstep(.36, .76, B.r)); c *= 1. - smoothstep(.5, .95, T.g) * .4 * (1. - up); c = mix(c, c * .7 + vec3(.085, .08, .066), up * smoothstep(.2, 1., B.r * .5 + A.r * .25 + C.r * .25) * .6); c *= 1. - smoothstep(.1, .9, 1. - vWp.y * 2.2 + (B.r - .5)) * .45; wH = C.r * .0012;`,
  iron: `c = mix(c, vec3(.27, .115, .05), smoothstep(.46, .66, B.r) * .72); c *= 1. - smoothstep(.45, .9, T.g) * .55; c *= mix(1.1, .55, smoothstep(.4, .7, C.r)); wH = C.r * .002;`,
  // mended with tar, and cracked beside where it was mended; mud brought in off the fields; water where the wheels go
  road: `vec4 D = texture2D(uGrime, wu * .031 + .17); float ax = abs(vWp.x), side = smoothstep(3.1, 6.2, ax + (B.r - .5) * 2.6), track = exp(-pow((ax - 1.75) / .5, 2.)) , tar = smoothstep(.60, .61, texture2D(uGrime, wu * vec2(.10, .055) + .4).r), cr = max(C.b, B.b * .9), pud = smoothstep(.60, .66, D.r * .55 + A.r * .35 + track * .10 + side * .05);
    c *= mix(1.35, .62, smoothstep(.3, .72, A.r)); c *= 1. - tar * .5; c = mix(c, vec3(.215, .18, .13) * (.55 + C.r * .8), side * .8 + .32 * smoothstep(.5, .8, B.r)); c *= 1. - track * .3; c *= 1. - cr * .8 * (1. - side * .6); float fr = smoothstep(.55, .8, C.r) * smoothstep(.45, .7, 1. - D.r); c = mix(c, vec3(.40, .42, .41), fr * .22 * (1. - pud)); c = mix(c, vec3(.035, .04, .042), pud * .86);
    wH = (C.r * .010 * (1. + side * 1.6) - cr * .012 + tar * .004 + side * B.r * .03 - track * .008) * (1. - pud); wR = mix(1., .07, pud);`,
  // ploughed, and then it rained, and then it froze
  earth: `vec4 D = texture2D(uGrime, wu * .027 + .4); float fu = sin(vWp.x * 5.2 + sin(vWp.z * .21) * 2. + (A.r - .5) * 2.4), pl = smoothstep(7.5, 11., abs(vWp.x)), pud = smoothstep(.69, .74, D.r * .6 + A.r * .4 - fu * .03 * pl); vec3 mud = vec3(.235, .20, .145) * (.45 + B.r * .9) * (1. + fu * .32 * pl); c = mix(c, mud, .55 + .35 * smoothstep(.3, .6, D.r)); c = mix(c, vec3(.44, .46, .44), smoothstep(.2, 1., fu * pl + (C.r - .5)) * smoothstep(.45, .7, 1. - D.r) * .42); c = mix(c, vec3(.04, .046, .048), pud * .85); c *= mix(1.12, .84, smoothstep(.35, .7, C.r * .6 + B.r * .4));
    wH = (fu * .045 * pl + C.r * .03 + B.r * .05) * (1. - pud); wR = mix(1., .06, pud);`
};

function compile(sh) {
  const kind = this.userData.weather; Object.assign(sh.uniforms, U);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;').replace('#include <fog_vertex>', `#include <fog_vertex>
    { vec4 wq = vec4(transformed, 1.); vec3 wn = objectNormal;
    #ifdef USE_INSTANCING
      wq = instanceMatrix * wq; wn = mat3(instanceMatrix) * wn;
    #endif
    vWp = (modelMatrix * wq).xyz; vWn = normalize(mat3(modelMatrix) * wn); }`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vWp; varying vec3 vWn; uniform sampler2D uGrime; uniform sampler2D uBrick;
    vec3 wBump(vec3 pos, vec3 n, float h, float face) { vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1) * face; vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * n - g); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    float wH = 0., wR = 1.; {
      vec3 wa = abs(vWn); vec2 wu = wa.y > .6 ? vWp.xz : wa.x > wa.z ? vec2(vWp.z + 3.1, vWp.y) : vec2(vWp.x + 7.7, vWp.y);
      vec4 A = texture2D(uGrime, wu * .115), B = texture2D(uGrime, wu * .41 + .31), C = texture2D(uGrime, wu * 1.55 + .7), T = texture2D(uGrime, vec2(wu.x * .36, wu.y * .05 + .2)); vec3 c = diffuseColor.rgb;
      ${LAY[kind]}
      diffuseColor.rgb = max(c, vec3(0.)); }`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n    roughnessFactor *= wR;')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    ${kind === 'road' || kind === 'earth' ? 'if (wR < .5) normal = normalize((viewMatrix * vec4(vWn, 0.)).xyz);' : ''}
    { float fade = 1. - smoothstep(7., 20., -vViewPosition.z * -1.); if (fade > 0.) normal = normalize(mix(normal, wBump(-vViewPosition, normal, wH, gl_FrontFacing ? 1. : -1.), fade)); }`);
}
const key = function () { return 'weather-' + this.userData.weather; };
export function weather(m, kind) { if (!m || !KINDS.includes(kind)) return m; m.userData.weather = kind; m.onBeforeCompile = compile; m.customProgramCacheKey = key; m.needsUpdate = true; return m; }
export const weathered = (m) => m.onBeforeCompile === compile;
export const brickWith = (t) => { U.uBrick.value = t; };
