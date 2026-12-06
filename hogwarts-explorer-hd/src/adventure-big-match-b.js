// "המשחק הגדול", steps 3 and 4 at the pitch gate. 3 the ball crate is open: the two Bludgers sleep strapped in (a tap: a kind
// bubble, nothing else); the red ball (and on L2 / L3 one / two practice balls) rolled into the grass: each peeks out and
// twinkles every 12 s; Accio brings it into the crate (a tap brings it too after two tries; walking onto it too). 4 three low
// practice hoops light up one after another; tap them in the same order and Harry throws the red ball through each (a soft
// arc that always goes in); a wrong hoop blinks and the row is shown again slower. Rows of 2 / 3 / 4, 2 / 2 / 3 rounds.
import { Vector3 } from 'three';
import { T } from './adventure-big-match-words.js';
import { cards, CELL, buildProps } from './adventure-big-match-build.js';
import { house } from './adventure-big-match.js';
import { ACCIO } from './adventure-big-match-a.js';

function billboard(K, q, list) { const c = K.ctx.camera.position, g = q.parent; for (const i of list) { const it = q.userData.items[i]; g.updateMatrixWorld(); const v = K.v2.set(it.x, it.y, it.z).applyMatrix4(g.matrixWorld); it.yaw = Math.atan2(c.x - v.x, c.z - v.z) - g.rotation.y; q.userData.pose(i, {}); } }
const PAD = { pad: { pitch: 0.24, dist: 6.0, side: 0.3 }, phone: { pitch: 0.3, dist: 6.8, side: 0.12 } };
export const CRATE = { x: -1.1, z: 0.7 };
export function arrive(K, S, line, opt = PAD) { if (!S.framed && K.atGate()) { S.framed = true; K.frame(opt); if (line) K.say(line, 3.5); return true; } if (S.framed && !K.atGate(16)) S.framed = false; return false; }
export const standTo = (K) => { if (K.interiors.active) K.interiors.exit(); K.soon(() => K.out(), () => { try { K.player.teleport(K.wx(0, -3.6), K.wz(0, -3.6)); } catch { /* ok */ } }); };
// a card's world point from its local item (the gate frame)
export const cardW = (K, q, i, o = new Vector3()) => { const it = q.userData.items[i], g = q.parent; g.updateMatrixWorld(); return o.set(it.x, it.y, it.z).applyMatrix4(g.matrixWorld); };

