// "המשחק הגדול", steps 5 and 6 at the pitch gate. 5 the scoreboard (a wooden board the quest builds) shows red balls in
// hoops: every goal is 10 points; pick the right score from three big tiles; a wrong tile wobbles and the balls count aloud
// one by one (10, 20, ...). L1 up to 30, L2 up to 50, L3 shows "+10" more (a sum); 2 / 3 / 3 rounds. 6 golden practice
// balls (slow paper-winged training balls, not the real Snitch) drift in front of Harry at eye height; tap each as it
// floats by. No timer, they circle until caught; from rung 2 they slow down and glow; L3 a little quicker, one passes
// behind a hoop for a moment.
import { Vector3 } from 'three';
import { T } from './adventure-big-match-words.js';
import { cards, CELL, buildProps, boardFace } from './adventure-big-match-build.js';
import { scorePanel, drawBoard } from './adventure-big-match-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { house } from './adventure-big-match.js';
import { arrive, standTo, cardW, HOOPS } from './adventure-big-match-b.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function billboard(K, q, list) { const c = K.ctx.camera.position, g = q.parent; g.updateMatrixWorld(); for (const i of list) { const it = q.userData.items[i]; const v = K.v2.set(it.x, it.y, it.z).applyMatrix4(g.matrixWorld); it.yaw = Math.atan2(c.x - v.x, c.z - v.z) - g.rotation.y; q.userData.pose(i, {}); } }

