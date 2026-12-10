// Long quest G: "חג המולד בהוגוורטס" (Christmas at Hogwarts), helper a kitchen house-elf (an original light figure, no name).
// briefs/2026-12-10-quest-g-decisions.md. The morning before the feast the Great Hall is not ready: 1 light the candles on
// the quest's big fir by the dais (Incendio, an exact count), 2 the ornaments float out of their crate (Wingardium
// Leviosa) and hang in the order of the elf's strip, 3 set the elves' table from an order card, 4 find the presents by
// paper + ribbon in the common room (L2 / L3 also the entrance hall; one on the mantel: Accio), 5 build a snowman in the
// snowy courtyard (balls from biggest to smallest, then dress him from a picture), 6 the snowball game at painted boards
// (by hand, only at boards), 7 the crackers (memory pairs), 8 the star (Wingardium Leviosa, then Lumos), the presents for
// Harry in number order, the finale. Gentle: spells only at things, snowballs only at boards, no timer, no fail.
// This module: data + the step router + the kit (rooms AND the courtyard). Steps in -a/-b/-c/-d.js, panels / CSS / card
// art in -ui.js, 2D art in -art.js, meshes in -build.js, every Hebrew line in -words.js. Debug: __adv._ctx._party (._xmas).
import { Vector3, Group } from 'three';
import { TITLE, INTRO, STEPS, WHO, GO, HELPER, HOUSES, T } from './adventure-big-xmas-words.js';
import { makeA } from './adventure-big-xmas-a.js';
import { makeB } from './adventure-big-xmas-b.js';
import { makeC } from './adventure-big-xmas-c.js';
import { makeD } from './adventure-big-xmas-d.js';
import { closePanel } from './adventure-big-party-ui.js';
import { drawCard, drawKeep, bxmCss, strip } from './adventure-big-xmas-ui.js';
import { buildElf } from './adventure-big-xmas-build.js';
import { BLOOM } from './config.js';
import { makeFit } from './adventure-big-xmas-fit.js';

export const BIG_XMAS = {
  id: 'big-xmas', book: 'big', long: true, open: true, title: TITLE, ico: '🎄', col: '#8a1e2a', col2: '#f4ecd0', helper: { ico: '🧦', name: HELPER },
  confetti: ['🎄', '⭐', '❄️', '🎁'],
  intro: INTRO,
  steps: STEPS.map(([line, hints]) => ({ line, hints })),
  create: (ctx) => xmasScene(ctx),
  art: drawCard,
  keep: drawKeep,
};
export const YARD = { x: 0, z: 43 };   // the snowy courtyard's middle (SPOTS.courtyard is (0, 38): the views look south, the castle behind)
const VIA = ['entrancehall', 'staircase', 'greathall', 'commonroom'];
const LIVE = { K: null };
BIG_XMAS.steps.forEach((st, i) => Object.defineProperty(st, 'spell', { get: () => { const K = LIVE.K; return K && K.active && K.ctx.step === i ? K.spell : null; }, enumerable: true }));
export const houseKey = () => { try { return window.__game.delight.sorting.house() || null; } catch { return null; } };
export const house = () => HOUSES[houseKey()] || HOUSES.gryf;

function dispose(o) { o.traverse((q) => { if (!q.isMesh && !q.isPoints) return; if (q.userData.sharedGeo) return; try { q.geometry.dispose(); const m = q.material; if (m && m.map && !m.map.userData.keep) m.map.dispose(); if (m && m.dispose) m.dispose(); } catch { /* ok */ } }); }