// ---------------- step 3: the balls ----------------
const NB = { 1: 1, 2: 2, 3: 3 };
function step3(K) {
  const { ctx, player } = K;
  const S = { n: 1, got: [], q: null, gate: null, fly: {}, taps: {}, framed: false, glow: false, wrongs: 0, tw: 3, sleeps: 0 };
  const spot = (i) => { const s = K.sp(); return [[1.7 * s, 2.4], [-0.3 * s, 4.1], [2.7 * s, 3.8]][i]   /* (well apart from the crate on screen) */; };
  const crW = (o = new Vector3()) => K.L(CRATE.x * K.sp(), 0.5, CRATE.z, o);
  const save = () => K.cp({ got: S.got.slice() });
  const left = () => [...Array(S.n).keys()].filter(i => !S.got.includes(i));
  const bW = (i, o = new Vector3()) => (S.q ? cardW(K, S.q, i, o) : null);
  function got(i) {
    if (S.got.includes(i) || ctx.step !== 2) return;
    S.got.push(i); delete S.fly[i]; save(); ctx.poke(); K.sfx('tink', 2); K.burst(crW(), 0xffe07a, 14); if (S.q) S.q.userData.pose(i, { s: 0 });
    const n = S.got.length; K.toast(i ? '⚽' : '🔴', n + ' / ' + S.n, 1000);
    if (n >= S.n) { K.say(T.s3done, 3.5); K.later(2400, () => K.done(2)); } else K.say(T.ballOk[n % 3], 2.2);
  }
  function fetch(i) { if (S.got.includes(i) || S.fly[i] != null) return; S.fly[i] = { t: 0, from: bW(i).clone() }; ctx.poke(); K.sfx('whoosh'); }
  for (let i = 0; i < 3; i++) K.addTarget({ id: 'bm-ball' + i, spells: ACCIO, at: (o) => bW(i, o) || o.set(0, -999, 0), ok: () => K.active && ctx.step === 2 && !!S.q && i < S.n && !S.got.includes(i) && S.fly[i] == null,
    cast: (k) => { if (k === 'accio') fetch(i); else { S.wrongs++; ctx.wrong(T.wrongBall); } } });
  return {
    room: 'out',
    cap: () => ({ x: 1.7, z: -1.5 }),
    begin(resumed, cp) { S.n = NB[K.lv()] || 1; S.got = cp && Array.isArray(cp.got) ? cp.got.filter(i => i < S.n) : []; S.fly = {}; S.taps = {}; save(); K.say(resumed && S.got.length ? T.back : T.s2go, 3.5); },
    enter(g, gate) {
      S.gate = gate; S.framed = false; const sp = K.sp();
      gate.add(buildProps([{ k: 'arch', x: 0, z: 4.6 }, { k: 'crate', x: CRATE.x * sp, z: CRATE.z }, { k: 'rack', x: 2.6 * sp, z: 3.4, up: [1, 2, 3] }], K.hy, house()));
      const items = [];
      for (let i = 0; i < S.n; i++) { const [x, z] = spot(i); items.push({ x, y: K.hy(x, z) + 0.24, z, w: 0.5, h: 0.5, yaw: 0, flat: false, cell: i ? CELL.ball : CELL.red }); }
      for (let i = 0; i < S.n; i++) { const [x, z] = spot(i); items.push({ x, y: K.hy(x, z) + 0.17, z: z - 0.24, w: 0.9, h: 0.36, yaw: 0, flat: false, cell: CELL.grass }); }
      items.push({ x: CRATE.x * sp + 0.2, y: K.hy(CRATE.x * sp, CRATE.z) + 1.05, z: CRATE.z, w: 0.5, h: 0.5, yaw: 0, flat: false, cell: CELL.zzz });
      S.q = cards(items, 'bm-balls', { order: 2 }); gate.add(S.q);
      for (const i of S.got) S.q.userData.pose(i, { s: 0 });
    },
    leave() { S.q = null; S.gate = null; S.fly = {}; },
    tick(dt) {
      if (!S.q || ctx.step !== 2) return; const T0 = performance.now() / 1000;
      if (arrive(K, S, null)) { K.say(T.s3in, 3.5); if (S.n > 1) K.later(3600, () => K.say(T.s3more, 3)); K.later(7000, () => K.say(T.sleep, 3)); }
      for (const i in S.fly) {
        const f = S.fly[i]; f.t += dt / 1.2; const u = Math.min(1, f.t), to = crW(K.v1), it = S.q.userData.items[i], g = S.gate;
        const wx = f.from.x + (to.x - f.from.x) * u, wy = f.from.y + (to.y - f.from.y) * u + Math.sin(u * Math.PI) * 1.4, wz = f.from.z + (to.z - f.from.z) * u;
        const l = g.worldToLocal(K.v2.set(wx, wy, wz)); it.x = l.x; it.y = l.y; it.z = l.z; S.q.userData.pose(+i, {});
        if (u >= 1) got(+i);
      }
      const zi = S.n * 2, z = S.q.userData.items[zi]; z.y = K.hy(CRATE.x * K.sp(), CRATE.z) + 1.05 + Math.sin(T0 * 1.4) * 0.08;
      for (const i of left()) if (S.fly[i] == null) S.q.userData.pose(i, { s: S.glow ? 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.4 : 1 });
      billboard(K, S.q, [...Array(S.n * 2 + 1).keys()]);
      S.tw -= dt; if (S.tw <= 0) { S.tw = 12; for (const i of left()) { const v = bW(i, K.v1); if (v) ctx.burst(v.x, v.y + 0.1, v.z, 0xfff4d0, 10, 1.2, 0.9, 0.18, -0.3); } }
      for (const i of left()) { const v = bW(i, K.v1); if (v && S.fly[i] == null && Math.hypot(player.pos.x - v.x, player.pos.z - v.z) < 1.0) fetch(i); }
      K.spell = left().length && K.onWheel('accio') ? 'accio' : null;
    },
    tap(x, y) {
      if (!S.framed && !K.atGate()) return false;
      const i = K.pick([...Array(S.n).keys()].map(k => (S.got.includes(k) || S.fly[k] != null ? null : bW(k))), x, y, K.R() * 1.6), dc = K.near(crW(), x, y);
      if (i >= 0 && K.near(bW(i), x, y) <= dc) {   // (the nearer of a ball and the crate wins)
        S.taps[i] = (S.taps[i] || 0) + 1;
        if (!K.onWheel('accio') || S.taps[i] >= 3) fetch(i); else K.say(S.taps[i] === 1 ? T.far : T.tapAgain, 2.6);
        return true;
      }
      if (K.near(crW(), x, y) < K.R() * 1.8) { S.sleeps++; K.sfx('soft'); K.say(S.sleeps % 2 ? T.sleep : T.sleep2, 2.6); return true; }
      return false;
    },
    glow(on) { S.glow = on; },
    goal(out) { if (!K.atGate()) return K.L(0, 0, 0, out); const i = left()[0]; return i != null ? bW(i, out) : null; },
    line: () => (K.atGate() ? null : T.s2go),
    travel: () => standTo(K),
    next() { if (!K.atGate()) { standTo(K); return true; } const i = left().find(k => S.fly[k] == null); if (i == null) return left().length > 0; fetch(i); return left().length > 1; },
    state: () => ({ s3: { n: S.n, got: S.got.slice(), flying: Object.keys(S.fly).map(Number), taps: { ...S.taps }, sleeps: S.sleeps, framed: S.framed, wrongs: S.wrongs, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { ballW: (i) => (S.q && !S.got.includes(i) ? bW(i) : null), crateW: () => crW() }),
  };
}

// ---------------- step 4: the hoops ----------------
const LEN = { 1: 2, 2: 3, 3: 4 }, ROUNDS = { 1: 2, 2: 2, 3: 3 };
export const HOOPS = (sp) => [{ x: 2.0 * sp, z: 3.4, h: 2.0 }, { x: 0, z: 3.9, h: 2.6 }, { x: -2.0 * sp, z: 3.4, h: 2.3 }];
function step4(K) {
  const { ctx } = K;
  const S = { won: 0, seq: [], idx: 0, ph: 'wait', t: 0, k: 0, slow: 1, lit: -1, blink: {}, q: null, gate: null, ball: null, framed: false, glow: false, wrongs: 0, goals: 0, fin: false };
  const H = () => HOOPS(K.sp());
  const hW = (i, o = new Vector3()) => { const h = H()[i]; return K.L(h.x, h.h, h.z, o); };
  const save = () => K.cp({ won: S.won });
  const newRow = () => { S.seq = [...Array(LEN[K.lv()] || 2)].map(() => Math.floor(Math.random() * 3)); for (let i = 1; i < S.seq.length; i++) if (S.seq[i] === S.seq[i - 1]) S.seq[i] = (S.seq[i] + 1 + Math.floor(Math.random() * 2)) % 3; };
  function show() { S.ph = 'show'; S.t = -0.6; S.k = 0; S.idx = 0; K.say(T.watch, 2); }
  function hit(i) {
    if (S.ph !== 'input' || ctx.step !== 3) return;
    if (i !== S.seq[S.idx]) { S.blink[i] = 0.8; S.wrongs++; ctx.wrong(T.hoopWrong); S.ph = 'wait'; S.slow = 1.6; K.later(1600, show); return; }
    S.idx++; S.goals++; ctx.poke(); throwTo(i);
    if (S.idx >= S.seq.length) {
      S.won++; save(); S.ph = 'wait'; S.slow = 1;
      if (S.won >= (ROUNDS[K.lv()] || 2)) { S.fin = true; K.later(1300, () => K.say(T.s4done, 3.5)); K.later(3600, () => K.done(3)); }
      else { K.later(1300, () => K.say(T.round, 2)); K.later(2800, () => { newRow(); show(); }); }
    } else K.say(T.hoopOk[S.idx % 3], 1.4);
  }
  function throwTo(i) { const v = hW(i), f = S.gate.worldToLocal(K.L(0.4, 1.3, -3.2)), l = S.gate.worldToLocal(v.clone()); S.ball = { t: 0, f, l, i }; K.sfx('whoosh'); }
  return {
    room: 'out',
    cap: () => ({ x: 2.0, z: -1.2 }),
    begin(resumed, cp) { S.won = cp && Number.isInteger(cp.won) ? cp.won : 0; S.fin = false; S.ph = 'wait'; newRow(); save(); K.say(resumed && S.won ? T.back : T.s2go, 3.5); },
    enter(g, gate) {
      S.gate = gate; S.framed = false; const sp = K.sp();
      gate.add(buildProps([...H().map(h => ({ k: 'hoop', ...h })), { k: 'crate', x: CRATE.x * sp - 0.6, z: CRATE.z - 0.4 }], K.hy, house()));
      const items = H().map(h => ({ x: h.x, y: K.hy(h.x, h.z) + h.h - 0.78, z: h.z - 0.1, w: 1.56, h: 1.56, yaw: 0, flat: false, cell: CELL.ring }));
      items.push({ x: 0, y: -50, z: 0, w: 0.34, h: 0.34, yaw: 0, flat: false, cell: CELL.red });
      S.q = cards(items, 'bm-hoops', { depthWrite: false, order: 3 }); gate.add(S.q); for (let i = 0; i < 3; i++) S.q.userData.pose(i, { s: 0 });
    },
    leave() { S.q = null; S.gate = null; S.ball = null; if (S.ph !== 'wait' || !S.fin) S.ph = 'wait'; },
    tick(dt) {
      if (!S.q || ctx.step !== 3) return; const T0 = performance.now() / 1000;
      if (arrive(K, S, T.s4in, { pad: { pitch: 0.08, dist: 6.0, side: -0.66 }, phone: { pitch: 0.42, dist: 7.2, side: 0.12 }, to: [0, 3] }   /* (a phone: the hoops low enough to stay clear of the 🤝 button under the tracker) */) && !S.fin) K.later(2600, show);
      const D = 0.85 * S.slow, G = 0.35 * S.slow;
      if (S.ph === 'show') { S.t += dt; if (S.t >= D + G) { S.t = 0; S.k++; } S.lit = S.t >= 0 && S.t < D && S.k < S.seq.length ? S.seq[S.k] : -1; if (S.k >= S.seq.length) { S.ph = 'input'; S.lit = -1; S.idx = 0; K.say(T.yourTurn, 2); } }
      for (let i = 0; i < 3; i++) {
        let s = i === S.lit ? 1.05 : 0;
        if (S.blink[i] > 0) { S.blink[i] -= dt; s = Math.sin(T0 * 28) > 0 ? 0.9 : 0; }
        if (S.ph === 'input' && S.glow && i === S.seq[S.idx]) s = 0.8 + Math.abs(Math.sin(T0 * 3.3)) * 0.25;
        S.q.userData.pose(i, { s, tint: S.blink[i] > 0 ? 0.6 : 1 });
      }
      const b = S.ball, it = S.q.userData.items[3];
      if (b) { b.t += dt / 0.9; const u = Math.min(1.25, b.t); it.x = b.f.x + (b.l.x - b.f.x) * u; it.z = b.f.z + (b.l.z - b.f.z) * u; it.y = b.f.y + (b.l.y - b.f.y) * u + Math.sin(Math.min(1, u) * Math.PI) * 1.0; if (b.t >= 1 && !b.boom) { b.boom = 1; K.burst(hW(b.i), 0xffd060, 16); K.sfx('pop'); } if (b.t >= 1.25) { S.ball = null; it.y = -50; } }
      S.q.userData.pose(3, {}); billboard(K, S.q, [0, 1, 2, 3]);
    },
    tap(x, y) { if (!S.framed) return false; const i = K.pick([0, 1, 2].map(k => hW(k)), x, y, K.R() * 2.2); if (i < 0) return false; if (S.ph === 'input') hit(i); return true; },
    glow(on) { S.glow = on; },
    goal(out) { if (!K.atGate()) return K.L(0, 0, 0, out); return S.ph === 'input' ? hW(S.seq[S.idx], out) : null; },
    line: () => (K.atGate() ? null : T.s2go),
    travel: () => standTo(K),
    next() { if (!K.atGate()) { standTo(K); return true; } if (S.fin) return false; if (S.ph === 'show') { S.ph = 'input'; S.lit = -1; S.idx = 0; return true; } if (S.ph === 'input') { hit(S.seq[S.idx]); return true; } return true; },
    state: () => ({ s4: { won: S.won, rounds: ROUNDS[K.lv()], seq: S.seq.slice(), idx: S.idx, ph: S.ph, goals: S.goals, framed: S.framed, wrongs: S.wrongs, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { hoopW: (i) => (S.q ? hW(i) : null) }),
  };
}
export const makeB = (K) => [step3(K), step4(K)];
