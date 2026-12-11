// Long quest H: "השרביט והרכבת" (the wand and the train), helper Hedwig in her cage on Harry's trolley (quest C's owl figure).
// briefs/2026-12-11-quest-h-decisions.md. Four quest-only rooms built in code and registered in BUILDERS by their own modules
// (never on the map, never Floo targets): the shopping street `bhalley` (1 the school list by the shop signs, 2 the bank's
// counter: an exact price in the quest's own coins), the wand shop `bhwand` (3 the wand chooses: deduction from clues, mishaps
// only to things, 4 the lamps' order, then Lumos at the lamp over the door), the station `bhplat` (5 the hidden wall between
// 9 and 10, 6 the ticket's carriage door + Wingardium Leviosa at the trunk), the carriage `bhcar` (7 sharing sweets fairly,
// 8 the journey cards in order, Lumos at the lantern, the finale). Travel between rooms is automatic (a fade and a line); on
// ⏸ / leave / the end the player goes back where the quest started. Steps in -a/-b/-c/-d.js; debug __adv._ctx._party.
import { Vector3, Group, Color } from 'three';
import { TITLE, INTRO, STEPS, WHO, T, HOUSES } from './adventure-big-train-words.js';
import { closePanel } from './adventure-big-party-ui.js';
import { drawCard, drawKeep, bhtCss, strip } from './adventure-big-train-ui.js';
import { makeFit } from './adventure-big-xmas-fit.js';
import { LIVE as ROOMLV } from './adventure-big-train-alley.js';
import './adventure-big-train-rooms.js';
import './adventure-big-train-station.js';
import { makeA } from './adventure-big-train-a.js';
import { makeB } from './adventure-big-train-b.js';
import { makeC } from './adventure-big-train-c.js';
import { makeD } from './adventure-big-train-d.js';

export const BIG_TRAIN = {
  id: 'big-train', book: 'big', long: true, open: true, title: TITLE, ico: '🚂', col: '#7a1418', col2: '#e8c050', helper: { ico: '🦉', name: 'הדוויג' },
  confetti: ['🚂', '🪄', '✨', '🏰'],
  intro: INTRO,
  steps: STEPS.map(([line, hints]) => ({ line, hints })),
  create: (ctx) => trainScene(ctx),
  art: drawCard,
  keep: drawKeep,
};
export const MINE = ['bhalley', 'bhwand', 'bhplat', 'bhcar'];
const LIVE = { K: null };
BIG_TRAIN.steps.forEach((st, i) => Object.defineProperty(st, 'spell', { get: () => { const K = LIVE.K; return K && K.active && K.ctx.step === i ? K.spell : null; }, enumerable: true }));
export const houseKey = () => { try { return window.__game.delight.sorting.house() || null; } catch { return null; } };
export const house = () => HOUSES[houseKey()] || HOUSES.gryf;
// the rooms' light: [background, fog, fog density, ambient colour, ambient, hemi sky, hemi ground, hemi]
const LOOK = { bhalley: [0x9ccaf0, 0xcfe0f0, 0.006, 0xfff0d8, 1.25, 0xcfe4ff, 0x8a7a60, 1.0], bhwand: [0x1a1208, 0x2a1e10, 0.01, 0xffd8a0, 1.1, 0xffe0b0, 0x6a4a28, 0.85],
  bhplat: [0x8aa0b8, 0xb8c8d8, 0.008, 0xe8f0ff, 1.15, 0xd8e6f8, 0x5a5a64, 0.95], bhcar: [0x2a1e18, 0x2a1e18, 0.004, 0xffe0c0, 1.2, 0xfff0d8, 0x6a3a2a, 0.9] };
const FROM_KEY = 'hpTrainFrom1';
function dispose(o) { o.traverse((q) => { if (!q.isMesh && !q.isPoints) return; if (q.userData.sharedGeo) return; try { q.geometry.dispose(); const m = q.material; if (m && m.map && !m.map.userData.keep) m.map.dispose(); if (m && m.dispose) m.dispose(); } catch { /* ok */ } }); }

