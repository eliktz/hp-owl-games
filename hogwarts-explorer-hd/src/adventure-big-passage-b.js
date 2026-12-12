// "המעברים הסודיים", steps 3 and 4. 3 the tunnel `bjtun` (forks): dim blue until Lumos at the wall lantern (or a tap after
// two tries), then every lantern lights in turn and the stone warms. At each fork the map shows which way the footprints
// turn: tap the left or the right archway; Harry walks through (a short fade) to the next fork; a wrong archway shows a
// heap of fallen stones ("not this way") and he stays. Level 2: the map shows all the turns, then folds (the owl ladder
// shows it again); level 3: the map is drawn mirrored and says so. 4 the staircase hall: Harry comes out behind the first
// tapestry (rolled up); the second is a grid of woven pictures: tap the two that are exactly the same (level 3: two pairs)
// and it rolls up onto the dark passage.
import { T } from './adventure-big-passage-words.js';
import { cards, buildTapStatic, buildTapestry, tapPoint, SPOT } from './adventure-big-passage-build.js';
import { CELL, PICS, tapGrid } from './adventure-big-passage-art.js';
import { TUN, zf, ARCH, LAMPS } from './adventure-big-passage-rooms.js';
import { strip, txt } from './adventure-big-passage-ui.js';
import { shuffle, rnd, face } from './adventure-big-passage-a.js';

