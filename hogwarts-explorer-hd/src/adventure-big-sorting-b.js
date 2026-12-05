// "טקס המיון", steps 3 and 4 (the hat on its stool before the staff table): 3 kindness at the Hufflepuff table: cushions lie
// about the aisle; tap one (or Wingardium Leviosa on it), then an empty place on the bench (a ring); a full place: it hops
// back. 4 cleverness at the Ravenclaw table: a row of signs floats over it with a "?" at the end; pick what comes next in the
// panel (3 choices); a wrong pick wiggles and the row is read again slowly. Rounds 2 / 3 / 3.
import { Vector3 } from 'three';
import { T, SIGNS } from './adventure-big-sorting-words.js';
import { cards, CELL } from './adventure-big-sorting-build.js';
import { patPanel } from './adventure-big-sorting-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function billboard(K, q, list) { const c = K.ctx.camera.position; for (const i of list) { const it = q.userData.items[i]; it.yaw = Math.atan2(c.x - it.x, c.z - it.z); q.userData.pose(i, {}); } }

// ---------------- step 3: cushions at the Hufflepuff table (x 5, z -6; the aisle bench at x 3.85, top 0.39) ----------------
const BX = 3.85, BY = 0.41;
const PL = { 1: { z: [-11.4, -9.8, -6.4, -4.8, -3.2], full: [1, 3] }, 2: { z: [-11.4, -10.1, -6.9, -5.7, -4.5, -3.3], full: [1, 4] }, 3: { z: [-11.4, -10.5, -9.6, -6.9, -6.0, -5.1, -4.2, -3.3], full: [2, 5] } };   // (all far enough up the bench to stay clear of the button column, and all within z -11.4 .. -3.2: on a phone a farther place sits under the tracker and a nearer one is off the right edge)
const FLOOR = [[1.8, -3.6], [2.7, -6.0], [1.5, -8.0], [2.6, -2.4], [1.4, -5.0], [2.6, -9.6]];
function step3(K) {
  const { ctx, player } = K;
  const S = { zs: [], full: [], put: {}, sel: -1, q: null, fly: [], glow: false, wrongs: 0, n: 0 };
  const nC = () => S.zs.length - S.full.length;
  const empties = () => S.zs.map((_, i) => i).filter(i => !S.full.includes(i) && !Object.values(S.put).includes(i));
  const loose = () => [...Array(nC()).keys()].filter(c => S.put[c] == null);
  const save = () => K.cp({ put: S.put });
  const cW = (c, o = new Vector3()) => { const f = FLOOR[c]; return S.sel === c ? K.W(f[0], 1.0, f[1], o) : K.W(f[0], 0.2, f[1], o); };
  const plW = (i, o = new Vector3()) => K.W(BX, BY, S.zs[i], o);
  const ring = (i) => nC() + S.full.length + i;   // card index of place i's ring; cards: [cushions 0..n-1, pre-placed full ones, rings]
  function build(g) {
    K.hatAt(g);
    const items = [];
    for (let c = 0; c < nC(); c++) { const f = FLOOR[c]; items.push({ x: f[0], y: 0.2, z: f[1], w: 1.0, h: 0.7, yaw: 0, flat: false, cell: CELL.cushion }); }
    for (const i of S.full) items.push({ x: BX, y: BY + 0.16, z: S.zs[i], w: 0.85, h: 0.6, yaw: Math.PI / 2, flat: false, cell: CELL.cushion });
    for (const z of S.zs) items.push({ x: BX, y: BY + 0.01, z, w: 0.8, h: 0.8, yaw: 0, flat: true, cell: CELL.ring });
    S.q = cards(items, 'bs-cushions', { depthWrite: false, order: 2 }); g.add(S.q); paint();
  }
  function paint() {
    if (!S.q) return; const items = S.q.userData.items;
    for (let c = 0; c < nC(); c++) { const it = items[c], p = S.put[c]; if (p != null) { it.x = BX; it.z = S.zs[p]; it.y = BY + 0.16; it.yaw = Math.PI / 2; } else { const v = cW(c, K.v1); it.x = v.x; it.y = v.y - K.Y(); it.z = v.z; } S.q.userData.pose(c, { s: 1, tint: S.sel === c ? 1.25 : 1 }); }
    S.zs.forEach((_, i) => S.q.userData.pose(ring(i), { s: empties().includes(i) ? 1 : 0 }));
  }
  function select(c) { if (S.put[c] != null || ctx.step !== 2) return; S.sel = c; ctx.poke(); K.sfx('tink', 2); paint(); K.say(T.cushionSel, 2.5); }
  function drop(i) {
    if (ctx.step !== 2) return;
    if (S.sel < 0) { K.say(T.pickFirst, 2.2); return; }
    const c = S.sel;
    if (!empties().includes(i)) { S.wrongs++; S.sel = -1; S.fly.push({ c, t: 0, from: plW(i), to: cW(c), back: true }); ctx.wrong(T.full); return; }
    S.sel = -1; S.put[c] = i; save(); ctx.poke(); K.sfx('sparkle'); S.fly.push({ c, t: 0, from: K.W(FLOOR[c][0], 1.0, FLOOR[c][1]), to: plW(i).setY(K.Y() + BY + 0.16) });
    K.burst(plW(i), 0xffd23f, 14); const left = loose().length;
    if (!left) { K.say(T.s3done, 3.5); K.later(2400, () => K.done(2)); } else K.say(T.cushionOk[left % 3] + ' ' + T.missing(left), 2.8);
  }
  for (let c = 0; c < 6; c++) K.addTarget({ id: 'bs-cushion' + c, spells: ['leviosa', 'accio'], at: (o) => cW(c, o), ok: () => K.active && ctx.step === 2 && !!S.q && c < nC() && S.put[c] == null && S.sel !== c, cast: () => select(c) });
  const nextC = () => (S.sel >= 0 ? S.sel : loose()[0] ?? -1);
  return {
    room: 'greathall',
    begin(resumed, cp) {
      const P = PL[K.lv()] || PL[1]; S.zs = P.z.slice(); S.full = P.full.slice(); S.sel = -1; S.fly = [];
      S.put = {}; if (cp && cp.put && typeof cp.put === 'object') for (const k in cp.put) { const c = +k, i = cp.put[k] | 0; if (c < nC() && !S.full.includes(i) && i < S.zs.length && !Object.values(S.put).includes(i)) S.put[c] = i; }
      save(); K.say(resumed && Object.keys(S.put).length ? T.back : T.s3in, 4);
    },
    enter(g) { S.fly = []; build(g); K.view(1.0, -0.8, 3.85, -7.0, { pad: { pitch: 0.55, dist: 4.2, side: 0.45 }, phone: { pitch: 0.62, dist: 4.8, side: 0.12 } }); K.later(2600, () => K.say(T.missing(loose().length), 3)); },
    leave() { S.q = null; S.fly = []; S.sel = -1; },
    tick(dt) {
      if (!S.q) return; const T0 = performance.now() / 1000;
      paint();
      for (const f of S.fly) { f.t += dt; const u = Math.min(1, f.t / 0.8), it = S.q.userData.items[f.c]; it.x = f.from.x + (f.to.x - f.from.x) * u; it.z = f.from.z + (f.to.z - f.from.z) * u; it.y = f.from.y - K.Y() + (f.to.y - f.from.y) * u + Math.sin(u * Math.PI) * 0.5; S.q.userData.pose(f.c, {}); }
      S.fly = S.fly.filter(f => f.t < 0.8);
      const cs = loose().filter(c => !S.fly.some(f => f.c === c)); for (const c of cs) { const it = S.q.userData.items[c]; it.y += Math.sin(T0 * 2 + c) * 0.03; }
      billboard(K, S.q, cs);
      if (S.glow) { const c = nextC(); if (c >= 0 && S.sel < 0) S.q.userData.pose(c, { s: 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.3 }); const e = empties()[0]; if (e != null && S.sel >= 0) S.q.userData.pose(ring(e), { s: 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.3 }); }
    },
    tap(x, y) {
      const c = K.pick([...Array(nC()).keys()].map(k => (S.put[k] == null ? cW(k) : null)), x, y, K.R() * 1.4);
      const i = K.pick(S.zs.map((_, k) => plW(k)), x, y, K.R() * 1.3);
      const dc = c >= 0 ? K.near(cW(c), x, y) : 1e9, di = i >= 0 ? K.near(plW(i), x, y) : 1e9;   // (the nearer one wins: a cushion lying near the bench must not steal a tap on a place)
      if (i >= 0 && (S.sel >= 0 ? di <= dc * 1.3 : di < dc)) { drop(i); return true; }
      if (c >= 0 && c !== S.sel) { select(c); return true; }
      return c >= 0;
    },
    glow(on) { S.glow = on; },
    goal(out) { if (S.sel >= 0) { const e = empties()[0]; return e != null ? plW(e, out) : null; } const c = nextC(); return c >= 0 ? cW(c, out) : null; },
    next() { if (S.sel < 0) { const c = loose()[0]; if (c == null) return false; select(c); return true; } const e = empties()[0]; if (e == null) return false; drop(e); return loose().length > 0; },
    state: () => ({ s3: { zs: S.zs, full: S.full, put: { ...S.put }, sel: S.sel, empties: empties(), loose: loose(), wrongs: S.wrongs, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { cushionW: (c) => (S.q && S.put[c] == null ? cW(c) : null), placeW: (i) => (S.q ? plW(i) : null) }),
  };
}

// ---------------- step 4: the thinking game at the Ravenclaw table (x -5, z 9) ----------------
const LEN = { 1: 4, 2: 5, 3: 6 }, KINDS = { 1: 2, 2: 2, 3: 3 }, ROUNDS = { 1: 2, 2: 3, 3: 3 };
const UNITS = { 2: [[0, 1], [0, 0, 1], [0, 1, 1]], 3: [[0, 1, 2], [0, 1, 2, 1], [0, 0, 1, 2]] };
const RY = 2.35, RX = -5;
function step4(K) {
  const { ctx } = K;
  const S = { row: [], ans: -1, opts: [], rounds: 0, q: null, g: null, p: null, pT: 0, read: -1, readT: 0, slow: false, glow: false, wrongs: 0, wait: false };
  const save = () => K.cp({ rounds: S.rounds });
  const sp = () => (K.phone() ? 0.62 : 0.8);
  const zOf = (i) => 9 - (S.row.length - 1) / 2 * sp() + i * sp();   // i = 0 rightmost (RTL) for Harry facing -x
  function newRow() {
    const n = LEN[K.lv()] || 4, kn = KINDS[K.lv()] || 2, U = UNITS[kn], pool = shuffle([0, 1, 2, 3]).slice(0, kn);
    let unit = U[(S.rounds + Math.floor(Math.random() * U.length)) % U.length]; if (n <= unit.length) unit = U[0];
    S.row = [...Array(n).keys()].map(i => pool[unit[i % unit.length]]); S.ans = S.row[n - 1];
    const others = shuffle([0, 1, 2, 3].filter(k => k !== S.ans)).slice(0, 2); S.opts = shuffle([S.ans, ...others]); S.solved = false;
  }
  function build() {
    if (S.q && S.q.parent) S.q.parent.remove(S.q);
    S.q = cards(S.row.map((k, i) => ({ x: RX, y: RY, z: zOf(i), w: 0.56, h: 0.56, yaw: Math.PI / 2, flat: false, cell: i === S.row.length - 1 && !S.solved ? CELL.q : CELL.sign + k })), 'bs-signs', { depthWrite: false, order: 2 });
    S.g.add(S.q);
  }
  function openP() { if (S.p || panelKind() === 'bspat') return; S.p = patPanel(S.opts, { onPick: pick }); if (S.glow) S.p.glow(S.opts.indexOf(S.ans), true); }
  function readRow(slow) { S.read = 0; S.readT = slow ? -0.4 : 0; S.slow = !!slow; K.say(S.row.slice(0, -1).map(k => SIGNS[k]).join(', ') + ', ...?', slow ? 5 : 3.5); }
  function pick(j) {
    if (S.wait || ctx.step !== 3) return;
    if (S.opts[j] !== S.ans) { S.wrongs++; if (S.p) S.p.wiggle(j); ctx.wrong(T.patWrong); readRow(true); return; }
    S.wait = true; S.rounds++; save(); ctx.poke(); K.sfx('chime'); if (S.p) S.p.ok(j);
    S.solved = true; build();
    K.burst(K.W(RX, RY, zOf(S.row.length - 1)), 0x6aa8ff, 16);
    if (S.rounds >= (ROUNDS[K.lv()] || 2)) { K.say(T.s4done, 3.5); K.later(1400, () => { closePanel(); S.p = null; }); K.later(3000, () => K.done(3)); return; }
    K.say(T.patOk[S.rounds % 3] + ' ' + T.round, 2.6);
    K.later(1800, () => { closePanel(); S.p = null; newRow(); build(); S.wait = false; S.pT = 0.4; readRow(false); });
  }
  return {
    room: 'greathall',
    begin(resumed, cp) { S.rounds = cp ? Math.min((ROUNDS[K.lv()] || 2) - 1, cp.rounds | 0) : 0; S.p = null; S.wait = false; newRow(); save(); K.say(resumed && S.rounds ? T.back : T.s4in, 3.5); },
    enter(g) {
      S.g = g; K.hatAt(g); S.pT = 0; S.wait = false; build();
      K.view(-1.0, 9.2, RX, 9.0, { pad: { pitch: 0.08, dist: 4.2, side: 0.5 }, phone: { pitch: 0.12, dist: 5.4, side: 0.12 } });
      K.later(900, () => readRow(false));
    },
    leave() { if (panelKind() === 'bspat') closePanel(); S.p = null; S.q = null; S.g = null; },
    tick(dt) {
      if (!S.q) return; const T0 = performance.now() / 1000;
      if (!S.p && !S.wait) { S.pT += dt; if (S.pT > 1.4) openP(); }
      for (let i = 0; i < S.row.length; i++) S.q.userData.pose(i, { dy: Math.sin(T0 * 1.6 + i) * 0.04, s: 1 });
      if (S.read >= 0) { S.readT += dt; const gap = S.slow ? 0.9 : 0.5, i = Math.floor(S.readT / gap); if (i >= 0 && i < S.row.length) S.q.userData.pose(i, { s: 1.3 }); if (i >= S.row.length) S.read = -1; }
      else if (S.glow) S.q.userData.pose(S.row.length - 1, { s: 1 + Math.abs(Math.sin(T0 * 3)) * 0.25 });
    },
    tap() { return false; },
    glow(on) { S.glow = on; if (S.p) S.p.glow(S.opts.indexOf(S.ans), on); },
    goal(out) { return K.W(RX, RY, 9, out); },
    next() { if (S.wait) return true; if (!S.p) openP(); pick(S.opts.indexOf(S.ans)); return S.rounds < (ROUNDS[K.lv()] || 2); },
    state: () => ({ s4: { row: S.row.slice(), ans: S.ans, opts: S.opts.slice(), right: S.opts.indexOf(S.ans), rounds: S.rounds, wrongs: S.wrongs, panel: panelKind(), built: !!S.q, wait: S.wait } }),
    dbg: Object.assign(K.dbg, { signW: (i) => (S.q ? K.W(RX, RY, zOf(i)) : null), pat: () => S.p }),
  };
}
export const makeB = (K) => [step3(K), step4(K)];
