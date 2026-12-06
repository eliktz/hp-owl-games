// Long quest E: "המשחק הגדול" (the big match), helper the captain of the player's own house team. briefs/2026-12-06-quest-e-
// quidditch-decisions.md. Tomorrow is the big Quidditch match and the team is not ready: 1 pack the captain's kit bag in the
// common room (one thing on top of the bookcase: Accio), 2 walk out to the pitch gate and put the fallen brooms back in
// order, 3 the red ball and the practice balls rolled into the grass (Accio; the Bludgers sleep strapped in their crate),
// 4 throwing practice (a memory row of three hoops), 5 the scoreboard (counting in tens), 6 seeker practice (slow golden
// practice balls), 7 who plays where (a thing for each player), 8 the match: Harry hovers on his broom and catches the Snitch.
// Gentle: no Bludger ever leaves the crate, spells only at things, no timer, no fail. Steps 2 to 8 are at "the pitch gate",
// a flat spot beside the path north of the free-play stand; views look east over the lawn, away from the stadium.
// This module: data + the step router + the kit. Steps in -a/-b/-c/-d.js, panels / CSS / card art in -ui.js, meshes in
// -build.js, every Hebrew line in -words.js. Debug: __adv._ctx._party (also ._match).
import { Vector3, Group } from 'three';
import { FLOOR_Y } from './rooms.js';
import { TITLE, INTRO, STEPS, WHO, GO, HELPER, HOUSES } from './adventure-big-match-words.js';
import { buildFigure } from './adventure-big-match-build.js';
import { makeA } from './adventure-big-match-a.js';
import { makeB } from './adventure-big-match-b.js';
import { makeC } from './adventure-big-match-c.js';
import { makeD } from './adventure-big-match-d.js';
import { closePanel } from './adventure-big-party-ui.js';
import { drawCard, drawKeep, bmCss, kitStrip } from './adventure-big-match-ui.js';

export const BIG_MATCH = {
  id: 'big-match', book: 'big', long: true, open: true, title: TITLE, ico: '🧹', col: '#7a1e22', col2: '#f4e2b0', helper: { ico: '🧹', name: HELPER },
  confetti: ['🧹', '🏆', '✨', '⭐'],
  intro: INTRO,
  steps: STEPS.map(([line, hints]) => ({ line, hints })),
  create: (ctx) => matchScene(ctx),
  art: drawCard,
  keep: drawKeep,
};
const VIA = ['staircase', 'entrancehall'];
export const GATE = { x: 6, z: 88, yaw: Math.PI / 2 };   // the pitch gate; Harry looks east (+x) over the open lawn: the stadium and the castle stay out of the lens (measured: facing east 60 draws / 177k tris free play, north-east 127 / 291k)
export const STAND = { x: 0, z: 98 };   // quidditch.js: the free-play stand (its 🧹 prompt rests while the quest is at the gate)
const LIVE = { K: null };
BIG_MATCH.steps.forEach((st, i) => Object.defineProperty(st, 'spell', { get: () => { const K = LIVE.K; return K && K.active && K.ctx.step === i ? K.spell : null; }, enumerable: true }));
export const delight = () => { try { return window.__game.delight; } catch { return null; } };
export const houseKey = () => { try { return delight().sorting.house() || null; } catch { return null; } };
export const house = () => HOUSES[houseKey()] || HOUSES.gryf;

function dispose(o) { o.traverse((q) => { if (!q.isMesh || q.userData.sharedGeo) return; try { q.geometry.dispose(); const m = q.material; if (m && m.map && !m.map.userData.keep) m.map.dispose(); if (m && m.dispose) m.dispose(); } catch { /* ok */ } }); }