// ---------------- step 5: the scoreboard ----------------
const ROUNDS = { 1: 2, 2: 3, 3: 3 }, BZ = 2.0;
function step5(K) {
  const { ctx } = K;
  const S = { won: 0, n: 2, plus: false, ans: 20, opts: [], p: null, face: null, gate: null, framed: false, glow: false, wrongs: 0, counting: false, fin: false, openT: 0 };
  const save = () => K.cp({ won: S.won });
  function round() {
    const lv = K.lv(); S.plus = lv === 3; S.n = lv === 1 ? 2 + Math.floor(Math.random() * 2) : lv === 2 ? 2 + Math.floor(Math.random() * 4) : 2 + Math.floor(Math.random() * 3);
    S.ans = (S.n + (S.plus ? 1 : 0)) * 10;
    const o = new Set([S.ans]); const cand = shuffle([S.ans - 10, S.ans + 10, S.ans - 20, S.ans + 20].filter(v => v >= 10 && v <= 70)); for (const v of cand) { if (o.size >= 3) break; o.add(v); }
    S.opts = shuffle([...o]); draw(-1);
  }
  const draw = (hi) => { if (S.face) S.face.userData.redraw((x, w, h) => drawBoard(x, w, h, S.n, hi, S.plus)); };
  function open() { if (S.p || panelKind() === 'bmscore' || S.fin) return; S.p = scorePanel(S.opts, { onPick: pick }); if (S.glow) S.p.glow(S.opts.indexOf(S.ans), true); }
  function countAloud() {
    if (S.counting) return; S.counting = true; S.counts = (S.counts || 0) + 1; let t = 400;
    for (let i = 0; i < S.n; i++) { K.later(t, () => { draw(i); K.sfx('tink', 1 + i * 0.2); K.say(String((i + 1) * 10), 1.2); }); t += 1000; }
    if (S.plus) { K.later(t, () => K.say(S.n * 10 + ' ועוד 10', 2)); t += 1600; }
    K.later(t + 600, () => { draw(-1); S.counting = false; });
  }
  function pick(v, j) {
    if (ctx.step !== 4 || S.fin || S.counting) return;
    if (v !== S.ans) { S.p.wiggle(j); K.sfx('boing'); S.wrongs++; ctx.wrong(T.scoreWrong); countAloud(); return; }
    S.won++; save(); ctx.poke(); K.sfx('chime'); draw(S.n - 1);
    if (S.won >= (ROUNDS[K.lv()] || 2)) { S.fin = true; K.say(T.s5done, 3.5); K.later(1400, () => { closePanel(); S.p = null; }); K.later(3000, () => K.done(4)); }
    else { K.say(T.scoreOk[S.won % 3], 2); K.later(300, () => { closePanel(); S.p = null; }); K.later(1500, () => { round(); if (S.plus) K.say(T.s5plus, 2.5); }); }
  }
  return {
    room: 'out',
    cap: () => ({ x: 1.9, z: -1.3 }),
    begin(resumed, cp) { S.won = cp && Number.isInteger(cp.won) ? cp.won : 0; S.fin = false; S.p = null; S.counting = false; save(); K.say(resumed && S.won ? T.back : T.s2go, 3.5); },
    enter(g, gate) {
      S.gate = gate; S.framed = false;
      gate.add(buildProps([{ k: 'arch', x: 0, z: 5.8 }, { k: 'board', x: 0, z: BZ }], K.hy, house()));
      S.face = boardFace((x, w, h) => drawBoard(x, w, h, 0)); S.face.position.set(0, K.hy(0, BZ) + 1.85, BZ - 0.14); S.face.rotation.y = Math.PI; gate.add(S.face);
      round();
    },
    leave() { if (panelKind() === 'bmscore') closePanel(); S.p = null; S.face = null; S.gate = null; S.counting = false; },
    tick(dt) {
      if (!S.face || ctx.step !== 4) return;
      if (arrive(K, S, null, { pad: { pitch: 0.14, dist: 5.4, side: 0.25 }, phone: { pitch: 0.14, dist: 6.2, side: 0.1 }, at: [0, -2.4], to: [0, BZ] })) { K.say(T.s5in, 3.5); if (S.plus) K.later(3600, () => K.say(T.s5plus, 2.5)); }
      if (S.framed && !S.p && !S.fin && !S.counting) { S.openT += dt; if (S.openT > 1.4) open(); } else S.openT = 0;
    },
    glow(on) { S.glow = on; if (S.p) S.p.glow(S.opts.indexOf(S.ans), on); },
    goal(out) { return K.atGate() ? null : K.L(0, 0, 0, out); },
    line: () => (K.atGate() ? null : T.s2go),
    travel: () => standTo(K),
    next() { if (!K.atGate()) { standTo(K); return true; } if (S.fin) return false; if (!S.p) { open(); return true; } if (S.counting) return true; pick(S.ans, S.opts.indexOf(S.ans)); return !S.fin; },
    state: () => ({ s5: { won: S.won, rounds: ROUNDS[K.lv()], n: S.n, plus: S.plus, ans: S.ans, opts: S.opts.slice(), panel: panelKind(), counting: S.counting, counts: S.counts || 0, framed: S.framed, wrongs: S.wrongs, built: !!S.face } }),
    dbg: Object.assign(K.dbg, { score: () => S.p, boardW: () => K.L(0, 1.85, BZ) }),
  };
}

