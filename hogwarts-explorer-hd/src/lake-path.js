// Walking to the lake without the map (briefs/2026-12-01-lake-path.md + -decisions.md). One world: the lake is part of the
// open grounds; this only makes the existing footpath (grounds-nature.js ROUTES.lake) findable and fun:
//  - four wooden fingerposts "אל האגם" (+ "אל החממה", "האגם", "אל הטירה") and eight lantern stones at the start: ONE mesh
//  - blue-white glow lights every 4 m along the way (a slow twinkle + a wave running to the lake every 6 s): ONE instanced mesh
//  - by the first post (free play) the button "🌊 הולכים לאגם!": a stronger sparkle trail from Harry's feet (never a teleport);
//    tapping any post does the same
//  - the first walk-in each session: the toast "הגעת לאגם! 🌊" + sparkles over the water; +2 coins once ever ('walk-lake')
//  - at the jetty's end the prompt "🦌 האגם בערב" (startFreeLake(), the same call the map card makes; it returns to the jetty)
// Grounds cost: + 2 draw calls (the signs, the lights), ~600 triangles. LOW tier: signs + static dots only.
// Free-play gate as hogsmeade-street.js freeBusy(): while a quest, lesson, Quidditch, the Floo or a spell course runs the lights
// stay, the button and the prompt go. Debug: __game.lakePath.state() signs() trail(on) way().
import { Object3D, Color, Vector3, Group } from 'three';
import { meshHeight } from './grounds-nature.js';
import { buildSigns, buildLights } from './lake-path-build.js';
import { LP, PAY_WALK } from './lake-path-words.js';

const FONT = "'Rubik','Arial Hebrew','Noto Sans Hebrew','Heebo',Arial,sans-serif";
const BRANCH = [-12, 45], LAKE_C = [-90, -10];
// post bases (nudged clear of the path ribbon, colliders, star / letter spots and quest props); boards: [label, 'ahead' | 'back' | 'glass']
export const POSTS = [
  { id: 'a', x: -2.8, z: 52.0, from: [0, 60], to: [-14, 49], boards: [['toLake', 'ahead']] },   // (art director, 2 Dec) 8 m from the spawn (0, 60), inside the spawn lens even on an iPhone held upright
  { id: 'a2', x: -4.5, z: 43.4, from: [-0.5, 50], boards: [['toLake', 'ahead']] },                             // by the courtyard, where the lantern stones start
  { id: 'b', x: -12.6, z: 42.7, boards: [['toLake', 'ahead'], ['toGlass', 'glass']] },        // the branch from the glasshouse path
  { id: 'c', x: -43.2, z: 27.4, boards: [['toLake', 'ahead', [-60, 8]], ['toCastle', 'back']] },   // the bend: towards the water the child can already see
  { id: 'd', x: -46.0, z: 2.2, boards: [['lake', 'ahead'], ['toCastle', 'back']] },           // the shore
];
const SHORE = { x: -44.5, z: -4, r: 7.5 };   // "arrived": within r of this, having walked along the way
const NEAR_A = 5, STEP = 4, SIDE = 1.35;
const busyClass = () => { const c = document.body.classList; return c.contains('inSpell') || c.contains('inMatch') || c.contains('inFloo') || c.contains('inAdv') || c.contains('modalOn') || c.contains('mmOn') || c.contains('advBus') || c.contains('inLong'); };

