// "שיעור שיקויים", steps 7 and 8 at the desk. 7 the colour check: Snape's sample vial shows the colour; pick the drops that
// make it from the dropper bottles (level 1 one drop; 2 two drops: orange, green, purple; 3 also a light colour with white);
// a wrong mix shows its real colour for a moment ("זה ירוק. צריך כתום") and clears; a right one turns the brew. 8 bottling:
// how many vials (levels 2 and 3: ladles shared fairly), then a tap fills each vial; the finale: one drop on the class's
// wilted flower, it stands up and glitters, the cauldron puffs stars in the house colour, Snape: "לא רע. בכלל לא רע."
import { T } from './adventure-big-potion-words.js';
import { cards, deskAt, DESK, CA } from './adventure-big-potion-build.js';
import { CELL, HEX, CSS } from './adventure-big-potion-art.js';
import { colourPanel, numPanel, fillPanel } from './adventure-big-potion-ui2.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { shuffle, face } from './adventure-big-potion-a.js';
import { house, GOLD } from './adventure-big-potion.js';

const MIX = { 'red+yellow': 'orange', 'blue+yellow': 'green', 'blue+red': 'purple', 'red+white': 'pink', 'blue+white': 'sky', 'white+yellow': 'cream' };
export const mixOf = (a, b) => (a === b ? a : MIX[[a, b].sort().join('+')] || 'grey');
const MAKE = { orange: ['red', 'yellow'], green: ['blue', 'yellow'], purple: ['blue', 'red'], pink: ['red', 'white'], sky: ['blue', 'white'] };
// ---------------- step 7: the colour check ----------------
function targets(lv) {
  if (lv === 1) return [shuffle(['red', 'yellow', 'blue'])[0]];
  const sec = shuffle(['orange', 'green', 'purple']);
  if (lv === 2) return sec.slice(0, 2);
  return [sec[0], sec[1], shuffle(['pink', 'sky'])[0]];
}
function step7(K) {
  const { ctx } = K;
  const S = { R: [], r: 0, pick: [], p: null, busy: false, glow: false, wrongs: 0, framed: false, fin: false, openT: 0 };
  const save = () => K.cp({ R: S.R, r: S.r });
  const need = () => (K.lv() === 1 ? 1 : 2), tgt = () => S.R[S.r];
  const drops = () => (K.lv() === 3 ? ['red', 'yellow', 'blue', 'white'] : ['red', 'yellow', 'blue']);
  const hintK = () => { if (S.busy || S.fin) return null; if (need() === 1) return tgt(); const m = MAKE[tgt()]; return m ? (S.pick.length ? m.find(c => c !== S.pick[0]) || m[0] : m[0]) : null; };
  function drop(k) {
    if (ctx.step !== 6 || S.fin || S.busy || !S.p) return; ctx.poke();
    S.pick.push(k); K.sfx('tink', S.pick.length); S.p.chosen(S.pick); glowNow();
    if (S.pick.length < need()) return;
    const got = need() === 1 ? k : mixOf(S.pick[0], S.pick[1]);
    const right = need() === 1 ? k === tgt() : !!MAKE[tgt()] && S.pick.slice().sort().join() === MAKE[tgt()].slice().sort().join();
    if (right) {
      S.busy = true; S.p.chosen(S.pick, tgt()); K.setBrew(HEX[tgt()]); K.later(300, () => K.puff(false, HEX[tgt()])); K.sfx('chime');
      if (S.r + 1 < S.R.length) { S.r++; save(); K.say(T.colOk, 2.4); K.later(1600, () => { S.pick = []; S.busy = false; if (S.p) { S.p.target(tgt(), need() === 1 ? T.colPick1 : T.colPick2); S.p.chosen([]); } glowNow(); }); return; }
      S.fin = true; save(); K.say(T.s7done, 3.5); K.later(2000, () => { closePanel(); S.p = null; }); K.later(3400, () => K.done(6)); return;
    }
    S.busy = true; S.p.chosen(S.pick, got); S.p.shake(); K.puff(true); S.wrongs++; ctx.wrong(T.colIs(got, tgt()));
    K.later(1600, () => { S.pick = []; S.busy = false; if (S.p) S.p.chosen([]); glowNow(); });
  }
  function glowNow() { if (S.p) S.p.glow(S.glow ? hintK() : null); }
  function open() { if (S.p || S.fin || !S.framed) return; S.p = colourPanel(drops(), { onDrop: drop }); S.p.target(tgt(), need() === 1 ? T.colPick1 : T.colPick2); S.pick = []; S.busy = false; glowNow(); }
  return {
    room: 'dungeon',
    begin(resumed, cp) { S.R = cp && Array.isArray(cp.R) && cp.R.length ? cp.R : targets(K.lv()); S.r = cp ? Math.min(cp.r | 0, S.R.length - 1) : 0; S.pick = []; S.busy = false; S.fin = false; S.p = null; save(); K.say(resumed && S.r ? T.back : T.s7in, 3.5); },
    enter() { S.framed = false; S.openT = 0; if (S.r > 0) K.setBrew(HEX[S.R[S.r - 1]], true); },
    leave() { if (panelKind() === 'bpocol') closePanel(); S.p = null; S.pick = []; S.busy = false; },
    tick(dt) {
      if (ctx.step !== 6 || !K.cur.room) return;
      if (!S.framed) { S.framed = true; K.desk(); }
      if (!S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2) open(); }
      K.spell = null;
    },
    glow(on) { S.glow = on; glowNow(); },
    goal: (out) => (K.B.brew ? K.brewW(out) : null),   // (the arrow points at the cauldron, where the panel's work shows)
    hint3: () => (S.R.length ? (need() === 1 ? T.oneHint(tgt()) : MAKE[tgt()] ? T.mixHint(MAKE[tgt()][0], MAKE[tgt()][1], tgt()) : null) : null),
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } if (S.busy) return true; const k = hintK(); if (k) drop(k); return !S.fin; },
    pts: () => (K.cur.room ? [K.brewW(), K.W(CA.x, CA.y + 0.7, CA.z)] : null),
    state: () => ({ s7: { R: S.R, r: S.r, pick: S.pick.slice(), need: need(), hint: hintK(), busy: S.busy, built: !!K.cur.room, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: K.dbg,
  };
}

// ---------------- step 8: bottling and the finale ----------------
function bottles(lv) {
  if (lv === 1) return { n: 3, ladles: 0, per: 0, choices: null };
  if (lv === 2) return { n: 3, ladles: 6, per: 2, choices: [2, 3, 4] };
  return Math.random() < 0.5 ? { n: 4, ladles: 8, per: 2, choices: [3, 4, 6] } : { n: 3, ladles: 9, per: 3, choices: [2, 3, 6] };
}
function step8(K) {
  const { ctx } = K;
  const S = { B: null, ph: 'num', filled: [], q: null, p: null, flow: [], bloom: 0, glow: false, wrongs: 0, framed: false, fin: false, openT: 0 };
  const save = () => K.cp({ B: S.B, ph: S.ph === 'num' ? 'num' : 'fill', filled: S.filled.slice() });
  const slot = (i) => deskAt(-0.85 + i * 0.3, -0.28);
  const FL = { x: DESK.x + 0.62, y: DESK.top + 0.42, z: DESK.z + 0.2 };
  function num(n) {
    if (S.ph !== 'num' || S.fin || !S.p) return; ctx.poke();
    if (n !== S.B.n) { S.p.shake(n); K.sfx('boing'); S.wrongs++; ctx.wrong(T.numNo); return; }
    S.ph = 'fill'; save(); K.sfx('chime'); K.say(T.numOk, 2.5); K.later(900, () => { closePanel(); S.p = null; K.later(300, open); });
  }
  function fill(i) {
    if (S.ph !== 'fill' || S.fin || S.filled.includes(i) || !S.p) return; ctx.poke();
    S.filled.push(i); save(); S.p.fill(i); S.flow.push({ t: 0, i }); K.sfx('tink', S.filled.length); glowNow();
    if (S.filled.length < S.B.n) { K.say(T.filled(S.filled.length), 1.6); return; }
    S.fin = true; S.ph = 'flower'; K.later(1400, () => { closePanel(); S.p = null; K.say(T.flower, 3); }); K.later(3200, finale);
  }
  function finale() {
    S.bloom = 0.001; K.sfx('fanfare'); const h = house().hex; K.starsUp(h); K.burst(K.W(FL.x, FL.y + 0.2, FL.z, K.v1), 0xfff0a0, 30);
    for (let i = 0; i < 4; i++) K.later(400 + i * 450, () => { K.puff(false, i % 2 ? h : 0xffe070); K.burst(K.W(CA.x, CA.y + 0.6 + i * 0.2, CA.z, K.v2), h, 14); });
    K.later(1200, () => K.say(T.bravo, 4)); K.later(5000, () => K.say(T.thanks, 3)); K.later(8200, () => K.done(7));
  }
  function glowNow() { if (!S.p) return; if (S.ph === 'num') S.p.glow(S.glow ? S.B.n : null); else if (S.ph === 'fill') S.p.glow(S.glow ? [...Array(S.B.n).keys()].find(i => !S.filled.includes(i)) : null); }
  function open() {
    if (S.p || S.fin || !S.framed) return;
    if (S.ph === 'num') S.p = numPanel(T.ladles(S.B.ladles, S.B.per), S.B.choices, { onNum: num });
    else { S.p = fillPanel(S.B.n, CSS.yellow, { onFill: fill }); for (const i of S.filled) S.p.fill(i); }
    glowNow();
  }
  return {
    room: 'dungeon',
    begin(resumed, cp) {
      S.B = cp && cp.B && cp.B.n ? cp.B : bottles(K.lv()); S.ph = cp && cp.ph === 'fill' ? 'fill' : S.B.choices ? 'num' : 'fill'; S.filled = cp && Array.isArray(cp.filled) ? cp.filled.filter(i => i < S.B.n) : [];
      if (S.ph === 'fill' && S.filled.length >= S.B.n) S.filled = S.filled.slice(0, S.B.n - 1);
      S.fin = false; S.bloom = 0; S.p = null; save(); K.say(resumed ? T.back : T.s8in, 3.5);
    },
    enter(g) {
      const items = []; for (let i = 0; i < 4; i++) items.push({ ...slot(i), y: slot(i).y + 0.17, w: 0.24, h: 0.34, yaw: 0, flat: false, cell: CELL.vial0 });
      for (let i = 0; i < 4; i++) items.push({ ...slot(i), y: slot(i).y + 0.17, w: 0.24, h: 0.34, yaw: 0, flat: false, cell: CELL.vial1 });
      items.push({ ...FL, w: 0.5, h: 0.5, yaw: 0, flat: false, cell: CELL.wilt }, { ...FL, w: 0.56, h: 0.56, yaw: 0, flat: false, cell: CELL.bloom }, { x: CA.x, y: -50, z: CA.z, w: 0.14, h: 0.14, yaw: 0, flat: false, cell: CELL.bubble });
      S.q = cards(items, 'bpo-bottles', { depthWrite: false, order: 3 }); g.add(S.q); K.setBrew(GOLD, true); S.framed = false; S.openT = 0; S.flow = [];
    },
    leave() { if (['bponum', 'bpofill'].includes(panelKind())) closePanel(); S.p = null; S.q = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 7) return; const U = S.q.userData, t = performance.now() / 1000, n = S.B.n;
      if (!S.framed) { S.framed = true; K.desk(); }
      if (!S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2) open(); }
      for (let i = 0; i < 4; i++) { const on = i < n && S.ph !== 'num', f = S.filled.includes(i); U.pose(i, { s: on && !f ? 1 : 0 }); U.pose(4 + i, { s: on && f ? 1 + (S.bloom ? Math.sin(t * 6 + i) * 0.05 : 0) : 0 }); }
      if (S.bloom > 0) S.bloom = Math.min(1, S.bloom + dt / 0.8);
      U.pose(8, { s: S.bloom >= 1 ? 0 : 1 - S.bloom }); U.pose(9, { s: S.bloom > 0 ? S.bloom * (1 + Math.sin(t * 5) * 0.06) : 0, tint: S.bloom > 0 ? 1.2 : 1 });
      U.pose(10, { s: 0 });
      for (const f of S.flow) { f.t += dt / 0.6; if (f.t > 1) continue; const p = slot(f.i), u = f.t; Object.assign(U.items[10], { x: CA.x + (p.x - CA.x) * u, y: CA.y + 0.2 + (p.y + 0.3 - CA.y - 0.2) * u + Math.sin(u * Math.PI) * 0.5, z: CA.z + (p.z - CA.z) * u }); U.pose(10, { s: 1.6 }); U.tintRGB(10, 1, 0.8, 0.25); }
      S.flow = S.flow.filter(f => f.t <= 1);
      face(K, S.q, [...Array(11).keys()]); K.spell = null;
    },
    glow(on) { S.glow = on; glowNow(); },
    goal: (out) => (K.B.brew ? K.brewW(out) : null),   // (the arrow points at the cauldron, where the panel's work shows)
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } if (S.ph === 'num') num(S.B.n); else if (S.ph === 'fill') fill([...Array(S.B.n).keys()].find(i => !S.filled.includes(i))); return !S.fin; },
    fast() { S.bloom = 1; },
    pts: () => (S.q ? [K.brewW(), K.W(CA.x, CA.y + 0.7, CA.z), K.W(FL.x, FL.y, FL.z)] : null),
    state: () => ({ s8: { B: S.B, ph: S.ph, filled: S.filled.slice(), bloom: S.bloom, built: !!S.q, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: K.dbg,
  };
}
export const makeD = (K) => [step7(K), step8(K)];
