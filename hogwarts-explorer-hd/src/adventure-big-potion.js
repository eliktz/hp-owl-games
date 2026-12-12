// Long quest I: "שיעור שיקויים" (Potions class with Snape). briefs/2026-12-12-quest-i-decisions.md. The game's own Snape (the
// potions station figure of lessons.js, room-local (-2.6, -7.2) in the dungeon; roaming teachers rest during adventures, so
// he is the only one) watches Harry brew a cheerful "שיקוי נצנצים" at the quest's own desk and cauldron in front of him:
// 1 the jars from the recipe (shape + lid; one high: Accio), 2 fresh leaves at the glasshouse (an automatic trip outside and
// back), 3 the measuring vials in order, 4 Incendio at the burner + the thermometer, 5 the recipe rows (colour x count),
// 6 Wingardium Leviosa at the ladle + the stirring line, 7 the colour check (mixing drops), 8 bottling (how many vials) and
// the finale (the wilted flower stands up and glitters). No timer, no fail: a mistake is a small grey puff and a second try.
// This module: data + the router + the kit (the dungeon desk, the brew, the effects). Steps in -a/-b/-c/-d.js, panels in
// -ui.js / -ui2.js, 2D art in -art.js, meshes in -build.js, every Hebrew line in -words.js. Debug: __adv._ctx._party.
import { Vector3, Group } from 'three';
import { TITLE, INTRO, STEPS, WHO, GO, HOUSES, T } from './adventure-big-potion-words.js';
import { closePanel } from './adventure-big-party-ui.js';
import { drawCard, drawKeep, bpoCss, strip } from './adventure-big-potion-ui.js';
import { buildWork, buildBrew, cards, CA, BURNER, ST, YST } from './adventure-big-potion-build.js';
import { CELL } from './adventure-big-potion-art.js';
import { makeFit } from './adventure-big-xmas-fit.js';
import { makeA } from './adventure-big-potion-a.js';
import { makeB } from './adventure-big-potion-b.js';
import { makeC } from './adventure-big-potion-c.js';
import { makeD } from './adventure-big-potion-d.js';

export const BIG_POTION = {
  id: 'big-potion', book: 'big', long: true, open: true, title: TITLE, ico: '🧪', col: '#1e4a3a', col2: '#c8f0a0', helper: { ico: '🧪', name: 'פרופסור סנייפ' },
  confetti: ['🧪', '✨', '🌼', '⭐'],
  intro: INTRO,
  steps: STEPS.map(([line, hints]) => ({ line, hints })),
  create: (ctx) => potionScene(ctx),
  art: drawCard,
  keep: drawKeep,
};
const LIVE = { K: null };
BIG_POTION.steps.forEach((st, i) => Object.defineProperty(st, 'spell', { get: () => { const K = LIVE.K; return K && K.active && K.ctx.step === i ? K.spell : null; }, enumerable: true }));
export const houseKey = () => { try { return window.__game.delight.sorting.house() || null; } catch { return null; } };
export const house = () => HOUSES[houseKey()] || HOUSES.gryf;
// the brew's colour as each step starts (water until the recipe goes in; then purple; gold for the bottling)
export const WATER = 0x5a8ab8, PURPLE = 0x9a50e8, GOLD = 0xffc030;
const BREW0 = [WATER, WATER, WATER, WATER, WATER, PURPLE, PURPLE, GOLD];
export const DUNVIEW = { pad: { pitch: 0.58, dist: 4.4, side: 0.3 }, phone: { pitch: 0.58, dist: 5.6, side: 0.06 } };
function dispose(o) { o.traverse((q) => { if (!q.isMesh && !q.isPoints) return; try { q.geometry.dispose(); const m = q.material; if (m && m.map && !m.map.userData.keep) m.map.dispose(); if (m && m.dispose) m.dispose(); } catch { /* ok */ } }); }
const NFX = 17;   // the effect cards: 0 the flame, 1..6 bubbles, 7..10 puffs, 11..16 stars