function trainScene(ctx) {
  const { interiors, player, scene } = ctx;
  const done0 = {};
  const K = {
    ctx, interiors, player, WHO, active: false, spell: null, dbg: {}, cur: { room: null, step: -1, g: null }, assist: 0, assistT: 0, cols: [], tripT: 0, away: 0,
    lv: () => ctx.level,
    say: (t, sec = 3.5, who = WHO) => ctx.say(t, who, sec),
    done: (i) => { if (done0[i] || ctx.step !== i) return; done0[i] = 1; K.assist = 0; ctx.done(i); },
    cp: (d) => ctx.checkpoint(d),
    inRoom: (id) => interiors.active === id && !!(interiors.room && interiors.room.group),
    Y: () => (interiors.room && interiors.room.group ? interiors.room.group.position.y : -200),
    R: () => Math.max(40, Math.min(innerWidth, innerHeight) * 0.07),
    phone: () => innerWidth / Math.max(1, innerHeight) < 0.8,
    W: (x, y, z, out = new Vector3()) => out.set(x, K.Y() + y, z),
    near(v, x, y) { const s = ctx.screen(v); return s.on ? Math.hypot(s.x - x, s.y - y) : 1e9; },
    pick(pts, x, y, r = K.R()) { let b = -1, bd = r; pts.forEach((v, i) => { if (!v) return; const d = K.near(v, x, y); if (d < bd) { bd = d; b = i; } }); return b; },
    view(sx, sz, tx, tz, opt = {}) {
      try {
        const ph = K.phone(), o = (ph ? opt.phone : opt.pad) || {}, C = player.cam;
        if (sx != null) player.teleport(sx, sz); else { sx = player.pos.x; sz = player.pos.z; }
        const yaw = Math.atan2(tx - sx, tz - sz);
        player.yaw = yaw; if (player.model) player.model.rotation.y = yaw;
        if (C) { C.yaw = yaw + Math.PI + (o.side ?? (ph ? 0.12 : 0.3)); C.pitch = o.pitch ?? 0.25; C.dist = o.dist ?? (ph ? 5.6 : 5.0); C.userControlled = false; C.idle = 0; }
        if (K.fit) K.fit.start();
      } catch { /* ok */ }
    },
    targets: [],
    fi: () => { try { return window.__game.freecast._internal; } catch { return null; } },
    onWheel(k) { const e = document.querySelector('#fcWheel .sp'); if (!e) { const F = K.fi(); return !!(F && F.SP && F.SP[k]); } return !!document.querySelector('#fcWheel .sp[data-k="' + k + '"]'); },
    addTarget(t) { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) { FI.TARGETS.push(t); K.targets.push(t); } return t; },
    dropTargets() { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) for (const t of K.targets) { const i = FI.TARGETS.indexOf(t); if (i >= 0) FI.TARGETS.splice(i, 1); } K.targets.length = 0; },
    lumosOn() { try { return K.fi().SP.lumos.isOn(); } catch { return false; } },
    soon(ok, fn, n = 0) { if (!K.active) return; if (ok()) { try { fn(); } catch (e) { console.warn('[big-train] soon -', e && e.message || e); } return; } if (n < 200) setTimeout(() => K.soon(ok, fn, n + 1), 250); },
    later(ms, fn) { const st = ctx.step; setTimeout(() => { if (K.active && ctx.step === st) { try { fn(); } catch (e) { console.warn('[big-train] later -', e && e.message || e); } } }, ms); },
    sfx(k, ...a) { try { window.HPFun.sfx[k](...a); } catch { /* no audio */ } },
    burst(v, col = 0xffe07a, n = 18) { ctx.burst(v.x, v.y, v.z, col, n, 2, 0.9, 0.22, -0.6); },
    col(list) { const C = player.colliders; if (!Array.isArray(C)) return; for (const c of list) { C.push(c); K.cols.push(c); } },
    // Harry's trolley rolls just in front of him (room-local x / z = world x / z: the rooms sit at x 0, z 0)
    follow(m, dt, d = 1.05) { const yaw = player.yaw, tx = player.pos.x + Math.sin(yaw) * d, tz = player.pos.z + Math.cos(yaw) * d, k = Math.min(1, dt * 8); m.position.x += (tx - m.position.x) * k; m.position.z += (tz - m.position.z) * k; let a = yaw - m.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); m.rotation.y += a * k; },
    snap(m, d = 1.05) { m.position.set(player.pos.x + Math.sin(player.yaw) * d, 0, player.pos.z + Math.cos(player.yaw) * d); m.rotation.y = player.yaw; },
    fade(on) { let f = document.getElementById('bhtFade'); if (!f) { f = document.createElement('div'); f.id = 'bhtFade'; f.style.cssText = 'position:fixed;inset:0;z-index:15;pointer-events:none;background:#fff8e8;opacity:0;transition:opacity .45s'; document.body.appendChild(f); } f.style.opacity = on ? '0.92' : '0'; },
    trip(room) {
      if (K.tripT > 0 || K.inRoom(room)) return; K.tripT = 4;
      if (!MINE.includes(interiors.active)) { try { localStorage.setItem(FROM_KEY, JSON.stringify({ room: interiors.active || null, x: player.pos.x, z: player.pos.z })); } catch { /* ok */ } }
      K.fade(true); K.sfx('whoosh'); setTimeout(() => { if (K.active) interiors.enter(room); K.soon(() => K.inRoom(room), () => { K.fade(false); K.tripT = 0; }); }, 500);
    },
    v1: new Vector3(), v2: new Vector3(),
  };
  ROOMLV.lv = () => ctx.level;
  const mods = [...makeA(K), ...makeB(K), ...makeC(K), ...makeD(K)];
  K.fit = makeFit(K); K.fitPts = () => { const m = M(ctx.step); return m && m.pts && K.cur.room ? m.pts() : null; };
  ctx._train = K.dbg; ctx._party = K.dbg;   // (the long-quest test lib reads ctx._party)
  LIVE.K = K;
  const M = (i) => mods[i] || null;
  let lights = null;
  function light(room) {
    const L = LOOK[room]; if (!L) return;
    if (!lights) { lights = {}; scene.traverse((o) => { if (o.isAmbientLight && !lights.amb) lights.amb = o; if (o.isHemisphereLight && !lights.hemi) lights.hemi = o; }); }
    scene.background = new Color(L[0]); if (scene.fog) { scene.fog.color = new Color(L[1]); scene.fog.density = L[2]; }
    if (lights.amb) { lights.amb.color.setHex(L[3]); lights.amb.intensity = L[4]; }
    if (lights.hemi) { lights.hemi.color.setHex(L[5]); lights.hemi.groundColor.setHex(L[6]); lights.hemi.intensity = L[7]; }
  }
  function leave() {
    const c = K.cur, m = M(c.step);
    if (c.room) { try { if (m) m.leave(); } catch (e) { console.warn('[big-train] leave -', e && e.message || e); } }
    if (c.g) { if (c.g.parent) c.g.parent.remove(c.g); dispose(c.g); }
    const C = player.colliders; if (Array.isArray(C)) for (const q of K.cols) { const i = C.indexOf(q); if (i >= 0) C.splice(i, 1); }
    if (K.fit) K.fit.reset();
    K.cols.length = 0; c.room = null; c.g = null; c.step = -1;
  }
  function watch() {
    const st = ctx.step, m = M(st), want = K.active && m && K.inRoom(m.room);
    if (want && (K.cur.room !== interiors.active || K.cur.step !== st)) {
      leave(); K.cur.room = interiors.active; K.cur.step = st; light(m.room);
      const g = new Group(); g.name = 'bht-root'; interiors.room.group.add(g); K.cur.g = g;
      try { m.enter(g); } catch (e) { console.warn('[big-train] enter -', e && e.message || e); }
    } else if (!want && K.cur.room) leave();
  }
  function places() {
    const b = document.body.classList, on = K.active && MINE.includes(interiors.active), hat = K.active;   // (the hat's world bubbles share FLOOR_Y with the quest rooms: it rests for the whole run)
    if (b.contains('bhtRoom') !== on) { b.toggle('bhtRoom', on); b.toggle('boStreet', on); }
    if (hat && !b.contains('bsHatOff')) { b.add('bsHatOff'); K.hatOff = 1; } else if (!hat && K.hatOff) { b.remove('bsHatOff'); K.hatOff = 0; }
  }
  function autoTrip(m) { K.later(1200, () => { if (!K.inRoom(m.room)) { K.say(T.travel[m.room] || T.back, 3); K.later(1200, () => K.trip(m.room)); } }); }
  function goHome() {
    let f = null; try { f = JSON.parse(localStorage.getItem(FROM_KEY) || 'null'); } catch { f = null; }
    if (MINE.includes(interiors.active)) { interiors.exit(); if (f && f.room && !MINE.includes(f.room)) { interiors.enter(f.room); } else if (f && !f.room) { try { player.teleport(f.x, f.z); } catch { /* ok */ } } }
    K.fade(false); K.tripT = 0;
  }
  return {
    begin(step, resumed, cp) {
      K.active = true; K.spell = null; K.assist = 0; K.away = 0; if (K.cur.room) leave();
      try { bhtCss(); document.body.classList.add('bhtHigh'); } catch { /* ok */ }
      strip(null); closePanel();
      const m = M(step); if (!m) return;
      try { m.begin(resumed, cp || null); } catch (e) { console.warn('[big-train] begin -', e && e.message || e); }
      autoTrip(m);
    },
    update(dt, step) {
      if (K.tripT > 0) K.tripT -= dt;
      watch(); places(); K.fit.tick(dt);
      const m = M(step); if (!m) return;
      if (K.active && !K.inRoom(m.room) && K.tripT <= 0) { K.away += dt; if (K.away > 6) { K.away = 0; K.say(T.travel[m.room] || T.back, 3); K.trip(m.room); } } else K.away = 0;
      try { if (K.cur.room) m.tick(dt); } catch (e) { if (!K.err) { K.err = 1; console.warn('[big-train] tick -', e && e.message || e); } }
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
    lineText(step) { const m = M(step); return m && m.line ? m.line() : null; },
    end(finished) {
      K.active = false; const b = document.body.classList; b.remove('bhtHigh');
      if (b.contains('bhtRoom')) b.remove('bhtRoom', 'boStreet'); if (K.hatOff) { b.remove('bsHatOff'); K.hatOff = 0; }
      leave(); closePanel(); strip(null); K.dropTargets();
      for (const m of mods) { try { if (m.end) m.end(finished); } catch { /* ok */ } }
      try { goHome(); } catch (e) { console.warn('[big-train] home -', e && e.message || e); }
    },
    state() {
      const o = { room: interiors.active || 'out', inStep: K.cur.room ? K.cur.step : -1, assist: K.assist, house: houseKey(), cls: ['bhtRoom', 'bhtHigh'].filter(c => document.body.classList.contains(c)), fit: K.fit.state() };
      const m = M(ctx.step); if (m && m.state) { try { o.step = m.state(); } catch { o.step = null; } }
      try { const g = interiors.room && MINE.includes(interiors.active) ? interiors.room.group : null; let n = 0, t = 0; if (g) g.traverse(q => { if (!q.isMesh && !q.isPoints) return; let v = true; for (let p = q; p; p = p.parent) if (p.visible === false) v = false; if (!v || (q.isInstancedMesh && q.count === 0)) return; n++; if (q.isPoints) return; const gg = q.geometry, per = (gg.index ? gg.index.count : gg.attributes.position.count) / 3; t += q.isInstancedMesh ? per * q.count : per; }); o.own = { draws: n, tris: Math.round(t) }; } catch { /* ok */ }
      return o;
    },
  };
}
