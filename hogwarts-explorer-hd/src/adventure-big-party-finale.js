// "מסיבת הפתעה להרמיוני", step 8: back through the passage to the common room; decorate before Hermione comes (Leviosa
// lifts the balloons, Incendio lights the lantern candles (Lumos near one lights it too), a tap on the vase: the trick wand
// from Zonko's makes flowers), then hide behind the sofa: Hermione comes in, delighted: "הפתעה!", confetti. Nothing startles.
import { Vector3 } from 'three';
import { buildBalloons, buildLantern, buildVase, buildHideRing } from './adventure-big-party-build.js';
import { buildChibi, animateChibi } from './chibi.js';

const DECO = {
  balloon0: { x: -2.2, z: 2.4, kind: 'balloon', spell: 'leviosa', name: 'הבלונים' },
  lantern0: { x: -5.4, z: 3.2, kind: 'lantern', spell: 'incendio', name: 'הפנס' },
  flowers: { x: 2.6, z: 1.6, kind: 'vase', spell: null, name: 'האגרטל' },
  balloon1: { x: 4.0, z: -2.4, kind: 'balloon', spell: 'leviosa', name: 'הבלונים' },
  lantern1: { x: 5.8, z: 4.2, kind: 'lantern', spell: 'incendio', name: 'הפנס' },
};
const ORDER = ['balloon0', 'lantern0', 'flowers', 'balloon1', 'lantern1'], NDECO = { 1: 3, 2: 4, 3: 5 };
const HIDE = { x: 1.7, z: -0.2 }, DOOR_IN = { x: 0, z: 7.2 }, HERM_TO = { x: 0.4, z: 2.8 };
const HINT3 = { leviosa: 'הבלונים: וינגארדיום לביוסה מרים אותם 🎈', incendio: 'הפנס: אינסנדיו מדליק את הנר 🔥', vase: 'גע באגרטל: שרביט התעלולים יעשה פרחים 💐' };
const SPELLS = ['leviosa', 'incendio', 'accio', 'alohomora', 'reparo', 'engorgio', 'reducio', 'aguamenti', 'glisseo', 'diffindo'];

