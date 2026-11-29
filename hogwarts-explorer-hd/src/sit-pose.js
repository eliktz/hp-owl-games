// Galleons piece 1: a simple sit pose for Harry on a stool, applied every frame AFTER player.update() (his animation mixer has
// already posed the bones): the model stands at the stool, lowered so the pelvis meets the seat, the thighs turned to point
// forward and the calves down, in world space (so it does not depend on the rig's local bone axes). The chibi figure (no
// bones) just sits lower. sitPose(player, x, seatY, z, yaw, hop) / pelvis height measured once per figure.
import { Vector3, Quaternion } from 'three';

const _a = new Vector3(), _b = new Vector3(), _g = new Vector3(), _h = new Vector3(), _d0 = new Vector3(), _d1 = new Vector3(), _f = new Vector3();
const _q = new Quaternion(), _pq = new Quaternion(), _wq = new Quaternion();
let bones = null, of = null, hipH = 0.62;
function find(model) {
  if (of === model && bones) return bones;
  of = model; bones = {};
  model.traverse(o => { if (!o.isBone) return; const n = o.name.toLowerCase();
    for (const s of ['l', 'r']) { if (n === 'thigh_' + s || /(left|right)upleg$/.test(n) && n.includes(s === 'l' ? 'left' : 'right')) bones['thigh' + s] = o; if (n === 'calf_' + s || /(left|right)leg$/.test(n) && n.includes(s === 'l' ? 'left' : 'right')) bones['calf' + s] = o; if (n === 'foot_' + s || /(left|right)foot$/.test(n) && n.includes(s === 'l' ? 'left' : 'right')) bones['foot' + s] = o; }
    if (n === 'pelvis' || /hips$/.test(n)) bones.pelvis = o; });
  if (bones.pelvis) { model.updateMatrixWorld(true); bones.pelvis.getWorldPosition(_a); hipH = Math.max(0.3, _a.y - model.position.y); }
  return bones;
}
// turn bone b so that the world direction from b to its child c becomes dir
function aim(b, c, dir) {
  b.getWorldPosition(_a); c.getWorldPosition(_b); _d0.subVectors(_b, _a).normalize();
  _q.setFromUnitVectors(_d0, _d1.copy(dir).normalize());
  b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq);
  b.quaternion.copy(_pq.invert().multiply(_q.multiply(_wq)));
  b.updateMatrixWorld(true);
}
export function sitPose(player, x, seatY, z, yaw, hop = 0) {
  const m = player.model; if (!m) return;
  m.rotation.y = yaw;
  if (!player.hero) { m.position.set(x, seatY - 0.12 + hop, z); return; }
  m.position.set(x, player.pos.y, z); m.updateMatrixWorld(true);
  const B = find(m);
  m.position.y = seatY + 0.06 - hipH + hop; m.updateMatrixWorld(true);
  _f.set(Math.sin(yaw), 0, Math.cos(yaw));
  for (const s of ['l', 'r']) {
    const t = B['thigh' + s], c = B['calf' + s], f = B['foot' + s]; if (!t || !c || !f) continue;
    aim(t, c, _g.copy(_f).multiplyScalar(0.96).add(_h.set(0, -0.28, 0)));
    aim(c, f, _g.copy(_f).multiplyScalar(0.12).add(_h.set(0, -1, 0)));
  }
}
export function resetSitCache() { bones = null; of = null; }