function xmasScene(ctx) {
  const { interiors, player } = ctx;
  const done0 = {};
  const K = {
    ctx, interiors, player, WHO, active: false, spell: null, dbg: {}, cur: { room: null, step: -1, g: null }, assist: 0, assistT: 0, elves: [], cols: [],
    lv: () => ctx.level,
    say: (t, sec = 3.5) => ctx.say(t, WHO, sec),
    done: (i) => { if (done0[i] || ctx.step !== i) return; done0[i] = 1; K.assist = 0; ctx.done(i); },
    cp: (d) => ctx.checkpoint(d),
    out: () => !interiors.active && !!player.model && player.model.visible !== false,
    inRoom: (id) => (id === 'out' ? K.out() && Math.hypot(player.pos.x - YARD.x, player.pos.z - YARD.z) < 26 : interiors.active === id && !!(interiors.room && interiors.room.group)),
    Y: () => (interiors.active && interiors.room && interiors.room.group ? interiors.room.group.position.y : 0),
    hAt: (x, z) => { try { return player.heightAt(x, z); } catch { return 0; } },
    R: () => Math.max(40, Math.min(innerWidth, innerHeight) * 0.07),
    phone: () => innerWidth / Math.max(1, innerHeight) < 0.8,
    // a world point: in a room y is above its floor; outside above the ground
    W: (x, y, z, out = new Vector3()) => out.set(x, (interiors.active ? K.Y() : K.hAt(x, z)) + y, z),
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
    soon(ok, fn, n = 0) { if (!K.active) return; if (ok()) { try { fn(); } catch (e) { console.warn('[big-xmas] soon -', e && e.message || e); } return; } if (n < 200) setTimeout(() => K.soon(ok, fn, n + 1), 250); },
    later(ms, fn) { const st = ctx.step; setTimeout(() => { if (K.active && ctx.step === st) { try { fn(); } catch (e) { console.warn('[big-xmas] later -', e && e.message || e); } } }, ms); },
    sfx(k, ...a) { try { window.HPFun.sfx[k](...a); } catch { /* no audio */ } },
    toast(e, t, ms = 1200) { try { window.HPFun.toast(e, t, ms); } catch { /* ok */ } },
    burst(v, col = 0xffe07a, n = 18) { ctx.burst(v.x, v.y, v.z, col, n, 2, 0.9, 0.22, -0.6); },
    // an elf at (x, z) facing yaw, local to the step's group g (a room: y 0 is the floor; outside: the ground)
    elf(g, x, z, yaw, hat = 0xd03a3a) { const e = buildElf(hat); e.position.set(x, interiors.active ? 0 : K.hAt(x, z), z); e.rotation.y = yaw; e.userData.base = e.position.y; e.userData.ph = Math.random() * 6; g.add(e); K.elves.push(e); return e; },
    clap(on) { for (const e of K.elves) e.userData.clap = on ? 3 : 0; },
    // colliders round the quest's things while their view is built (player.colliders is replaced per room: only spliced if present)
    col(list) { const C = player.colliders; if (!Array.isArray(C)) return; for (const c of list) { C.push(c); K.cols.push(c); } },
    trip(room) {
      if (room === 'out') { if (interiors.active) interiors.exit(); K.soon(() => K.out(), () => { try { player.teleport(0, 39); } catch { /* ok */ } }); }
      else if (interiors.active !== room) interiors.enter(room);
    },
    // sunlit snow over a whole view crosses the bloom threshold (a white haze over everything, measured 10 Dec): while the
    // snowy yard is built the threshold goes up (the public __game.post.set), and it is put back the moment the view goes
    bloom(on) { try { const P = window.__game.post; if (!P || !P.set) return; P.set({ threshold: on ? 2.6 : BLOOM.threshold }); K.bloomed = on; } catch { /* no post tier */ } },
    v1: new Vector3(), v2: new Vector3(),
  };
  const mods = [...makeA(K), ...makeB(K), ...makeC(K), ...makeD(K)];
  K.fit = makeFit(K); K.fitPts = () => { const m = M(ctx.step); return m && m.pts && K.cur.room ? m.pts() : null; };
  ctx._xmas = K.dbg; ctx._party = K.dbg;   // (the long-quest test lib reads ctx._party)
  LIVE.K = K;
  const M = (i) => mods[i] || null;
  const roomOf = (m) => (typeof m.room === 'function' ? m.room() : m.room);
  const key = () => interiors.active || 'out';
  function leave() {
    const c = K.cur, m = M(c.step);
    if (c.room) { try { if (m) m.leave(); } catch (e) { console.warn('[big-xmas] leave -', e && e.message || e); } }
    if (c.g) { if (c.g.parent) c.g.parent.remove(c.g); dispose(c.g); }
    const C = player.colliders; if (Array.isArray(C)) for (const q of K.cols) { const i = C.indexOf(q); if (i >= 0) C.splice(i, 1); }
    if (K.bloomed) K.bloom(false);
    if (K.fit) K.fit.reset();
    K.cols.length = 0; K.elves.length = 0; c.room = null; c.g = null; c.step = -1;
  }
  function watch() {
    const st = ctx.step, m = M(st), r = m && roomOf(m), want = K.active && m && K.inRoom(r);
    if (want && (K.cur.room !== key() || K.cur.step !== st)) {
      leave(); K.cur.room = key(); K.cur.step = st;
      const g = new Group(); g.name = 'bxm-root'; (r === 'out' ? ctx.scene : interiors.room.group).add(g); K.cur.g = g;
      try { m.enter(g); } catch (e) { console.warn('[big-xmas] enter -', e && e.message || e); }
    } else if (!want && K.cur.room) leave();
  }
  // free play that rests: in the hall the free-play Sorting Hat (quest D's bsHatOff switch) and the walk-up prompts (CSS on
  // bxmHall); in the courtyard the prompts (CSS on bxmYard), the hidden coins and ground toys (the boStreet switch). The
  // roaming teachers and the dog already rest while any adventure runs (roam.js / dog-free.js).
  function places() {
    const b = document.body.classList, m = M(ctx.step), r = m && roomOf(m);
    const hall = K.active && interiors.active === 'greathall' && r === 'greathall', yard = K.active && r === 'out' && K.inRoom('out');
    if (b.contains('bxmHall') !== hall) { b.toggle('bxmHall', hall); b.toggle('bsHatOff', hall); }
    if (b.contains('bxmYard') !== yard) { b.toggle('bxmYard', yard); b.toggle('boStreet', yard); }
  }
  function autoTrip(m) { K.later(1600, () => { const r = m.trip ? m.trip() : roomOf(m); if (r && !K.inRoom(roomOf(m))) { K.say(r === 'out' ? T.travelOut : T.travel, 3); K.later(1400, () => { if (!K.inRoom(roomOf(m))) K.trip(r); }); } }); }
  return {
    begin(step, resumed, cp) {
      K.active = true; K.spell = null; K.assist = 0; if (K.cur.room) leave();
      try { bxmCss(); document.body.classList.add('bxmHigh'); } catch { /* ok */ }
      strip(null);
      const m = M(step); if (!m) return;
      try { m.begin(resumed, cp || null); } catch (e) { console.warn('[big-xmas] begin -', e && e.message || e) }
      autoTrip(m);
    },
    update(dt, step) {
      watch(); places(); K.fit.tick(dt);
      const m = M(step); if (!m) return;
      try {
        if (K.cur.room) { m.tick(dt); const t = performance.now() / 1000; for (const e of K.elves) { const c = e.userData.clap > 0; if (c) e.userData.clap -= dt; e.position.y = e.userData.base + (c ? Math.abs(Math.sin(t * 9 + e.userData.ph)) * 0.14 : Math.abs(Math.sin(t * 2 + e.userData.ph)) * 0.03); } }
      } catch (e) { if (!K.err) { K.err = 1; console.warn('[big-xmas] tick -', e && e.message || e); } }
      if (K.assist && K.cur.room) { K.assistT -= dt; if (K.assistT <= 0) { K.assistT = 1.4; let more = false; try { more = m.next(); } catch { more = false; } if (!more) K.assist = 0; } }
    },
    goal(step, out) { const m = M(step); if (!m) return null; const r = roomOf(m); if (!K.inRoom(r)) { if (r === 'out') return interiors.active ? ctx.routeTo('out', out) : K.W(0, 0, 39, out); return ctx.routeTo(r, out, VIA); } return m.goal ? m.goal(out) : null; },
    tap(x, y, step) { const m = M(step); if (!m || !K.cur.room || !m.tap) return false; return m.tap(x, y); },
    glow(step, on) { const m = M(step); if (m && m.glow) m.glow(!!on); },
    together(step, fast) {
      const m = M(step); if (!m) return;
      if (fast) { try { if (m.fast) m.fast(); } catch { /* ok */ } closePanel(); strip(null); K.done(step); return; }
      const r = roomOf(m); if (!K.inRoom(r)) K.trip(r);
      K.soon(() => !!K.cur.room && K.cur.step === step, () => { K.assist = 1; K.assistT = 1.0; });
    },
    hintText(step, n) { const m = M(step); return m && n === 3 && m.hint3 ? m.hint3() : null; },
    lineText(step) { const m = M(step); if (!m) return null; const r = roomOf(m); if (!K.inRoom(r)) return (m.lineAway && m.lineAway()) || GO(r); return m.line ? m.line() : null; },
    end(finished) {
      K.active = false; const b = document.body.classList; b.remove('bxmHigh');
      if (b.contains('bxmHall')) b.remove('bxmHall', 'bsHatOff'); if (b.contains('bxmYard')) b.remove('bxmYard', 'boStreet');
      leave(); closePanel(); strip(null); K.dropTargets();
      for (const m of mods) { try { if (m.end) m.end(finished); } catch { /* ok */ } }
    },
    state() {
      const o = { room: interiors.active || 'out', inStep: K.cur.room ? K.cur.step : -1, assist: K.assist, house: houseKey(), cls: ['bxmHall', 'bxmYard', 'bxmHigh'].filter(c => document.body.classList.contains(c)), fit: K.fit.state() };
      const m = M(ctx.step); if (m && m.state) { try { o.step = m.state(); } catch { o.step = null; } }
      try { const g = K.cur.g; let n = 0, t = 0; if (g) g.traverse(q => { if (!q.isMesh && !q.isPoints) return; let v = true; for (let p = q; p; p = p.parent) if (p.visible === false) v = false; if (!v || (q.isInstancedMesh && q.count === 0)) return; n++; if (q.isPoints) return; const gg = q.geometry, per = (gg.index ? gg.index.count : gg.attributes.position.count) / 3; t += q.isInstancedMesh ? per * q.count : per; }); o.own = { draws: n, tris: Math.round(t) }; } catch { /* ok */ }
      return o;
    },
  };
}
