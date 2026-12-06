// "המשחק הגדול", steps 1 and 2: 1 in the common room the captain waits by the fire with his kit list (pictures on the
// strip at the bottom): find each thing around the room and tap it (or walk onto it); one lies on top of the bookcase
// (Accio brings it; on L1 a tap also works from rung 2); a thing not on the list wiggles and stays. 2 out to the pitch gate
// (the arrow from rung 3, the map card also counts): the broom rack fell over; tap the brooms from the shortest to the
// longest (gold rings on the handle; L3 without the printed number); a wrong one hops back.
import { Vector3 } from 'three';
import { T } from './adventure-big-match-words.js';
import { cards, CELL, buildProps } from './adventure-big-match-build.js';
import { kitStrip, broomPanel } from './adventure-big-match-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { house } from './adventure-big-match.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function billboard(K, q, n) { const c = K.ctx.camera.position, g = q.parent; for (let i = 0; i < n; i++) { const it = q.userData.items[i]; const wx = it.x + (g ? g.position.x : 0), wz = it.z + (g ? g.position.z : 0); it.yaw = Math.atan2(c.x - wx, c.z - wz); q.userData.pose(i, {}); } }
const EMO = { gloves: '🧤', goggles: '🥽', scarf: '🧣', flask: '💧', knees: '🦵' };   // (a phone: the list rides in the tracker line instead of the strip)
const SPELLS = ['accio', 'leviosa', 'alohomora', 'reparo', 'engorgio', 'reducio', 'glisseo', 'diffindo', 'incendio', 'aguamenti'];
export const ACCIO = SPELLS;