function matchScene(ctx) {
  const { interiors, player } = ctx;
  const done0 = {};
  const cs = Math.cos(GATE.yaw), sn = Math.sin(GATE.yaw);
  const K = {
    ctx, interiors, player, WHO, active: false, spell: null, dbg: {}, cur: { room: null, step: -1, g: null, cap: null, gate: null }, assist: 0, assistT: 0, cheer: 0,
    lv: () => ctx.level,
    say: (t, sec = 3.5) => ctx.say(t, WHO, sec),
    done: (i) => { if (done0[i] || ctx.step !== i) return; done0[i] = 1; K.assist = 0; ctx.done(i); },
    cp: (d) => ctx.checkpoint(d),
    out: () => !interiors.active && !!player.model && player.model.visible !== false,
    inRoom: (id) => (id === 'out' ? K.out() : interiors.active === id && !!(interiors.room && interiors.room.group)),
    Y: () => (interiors.room && interiors.room.group ? interiors.room.group.position.y : FLOOR_Y),
    hAt: (x, z) => { try { return player.heightAt(x, z); } catch { return 0; } },
    R: () => Math.max(40, Math.min(innerWidth, innerHeight) * 0.07),
    phone: () => innerWidth / Math.max(1, innerHeight) < 0.8,
    W: (x, y, z, out = new Vector3()) => out.set(x, K.Y() + y, z),
    // the gate's local frame: (lx, lz) -> world; +lz = the way Harry looks, +lx = to his LEFT on screen
    wx: (lx, lz) => GATE.x + lx * cs + lz * sn, wz: (lx, lz) => GATE.z - lx * sn + lz * cs,
    L(lx, y, lz, out = new Vector3()) { const x = K.wx(lx, lz), z = K.wz(lx, lz); return out.set(x, K.hAt(x, z) + y, z); },
    hy: (lx, lz) => K.hAt(K.wx(lx, lz), K.wz(lx, lz)) - K.hAt(GATE.x, GATE.z),
    gateD: () => Math.hypot(player.pos.x - GATE.x, player.pos.z - GATE.z),
    atGate: (r = 11.5) => K.out() && K.gateD() < r,
    sp: () => (K.phone() ? 0.62 : 1),   // a phone's narrow lens: the props stand closer together
    // Harry at the stand point facing the props; the lens behind him (opt per device)
    frame(opt = {}) { const s = opt.at || [0, -3.6], t = opt.to || [0, 2]; K.view(K.wx(s[0], s[1]), K.wz(s[0], s[1]), K.wx(t[0], t[1]), K.wz(t[0], t[1]), opt); },
    near(v, x, y) { const s = ctx.screen(v); return s.on ? Math.hypot(s.x - x, s.y - y) : 1e9; },
    pick(pts, x, y, r = K.R()) { let b = -1, bd = r; pts.forEach((v, i) => { if (!v) return; const d = K.near(v, x, y); if (d < bd) { bd = d; b = i; } }); return b; },
    view(sx, sz, tx, tz, opt = {}) {
      try {
        const ph = K.phone(), o = (ph ? opt.phone : opt.pad) || {}, C = player.cam;
        if (sx != null) player.teleport(sx, sz); else { sx = player.pos.x; sz = player.pos.z; }
        const yaw = Math.atan2(tx - sx, tz - sz);
        player.yaw = yaw; if (player.model) player.model.rotation.y = yaw;
        if (C) { C.yaw = yaw + Math.PI + (o.side ?? opt.side ?? (ph ? 0.2 : 0.35)); C.pitch = o.pitch ?? opt.pitch ?? 0.3; C.dist = o.dist ?? opt.dist ?? (ph ? 4.6 : 4.8); C.userControlled = false; C.idle = 0; }
      } catch { /* ok */ }
    },
    targets: [],
    fi: () => { try { return window.__game.freecast._internal; } catch { return null; } },
    onWheel(k) { const e = document.querySelector('#fcWheel .sp'); if (!e) { const F = K.fi(); return !!(F && F.SP && F.SP[k]); } return !!document.querySelector('#fcWheel .sp[data-k="' + k + '"]'); },
    addTarget(t) { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) { FI.TARGETS.push(t); K.targets.push(t); } return t; },
    dropTargets() { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) for (const t of K.targets) { const i = FI.TARGETS.indexOf(t); if (i >= 0) FI.TARGETS.splice(i, 1); } K.targets.length = 0; },
    soon(ok, fn, n = 0) { if (!K.active) return; if (ok()) { try { fn(); } catch (e) { console.warn('[big-match] soon -', e && e.message || e); } return; } if (n < 160) setTimeout(() => K.soon(ok, fn, n + 1), 250); },
    later(ms, fn) { const st = ctx.step; setTimeout(() => { if (K.active && ctx.step === st) { try { fn(); } catch (e) { console.warn('[big-match] later -', e && e.message || e); } } }, ms); },
    sfx(k, ...a) { try { window.HPFun.sfx[k](...a); } catch { /* no audio */ } },
    whistle() { K.sfx('tone', 2300, 0.35, 'square', 0.08, 0, 2500); K.sfx('tone', 2300, 0.5, 'square', 0.08, 0.4, 2100); },
    toast(e, t, ms = 1200) { try { window.HPFun.toast(e, t, ms); } catch { /* ok */ } },
    burst(v, col = 0xffe07a, n = 18) { ctx.burst(v.x, v.y, v.z, col, n, 2, 0.9, 0.22, -0.6); },
    bubble(v, t, sec = 2.6, id = null) { try { window.HPFun.say(v, t, sec, id); } catch { /* ok */ } },
    // the gate's group (outdoor steps): local frame, origin on the ground at GATE
    gate(g) { const q = new Group(); q.name = 'bm-gate'; q.position.set(GATE.x, K.hAt(GATE.x, GATE.z), GATE.z); q.rotation.y = GATE.yaw; g.add(q); K.cur.gate = q; return q; },
    v1: new Vector3(), v2: new Vector3(),
  };
  const mods = [...makeA(K), ...makeB(K), ...makeC(K), ...makeD(K)];
  ctx._match = K.dbg; ctx._party = K.dbg;   // (the long-quest test lib reads ctx._party)
  LIVE.K = K;
  const M = (i) => mods[i] || null;
  const roomOf = (m) => (typeof m.room === 'function' ? m.room() : m.room);
  const key = () => (interiors.active ? interiors.room : 'out');
  function leave() {
    const c = K.cur, m = M(c.step);
    if (c.room) { try { if (m) m.leave(); } catch (e) { console.warn('[big-match] leave -', e && e.message || e); } }
    if (c.g) { if (c.g.parent) c.g.parent.remove(c.g); dispose(c.g); }
    c.room = null; c.g = null; c.cap = null; c.gate = null; c.step = -1;
  }
  function watch() {
    const st = ctx.step, m = M(st), want = K.active && m && K.inRoom(roomOf(m));
    if (want && (K.cur.room !== key() || K.cur.step !== st)) {
      leave(); K.cur.room = key(); K.cur.step = st;
      const g = new Group(); g.name = 'bm-root'; (interiors.active ? interiors.room.group : ctx.scene).add(g); K.cur.g = g;
      const out = !interiors.active, par = out ? K.gate(g) : g;
      const c = m.cap && m.cap(); if (c) { const H = house(), f = buildFigure(H.col, H.col2, 0, { name: 'bm-captain' }); f.position.set(c.x, out ? K.hy(c.x, c.z) : 0, c.z); f.rotation.y = c.yaw || 0; f.userData.base = c; par.add(f); K.cur.cap = f; }
      try { m.enter(g, par); } catch (e) { console.warn('[big-match] enter -', e && e.message || e); }
    } else if (!want && K.cur.room) leave();
  }
  function capTick(dt) {
    const f = K.cur.cap; if (!f) return; const b = f.userData.base, T = performance.now() / 1000;
    if (!b.fixed) { const out = !interiors.active, px = player.pos.x, pz = player.pos.z, wx = out ? K.wx(b.x, b.z) : b.x, wz = out ? K.wz(b.x, b.z) : b.z;
      const want = Math.atan2(px - wx, pz - wz) - (out ? GATE.yaw : 0); let dy = want - f.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); f.rotation.y += dy * Math.min(1, dt * 2); }
    f.scale.y = 1 + Math.sin(T * 2.2) * 0.01 + (K.cheer > 0 ? Math.abs(Math.sin(T * 9)) * 0.05 : 0); if (K.cheer > 0) K.cheer -= dt;
  }
  // the free-play pieces that would get in the way: the stand's 🧹 prompt (bmPitch: CSS hides #funPrompt near the stand),
  // the hidden coins and ground toys (the existing boStreet switch of hidden-coins.js / backpack-toys*.js)
  function places(step) {
    const nearPitch = K.active && step >= 1 && K.out() && Math.hypot(player.pos.x - STAND.x, player.pos.z - STAND.z) < 16;
    const b = document.body.classList; if (b.contains('bmPitch') !== nearPitch) b.toggle('bmPitch', nearPitch);
    const quiet = K.active && step >= 1 && K.out() && K.gateD() < 40; if (b.contains('bmQuiet') !== quiet) { b.toggle('bmQuiet', quiet); b.toggle('boStreet', quiet); }
  }
  return {
    begin(step, resumed, cp) {
      K.active = true; K.spell = null; K.assist = 0; if (K.cur.room) leave();
      try { bmCss(); document.body.classList.add('bmHigh'); } catch { /* ok */ }   // phone: the hint bubble up under the tracker
      kitStrip(null);
      const m = M(step); if (!m) return;
      try { m.begin(resumed, cp || null); } catch (e) { console.warn('[big-match] begin -', e && e.message || e); }
    },
    update(dt, step) {
      watch(); places(step);
      const m = M(step); if (!m) return;
      try { capTick(dt); if (K.cur.room) m.tick(dt); else if (m.away) m.away(dt); } catch (e) { if (!K.err) { K.err = 1; console.warn('[big-match] tick -', e && e.message || e); } }
      if (K.assist && K.cur.room) { K.assistT -= dt; if (K.assistT <= 0) { K.assistT = 1.4; let more = false; try { more = m.next(); } catch { more = false; } if (!more) K.assist = 0; } }
    },
    goal(step, out) { const m = M(step); if (!m) return null; const r = roomOf(m); if (!K.inRoom(r)) return m.route ? m.route(out) : ctx.routeTo(r, out, VIA); return m.goal ? m.goal(out) : null; },
    tap(x, y, step) { const m = M(step); if (!m || !K.cur.room || !m.tap) return false; return m.tap(x, y); },
    glow(step, on) { const m = M(step); if (m && m.glow) m.glow(!!on); },
    together(step, fast) {
      const m = M(step); if (!m) return;
      if (fast) { try { if (m.fast) m.fast(); } catch { /* ok */ } closePanel(); K.done(step); return; }
      const r = roomOf(m); if (!K.inRoom(r)) { if (m.travel) m.travel(); else if (r === 'out') interiors.exit(); else interiors.enter(r); }
      K.soon(() => !!K.cur.room && K.cur.step === step, () => { K.assist = 1; K.assistT = 1.0; });
    },
    hintText(step, n) { const m = M(step); return m && n === 3 && m.hint3 ? m.hint3() : null; },
    lineText(step) { const m = M(step); if (!m) return null; const r = roomOf(m); if (!K.inRoom(r)) return GO(r); return m.line ? m.line() : null; },
    end(finished) {
      K.active = false; const b = document.body.classList; b.remove('bmHigh', 'bmPitch'); if (b.contains('bmQuiet')) b.remove('bmQuiet', 'boStreet');
      leave(); closePanel(); kitStrip(null); K.dropTargets();
      for (const m of mods) { try { if (m.end) m.end(finished); } catch { /* ok */ } }
    },
    state() {
      const o = { room: interiors.active || 'out', inStep: K.cur.room ? K.cur.step : -1, cap: !!K.cur.cap, assist: K.assist, house: houseKey(), gateD: +K.gateD().toFixed(1) };
      const m = M(ctx.step); if (m && m.state) { try { o.step = m.state(); } catch { o.step = null; } }
      try { const g = K.cur.g; let n = 0, t = 0; if (g) g.traverse(q => { if (!q.isMesh) return; let v = true; for (let p = q; p; p = p.parent) if (p.visible === false) v = false; if (!v || (q.isInstancedMesh && q.count === 0)) return; n++; const gg = q.geometry, per = (gg.index ? gg.index.count : gg.attributes.position.count) / 3; t += q.isInstancedMesh ? per * q.count : per; }); o.own = { draws: n, tris: Math.round(t) }; } catch { /* ok */ }
      return o;
    },
  };
}