// ---------------- step 6: seeker practice ----------------
const NG = { 1: 3, 2: 4, 3: 5 }, SPEED = { 1: 0.3, 2: 0.42, 3: 0.55 };
function step6(K) {
  const { ctx } = K;
  const S = { n: 3, got: [], q: null, gate: null, a: [], fly: {}, framed: false, glow: false, wrongs: 0, fin: false };
  const save = () => K.cp({ got: S.got.slice() });
  const left = () => [...Array(S.n).keys()].filter(i => !S.got.includes(i));
  // ball i circles round its own centre (local frame); L3: ball 1 passes behind the middle hoop
  const orbit = (i) => { const s = K.sp(); return [{ x: 1.0 * s, z: 1.6, r: 0.7 }, { x: 0, z: K.lv() === 3 ? 4.4 : 3.4, r: 0.8 }, { x: -1.1 * s, z: 1.9, r: 0.6 }, { x: 0.3 * s, z: 2.4, r: 0.9 }, { x: -0.5 * s, z: 1.2, r: 0.5 }][i]; };
  const loc = (i, o = new Vector3()) => { const c = orbit(i), a = S.a[i]; return o.set(c.x + Math.cos(a) * c.r * K.sp(), K.hy(c.x, c.z) + 1.7 + Math.sin(a * 1.7) * 0.25, c.z + Math.sin(a) * c.r * 0.6); };
  const gW = (i, o = new Vector3()) => (S.q ? cardW(K, S.q, i, o) : null);
  function catchIt(i) {
    if (S.got.includes(i) || ctx.step !== 5) return;
    S.got.push(i); save(); ctx.poke(); K.sfx('sparkle'); K.burst(gW(i), 0xffe07a, 18); S.fly[i] = 0;
    const n = S.got.length; K.toast('🟡', n + ' / ' + S.n, 1000);
    if (n >= S.n) { S.fin = true; K.say(T.s6done, 3.5); K.later(2600, () => K.done(5)); } else K.say(T.catchOk[n % 3], 2);
  }
  return {
    room: 'out',
    cap: () => ({ x: 2.0, z: -1.4 }),
    begin(resumed, cp) { S.n = NG[K.lv()] || 3; S.got = cp && Array.isArray(cp.got) ? cp.got.filter(i => i < S.n) : []; S.a = [...Array(S.n)].map((_, i) => i * 1.9); S.fly = {}; S.fin = false; save(); K.say(resumed && S.got.length ? T.back : T.s2go, 3.5); },
    enter(g, gate) {
      S.gate = gate; S.framed = false;
      gate.add(buildProps([...HOOPS(K.sp()).map(h => ({ k: 'hoop', ...h, z: h.z + 0.6 }))], K.hy, house()));
      S.q = cards([...Array(S.n).keys()].map(i => { const v = loc(i); return { x: v.x, y: v.y, z: v.z, w: 0.46, h: 0.3, yaw: 0, flat: false, cell: CELL.gold }; }), 'bm-golds', { order: 2 });
      gate.add(S.q); for (const i of S.got) S.q.userData.pose(i, { s: 0 });
    },
    leave() { S.q = null; S.gate = null; S.fly = {}; },
    tick(dt) {
      if (!S.q || ctx.step !== 5) return; const T0 = performance.now() / 1000;
      arrive(K, S, T.s6in, { pad: { pitch: 0.16, dist: 5.6, side: 0.3 }, phone: { pitch: 0.18, dist: 6.4, side: 0.12 }, to: [0, 2.4] });
      const w = (SPEED[K.lv()] || 0.3) * (S.glow ? 0.5 : 1);
      for (const i of left()) { S.a[i] += dt * w * (i % 2 ? -1 : 1); const v = loc(i, K.v1), it = S.q.userData.items[i]; it.x = v.x; it.y = v.y; it.z = v.z; S.q.userData.pose(i, { s: S.glow ? 1.15 + Math.abs(Math.sin(T0 * 3.3)) * 0.35 : 1, rz: Math.sin(T0 * 9 + i) * 0.12 }); }
      for (const i in S.fly) { S.fly[i] += dt / 0.6; S.q.userData.pose(+i, { s: Math.max(0, 1.6 * (1 - S.fly[i])) }); if (S.fly[i] >= 1) delete S.fly[i]; }
      billboard(K, S.q, left());
    },
    tap(x, y) { if (!S.framed) return false; const i = K.pick([...Array(S.n).keys()].map(k => (S.got.includes(k) ? null : gW(k))), x, y, K.R() * 1.9); if (i < 0) return false; catchIt(i); return true; },
    glow(on) { S.glow = on; },
    goal(out) { if (!K.atGate()) return K.L(0, 0, 0, out); const i = left()[0]; return i != null ? gW(i, out) : null; },
    line: () => (K.atGate() ? null : T.s2go),
    travel: () => standTo(K),
    next() { if (!K.atGate()) { standTo(K); return true; } const i = left()[0]; if (i == null) return false; catchIt(i); return left().length > 0; },
    state: () => ({ s6: { n: S.n, got: S.got.slice(), framed: S.framed, slow: S.glow, wrongs: S.wrongs, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { goldW: (i) => (S.q && !S.got.includes(i) ? gW(i) : null) }),
  };
}
export const makeC = (K) => [step5(K), step6(K)];