// ---------------- step 1: the kit bag ----------------
const SPOT = {
  // on open floor ahead of Harry's opening stand (0, 3): in view on a phone too, none behind him or the sofa
  gloves: { x: -0.9, y: 0.5, z: -4.6 }, scarf: { x: 1.3, y: 0.5, z: -4.3 }, flask: { x: 0.3, y: 0.6, z: -6.1 }, knees: { x: -2.3, y: 0.5, z: -5.6 },
  goggles: { x: 7.9, y: 4.5, z: 4.0, high: true },
  sock: { x: 2.6, y: 0.5, z: -5.8 }, cup: { x: -2.6, y: 0.5, z: -3.6 }, quill: { x: -0.2, y: 0.5, z: -3.4 },
};
const LIST = { 1: ['gloves', 'scarf', 'goggles'], 2: ['gloves', 'scarf', 'flask', 'goggles'], 3: ['gloves', 'scarf', 'flask', 'knees', 'goggles'] };
const DECOY = { 1: ['sock', 'cup'], 2: ['sock', 'cup', 'quill'], 3: ['sock', 'cup', 'quill'] };
function step1(K) {
  const { ctx, player } = K;
  const S = { P: {}, list: [], ids: [], found: [], q: null, fly: {}, wig: {}, glow: false, wrongs: 0, tw: 3 };
  const left = () => S.list.filter(id => !S.found.includes(id));
  const next = () => left().find(id => !S.P[id].high) || left()[0] || null;
  const iW = (id, o = new Vector3()) => { const s = S.P[id] || SPOT[id], f = S.fly[id]; if (f != null) { const u = Math.min(1, f), p = player.pos; return K.W(s.x + (p.x - s.x) * u, s.y + (1.2 - s.y) * u + Math.sin(u * Math.PI) * 0.6, s.z + (p.z - s.z) * u, o); } return K.W(s.x, s.y, s.z, o); };
  const save = () => K.cp({ found: S.found.slice() });
  function got(id) {
    if (S.found.includes(id) || ctx.step !== 0) return;
    S.found.push(id); delete S.fly[id]; save(); ctx.poke(); K.sfx('sparkle'); K.burst(iW(id), 0xffe07a, 14); paint(); kitStrip(S.list, S.found);
    const n = S.found.length; K.toast('🎒', n + ' / ' + S.list.length, 1000);
    if (n >= S.list.length) { K.say(T.s1done, 3.5); K.later(2400, () => { kitStrip(null); K.done(0); }); }
    else if (left().every(i => S.P[i].high)) K.say(T.high, 3.5); else K.say(T.kitOk[n % 3], 2.2);
  }
  function fetch(id) { if (S.found.includes(id) || S.fly[id] != null) return; S.fly[id] = 0.001; ctx.poke(); K.sfx('whoosh'); }
  function paint() { if (!S.q) return; S.ids.forEach((id, i) => S.q.userData.pose(i, { s: S.found.includes(id) ? 0 : 1 })); }
  K.addTarget({ id: 'bm-kit-high', spells: SPELLS, overhead: true, at: (o) => iW('goggles', o), ok: () => K.active && ctx.step === 0 && !!S.q && S.list.includes('goggles') && !S.found.includes('goggles') && S.fly.goggles == null,
    cast: (k) => { if (k === 'accio') fetch('goggles'); else { S.wrongs++; ctx.wrong(T.wrongSpell); } } });
  const tapHigh = () => !K.onWheel('accio') || (K.lv() === 1 && S.glow);
  return {
    room: 'commonroom',
    cap: () => ({ x: 1.7, z: -6.0, yaw: 0 }),
    line: () => (K.phone() && left().length ? T.kitLine + left().map(id => EMO[id]).join(' ') : null),
    begin(resumed, cp) {
      S.list = (LIST[K.lv()] || LIST[1]).slice(); S.ids = [...S.list, ...(DECOY[K.lv()] || DECOY[1])];
      const ph = K.phone(), sz = ph ? 1.15 : 0.95; S.sz = sz;   // a phone's narrow lens: the floor things closer together, left of centre (clear of the right button column)
      for (const id in SPOT) { const q = SPOT[id]; S.P[id] = q.high ? q : { x: ph ? q.x * 0.46 - 1.25 : q.x, y: sz / 2 + 0.02, z: q.z }; }
      S.found = cp && Array.isArray(cp.found) ? cp.found.filter(id => S.list.includes(id)) : []; S.fly = {}; save();
      K.say(resumed && S.found.length ? T.back : T.s1go, 4);
    },
    enter(g) {
      S.q = cards(S.ids.map((id) => { const s = S.P[id]; return { x: s.x, y: s.y, z: s.z, w: s.high ? 0.8 : S.sz, h: s.high ? 0.8 : S.sz, yaw: 0, flat: false, cell: CELL[id] }; }), 'bm-kit', { order: 2 });
      g.add(S.q); paint(); S.fly = {}; kitStrip(S.list, S.found);
      K.view(0, 3.0, 0, -3.5, { pad: { pitch: 0.34, dist: 4.8, side: 0.3 }, phone: { pitch: 0.4, dist: 5.4, side: 0.12 } });
      K.later(700, () => K.say(T.s1in, 3.5));
    },
    leave() { S.q = null; S.fly = {}; kitStrip(null); },
    tick(dt) {
      if (!S.q) return; const T0 = performance.now() / 1000;
      for (const id in S.fly) { S.fly[id] += dt / 1.3; const i = S.ids.indexOf(id), it = S.q.userData.items[i], v = iW(id, K.v1); it.x = v.x; it.y = v.y - K.Y(); it.z = v.z; if (S.fly[id] >= 1) got(id); }
      S.ids.forEach((id, i) => { if (S.found.includes(id) || S.fly[id] != null) return; const w = S.wig[id] || 0; if (w > 0) S.wig[id] = w - dt; S.q.userData.pose(i, { rz: w > 0 ? Math.sin(T0 * 30) * 0.3 : 0, s: S.glow && id === next() ? 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.35 : 1 }); });
      billboard(K, S.q, S.ids.length);
      if (ctx.step !== 0) return;
      S.tw -= dt; if (S.tw <= 0) { const L = left(); S.tw = 9 / Math.max(1, L.length); S.twi = ((S.twi || 0) + 1) % Math.max(1, L.length); if (L.length) { const v = iW(L[S.twi], K.v1); ctx.burst(v.x, v.y + 0.2, v.z, 0xfff4d0, 8, 0.9, 0.9, 0.16, -0.25); } }   // each thing twinkles softly in turn
      for (const id of left()) { const s = S.P[id]; if (!s.high && Math.hypot(player.pos.x - s.x, player.pos.z - s.z) < 1.0) got(id); }   // walking onto it picks it up
      K.spell = left().length && left().every(i => S.P[i].high) && K.onWheel('accio') ? 'accio' : null;
    },
    tap(x, y) {
      const i = K.pick(S.ids.map(id => (S.found.includes(id) || S.fly[id] != null ? null : iW(id))), x, y, K.R() * 1.5);
      if (i < 0) return false; const id = S.ids[i];
      if (!S.list.includes(id)) { S.wig[id] = 0.6; K.sfx('boing'); S.wrongs++; ctx.wrong(T.notList); return true; }
      if (!S.P[id].high || tapHigh()) { if (S.P[id].high) fetch(id); else got(id); } else K.say(T.highHow, 3);
      return true;
    },
    glow(on) { S.glow = on; },
    goal(out) { const id = next(); return id ? iW(id, out) : null; },
    next() { const id = next(); if (!id) return false; if (S.P[id].high) fetch(id); else got(id); return left().length > 1; },
    state: () => ({ s1: { list: S.list, ids: S.ids, found: S.found.slice(), wrongs: S.wrongs, built: !!S.q, next: next(), strip: !!document.querySelector('#bmKit.on') } }),
    dbg: Object.assign(K.dbg, { kitW: (id) => (S.q && !S.found.includes(id) ? iW(id) : null), kit: (id) => S.P[id] }),
  };
}

