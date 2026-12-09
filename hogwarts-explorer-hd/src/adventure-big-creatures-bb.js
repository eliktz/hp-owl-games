// "יום החיות של האגריד": the quest's Buckbeak (steps 2 and 8). The free-play Buckbeak leaves the world while ANY adventure
// runs (buckbeak-free.js), so the quest shows its own: the same rigged model 'buckbeak' through the same loader
// (models.js loadAnimated) at the same 1.35x, loaded lazily the first time a step wants him, kept while the quest runs and
// taken out of the scene on every other step. Never two. Also Harry's bow (a spine lean, as adventure-buckbeak.js does).
import { AnimationMixer, LoopOnce, LoopRepeat, Vector3, Quaternion } from 'three';
import { loadAnimated } from './models.js';
import { BB, BB_SCALE } from './adventure-buckbeak-build.js';

export { BB };
export function createBB(K) {
  const S = { obj: null, mixer: null, acts: {}, cur: null, loading: false, failed: false, want: false, tris: 0, bones: {}, yaw: BB.yaw, lean: 0, leanTo: 0 };
  const scene = () => K.ctx.scene;
  function ensure() {
    if (S.obj || S.loading || S.failed) return;
    S.loading = true;
    loadAnimated('buckbeak', () => K.active).then((r) => {
      S.loading = false;
      if (!r || !r.obj || !r.clips || !r.clips.find(c => c.name === 'Idle')) { S.failed = true; return; }
      const obj = r.obj; obj.name = 'bcr-buckbeak'; obj.scale.setScalar(BB_SCALE);
      obj.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; o.raycast = () => {}; } if (o.isBone) S.bones[o.name] = o; });
      const mixer = new AnimationMixer(obj);
      for (const c of r.clips) S.acts[c.name] = mixer.clipAction(c);
      for (const n of ['Bow', 'Nuzzle', 'WingsOpen']) if (S.acts[n]) { S.acts[n].setLoop(LoopOnce, 1); S.acts[n].clampWhenFinished = true; }
      for (const n of ['Idle', 'Fly', 'Walk']) if (S.acts[n]) S.acts[n].setLoop(LoopRepeat, Infinity);
      mixer.addEventListener('finished', () => play('Idle', 0.5));
      S.obj = obj; S.mixer = mixer; play('Idle', 0);
      let n = 0; obj.traverse(m => { if (m.isMesh) { const g = m.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); S.tris = Math.round(n);
      if (S.want) { scene().add(obj); place(S.x, S.z, S.yaw); }
    }).catch((e) => { S.loading = false; S.failed = true; console.warn('[big-creatures] Buckbeak failed -', e && e.message || e); });
  }
  function play(name, fade = 0.35) {
    const a = S.acts[name]; if (!a || S.cur === name) return;
    const prev = S.cur ? S.acts[S.cur] : null;
    a.reset(); a.setEffectiveWeight(1); a.play();
    if (prev && fade > 0) prev.crossFadeTo(a, fade, false); else if (prev) prev.stop();
    S.cur = name;
  }
  function place(x, z, yaw) {
    S.x = x; S.z = z; S.yaw = yaw; if (!S.obj) return;
    const fx = Math.sin(yaw) * 0.9 * BB_SCALE, fz = Math.cos(yaw) * 0.9 * BB_SCALE, yf = K.hAt(x + fx, z + fz), yb = K.hAt(x - fx, z - fz);
    S.obj.position.set(x, Math.min(yf, yb) + Math.abs(yf - yb) * 0.5 - 0.02, z); S.obj.rotation.set(0, yaw, 0);
  }
  // ---- Harry's bow: the spine leans forward after his own mixer ran (k 0..1) ----
  const qa = new Quaternion(), qp = new Quaternion(), ax = new Vector3();
  let spine = null;
  function bend(b, axis, ang) { if (!b.parent) return; b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(qp); qa.setFromAxisAngle(axis, ang); qa.premultiply(qp.clone().invert()).multiply(qp); b.quaternion.premultiply(qa); b.updateMatrixWorld(true); }
  function leanHarry(k) {
    const pm = K.player.model; if (k <= 0.001 || !pm) return;
    if (!spine) { spine = []; pm.traverse(o => { if (o.isBone && (/spine/i.test(o.name) || /^neck/i.test(o.name))) spine.push(o); }); spine = spine.slice(0, 4); }
    const y = pm.rotation.y; ax.set(Math.cos(y), 0, -Math.sin(y));
    for (const b of spine) bend(b, ax, 0.24 * k);
  }
  return {
    show(x = BB.x, z = BB.z, yaw = BB.yaw) { S.want = true; ensure(); if (S.obj) { if (!S.obj.parent) scene().add(S.obj); } place(x, z, yaw); },
    hide() { S.want = false; S.leanTo = 0; S.lean = 0; if (S.obj && S.obj.parent) S.obj.parent.remove(S.obj); },
    drop() { this.hide(); },
    place, play,
    replay(name, fade = 0.3) { if (S.cur === name) S.cur = 'Idle'; play(name, fade); },
    bowHarry(on) { S.leanTo = on ? 1 : 0; },
    ready: () => !!(S.obj && S.obj.parent),
    pos: () => (S.obj ? S.obj.position : null),
    headW(out) { const h = S.bones.head; if (h && S.obj && S.obj.parent) { h.getWorldPosition(out); return out; } return out.set(S.x || BB.x, K.hAt(S.x || BB.x, S.z || BB.z) + 2.6, S.z || BB.z); },
    tick(dt) {
      if (S.mixer && S.obj && S.obj.parent) S.mixer.update(dt);
      S.lean += (S.leanTo - S.lean) * Math.min(1, dt * 4); leanHarry(S.lean);
    },
    state: () => ({ loaded: !!S.obj, shown: !!(S.obj && S.obj.parent), loading: S.loading, failed: S.failed, clip: S.cur, tris: S.tris, lean: +S.lean.toFixed(2) }),
  };
}
