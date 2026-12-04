// Long quest D: "טקס המיון" (the Sorting feast), helper the Sorting Hat itself. briefs/2026-11-28-long-quests-decisions.md, Quest D.
// The old hat woke up dusty and sleepy and forgot what makes each house special: 1 dust puffs on the hat and its stool in the
// Entrance Hall (one up on the hourglass: Wingardium Leviosa), 2 Wingardium Leviosa on the stool, it floats after Harry into
// the Great Hall, onto the glowing spot before the staff table, 3 a cushion for every empty place at the Hufflepuff table,
// 4 the thinking game over the Ravenclaw table (what comes next in the row), 5 the banners back on their own tables' hooks
// (Wingardium Leviosa), 6 green sparkles round the hall (Lumos in the dark corner by the hearth, one under a table), 7 the
// floating candle groups (Lumos / Incendio; L2 / L3 from fewest stars to most) and the starry ceiling, 8 the Sorting: Harry
// sits, the hat goes on his head and asks where his heart goes: a free choice (a saved house shines first, "נשאר ב...").
// This module: data + the step router + the kit. Steps in -a/-b/-c/-d.js, panels / CSS / card art in -ui.js, meshes in
// -build.js, every Hebrew line in -words.js. Debug: __adv._ctx._party (also ._sort).
import { Vector3, Group } from 'three';
import { FLOOR_Y } from './rooms.js';
import { TITLE, INTRO, STEPS, WHO, GO, HELPER } from './adventure-big-sorting-words.js';
import { buildHatStool, HAT_Y } from './adventure-big-sorting-build.js';
import { makeA } from './adventure-big-sorting-a.js';
import { makeB } from './adventure-big-sorting-b.js';
import { makeC } from './adventure-big-sorting-c.js';
import { makeD } from './adventure-big-sorting-d.js';
import { closePanel } from './adventure-big-party-ui.js';
import { drawCard, drawKeep, bsCss } from './adventure-big-sorting-ui.js';

export const BIG_SORTING = {
  id: 'big-sorting', book: 'big', long: true, open: true, title: TITLE, ico: '🎩', col: '#3a2060', col2: '#f4e8c8', helper: { ico: '🎩', name: HELPER },
  confetti: ['🎩', '✨', '⭐', '🕯️'],
  intro: INTRO,
  steps: STEPS.map(([line, hints]) => ({ line, hints })),
  create: (ctx) => sortScene(ctx),
  art: drawCard,
  keep: drawKeep,
};
const VIA = ['entrancehall', 'staircase', 'greathall'];
export const SPOT = { x: 0, z: -9.6 };   // the stool's place in the Great Hall: before the owl lectern and the staff table
const LIVE = { K: null };
BIG_SORTING.steps.forEach((st, i) => Object.defineProperty(st, 'spell', { get: () => { const K = LIVE.K; return K && K.active && K.ctx.step === i ? K.spell : null; }, enumerable: true }));

function dispose(o) { o.traverse((q) => { if (!q.isMesh || q.userData.sharedGeo) return; try { q.geometry.dispose(); const m = q.material; if (m && m.dispose) m.dispose(); } catch { /* ok */ } }); }
export const delight = () => { try { return window.__game.delight; } catch { return null; } };