// ---------------- step 2: to the pitch gate, the broom rack ----------------
const NB = { 1: 3, 2: 4, 3: 5 };
function step2(K) {
  const { ctx } = K;
  const S = { rings: [], placed: [], p: null, gate: null, mesh: null, framed: false, glow: false, wrongs: 0, openT: 0, fin: false };
  const save = () => K.cp({ rings: S.rings, placed: S.placed.slice() });
  const want = () => { const L = S.rings.filter(r => !S.placed.includes(r)); return L.length ? Math.min(...L) : null; };
  function props() {
    if (!S.gate) return; if (S.mesh) { S.gate.remove(S.mesh); S.mesh.geometry.dispose(); }
    const done = S.placed.length >= S.rings.length, down = S.rings.filter(r => !S.placed.includes(r));
    S.mesh = buildProps([{ k: 'arch', x: 0, z: 4.4 }, { k: 'rack', x: 0, z: 1.2, up: done ? S.placed : S.placed.slice(), down }], K.hy, house()); S.gate.add(S.mesh);
  }
  function open() {
    if (S.p || panelKind() === 'bmbroom' || S.fin) return;
    S.p = broomPanel(S.rings, S.placed, K.lv() < 3, { onPick: pick }); if (S.glow) S.p.glow(S.rings.indexOf(want()), true);
  }
  function pick(j) {
    if (ctx.step !== 1 || S.fin) return; const r = S.rings[j];
    if (r !== want()) { S.p.wiggle(j); K.sfx('boing'); S.wrongs++; ctx.wrong(T.broomWrong); return; }
    S.placed.push(r); save(); ctx.poke(); K.sfx('tink', 2); S.p.ok(j); props();
    if (S.glow) S.p.glow(S.rings.indexOf(want()), true);
    if (S.placed.length >= S.rings.length) { S.fin = true; K.say(T.s2done, 3.5); K.later(1400, () => { closePanel(); S.p = null; }); K.later(2800, () => K.done(1)); }
    else K.say(T.broomOk[S.placed.length % 3], 2);
  }
  const standTo = () => { const x = K.wx(0, -3.6), z = K.wz(0, -3.6); try { K.player.teleport(x, z); } catch { /* ok */ } };
  return {
    room: 'out',
    cap: () => ({ x: 1.7, z: -1.5 }),
    begin(resumed, cp) {
      S.rings = cp && Array.isArray(cp.rings) && cp.rings.length === NB[K.lv()] ? cp.rings.slice() : null;
      while (!S.rings || S.rings.every((r, i) => r === i + 1)) S.rings = shuffle([...Array(NB[K.lv()] || 3).keys()].map(k => k + 1));   // never already in order
      S.placed = cp && Array.isArray(cp.placed) ? cp.placed.filter(r => S.rings.includes(r)) : []; S.fin = false; S.p = null; save();
      K.say(resumed ? T.back : T.s2go, 3.5);
    },
    enter(g, gate) { S.gate = gate; S.mesh = null; S.framed = false; props(); },
    leave() { if (panelKind() === 'bmbroom') closePanel(); S.p = null; S.gate = null; S.mesh = null; },
    tick(dt) {
      if (!S.gate || ctx.step !== 1) return;
      if (!S.framed && K.atGate()) { S.framed = true; K.frame({ pad: { pitch: 0.24, dist: 6.0, side: 0.3 }, phone: { pitch: 0.3, dist: 6.8, side: 0.12 } }); K.say(T.s2in, 3); K.later(3200, () => K.say(T.s2order, 3)); }
      if (S.framed && !S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2) open(); } else S.openT = 0;
      if (S.framed && !K.atGate(16)) { S.framed = false; if (panelKind() === 'bmbroom') closePanel(); S.p = null; }
    },
    glow(on) { S.glow = on; if (S.p) S.p.glow(S.rings.indexOf(want()), on); },
    goal(out) { return S.framed ? null : K.L(0, 0, 0, out); },
    line: () => (S.framed ? null : T.s2go),
    travel() { if (K.interiors.active) K.interiors.exit(); K.soon(() => K.out(), standTo); },
    next() { if (!S.framed) { standTo(); return true; } if (!S.p) { open(); return true; } const r = want(); if (r == null) return false; pick(S.rings.indexOf(r)); return S.placed.length < S.rings.length; },
    hint3: () => (S.framed ? null : T.s2go),
    state: () => ({ s2: { rings: S.rings.slice(), placed: S.placed.slice(), want: want(), framed: S.framed, panel: panelKind(), wrongs: S.wrongs, built: !!S.gate, gateD: +K.gateD().toFixed(1) } }),
    dbg: Object.assign(K.dbg, { brooms: () => S.p, gateW: () => K.L(0, 0, 0), standW: () => K.L(0, 0, -3.6) }),
  };
}
export const makeA = (K) => [step1(K), step2(K)];
