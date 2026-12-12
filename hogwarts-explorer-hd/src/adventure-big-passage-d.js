// "המעברים הסודיים", steps 7 and 8. 7 the round door at the end of the stream: the keyhole plate shows the outline; the keys
// (a ring of them hangs on the hook; the panel shows them big) - level 1 three clear shapes, 2 five with look-alikes (a hole
// or none), 3 five shown turned / mirrored and two locks; the right key turns in the lock, then Alohomora at the lock (or a
// tap after two tries) and the door swings open onto warm light. 8 the vault `bjvault`: the mapmakers' box has a picture
// lock: tap the marks every door left on the parchment in the order of the journey (level 1 three, the chip shows them; 2
// four from memory; 3 all six, the owl ladder shows them again). The lid opens: sparkles in the house colour, a paper bird
// flutters up, sweets, a toy Snitch, coins; the map says goodbye: "תם ונשלם הקונדס" folds the parchment. The pay: the
// framework's long-quest pay (the coins here are the show of it).
import { Mesh, PlaneGeometry, MeshStandardMaterial } from 'three';
import { T, MARKS } from './adventure-big-passage-words.js';
import { cards } from './adventure-big-passage-build.js';
import { CELL, shapePath, keyArt } from './adventure-big-passage-art.js';
import { STREAM, VAULT, VLAMPS, buildDoor, LIVE as ROOMS } from './adventure-big-passage-rooms.js';
import { keyPanel, marksPanel, byePanel, strip, fold, txt } from './adventure-big-passage-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { quiet, tex } from './adventure-big-treasure-build.js';
import { shuffle, rnd, face } from './adventure-big-passage-a.js';
import { house, JOURNEY } from './adventure-big-passage.js';

