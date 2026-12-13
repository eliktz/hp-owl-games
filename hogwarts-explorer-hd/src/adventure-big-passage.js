// Long quest J: "המעברים הסודיים" (secret passages and a map treasure hunt). briefs/2026-12-13-quest-j-decisions.md.
// Helper: 📜 the map itself (it "writes" its lines in the hint bubble as "📜 המפה"; no figure). The quest draws its own small
// parchment chip (#bjpMap) and panels; it never calls marauder-map.js. 1 the common room: the parchment on a little table,
// the castle plan and the footprints; 2 the library: the quest's bookcase, the right book swings it open; 3 the tunnel
// `bjtun` (dark blue until Lumos at the lantern, then the forks); 4 the staircase hall: out behind a tapestry, the second one's
// woven pictures (find the identical pair) roll it up; 5 the entrance hall: the armour's shield rings turned to the map's
// picture, it steps aside; 6 the tunnel again: the stream and the numbered stepping stones; 7 the round door: the key that
// fits the keyhole + Alohomora; 8 the vault `bjvault`: the marks in the order of the journey open the mapmakers' box.
// Travel is automatic (a short warm fade). ⏸ / leave / the end inside a quest room brings Harry back to the castle.
// This module: data + the router + the kit. Steps in -a/-b/-c/-d.js; debug __adv._ctx._party.
import { Vector3, Group, Color } from 'three';
import { TITLE, INTRO, STEPS, WHO, T, GO, HOUSES } from './adventure-big-passage-words.js';
import { closePanel } from './adventure-big-party-ui.js';
import { drawCard, drawKeep, bjpCss, strip } from './adventure-big-passage-ui.js';
import { makeFit } from './adventure-big-xmas-fit.js';
import { LIVE as ROOMLV } from './adventure-big-passage-rooms.js';
import { makeA } from './adventure-big-passage-a.js';
import { makeB } from './adventure-big-passage-b.js';
import { makeC } from './adventure-big-passage-c.js';
import { makeD } from './adventure-big-passage-d.js';

export const BIG_PASSAGE = {
  id: 'big-passage', book: 'big', long: true, open: true, title: TITLE, ico: '🗝️', col: '#5a3a1a', col2: '#f0d890', helper: { ico: '📜', name: 'המפה' },
  confetti: ['🗝️', '📜', '👣', '✨'],
  intro: INTRO,
  steps: STEPS.map(([line, hints]) => ({ line, hints })),
  create: (ctx) => passageScene(ctx),
  art: drawCard,
  keep: drawKeep,
};
export const MINE = ['bjtun', 'bjvault'];
const LIVE = { K: null };
BIG_PASSAGE.steps.forEach((st, i) => Object.defineProperty(st, 'spell', { get: () => { const K = LIVE.K; return K && K.active && K.ctx.step === i ? K.spell : null; }, enumerable: true }));
export const houseKey = () => { try { return window.__game.delight.sorting.house() || null; } catch { return null; } };
export const house = () => HOUSES[houseKey()] || HOUSES.gryf;
// the marks each opened door leaves on the parchment (step 8 asks for them in this order)
export const JOURNEY = ['book', 'lantern', 'tapestry', 'shield', 'stone', 'key'];
// the quest rooms' light, dim (before Lumos) and warm: [background, fog, fog density, ambient colour, ambient, hemi sky, hemi ground, hemi, stone tint, stone emissive]
const DIM = [0x0a0e1a, 0x18223a, 0.03, 0x8aa0d8, 0.62, 0x7088c8, 0x283048, 0.55, 0x8494c8, 0x101a34];
const WARM = [0x140c06, 0x3a2414, 0.018, 0xffd8a8, 0.9, 0xffe2b8, 0x5a3a20, 0.72, 0xffffff, 0x2a1a0c];
const FROM_KEY = 'hpPassFrom1';
function dispose(o) { o.traverse((q) => { if (!q.isMesh && !q.isPoints) return; if (q.userData.sharedGeo) return; try { q.geometry.dispose(); const m = q.material; if (m && m.map && !m.map.userData.keep) m.map.dispose(); if (m && m.dispose) m.dispose(); } catch { /* ok */ } }); }
const lerpHex = (a, b, k, c = new Color()) => c.setHex(a).lerp(new Color(b), k);

