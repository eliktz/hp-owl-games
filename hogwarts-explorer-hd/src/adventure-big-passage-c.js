// "המעברים הסודיים", steps 5 and 6. 5 the entrance hall: the quest's suit of armour holds a round shield of turning rings
// (level 1 one disc, 2 two rings, 3 three); the map draws how the arrows must point (level 3 says it in words: "חצי סיבוב",
// "רבע סיבוב ימינה"); ↺ / ↻ per ring turn it a quarter, ✔ checks: the armour steps aside onto the dark passage. 6 the
// tunnel again, `bjtun` dressed as the stream: fifteen numbered stepping stones; hop only on the map's numbers in order
// (1..5; in 2s to 12; in 5s to 30, then back in 2s from 20 as a second round); a wrong stone wobbles and Harry stays.
import { T, RING, TURN } from './adventure-big-passage-words.js';
import { cards, buildArmour, shieldAt, SPOT } from './adventure-big-passage-build.js';
import { CELL, numAtlas, shieldArt } from './adventure-big-passage-art.js';
import { STREAM, stoneAt, buildStones } from './adventure-big-passage-rooms.js';
import { shieldPanel, strip, txt } from './adventure-big-passage-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { quadSet } from './adventure-big-treasure-build.js';
import { shuffle, rnd } from './adventure-big-passage-a.js';