// ---------------- step 7: the key and the round door ----------------
const BASE = ['circ', 'sq', 'tri', 'star', 'heart'], ASYM = ['L', 'bolt', 'flag'];
export function makeKeys(lv) {
  if (lv === 1) { const s = shuffle(BASE.slice()).slice(0, 3); return { locks: [{ s: s[0], dot: false }], keys: shuffle(s.map(q => ({ s: q, dot: false, rot: 0 }))) }; }
  if (lv === 2) { const [s, ...o] = shuffle(BASE.slice()), dot = Math.random() < 0.5; return { locks: [{ s, dot }], keys: shuffle([{ s, dot, rot: 0 }, { s, dot: !dot, rot: 0 }, ...o.slice(0, 3).map(q => ({ s: q, dot: Math.random() < 0.5, rot: 0 }))]) }; }
  const [a, b, c] = shuffle(ASYM.slice()), r = () => rnd(1, 3);
  return { locks: [{ s: a, dot: false }, { s: b, dot: false }], keys: shuffle([{ s: a, rot: r() }, { s: b, rot: r() }, { s: a, mir: true, rot: r() }, { s: b, mir: true, rot: rnd(0, 3) }, { s: c, rot: r() }].map(k => ({ dot: false, mir: false, ...k }))) };
}
const fits = (k, l) => k.s === l.s && !!k.dot === !!l.dot && !k.mir;
function plateTex(K7, got) {
  return tex(256, 256, (x) => {
    x.fillStyle = '#c89a40'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = '#7a5a20'; x.lineWidth = 8; x.stroke();
    const n = K7.locks.length; K7.locks.forEach((l, i) => { const cx = n > 1 ? 72 + i * 112 : 128; x.save(); x.translate(cx, 120); shapePath(x, l.s, n > 1 ? 76 : 120); x.fillStyle = i < got ? '#e8c050' : '#1a1008'; x.fill(); x.strokeStyle = '#fff2c0'; x.lineWidth = 5; x.stroke();
      if (l.dot) { x.fillStyle = i < got ? '#1a1008' : '#e8c050'; x.beginPath(); x.arc(0, 2, 9, 0, 7); x.fill(); } x.restore(); if (i < got) { x.save(); x.translate(cx - 22, 186); keyArt(x, l.s, l.dot, 44); x.restore(); } });
  });
}
function step7(K) {
  const { ctx } = K, D = STREAM.door;
  const S = { K7: null, got: 0, ph: 'key', p: null, door: null, plate: null, q: null, open: 0, taps: 0, glow: false, wrongs: 0, framed: false, fin: false, openT: 0 };
  const save = () => K.cp({ K7: S.K7, got: S.got, ph: S.ph });
  const lockW = (o) => K.W(D.x - 0.55, D.y - 0.05, STREAM.far + 0.2, o);
  const want = () => S.K7.keys.findIndex((k) => fits(k, S.K7.locks[S.got] || {}));
  function plate() { if (!S.plate) return; const old = S.plate.material.map; S.plate.material.map = plateTex(S.K7, S.got); S.plate.material.needsUpdate = true; try { old.dispose(); } catch { /* ok */ } }
  function pick(i) {
    if (ctx.step !== 6 || S.ph !== 'key' || S.fin || !S.p) return; ctx.poke();
    if (!fits(S.K7.keys[i], S.K7.locks[S.got])) { S.p.shake(i); K.sfx('clank'); S.wrongs++; ctx.wrong(T.keyNo); return; }
    S.p.done(i); S.got++; K.sfx('tink', 2); plate();
    if (S.got < S.K7.locks.length) { save(); K.say(T.keyOk, 2.5); S.p.glow(S.glow ? want() : null); return; }
    S.ph = 'lock'; save(); K.say(T.keyOk, 3); K.later(1100, () => { closePanel(); S.p = null; K.later(1400, () => K.say(T.lockHow, 3)); });
  }
  function unlock() {
    if (ctx.step !== 6 || S.ph !== 'lock' || S.fin) return; ctx.poke();
    S.fin = true; S.ph = 'open'; save(); K.sfx('chime'); K.sfx('sparkle'); S.open = 0.001; K.burst(lockW(K.v1), 0xffd76a, 20); K.say(T.s7done, 3); K.later(3400, () => K.done(6));
  }
  function open() { if (S.p || S.ph !== 'key' || S.fin || !S.framed) return; S.p = keyPanel(S.K7.keys, S.K7.locks.length > 1 ? T.keyAsk2 : T.keyAsk, { onPick: pick }); S.K7.keys.forEach((k, i) => { if (S.K7.locks.slice(0, S.got).some(l => fits(k, l))) S.p.done(i); }); S.p.glow(S.glow ? want() : null); }
  K.addTarget({ id: 'bjp-lock', spells: ['alohomora', 'incendio', 'leviosa', 'accio', 'lumos', 'aguamenti', 'reparo'], at: (o) => lockW(o), ok: () => K.active && ctx.step === 6 && S.ph === 'lock' && !S.fin, cast: (k) => { if (k === 'alohomora') unlock(); else { S.wrongs++; ctx.wrong(T.wrongLock); } } });
  return {
    room: 'bjtun',
    begin(resumed, cp) { S.K7 = cp && cp.K7 && Array.isArray(cp.K7.keys) ? cp.K7 : makeKeys(K.lv()); S.got = cp ? Math.min(cp.got | 0, S.K7.locks.length) : 0; S.ph = S.got >= S.K7.locks.length ? 'lock' : 'key'; S.fin = false; S.open = 0; S.taps = 0; S.p = null; save(); K.say(resumed ? T.back : T.s7in, 3.5); },
    enter(g) {
      const d = buildDoor(); S.door = d.piv; g.add(d.piv, d.hook);
      S.plate = quiet(new Mesh(new PlaneGeometry(0.5, 0.5), new MeshStandardMaterial({ map: plateTex(S.K7, S.got), transparent: true, alphaTest: 0.2, roughness: 0.4, metalness: 0.4, emissive: 0x2a1a08 })), 'bjp-plate'); S.plate.position.set(D.r - 0.55, -0.05, 0.1); S.door.add(S.plate);
      S.q = cards([{ x: D.x, y: D.y, z: STREAM.far + 0.02, w: D.r * 2.1, h: D.r * 2.1, yaw: 0, flat: false, cell: CELL.glow }], 'bjp-door-glow', { depthWrite: false, order: 1 }); g.add(S.q);
      try { K.player.teleport(0.3, STREAM.w1 - 0.6); } catch { /* ok */ } S.framed = false; S.openT = 0;
    },
    leave() { if (panelKind() === 'bjpkeys') closePanel(); S.p = null; S.door = null; S.plate = null; S.q = null; },
    tick(dt) {
      if (!S.door || ctx.step !== 6) return; const t = performance.now() / 1000;
      if (!S.framed) { S.framed = true; K.frame({ x: D.x, z: STREAM.far, nx: 0, nz: 1, w: D.r * 2 }, { pad: { a: 0.9, b: 0.25, D: 4.2, pitch: 0.12 }, phone: { a: 1.0, b: -0.3, D: 5.2, pitch: 0.14, k: 0.5 } }); }
      if (!S.p && S.ph === 'key') { S.openT += dt; if (S.openT > 1.3) open(); }
      if (S.ph === 'lock' && S.glow) S.plate.scale.setScalar(1 + Math.abs(Math.sin(t * 4)) * 0.12); else S.plate.scale.setScalar(1);
      if (S.open > 0) { S.open = Math.min(1, S.open + dt / 1.8); S.door.rotation.y = 1.5 * (1 - Math.pow(1 - S.open, 3)); }
      S.q.userData.pose(0, { s: S.open > 0 ? 0.3 + S.open * 0.9 : 0 });
      K.spell = S.ph === 'lock' ? 'alohomora' : null;
    },
    tap(x, y) {
      if (S.ph !== 'lock' || S.fin) return false; if (K.near(lockW(K.v1), x, y) > K.R() * 1.8) return false;
      if (!K.onWheel('alohomora') || S.glow || S.taps >= 2) unlock(); else { S.taps++; K.say(S.taps >= 2 ? T.lockMore : T.lockHow, 3); } return true;
    },
    glow(on) { S.glow = on; if (S.p) S.p.glow(on ? want() : null); },
    goal: (out) => (S.door ? lockW(out) : null),
    line: () => (S.ph === 'lock' ? T.lockHow : T.keyAsk),
    next() { if (S.fin) return false; if (S.ph === 'lock') { unlock(); return false; } if (!S.p) { open(); return true; } pick(want()); return true; },
    fast() { S.open = 1; },
    pts: () => (S.door ? [lockW(), K.W(D.x, D.y + D.r, STREAM.far + 0.1)] : null),
    state: () => ({ s7: { locks: S.K7 && S.K7.locks, keys: S.K7 && S.K7.keys, want: S.K7 ? want() : -1, got: S.got, ph: S.ph, open: +S.open.toFixed(2), built: !!S.door, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { lockW: () => (S.door && S.ph === 'lock' ? lockW(K.v1.clone()) : null) }),
  };
}

// ---------------- step 8: the marks, the box, the goodbye ----------------
const NM = { 1: 3, 2: 4, 3: 6 };
function step8(K) {
  const { ctx } = K, X = VAULT.box;
  const S = { list: [], got: 0, ph: 'marks', p: null, q: null, lid: 0, fx: 0, glow: false, wrongs: 0, framed: false, fin: false, openT: 0 };
  const save = () => K.cp({ list: S.list, got: S.got, ph: S.ph });
  const boxW = (o) => K.W(X.x, X.y + 0.35, X.z, o);
  const showChip = () => K.lv() === 1 || (K.lv() === 3 && S.glow);
  function chip() { if (S.ph !== 'marks' || !showChip()) { strip(null); return; } strip({ key: 'mk' + S.list.join() + S.got, draw: (x, s) => { const n = S.list.length, per = n > 3 ? 3 : n; S.list.forEach((k, i) => { const r = Math.floor(i / per), c = i % per; txt(x, MARKS[k][0], s * (0.2 + c * 0.3 + (per === 3 ? 0 : 0.15)), s * (n > 3 ? 0.3 + r * 0.36 : 0.46), s * 0.2, i < S.got ? '#9a9a9a' : '#3a2410'); }); } }); }
  function pick(k) {
    if (ctx.step !== 7 || S.ph !== 'marks' || S.fin || !S.p) return; ctx.poke();
    if (k !== S.list[S.got]) { S.p.shake(k); K.sfx('boing'); S.wrongs++; ctx.wrong(T.markNo); return; }
    S.got++; S.p.done(k, S.got); K.sfx('tink', S.got); save(); chip(); glowNow();
    if (S.got < S.list.length) return;
    S.ph = 'open'; save(); K.later(900, () => { closePanel(); S.p = null; strip(null); S.lid = 0.001; S.fx = 0.001; K.sfx('fanfare'); K.sfx('sparkle'); K.say(T.opened, 3.5); const h = house().hex; for (let i = 0; i < 5; i++) K.later(300 + i * 420, () => K.burst(K.W(X.x + (Math.random() - 0.5) * 0.6, X.y + 0.6 + i * 0.15, X.z, K.v1), i % 2 ? h : 0xfff0a0, 18)); });
    K.later(7600, () => { S.ph = 'bye'; save(); bye(); });
  }
  function bye() { if (S.p || S.fin) return; strip({ key: 'bye', draw: (x, s) => { x.save(); x.translate(s * 0.25, s * 0.3); x.scale(0.5, 0.5); x.restore(); txt(x, '📜', s * 0.5, s * 0.46, s * 0.36); } }); S.p = byePanel({ onClose: close }); K.say(T.bye, 4); S.p.glow(S.glow); }
  function close() { if (S.fin || S.ph !== 'bye') return; ctx.poke(); S.fin = true; closePanel(); S.p = null; K.sfx('whoosh'); K.say(T.closeBtn + ' 📜', 3); fold(); K.later(1600, () => { strip(null); K.done(7); }); }
  function glowNow() { if (S.p && S.ph === 'marks') { S.p.glow(S.glow ? S.list[S.got] : null); S.p.sign((K.lv() === 1 ? T.marksAsk : T.marksMem) + (showChip() ? '  ' + S.list.map(k => MARKS[k][0]).join(' ← ') : '')); } }
  function open() { if (S.p || S.fin || !S.framed) return; if (S.ph === 'marks') { S.p = marksPanel(shuffle(S.list.slice()), K.lv() === 1 ? T.marksAsk : T.marksMem, { onPick: pick }); for (let i = 0; i < S.got; i++) S.p.done(S.list[i], i + 1); glowNow(); } else if (S.ph === 'bye') bye(); }
  return {
    room: 'bjvault',
    begin(resumed, cp) {
      const n = NM[K.lv()] || 3; S.list = cp && Array.isArray(cp.list) && cp.list.length === n ? cp.list : shuffle([0, 1, 2, 3, 4, 5]).slice(0, n).sort((a, b) => a - b).map(i => JOURNEY[i]);
      S.got = cp ? Math.min(cp.got | 0, n) : 0; S.ph = cp && cp.ph === 'bye' ? 'bye' : cp && cp.ph === 'open' ? 'bye' : 'marks'; if (S.ph === 'marks' && S.got >= n) S.got = n - 1;
      S.fin = false; S.lid = S.ph === 'bye' ? 1 : 0; S.fx = S.lid; S.p = null; save(); K.say(resumed ? T.back : T.s8in, 3.5);
    },
    enter(g) {
      const items = [];
      for (const l of VLAMPS) { const yaw = Math.atan2(-l[0], -l[2]); items.push({ x: l[0] * 0.97, y: l[1], z: l[2] * 0.97, w: 0.55, h: 0.55, yaw, flat: false, cell: CELL.lampOn }, { x: l[0] * 0.93, y: l[1] - 0.3, z: l[2] * 0.93, w: 1.6, h: 1.6, yaw, flat: false, cell: CELL.glow }); }
      items.push({ x: X.x, y: X.y + 0.2, z: X.z, w: 0.5, h: 0.4, yaw: 0, flat: false, cell: CELL.bird }, { x: X.x, y: X.y + 0.2, z: X.z, w: 0.3, h: 0.3, yaw: 0, flat: false, cell: CELL.snitch });
      for (let i = 0; i < 3; i++) items.push({ x: X.x, y: X.y + 0.2, z: X.z, w: 0.22, h: 0.22, yaw: 0, flat: false, cell: CELL.sweet });
      for (let i = 0; i < 4; i++) items.push({ x: X.x, y: X.y + 0.2, z: X.z, w: 0.2, h: 0.2, yaw: 0, flat: false, cell: CELL.coin });
      for (let i = 0; i < 8; i++) items.push({ x: X.x, y: -9, z: X.z, w: 0.18, h: 0.18, yaw: 0, flat: false, cell: CELL.star });
      items.push({ x: X.x, y: X.y + 0.45, z: X.z, w: 1.6, h: 1.6, yaw: 0, flat: false, cell: CELL.glow });
      S.q = cards(items, 'bjp-vault-fx', { depthWrite: false, order: 3 }); g.add(S.q); S.framed = false; S.openT = 0;
    },
    leave() { if (['bjpmarks', 'bjpbye'].includes(panelKind())) closePanel(); strip(null); S.p = null; S.q = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 7) return; const t = performance.now() / 1000, U = S.q.userData, B = 12, lid = ROOMS.vault && ROOMS.vault.lid;
      if (!S.framed) { S.framed = true; K.frame({ x: X.x, z: X.z, nx: 0, nz: 1, w: 0.9 }, { pad: { a: 0.9, b: 0.4, D: 3.4, pitch: 0.3, k: 0.2 }, phone: { a: 1.0, b: 0.1, D: 4.2, pitch: 0.34, k: 0.5 } }); chip(); }
      if (!S.p && !S.fin && S.ph !== 'open') { S.openT += dt; if (S.openT > 1.3) open(); }
      if (S.lid > 0 && S.lid < 1) S.lid = Math.min(1, S.lid + dt / 1.5); if (lid) lid.rotation.x = -1.9 * (S.lid * S.lid * (3 - 2 * S.lid));
      if (S.fx > 0) S.fx += dt; const f = S.fx;
      for (let i = 0; i < 6; i++) U.pose(i * 2 + 1, { s: 0.9 + Math.sin(t * 2 + i) * 0.06 });
      const up = (k, d = 0) => Math.max(0, Math.min(1, (f - d) / k));
      { const it = U.items[B], u = up(2.5, 0.4); Object.assign(it, { x: X.x + Math.sin(t * 1.3) * 0.6 * u, y: X.y + 0.2 + u * 1.5 + Math.sin(t * 6) * 0.04, z: X.z + Math.cos(t * 1.3) * 0.4 * u }); U.pose(B, { s: f > 0.4 ? 1 : 0, rz: Math.sin(t * 9) * 0.25 }); }
      { const it = U.items[B + 1], u = up(1.2, 1.0); Object.assign(it, { x: X.x + Math.cos(t * 2.4) * 0.8 * u, y: X.y + 0.3 + u * 0.9, z: X.z + Math.sin(t * 2.4) * 0.8 * u }); U.pose(B + 1, { s: f > 1 ? 1 : 0 }); }
      for (let i = 0; i < 7; i++) { const it = U.items[B + 2 + i], u = up(0.9, 0.6 + i * 0.25), a = i * 0.9; Object.assign(it, { x: X.x + Math.cos(a) * 0.55 * u, y: X.y + 0.2 + Math.sin(u * Math.PI) * 0.7 - u * 0.25, z: X.z + 0.2 + Math.sin(a) * 0.4 * u }); U.pose(B + 2 + i, { s: f > 0.6 + i * 0.25 ? 1 : 0, rz: u * 6 }); }
      for (let i = 0; i < 8; i++) { const it = U.items[B + 9 + i], ph = (t * 0.5 + i / 8) % 1, a = i * 0.785 + t * 0.4; Object.assign(it, { x: X.x + Math.cos(a) * (0.3 + ph * 0.8), y: X.y + 0.3 + ph * 1.4, z: X.z + Math.sin(a) * (0.3 + ph * 0.8) }); U.pose(B + 9 + i, { s: f > 0 ? Math.sin(ph * Math.PI) : 0 }); const h = house().hex; U.tintRGB(B + 9 + i, ((h >> 16) & 255) / 255 * 0.5 + 0.5, ((h >> 8) & 255) / 255 * 0.5 + 0.5, (h & 255) / 255 * 0.5 + 0.5); }
      U.pose(B + 17, { s: (S.glow && S.ph === 'marks' ? 0.8 : 0.55) + (f > 0 ? 0.5 : 0) + Math.sin(t * 2) * 0.05 });
      face(K, S.q, [...Array(B + 18).keys()].filter(i => i >= B || i % 2 === 1));
      K.spell = null;
    },
    tap(x, y) { return false; },
    glow(on) { S.glow = on; glowNow(); chip(); if (S.p && S.ph === 'bye') S.p.glow(on); },
    goal: (out) => boxW(out),
    hint3: () => (S.list.length ? S.list.slice(S.got).map(k => MARKS[k][0]).join(' → ') + ' ✨' : null),
    line: () => (S.ph === 'bye' ? T.bye : T.marksAsk),
    next() { if (S.fin) return false; if (S.ph === 'open') return true; if (!S.p) { open(); return true; } if (S.ph === 'marks') pick(S.list[S.got]); else close(); return !S.fin; },
    fast() { S.lid = 1; fold(); },
    pts: () => (S.q ? [boxW(), K.W(X.x, X.y + 1.2, X.z)] : null),
    state: () => ({ s8: { list: S.list.slice(), got: S.got, ph: S.ph, lid: +S.lid.toFixed(2), built: !!S.q, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { boxW: () => (S.q ? boxW(K.v1.clone()) : null) }),
  };
}
export const makeD = (K) => [step7(K), step8(K)];