function potionScene(ctx) {
  const { interiors, player } = ctx;
  const done0 = {};
  const K = {
    ctx, interiors, player, WHO, active: false, spell: null, dbg: {}, cur: { room: null, step: -1, g: null }, assist: 0, assistT: 0, cols: [], away: 0,
    lv: () => ctx.level,
    say: (t, sec = 3.5) => ctx.say(t, WHO, sec),
    done: (i) => { if (done0[i] || ctx.step !== i) return; done0[i] = 1; K.assist = 0; ctx.done(i); },
    cp: (d) => ctx.checkpoint(d),
    out: () => !interiors.active && !!player.model && player.model.visible !== false,
    inRoom: (id) => (id === 'out' ? K.out() && Math.hypot(player.pos.x - YST.x, player.pos.z - YST.z) < 20 : interiors.active === id && !!(interiors.room && interiors.room.group)),
    Y: () => (interiors.active && interiors.room && interiors.room.group ? interiors.room.group.position.y : 0),
    hAt: (x, z) => { try { return player.heightAt(x, z); } catch { return 0; } },
    R: () => Math.max(40, Math.min(innerWidth, innerHeight) * 0.07),
    phone: () => innerWidth / Math.max(1, innerHeight) < 0.8,
    W: (x, y, z, out = new Vector3()) => out.set(x, (interiors.active ? K.Y() : K.hAt(x, z)) + y, z),
    near(v, x, y) { const s = ctx.screen(v); return s.on ? Math.hypot(s.x - x, s.y - y) : 1e9; },
    pick(pts, x, y, r = K.R()) { let b = -1, bd = r; pts.forEach((v, i) => { if (!v) return; const d = K.near(v, x, y); if (d < bd) { bd = d; b = i; } }); return b; },
    view(sx, sz, tx, tz, opt = DUNVIEW) {
      try {
        const ph = K.phone(), o = (ph ? opt.phone : opt.pad) || {}, C = player.cam;
        if (sx != null) player.teleport(sx, sz); else { sx = player.pos.x; sz = player.pos.z; }
        const yaw = Math.atan2(tx - sx, tz - sz);
        player.yaw = yaw; if (player.model) player.model.rotation.y = yaw;
        if (C) { C.yaw = yaw + Math.PI + (o.side ?? (ph ? 0.12 : 0.3)); C.pitch = o.pitch ?? 0.25; C.dist = o.dist ?? (ph ? 5.6 : 5.0); C.userControlled = false; C.idle = 0; }
        if (K.fit) K.fit.start();
      } catch { /* ok */ }
    },
    desk() { K.view(ST.x, ST.z, ST.x, CA.z); },
    targets: [],
    fi: () => { try { return window.__game.freecast._internal; } catch { return null; } },
    onWheel(k) { const e = document.querySelector('#fcWheel .sp'); if (!e) { const F = K.fi(); return !!(F && F.SP && F.SP[k]); } return !!document.querySelector('#fcWheel .sp[data-k="' + k + '"]'); },
    addTarget(t) { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) { FI.TARGETS.push(t); K.targets.push(t); } return t; },
    dropTargets() { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) for (const t of K.targets) { const i = FI.TARGETS.indexOf(t); if (i >= 0) FI.TARGETS.splice(i, 1); } K.targets.length = 0; },
    soon(ok, fn, n = 0) { if (!K.active) return; if (ok()) { try { fn(); } catch (e) { console.warn('[big-potion] soon -', e && e.message || e); } return; } if (n < 200) setTimeout(() => K.soon(ok, fn, n + 1), 250); },
    later(ms, fn) { const st = ctx.step; setTimeout(() => { if (K.active && ctx.step === st) { try { fn(); } catch (e) { console.warn('[big-potion] later -', e && e.message || e); } } }, ms); },
    sfx(k, ...a) { try { window.HPFun.sfx[k](...a); } catch { /* no audio */ } },
    burst(v, col = 0xffe07a, n = 18) { ctx.burst(v.x, v.y, v.z, col, n, 2, 0.9, 0.22, -0.6); },
    col(list) { const C = player.colliders; if (!Array.isArray(C)) return; for (const c of list) { C.push(c); K.cols.push(c); } },
    trip(room) {
      if (room === 'out') { if (interiors.active) interiors.exit(); K.soon(() => K.out(), () => { try { player.teleport(YST.x, YST.z); } catch { /* ok */ } }); }
      else if (interiors.active !== room) interiors.enter(room);
    },
    // the brew and its effects (the dungeon steps): boil 0 still / 1 simmer / 2 too hot; flame on the burner
    B: { brew: null, fx: null, boil: 0, flame: false, puffs: [], stars: [], swirl: 0, hex: WATER },
    setBrew(h, now = false) { K.B.hex = h; if (K.B.brew) K.B.brew.userData.set(h, now); },
    puff(grey = false, hex = 0xffffff) { const P = K.B.puffs; P.push({ t: 0, grey, hex, i: 7 + (P.n = ((P.n || 0) + 1) % 4) }); if (P.length > 4) P.shift(); K.sfx(grey ? 'poof' : 'pop'); },
    starsUp(hex) { for (let i = 0; i < 6; i++) K.B.stars.push({ t: -i * 0.15, i: 11 + i, hex }); },
    brewW: (o = new Vector3()) => K.W(CA.x, CA.y + 0.1, CA.z, o),
    v1: new Vector3(), v2: new Vector3(),
  };
  const mods = [...makeA(K), ...makeB(K), ...makeC(K), ...makeD(K)];
  K.fit = makeFit(K); K.fitPts = () => { const m = M(ctx.step); return m && m.pts && K.cur.room ? m.pts() : null; };
  K.dbg.brewW = () => (K.B.brew ? K.brewW(new Vector3()) : null);
  ctx._potion = K.dbg; ctx._party = K.dbg;   // (the long-quest test lib reads ctx._party)
  LIVE.K = K;
  const M = (i) => mods[i] || null;
  const key = () => interiors.active || 'out';
  // the desk, the cauldron, the brew and the effect cards: built under the step's group in the dungeon
  K.base = (g) => {
    g.add(buildWork()); const b = buildBrew(BREW0[ctx.step] ?? WATER); K.B.brew = b; g.add(b); K.B.hex = b.userData.hex();
    const items = []; for (let i = 0; i < NFX; i++) items.push({ x: CA.x, y: CA.y, z: CA.z, w: 0.2, h: 0.2, yaw: 0, flat: false, cell: i === 0 ? CELL.flame : i < 7 ? CELL.bubble : i < 11 ? CELL.cloud : CELL.star });
    Object.assign(items[0], { x: BURNER.x, y: BURNER.y + 0.02, z: BURNER.z, w: 0.42, h: 0.5 });
    K.B.fx = cards(items, 'bpo-fx', { depthWrite: false, order: 4 }); g.add(K.B.fx); K.B.puffs = []; K.B.stars = [];
    K.col([{ type: 'circle', x: CA.x, z: CA.z, r: 0.9 }, { type: 'box', x: -3.15, z: -4.25, hw: 0.85, hd: 0.45, angle: 0 }, { type: 'box', x: -4.75, z: -5.1, hw: 1.3, hd: 0.3, angle: -0.45 }]);
  };
  const face = (U, i) => { const c = ctx.camera.position, it = U.items[i]; it.yaw = Math.atan2(c.x - it.x, c.z - (it.z)); };
  function fxTick(dt) {
    const B = K.B; if (!B.fx || !B.brew) return; const U = B.fx.userData, t = performance.now() / 1000;
    B.brew.userData.tick(dt, B.boil, t);
    { const c = ctx.camera.position, dx = c.x - BURNER.x, dz = c.z - BURNER.z, d = Math.hypot(dx, dz) || 1, it = U.items[0];   // (the flame stands on the camera's side of the burner: it licks out under the bowl)
      Object.assign(it, { x: BURNER.x + dx / d * 0.55, y: BURNER.y + 0.05, z: BURNER.z + dz / d * 0.55, w: 0.62, h: 0.6 }); }
    face(U, 0); U.pose(0, { s: B.flame ? 0.85 + Math.sin(t * 13) * 0.12 : 0 });
    for (let i = 1; i < 7; i++) { const it = U.items[i], ph = (t * (0.7 + B.boil * 0.9) + i * 0.37) % 1, a = i * 1.9 + B.swirl;
      Object.assign(it, { x: CA.x + Math.cos(a) * 0.28 * (i % 3 ? 1 : 0.5), y: CA.y + ph * 0.35, z: CA.z + Math.sin(a) * 0.28 * (i % 3 ? 1 : 0.5), w: 0.13, h: 0.13 }); face(U, i);
      U.pose(i, { s: B.boil > 0 ? Math.sin(ph * Math.PI) * (B.boil > 1 ? 1.4 : 1) : 0 }); const c = B.brew.material.color; U.tintRGB(i, 0.6 + c.r * 0.6, 0.6 + c.g * 0.6, 0.6 + c.b * 0.6); }
    for (let i = 7; i < 17; i++) U.pose(i, { s: 0 });
    for (const p of B.puffs) { p.t += dt / 1.3; if (p.t > 1) continue; const it = U.items[p.i]; Object.assign(it, { x: CA.x, y: CA.y + 0.15 + p.t * 0.9, z: CA.z, w: 0.7, h: 0.7 }); face(U, p.i);
      U.pose(p.i, { s: (0.4 + p.t) * (1 - p.t * 0.6) }); if (p.grey) U.tintRGB(p.i, 0.62, 0.62, 0.66); else U.tintRGB(p.i, ((p.hex >> 16) & 255) / 255 * 0.5 + 0.5, ((p.hex >> 8) & 255) / 255 * 0.5 + 0.5, (p.hex & 255) / 255 * 0.5 + 0.5); }
    B.puffs = B.puffs.filter(p => p.t <= 1);
    for (const p of B.stars) { p.t += dt / 1.6; if (p.t < 0 || p.t > 1) continue; const it = U.items[p.i], a = p.i * 1.3; Object.assign(it, { x: CA.x + Math.cos(a) * p.t * 0.9, y: CA.y + 0.2 + p.t * 1.6, z: CA.z + Math.sin(a) * p.t * 0.9, w: 0.32, h: 0.32 }); face(U, p.i); U.pose(p.i, { s: 1 - p.t * 0.5 }); U.tintRGB(p.i, ((p.hex >> 16) & 255) / 255, ((p.hex >> 8) & 255) / 255, (p.hex & 255) / 255); }
    B.stars = B.stars.filter(p => p.t <= 1);
    B.swirl += dt * (B.spin || 0); if (B.spin) B.spin *= Math.max(0, 1 - dt * 1.2);
  }
  function leave() {
    const c = K.cur, m = M(c.step);
    if (c.room) { try { if (m) m.leave(); } catch (e) { console.warn('[big-potion] leave -', e && e.message || e); } }
    if (c.g) { if (c.g.parent) c.g.parent.remove(c.g); dispose(c.g); }
    const C = player.colliders; if (Array.isArray(C)) for (const q of K.cols) { const i = C.indexOf(q); if (i >= 0) C.splice(i, 1); }
    if (K.fit) K.fit.reset();
    K.cols.length = 0; c.room = null; c.g = null; c.step = -1; K.B.brew = null; K.B.fx = null;
  }
  function watch() {
    const st = ctx.step, m = M(st), want = K.active && m && K.inRoom(m.room);
    if (want && (K.cur.room !== key() || K.cur.step !== st)) {
      leave(); K.cur.room = key(); K.cur.step = st;
      const g = new Group(); g.name = 'bpo-root'; (m.room === 'out' ? ctx.scene : interiors.room.group).add(g); K.cur.g = g;
      try { if (m.room !== 'out') K.base(g); m.enter(g); } catch (e) { console.warn('[big-potion] enter -', e && e.message || e); }
    } else if (!want && K.cur.room) leave();
  }
  // free play that rests: in the dungeon the prompts, door / map buttons (CSS on bpoRoom), coins / toys (boStreet) and the
  // free-play hat (bsHatOff); at the glasshouse the prompts (bpoYard) and coins / toys (boStreet)
  function places() {
    const b = document.body.classList, m = M(ctx.step), r = m && m.room;
    const room = K.active && interiors.active === 'dungeon' && r === 'dungeon', yard = K.active && r === 'out' && K.inRoom('out');
    if (b.contains('bpoRoom') !== room) { b.toggle('bpoRoom', room); b.toggle('boStreet', room); b.toggle('bsHatOff', room); }
    if (b.contains('bpoYard') !== yard) { b.toggle('bpoYard', yard); b.toggle('boStreet', yard); }
  }
  function autoTrip(m) { K.later(1400, () => { if (!K.inRoom(m.room)) { K.say(m.room === 'out' ? T.travelOut : T.travel, 3); K.later(1300, () => { if (!K.inRoom(m.room)) K.trip(m.room); }); } }); }
  return {
    begin(step, resumed, cp) {
      K.active = true; K.spell = null; K.assist = 0; K.away = 0; if (K.cur.room) leave();
      try { bpoCss(); document.body.classList.add('bpoHigh'); } catch { /* ok */ }
      strip(null); closePanel(); K.B.flame = step >= 4; K.B.boil = step >= 4 ? 1 : 0; K.B.spin = 0;
      const m = M(step); if (!m) return;
      try { m.begin(resumed, cp || null); } catch (e) { console.warn('[big-potion] begin -', e && e.message || e); }
      autoTrip(m);
    },
    update(dt, step) {
      watch(); places(); K.fit.tick(dt);
      const m = M(step); if (!m) return;
      if (K.active && !K.inRoom(m.room)) { K.away += dt; if (K.away > 7) { K.away = 0; K.say(GO(m.room), 3); K.trip(m.room); } } else K.away = 0;
      try { if (K.cur.room) { m.tick(dt); fxTick(dt); } } catch (e) { if (!K.err) { K.err = 1; console.warn('[big-potion] tick -', e && e.message || e); } }
      if (K.assist && K.cur.room) { K.assistT -= dt; if (K.assistT <= 0) { K.assistT = 1.4; let more = false; try { more = m.next(); } catch { more = false; } if (!more) K.assist = 0; } }
    },
    goal(step, out) { const m = M(step); if (!m || !K.inRoom(m.room)) return null; return m.goal ? m.goal(out) : null; },
    tap(x, y, step) { const m = M(step); if (!m || !K.cur.room || !m.tap) return false; return m.tap(x, y); },
    glow(step, on) { const m = M(step); if (m && m.glow) m.glow(!!on); },
    together(step, fast) {
      const m = M(step); if (!m) return;
      if (fast) { try { if (m.fast) m.fast(); } catch { /* ok */ } closePanel(); strip(null); K.done(step); return; }
      if (!K.inRoom(m.room)) K.trip(m.room);
      K.soon(() => !!K.cur.room && K.cur.step === step, () => { K.assist = 1; K.assistT = 1.0; });
    },
    hintText(step, n) { const m = M(step); return m && n === 3 && m.hint3 ? m.hint3() : null; },
    lineText(step) { const m = M(step); if (!m) return null; if (!K.inRoom(m.room)) return GO(m.room); return m.line ? m.line() : null; },
    end(finished) {
      K.active = false; const b = document.body.classList; b.remove('bpoHigh');
      if (b.contains('bpoRoom')) b.remove('bpoRoom', 'boStreet', 'bsHatOff'); if (b.contains('bpoYard')) b.remove('bpoYard', 'boStreet');
      leave(); closePanel(); strip(null); K.dropTargets();
      for (const m of mods) { try { if (m.end) m.end(finished); } catch { /* ok */ } }
    },
    state() {
      const o = { room: interiors.active || 'out', inStep: K.cur.room ? K.cur.step : -1, assist: K.assist, house: houseKey(), cls: ['bpoRoom', 'bpoYard', 'bpoHigh'].filter(c => document.body.classList.contains(c)), fit: K.fit.state(), brew: K.B.hex, boil: K.B.boil, flame: K.B.flame };
      const m = M(ctx.step); if (m && m.state) { try { o.step = m.state(); } catch { o.step = null; } }
      try { const g = K.cur.g; let n = 0, t = 0; if (g) g.traverse(q => { if (!q.isMesh && !q.isPoints) return; let v = true; for (let p = q; p; p = p.parent) if (p.visible === false) v = false; if (!v || (q.isInstancedMesh && q.count === 0)) return; n++; if (q.isPoints) return; const gg = q.geometry, per = (gg.index ? gg.index.count : gg.attributes.position.count) / 3; t += q.isInstancedMesh ? per * q.count : per; }); o.own = { draws: n, tris: Math.round(t) }; } catch { /* ok */ }
      return o;
    },
  };
}
