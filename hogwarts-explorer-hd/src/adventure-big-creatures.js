// Long quest F: "יום החיות של האגריד" (a creature-care day), helper the game's own Hagrid. briefs/2026-12-09-quest-f-
// decisions.md. 1 fill Hagrid's feed basket round the hut (one bag hangs on a high hook: Accio), 2 Buckbeak: the bow (wait
// without touching) and counting out fish, 3 warm the egg in a straw nest (Incendio on the lanterns, blankets that add up),
// 4 follow the shiny-lover's trail along the sunny forest edge (forks continue a pattern), 5 sort his treasure into
// Hagrid's boxes, 6 the egg hatched: make the hatchling cosy and rock it to sleep, 7 Hagrid's big scales (number bonds),
// 8 the parade through numbered flower gates with the creatures following. Gentle: spells only at things, no timer, no fail.
// Hagrid: characters.js shows ONE Hagrid; within 40 m of the paddock (the whole quest area) that is the paddock teacher
// (lessons.js, at HAG). Every step is staged on the east lawn around him; he speaks through the hint bubble.
// This module: data + the step router + the kit. Steps in -a/-b/-c/-d.js, Buckbeak in -bb.js, panels / CSS / card art in
// -ui.js / -ui2.js, meshes in -build.js, every Hebrew line in -words.js. Debug: __adv._ctx._party (also ._creatures).
import { Vector3, Group } from 'three';
import { TITLE, INTRO, STEPS, WHO, GO, HELPER, HOUSES, T } from './adventure-big-creatures-words.js';
import { makeA } from './adventure-big-creatures-a.js';
import { makeB } from './adventure-big-creatures-b.js';
import { makeC } from './adventure-big-creatures-c.js';
import { makeD } from './adventure-big-creatures-d.js';
import { closePanel } from './adventure-big-party-ui.js';
import { drawCard, drawKeep, bcrCss, feedStrip } from './adventure-big-creatures-ui.js';
import { createBB } from './adventure-big-creatures-bb.js';

export const BIG_CREATURES = {
  id: 'big-creatures', book: 'big', long: true, open: true, title: TITLE, ico: '🐾', col: '#5a7a2a', col2: '#f4e8c0', helper: { ico: '🧔', name: HELPER },
  confetti: ['🐾', '🌸', '🪶', '⭐'],
  intro: INTRO,
  steps: STEPS.map(([line, hints]) => ({ line, hints })),
  create: (ctx) => creaturesScene(ctx),
  art: drawCard,
  keep: drawKeep,
};
export const HAG = { x: 71, z: 47.4 };     // lessons.js: the paddock teacher Hagrid (the one shown anywhere within 40 m of the paddock)
export const YARD = { x: 80, z: 45 };      // the quest's middle: between the hut (86, 42), the paddock (74, 50) and the forest edge
export const ARRIVE = { x: 76, z: 41 };    // where the trip puts Harry (on the open lawn west of the hut)
const LIVE = { K: null };
BIG_CREATURES.steps.forEach((st, i) => Object.defineProperty(st, 'spell', { get: () => { const K = LIVE.K; return K && K.active && K.ctx.step === i ? K.spell : null; }, enumerable: true }));
export const houseKey = () => { try { return window.__game.delight.sorting.house() || null; } catch { return null; } };
export const house = () => HOUSES[houseKey()] || HOUSES.gryf;

function dispose(o) { o.traverse((q) => { if (!q.isMesh || q.userData.sharedGeo) return; try { q.geometry.dispose(); const m = q.material; if (m && m.map && !m.map.userData.keep) m.map.dispose(); if (m && m.dispose && !m.userData.keep) m.dispose(); } catch { /* ok */ } }); }