export function createLakePath({ scene, camera, player, interiors, fun, nature, heightAt, colliders, registerOutdoor, tier, env }) {
  const groundAt = nature.groundAt, mh = (x, z) => meshHeight(heightAt, x, z);
  // ---- the way: the glasshouse path from the courtyard to the branch, then the lake route to the jetty ----
  const P = (id) => nature.plan.paths.find(p => p.id === id).pts;
  const glass = P('glass'), lake = P('lake');
  let cut = 0; glass.forEach((p, i) => { if (Math.hypot(p[0] - BRANCH[0], p[1] - BRANCH[1]) < Math.hypot(glass[cut][0] - BRANCH[0], glass[cut][1] - BRANCH[1])) cut = i; });
  const way = [...glass.slice(0, cut), ...lake], S = [0];
  for (let i = 1; i < way.length; i++) S.push(S[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
  const L = S[S.length - 1];
  const at = (s) => { s = Math.max(0, Math.min(L, s)); let i = 1; while (i < S.length - 1 && S[i] < s) i++; const k = (s - S[i - 1]) / ((S[i] - S[i - 1]) || 1); return [way[i - 1][0] + (way[i][0] - way[i - 1][0]) * k, way[i - 1][1] + (way[i][1] - way[i - 1][1]) * k]; };
  const nearest = (x, z) => { let bi = 0, bd = 1e9; for (let i = 0; i < way.length; i++) { const d = Math.hypot(way[i][0] - x, way[i][1] - z); if (d < bd) { bd = d; bi = i; } } return { s: S[bi], d: bd }; };
  const unit = (dx, dz) => { const d = Math.hypot(dx, dz) || 1; return [+(dx / d).toFixed(4), +(dz / d).toFixed(4)]; };
  const blocked = (x, z, pad) => colliders.some(c => c && c.type === 'circle' && Math.hypot(x - c.x, z - c.z) < c.r + pad);

  // ---- the posts: boards point along the way (ahead / back) or down the glasshouse path ----
  const signs = POSTS.map(p => {
    const n = nearest(p.x, p.z);
    // the walker's heading when coming up to the post (towards the lake; the 'back' boards: coming from the lake)
    const tg = at(n.s + 1), tb = at(n.s - 1), V = p.from ? unit(p.x - p.from[0], p.z - p.from[1]) : unit(tg[0] - tb[0], tg[1] - tb[1]);
    const boards = p.boards.map(([k, how, to]) => {
      let t;
      if (to || p.to) t = to || p.to;
      else if (how === 'glass') t = glass[Math.min(glass.length - 1, cut + 7)];
      else if (k === 'lake') t = [LAKE_C[0], LAKE_C[1]];   // the shore post points at the water
      else t = at(n.s + (how === 'ahead' ? 7 : -7));
      let [dx, dz] = unit(t[0] - p.x, t[1] - p.z);
      // (art director, 2 Dec) a board seen end-on cannot be read: keep it >= 50 degrees off the walker's line of sight,
      // turned towards the side the goal really lies on (the arrow then points that way on screen)
      const vx = how === 'back' ? -V[0] : V[0], vz = how === 'back' ? -V[1] : V[1];
      let th = Math.atan2(vx * dz - vz * dx, vx * dx + vz * dz); const sg = th < 0 ? -1 : 1, MIN = 50 * Math.PI / 180;
      if (Math.abs(th) < MIN) th = sg * MIN; else if (Math.abs(th) > Math.PI - MIN) th = sg * (Math.PI - MIN);
      [dx, dz] = unit(vx * Math.cos(th) - vz * Math.sin(th), vx * Math.sin(th) + vz * Math.cos(th));
      return { k, dx, dz };
    });
    return { id: p.id, x: p.x, z: p.z, y: groundAt(p.x, p.z), boards, s: n.s };
  });
  // ---- lantern stones: four pairs along the first 14 m ----
  const stones = [];
  for (const s of [1.8, 5.3, 8.8, 12.3]) {
    const [x0, z0] = at(s), [x1, z1] = at(s + 0.5), [tx, tz] = unit(x1 - x0, z1 - z0);
    for (const side of [1, -1]) { const x = x0 - tz * side * 1.8, z = z0 + tx * side * 1.8; if (!blocked(x, z, 0.4)) stones.push({ x, z, y: mh(x, z), ry: Math.atan2(tx, tz), s }); }
  }
  // ---- the glow lights: every 4 m, alternate sides, from the lanterns' end to the jetty's land end ----
  const lights = [];
  const clear = (x, z) => !blocked(x, z, 0.3) && !signs.some(p => Math.hypot(p.x - x, p.z - z) < 1.2) && !stones.some(q => Math.hypot(q.x - x, q.z - z) < 1.0);
  for (let s = 14.5, i = 0; s < L - 0.5; s += STEP, i++) {
    const [x0, z0] = at(s), [x1, z1] = at(s + 0.5), [tx, tz] = unit(x1 - x0, z1 - z0), side = i % 2 ? 1 : -1;
    const x = x0 - tz * side * SIDE, z = z0 + tx * side * SIDE; if (clear(x, z)) lights.push({ x, z, y: Math.max(mh(x, z), groundAt(x, z)), s, lamp: false });
  }
  for (const q of stones) lights.push({ x: q.x, z: q.z, y: q.y + 0.08, s: q.s, lamp: true });

  // ---- meshes (outdoor only) ----
  const root = new Group(); root.name = 'lakepath';
  const SG = buildSigns(signs, stones); root.add(SG.mesh);
  const LG = buildLights(lights.length); root.add(LG.im);
  const o = new Object3D(), base = new Color(0xbfe4ff), col = new Color();
  lights.forEach((l, i) => { o.position.set(l.x, l.y, l.z); o.rotation.set(0, (i * 1.7) % 3.14, 0); o.scale.setScalar(l.lamp ? 0.85 : 1); o.updateMatrix(); LG.im.setMatrixAt(i, o.matrix); LG.im.setColorAt(i, base); });
  LG.im.instanceMatrix.needsUpdate = true; LG.im.instanceColor.needsUpdate = true; LG.im.computeBoundingSphere();
  scene.add(root); registerOutdoor(root);
  for (const p of signs) colliders.push({ type: 'circle', x: p.x, z: p.z, r: 0.14, lakePath: true });

  // ---- the button (one element: the invite by post (a), or the evening lake at the jetty's end) ----
  const btn = document.createElement('button'); btn.id = 'lpBtn'; btn.style.display = 'none';
  const small = () => innerWidth < 560;
  const restyle = () => { btn.style.cssText = `position:fixed;left:50%;transform:translateX(-50%);top:calc(${small() ? 196 : 84}px + env(safe-area-inset-top));z-index:15;padding:14px 26px;min-height:60px;border-radius:30px;border:3px solid #ffd76a;background:rgba(30,80,150,.94);color:#eaf6ff;font:bold ${small() ? 22 : 28}px ${FONT};cursor:pointer;touch-action:manipulation;box-shadow:0 4px 16px rgba(0,0,0,.5);white-space:nowrap;display:${btn.dataset.k ? 'block' : 'none'}`; };
  document.body.appendChild(btn);
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) btn.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  btn.addEventListener('click', (e) => { e.stopPropagation(); const k = btn.dataset.k; if (k === 'go') { st.visitUsed = true; trailOn('button'); } else if (k === 'evening') evening(); show(null); });
  function show(k) { if ((btn.dataset.k || null) === k) return; if (k) { btn.dataset.k = k; btn.textContent = k === 'go' ? LP.go : LP.evening; btn.setAttribute('aria-label', btn.textContent); } else delete btn.dataset.k; restyle(); }

  const st = { T: 0, trail: false, trailHow: null, trailT: 0, visitUsed: false, inVisit: false, walked: false, arrived: false, arrivals: 0, paid: 0, lastPos: null, evenings: 0, taps: 0, wave: 0, busy: false };
  const questOn = () => { try { return !!window.__game.adventures.state().quest; } catch { return false; } };
  const busy = () => busyClass() || !!(window.__game && window.__game.takeover) || questOn() || !!interiors.active || !player.model.visible;
  function trailOn(how) {
    if (busy() || st.arrived && nearest(player.pos.x, player.pos.z).s > L - 12) return false;
    st.trail = true; st.trailHow = how;
    try { fun.say(new Vector3(player.pos.x, player.pos.y + 2.3, player.pos.z), LP.follow, 3.5, 'lakepath'); } catch { /* ok */ }
    try { fun.sfx.sparkle && fun.sfx.sparkle(); } catch { /* ok */ }
    return true;
  }
  function evening() { st.evenings++; import('./adventure-b3-patronus.js').then(m => m.startFreeLake()).catch(e => console.warn('[lakepath] evening lake failed -', e && e.message || e)); }
  const FX = () => { try { return window.__game.freecast._internal; } catch { return null; } };
  function arrive() {
    st.arrived = true; st.arrivals++; st.trail = false;
    try { fun.toast('🌊', LP.arrived.replace(/\s*🌊$/, ''), 2800); } catch { /* ok */ }
    const fx = FX(); if (fx) for (let i = 0; i < 6; i++) fx.burst(-52 - i * 2.2, -0.6 + (i % 2) * 0.4, -6 - (i % 3) * 3, i % 2 ? 0x9ad8ff : 0xfff6c0, 14, 1.6, 0.9, 0.2, -0.4);
    try { fun.sfx.tada && fun.sfx.tada(); } catch { /* ok */ }
    const H = window.HPWallet; if (H && H.earn('walk-lake', PAY_WALK, { once: true })) st.paid++;
  }
  // taps on a post: a short tap near a board's centre on screen
  const view = document.getElementById('view'); let down = null; const sv = new Vector3();
  if (view) {
    view.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; }, { passive: true });
    view.addEventListener('pointerup', (e) => {
      const d0 = down; down = null; if (!d0 || d0.id !== e.pointerId || st.trail || busy()) return;
      if (Math.hypot(e.clientX - d0.x, e.clientY - d0.y) > 18 || performance.now() - d0.t > 900) return;
      for (const f of SG.faces.flat()) {
        if (Math.hypot(f.x - player.pos.x, f.z - player.pos.z) > 30) continue;
        sv.set(f.x, f.y, f.z).project(camera); if (sv.z >= 1) continue;
        const sx = (sv.x * 0.5 + 0.5) * innerWidth, sy = (-sv.y * 0.5 + 0.5) * innerHeight;
        if (Math.hypot(sx - e.clientX, sy - e.clientY) < 70) { st.taps++; trailOn('post'); return; }
      }
    }, { passive: true });
  }

  function update(dt) {
    st.T += dt; const inside = !!interiors.active, low = tier() === 'low';
    // the lights: a slow twinkle and a wave running down the way every 6 s (HIGH / MEDIUM); brighter at dusk and night
    if (!inside) {
      const tm = env && env.time, k0 = tm === 'night' ? 0.95 : tm === 'dusk' ? 0.85 : 1.1;
      st.wave = ((st.T % 6) / 6) * (L + 30) - 15;
      const ps = st.trail ? nearest(player.pos.x, player.pos.z).s : -99;
      if (!low || st.lowSet !== k0) {
        for (let i = 0; i < lights.length; i++) {
          const l = lights[i]; let k = k0;
          if (!low) { k *= 0.82 + 0.18 * Math.sin(st.T * 1.3 + i * 2.1); k += 1.1 * Math.exp(-(((l.s - st.wave) / 4) ** 2)); if (l.lamp) k += 0.25;
            if (st.trail && l.s > ps && l.s < ps + 24) k += 0.7 + 0.3 * Math.sin(st.T * 6 - l.s); }
          LG.im.setColorAt(i, col.copy(base).multiplyScalar(k));
        }
        LG.im.instanceColor.needsUpdate = true; st.lowSet = low ? k0 : null;
      }
      if (!low) {   // (art director, 2 Dec) cap the near cards' size on screen: shrink within 6 m of the lens
        const cp = camera.position;
        for (let i = 0; i < lights.length; i++) { const l = lights[i], d = Math.hypot(l.x - cp.x, l.y - cp.y, l.z - cp.z), sc = (l.lamp ? 0.85 : 1) * Math.max(0.3, Math.min(1, d / 8));
          if (Math.abs(sc - (l.sc || 0)) < 0.02) continue; l.sc = sc; o.position.set(l.x, l.y, l.z); o.rotation.set(0, (i * 1.7) % 3.14, 0); o.scale.setScalar(sc); o.updateMatrix(); LG.im.setMatrixAt(i, o.matrix); st.mDirty = true; }
        if (st.mDirty) { LG.im.instanceMatrix.needsUpdate = true; st.mDirty = false; }
      }
      SG.mat.emissiveIntensity = tm === 'night' ? 0.5 : tm === 'dusk' ? 0.4 : 0.22;
    }
    const p = player.pos, b = busy(); st.busy = b;
    // teleports end a walk; walking along the way (far from the shore) arms the arrival
    if (st.lastPos && Math.hypot(p.x - st.lastPos.x, p.z - st.lastPos.z) > 6) { st.walked = false; st.trail = false; }
    st.lastPos = { x: p.x, z: p.z };
    if (inside) { show(null); return; }
    const n = nearest(p.x, p.z);
    if (n.d < 8 && n.s < L - 34) st.walked = true;
    const dShore = Math.hypot(p.x - SHORE.x, p.z - SHORE.z);
    if (!st.arrived && st.walked && dShore < SHORE.r && !b) arrive();
    if (st.trail && (n.d > 25 || dShore < SHORE.r)) st.trail = false;
    // the stronger trail: sparkles from Harry's feet towards the way 5 m ahead
    if (st.trail && !b) {
      st.trailT -= dt; const t = at(n.s + 5), dx = t[0] - p.x, dz = t[1] - p.z, d = Math.hypot(dx, dz) || 1, fx = FX();
      if (fx && st.trailT <= 0 && d > 1.2) { st.trailT = low ? 0.16 : 0.08; const k = Math.min(1, (0.8 + Math.random() * Math.min(5, d - 1)) / d);
        fx.emit(p.x + dx * k + (Math.random() - 0.5) * 0.2, p.y + 0.15 + Math.random() * 0.2, p.z + dz * k + (Math.random() - 0.5) * 0.2, dx / d * 0.3, 0.25, dz / d * 0.3, 0.9, 0.22, 0x9ad8ff, 0); }
    }
    // the buttons
    const A = signs[0], dA = Math.hypot(p.x - A.x, p.z - A.z), J = nature.jetty;
    if (dA > 8) { st.inVisit = false; st.visitUsed = false; } else if (dA < NEAR_A) st.inVisit = true;
    const onEnd = p.x <= J.x1 + 3.5 && p.x >= J.x1 - 0.5 && Math.abs(p.z - J.z) <= J.hw + 0.6;
    show(b ? null : onEnd ? 'evening' : (dA < NEAR_A && !st.visitUsed && !st.trail) ? 'go' : null);
  }
  addEventListener('resize', restyle);

  const api = {
    state: () => ({ signs: signs.map(s => ({ id: s.id, x: s.x, z: s.z, boards: s.boards.map(b => b.k) })), stones: stones.length, lights: lights.length, tris: SG.tris + LG.tris, wayLength: +L.toFixed(1),
      trail: st.trail, trailHow: st.trailHow, btn: btn.dataset.k || null, walked: st.walked, arrived: st.arrived, arrivals: st.arrivals, paid: st.paid, evenings: st.evenings, taps: st.taps,
      busy: st.busy, tier: tier(), wave: +st.wave.toFixed(1), coinKey: !!(window.HPWallet && window.HPWallet.has('walk-lake')) }),
    signs: () => SG.faces,   // per post, per board: centre, pointing direction, front normal
    way: () => way.filter((_, i) => i % 3 === 0 || i === way.length - 1).map(([x, z]) => [+x.toFixed(2), +z.toFixed(2)]),
    trail: (on = true) => (on ? trailOn('debug') : (st.trail = false)),
    resetSession: () => { st.arrived = false; st.walked = false; return true; },
    group: root,
  };
  return { update, api };
}