function passageScene(ctx) {
  const { interiors, player, scene } = ctx;
  const done0 = {};
  const K = {
    ctx, interiors, player, WHO, active: false, spell: null, dbg: {}, cur: { room: null, step: -1, g: null }, assist: 0, assistT: 0, cols: [], tripT: 0, away: 0, lit: 1, litTo: 1,
    lv: () => ctx.level,
    say: (t, sec = 3.5) => ctx.say(t, WHO, sec),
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
        K.hide = null; if (sx != null) player.teleport(sx, sz); else { sx = player.pos.x; sz = player.pos.z; }
        const yaw = Math.atan2(tx - sx, tz - sz);
        player.yaw = yaw; if (player.model) player.model.rotation.y = yaw;
        if (C) { C.headY = o.head ?? 1.6; C.yaw = o.cy != null ? o.cy : yaw + Math.PI + (o.side ?? (ph ? 0.1 : 0.3)); C.pitch = o.pitch ?? 0.3; C.dist = o.dist ?? (ph ? 5.6 : 4.6); C.userControlled = false; C.idle = 0; }
        if (K.fit) K.fit.start();
      } catch { /* ok */ }
    },
    // frame a hidden door square-on: the camera faces the wall (normal n into the room), Harry stands beside the door on
    // the screen's right (o.b past its edge, o.a off the wall), the camera sits o.D off the wall between door and Harry
    frame(d, opt = {}) {
      try {
        const ph = K.phone(), o = (ph ? opt.phone : opt.pad) || {}, C = player.cam, rx = d.nz, rz = -d.nx, off = ph ? 0 : (d.w / 2 + (o.b ?? 0.35)) * (d.sd || 1);
        const hx = d.x + d.nx * (o.a ?? 0.9) + rx * off, hz = d.z + d.nz * (o.a ?? 0.9) + rz * off;
        const cx = d.x + d.nx * (o.D ?? 4.5) + rx * off * (o.k ?? 0.3), cz = d.z + d.nz * (o.D ?? 4.5) + rz * off * (o.k ?? 0.3);
        player.teleport(hx, hz); K.hide = ph ? { x: hx, z: hz } : null; const yaw = Math.atan2(d.x - hx, d.z - hz); player.yaw = yaw; if (player.model) player.model.rotation.y = yaw;
        const pitch = o.pitch ?? 0.14; if (C) { C.headY = o.head ?? 1.6; C.yaw = Math.atan2(cx - hx, cz - hz); C.pitch = pitch; C.dist = Math.hypot(cx - hx, cz - hz) / Math.cos(pitch); C.userControlled = false; C.idle = 0; }
        if (K.fit) K.fit.start();
      } catch { /* ok */ }
    },
    targets: [],
    fi: () => { try { return window.__game.freecast._internal; } catch { return null; } },
    onWheel(k) { const e = document.querySelector('#fcWheel .sp'); if (!e) { const F = K.fi(); return !!(F && F.SP && F.SP[k]); } return !!document.querySelector('#fcWheel .sp[data-k="' + k + '"]'); },
    addTarget(t) { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) { FI.TARGETS.push(t); K.targets.push(t); } return t; },
    dropTargets() { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) for (const t of K.targets) { const i = FI.TARGETS.indexOf(t); if (i >= 0) FI.TARGETS.splice(i, 1); } K.targets.length = 0; },
    lumosOn() { try { return K.fi().SP.lumos.isOn(); } catch { return false; } },
    soon(ok, fn, n = 0) { if (!K.active) return; if (ok()) { try { fn(); } catch (e) { console.warn('[big-passage] soon -', e && e.message || e); } return; } if (n < 200) setTimeout(() => K.soon(ok, fn, n + 1), 250); },
    later(ms, fn) { const st = ctx.step; setTimeout(() => { if (K.active && ctx.step === st) { try { fn(); } catch (e) { console.warn('[big-passage] later -', e && e.message || e); } } }, ms); },
    sfx(k, ...a) { try { window.HPFun.sfx[k](...a); } catch { /* no audio */ } },
    burst(v, col = 0xffe07a, n = 18) { ctx.burst(v.x, v.y, v.z, col, n, 2, 0.9, 0.22, -0.6); },
    col(list) { const C = player.colliders; if (!Array.isArray(C)) return; for (const c of list) { C.push(c); K.cols.push(c); } },
    fade(on) { let f = document.getElementById('bjpFade'); if (!f) { f = document.createElement('div'); f.id = 'bjpFade'; f.style.cssText = 'position:fixed;inset:0;z-index:15;pointer-events:none;background:#2a1a0c;opacity:0;transition:opacity .45s'; document.body.appendChild(f); } f.style.opacity = on ? '0.9' : '0'; },
    trip(room) {
      if (K.tripT > 0 || K.inRoom(room)) return; K.tripT = 4;
      K.fade(true); K.sfx('whoosh'); setTimeout(() => { if (K.active) interiors.enter(room); K.soon(() => K.inRoom(room), () => { K.fade(false); K.tripT = 0; }); }, 500);
    },
    // a short walk-through inside a room (a fade, a teleport, the fade lifts): the forks, the stones' second round
    hop(fn) { K.fade(true); setTimeout(() => { try { fn(); } catch { /* ok */ } setTimeout(() => K.fade(false), 250); }, 480); },
    marks: () => JOURNEY.slice(0, Math.max(0, Math.min(6, ctx.step - 1))),
    v1: new Vector3(), v2: new Vector3(),
  };
  ROOMLV.mode = () => (ctx.step >= 5 ? 'stream' : 'forks'); ROOMLV.nf = () => ({ 1: 2, 2: 3, 3: 4 }[ctx.level] || 2);
  const mods = [...makeA(K), ...makeB(K), ...makeC(K), ...makeD(K)];
  K.fit = makeFit(K); K.fitPts = () => { const m = M(ctx.step); return m && m.pts && K.cur.room ? m.pts() : null; };
  ctx._passage = K.dbg; ctx._party = K.dbg;   // (the long-quest test lib reads ctx._party)
  LIVE.K = K;
  const M = (i) => mods[i] || null;
  // the quest rooms' light: captured from the castle's indoor look the first time, restored when Harry leaves them
  let L0 = null, lights = null, lastRoom = null;
  function grab() { if (!lights) { lights = {}; scene.traverse((o) => { if (o.isAmbientLight && !lights.amb) lights.amb = o; if (o.isHemisphereLight && !lights.hemi) lights.hemi = o; }); } return lights; }
  function look(k) {
    const Lg = grab(); if (!L0) L0 = { bg: scene.background && scene.background.isColor ? scene.background.getHex() : null, fc: scene.fog ? scene.fog.color.getHex() : 0, fd: scene.fog ? scene.fog.density : 0, ac: Lg.amb ? Lg.amb.color.getHex() : 0, ai: Lg.amb ? Lg.amb.intensity : 0, hc: Lg.hemi ? Lg.hemi.color.getHex() : 0, hg: Lg.hemi ? Lg.hemi.groundColor.getHex() : 0, hi: Lg.hemi ? Lg.hemi.intensity : 0 };
    const c = (i) => lerpHex(DIM[i], WARM[i], k), n = (i) => DIM[i] + (WARM[i] - DIM[i]) * k;
    scene.background = c(0); if (scene.fog) { scene.fog.color.copy(c(1)); scene.fog.density = n(2); }
    if (Lg.amb) { Lg.amb.color.copy(c(3)); Lg.amb.intensity = n(4); } if (Lg.hemi) { Lg.hemi.color.copy(c(5)); Lg.hemi.groundColor.copy(c(6)); Lg.hemi.intensity = n(7); }
    const sh = interiors.room && interiors.room.group && (interiors.room.group.getObjectByName('bjp-tun-shell') || interiors.room.group.getObjectByName('bjp-vault-shell'));
    if (sh) { sh.material.color.copy(c(8)); sh.material.emissive = c(9); }
  }
  function unlook() {
    if (!L0) return; const Lg = grab();
    if (L0.bg != null) scene.background = new Color(L0.bg); if (scene.fog) { scene.fog.color.setHex(L0.fc); scene.fog.density = L0.fd; }
    if (Lg.amb) { Lg.amb.color.setHex(L0.ac); Lg.amb.intensity = L0.ai; } if (Lg.hemi) { Lg.hemi.color.setHex(L0.hc); Lg.hemi.groundColor.setHex(L0.hg); Lg.hemi.intensity = L0.hi; }
    L0 = null;
  }
  function lightTick(dt) {
    const r = interiors.active, mine = MINE.includes(r);
    if (r !== lastRoom) { if (MINE.includes(lastRoom) && !mine) unlook(); lastRoom = r; if (mine) { K.lit = K.litTo; look(K.lit); } }
    if (mine && Math.abs(K.lit - K.litTo) > 0.001) { K.lit += Math.sign(K.litTo - K.lit) * Math.min(Math.abs(K.litTo - K.lit), dt / 1.6); look(K.lit); }
  }
  function leave() {
    const c = K.cur, m = M(c.step);
    if (c.room) { try { if (m) m.leave(); } catch (e) { console.warn('[big-passage] leave -', e && e.message || e); } }
    if (c.g) { if (c.g.parent) c.g.parent.remove(c.g); dispose(c.g); }
    const C = player.colliders; if (Array.isArray(C)) for (const q of K.cols) { const i = C.indexOf(q); if (i >= 0) C.splice(i, 1); }
    if (K.fit) K.fit.reset();
    K.hide = null; if (player.model) player.model.visible = true; if (player.cam) player.cam.headY = 1.6;
    K.cols.length = 0; c.room = null; c.g = null; c.step = -1;
  }
  function watch() {
    const st = ctx.step, m = M(st), want = K.active && m && K.inRoom(m.room);
    if (want && (K.cur.room !== interiors.active || K.cur.step !== st)) {
      leave(); K.cur.room = interiors.active; K.cur.step = st;
      const g = new Group(); g.name = 'bjp-root'; interiors.room.group.add(g); K.cur.g = g;
      try { m.enter(g); } catch (e) { console.warn('[big-passage] enter -', e && e.message || e); }
    } else if (!want && K.cur.room) leave();
  }
  // free play that rests in the step's room: prompts, door / map buttons (CSS on bjpRoom), coins / toys (boStreet) and the
  // free-play hat (bsHatOff); the free-play 📜 map button is already hidden by body.inAdv while any adventure runs
  function places() {
    const b = document.body.classList, m = M(ctx.step), on = K.active && !!m && K.inRoom(m.room);
    if (b.contains('bjpRoom') !== on) { b.toggle('bjpRoom', on); b.toggle('boStreet', on); b.toggle('bsHatOff', on); }
  }
  function autoTrip(m) { K.later(1300, () => { if (!K.inRoom(m.room)) { K.say(GO(m.room), 3); K.later(1200, () => K.trip(m.room)); } }); }
  function goHome() {
    let f = null; try { f = JSON.parse(localStorage.getItem(FROM_KEY) || 'null'); } catch { f = null; }
    if (MINE.includes(interiors.active)) { unlook(); interiors.exit(); if (f && f.room && !MINE.includes(f.room)) interiors.enter(f.room); else if (f && !f.room) { try { player.teleport(f.x, f.z); } catch { /* ok */ } } }
    K.fade(false); K.tripT = 0; lastRoom = null;
  }
  return {
    begin(step, resumed, cp) {
      K.active = true; K.spell = null; K.assist = 0; K.away = 0; if (K.cur.room) leave();
      if (step === 0 && !resumed && !MINE.includes(interiors.active)) { try { localStorage.setItem(FROM_KEY, JSON.stringify({ room: interiors.active || null, x: player.pos.x, z: player.pos.z })); } catch { /* ok */ } }
      try { bjpCss(); document.body.classList.add('bjpHigh'); } catch { /* ok */ }
      strip(null); closePanel(); K.litTo = step === 2 ? 0 : 1; K.lit = K.litTo;
      const m = M(step); if (!m) return;
      try { m.begin(resumed, cp || null); } catch (e) { console.warn('[big-passage] begin -', e && e.message || e); }
      if (MINE.includes(interiors.active)) look(K.lit);
      autoTrip(m);
    },
    update(dt, step) {
      if (K.tripT > 0) K.tripT -= dt;
      watch(); places(); lightTick(dt); K.fit.tick(dt);
      if (K.hide && Math.hypot(player.pos.x - K.hide.x, player.pos.z - K.hide.z) > 1.1) K.hide = null;   // (phones: Harry rests out of sight in a door close-up until he walks)
      if (player.model) { const v = !(K.hide && K.cur.room); if (player.model.visible !== v) player.model.visible = v; }
      const m = M(step); if (!m) return;
      if (K.active && !K.inRoom(m.room) && K.tripT <= 0) { K.away += dt; if (K.away > 6) { K.away = 0; K.say(GO(m.room), 3); K.trip(m.room); } } else K.away = 0;
      try { if (K.cur.room) m.tick(dt); } catch (e) { if (!K.err) { K.err = 1; console.warn('[big-passage] tick -', e && e.message || e); } }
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
      K.active = false; const b = document.body.classList; b.remove('bjpHigh', 'bjpStones');
      if (b.contains('bjpRoom')) b.remove('bjpRoom', 'boStreet', 'bsHatOff');
      leave(); closePanel(); strip(null); K.dropTargets(); K.fade(false);
      for (const m of mods) { try { if (m.end) m.end(finished); } catch { /* ok */ } }
      try { goHome(); } catch (e) { console.warn('[big-passage] home -', e && e.message || e); }
    },
    state() {
      const o = { room: interiors.active || 'out', inStep: K.cur.room ? K.cur.step : -1, assist: K.assist, house: houseKey(), lit: +K.lit.toFixed(2), cls: ['bjpRoom', 'bjpHigh'].filter(c => document.body.classList.contains(c)), fit: K.fit.state() };
      const m = M(ctx.step); if (m && m.state) { try { o.step = m.state(); } catch { o.step = null; } }
      try { let n = 0, t = 0; const count = (g) => g && g.traverse(q => { if (!q.isMesh && !q.isPoints) return; let v = true; for (let p = q; p; p = p.parent) if (p.visible === false) v = false; if (!v || (q.isInstancedMesh && q.count === 0)) return; n++; if (q.isPoints) return; const gg = q.geometry, per = (gg.index ? gg.index.count : gg.attributes.position.count) / 3; t += q.isInstancedMesh ? per * q.count : per; });
        if (MINE.includes(interiors.active)) count(interiors.room && interiors.room.group); else count(K.cur.g); o.own = { draws: n, tris: Math.round(t) }; } catch { /* ok */ }
      return o;
    },
  };
}