// ---------------- step 3: the lantern and the forks ----------------
function step3(K) {
  const { ctx } = K;
  const S = { seq: [], k: 0, ph: 'lamp', q: null, taps: 0, lampT: 0, dead: {}, walk: null, glow: false, wrongs: 0, framed: false, fin: false, shown: 0 };
  const nf = () => ({ 1: 2, 2: 3, 3: 4 }[K.lv()] || 2);
  const save = () => K.cp({ seq: S.seq, k: S.k, lit: S.ph !== 'lamp' });
  const L = () => LAMPS(nf());
  const lampW = (o) => { const l = L()[0]; return K.W(l[0] - Math.sign(l[0]) * 0.42, l[1], l[2], o); };
  const archW = (s, o) => K.W(s * ARCH.x, 1.0, zf(S.k) + 0.3, o);
  const right = () => (S.seq[S.k] === 'R' ? 1 : -1);
  const showMap = () => K.lv() !== 2 || S.shown > 0 || S.glow;
  function chip() {
    if (S.ph === 'lamp' || S.fin || !showMap()) { strip(null); return; }
    const mir = K.lv() === 3;
    strip({ key: 'fork' + S.seq.join('') + S.k + mir, draw: (x, s) => {
      const n = S.seq.length; S.seq.forEach((d, i) => { const a = (d === 'R') !== mir ? '→' : '←', cx = s * (0.5 + (i - (n - 1) / 2) * (n > 3 ? 0.22 : 0.28)); if (i === S.k) { x.fillStyle = 'rgba(232,160,32,.45)'; x.beginPath(); x.arc(cx, s * 0.44, s * 0.12, 0, 7); x.fill(); } txt(x, a, cx, s * 0.44, s * 0.2, i < S.k ? '#8a7a5a' : '#3a2410'); });
      txt(x, mir ? '🙃' : '👣', s * 0.5, s * 0.8, s * 0.16); } });
  }
  function light() {
    if (ctx.step !== 2 || S.ph !== 'lamp' || S.fin) return; ctx.poke();
    S.ph = 'forks'; S.lampT = 0.001; K.litTo = 1; save(); K.sfx('sparkle'); K.say(T.lit, 3);
    K.later(2400, () => { S.shown = K.lv() === 2 ? 1 : 0; chip(); K.say(K.lv() === 3 ? T.forkFlip : T.forkAsk, 4); if (K.lv() === 2) K.later(6000, () => { S.shown = 0; chip(); if (!S.glow) K.say(T.forkFold, 3); }); });
    frame();
  }
  function frame() { if (S.ph === 'lamp') { const l = L()[0]; K.view(-0.45, TUN.z0 - 1.1, l[0], l[2], { pad: { pitch: 0.16, dist: 3.2, cy: 0.12, head: 1.05 }, phone: { pitch: 0.24, dist: 3.4, cy: 0.05, head: 1.05 } }); return; } K.view(0, zf(S.k) + 2.6, 0, zf(S.k), { pad: { pitch: 0.3, dist: 3.0, cy: 0, head: 1.0 }, phone: { pitch: 0.36, dist: 3.2, cy: 0, head: 1.0 } }); }
  function arch(s) {
    if (ctx.step !== 2 || S.ph !== 'forks' || S.fin || S.walk) return; ctx.poke();
    if (s !== right()) { S.dead[s] = 2.2; K.sfx('clank'); S.wrongs++; ctx.wrong(T.forkNo); return; }
    K.sfx('whoosh'); S.walk = { t: 0, s }; K.say(T.forkOk[S.k % 3], 1.8);
  }
  function through() {
    S.walk = null; S.k++; save();
    if (S.k >= S.seq.length) { S.fin = true; strip(null); K.say(T.s3done, 3); K.later(1200, () => K.done(2)); return; }
    K.hop(() => { frame(); chip(); });
  }
  K.addTarget({ id: 'bjp-lantern', spells: ['incendio', 'leviosa', 'accio', 'alohomora', 'aguamenti', 'reparo'], at: (o) => lampW(o), ok: () => K.active && ctx.step === 2 && S.ph === 'lamp', cast: () => { S.wrongs++; ctx.wrong(T.wrongLight); } });
  return {
    room: 'bjtun',
    begin(resumed, cp) {
      S.seq = cp && Array.isArray(cp.seq) && cp.seq.length === nf() ? cp.seq : Array(nf()).fill(0).map(() => (Math.random() < 0.5 ? 'L' : 'R'));
      S.k = cp ? Math.min(cp.k | 0, S.seq.length - 1) : 0; S.ph = cp && cp.lit ? 'forks' : 'lamp'; if (S.ph === 'forks') { K.litTo = 1; K.lit = 1; S.shown = 1; }
      S.fin = false; S.taps = 0; S.walk = null; save(); K.say(resumed ? T.back : T.s3in, 3.5);
    },
    enter(g) {
      const items = [];
      for (const l of L()) { items.push({ x: l[0] - Math.sign(l[0]) * 0.42, y: l[1], z: l[2], w: 0.95, h: 0.95, yaw: l[0] < 0 ? 0.55 : -0.55, flat: false, cell: CELL.lampOff }, { x: l[0] - Math.sign(l[0]) * 0.42, y: l[1], z: l[2], w: 0.95, h: 0.95, yaw: l[0] < 0 ? 0.55 : -0.55, flat: false, cell: CELL.lampOn }); }
      for (let k = 0; k < nf(); k++) for (const s of [-1, 1]) { items.push({ x: s * ARCH.x, y: ARCH.h / 2, z: zf(k) - 0.21, w: ARCH.w + 0.04, h: ARCH.h + 0.04, yaw: 0, flat: false, cell: CELL.passage }, { x: s * ARCH.x, y: 0.02, z: zf(k) + 0.25, w: 0.9, h: 0.9, yaw: 0, flat: false, cell: CELL.dead }); }
      S.q = cards(items, 'bjp-tunnel', { order: 2 }); g.add(S.q); S.framed = false; S.lampT = S.ph === 'lamp' ? 0 : 9;
    },
    leave() { strip(null); S.q = null; S.walk = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 2) return; const t = performance.now() / 1000, U = S.q.userData, NL = L().length;
      if (!S.framed) { S.framed = true; frame(); chip(); if (S.ph === 'forks') K.later(800, () => K.say(K.lv() === 3 ? T.forkFlip : T.forkAsk, 3.5)); }
      if (S.lampT > 0 && S.lampT < 9) S.lampT += dt;
      for (let i = 0; i < NL; i++) { const on = S.ph !== 'lamp' && S.lampT > i * 0.35; U.pose(i * 2, { s: on ? 0 : i === 0 && S.glow && S.ph === 'lamp' ? 1.2 + Math.sin(t * 5) * 0.1 : 1 }); U.pose(i * 2 + 1, { s: on ? 1 + Math.sin(t * 7 + i) * 0.04 : 0 }); }
      for (let k = 0; k < nf(); k++) for (const s of [-1, 1]) { const j = NL * 2 + k * 4 + (s > 0 ? 2 : 0), d = k === S.k ? (S.dead[s] || 0) : 0; U.pose(j, { s: k >= S.k ? 1 : 0 }); U.pose(j + 1, { s: d > 0 ? Math.min(1, d) : 0 }); }
      for (const s of [-1, 1]) if (S.dead[s] > 0) S.dead[s] -= dt;
      if (S.walk) { S.walk.t += dt; const p = K.player.pos, tx = S.walk.s * ARCH.x, tz = zf(S.k) + 0.6, u = Math.min(1, dt * 2.2); try { K.player.teleport(p.x + (tx - p.x) * u, p.z + (tz - p.z) * u); } catch { /* ok */ } if (S.walk.t > 1.1) through(); }
      if (S.ph === 'lamp' && K.lumosOn()) light();
      K.spell = S.ph === 'lamp' ? 'lumos' : null;
      if (K.lv() === 2 && S.glow && S.shown === 0 && S.ph === 'forks') chip();
    },
    tap(x, y) {
      if (S.ph === 'lamp') { if (K.near(lampW(K.v1), x, y) > K.R() * 1.8) return false; if (!K.onWheel('lumos') || S.glow || S.taps >= 2) light(); else { S.taps++; K.say(S.taps >= 2 ? T.lampMore : T.lampHow, 3); } return true; }
      if (S.ph !== 'forks' || S.fin) return false; const i = K.pick([archW(-1, K.v1.clone()), archW(1, K.v2.clone())], x, y, K.R() * 2.2); if (i < 0) return false; arch(i ? 1 : -1); return true;
    },
    glow(on) { S.glow = on; chip(); },
    goal: (out) => (S.ph === 'lamp' ? lampW(out) : S.fin ? null : archW(right(), out)),
    hint3: () => (S.ph === 'forks' ? '👣 ' + S.seq.slice(S.k).map(d => (d === 'R' ? 'ימינה' : 'שמאלה')).join(', ') + ' ✨' : null),
    line: () => (S.ph === 'lamp' ? T.s3in : T.forkAsk),
    next() { if (S.fin) return false; if (S.ph === 'lamp') { light(); return true; } if (!S.walk) arch(right()); return !S.fin; },
    fast() { strip(null); K.litTo = 1; },
    pts: () => (S.q ? (S.ph === 'lamp' ? [lampW()] : [archW(-1), archW(1)]) : null),
    state: () => ({ s3: { seq: S.seq.slice(), k: S.k, ph: S.ph, lit: +K.lit.toFixed(2), chip: S.shown, built: !!S.q, framed: S.framed, wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { lampW: () => (S.q && S.ph === 'lamp' ? lampW(K.v1.clone()) : null), archW: (s) => (S.q && S.ph === 'forks' && !S.walk ? archW(s, K.v1.clone()) : null) }),
  };
}

// ---------------- step 4: the tapestry pairs ----------------
export function makePics(lv) {
  const col = () => rnd(0, 4);
  if (lv === 1) { const ks = shuffle(PICS.slice()).slice(0, 5).map(k => ({ k, c: col(), d: 0 })); ks.push({ ...ks[0] }); return { cols: 3, rows: 2, pics: shuffle(ks), pairs: 1 }; }
  if (lv === 2) { const out = []; for (const k of shuffle(PICS.slice()).slice(0, 3)) shuffle([0, 1, 2, 3, 4]).slice(0, 3).forEach(c => out.push({ k, c, d: 0 })); out[1] = { ...out[0] }; return { cols: 3, rows: 3, pics: shuffle(out), pairs: 1 }; }
  const out = []; shuffle(PICS.slice()).slice(0, 4).forEach((k, j) => { const c = col(); for (const d of [0, 1, 2]) out.push({ k, c, d: j < 2 && d === 2 ? 0 : d }); });
  return { cols: 3, rows: 4, pics: shuffle(out), pairs: 2 };
}
const same = (a, b) => a.k === b.k && a.c === b.c && a.d === b.d;
function step4(K) {
  const { ctx } = K;
  const S = { P: null, found: [], sel: -1, bad: [], badT: 0, tap: null, q: null, roll: 0, glow: false, wrongs: 0, framed: false, fin: false };
  const save = () => K.cp({ P: S.P, found: S.found });
  const picW = (i, o) => { const [u, v] = tapGrid(S.P.cols, S.P.rows)(i), p = tapPoint(u, v); return K.W(p.x, p.y, p.z, o); };
  const pairOf = (i) => S.P.pics.findIndex((p, j) => j !== i && same(p, S.P.pics[i]));
  const nextPair = () => { for (let i = 0; i < S.P.pics.length; i++) { const j = pairOf(i); if (j > i && !S.found.includes(i)) return [i, j]; } return null; };
  function pick(i) {
    if (ctx.step !== 3 || S.fin || S.found.includes(i) || S.badT > 0) return; ctx.poke();
    if (S.sel < 0) { S.sel = i; K.sfx('tink', 1); return; }
    if (S.sel === i) { S.sel = -1; return; }
    const a = S.sel; S.sel = -1;
    if (!same(S.P.pics[a], S.P.pics[i])) { S.bad = [a, i]; S.badT = 1.0; K.sfx('boing'); S.wrongs++; ctx.wrong(T.pairNo); return; }
    S.found.push(a, i); save(); K.sfx('chime'); K.burst(picW(i, K.v1), 0xffe07a, 12);
    if (S.found.length < S.P.pairs * 2) { K.say(T.pairOne, 2.5); return; }
    S.fin = true; K.later(900, () => { S.roll = 0.001; K.sfx('whoosh'); K.say(T.s4done, 3); }); K.later(3600, () => K.done(3));
  }
  return {
    room: 'staircase',
    begin(resumed, cp) { S.P = cp && cp.P && Array.isArray(cp.P.pics) ? cp.P : makePics(K.lv()); S.found = cp && Array.isArray(cp.found) ? cp.found.slice() : []; S.sel = -1; S.fin = false; S.roll = 0; save(); K.say(resumed ? T.back : T.s4in, 3.5); },
    enter(g) {
      g.add(buildTapStatic()); S.tap = buildTapestry(S.P.pics, S.P.cols, S.P.rows); g.add(S.tap.cloth, S.tap.roll);
      const A = SPOT.tap1, Bt = SPOT.tap2, items = [{ x: A.x + 0.03, y: 0.4 + (A.h - 0.2) / 2, z: A.z, w: A.w - 0.1, h: A.h - 0.2, yaw: Math.PI / 2, flat: false, cell: CELL.passage }, { x: Bt.x + 0.02, y: Bt.y0 + Bt.h / 2 - 0.05, z: Bt.z, w: Bt.w - 0.1, h: Bt.h - 0.1, yaw: Math.PI / 2, flat: false, cell: CELL.passage }];
      S.P.pics.forEach((_, i) => { const [u, v] = tapGrid(S.P.cols, S.P.rows)(i), p = tapPoint(u, v); items.push({ x: p.x + 0.02, y: p.y, z: p.z, w: 0.56, h: 0.56, yaw: Math.PI / 2, flat: false, cell: CELL.ring }); });
      S.q = cards(items, 'bjp-tap-cards', { depthWrite: false, order: 3 }); g.add(S.q);
      K.col([{ type: 'box', x: -9.5, z: 4.4, hw: 0.4, hd: 2.4, angle: 0 }]); S.framed = false;
      try { K.player.teleport(SPOT.tap1.x + 1.4, SPOT.tap1.z); } catch { /* ok */ }
    },
    leave() { S.q = null; S.tap = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 3) return; const t = performance.now() / 1000, U = S.q.userData;
      if (!S.framed) { S.framed = true; K.frame({ x: SPOT.tap2.x, z: SPOT.tap2.z, nx: 1, nz: 0, w: SPOT.tap2.w }, { pad: { a: 0.4, b: 0.1, D: 4.4, pitch: 0.1 }, phone: { a: 1.2, D: 5.0, pitch: 0.12 } }); K.later(1000, () => K.say(S.P.pairs > 1 ? T.pairAsk2 : T.pairAsk, 3.5)); }
      if (S.badT > 0) { S.badT -= dt; if (S.badT <= 0) S.bad = []; }
      const np = S.glow ? nextPair() : null;
      S.P.pics.forEach((_, i) => { const j = 2 + i, f = S.found.includes(i), b = S.bad.includes(i), on = f || b || S.sel === i || (np && np.includes(i));
        U.pose(j, { s: S.roll > 0 ? 0 : on ? (b ? 1 + Math.sin(t * 25) * 0.06 : f ? 1 : 1 + Math.sin(t * 5) * 0.06) : 0, rz: b ? Math.sin(t * 30) * 0.15 : 0 }); U.tintRGB(j, f ? 0.5 : b ? 1 : 1, f ? 1 : b ? 0.45 : 0.9, f ? 0.5 : b ? 0.4 : 0.4); });
      if (S.roll > 0 && S.tap) { S.roll = Math.min(1, S.roll + dt / 1.6); S.tap.up(S.roll); }
      K.spell = null;
    },
    tap(x, y) { if (S.fin) return false; const i = K.pick(S.P.pics.map((_, i) => (S.found.includes(i) ? null : picW(i, K.v2.clone()))), x, y, K.R() * 0.85); if (i < 0) return false; pick(i); return true; },
    glow(on) { S.glow = on; },
    goal(out) { const p = S.P && nextPair(); return p && !S.fin ? picW(p[0], out) : null; },
    line: () => (S.P && S.P.pairs > 1 ? T.pairAsk2 : T.pairAsk),
    next() { if (S.fin) return false; const p = nextPair(); if (!p) return false; if (S.sel >= 0 && !p.includes(S.sel)) S.sel = -1; pick(S.sel === p[0] ? p[1] : p[0]); return !S.fin; },
    fast() { S.roll = 1; },
    pts: () => (S.q ? S.P.pics.map((_, i) => (S.found.includes(i) ? null : picW(i))) : null),
    state: () => ({ s4: { n: S.P && S.P.pics.length, pairs: S.P && S.P.pairs, next: S.P ? nextPair() : null, found: S.found.slice(), sel: S.sel, roll: +S.roll.toFixed(2), built: !!S.q, framed: S.framed, wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { picW: (i) => (S.q && S.roll === 0 ? picW(i, K.v1.clone()) : null), odd: () => { if (!S.P) return [-1, -1]; const p = nextPair() || [0, 1]; const i = S.P.pics.findIndex((q, j) => !p.includes(j) && !S.found.includes(j) && q.k === S.P.pics[p[0]].k); return [p[0], i >= 0 ? i : S.P.pics.findIndex((q, j) => !p.includes(j) && !S.found.includes(j) && pairOf(j) < 0)]; } }),
  };
}
export const makeB = (K) => [step3(K), step4(K)];
