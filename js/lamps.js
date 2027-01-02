// =============================================================================
// EPISTASSI — HOW MANY LAMPS THERE ARE
// A lamp more or a lamp less, and the card has to build every material in the room again before it can draw it: that was
// the wait before a clue was picked up, and the jerks at the lit window. So the number never changes while he is in a
// place. Every place has its own, counted once with one to spare for whatever a scene brings with it; lamps that are not
// there are made up with dark ones, and if there are too many the weakest goes out. And what a place is drawn with is built before he
// gets there, a few materials at a time, while something else is on the screen.
//   lamps.fit(zone)            before every frame
//   lamps.aside(zone, draw)    another place drawn from this one (the window), with the same number
//   lamps.ahead(names)         build these places in the background; lamps.tick() does a little of it
// =============================================================================
const KINDS = ['point', 'pointShadow', 'spot', 'spotShadow', 'dir', 'dirShadow'];
const kind = (l) => (l.isPointLight ? 'point' : l.isSpotLight ? 'spot' : l.isDirectionalLight ? 'dir' : '') + (l.castShadow ? 'Shadow' : '');

export function createLamps({ THREE, renderer, scene, camera, zones, budget, target, people = () => [] }) {
  const most = { point: budget.point + 2, pointShadow: budget.pointShadow, spot: budget.spot + 1, spotShadow: budget.spotShadow + 1, dir: 1, dirShadow: 1 };
  const T = {}, dark = Object.fromEntries(KINDS.map(k => [k, []])), kit = new THREE.Scene(), bare = new THREE.Scene(), kitLamps = Object.fromEntries(KINDS.map(k => [k, []])), out = [], S = { raised: 0, built: 0, building: false, out: () => out.map(l => [kind(l), l.intensity, l.distance]) };
  let all = [], dirty = true, age = 0;
  const add = THREE.Object3D.prototype.add; THREE.Object3D.prototype.add = function (...a) { if (!dirty) for (const o of a) if (o && (o.isLight || o.children?.length)) { dirty = true; break; } return add.apply(this, a); };
  const lamp = (k) => { const l = k.startsWith('point') ? new THREE.PointLight(0, 0, 1) : k.startsWith('spot') ? new THREE.SpotLight(0, 0, 1) : new THREE.DirectionalLight(0, 0); l.userData.dark = true; l.layers.enable(1); if (k.endsWith('Shadow')) { l.castShadow = true; l.shadow.autoUpdate = false; l.shadow.needsUpdate = false; } return l; };
  const show = (pool, parent, k, n) => { while (pool[k].length < n) { const l = lamp(k); pool[k].push(l); add.call(parent, l); } pool[k].forEach((l, i) => { l.visible = i < n; }); };
  const lit = (l) => { let q = l; while (q) { if (!q.visible) return false; if (q === scene) return true; q = q.parent; } return false; };

  // what a place has of its own, and one lamp over
  function count(name) {
    if (T[name]) return T[name]; const n = Object.fromEntries(KINDS.map(k => [k, 0])), see = (o) => { if (o.isLight && !o.userData.dark && kind(o) in n) n[kind(o)]++; };
    zones[name].group.children.forEach(c => c.traverseVisible(see)); for (const k of ['point', 'pointShadow', 'spot', 'spotShadow']) n[k] = Math.min(n[k], budget[k]);
    camera.traverseVisible(see); n.point = Math.min(most.point, Math.max(5, n.point + 1)); if (name === 'road' || name === 'provinciale') n.spot = most.spot;   /* the headlamps */ return T[name] = n;
  }
  function settle(N, strict) {
    const live = Object.fromEntries(KINDS.map(k => [k, []])); for (const l of all) if (kind(l) in live && lit(l)) live[kind(l)].push(l);
    const hide = (l) => { l.visible = false; out.push(l); };
    // seen from outside, a lamp keeps its light and does without its shadow, and a dark moon is no moon
    if (strict) for (const [a, b] of [['pointShadow', 'point'], ['spotShadow', 'spot'], ['dirShadow', 'dir']]) while (live[a].length > N[a]) { const l = live[a].pop(); l.castShadow = false; l.userData.lent = true; out.push(l); live[b].push(l); }
    for (const k of KINDS) { const L = live[k]; if (L.length > N[k]) { L.sort((a, b) => b.intensity * (b.distance || 30) - a.intensity * (a.distance || 30)); const cap = strict ? N[k] : most[k]; while (L.length > N[k] && (L.length > cap || L[L.length - 1].intensity <= .004)) hide(L.pop()); if (L.length > N[k]) { N[k] = L.length; S.raised++; } }
      show(dark, scene, k, N[k] - L.length); }
  }
  const undo = () => { for (const l of out) { if (l.userData.lent) { l.castShadow = true; l.userData.lent = false; } else l.visible = true; } out.length = 0; };
  function look() { if (!dirty && ++age < 40) return; dirty = false; age = 0; all = []; scene.traverse(o => { if (o.isLight) { o.layers.enable(1); if (!o.userData.dark) all.push(o); } }); }   // on the lens's layer as well (game.js, LENS_LAYER): a pass that sees no lamps is another number of lamps, twice a frame
  function fit(name) { undo(); look(); settle(count(name)); }
  function aside(name, draw) { undo(); look(); settle(count(name), true); try { draw(); } finally { undo(); } }

  // ---- ahead of him ----------------------------------------------------------------------------
  const queue = [], seen = new Set(), shadow = new Set(); let busy = 0;
  // the same for the shadows: three keeps one dark material for all of them and changes it as it goes, so every kind of thing
  // it can meet is built once. Whoever is only faded is drawn with what he was drawn with before (shade.js)
  const flat = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)), bone = new THREE.Skeleton([new THREE.Bone()]), one = new THREE.DataTexture(new Uint8Array(4), 1, 1), shades = [];
  function shadows() {
    if (shades.length) return shades; const things = [(m) => new THREE.Mesh(flat, m), (m) => new THREE.InstancedMesh(flat, m, 1), (m) => { const o = new THREE.InstancedMesh(flat, m, 1); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3), 3); return o; }, (m) => { const o = new THREE.SkinnedMesh(flat, m); o.skeleton = bone; return o; }];
    // faces: the same, with all their expressions
    const face = new Map(); for (const p of people()) p.traverse(o => { const n = o.geometry?.morphAttributes?.position?.length; if (n && o.castShadow) face.set(n + '' + !!o.isSkinnedMesh + !!o.geometry.morphAttributes.normal, o); }); for (const o of face.values()) things.push((m) => { const q = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, m) : new THREE.Mesh(o.geometry, m); if (o.isSkinnedMesh) q.skeleton = bone; return q; });
    for (const [map, alphaTest] of [[null, 0], [one, 0], [one, .5]]) for (const side of [THREE.BackSide, THREE.DoubleSide, THREE.FrontSide]) for (const f of things) { shades.push(f(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, side, alphaTest }))); const far = f(new THREE.MeshDistanceMaterial({ map, side, alphaTest })); shades.push(far); } return shades;
  }
  // and the lens draws whatever can be seen through a second time, for its depth alone (game.js, LensPass)
  const thin = [], veils = () => { if (!thin.length) for (const f of [(m) => new THREE.Mesh(flat, m), (m) => new THREE.InstancedMesh(flat, m, 1), (m) => { const o = new THREE.InstancedMesh(flat, m, 1); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3), 3); return o; }, (m) => { const o = new THREE.SkinnedMesh(flat, m); o.skeleton = bone; return o; }]) thin.push(f(new THREE.MeshBasicMaterial({ colorWrite: false })));
    const had = new Set(thin.slice(4).map(o => o.userData.k)); scene.traverse(o => { const M = o.geometry?.morphAttributes?.position; if (!o.isMesh || !M || ![].concat(o.material).some(m => m.transparent && !m.depthWrite)) return; const k = [M.length, !!o.isSkinnedMesh, !!o.geometry.morphAttributes.normal].join(); if (had.has(k)) return; had.add(k); const m = new THREE.MeshBasicMaterial({ colorWrite: false }), q = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, m) : new THREE.Mesh(o.geometry, m); if (o.isSkinnedMesh) q.skeleton = bone; q.userData.k = k; thin.push(q); });
    return thin; };
  // the card says when it has finished; asking for anything else before then would be waiting for it
  const quiet = renderer.extensions.has('KHR_parallel_shader_compile');
  // and a shader that is ready still has to be asked what it takes, once: nine rooms out of ten were waiting for that
  const asked = new WeakSet(), ask = (m) => { const P = renderer.properties.get(m).programs; if (P) for (const p of P.values()) if (!asked.has(p)) { asked.add(p); try { p.getUniforms(); p.getAttributes(); } catch (e) { /* when it is drawn */ } } };
  const greet = (mats) => new Promise(res => { const L = [...mats], go = () => { const t0 = performance.now(); while (L.length && performance.now() - t0 < 5) ask(L.pop()); if (L.length) setTimeout(go, 16); else res(); }; go(); });
  const ready = (mats) => !quiet ? Promise.resolve() : new Promise(res => { let n = 0; const ask = () => { mats = mats.filter(m => { const p = renderer.properties.get(m).currentProgram; return p && !p.isReady(); }); if (!mats.length || ++n > 400) res(); else setTimeout(ask, 16); }; ask(); });
  function build(name, objects) {
    const N = count(name); for (const k of KINDS) show(kitLamps, kit, k, N[k]); if (!kit.userData.sky) { kit.userData.sky = true; add.call(kit, new THREE.HemisphereLight(0, 0, 0)); const none = new THREE.Light(0, 0); none.castShadow = true; add.call(bare, none); /* a shadow, and no lamp of any kind */ }
    const cast = !shadow.has(name) && renderer.shadowMap.enabled ? (shadow.add(name), shadows()) : null;
    kit.fog = scene.fog; kit.environment = scene.environment; kit.background = scene.background; const rt = renderer.getRenderTarget(), only = { traverse: (f) => objects.forEach(f), traverseVisible: () => {} };
    renderer.setRenderTarget(target()); S.building = true; try { S.built += objects.length; const mats = [...renderer.compile(only, camera, kit)]; if (cast) { mats.push(...renderer.compile({ traverse: (f) => veils().forEach(f), traverseVisible: () => {} }, camera, kit)); kit.fog = null; const all = { traverse: (f) => cast.forEach(f), traverseVisible: () => {} }; mats.push(...renderer.compile(all, camera, kit)); if (shadow.size === 1) renderer.compile(all, camera, bare); }   /* the first shadow in a new place is drawn before the lamps are counted */ return ready([...mats]).then(() => greet(mats)); } finally { S.building = false; renderer.setRenderTarget(rt); }
  }
  const sort = (o, m) => m.uuid + (o.isInstancedMesh ? 'i' + !!o.instanceColor : '') + (o.isSkinnedMesh ? 's' : '') + (o.receiveShadow ? 'r' : '') + Object.keys(o.geometry?.attributes || {}).join() + (o.geometry?.morphAttributes?.position ? 'm' : '');
  function parts(name, group) {
    const tag = Object.values(count(name)).join(), objects = [], maps = [], see = (o) => { let fresh = false; for (const m of [].concat(o.material || [])) { const k = tag + sort(o, m); if (!seen.has(k)) { seen.add(k); fresh = true; } for (const q of ['map', 'normalMap', 'emissiveMap', 'alphaMap', 'roughnessMap']) { const t = m[q]; if (t?.image && !t.isRenderTargetTexture && !seen.has(t.uuid)) { seen.add(t.uuid); maps.push(t); } } } if (fresh) objects.push(o); }; group.traverse(see); if (group === zones[name]?.group) { for (const c of scene.children) if (!Object.values(zones).some(z => z.group === c)) c.traverse(see); for (const p of people()) p.traverse(see); } return { objects, maps };
  }
  const plain = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), bench = new THREE.Scene(), eye = new THREE.PerspectiveCamera(), tray = new THREE.WebGLRenderTarget(2, 2), sent = new WeakSet(); bench.matrixWorldAutoUpdate = false; bench.overrideMaterial = plain;
  const own = THREE.Object3D.prototype.onBeforeRender;
  function shapes(g) { const L = []; g.traverse(o => { if (o.isMesh && o.geometry?.attributes?.position && !sent.has(o.geometry) && o.onBeforeRender === own && !(o.isInstancedMesh && !o.count)) { sent.add(o.geometry); L.push(o); } }); return L; }
  // drawn once, each by itself, where nobody sees it: what it is made of is on the card from then on, and how big it is is known
  function lay(list) {
    if (!list.length) return; const was = list.map(o => [o.visible, o.frustumCulled, o.children]), rt = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, need = renderer.shadowMap.needsUpdate; renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = false;
    for (const o of list) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); o.visible = true; o.frustumCulled = false; o.children = []; } const keep = bench.children; bench.children = list;
    try { renderer.setRenderTarget(tray); renderer.render(bench, eye); } catch (e) { /* it will go over when it is seen */ } finally { bench.children = keep; list.forEach((o, i) => { [o.visible, o.frustumCulled, o.children] = was[i]; }); renderer.setRenderTarget(rt); renderer.shadowMap.autoUpdate = auto; renderer.shadowMap.needsUpdate = need; }
  }
  // now, all of it: what a scene has just put together
  function now(name, group) { try { const { objects, maps } = parts(name, group); maps.forEach(t => renderer.initTexture(t)); return objects.length ? build(name, objects) : Promise.resolve(); } catch (e) { console.warn('lamps', e); return Promise.resolve(); } }
  // with: what will be carried into the place later (a car, somebody), to be built as that place will light it
  function ahead(names, ...carried) { for (const n of names) if (zones[n]) for (const g of [zones[n].group, ...carried]) queue.push({ n, g }); }
  let job = null, last = 0;
  // pace: 2 when nothing is on the screen, 1 while he walks about, 0 in a scene, which is never made to share
  function tick(pace) {
    if (busy || !pace) return; const calm = pace > 1; if (!calm) { const t = performance.now(); if (t - last < 140) return; last = t; } if (!job) { const q = queue.shift(); if (!q) return; job = { n: q.n, g: q.g, ...parts(q.n, q.g) }; return; }
    if (job.maps.length) { const t0 = performance.now(); do { try { renderer.initTexture(job.maps.pop()); } catch (e) { /* it will go up when it is seen */ } } while (calm && job.maps.length && performance.now() - t0 < 8); return; }
    if (!job.objects.length) {   // the shapes, last: they too went over to the card in the first frame of a room, all at once
      const t0 = performance.now(); job.shapes ||= shapes(job.g); do { lay(job.shapes.splice(0, calm ? 10 : 3)); } while (calm && job.shapes.length && performance.now() - t0 < 6);
      if (!job.shapes.length) job = null; return;
    }
    busy = 1; Promise.resolve(build(job.n, job.objects.splice(0, calm ? 12 : 1))).catch(e => console.warn('lamps', e)).then(() => { busy = 0; });
  }
  return { fit, aside, ahead, now, tick, count, S, has: (n) => !queue.some(q => q.n === n) && job?.n !== n, get left() { return queue.length + (job ? 1 : 0); } };
}
