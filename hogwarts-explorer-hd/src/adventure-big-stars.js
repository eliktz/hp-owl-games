// Long quest M: "לילה במגדל האסטרונומיה" (Astronomy). briefs/2026-12-23-quest-m-decisions.md
// Helper: the professor speaks in the hint bubble ("🔭 פרופסור סיניסטרה"); no teacher figure is built. Every step happens on
// the quest's own tower top `bsktower` (code-built, never on the map), at the north parapet under the night sky: 1 the
// lanterns, 2 the first Lumos and three lanterns raised to their heights, 3 new stars to their chart boxes, 4 joining
// the numbered stars, 5 the star chart's order, 6 the twin picture, 7 counting in the telescope, 8 the sleeping star, the
// wish and the shooting star. The companion (our own smiling little star) hovers beside the wall. Travel is automatic
// (a short fade). ⏸ / leave / the end bring Harry
// back where he was. This module: data + the router. Steps in -a/-b/-c/-d.js; debug _party. Built on quest K's pattern.
import { Vector3, Group, Color } from 'three';
import { TITLE, INTRO, STEPS, WHO, T, HOUSES } from './adventure-big-stars-words.js';
import { closePanel } from './adventure-big-party-ui.js';
import { drawCard, drawKeep, bskCss, card, cardRect } from './adventure-big-stars-ui.js';
import { makeFit } from './adventure-big-xmas-fit.js';
import { LIVE as ROOMLV } from './adventure-big-stars-rooms.js';
import { ZB } from './adventure-big-stars-kit.js';
import { makeA } from './adventure-big-stars-a.js';
import { makeB } from './adventure-big-stars-b.js';
import { makeC } from './adventure-big-stars-c.js';
import { makeD } from './adventure-big-stars-d.js';

export const BIG_STARS = {
  id: 'big-stars', book: 'big', long: true, open: true, title: TITLE, ico: '🔭', col: '#1c2a6a', col2: '#e4e8fa', helper: { ico: '🔭', name: 'פרופסור סיניסטרה' },
  confetti: ['⭐', '✨', '🌙', '🔭'],
  intro: INTRO,
  steps: STEPS.map(([line, hints]) => ({ line, hints })),
  create: (ctx) => starsScene(ctx),
  art: drawCard,
  keep: drawKeep,
};
export const MINE = ['bsktower'];
const LIVE = { K: null };
BIG_STARS.steps.forEach((st, i) => Object.defineProperty(st, 'spell', { get: () => { const K = LIVE.K; return K && K.active && K.ctx.step === i ? K.spell : null; }, enumerable: true }));
export const houseKey = () => { try { return window.__game.delight.sorting.house() || null; } catch { return null; } };
export const house = () => HOUSES[houseKey()] || HOUSES.gryf;
// the tower's bright moonlit night: [background, fog, fog density, ambient colour, ambient, hemi sky, hemi ground, hemi]
const DAY = [0x121c44, 0x1a2858, 0.002, 0xdce6ff, 1.0, 0xcfdcff, 0x5a6480, 0.8];
const FROM_KEY = 'hpStarsFrom1';
function dispose(o) { o.traverse((q) => { if (!q.isMesh && !q.isPoints) return; try { q.geometry.dispose(); const m = q.material; if (m && m.map && !m.map.userData.keep) m.map.dispose(); if (m && m.dispose) m.dispose(); } catch { /* ok */ } }); }

