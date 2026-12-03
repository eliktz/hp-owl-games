// Long quest B: "אוצר הקונדסאים" (the Marauders' treasure), helpers Fred and George. briefs/2026-11-28-long-quests-decisions.md.
// The twins found a line on מפת הקונדסאים: nine riddles through the castle lead to the pranksters' treasure (long: true:
// the owl hint ladder, checkpoints, no arrow before rung 3). Steps: 1 the map + footprints by size (common room), 2 rune
// pairs (library), 3 portraits by candles (staircase), 4 the light beam + mirrors, Lumos (classrooms), 5 the heaviest bottle
// (dungeon), 6 the star dials (entrance hall), 7 the right goblet by clues (Great Hall), 8 join the numbered stars (tower),
// 9 the tapestry (Alohomora) -> the treasure room 'bigtreasure': three keys, three locks, "תם ונשלם הקונדס".
// This module: the data + the step router + the kit; steps live in adventure-big-treasure-{a,b,c,finale}.js, panels in -ui.js,
// shared 3D bits in -build.js, every Hebrew line in -words.js. Debug (?debug=1): window.__adv._ctx._treasure.
import { Vector3 } from 'three';
import { FLOOR_Y } from './rooms.js';
import { TITLE, INTRO, STEPS, TWINS_WHO, GO } from './adventure-big-treasure-words.js';
import { buildTwins } from './adventure-big-treasure-build.js';
import { makeA } from './adventure-big-treasure-a.js';
import { makeB } from './adventure-big-treasure-b.js';
import { makeC } from './adventure-big-treasure-c.js';
import { makeFinale } from './adventure-big-treasure-finale.js';
import { closePanel } from './adventure-big-party-ui.js';
import { drawCard, drawKeep, btCss } from './adventure-big-treasure-ui.js';

export const BIG_TREASURE = {
  id: 'big-treasure', book: 'big', long: true, open: true, title: TITLE, ico: '🗺️', col: '#4a3218', col2: '#e8c878', helper: { ico: '👦👦', name: "פרד וג'ורג'" },
  confetti: ['🎉', '🔑', '✨', '🪙'],
  intro: INTRO,
  steps: STEPS.map(([line, hints]) => ({ line, hints })),
  create: (ctx) => treasureScene(ctx),
  art: drawCard,
  keep: drawKeep,
};
const VIA = { library: ['entrancehall', 'staircase'], dungeon: ['greathall', 'entrancehall', 'staircase'], greathall: ['greathall', 'entrancehall', 'staircase'], entrancehall: ['entrancehall', 'staircase', 'greathall'] };

// the spell that pulses on the wheel at rung 3 (the running step's K.spell)
const LIVE = { K: null };
BIG_TREASURE.steps.forEach((st, i) => Object.defineProperty(st, 'spell', { get: () => { const K = LIVE.K; return K && K.active && K.ctx.step === i ? K.spell : null; }, enumerable: true }));

