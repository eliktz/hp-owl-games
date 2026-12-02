// Galleons piece 2 (briefs/2026-11-28-galleons-decisions.md): eating a Honeydukes sweet from the backpack, anywhere in free
// play. סוכריית תות = rosy cheeks for 10 s (one tiny mesh at his face, 1 draw while shown); שוקולד קופצני = a happy sparkle hop,
// twice (the model lifted after player.update, sparkles from the free-cast particle pool); מסטיק צבעוני = six coloured breath
// puffs, one after another, out of his mouth (particles only). Nothing here takes or gives coins.
import { Mesh, SphereGeometry, MeshStandardMaterial, Vector3 } from 'three';
import { place, paint, merge } from './adventure-b3-map-build.js';
import { headAt } from './hogsmeade-shop.js';

const CHEEKS_S = 10, HOP_T = 0.55, PUFF_DT = 0.45, PUFF_COLS = [0xff7aa8, 0xffd84a, 0x7ad8b8, 0x9ab0ff, 0xc88aff, 0xff9a5a];
const _v = new Vector3();
const G = () => window.__game;
const fx = (k, ...a) => { try { const fi = G().freecast && G().freecast._internal; if (fi && fi[k]) fi[k](...a); } catch { /* ok */ } };
const sfx = (k, ...a) => { try { const s = window.HPFun && window.HPFun.sfx; if (s && s[k]) s[k](...a); } catch { /* no audio */ } };
const E = { cheeks: null, cheeksT: 0, hops: 0, hopT: 0, hopsDone: 0, puffs: 0, puffT: 0, puffsDone: 0, eaten: { cheeks: 0, hop: 0, puffs: 0 } };
const shown = () => { const g = G(), c = document.body.classList; return !!(g && g.player.model.visible && !g.takeover && !c.contains('inSpell') && !c.contains('inMatch') && !c.contains('inFloo')); };
const yawOf = () => { const pl = G().player; return pl.model ? pl.model.rotation.y : pl.yaw; };

// the lens swings round to his face (cheeks and puffs are on his face: from behind they would not show); walls shorten the arm as always
function faceLens() { try { const C = G().player.cam; C.yaw = yawOf() + 0.5; C.pitch = 0.16; C.dist = 2.6; C.curDist = 2.6; C.userControlled = true; C.idle = 0; } catch { /* ok */ } }
export function eatSweet(kind) {
  sfx('munch'); if (kind !== 'hop') faceLens();
  if (kind === 'cheeks') {
    if (!E.cheeks) { const m = new Mesh(merge([-1, 1].map(s => paint(place(new SphereGeometry(0.045, 10, 6), s * 0.09, 0, 0, 0, 0, 0, 1, 0.65, 0.35), 0xf07a90))), new MeshStandardMaterial({ vertexColors: true, roughness: 0.7, transparent: true, opacity: 0.85 }));
      m.name = 'bag-cheeks'; m.raycast = () => {}; m.frustumCulled = false; m.visible = false; G().scene.add(m); E.cheeks = m; }
    E.cheeksT = CHEEKS_S; headAt(_v); fx('burst', _v.x, _v.y, _v.z, 0xff9ab8, 8, 0.6, 0.6, 0.1, -0.2);
  } else if (kind === 'hop') { E.hops = 2; E.hopT = 0; try { G().player.play('Cheer'); } catch { /* ok */ } }
  else if (kind === 'puffs') { E.puffs = 6; E.puffT = 0.2; }
  else return false;
  E.eaten[kind]++; return true;
}
export function tickSweets(dt) {
  const pl = G().player, ok = shown();
  if (E.cheeks) {
    if (E.cheeksT > 0) E.cheeksT -= dt;
    const vis = ok && E.cheeksT > 0; E.cheeks.visible = vis;
    if (vis) { headAt(_v); const y = yawOf(); E.cheeks.position.set(_v.x + Math.sin(y) * 0.13, _v.y - 0.02, _v.z + Math.cos(y) * 0.13); E.cheeks.rotation.set(0, y, 0); }
  }
  if (E.hops > 0 && ok) {
    E.hopT += dt; const u = Math.min(1, E.hopT / HOP_T);
    pl.model.position.y += Math.sin(u * Math.PI) * 0.32;
    if (Math.random() < 0.7) fx('emit', pl.pos.x + (Math.random() - 0.5) * 0.6, pl.pos.y + 0.3 + Math.random() * 1.4, pl.pos.z + (Math.random() - 0.5) * 0.6, 0, 0.6, 0, 0.8, 0.12, [0xffe07a, 0xffffff, 0xff9ad8][(Math.random() * 3) | 0], -0.4);
    if (u >= 1) { E.hops--; E.hopT = 0; E.hopsDone++; sfx('tink', 2); fx('burst', pl.pos.x, pl.pos.y + 0.1, pl.pos.z, 0xffe07a, 10, 1.2, 0.5, 0.12, -0.4); }
  }
  if (E.puffs > 0 && ok) {
    E.puffT -= dt;
    if (E.puffT <= 0) {
      E.puffT = PUFF_DT; const c = PUFF_COLS[(6 - E.puffs) % PUFF_COLS.length]; E.puffs--; E.puffsDone++;
      headAt(_v); const y = yawOf(), mx = _v.x + Math.sin(y) * 0.16, my = _v.y - 0.06, mz = _v.z + Math.cos(y) * 0.16;
      for (let i = 0; i < 9; i++) fx('emit', mx, my, mz, Math.sin(y) * (0.9 + Math.random() * 0.5) + (Math.random() - 0.5) * 0.3, 0.25 + Math.random() * 0.3, Math.cos(y) * (0.9 + Math.random() * 0.5) + (Math.random() - 0.5) * 0.3, 1.3, 0.2, c, 0.05);
      sfx('pop');
    }
  }
}
export const sweetFxOn = () => E.cheeksT > 0 || E.hops > 0 || E.puffs > 0;   // (honey-counter.js: its button steps aside meanwhile)
export const sweetsState = () => ({ cheeks: !!(E.cheeks && E.cheeks.visible), cheeksT: +Math.max(0, E.cheeksT).toFixed(1), hopping: E.hops > 0, hopsDone: E.hopsDone, puffing: E.puffs > 0, puffsDone: E.puffsDone, eaten: { ...E.eaten } });