// ---------------- step 5: the shield ----------------
function step5(K) {
  const { ctx } = K, AR = SPOT.arm;
  const S = { goal: [], pos: [], ang: [], a: null, q: null, p: null, aside: 0, glow: false, wrongs: 0, framed: false, fin: false, openT: 0 };
  const n = () => Math.min(3, K.lv());
  const save = () => K.cp({ goal: S.goal, pos: S.pos, start: S.start });
  const shW = (o) => { const p = shieldAt(S.a ? S.a.g : { position: AR }); return K.W(p.x, p.y, p.z, o); };
  const words = () => (K.lv() === 3 ? S.goal.map((g, j) => (n() === 3 ? RING[2 - j] : RING[j]) + ': ' + TURN[(g - S.start[j] + 4) % 4]) : null);
  const todo = () => { for (let j = 0; j < n(); j++) if (S.pos[j] !== S.goal[j]) return j; return -1; };
  const dirOf = (j) => ((S.goal[j] - S.pos[j] + 4) % 4 === 3 ? -1 : 1);
  function turn(j, d) { if (ctx.step !== 4 || S.fin || !S.p) return; ctx.poke(); S.pos[j] = (S.pos[j] + d + 4) % 4; save(); K.sfx('tink', 1 + j); glowNow(); }
  function ok() {
    if (ctx.step !== 4 || S.fin || !S.p) return; ctx.poke();
    if (todo() >= 0) { S.p.shake(); K.sfx('boing'); S.wrongs++; ctx.wrong(T.shieldNo); return; }
    S.fin = true; K.sfx('chime'); K.later(700, () => { closePanel(); S.p = null; S.aside = 0.001; K.sfx('clank'); K.say(T.s5done, 3.5); }); K.later(2600, () => K.burst(K.W(AR.wall + 0.3, 1.3, AR.z, K.v1), 0xffe07a, 22)); K.later(4600, () => K.done(4));
  }
  function glowNow() { if (!S.p) return; const j = todo(); S.p.glow(S.glow ? (j < 0 ? 'ok' : j) : null, j < 0 ? 0 : dirOf(j)); }
  function open() { if (S.p || S.fin || !S.framed) return; S.p = shieldPanel(n(), S.goal, words(), { onTurn: turn, onOk: ok }); glowNow(); }
  return {
    room: 'entrancehall',
    begin(resumed, cp) {
      const N = n(); S.goal = cp && Array.isArray(cp.goal) && cp.goal.length === N ? cp.goal : Array(N).fill(0).map(() => rnd(0, 3));
      S.start = S.goal.map((g, j) => (g + (K.lv() === 3 ? [2, 1, 3][j] : rnd(1, 3))) % 4); S.pos = cp && Array.isArray(cp.pos) && cp.pos.length === N ? cp.pos.slice() : S.start.slice();
      if (cp && Array.isArray(cp.start) && cp.start.length === N) S.start = cp.start; S.fin = false; S.p = null; S.aside = 0; save(); K.say(resumed ? T.back : T.s5in, 3.5);
    },
    enter(g) {
      S.a = buildArmour(n()); g.add(S.a.g); S.ang = S.pos.map(p => p);
      S.q = cards([{ x: AR.wall + 0.03, y: 1.25, z: AR.z, w: 1.3, h: 2.5, yaw: Math.PI / 2, flat: false, cell: CELL.passage }], 'bjp-arm-hole', { order: 1 }); g.add(S.q);
      K.col([{ type: 'circle', x: AR.x, z: AR.z, r: 0.5 }]); S.framed = false; S.openT = 0;
    },
    leave() { if (panelKind() === 'bjpshield') closePanel(); S.p = null; S.a = null; S.q = null; },
    tick(dt) {
      if (!S.a || ctx.step !== 4) return;
      if (!S.framed) { S.framed = true; K.frame({ x: AR.wall, z: AR.z, nx: 1, nz: 0, w: 1.3 }, { pad: { a: 0.6, b: 0.25, D: 4.4, pitch: 0.16, head: K.lv() > 2 ? 0.5 : K.lv() > 1 ? 0.7 : 1.05 }, phone: { a: 1.5, D: 4.6, pitch: 0.16, head: K.lv() > 1 ? 0.8 : 1.1 } }); }
      if (!S.p && !S.fin) { S.openT += dt; if (S.openT > 1.4) open(); }
      S.a.rings.forEach((m, j) => { let d = S.pos[j] - S.ang[j]; if (d > 2) d -= 4; if (d < -2) d += 4; S.ang[j] += d * Math.min(1, dt * 7); m.rotation.z = -S.ang[j] * Math.PI / 2; });
      if (S.aside > 0) { S.aside = Math.min(1, S.aside + dt / 1.8); const u = S.aside; S.a.g.position.z = AR.z + 1.2 * (u * u * (3 - 2 * u)); S.a.g.position.y = Math.abs(Math.sin(u * Math.PI * 3)) * 0.06; S.a.g.rotation.y = Math.sin(u * Math.PI) * 0.35; }
      K.spell = null;
    },
    tap() { return false; },
    glow(on) { S.glow = on; glowNow(); },
    goal: (out) => (S.a ? shW(out) : null),
    hint3: () => (S.goal.length ? S.goal.map((g, j) => (n() > 1 ? (n() === 3 ? RING[2 - j] : RING[j ? 0 : 2]) + ': ' : '') + TURN[(g - S.pos[j] + 4) % 4]).join(' · ') + ' ✨' : null),
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } const j = todo(); if (j < 0) ok(); else turn(j, dirOf(j)); return !S.fin; },
    fast() { S.aside = 1; },
    pts: () => (S.a ? [shW(), K.W(AR.x, 2.0, AR.z)] : null),
    state: () => ({ s5: { n: n(), goal: S.goal.slice(), pos: S.pos.slice(), todo: S.goal.length ? todo() : -1, dir: S.goal.length && todo() >= 0 ? dirOf(todo()) : 0, aside: +S.aside.toFixed(2), built: !!S.a, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { shieldW: () => (S.a ? shW(K.v1.clone()) : null) }),
    art: (x, s) => shieldArt(x, s, S.goal, n()),
  };
}

// ---------------- step 6: the stepping stones ----------------
const RULES = { 1: [['rule1', [1, 2, 3, 4, 5], [6, 7, 8, 9, 10]]], 2: [['rule2', [2, 4, 6, 8, 10, 12], [1, 3, 5, 7, 9, 11]]],
  3: [['rule5', [5, 10, 15, 20, 25, 30], [3, 7, 12, 13, 17, 22, 23, 27, 28]], ['ruleB', [20, 18, 16, 14, 12, 10], [9, 11, 13, 15, 17, 19, 21]]] };