function creaturesScene(ctx) {
  const { interiors, player } = ctx;
  const done0 = {};
  const K = {
    ctx, interiors, player, WHO, active: false, spell: null, dbg: {}, cur: { step: -1, g: null }, assist: 0, assistT: 0,
    lv: () => ctx.level,
    say: (t, sec = 3.5) => ctx.say(t, WHO, sec),
    done: (i) => { if (done0[i] || ctx.step !== i) return; done0[i] = 1; K.assist = 0; ctx.done(i); },
    cp: (d) => ctx.checkpoint(d),
    out: () => !interiors.active && !!player.model && player.model.visible !== false,
    yardD: () => Math.hypot(player.pos.x - YARD.x, player.pos.z - YARD.z),
    inYard: (r = 34) => K.out() && K.yardD() < r,
    hAt: (x, z) => { try { return player.heightAt(x, z); } catch { return 0; } },
    R: () => Math.max(40, Math.min(innerWidth, innerHeight) * 0.07),
    phone: () => innerWidth / Math.max(1, innerHeight) < 0.8,
    W: (x, y, z, out = new Vector3()) => out.set(x, K.hAt(x, z) + y, z),
    dist: (x, z) => Math.hypot(player.pos.x - x, player.pos.z - z),
    near(v, x, y) { const s = ctx.screen(v); return s.on ? Math.hypot(s.x - x, s.y - y) : 1e9; },
    pick(pts, x, y, r = K.R()) { let b = -1, bd = r; pts.forEach((v, i) => { if (!v) return; const d = K.near(v, x, y); if (d < bd) { bd = d; b = i; } }); return b; },
    // Harry at (sx, sz) facing (tx, tz); the lens behind him (opt.pad / opt.phone override side, pitch, dist)
    view(sx, sz, tx, tz, opt = {}) {
      try {
        const ph = K.phone(), o = (ph ? opt.phone : opt.pad) || {}, C = player.cam;
        if (sx != null) player.teleport(sx, sz); else { sx = player.pos.x; sz = player.pos.z; }
        const yaw = Math.atan2(tx - sx, tz - sz);
        player.yaw = yaw; if (player.model) player.model.rotation.y = yaw;
        if (C) { C.yaw = yaw + Math.PI + (o.side ?? opt.side ?? (ph ? 0.15 : 0.3)); C.pitch = o.pitch ?? opt.pitch ?? 0.3; C.dist = o.dist ?? opt.dist ?? (ph ? 6.6 : 6.0); C.userControlled = false; C.idle = 0; }
      } catch { /* ok */ }
    },
    targets: [],
    fi: () => { try { return window.__game.freecast._internal; } catch { return null; } },
    onWheel(k) { const e = document.querySelector('#fcWheel .sp'); if (!e) { const F = K.fi(); return !!(F && F.SP && F.SP[k]); } return !!document.querySelector('#fcWheel .sp[data-k="' + k + '"]'); },
    addTarget(t) { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) { FI.TARGETS.push(t); K.targets.push(t); } return t; },
    dropTargets() { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) for (const t of K.targets) { const i = FI.TARGETS.indexOf(t); if (i >= 0) FI.TARGETS.splice(i, 1); } K.targets.length = 0; },
    soon(ok, fn, n = 0) { if (!K.active) return; if (ok()) { try { fn(); } catch (e) { console.warn('[big-creatures] soon -', e && e.message || e); } return; } if (n < 160) setTimeout(() => K.soon(ok, fn, n + 1), 250); },
    later(ms, fn) { const st = ctx.step; setTimeout(() => { if (K.active && ctx.step === st) { try { fn(); } catch (e) { console.warn('[big-creatures] later -', e && e.message || e); } } }, ms); },
    sfx(k, ...a) { try { window.HPFun.sfx[k](...a); } catch { /* no audio */ } },
    toast(e, t, ms = 1200) { try { window.HPFun.toast(e, t, ms); } catch { /* ok */ } },
    burst(v, col = 0xffe07a, n = 18) { ctx.burst(v.x, v.y, v.z, col, n, 2, 0.9, 0.22, -0.6); },
    bubble(v, t, sec = 2.6, id = null) { try { window.HPFun.say(v, t, sec, id); } catch { /* ok */ } },
    hagW: (o = new Vector3()) => K.W(HAG.x, 3.4, HAG.z, o),
    // a trip from anywhere (the quest's automatic walk): out of the castle, then to the lawn west of the hut
    travel(x = ARRIVE.x, z = ARRIVE.z) { if (interiors.active) interiors.exit(); K.soon(() => K.out(), () => { try { player.teleport(x, z); } catch { /* ok */ } }); },
    v1: new Vector3(), v2: new Vector3(),
  };
  K.bb = createBB(K);
  const mods = [...makeA(K), ...makeB(K), ...makeC(K), ...makeD(K)];
  ctx._creatures = K.dbg; ctx._party = K.dbg;   // (the long-quest test lib reads ctx._party)
  LIVE.K = K;
  const M = (i) => mods[i] || null;
  function leave() {
    const c = K.cur, m = M(c.step);
    if (c.g) { try { if (m) m.leave(); } catch (e) { console.warn('[big-creatures] leave -', e && e.message || e); } if (c.g.parent) c.g.parent.remove(c.g); dispose(c.g); }
    c.g = null; c.step = -1; K.bb.hide();
  }
  function watch() {
    const st = ctx.step, m = M(st), want = K.active && m && K.inYard(m.r || 34);
    if (want && K.cur.step !== st) {
      leave(); K.cur.step = st;
      const g = new Group(); g.name = 'bcr-root'; ctx.scene.add(g); K.cur.g = g;
      try { m.enter(g); } catch (e) { console.warn('[big-creatures] enter -', e && e.message || e); }
    } else if (!want && K.cur.g) leave();
  }
  // free play that rests while the quest is on the lawn: walk-up prompts (lesson ▶, Floo, ...) via CSS on bcrYard; the
  // hidden coins and ground toys through the existing boStreet switch (hidden-coins.js / backpack-toys*.js). The free-play
  // Buckbeak and the dog already leave the world while any adventure runs (buckbeak-free.js / dog-free.js).
  function places() {
    const on = K.active && K.inYard(40), b = document.body.classList;
    if (b.contains('bcrYard') !== on) { b.toggle('bcrYard', on); b.toggle('boStreet', on); }
  }
  function autoTrip(step) { K.later(1600, () => { if (!K.inYard()) { K.say(T.travel, 3); K.later(1400, () => { if (!K.inYard()) K.travel(); }); } }); void step; }
  return {
    begin(step, resumed, cp) {
      K.active = true; K.spell = null; K.assist = 0; if (K.cur.g) leave();
      try { bcrCss(); document.body.classList.add('bcrHigh'); } catch { /* ok */ }   // phone: the hint bubble up under the tracker
      feedStrip(null);
      const m = M(step); if (!m) return;
      try { m.begin(resumed, cp || null); } catch (e) { console.warn('[big-creatures] begin -', e && e.message || e); }
      autoTrip(step);
    },
    update(dt, step) {
      watch(); places();
      const m = M(step); if (!m) return;
      try { K.bb.tick(dt); if (K.cur.g) m.tick(dt); } catch (e) { if (!K.err) { K.err = 1; console.warn('[big-creatures] tick -', e && e.message || e); } }
      if (K.assist && K.cur.g) { K.assistT -= dt; if (K.assistT <= 0) { K.assistT = 1.4; let more = false; try { more = m.next(); } catch { more = false; } if (!more) K.assist = 0; } }
    },
    goal(step, out) { const m = M(step); if (!m) return null; if (interiors.active) return ctx.routeTo('out', out); if (!K.inYard(m.r || 34)) return K.W(ARRIVE.x, 0, ARRIVE.z, out); return m.goal ? m.goal(out) : null; },
    tap(x, y, step) { const m = M(step); if (!m || !K.cur.g || !m.tap) return false; return m.tap(x, y); },
    glow(step, on) { const m = M(step); if (m && m.glow) m.glow(!!on); },
    together(step, fast) {
      const m = M(step); if (!m) return;
      if (fast) { try { if (m.fast) m.fast(); } catch { /* ok */ } closePanel(); K.done(step); return; }
      if (!K.inYard(m.r || 34)) K.travel();
      K.soon(() => !!K.cur.g && K.cur.step === step, () => { K.assist = 1; K.assistT = 1.0; });
    },
    hintText(step, n) { const m = M(step); return m && n === 3 && m.hint3 ? m.hint3() : null; },
    lineText(step) { const m = M(step); if (!m) return null; if (!K.inYard(m.r || 34)) return GO(); return m.line ? m.line() : null; },
    end(finished) {
      K.active = false; const b = document.body.classList; b.remove('bcrHigh'); if (b.contains('bcrYard')) b.remove('bcrYard', 'boStreet');
      leave(); closePanel(); feedStrip(null); K.dropTargets(); K.bb.drop();
      for (const m of mods) { try { if (m.end) m.end(finished); } catch { /* ok */ } }
    },
    state() {
      const o = { room: interiors.active || 'out', inStep: K.cur.g ? K.cur.step : -1, assist: K.assist, house: houseKey(), yardD: +K.yardD().toFixed(1), bb: K.bb.state() };
      const m = M(ctx.step); if (m && m.state) { try { o.step = m.state(); } catch { o.step = null; } }
      try { const g = K.cur.g; let n = 0, t = 0; if (g) g.traverse(q => { if (!q.isMesh) return; let v = true; for (let p = q; p; p = p.parent) if (p.visible === false) v = false; if (!v || (q.isInstancedMesh && q.count === 0)) return; n++; const gg = q.geometry, per = (gg.index ? gg.index.count : gg.attributes.position.count) / 3; t += q.isInstancedMesh ? per * q.count : per; }); o.own = { draws: n, tris: Math.round(t) }; } catch { /* ok */ }
      return o;
    },
  };
}