export function makeFinale(K) {
  const { ctx, player, interiors } = K;
  const F = { N: 3, done: [], room: null, m: {}, ring: null, herm: null, phase: 'deco', t: 0, glow: false, wrongs: 0, travelT: 0, lumos0: false, assist: 0 };
  const list = () => ORDER.slice(0, F.N), left = () => list().filter(id => !F.done.includes(id));
  const decoW = (id, out = new Vector3()) => { const d = DECO[id], m = F.m[id]; return out.set(d.x, K.Y() + (d.kind === 'balloon' ? (m ? m.position.y : 0) + 0.6 : d.kind === 'lantern' ? 1.3 : 0.9), d.z); };
  function nearest() { let b = null, bd = 1e9; for (const id of left()) { const d = DECO[id], q = Math.hypot(d.x - player.pos.x, d.z - player.pos.z); if (q < bd) { bd = q; b = id; } } return b; }
  function drop() { for (const o of [...Object.values(F.m), F.ring, F.herm]) if (o && o.parent) o.parent.remove(o); F.m = {}; F.ring = null; F.herm = null; F.room = null; }
  function build() {
    drop(); F.room = interiors.room; const g = F.room.group;
    list().forEach((id, k) => { const d = DECO[id], m = d.kind === 'balloon' ? buildBalloons(k) : d.kind === 'lantern' ? buildLantern(k) : buildVase(); m.position.set(d.x, 0, d.z); g.add(m); F.m[id] = m; if (F.done.includes(id)) finish(id, true); });
  }
  function finish(id, quiet) {
    const m = F.m[id], d = DECO[id]; if (!m) return;
    if (d.kind === 'balloon') m.userData.up = quiet ? 1 : 0.001;
    if (d.kind === 'lantern') { m.userData.flame.visible = true; }
    if (d.kind === 'vase') m.userData.fl.visible = true;
  }
  function decorate(id) {
    if (F.done.includes(id) || F.phase !== 'deco' || ctx.step !== 7) return;
    F.done.push(id); ctx.poke(); ctx.checkpoint({ done: F.done.slice() }); finish(id, false);
    const v = decoW(id); ctx.burst(v.x, v.y, v.z, DECO[id].kind === 'vase' ? 0xff9ad8 : 0xffe07a, 20, 2, 0.9, 0.24, -0.5);
    try { window.HPFun.sfx.sparkle(); } catch { /* ok */ }
    if (!left().length) { F.phase = 'hide'; K.say('הכול מוכן! מהר, מתחבאים מאחורי הספה! 🤫', 4); addRing(); }
    else K.say({ balloon: 'הבלונים עפים למעלה! 🎈', lantern: 'הפנס דולק! 🏮', vase: 'פוף! פרחים! 💐' }[DECO[id].kind], 2.4);
  }
  function addRing() { if (!F.room || F.ring) return; F.ring = buildHideRing(); F.ring.position.set(HIDE.x, 0.03, HIDE.z); F.room.group.add(F.ring); }
  for (const id of ORDER) {
    if (!DECO[id].spell) continue;
    K.addTarget({ id: 'bp-deco-' + id, spells: SPELLS, at: (o) => decoW(id, o), ok: () => K.active && ctx.step === 7 && F.phase === 'deco' && !!F.m[id] && !F.done.includes(id),
      cast: (k) => { if (k === DECO[id].spell) decorate(id); else { F.wrongs++; ctx.wrong('כמעט! נסה לחש אחר 🪄'); } } });
  }
  function hide() {
    if (F.phase !== 'hide') return; F.phase = 'wait'; F.t = 0; ctx.poke();
    player.teleport(HIDE.x, HIDE.z); K.frame(DOOR_IN.x, DOOR_IN.z, { pitch: 0.2, dist: K.phone() ? 4.2 : 4.6, side: K.phone() ? 0.2 : 0.4 });
    if (F.ring) F.ring.visible = false;
    K.say('ששש... היא באה! 🤫', 2.5);
    F.herm = buildChibi({ robe: 0x1a1414, trim: 0x7a1020, house: 0x7a1020, hair: 0x7a4a26, scale: 0.95 }); F.herm.name = 'bp-hermione';
    F.herm.position.set(DOOR_IN.x, 0, DOOR_IN.z); F.herm.rotation.y = Math.PI; F.room.group.add(F.herm);
  }
  function tick(dt) {
    const want = K.active && ctx.step === 7 && K.inRoom('commonroom');
    if (want && F.room !== interiors.room) { build(); if (F.phase !== 'deco') { F.phase = 'hide'; addRing(); } }
    else if (!want && F.room) drop();
    if (!F.room) return;
    F.t += dt; const T = performance.now() / 1000;
    for (const id in F.m) { const m = F.m[id]; if (DECO[id].kind !== 'balloon' || !m.userData.up) continue; m.userData.up = Math.min(1, m.userData.up + dt / 1.6); const u = m.userData.up; m.position.y = 1.9 * u * u * (3 - 2 * u) + Math.sin(T * 1.7 + m.position.x) * 0.06 * u; }
    if (F.phase === 'deco') {
      let on = false; try { on = K.fi().SP.lumos.isOn(); } catch { on = false; }
      if (on && !F.lumos0) for (const id of left()) { const d = DECO[id]; if (d.kind === 'lantern' && Math.hypot(player.pos.x - d.x, player.pos.z - d.z) < 2.6) decorate(id); }
      F.lumos0 = on;
      const nb = nearest(); K.spell = nb ? DECO[nb].spell : null;
      if (F.glow && Math.random() < dt * 5 && nb) { const v = decoW(nb, K.v1); ctx.emit(v.x + (Math.random() - 0.5) * 0.6, v.y, v.z + (Math.random() - 0.5) * 0.6, 0, 0.3, 0, 0.8, 0.2, 0xffe07a, 0); }
      if (F.assist > 0) { F.assist -= dt; if (F.assist <= 0) { const id = left()[0]; if (id) { decorate(id); F.assist = 1.3; } } }
    }
    if (F.phase === 'hide') { K.spell = null; if (F.ring) F.ring.material.opacity = 0.4 + 0.2 * Math.sin(T * 4); if (Math.hypot(player.pos.x - HIDE.x, player.pos.z - HIDE.z) < 0.8) hide(); }
    if (F.phase === 'wait' && F.herm) {
      const u = Math.min(1, Math.max(0, (F.t - 1.2) / 3.2)), h = F.herm;
      h.position.set(DOOR_IN.x + (HERM_TO.x - DOOR_IN.x) * u, 0, DOOR_IN.z + (HERM_TO.z - DOOR_IN.z) * u);
      animateChibi(h.userData.rig, dt, { moving: u > 0 && u < 1 });
      if (u >= 1) { F.phase = 'surprise'; F.t = 0; surprise(); }
    }
  }
  function surprise() {
    try { window.HPFun.toast('🎉', 'הפתעה!', 2600); window.HPFun.confetti(['🎉', '🎈', '🎂', '✨', '💐'], 26); window.HPFun.sfx.fanfare(); } catch { /* ok */ }
    ctx.speak('הפתעה!');
    setTimeout(() => { try { const p = F.herm.position, Y = K.Y(); window.HPFun.say(K.v2.set(p.x, Y + 2.0, p.z), 'וואו! מסיבה בשבילי? תודה! 🥰', 4); } catch { /* ok */ } ctx.say('יום הולדת שמח, הרמיוני! 🎂', K.RON_WHO, 4); }, 1400);
    setTimeout(() => K.done(7), 4800);
  }
  return {
    steps: [7],
    tick(dt) { try { tick(dt); } catch (e) { if (!F.err) { F.err = 1; console.warn('[big-party] finale tick -', e && e.message || e); } } },
    begin(step, resumed, cp) {
      F.N = NDECO[K.lv()] || 3; F.done = cp && Array.isArray(cp.done) ? cp.done.filter(id => list().includes(id)) : []; F.phase = F.done.length >= F.N ? 'hide' : 'deco'; F.glow = false; F.assist = 0; F.room = null;
      if (K.inRoom('commonroom')) { K.say('מקשטים מהר, לפני שהרמיוני באה! 🎈', 3.5); return; }
      K.say('חוזרים במעבר הסודי לטירה! 🕳️', 3);
      setTimeout(() => { if (K.active && ctx.step === 7 && !K.inRoom('commonroom')) { interiors.enter('commonroom', { x: 0, z: 5.2, yaw: Math.PI }); setTimeout(() => K.active && ctx.step === 7 && K.say('מקשטים מהר, לפני שהרמיוני באה! 🎈', 3.5), 1800); } }, resumed ? 400 : 2200);
    },
    goal(step, out) {
      if (!K.inRoom('commonroom')) return null;
      if (F.phase === 'deco') { const id = nearest(); return id ? decoW(id, out) : null; }
      if (F.phase === 'hide') return out.set(HIDE.x, K.Y(), HIDE.z);
      return null;
    },
    tap(step, x, y) {
      if (!F.room) return false;
      if (F.phase === 'deco' && F.m.flowers && left().includes('flowers') && K.near(decoW('flowers', K.v1), x, y) < K.R() * 2.2) { decorate('flowers'); return true; }
      if (F.phase === 'hide' && K.near(K.v1.set(HIDE.x, K.Y() + 0.1, HIDE.z), x, y) < K.R() * 2.2) { hide(); return true; }
      return false;
    },
    glow(step, on) { F.glow = !!on; },
    lineText() { if (!K.inRoom('commonroom')) return 'חוזרים לחדר המועדון 🕳️'; return F.phase === 'deco' ? null : 'התחבא מאחורי הספה! 🤫'; },
    hintText(step, n) { if (n !== 3) return null; if (F.phase === 'hide') return 'גש לעיגול הזוהר מאחורי הספה 🤫'; const id = nearest(); return id ? HINT3[DECO[id].spell || 'vase'] : null; },
    together(step, fast) {
      if (fast) { K.done(7); return; }
      if (!K.inRoom('commonroom')) interiors.enter('commonroom', { x: 0, z: 5.2, yaw: Math.PI });
      K.soon(() => !!F.room, () => { F.assist = 0.6; K.soon(() => F.phase === 'hide', () => setTimeout(hide, 1200)); });
    },
    end() { drop(); },
    state() { return { finale: { N: F.N, done: F.done.slice(), list: list(), phase: F.phase, wrongs: F.wrongs, herm: !!F.herm, ring: !!(F.ring && F.ring.visible) } }; },
    dbg: Object.assign(K.dbg, { decoW: (id) => (F.room && F.m[id] ? decoW(id) : null), hideW: () => (F.room ? new Vector3(HIDE.x, K.Y() + 0.1, HIDE.z) : null) }),
  };
}
