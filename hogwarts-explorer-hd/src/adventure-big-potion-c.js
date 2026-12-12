// "שיעור שיקויים", steps 5 and 6 at the cauldron. 5 the recipe rows: each row is a colour and a count; tap that jar in the
// panel that many times, a drop of its colour flies from the jar on the desk into the cauldron; a finished row turns the
// brew and gives a soft puff; a wrong jar or one too many: a small grey puff and the row starts again. 6 Wingardium
// Leviosa lifts the ladle into the cauldron (or a tap after two tries); then ↻ / ↺ along the stirring line (level 3: fill
// the "?" of a pattern, twice); each press swirls the brew; a wrong turn only settles the swirl (the done part stays lit).
import { T } from './adventure-big-potion-words.js';
import { cards, deskAt, buildLadle, restLadle, CA } from './adventure-big-potion-build.js';
import { CELL, jarCell, HEX, LIDS } from './adventure-big-potion-art.js';
import { rowPanel, stirPanel } from './adventure-big-potion-ui2.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { shuffle, rnd, face } from './adventure-big-potion-a.js';
import { PURPLE, WATER } from './adventure-big-potion.js';

const mix = (a, b, k = 0.5) => { const c = (s) => [(s >> 16) & 255, (s >> 8) & 255, s & 255], A = c(a), B = c(b); return A.map((v, i) => Math.round(v + (B[i] - v) * k)).reduce((s, v) => s * 256 + v, 0); };
// ---------------- step 5: the recipe rows ----------------
function recipe(lv) {
  const nk = { 1: 3, 2: 4, 3: 5 }[lv] || 3, kinds = shuffle(LIDS.slice()).slice(0, nk), nr = { 1: 2, 2: 3, 3: 4 }[lv] || 2, hi = { 1: 3, 2: 4, 3: 5 }[lv] || 3;
  const rows = shuffle(kinds.slice()).slice(0, nr).map(c => ({ c, n: rnd(2, hi) }));
  if (lv === 3) { const r = rows[rnd(0, nr - 1)]; r.n = rnd(3, 5); const a = rnd(1, r.n - 1); r.sum = [a, r.n - a]; }
  return { kinds, rows };
}
function step5(K) {
  const { ctx } = K;
  const S = { kinds: [], rows: [], r: 0, n: 0, q: null, p: null, drops: [], glow: false, wrongs: 0, framed: false, fin: false, openT: 0 };
  const save = () => K.cp({ kinds: S.kinds, rows: S.rows, r: S.r });
  const row = () => S.rows[S.r];
  const jarP = (k) => deskAt(-0.9 + S.kinds.indexOf(k) * 0.3, 0.12);
  const hexAt = (r) => { let h = WATER; for (let i = 0; i < r; i++) h = mix(h, HEX[S.rows[i].c], 0.6); return r >= S.rows.length ? PURPLE : h; };
  function add(k) {
    if (ctx.step !== 4 || S.fin || !S.p) return; ctx.poke();
    const from = jarP(k); S.drops.push({ t: 0, from, hex: HEX[k], k: S.drops.length % 3 });
    if (k !== row().c || S.n >= row().n) { S.n = 0; S.p.set(S.r, 0); S.p.shake(S.r); K.later(500, () => K.puff(true)); S.wrongs++; ctx.wrong(k !== row().c ? T.rowNo : T.rowAgain); glowNow(); return; }
    S.n++; S.p.set(S.r, S.n); K.sfx('tink', S.n); glowNow();
    if (S.n < row().n) return;
    S.r++; S.n = 0; save(); const h = hexAt(S.r);
    K.later(600, () => { K.setBrew(h); K.puff(false, h); K.say(S.r >= S.rows.length ? T.s5done : T.rowOk, 2.6); });
    if (S.p) S.p.set(S.r, 0);
    if (S.r >= S.rows.length) { S.fin = true; K.later(2200, () => { closePanel(); S.p = null; }); K.later(3600, () => K.done(4)); }
  }
  function glowNow() { if (S.p) S.p.glow(S.glow && !S.fin ? row().c : null); }
  function open() { if (S.p || S.fin || !S.framed) return; S.p = rowPanel(S.rows, S.kinds, { onAdd: add }); S.p.set(S.r, S.n); glowNow(); }
  return {
    room: 'dungeon',
    begin(resumed, cp) {
      const P = cp && Array.isArray(cp.rows) && cp.rows.length ? { kinds: cp.kinds, rows: cp.rows } : recipe(K.lv());
      S.kinds = P.kinds; S.rows = P.rows; S.r = cp ? Math.min(cp.r | 0, S.rows.length - 1) : 0; S.n = 0; S.fin = false; S.p = null; save(); K.say(resumed && S.r ? T.back : T.s5in, 3.5);
    },
    enter(g) {
      const items = S.kinds.map(k => ({ ...jarP(k), y: jarP(k).y + 0.2, w: 0.3, h: 0.36, yaw: 0, flat: false, cell: jarCell('round', k) }));
      for (let i = 0; i < 3; i++) items.push({ x: CA.x, y: -50, z: CA.z, w: 0.14, h: 0.14, yaw: 0, flat: false, cell: CELL.bubble });
      S.q = cards(items, 'bpo-recipe', { depthWrite: false, order: 3 }); g.add(S.q); K.setBrew(hexAt(S.r), true); S.framed = false; S.openT = 0; S.drops = [];
    },
    leave() { if (panelKind() === 'bporow') closePanel(); S.p = null; S.q = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 4) return; const U = S.q.userData, N = S.kinds.length;
      if (!S.framed) { S.framed = true; K.desk(); }
      if (!S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2) open(); }
      for (let i = 0; i < 3; i++) U.pose(N + i, { s: 0 });
      for (const d of S.drops) { d.t += dt / 0.7; if (d.t > 1) continue; const u = d.t, it = U.items[N + d.k]; Object.assign(it, { x: d.from.x + (CA.x - d.from.x) * u, y: d.from.y + 0.4 + (CA.y + 0.1 - d.from.y - 0.4) * u + Math.sin(u * Math.PI) * 0.5, z: d.from.z + (CA.z - d.from.z) * u });
        U.pose(N + d.k, { s: 1.4 }); U.tintRGB(N + d.k, ((d.hex >> 16) & 255) / 255, ((d.hex >> 8) & 255) / 255, (d.hex & 255) / 255); }
      S.drops = S.drops.filter(d => d.t <= 1);
      face(K, S.q, [...Array(N + 3).keys()]); K.spell = null;
    },
    glow(on) { S.glow = on; glowNow(); },
    goal: (out) => (K.B.brew ? K.brewW(out) : null),   // (the arrow points at the cauldron, where the panel's work shows)
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } add(row().c); return !S.fin; },
    pts: () => (S.q ? [K.brewW(), K.W(CA.x, CA.y + 0.7, CA.z)] : null),
    state: () => ({ s5: { kinds: S.kinds, rows: S.rows, r: S.r, n: S.n, built: !!S.q, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: K.dbg,
  };
}

// ---------------- step 6: the ladle and the stirring line ----------------
const CW = 'cw', CC = 'ccw';
function lines(lv) {
  if (lv === 1) return [{ seq: [CW, CW, CW], gap: -1 }];
  if (lv === 2) return [{ seq: [CW, CW, CC, CW, CW, CC], gap: -1 }];
  const pats = shuffle([[CW, CC, CC], [CW, CW, CC], [CC, CW, CW], [CC, CC, CW]]).slice(0, 2);
  return pats.map(p => ({ seq: [...p, ...p], gap: 5 }));
}
function step6(K) {
  const { ctx } = K;
  const S = { ph: 'ladle', L: [], r: 0, n: 0, ladle: null, up: 0, p: null, taps: 0, glow: false, wrongs: 0, framed: false, fin: false, ang: 0 };
  const save = () => K.cp({ up: S.ph !== 'ladle', r: S.r, L: S.L });
  const ln = () => S.L[S.r];
  const ladleW = (o) => (S.ladle ? S.ladle.getWorldPosition(o) : K.W(CA.x, CA.y + 0.3, CA.z, o));
  function lift() { if (S.ph !== 'ladle' || ctx.step !== 5) return; ctx.poke(); S.ph = 'up'; S.up = 0; K.sfx('whoosh'); }
  function startLine() { S.n = ln().gap >= 0 ? ln().gap : 0; if (S.p) { S.p.show(ln().seq, ln().gap, ln().gap >= 0 ? T.stirGap : ''); S.p.set(S.n, ln().seq); } glowNow(); }
  function turn(d) {
    if (S.ph !== 'stir' || S.fin || !S.p) return; ctx.poke();
    if (d !== ln().seq[S.n]) { K.B.spin = 0; S.p.shake(); K.sfx('boing'); S.wrongs++; ctx.wrong(T.stirNo); return; }
    S.n++; K.B.spin = d === CW ? 4 : -4; S.p.set(S.n, ln().seq); K.sfx('soft'); glowNow();
    if (S.n < ln().seq.length) return;
    K.later(400, () => K.puff(false, K.B.hex));
    if (S.r + 1 < S.L.length) { S.r++; save(); K.say(T.ok[S.r % 3], 1.8); K.later(900, startLine); return; }
    S.fin = true; save(); K.later(700, () => { K.sfx('chime'); K.say(T.s6done, 3); }); K.later(2400, () => { closePanel(); S.p = null; }); K.later(3600, () => K.done(5));
  }
  function glowNow() { if (S.p) S.p.glow(S.glow && S.ph === 'stir' && !S.fin ? ln().seq[S.n] : null); }
  function open() { if (S.p || S.fin || !S.framed || S.ph !== 'stir') return; S.p = stirPanel({ onTurn: turn }); const n = S.n; startLine(); if (n > S.n) { S.n = n; S.p.set(S.n, ln().seq); } }
  K.addTarget({ id: 'bpo-ladle', spells: ['leviosa', 'accio', 'incendio', 'alohomora', 'lumos', 'reparo'], at: (o) => ladleW(o), ok: () => K.active && ctx.step === 5 && !!S.ladle && S.ph === 'ladle',
    cast: (k) => { if (k === 'leviosa') lift(); else { S.wrongs++; ctx.wrong(T.wrongLift); } } });
  return {
    room: 'dungeon',
    begin(resumed, cp) {
      S.L = cp && Array.isArray(cp.L) && cp.L.length ? cp.L : lines(K.lv()); S.ph = cp && cp.up ? 'stir' : 'ladle'; S.r = cp ? Math.min(cp.r | 0, S.L.length - 1) : 0; S.n = 0;
      S.taps = 0; S.fin = false; S.p = null; save(); K.say(resumed && S.ph === 'stir' ? T.back : T.s6in, 3.5);
    },
    enter(g) { S.ladle = buildLadle(); g.add(S.ladle); restLadle(S.ladle); S.framed = false; },
    leave() { if (panelKind() === 'bpostir') closePanel(); S.p = null; S.ladle = null; if (S.ph === 'up') S.ph = 'stir'; },
    tick(dt) {
      if (!S.ladle || ctx.step !== 5) return; const l = S.ladle;
      if (!S.framed) { S.framed = true; K.desk(); if (S.ph === 'stir') { S.n = ln().gap >= 0 ? ln().gap : 0; K.later(1200, open); } }
      if (S.ph === 'up') { S.up += dt / 1.6; const u = Math.min(1, S.up); restLadle(l); l.position.y += Math.sin(u * Math.PI) * 0.7; l.position.x += (CA.x - l.position.x) * u; l.position.z += (CA.z - l.position.z) * u; l.rotation.z *= 1 - u; l.rotation.x *= 1 - u;
        if (S.up >= 1) { S.ph = 'stir'; S.n = ln().gap >= 0 ? ln().gap : 0; save(); K.say(T.ladleUp, 3); K.later(600, open); } }
      else if (S.ph === 'stir') { S.ang += dt * (K.B.spin || 0); l.position.set(CA.x + Math.cos(S.ang) * 0.2, CA.y + 0.45, CA.z + Math.sin(S.ang) * 0.2); l.rotation.set(Math.sin(S.ang) * 0.2, 0, -Math.cos(S.ang) * 0.2); }
      else { restLadle(l); if (S.glow) l.position.y += Math.abs(Math.sin(performance.now() / 300)) * 0.08; }
      K.spell = S.ph === 'ladle' ? 'leviosa' : null;
    },
    tap(x, y) {
      if (S.ph !== 'ladle') return false; if (K.near(ladleW(K.v1), x, y) > K.R() * 1.7 && K.near(K.brewW(K.v2), x, y) > K.R() * 1.3) return false;
      if (!K.onWheel('leviosa') || S.glow || S.taps >= 2) lift(); else { S.taps++; K.say(S.taps >= 2 ? T.ladleMore : T.ladleHow, 3); }
      return true;
    },
    glow(on) { S.glow = on; glowNow(); },
    goal(out) { return S.ph === 'ladle' ? ladleW(out) : null; },
    next() { if (S.fin) return false; if (S.ph === 'ladle') { lift(); return true; } if (S.ph === 'up') return true; if (!S.p) { open(); return true; } turn(ln().seq[S.n]); return !S.fin; },
    pts: () => (S.ladle ? [ladleW(K.v1.clone()), K.brewW()] : null),
    state: () => ({ s6: { ph: S.ph, L: S.L, r: S.r, n: S.n, built: !!S.ladle, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { ladleW: () => (S.ladle && S.ph === 'ladle' ? ladleW(K.v1.clone()) : null) }),
  };
}
export const makeC = (K) => [step5(K), step6(K)];
