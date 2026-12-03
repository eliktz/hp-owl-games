// Long quest C: "הינשופה האבודה" (the lost owl), helper Hermione. briefs/2026-11-28-long-quests-decisions.md, Quest C.
// Hedwig did not come back from a delivery in the snow: 1 white feathers in the tower (Lumos, Wingardium Leviosa), 2 only the
// white feathers along the lake path (walking), 3 the letter's floating pieces at the jetty (tap / Accio) + their order,
// 4 the bird's three-toed prints on the High Street to the Three Broomsticks sign, 5 the treat she likes by clues + three
// marks nearer each time -> she lands on Harry's arm, 6 the inn's fire (Incendio / three logs) + brushing the snow in a shown
// order, 7 the envelope with the tower's seal; she flies home and lands on her perch. Gentle: she is only cold and shy.
// This module: data + the step router + the kit (rooms, 'out' for the grounds, the lens, spell targets). Steps in -a/-b/-c/
// -finale.js, panels in -ui.js / -ui2.js, meshes in -build.js, every Hebrew line in -words.js. Debug: __adv._ctx._party.
import { Vector3, Group } from 'three';
import { FLOOR_Y } from './rooms.js';
import { TITLE, INTRO, STEPS, WHO, GO } from './adventure-big-owl-words.js';
import { buildHermione } from './adventure-big-owl-build.js';
import { makeA } from './adventure-big-owl-a.js';
import { makeB } from './adventure-big-owl-b.js';
import { makeC } from './adventure-big-owl-c.js';
import { makeFinale } from './adventure-big-owl-finale.js';
import { closePanel } from './adventure-big-party-ui.js';
import { drawCard, drawKeep, boCss } from './adventure-big-owl-ui.js';

export const BIG_OWL = {
  id: 'big-owl', book: 'big', long: true, open: true, title: TITLE, ico: '🦉', col: '#2a3a5a', col2: '#e8eef8', helper: { ico: '👧', name: 'הרמיוני' },
  confetti: ['🦉', '🪶', '✨', '❄️'],
  intro: INTRO,
  steps: STEPS.map(([line, hints]) => ({ line, hints })),
  create: (ctx) => owlScene(ctx),
  art: drawCard,
  keep: drawKeep,
};
const VIA = ['staircase', 'entrancehall'];
const LIVE = { K: null };
BIG_OWL.steps.forEach((st, i) => Object.defineProperty(st, 'spell', { get: () => { const K = LIVE.K; return K && K.active && K.ctx.step === i ? K.spell : null; }, enumerable: true }));

function dispose(o) { o.traverse((q) => { if (!q.isMesh || q.userData.sharedGeo) return; try { q.geometry.dispose(); const m = q.material; if (m && m.map) m.map.dispose(); if (m && m.dispose) m.dispose(); } catch { /* ok */ } }); }