function starsScene(ctx) {
  const { interiors, player, scene } = ctx;
  const done0 = {};
  const K = {
    ctx, interiors, player, WHO, active: false, spell: null, dbg: {}, cur: { room: null, step: -1, g: null }, assist: 0, assistT: 0, cols: [], tripT: 0, away: 0, bloom: 0,
    lv: () => ctx.level,
    say: (t, sec = 3.5) => ctx.say(t, WHO, sec),
    done: (i) => { if (done0[i] || ctx.step !== i) return; done0[i] = 1; K.assist = 0; ctx.done(i); },
    cp: (d) => ctx.checkpoint(d),
    chip: (spec) => card(spec),
    inRoom: (id) => interiors.active === id && !!(interiors.room && interiors.room.group),
    Y: () => (interiors.room && interiors.room.group ? interiors.room.group.position.y : -200),
    R: () => Math.max(40, Math.min(innerWidth, innerHeight) * 0.07),
    phone: () => innerWidth / Math.max(1, innerHeight) < 0.8,
    W: (x, y, z, out = new Vector3()) => out.set(x, K.Y() + y, z),
    near(v, x, y) { const s = ctx.screen(v); return s.on ? Math.hypot(s.x - x, s.y - y) : 1e9; },
    pick(pts, x, y, r = K.R()) { let b = -1, bd = r; pts.forEach((v, i) => { if (!v) return; const d = K.near(v, x, y); if (d < bd) { bd = d; b = i; } }); return b; },
    // the wall view: the camera faces the board square-on; on the iPad Harry stands right of the cards, on a phone he
    // steps out of sight (he would cover them in the narrow safe box)
    stage(w = 2.6, o = {}) {
      try {
        const ph = K.phone(), C = player.cam, off = ph ? 0 : w / 2 + 0.3, hx = off, hz = ZB + 1.0, D = o.D ?? (ph ? 5.4 : 4.5), cx = off * 0.78, cz = ZB + D;
        const R = ROOMLV.room; if (R) { K.qx = ph ? -0.62 : off + 0.95; K.qy = ph ? 0.72 : 1.5; R.mate.position.set(K.qx, K.qy, ph ? ZB + 0.75 : ZB - 0.1); }
        player.pos.x = hx; player.pos.z = hz; K.hide = ph ? { x: hx, z: hz } : null; const yaw = Math.atan2(0 - hx, ZB - hz); player.yaw = yaw; if (player.model) player.model.rotation.y = yaw;
        const pitch = o.pitch ?? 0.1; if (C) { C.headY = o.head ?? (ph ? 1.75 : 1.7); C.yaw = Math.atan2(cx - hx, cz - hz); C.pitch = pitch; C.dist = Math.hypot(cx - hx, cz - hz) / Math.cos(pitch); C.userControlled = false; C.idle = 0; }
        if (K.fit) K.fit.start();
      } catch { /* ok */ }
    },
    targets: [],
    fi: () => { try { return window.__game.freecast._internal; } catch { return null; } },
    addTarget(t) { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) { FI.TARGETS.push(t); K.targets.push(t); } return t; },
    dropTargets() { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) for (const t of K.targets) { const i = FI.TARGETS.indexOf(t); if (i >= 0) FI.TARGETS.splice(i, 1); } K.targets.length = 0; },
    lumosOn() { try { return K.fi().SP.lumos.isOn(); } catch { return false; } },
    // a Lumos cast = the toggle counter moved and the light is on; a light left on from before is put out first
    lumosN() { try { return K.fi().SP.lumos.toggles || 0; } catch { return 0; } },
    lumosOut() { try { if (K.lumosOn()) K.fi().SP.lumos.cast(); } catch { /* ok */ } return K.lumosN(); },
    soon(ok, fn, n = 0) { if (!K.active) return; if (ok()) { try { fn(); } catch (e) { console.warn('[big-stars] soon -', e && e.message || e); } return; } if (n < 200) setTimeout(() => K.soon(ok, fn, n + 1), 250); },
    later(ms, fn) { const st = ctx.step; setTimeout(() => { if (K.active && ctx.step === st) { try { fn(); } catch (e) { console.warn('[big-stars] later -', e && e.message || e); } } }, ms); },
    sfx(k, ...a) { try { window.HPFun.sfx[k](...a); } catch { /* no audio */ } },
    burst(v, col = 0xffe07a, n = 18) { ctx.burst(v.x, v.y, v.z, col, n, 2, 0.9, 0.22, -0.6); },
    fade(on) { let f = document.getElementById('bskFade'); if (!f) { f = document.createElement('div'); f.id = 'bskFade'; f.style.cssText = 'position:fixed;inset:0;z-index:15;pointer-events:none;background:#101838;opacity:0;transition:opacity .45s'; document.body.appendChild(f); } f.style.opacity = on ? '0.92' : '0'; },
    trip(room) {
      if (K.tripT > 0 || K.inRoom(room)) return; K.tripT = 4;
      K.fade(true); K.sfx('whoosh'); setTimeout(() => { if (K.active) interiors.enter(room); K.soon(() => K.inRoom(room), () => { K.fade(false); K.tripT = 0; }); }, 500);
    },
    v1: new Vector3(), v2: new Vector3(),
  };
  const mods = [...makeA(K), ...makeB(K), ...makeC(K), ...makeD(K)];
  K.fit = makeFit(K); K.fitPts = () => { const m = M(ctx.step); return m && m.pts && K.cur.room ? m.pts() : null; };
  ctx._stars = K.dbg; ctx._party = K.dbg;   // (the long-quest test lib reads ctx._party)
  Object.assign(K.dbg, { P: (id) => { const m = M(ctx.step); return m && m.S.b ? m.S.b.at(id) : null; }, card: () => cardRect(), mate: () => (ROOMLV.room ? ROOMLV.room.mate.position.y : 0) });
  LIVE.K = K;
  const M = (i) => mods[i] || null;
  // the room's daylight: captured from the castle's indoor look the first time, restored when Harry leaves
  let L0 = null, lights = null, lastRoom = null;
  function grab() { if (!lights) { lights = {}; scene.traverse((o) => { if (o.isAmbientLight && !lights.amb) lights.amb = o; if (o.isHemisphereLight && !lights.hemi) lights.hemi = o; }); } return lights; }
  function look() {
    const Lg = grab(); if (!L0) L0 = { bg: scene.background && scene.background.isColor ? scene.background.getHex() : null, fc: scene.fog ? scene.fog.color.getHex() : 0, fd: scene.fog ? scene.fog.density : 0, ac: Lg.amb ? Lg.amb.color.getHex() : 0, ai: Lg.amb ? Lg.amb.intensity : 0, hc: Lg.hemi ? Lg.hemi.color.getHex() : 0, hg: Lg.hemi ? Lg.hemi.groundColor.getHex() : 0, hi: Lg.hemi ? Lg.hemi.intensity : 0 };
    scene.background = new Color(DAY[0]); if (scene.fog) { scene.fog.color.setHex(DAY[1]); scene.fog.density = DAY[2]; }
    if (Lg.amb) { Lg.amb.color.setHex(DAY[3]); Lg.amb.intensity = DAY[4]; } if (Lg.hemi) { Lg.hemi.color.setHex(DAY[5]); Lg.hemi.groundColor.setHex(DAY[6]); Lg.hemi.intensity = DAY[7]; }
  }
  function unlook() {
    if (!L0) return; const Lg = grab();
    if (L0.bg != null) scene.background = new Color(L0.bg); if (scene.fog) { scene.fog.color.setHex(L0.fc); scene.fog.density = L0.fd; }
    if (Lg.amb) { Lg.amb.color.setHex(L0.ac); Lg.amb.intensity = L0.ai; } if (Lg.hemi) { Lg.hemi.color.setHex(L0.hc); Lg.hemi.groundColor.setHex(L0.hg); Lg.hemi.intensity = L0.hi; }
    L0 = null;
  }
  function lightTick() { const r = interiors.active, mine = MINE.includes(r); if (r !== lastRoom) { if (MINE.includes(lastRoom) && !mine) unlook(); lastRoom = r; if (mine) look(); } }
  // the companion hovers: it bobs and sways, and spins for joy in the finale
  function mateTick() {
    const R = ROOMLV.room; if (!R || !K.inRoom('bsktower')) return; const t = performance.now() / 1000, q = R.mate;
    q.scale.setScalar(K.phone() ? 0.8 : 1); q.position.y = (K.qy || 1.5) + Math.sin(t * 1.9) * 0.06; q.rotation.z = Math.sin(t * 1.3) * 0.12; q.rotation.y = K.bloom ? t * 3 : 0.2 + Math.sin(t * 0.9) * 0.25;
  }
  function leave() {
    const c = K.cur, m = M(c.step);
    if (c.room) { try { if (m) m.leave(); } catch (e) { console.warn('[big-stars] leave -', e && e.message || e); } }
    if (c.g) { if (c.g.parent) c.g.parent.remove(c.g); dispose(c.g); }
    if (K.fit) K.fit.reset();
    K.hide = null; if (player.model) player.model.visible = true; if (player.cam) player.cam.headY = 1.6;
    c.room = null; c.g = null; c.step = -1;
  }
  function watch() {
    const st = ctx.step, m = M(st), want = K.active && m && K.inRoom(m.room);
    if (want && (K.cur.room !== interiors.active || K.cur.step !== st)) {
      leave(); K.cur.room = interiors.active; K.cur.step = st;
      const g = new Group(); g.name = 'bsk-root'; interiors.room.group.add(g); K.cur.g = g;
      try { m.enter(g); } catch (e) { console.warn('[big-stars] enter -', e && e.message || e); }
    } else if (!want && K.cur.room) leave();
  }
  function places() {
    const b = document.body.classList, m = M(ctx.step), on = K.active && !!m && K.inRoom(m.room);
    if (b.contains('bskRoom') !== on) { b.toggle('bskRoom', on); b.toggle('boStreet', on); b.toggle('bsHatOff', on); }
  }
  function autoTrip(m) { K.later(1300, () => { if (!K.inRoom(m.room)) { K.say(T.travelOut, 3); K.later(1200, () => K.trip(m.room)); } }); }
  function goHome() {
    let f = null; try { f = JSON.parse(localStorage.getItem(FROM_KEY) || 'null'); } catch { f = null; }
    if (MINE.includes(interiors.active)) { unlook(); interiors.exit(); if (f && f.room && !MINE.includes(f.room)) interiors.enter(f.room); else if (f && !f.room) { try { player.teleport(f.x, f.z); } catch { /* ok */ } } }
    K.fade(false); K.tripT = 0; lastRoom = null;
  }
  return {
    begin(step, resumed, cp) {
      K.active = true; K.spell = null; K.assist = 0; K.away = 0; K.bloom = 0; if (K.cur.room) leave();
      if (step === 0 && !resumed && !MINE.includes(interiors.active)) { try { localStorage.setItem(FROM_KEY, JSON.stringify({ room: interiors.active || null, x: player.pos.x, z: player.pos.z })); } catch { /* ok */ } }
      try { bskCss(); document.body.classList.add('bskHigh'); } catch { /* ok */ }
      card(null); closePanel();
      const m = M(step); if (!m) return;
      try { m.begin(resumed, cp || null); } catch (e) { console.warn('[big-stars] begin -', e && e.message || e); }
      if (MINE.includes(interiors.active)) look();
      autoTrip(m);
    },
    update(dt, step) {
      if (K.tripT > 0) K.tripT -= dt;
      watch(); places(); lightTick(); mateTick(); K.fit.tick(dt);
      if (K.hide && Math.hypot(player.pos.x - K.hide.x, player.pos.z - K.hide.z) > 1.1) K.hide = null;
      if (player.model) { const v = !(K.hide && K.cur.room); if (player.model.visible !== v) player.model.visible = v; }
      const m = M(step); if (!m) return;
      if (K.active && !K.inRoom(m.room) && K.tripT <= 0) { K.away += dt; if (K.away > 6) { K.away = 0; K.say(T.travelOut, 3); K.trip(m.room); } } else K.away = 0;
      try { if (K.cur.room) m.tick(dt); } catch (e) { if (!K.err) { K.err = 1; console.warn('[big-stars] tick -', e && e.message || e); } }
      if (K.assist && K.cur.room) { K.assistT -= dt; if (K.assistT <= 0) { K.assistT = 1.2; let more = false; try { more = m.next(); } catch { more = false; } if (!more) K.assist = 0; } }
    },
    goal(step, out) { const m = M(step); if (!m || !K.inRoom(m.room)) return null; return m.goal ? m.goal(out) : null; },
    tap(x, y, step) { const m = M(step); if (!m || !K.cur.room || !m.tap) return false; return m.tap(x, y); },
    glow(step, on) { const m = M(step); if (m && m.glow) m.glow(!!on); },
    together(step, fast) {
      const m = M(step); if (!m) return;
      if (fast) { try { if (m.fast) m.fast(); } catch { /* ok */ } closePanel(); card(null); K.done(step); return; }
      if (!K.inRoom(m.room)) K.trip(m.room);
      K.soon(() => !!K.cur.room && K.cur.step === step, () => { K.assist = 1; K.assistT = 1.0; });
    },
    hintText() { return null; },
    lineText(step) { const m = M(step); if (!m) return null; if (!K.inRoom(m.room)) return T.travelOut; return m.line ? m.line() : null; },
    end(finished) {
      K.active = false; const b = document.body.classList; b.remove('bskHigh');
      if (b.contains('bskRoom')) b.remove('bskRoom', 'boStreet', 'bsHatOff');
      leave(); closePanel(); card(null); K.dropTargets(); K.fade(false);
      try { goHome(); } catch (e) { console.warn('[big-stars] home -', e && e.message || e); }
    },
    state() {
      const o = { room: interiors.active || 'out', inStep: K.cur.room ? K.cur.step : -1, assist: K.assist, house: houseKey(), bloom: K.bloom, cls: ['bskRoom', 'bskHigh'].filter(c => document.body.classList.contains(c)), fit: K.fit.state() };
      const m = M(ctx.step); if (m && m.state) { try { o.step = m.state(); } catch { o.step = null; } }
      try { let n = 0, t = 0; const count = (g) => g && g.traverse(q => { if (!q.isMesh && !q.isPoints) return; let v = true; for (let p = q; p; p = p.parent) if (p.visible === false) v = false; if (!v) return; n++; const gg = q.geometry; t += (gg.index ? gg.index.count : gg.attributes.position.count) / 3; });
        if (MINE.includes(interiors.active)) count(interiors.room && interiors.room.group); o.own = { draws: n, tris: Math.round(t) }; } catch { /* ok */ }
      return o;
    },
  };
}
