// =============================================================================
// EPISTASSI — WHERE A BODY IS PUT (egt9)
// A scene says where the hips are, where the feet stand and which way the back is bent; the joints are worked out from that, so
// that a foot is on the ground because it was put there, and not because a number happened to agree with it.
// =============================================================================
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _q = new THREE.Quaternion(), _a = new THREE.Vector3(), c1 = (v) => Math.max(-1, Math.min(1, v));
// the hips at `hip` (world), the body turned by yaw and tipped forward by pitch. `node` is what moves the whole body (an NPC's object, or his root)
export function hipsAt(P, node, hip, yaw, pitch = 0, roll = 0) {
  const s = node.scale.y || 1; node.rotation.order = 'YXZ'; node.rotation.set(pitch, yaw, roll); if (node !== P.root) { P.root.position.set(0, 0, 0); P.root.rotation.set(0, 0, 0); }
  const hy = .92 * (P.k || 1); P.hips.position.set(0, hy, 0); P.hips.rotation.set(0, 0, 0); _a.set(0, hy * s * (node !== P.root ? P.root.scale.y : 1), 0).applyQuaternion(node.quaternion); node.position.copy(hip).sub(_a); if (node.parent) node.position.sub(node.parent.getWorldPosition(V()));
  P.spine.rotation.set(0, 0, 0); P.chest.rotation.set(0, 0, 0); node.updateMatrixWorld(true); return P;
}
export function bend(P, spine = 0, chest = 0, headX = 0, headY = 0, headZ = 0) { P.spine.rotation.set(spine, 0, 0); P.chest.rotation.set(chest, 0, 0); P.head.rotation.set(headX, headY, headZ); }
// the ankle of leg i to T (world). The knee goes forward; `out` opens it to the side. `foot`: how the sole is tipped against the shank, or null for flat on level ground
export function leg(P, i, T, { out = 0, foot = null, w = 1 } = {}) {
  const L = P.legs[i], k = (P.k || 1), a = .44 * k, b = .43 * k; P.hips.updateWorldMatrix(true, false); const t = P.hips.worldToLocal(_a.copy(T)).sub(L.th.position), sd = Math.sign(L.th.position.x) || 1;
  const lat = Math.atan2(t.x, Math.hypot(t.y, t.z)), d = Math.max(.12, Math.min(t.length(), (a + b) * .995)), al = Math.acos(c1((a * a + d * d - b * b) / (2 * a * d))), kn = Math.PI - Math.acos(c1((a * a + b * b - d * d) / (2 * a * b)));
  const dir = Math.atan2(t.z, -t.y); L.th.rotation.order = 'XZY'; L.th.rotation.set(-(dir + al), sd * out, lat * (1 - .0)); L.kn.rotation.set(kn, 0, 0);
  if (foot == null) { L.kn.getWorldQuaternion(_q); const e = V(0, 0, 1).applyQuaternion(_q), u = V(0, 1, 0).applyQuaternion(_q); L.an.rotation.set(Math.max(-.9, Math.min(.8, Math.atan2(e.y, u.y))), 0, 0); } else L.an.rotation.set(foot, 0, 0);
}
export const headAt = (P) => P.head.getWorldPosition(V());
export const jointAt = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return V(x, y, z).applyMatrix4(o.matrixWorld); };