function owlScene(ctx) {
  const { interiors, player } = ctx;
  const done0 = {};
  const K = {
    ctx, interiors, player, WHO, active: false, spell: null, dbg: {}, cur: { room: null, step: -1, g: null, her: null }, assist: 0, assistT: 0,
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
    near(v, x, y) { const s = ctx.screen(v); return s.on ? Math.hypot(s.x - x, s.y - y) : 1e9; },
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
    onWheel(k) { const e = document.querySelector('#fcWheel .sp'); if (!e) { const F = K.fi(); return !!(F && F.SP && F.SP[k]); } return !!document.querySelector('#fcWheel .sp[data-k="' + k + '"]'); },
    addTarget(t) { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) { FI.TARGETS.push(t); K.targets.push(t); } return t; },
    dropTargets() { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) for (const t of K.targets) { const i = FI.TARGETS.indexOf(t); if (i >= 0) FI.TARGETS.splice(i, 1); } K.targets.length = 0; },
    lumosOn() { try { return K.fi().SP.lumos.isOn(); } catch { return false; } },
    soon(ok, fn, n = 0) { if (!K.active) return; if (ok()) { try { fn(); } catch (e) { console.warn('[big-owl] soon -', e && e.message || e); } return; } if (n < 160) setTimeout(() => K.soon(ok, fn, n + 1), 250); },
    later(ms, fn) { const st = ctx.step; setTimeout(() => { if (K.active && ctx.step === st) { try { fn(); } catch (e) { console.warn('[big-owl] later -', e && e.message || e); } } }, ms); },
    sfx(k, ...a) { try { window.HPFun.sfx[k](...a); } catch { /* no audio */ } },
    toast(e, t, ms = 1200) { try { window.HPFun.toast(e, t, ms); } catch { /* ok */ } },
    burst(v, col = 0xffe07a, n = 18) { ctx.burst(v.x, v.y, v.z, col, n, 2, 0.9, 0.22, -0.6); },
    // while the street steps run: the wallet's hidden coins and the ground toys stay hidden (hidden-coins.js, backpack-toys*.js)
    street(on) { document.body.classList.toggle('boStreet', !!on); },
    // the tower's own owl decor would read as Hedwig on her perch: hidden while this quest's tower views run (restored on leave)
    hid: [],
    hideOwls(g) { K.showOwls(); const r = interiors.room && interiors.room.group; if (!r) return; r.traverse((o) => { if (o !== g && o.visible && /owl/i.test(o.name || '') && !/^bo-/.test(o.name)) { let mine = false; for (let p = o; p; p = p.parent) if (p === g) mine = true; if (!mine) { o.visible = false; K.hid.push(o); } } }); },
    showOwls() { for (const o of K.hid) o.visible = true; K.hid.length = 0; },
    v1: new Vector3(), v2: new Vector3(),
  };
  const mods = [...makeA(K), ...makeB(K), ...makeC(K), makeFinale(K)];
  ctx._owl = K.dbg; ctx._party = K.dbg;   // (the long-quest test lib reads ctx._party)
  LIVE.K = K;
  const M = (i) => mods[i] || null;
  const roomOf = (m) => (typeof m.room === 'function' ? m.room() : m.room);
  const key = () => (interiors.active ? interiors.room : 'out');
  function leave() {
    const c = K.cur, m = M(c.step);
    if (c.room) { try { if (m) m.leave(); } catch (e) { console.warn('[big-owl] leave -', e && e.message || e); } }
    K.showOwls(); if (c.g) { if (c.g.parent) c.g.parent.remove(c.g); dispose(c.g); }
    c.room = null; c.g = null; c.her = null; c.step = -1;
  }
  function watch() {
    const st = ctx.step, m = M(st), want = K.active && m && K.inRoom(roomOf(m));
    if (want && (K.cur.room !== key() || K.cur.step !== st)) {
      leave(); K.cur.room = key(); K.cur.step = st;
      const g = new Group(); g.name = 'bo-root'; (interiors.active ? interiors.room.group : ctx.scene).add(g); K.cur.g = g;
      const h = m.her && m.her(); if (h) { const f = buildHermione(); f.position.set(h.x, interiors.active ? 0 : K.hAt(h.x, h.z), h.z); f.rotation.y = h.yaw || 0; f.userData.base = h; g.add(f); K.cur.her = f; }
      if (interiors.active === 'tower') K.hideOwls(g);
      try { m.enter(g); } catch (e) { console.warn('[big-owl] enter -', e && e.message || e); }
    } else if (!want && K.cur.room) leave();
  }
  function herTick(dt) {
    const t = K.cur.her; if (!t) return; const b = t.userData.base, T = performance.now() / 1000;
    const want = Math.atan2(player.pos.x - b.x, player.pos.z - b.z); let dy = want - t.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); t.rotation.y += dy * Math.min(1, dt * 2);
    t.scale.y = 1 + Math.sin(T * 2.2) * 0.01 + (K.cheer > 0 ? Math.abs(Math.sin(T * 9)) * 0.05 : 0); if (K.cheer > 0) K.cheer -= dt;
  }
  return {
    begin(step, resumed, cp) {
      K.active = true; K.spell = null; K.assist = 0; if (K.cur.room) leave();
      try { boCss(); document.body.classList.add('boHigh'); } catch { /* ok */ }   // on a phone the hint bubble sits up under the tracker in every step
      K.street(step === 3 || step === 4 || step === 5);
      const m = M(step); if (!m) return;
      try { m.begin(resumed, cp || null); } catch (e) { console.warn('[big-owl] begin -', e && e.message || e); }
    },
    update(dt, step) {
      watch();
      const m = M(step); if (!m) return;
      try { herTick(dt); if (K.cur.room) m.tick(dt); else if (m.away) m.away(dt); } catch (e) { if (!K.err) { K.err = 1; console.warn('[big-owl] tick -', e && e.message || e); } }
      if (K.assist && K.cur.room) { K.assistT -= dt; if (K.assistT <= 0) { K.assistT = 1.4; let more = false; try { more = m.next(); } catch { more = false; } if (!more) K.assist = 0; } }
    },
    goal(step, out) { const m = M(step); if (!m) return null; const r = roomOf(m); if (!K.inRoom(r)) return m.route ? m.route(out) : ctx.routeTo(r === 'out' ? 'out' : r, out, VIA); return m.goal ? m.goal(out) : null; },
    tap(x, y, step) { const m = M(step); if (!m || !K.cur.room || !m.tap) return false; return m.tap(x, y); },
    glow(step, on) { const m = M(step); if (m && m.glow) m.glow(!!on); },
    together(step, fast) {
      const m = M(step); if (!m) return;
      if (fast) { try { if (m.fast) m.fast(); } catch { /* ok */ } closePanel(); K.done(step); return; }
      const r = roomOf(m); if (!K.inRoom(r)) { if (m.travel) m.travel(); else if (r === 'out') interiors.exit(); else interiors.enter(r); }
      K.soon(() => !!K.cur.room && K.cur.step === step, () => { K.assist = 1; K.assistT = 1.0; });
    },
    hintText(step, n) { const m = M(step); return m && n === 3 && m.hint3 ? m.hint3() : null; },
    lineText(step) { const m = M(step); if (!m) return null; const r = roomOf(m); if (!K.inRoom(r) && !(m.lineAway && m.lineAway())) return GO(m.goKey ? m.goKey() : r); return m.line ? m.line() : null; },
    end(finished) { K.active = false; document.body.classList.remove('boHigh'); K.street(false); leave(); closePanel(); K.dropTargets(); for (const m of mods) { try { if (m.end) m.end(finished); } catch { /* ok */ } } },
    state() {
      const o = { room: interiors.active || 'out', inStep: K.cur.room ? K.cur.step : -1, her: !!K.cur.her, assist: K.assist };
      const m = M(ctx.step); if (m && m.state) { try { o.step = m.state(); } catch { o.step = null; } }
      try { const g = K.cur.g; let n = 0, t = 0; if (g) g.traverse(q => { if (!q.isMesh) return; let v = true; for (let p = q; p; p = p.parent) if (p.visible === false) v = false; if (!v || (q.isInstancedMesh && q.count === 0)) return; n++; const gg = q.geometry, per = (gg.index ? gg.index.count : gg.attributes.position.count) / 3; t += q.isInstancedMesh ? per * q.count : per; }); o.own = { draws: n, tris: Math.round(t) }; o.hidOwls = K.hid.map(q => q.name); } catch { /* ok */ }
      return o;
    },
  };
}