function treasureScene(ctx) {
  const { interiors, player } = ctx;
  const done0 = {};
  const K = {
    ctx, interiors, player, WHO: TWINS_WHO, active: false, spell: null, dbg: {}, cur: { room: null, step: -1, twins: null }, assist: 0, assistT: 0,
    lv: () => ctx.level,
    say: (t, sec = 3.5) => ctx.say(t, TWINS_WHO, sec),
    done: (i) => { if (done0[i] || ctx.step !== i) return; done0[i] = 1; K.assist = 0; ctx.done(i); },
    cp: (d) => ctx.checkpoint(d),
    inRoom: (id) => interiors.active === id && !!(interiors.room && interiors.room.group),
    Y: () => (interiors.room && interiors.room.group ? interiors.room.group.position.y : FLOOR_Y),
    R: () => Math.max(40, Math.min(innerWidth, innerHeight) * 0.07),
    phone: () => innerWidth / Math.max(1, innerHeight) < 0.8,
    W: (x, y, z, out = new Vector3()) => out.set(x, K.Y() + y, z),
    near(v, x, y) { const s = ctx.screen(v); return s.on ? Math.hypot(s.x - x, s.y - y) : 1e9; },
    // the closest of a list of world points to a tap (index or -1), within r px
    pick(pts, x, y, r = K.R()) { let b = -1, bd = r; pts.forEach((v, i) => { if (!v) return; const d = K.near(v, x, y); if (d < bd) { bd = d; b = i; } }); return b; },
    // Harry stands at (sx, sz) facing (tx, tz); the lens behind him frames the puzzle (opt: pitch, dist, side; per device)
    view(sx, sz, tx, tz, opt = {}) {
      try {
        const ph = K.phone(), o = (ph ? opt.phone : opt.pad) || {}, C = player.cam;
        if (sx != null) player.teleport(sx, sz); else { sx = player.pos.x; sz = player.pos.z; }
        const yaw = Math.atan2(tx - sx, tz - sz);
        player.yaw = yaw; if (player.model) player.model.rotation.y = yaw;
        if (C) { C.yaw = yaw + Math.PI + (o.side ?? opt.side ?? (ph ? 0.2 : 0.35)); C.pitch = o.pitch ?? opt.pitch ?? 0.3; C.dist = o.dist ?? opt.dist ?? (ph ? 4.2 : 4.6); C.userControlled = false; C.idle = 0; K.clearArm(); }
      } catch { /* ok */ }
    },
    // the lens arm must not stop on a sofa or the stairs (the lens would sit inside Harry): try small swings / lifts, keep the first clear one
    clearArm() {
      const C = player.cam; if (!C || !C._castArm) return;
      const t = K.v2.set(player.pos.x, player.pos.y + (C.headY || 1.4), player.pos.z), d = K.v1, y0 = C.yaw, p0 = C.pitch; let best = null;
      for (const dp of [0, 0.15, 0.3]) for (const ds of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]) {
        const yw = y0 + ds, pt = Math.min(1.2, p0 + dp), cp = Math.cos(pt);
        d.set(Math.sin(yw) * cp, Math.sin(pt) + (C.eyeLift || 0) / Math.max(C.dist, 1), Math.cos(yw) * cp).normalize();
        const L = C._castArm(t, d, C.dist);
        if (!best || L > best.L + 0.05) best = { L, yw, pt };
        if (L >= C.dist * 0.9) { C.yaw = yw; C.pitch = pt; C.curDist = C.dist; return; }
      }
      if (best) { C.yaw = best.yw; C.pitch = best.pt; }
    },
    targets: [],
    fi: () => { try { return window.__game.freecast._internal; } catch { return null; } },
    addTarget(t) { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) { FI.TARGETS.push(t); K.targets.push(t); } return t; },
    dropTargets() { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) for (const t of K.targets) { const i = FI.TARGETS.indexOf(t); if (i >= 0) FI.TARGETS.splice(i, 1); } K.targets.length = 0; },
    lumosOn() { try { return K.fi().SP.lumos.isOn(); } catch { return false; } },
    soon(ok, fn, n = 0) { if (!K.active) return; if (ok()) { try { fn(); } catch (e) { console.warn('[big-treasure] soon -', e && e.message || e); } return; } if (n < 160) setTimeout(() => K.soon(ok, fn, n + 1), 250); },
    later(ms, fn) { const st = ctx.step; setTimeout(() => { if (K.active && ctx.step === st) { try { fn(); } catch (e) { console.warn('[big-treasure] later -', e && e.message || e); } } }, ms); },
    sfx(k, ...a) { try { window.HPFun.sfx[k](...a); } catch { /* no audio */ } },
    toast(e, t, ms = 1200) { try { window.HPFun.toast(e, t, ms); } catch { /* ok */ } },
    burst(v, col = 0xffe07a, n = 18) { ctx.burst(v.x, v.y, v.z, col, n, 2, 0.9, 0.22, -0.6); },
    v1: new Vector3(), v2: new Vector3(),
  };
  const mods = [...makeA(K), ...makeB(K), ...makeC(K), makeFinale(K)];
  ctx._treasure = K.dbg; ctx._party = K.dbg;   // (the long-quest test lib reads ctx._party)
  LIVE.K = K;
  const M = (i) => mods[i] || null;
  const roomOf = (m) => (typeof m.room === 'function' ? m.room() : m.room);
  function leave() {
    const c = K.cur, m = M(c.step);
    if (c.room) { try { if (m) m.leave(); } catch (e) { console.warn('[big-treasure] leave -', e && e.message || e); } if (c.twins && c.twins.parent) c.twins.parent.remove(c.twins); }
    c.room = null; c.twins = null; c.step = -1;
  }
  function watch() {
    const st = ctx.step, m = M(st), want = K.active && m && K.inRoom(roomOf(m));
    if (want && (K.cur.room !== interiors.room || K.cur.step !== st)) {
      leave(); K.cur.room = interiors.room; K.cur.step = st;
      const tw = m.twins && m.twins(); if (tw) { const t = buildTwins(); t.position.set(tw.x, 0, tw.z); t.rotation.y = tw.yaw || 0; t.userData.base = tw; interiors.room.group.add(t); K.cur.twins = t; }
      try { m.enter(interiors.room.group); } catch (e) { console.warn('[big-treasure] enter -', e && e.message || e); }
    } else if (!want && K.cur.room) leave();
  }
  function twinsTick(dt) {
    const t = K.cur.twins; if (!t) return; const b = t.userData.base, T = performance.now() / 1000;
    const want = Math.atan2(player.pos.x - b.x, player.pos.z - b.z); let dy = want - t.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); t.rotation.y += dy * Math.min(1, dt * 2);
    t.position.y = Math.abs(Math.sin(T * 2.2)) * 0.03 + (K.cheer > 0 ? Math.abs(Math.sin(T * 9)) * 0.25 : 0); if (K.cheer > 0) K.cheer -= dt;
  }
  K.twinsW = (out = new Vector3()) => { const t = K.cur.twins; return t ? out.set(t.position.x, K.Y() + 2.4, t.position.z) : null; };
  return {
    begin(step, resumed, cp) {
      K.active = true; K.spell = null; K.assist = 0; if (K.cur.room) leave();
      try { btCss(); document.body.classList.add('btHigh'); } catch { /* ok */ }   // (owner, 3 Dec) on a phone the hint bubble sits up under the tracker in every step, clear of the puzzle targets
      const m = M(step); if (!m) return;
      try { m.begin(resumed, cp || null); } catch (e) { console.warn('[big-treasure] begin -', e && e.message || e); }
    },
    update(dt, step) {
      watch();
      const m = M(step); if (!m) return;
      try { twinsTick(dt); if (K.cur.room) m.tick(dt); else if (m.away) m.away(dt); } catch (e) { if (!K.err) { K.err = 1; console.warn('[big-treasure] tick -', e && e.message || e); } }
      if (K.assist && K.cur.room) { K.assistT -= dt; if (K.assistT <= 0) { K.assistT = 1.4; let more = false; try { more = m.next(); } catch { more = false; } if (!more) K.assist = 0; } }
    },
    goal(step, out) { const m = M(step); if (!m) return null; const r = roomOf(m); if (!K.inRoom(r)) return m.route ? m.route(out) : ctx.routeTo(r, out, VIA[r]); return m.goal ? m.goal(out) : null; },
    tap(x, y, step) { const m = M(step); if (!m || !K.cur.room || !m.tap) return false; return m.tap(x, y); },
    glow(step, on) { const m = M(step); if (m && m.glow) m.glow(!!on); },
    together(step, fast) {
      const m = M(step); if (!m) return;
      if (fast) { try { if (m.fast) m.fast(); } catch { /* ok */ } closePanel(); K.done(step); return; }
      const r = roomOf(m); if (!K.inRoom(r) && r !== 'bigtreasure') interiors.enter(r);
      K.soon(() => !!K.cur.room && K.cur.step === step, () => { K.assist = 1; K.assistT = 1.0; });
    },
    hintText(step, n) { const m = M(step); return m && n === 3 && m.hint3 ? m.hint3() : null; },
    lineText(step) { const m = M(step); if (!m) return null; const r = roomOf(m); if (!K.inRoom(r) && !(m.lineAway && m.lineAway())) return GO(r); return m.line ? m.line() : null; },
    end(finished) { K.active = false; document.body.classList.remove('btHigh'); leave(); closePanel(); K.dropTargets(); for (const m of mods) { try { if (m.end) m.end(finished); } catch { /* ok */ } } },
    state() {
      const o = { room: interiors.active, inStep: K.cur.room ? K.cur.step : -1, twins: !!K.cur.twins, assist: K.assist };
      const m = M(ctx.step); if (m && m.state) { try { o.step = m.state(); } catch { o.step = null; } }
      try { const g = interiors.room && interiors.room.group; let n = 0, t = 0; if (g) g.traverse(q => { if (!q.isMesh || !/^bt-/.test(q.name)) return; let v = true; for (let p = q; p; p = p.parent) if (p.visible === false) v = false; if (!v || (q.isInstancedMesh && q.count === 0)) return; n++; const gg = q.geometry, per = (gg.index ? gg.index.count : gg.attributes.position.count) / 3; t += q.isInstancedMesh ? per * q.count : per; }); o.own = { draws: n, tris: Math.round(t) }; } catch { /* ok */ }
      return o;
    },
  };
}