function route(len) {   // one stone per row, always one row further up (so the next stone is never beside Harry, low on a phone); a
  // round of six takes two stones in the first row, while Harry still stands on the bank below them
  let c = rnd(0, 2); const p = [c];
  if (len > 5) { c = c === 0 ? 1 : c === 2 ? 1 : (Math.random() < 0.5 ? 0 : 2); p.push(c); }
  for (let r = 1; p.length < len; r++) { const o = [c - 1, c, c + 1].filter(q => q >= 0 && q < 3); c = o[rnd(0, o.length - 1)]; p.push(r * 3 + c); }
  return p;
}
function roundOf(lv, r) { const [rule, seq, dec] = RULES[lv][r], path = route(seq.length), nums = []; for (let i = 0; i < 15; i++) { const k = path.indexOf(i); nums.push(k >= 0 ? seq[k] : dec[rnd(0, dec.length - 1)]); } return { rule, seq, path, nums }; }
// the stream view: high behind Harry, looking down the stones (the next stones stay above his head on screen)
const VIEW6 = { pad: { pitch: 1.0, dist: 4.1, cy: 0, head: 1.6 }, phone: { pitch: 1.2, dist: 3.6, cy: 0, head: 1.4 } };   // (steep: the stones ahead show above Harry's head)
function step6(K) {
  const { ctx } = K;
  const S = { R: null, r: 0, n: 0, q: null, st: null, wig: {}, hop: null, glow: false, wrongs: 0, framed: false, fin: false };
  const save = () => K.cp({ R: S.R, r: S.r, n: S.n });
  const stW = (i, o) => { const s = stoneAt(i); return K.W(s.x, 0.2, s.z, o); };
  const nx = () => (S.R ? S.R.path[S.n] : -1);
  function chip() { const R = S.R; strip({ key: 'st' + R.rule + S.r, draw: (x, s) => { const seq = R.seq, sh = K.lv() === 1 ? seq : [seq[0], seq[1], seq[2], '…', seq[seq.length - 1]]; sh.forEach((v, i) => txt(x, String(v), s * (0.14 + i * 0.18), s * 0.42, s * (String(v).length > 1 ? 0.15 : 0.2))); txt(x, '🪨 →', s * 0.5, s * 0.78, s * 0.16); } }); }
  function stone(i) {
    if (ctx.step !== 5 || S.fin || S.hop) return; ctx.poke();
    if (i !== nx()) { S.wig[i] = 0.9; K.sfx('boing'); S.wrongs++; ctx.wrong(T.stoneNo); return; }
    const p = K.player.pos; S.hop = { t: 0, from: { x: p.x, z: p.z }, to: stoneAt(i) }; K.sfx('boing'); S.n++; save();
  }
  function landed() {
    S.hop = null; if (S.n < S.R.seq.length) { K.say(T.ok[S.n % 3], 1.2); return; }
    const p = K.player.pos; S.hop = { t: 0, from: { x: p.x, z: p.z }, to: { x: 0.3, z: STREAM.w1 - 0.6 }, bank: true };
  }
  function bank() {
    S.hop = null; K.burst(K.W(0.3, 0.6, STREAM.w1 - 0.6, K.v1), 0x8ad8ff, 16);
    if (S.r + 1 < RULES[K.lv()].length) { S.r++; S.R = roundOf(K.lv(), S.r); S.n = 0; save(); K.say(T.round2 + ': ' + T[S.R.rule], 4); K.hop(() => { renumber(); frame(); chip(); }); return; }
    S.fin = true; strip(null); K.sfx('chime'); K.say(T.s6done, 3); K.later(2200, () => K.done(5));
  }
  function renumber() { if (!S.q) return; const g = S.q.parent; g.remove(S.q); try { S.q.geometry.dispose(); S.q.material.dispose(); } catch { /* ok */ } S.q = makeNums(); g.add(S.q); }
  function makeNums() { const items = S.R.nums.map((v, i) => { const s = stoneAt(i); const w = K.phone() ? 0.42 : 0.62; return { x: s.x, y: s.y + 0.012, z: s.z, w, h: w, yaw: 0, flat: true, cell: v - 1 }; }); const q = quadSet(items, numAtlas(), 8, 4, 'bjp-nums', { order: 2 }); q.material.forceSinglePass = true; return q; }
  function frame() { K.view(0, -1.15, 0, -5.0, VIEW6); }
  return {
    room: 'bjtun',
    begin(resumed, cp) { const lv = K.lv(); S.r = cp ? Math.min(cp.r | 0, RULES[lv].length - 1) : 0; S.R = cp && cp.R && Array.isArray(cp.R.path) ? cp.R : roundOf(lv, S.r); S.n = cp ? Math.min(cp.n | 0, S.R.seq.length) : 0; S.fin = false; S.hop = null; save(); K.say(resumed ? T.back : T.s6in, 3.5); },
    enter(g) {
      const tall = innerHeight >= 760; STREAM.jit = K.phone() ? 0 : 1; STREAM.cols = K.phone() ? (tall ? [-0.52, 0, 0.52] : [-0.6, 0, 0.6]) : [-1.25, 0, 1.25];   // (a phone's safe box is narrow: the stones sit closer together there)
      VIEW6.phone.pitch = innerHeight < 760 ? 1.05 : 1.15;   // (the two rows ahead land in the free bands below and above the together button)
      document.body.classList.add('bjpStones');   // (phones: the spell button rests here, the next stone lands where it sits; no spell is needed on the stones)
      S.st = buildStones(K.phone() ? (tall ? 0.55 : 0.6) : 1); g.add(S.st); S.q = makeNums(); g.add(S.q); S.framed = false;
      if (S.n > 0) { const s = stoneAt(S.R.path[S.n - 1]); try { K.player.teleport(s.x, s.z); } catch { /* ok */ } }
    },
    leave() { document.body.classList.remove('bjpStones'); strip(null); S.q = null; S.st = null; S.hop = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 5) return; const t = performance.now() / 1000, U = S.q.userData;
      if (!S.framed) { S.framed = true; if (S.n === 0) frame(); else K.view(null, null, 0, -9, VIEW6); chip(); K.later(900, () => K.say(T[S.R.rule], 4)); }
      for (let i = 0; i < 15; i++) { const w = S.wig[i] || 0; if (w > 0) S.wig[i] = w - dt; U.pose(i, { rz: w > 0 ? Math.sin(t * 28) * 0.35 : 0, s: S.glow && i === nx() ? 1 + Math.abs(Math.sin(t * 3.3)) * 0.15 : 1 }); }
      // (a hop moves Harry's place directly: a teleport would recentre the lens behind him and lose the stream view)
      if (S.hop) { S.hop.t += dt / 0.5; const u = Math.min(1, S.hop.t), h = S.hop; const P = K.player.pos; P.x = h.from.x + (h.to.x - h.from.x) * u; P.z = h.from.z + (h.to.z - h.from.z) * u; if (u >= 1) (h.bank ? bank : landed)(); }
      K.spell = null;
    },
    tap(x, y) { if (S.fin || S.hop) return false; const i = K.pick([...Array(15).keys()].map(i => stW(i, K.v2.clone())), x, y, K.R() * 0.95); if (i < 0) return false; stone(i); return true; },
    glow(on) { S.glow = on; },
    goal: (out) => (S.R && nx() >= 0 && !S.fin ? stW(nx(), out) : null),
    line: () => (S.R ? T[S.R.rule] : null),
    hint3: () => (S.R ? S.R.seq.slice(S.n).join(', ') + ' ✨' : null),
    next() { if (S.fin) return false; if (!S.hop && nx() >= 0) stone(nx()); return !S.fin; },
    fast() { strip(null); },
    pts: () => null,   // (no phone re-framing here: the steep view behind Harry already keeps the next row just above his head)
    state: () => ({ s6: { rule: S.R && S.R.rule, r: S.r, n: S.n, len: S.R && S.R.seq.length, next: nx(), nums: S.R && S.R.nums, hop: !!S.hop, built: !!S.q, framed: S.framed, wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { stoneW: (i) => (S.q ? stW(i, K.v1.clone()) : null), offStone: () => (S.R ? [...Array(15).keys()].filter(i => !S.R.path.includes(i)).sort((a, b) => Math.abs(Math.floor(a / 3) - Math.floor(nx() / 3)) - Math.abs(Math.floor(b / 3) - Math.floor(nx() / 3)))[0] : -1) }),
  };
}
export const makeC = (K) => [step5(K), step6(K)];