function sortScene(ctx) {
  const { interiors, player } = ctx;
  const done0 = {};
  const K = {
    ctx, interiors, player, WHO, active: false, spell: null, dbg: {}, cur: { room: null, step: -1, g: null }, assist: 0, assistT: 0, hs: null, talk: 0, look: true,
    lv: () => ctx.level,
    say: (t, sec = 3.5) => { K.talk = Math.min(3, 0.6 + String(t).length * 0.05); ctx.say(t, WHO, sec); },
    done: (i) => { if (done0[i] || ctx.step !== i) return; done0[i] = 1; K.assist = 0; ctx.done(i); },
    cp: (d) => ctx.checkpoint(d),
    inRoom: (id) => interiors.active === id && !!(interiors.room && interiors.room.group),
    Y: () => (interiors.room && interiors.room.group ? interiors.room.group.position.y : FLOOR_Y),
    R: () => Math.max(40, Math.min(innerWidth, innerHeight) * 0.07),
    phone: () => innerWidth / Math.max(1, innerHeight) < 0.8,
    W: (x, y, z, out = new Vector3()) => out.set(x, K.Y() + y, z),
    near(v, x, y) { const s = ctx.screen(v); return s.on ? Math.hypot(s.x - x, s.y - y) : 1e9; },
    pick(pts, x, y, r = K.R()) { let b = -1, bd = r; pts.forEach((v, i) => { if (!v) return; const d = K.near(v, x, y); if (d < bd) { bd = d; b = i; } }); return b; },
    // Harry stands at (sx, sz) facing (tx, tz); the lens behind him frames the puzzle (opt: pitch, dist, side; per device)
    view(sx, sz, tx, tz, opt = {}) {
      try {
        const ph = K.phone(), o = (ph ? opt.phone : opt.pad) || {}, C = player.cam;
        if (sx != null) player.teleport(sx, sz); else { sx = player.pos.x; sz = player.pos.z; }
        const yaw = Math.atan2(tx - sx, tz - sz);
        player.yaw = yaw; if (player.model) player.model.rotation.y = yaw;
        if (C) { C.yaw = yaw + Math.PI + (o.side ?? opt.side ?? (ph ? 0.2 : 0.35)); C.pitch = o.pitch ?? opt.pitch ?? 0.3; C.dist = o.dist ?? opt.dist ?? (ph ? 4.2 : 4.6); C.userControlled = false; C.idle = 0; }
      } catch { /* ok */ }
    },
    targets: [],
    fi: () => { try { return window.__game.freecast._internal; } catch { return null; } },
    onWheel(k) { const e = document.querySelector('#fcWheel .sp'); if (!e) { const F = K.fi(); return !!(F && F.SP && F.SP[k]); } return !!document.querySelector('#fcWheel .sp[data-k="' + k + '"]'); },
    addTarget(t) { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) { FI.TARGETS.push(t); K.targets.push(t); } return t; },
    dropTargets() { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) for (const t of K.targets) { const i = FI.TARGETS.indexOf(t); if (i >= 0) FI.TARGETS.splice(i, 1); } K.targets.length = 0; },
    lumosOn() { try { return K.fi().SP.lumos.isOn(); } catch { return false; } },
    later(ms, fn) { const st = ctx.step; setTimeout(() => { if (K.active && ctx.step === st) { try { fn(); } catch (e) { console.warn('[big-sorting] later -', e && e.message || e); } } }, ms); },
    sfx(k, ...a) { try { window.HPFun.sfx[k](...a); } catch { /* no audio */ } },
    toast(e, t, ms = 1200) { try { window.HPFun.toast(e, t, ms); } catch { /* ok */ } },
    burst(v, col = 0xffe07a, n = 18) { ctx.burst(v.x, v.y, v.z, col, n, 2, 0.9, 0.22, -0.6); },
    // the hat on its stool at (x, z) of the current view (steps 3 to 8 at SPOT in the Great Hall)
    hatAt(g, x = SPOT.x, z = SPOT.z, yaw = 0) { const h = buildHatStool(); h.position.set(x, 0, z); h.rotation.y = yaw; g.add(h); K.hs = h; return h; },
    hatW(o = new Vector3()) { const h = K.hs; return h ? o.set(h.position.x, K.Y() + h.position.y + HAT_Y + 0.6, h.position.z) : null; },
    v1: new Vector3(), v2: new Vector3(),
  };
  const mods = [...makeA(K), ...makeB(K), ...makeC(K), ...makeD(K)];
  ctx._sort = K.dbg; ctx._party = K.dbg;   // (the long-quest test lib reads ctx._party)
  LIVE.K = K;
  const M = (i) => mods[i] || null;
  const roomOf = (m) => (typeof m.room === 'function' ? m.room() : m.room);
  const key = () => (interiors.active ? interiors.room : 'out');
  function leave() {
    const c = K.cur, m = M(c.step);
    if (c.room) { try { if (m) m.leave(); } catch (e) { console.warn('[big-sorting] leave -', e && e.message || e); } }
    if (c.g) { if (c.g.parent) c.g.parent.remove(c.g); dispose(c.g); }
    c.room = null; c.g = null; c.step = -1; K.hs = null;
  }
  function watch() {
    const st = ctx.step, m = M(st), want = K.active && m && K.inRoom(roomOf(m));
    if (want && (K.cur.room !== key() || K.cur.step !== st)) {
      leave(); K.cur.room = key(); K.cur.step = st;
      const g = new Group(); g.name = 'bs-root'; interiors.room.group.add(g); K.cur.g = g;
      try { m.enter(g); } catch (e) { console.warn('[big-sorting] enter -', e && e.message || e); }
    } else if (!want && K.cur.room) leave();
  }
  function hatTick(dt) {
    const h = K.hs; if (!h) return; const hat = h.userData.hat, T = performance.now() / 1000, mouth = hat && hat.userData.mouth;
    if (!hat || hat.parent !== h) return;   // (on Harry's head in step 8: the step moves it)
    hat.scale.y = 1 + Math.sin(T * 2.2) * 0.025;
    if (mouth) { if (K.talk > 0) { K.talk -= dt; mouth.scale.y = 1 + Math.abs(Math.sin(T * 16)) * 2.6; } else mouth.scale.y = 1; }
    if (K.look) { const p = h.position, want = Math.atan2(player.pos.x - (p.x), player.pos.z - (p.z)) - h.rotation.y; let dy = want - hat.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); hat.rotation.y += dy * Math.min(1, dt * 2); }
  }
  return {
    begin(step, resumed, cp) {
      K.active = true; K.spell = null; K.assist = 0; if (K.cur.room) leave();
      try { bsCss(); document.body.classList.add('bsHigh', 'bsHatOff'); document.body.classList.toggle('bsHall', step >= 1); } catch { /* ok */ }   // phone: the hint bubble up under the tracker; the free-play hat rests
      const m = M(step); if (!m) return;
      try { m.begin(resumed, cp || null); } catch (e) { console.warn('[big-sorting] begin -', e && e.message || e); }
    },
    update(dt, step) {
      watch();
      const m = M(step); if (!m) return;
      try { hatTick(dt); if (K.cur.room) m.tick(dt); else if (m.away) m.away(dt); } catch (e) { if (!K.err) { K.err = 1; console.warn('[big-sorting] tick -', e && e.message || e); } }
      if (K.assist && K.cur.room) { K.assistT -= dt; if (K.assistT <= 0) { K.assistT = 1.4; let more = false; try { more = m.next(); } catch { more = false; } if (!more) K.assist = 0; } }
    },
    goal(step, out) { const m = M(step); if (!m) return null; const r = roomOf(m); if (!K.inRoom(r)) return m.route ? m.route(out) : ctx.routeTo(r, out, VIA); return m.goal ? m.goal(out) : null; },
    tap(x, y, step) { const m = M(step); if (!m || !K.cur.room || !m.tap) return false; return m.tap(x, y); },
    glow(step, on) { const m = M(step); if (m && m.glow) m.glow(!!on); },
    together(step, fast) {
      const m = M(step); if (!m) return;
      if (fast) { try { if (m.fast) m.fast(); } catch { /* ok */ } closePanel(); K.done(step); return; }
      const r = roomOf(m); if (!K.inRoom(r)) { if (m.travel) m.travel(); else interiors.enter(r); }
      const go = (n = 0) => { if (!K.active || ctx.step !== step) return; if (K.cur.room && K.cur.step === step) { K.assist = 1; K.assistT = 1.0; return; } if (n < 160) setTimeout(() => go(n + 1), 250); }; go();
    },
    hintText(step, n) { const m = M(step); return m && n === 3 && m.hint3 ? m.hint3() : null; },
    lineText(step) { const m = M(step); if (!m) return null; const r = roomOf(m); if (!K.inRoom(r) && !(m.lineAway && m.lineAway())) return GO(r); return m.line ? m.line() : null; },
    end(finished) {
      K.active = false; document.body.classList.remove('bsHigh', 'bsHatOff', 'bsHall'); leave(); closePanel(); K.dropTargets();
      for (const m of mods) { try { if (m.end) m.end(finished); } catch { /* ok */ } }
    },
    state() {
      const o = { room: interiors.active || 'out', inStep: K.cur.room ? K.cur.step : -1, hat: !!K.hs, assist: K.assist, house: (delight() && delight().sorting.house()) || null };
      const m = M(ctx.step); if (m && m.state) { try { o.step = m.state(); } catch { o.step = null; } }
      try { const g = K.cur.g; let n = 0, t = 0; if (g) g.traverse(q => { if (!q.isMesh) return; let v = true; for (let p = q; p; p = p.parent) if (p.visible === false) v = false; if (!v || (q.isInstancedMesh && q.count === 0)) return; n++; const gg = q.geometry, per = (gg.index ? gg.index.count : gg.attributes.position.count) / 3; t += q.isInstancedMesh ? per * q.count : per; }); o.own = { draws: n, tris: Math.round(t) }; } catch { /* ok */ }
      return o;
    },
  };
}
