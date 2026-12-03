// "אוצר הקונדסאים", step 9: a tapestry (quest prop) glows on the staircase's east wall; Alohomora opens it (it rolls up over a
// warm doorway) and Harry steps into the small code-built treasure room 'bigtreasure' (-room.js): a chest with three locks of
// different shapes. Tap a key (rune, bottle, star), then the lock of the same shape (L2 turned, L3 mirrored + turned). The chest
// opens: gold light, the keepsake "תעודת קונדסאי של כבוד", confetti, the twins cheer, "תם ונשלם הקונדס".
import { Mesh, PlaneGeometry, Vector3 } from 'three';
import { T, KEYS } from './adventure-big-treasure-words.js';
import { quiet, glowMat, quadSet, atlas, FONT } from './adventure-big-treasure-build.js';
import { locks } from './adventure-big-treasure-ui2.js';
import { btCss } from './adventure-big-treasure-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { ROOM_ID, TAP, OUT_AT, CHEST, roomApi } from './adventure-big-treasure-room.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KEYK = ['rune', 'bottle', 'star'];
const SPELLS = ['alohomora', 'leviosa', 'accio', 'reparo', 'incendio', 'aguamenti', 'engorgio', 'reducio', 'glisseo', 'diffindo'];

export function makeFinale(K) {
  const { ctx, interiors } = K;
  const F = { ph: 'tap', lay: [0, 1, 2], open: [false, false, false], used: [false, false, false], sel: -1, tap: null, door: null, troom: null, roll: 0, p: null, t: 0, glow: false, wrongs: 0, won: false, enterT: -1 };
  const tapW = (o = new Vector3()) => K.W(TAP.x - 0.05, 1.7, TAP.z, o);
  const save = () => K.cp({ ph: F.ph, lay: F.lay, open: F.open.map(b => (b ? 1 : 0)) });
  // ---- the tapestry in the staircase (its own life: it shows in every phase of this step while Harry is there) ----
  function dropTap() { for (const o of [F.tap, F.door]) if (o && o.parent) o.parent.remove(o); F.tap = null; F.door = null; F.troom = null; }
  function buildTap() {
    dropTap(); const g = interiors.room.group; F.troom = interiors.room;
    const A = atlas(1, 1, 256, (x, i, w, h) => { x.fillStyle = '#7a1e2a'; x.fillRect(8, 0, w - 16, h); x.fillStyle = '#d8a830'; x.fillRect(8, 0, w - 16, 12); x.fillRect(8, h - 14, w - 16, 14); x.fillRect(8, 0, 10, h); x.fillRect(w - 18, 0, 10, h);
      x.strokeStyle = '#e8c040'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, 80, 28, 0, 7); x.moveTo(w / 2, 108); x.lineTo(w / 2, 200); x.moveTo(w / 2, 170); x.lineTo(w / 2 + 24, 170); x.moveTo(w / 2, 190); x.lineTo(w / 2 + 18, 190); x.stroke(); });
    F.tap = quadSet([{ x: TAP.x, y: 1.6, z: TAP.z, w: 1.5, h: 2.6, yaw: -Math.PI / 2, flat: false, cell: 0 }], A, 1, 1, 'bt-tapestry'); g.add(F.tap);
    F.door = quiet(new Mesh(new PlaneGeometry(1.3, 2.4), glowMat(0xffc860, 0.75)), 'bt-door'); F.door.position.set(TAP.x - 0.02, 1.25, TAP.z); F.door.rotation.y = -Math.PI / 2; F.door.visible = F.ph !== 'tap'; g.add(F.door);
    F.roll = F.ph === 'tap' ? 0 : 1; rollTo(F.roll);
  }
  function rollTo(u) { if (!F.tap) return; const s = Math.max(0.04, 1 - u); F.tap.userData.pose(0, { s: 1, dy: 0 }); F.tap.userData.items[0].h = 2.6 * s; F.tap.userData.pose(0, { dy: 1.3 * (1 - s) }); }
  function tapTick(dt) {
    const want = K.active && ctx.step === 8 && K.inRoom('staircase');
    if (want && F.troom !== interiors.room) { buildTap(); if (F.ph === 'tap') K.view(TAP.x - 3.2, TAP.z + 0.6, TAP.x, TAP.z, { pad: { pitch: 0.1, dist: 3.8, side: 0.35 }, phone: { pitch: 0.12, dist: 4.4, side: 0.15 } }); }
    else if (!want && F.troom) dropTap();
    if (!F.tap) return;
    K.spell = F.ph === 'tap' ? 'alohomora' : null;
    if (F.ph !== 'tap' && F.roll < 1) { F.roll = Math.min(1, F.roll + dt / 1.2); rollTo(F.roll); }
    if (F.door) { F.door.visible = F.ph !== 'tap'; F.door.material.opacity = 0.6 + 0.15 * Math.sin(performance.now() / 300); }
    if (F.glow && F.ph === 'tap' && Math.random() < dt * 5) { const v = tapW(K.v1); ctx.emit(v.x - 0.2, v.y + (Math.random() - 0.5) * 2, v.z + (Math.random() - 0.5) * 1.2, 0, 0.3, 0, 0.8, 0.2, 0xffe07a, 0); }
    if (F.ph !== 'tap') { const p = K.player.pos; if (F.enterT >= 0) { F.enterT -= dt; if (F.enterT < 0) goIn(); } else if (Math.hypot(p.x - TAP.x, p.z - TAP.z) < 1.3) goIn(); }
  }
  function openTap() { if (F.ph !== 'tap') return; F.ph = 'open'; ctx.poke(); save(); K.sfx('chime'); K.burst(tapW(), 0xffd76a, 24); K.say(T.tapOpen, 3); F.enterT = 2.0; }
  function goIn() { F.enterT = -1; if (interiors.active === ROOM_ID) return; try { interiors.enter(ROOM_ID); } catch (e) { console.warn('[big-treasure] room -', e && e.message || e); } }
  K.addTarget({ id: 'bt-tapestry', spells: SPELLS, at: (o) => tapW(o), ok: () => K.active && ctx.step === 8 && F.ph === 'tap' && !!F.tap,
    cast: (k) => { if (k === 'alohomora') openTap(); else { F.wrongs++; ctx.wrong(T.tapWrongSpell); } } });
  // ---- inside: the keys and the locks ----
  function openP() {
    if (panelKind() === 'btlocks') return;
    K.view(CHEST.x - 2.0, CHEST.z + 0.3, CHEST.x, CHEST.z, { pad: { pitch: 0.25, dist: 3.0, side: 0.5 }, phone: { pitch: 0.35, dist: 3.2, side: 0.25 } });
    F.p = locks(KEYK, F.lay.map(i => KEYK[i]), F.used, F.open, K.lv(), { onKey, onLock }); if (F.glow) glow(true);
  }
  function onKey(i) { if (F.used[i] || F.won) return; F.sel = i; ctx.poke(); K.sfx('tink', 1); if (F.p) F.p.sel(i); K.say(KEYS[KEYK[i]] + ' 🔑', 1.6); }
  function onLock(j) {
    if (F.won || F.open[j]) return; if (F.sel < 0) { K.say(T.keyFirst, 2.2); return; }
    const ki = F.sel;
    if (KEYK[F.lay[j]] !== KEYK[ki]) { F.wrongs++; if (F.p) { F.p.hop(ki); F.p.sel(-1); } F.sel = -1; ctx.wrong(T.lockWrong); return; }
    F.open[j] = true; F.used[ki] = true; F.sel = -1; ctx.poke(); save(); K.sfx('chime'); if (F.p) { F.p.open(j); F.p.used(ki); F.p.sel(-1); }
    roomApi.lock(j, false); K.burst(K.W(CHEST.x, 0.6, CHEST.z), 0xffd76a, 12);
    if (F.open.every(Boolean)) win(); else { K.say(T.lockOk, 2); if (F.glow) glow(true); }
  }
  function win() {
    F.won = true; F.ph = 'won'; K.later(900, () => { closePanel(); F.p = null; }); roomApi.openChest();
    high(true); K.later(1000, () => K.say(T.chest, 2.5));   // (owner, 3 Dec) the bubble 1 s later and up high: the chest and the keepsake stay clear
    K.view(CHEST.x - 2.3, CHEST.z - 0.9, CHEST.x, CHEST.z, { pad: { pitch: 0.3, dist: 3.2, side: 0.75 }, phone: { pitch: 0.34, dist: 3.8, side: -0.35 } });   // the lens swings aside: Harry never hides the opening chest
    K.later(1800, () => { try { window.HPFun.confetti(['🎉', '🔑', '✨', '🪙', '📜'], 26); window.HPFun.sfx.fanfare(); } catch { /* ok */ } K.cheer = 3.5; K.say(T.cheer, 3); });
    K.later(5600, () => { try { window.HPFun.toast('📜', T.cert, 1800); } catch { /* ok */ } });   // (the keepsake's name after the child has seen it rise)
    K.later(4400, () => K.say(T.managed, 3.5));
    K.later(7600, () => { high(false); K.done(8); });
  }
  // on a phone the helper bubble sits mid-screen: while the chest opens it moves up under the tracker (body.btHigh)
  function high(on) { btCss(); document.body.classList.toggle('btHigh', !!on); }
  const pairNext = () => { for (let ki = 0; ki < 3; ki++) if (!F.used[ki]) { const j = F.lay.findIndex((li, jj) => li === ki && !F.open[jj]); return [ki, j]; } return null; };
  function glow(on) { F.glow = on; const p = pairNext(); if (F.p) F.p.glow(p ? p[0] : -1, p ? p[1] : -1, on && !!p); }
  return {
    room: () => (F.ph === 'tap' || (F.ph === 'open' && interiors.active !== ROOM_ID) ? 'staircase' : ROOM_ID),
    route(out) { if (K.inRoom('staircase')) return tapW(out); return ctx.routeTo('staircase', out); },
    lineAway: () => K.inRoom('staircase'),
    twins: () => (F.ph === 'tap' || F.ph === 'open' ? { x: 7.4, z: -2.6, yaw: 2.2 } : { x: CHEST.x - 1.4, z: CHEST.z + 1.5, yaw: 2.6 }),
    begin(resumed, cp) {
      const ok = cp && Array.isArray(cp.lay) && cp.lay.length === 3; F.lay = ok ? cp.lay : shuffle([0, 1, 2]);
      F.open = F.lay.map((_, j) => !!(ok && Array.isArray(cp.open) && cp.open[j])); F.used = KEYK.map((_, ki) => F.open.some((o, j) => o && F.lay[j] === ki));
      F.ph = cp && (cp.ph === 'open' || cp.ph === 'room') ? cp.ph : 'tap'; F.sel = -1; F.won = false; F.t = 0; F.enterT = -1; save();
      K.say(resumed && F.ph !== 'tap' ? T.s1back : T.s9go, 3.5);
    },
    enter(g) { void g; if (interiors.active !== ROOM_ID) return; if (F.ph !== 'won') { F.ph = 'room'; save(); } F.t = 0; roomApi.sync(F.open, F.ph === 'won'); K.view(null, null, CHEST.x, CHEST.z); K.say(T.roomIn, 3.5); },
    leave() { if (panelKind() === 'btlocks') closePanel(); F.p = null; F.sel = -1; },
    tick(dt) { tapTick(dt); if (interiors.active === ROOM_ID && !F.p && !F.won) { F.t += dt; if (F.t > 1.2) openP(); } },
    away(dt) { tapTick(dt); },
    tap(x, y) { if (F.tap && K.near(tapW(), x, y) < K.R() * 2.5) { if (F.ph === 'tap') K.say(T.tapTap, 3); else goIn(); return true; } return false; },
    glow,
    goal(out) { if (F.ph === 'tap' || F.ph === 'open') return tapW(out); return K.W(CHEST.x, 0.7, CHEST.z, out); },
    line: () => (F.ph === 'tap' ? null : F.ph === 'open' ? T.tapOpen : null),
    hint3: () => (F.ph === 'tap' ? null : T.lockPick),
    fast() { dropTap(); high(false); },
    next() {
      if (F.ph === 'tap') { if (!K.inRoom('staircase')) { interiors.enter('staircase'); return true; } openTap(); return true; }
      if (F.ph === 'open') { goIn(); return true; }
      if (F.won) return false; if (!F.p) openP(); const p = pairNext(); if (!p) return false; onKey(p[0]); setTimeout(() => onLock(p[1]), 500); return !!pairNext();
    },
    end() { dropTap(); high(false); },
    state: () => ({ s9: { ph: F.ph, lay: F.lay, open: F.open.slice(), used: F.used.slice(), sel: F.sel, wrongs: F.wrongs, won: F.won, panel: panelKind(), tap: !!F.tap, built: F.ph === 'tap' || F.ph === 'open' ? !!F.tap : interiors.active === ROOM_ID, chest: roomApi.state() } }),
    dbg: Object.assign(K.dbg, { tapW: () => (F.tap ? tapW() : null), OUT_AT, FONT }),
  };
}
