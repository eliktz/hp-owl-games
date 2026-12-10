// "חג המולד בהוגוורטס", steps 5 and 6 in the courtyard, snowy only while these steps' view is built (one ground mesh over
// the lawn, drifts, slow flakes; all gone the moment the quest pauses, ends or Harry leaves). The views look south from
// SPOTS.courtyard (0, 38): the castle stays behind the camera (scouted: 65 draws / 193k tris on an iPad; north 120 / 294k).
// 5 the snowman: tap the balls from the biggest to the smallest (L3: 4 of 6), then dress him from the elf's picture.
// 6 the snowball game: tap a painted board, Harry throws a snowball by hand, it always flies true; the sign says which.
import { T } from './adventure-big-xmas-words.js';
import { cards, snowSheet, buildYard, buildBalls, buildFlakes } from './adventure-big-xmas-build.js';
import { CELL, snowCell, snowArt, digCell, digArt } from './adventure-big-xmas-art.js';
import { strip } from './adventure-big-xmas-ui.js';
import { shuffle, billboard } from './adventure-big-xmas-a.js';

export const YST = { x: 0, z: 39, tx: 0, tz: 46 };
export const YARDVIEW = { pad: { pitch: 0.42, dist: 6.0, side: 0.25 }, phone: { pitch: 0.44, dist: 7.0, side: 0.08 } };
const STACK = { x: 0.3, z: 44.8 };
const DRIFTS = [[-6, 44, 1.6], [6.5, 45, 1.8], [-8, 52, 2.2], [8, 53, 2.4], [-3.5, 55, 2], [4, 57, 2.2], [-10, 40, 1.8], [10, 40, 1.8]];
// the snowy yard shared by both steps: ground, drifts (+ more), flakes, the elf
function yardBase(K, g, more = []) {
  K.bloom(true);
  g.add(buildYard([...DRIFTS.map(([x, z, r]) => ({ k: 'drift', x, z, r })), ...more], K.hAt, 'bxm-snow', snowSheet(0, 50, 46, 36, K.hAt)));
  const f = buildFlakes(120, { x0: -12, x1: 12, y0: K.hAt(0, 46) - 0.2, y1: K.hAt(0, 46) + 7, z0: 37, z1: 58, size: 0.08 }); g.add(f);
  K.elf(g, -2.3, 41.6, Math.atan2(YST.x + 2.3, YST.z - 41.6));
  return f;
}
const groundY = (K, x, z) => K.hAt(x, z) + 0.14;
const PX = (K) => (K.phone() ? 0.45 : 1);
const PZ = (K, z) => (K.phone() ? 39 + (z - 39) * 0.72 : z);   // (and nearer: far things sat under the phone's 🤝 button)   // a phone's narrow lens: everything the child taps sits closer to the middle

// ---------------- step 5: the snowman ----------------
const RADII = { 1: [0.5, 0.38, 0.27], 2: [0.5, 0.38, 0.27], 3: [0.5, 0.44, 0.38, 0.32, 0.26, 0.2] };
const NEED = { 1: 3, 2: 3, 3: 4 };
const BALLP = [[-2.0, 43.4], [2.2, 43.8], [-0.9, 46.4], [1.6, 46.6], [-3.0, 45.6], [3.2, 45.8]];
const DRESS = { 1: [['tophat', 'scarf'], ['woolhat']], 2: [['tophat', 'scarf', 'carrot'], ['woolhat', 'gscarf']], 3: [['tophat', 'scarf', 'carrot', 'buttons'], ['woolhat', 'gscarf', 'cone']] };
function step5(K) {
  const { ctx } = K;
  const S = { r: [], at: [], stack: [], ph: 'balls', need: [], pile: [], dressed: [], q: null, balls: null, flakes: null, roll: {}, fly: {}, wig: {}, bwig: {}, glow: false, wrongs: 0, framed: false, fin: false };
  const save = () => K.cp({ stack: S.stack.length, dressed: S.dressed.slice() });
  const ballY = (k) => { let y = groundY(K, STACK.x, PZ(K, STACK.z)); for (let i = 0; i < k; i++) y += S.r[S.stack[i]] * 1.7; return y; };
  const ballW = (i, o) => { const p = S.at[i]; return o.set(p[0], groundY(K, p[0], p[1]) + S.r[i], p[1]); };
  const bigJ = () => S.r.map((_, i) => i).filter(i => !S.stack.includes(i)).sort((a, b) => S.r[b] - S.r[a])[0];
  const head = () => { const k = S.stack.length - 1, i = S.stack[k]; return { y: ballY(k) + S.r[i], r: S.r[i] }; };
  const slotOf = (kind) => { const h = head(), mid = S.stack.length > 1 ? S.stack[S.stack.length - 2] : S.stack[0], ym = ballY(Math.max(0, S.stack.length - 2)) + S.r[mid];
    return { tophat: { x: STACK.x, y: h.y + h.r + 0.14, z: PZ(K, STACK.z) }, scarf: { x: STACK.x, y: h.y - h.r * 0.95, z: PZ(K, STACK.z) - h.r * 0.75 }, carrot: { x: STACK.x + 0.12, y: h.y, z: PZ(K, STACK.z) - h.r - 0.05 }, buttons: { x: STACK.x, y: ym, z: PZ(K, STACK.z) - S.r[mid] - 0.02 } }[kind]; };
  const pileP = (j) => ({ x: (-2.6 + j * (5.2 / Math.max(1, S.pile.length - 1))) * PX(K), z: 42.0 });
  const thingW = (j, o) => { const it = S.q.userData.items[j]; return o.set(it.x, it.y, it.z); };
  const nextT = () => S.pile.findIndex((k, j) => S.need.includes(k) && !S.dressed.includes(k) && S.fly[j] == null);
  function stripNow() { strip({ key: 'snow' + S.need.join(), items: S.need.map(k => ({ art: (x, s) => snowArt(x, k, s), got: S.dressed.includes(k) })) }); }
  function paintBalls() { if (!S.balls) return; S.r.forEach((r, i) => { if (S.roll[i]) return; const k = S.stack.indexOf(i); if (k >= 0) S.balls.userData.set(i, STACK.x, ballY(k) + r, PZ(K, STACK.z), r); else { const v = ballW(i, K.v1); S.balls.userData.set(i, v.x, v.y, v.z, r); } }); }
  function tapBall(i) {
    if (S.ph !== 'balls' || S.stack.includes(i) || S.roll[i] || S.fin) return; ctx.poke();
    if (i !== bigJ()) { S.bwig[i] = 0.7; K.sfx('boing'); S.wrongs++; ctx.wrong(T.ballNo + ' ' + T.ballFirst); return; }
    S.roll[i] = { t: 0, k: S.stack.length }; S.stack.push(i); save(); K.sfx('whoosh');
  }
  function rolled(i) {
    delete S.roll[i]; paintBalls(); K.burst(K.W(STACK.x, ballY(S.stack.length - 1) - K.hAt(STACK.x, PZ(K, STACK.z)) + S.r[i], PZ(K, STACK.z), K.v1), 0xffffff, 12); K.sfx('tink', 1 + S.stack.length * 0.1);
    if (S.stack.length >= S.need0) { S.ph = 'dress'; save(); K.say(T.dress, 3.5); placePile(); stripNow(); } else K.say(T.ballOk[S.stack.length % 3], 2);
  }
  function placePile() { if (!S.q) return; S.pile.forEach((k, j) => { const it = S.q.userData.items[j]; if (S.dressed.includes(k)) Object.assign(it, slotOf(k), { w: k === 'tophat' ? 0.42 : 0.34, h: k === 'tophat' ? 0.42 : 0.34 }); else { const p = pileP(j); Object.assign(it, { x: p.x, y: groundY(K, p.x, p.z) + 0.3, z: p.z, w: 0.56, h: 0.56 }); } }); }
  function tapThing(j) {
    const k = S.pile[j]; if (S.ph !== 'dress' || S.dressed.includes(k) || S.fly[j] != null || S.fin) return; ctx.poke();
    if (!S.need.includes(k)) { S.wig[j] = 0.7; K.sfx('boing'); S.wrongs++; ctx.wrong(T.thingNo); return; }
    S.dressed.push(k); save(); S.fly[j] = { t: 0, from: { ...S.q.userData.items[j] } }; K.sfx('sparkle'); stripNow();
    if (S.need.every(n => S.dressed.includes(n))) { S.fin = true; K.later(1200, () => { K.clap(true); K.sfx('chime'); K.say(T.s5done, 3.5); }); K.later(3800, () => { strip(null); K.done(4); }); } else K.say(T.thingOk[S.dressed.length % 3], 2);
  }
  return {
    room: 'out',
    line: () => (K.phone() && S.ph === 'dress' ? T.snowLine + S.need.filter(k => !S.dressed.includes(k)).length : null),
    begin(resumed, cp) {
      const lv = K.lv(); S.r = RADII[lv] || RADII[1]; S.need0 = NEED[lv] || 3; S.at = shuffle(BALLP.map(([x, z]) => [x * PX(K), PZ(K, z)])).slice(0, S.r.length);
      const n = cp && cp.stack ? Math.min(cp.stack | 0, S.need0) : 0; S.stack = S.r.map((_, i) => i).sort((a, b) => S.r[b] - S.r[a]).slice(0, n);
      const D = DRESS[lv] || DRESS[1]; S.need = D[0].slice(); S.pile = shuffle([...D[0], ...D[1]]); S.dressed = cp && Array.isArray(cp.dressed) ? cp.dressed.filter(k => S.need.includes(k)) : [];
      S.ph = n >= S.need0 ? 'dress' : 'balls'; S.fin = false; S.roll = {}; S.fly = {}; save(); K.say(resumed && n ? T.back : T.s5in, 4);
    },
    enter(g) {
      S.flakes = yardBase(K, g); S.balls = buildBalls(6); g.add(S.balls); paintBalls(); S.framed = false;
      S.q = cards(S.pile.map(k => ({ x: 0, y: -50, z: 0, w: 0.56, h: 0.56, yaw: 0, flat: false, cell: snowCell(k) })), 'bxm-things', { order: 2 }); g.add(S.q); placePile();
      K.col([{ type: 'circle', x: STACK.x, z: PZ(K, STACK.z), r: 0.55 }]);
    },
    leave() { strip(null); S.q = null; S.balls = null; S.flakes = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 4) return; const t = performance.now() / 1000, U = S.q.userData;
      if (!S.framed) { S.framed = true; K.view(YST.x, YST.z, YST.tx, YST.tz, YARDVIEW); if (S.ph === 'dress') stripNow(); K.later(600, () => K.say(S.ph === 'balls' ? T.ballFirst : T.dress, 3.5)); }
      S.flakes.userData.tick(dt, t);
      for (const i in S.roll) { const R = S.roll[i]; R.t += dt / 1.1; const u = Math.min(1, R.t), p = S.at[i], r = S.r[i], y1 = ballY(R.k) + r, y0 = groundY(K, p[0], p[1]) + r;
        S.balls.userData.set(+i, p[0] + (STACK.x - p[0]) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 0.3, p[1] + (PZ(K, STACK.z) - p[1]) * u, r, u * 6); if (R.t >= 1) rolled(+i); }
      for (const i in S.bwig) { if (S.bwig[i] > 0) { S.bwig[i] -= dt; const v = ballW(+i, K.v1); S.balls.userData.set(+i, v.x + Math.sin(t * 30) * 0.06 * S.bwig[i], v.y, v.z, S.r[i]); } }
      for (const j in S.fly) { const f = S.fly[j], it = U.items[j], s = slotOf(S.pile[j]); f.t += dt / 0.9; const u = Math.min(1, f.t); it.x = f.from.x + (s.x - f.from.x) * u; it.y = f.from.y + (s.y - f.from.y) * u + Math.sin(u * Math.PI) * 0.5; it.z = f.from.z + (s.z - f.from.z) * u; it.w = it.h = 0.56 - 0.2 * u; if (f.t >= 1) { delete S.fly[j]; placePile(); } }
      const nt = nextT();
      S.pile.forEach((k, j) => { const w = S.wig[j] || 0; if (w > 0) S.wig[j] = w - dt; U.pose(j, { s: S.ph !== 'dress' ? 0 : (S.glow && j === nt ? 1 + Math.abs(Math.sin(t * 3.3)) * 0.3 : 1), rz: w > 0 ? Math.sin(t * 30) * 0.3 : 0 }); });
      billboard(K, S.q, [...S.pile.keys()]);
      if (S.glow && S.ph === 'balls') { const b = bigJ(); if (b != null && !S.roll[b] && !(S.bwig[b] > 0)) { const v = ballW(b, K.v1); S.balls.userData.set(b, v.x, v.y, v.z, S.r[b] * (1 + Math.abs(Math.sin(t * 3.3)) * 0.12)); } }
    },
    tap(x, y) {
      if (S.ph === 'balls') { const i = K.pick(S.r.map((_, i) => (S.stack.includes(i) || S.roll[i] ? null : ballW(i, K.v2.clone()))), x, y, K.R() * 1.6); if (i < 0) return false; tapBall(i); return true; }
      const j = K.pick(S.pile.map((k, j) => (S.dressed.includes(k) || S.fly[j] != null ? null : thingW(j, K.v2.clone()))), x, y, K.R() * 1.3); if (j < 0) return false; tapThing(j); return true;
    },
    glow(on) { S.glow = on; },
    goal(out) { if (S.ph === 'balls') { const b = bigJ(); return b != null ? ballW(b, out) : null; } const j = nextT(); return j >= 0 ? thingW(j, out) : null; },
    next() { if (S.fin) return false; if (Object.keys(S.roll).length || Object.keys(S.fly).length) return true; if (S.ph === 'balls') tapBall(bigJ()); else { const j = nextT(); if (j >= 0) tapThing(j); } return !S.fin; },
    fast() { strip(null); },
    pts: () => (S.q ? [...S.r.map((_, i) => ballW(i, K.W(0, 0, 0))), ...S.pile.map((_, j) => thingW(j, K.W(0, 0, 0)))] : null),
    state: () => ({ s5: { ph: S.ph, r: S.r, stack: S.stack.slice(), need0: S.need0, big: bigJ(), need: S.need, pile: S.pile, dressed: S.dressed.slice(), next: nextT(), rolling: Object.keys(S.roll).length, built: !!S.q, framed: S.framed, wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { ballW: (i) => (S.balls && !S.stack.includes(i) ? ballW(i, K.v1.clone()) : null), thingW: (j) => (S.q && S.ph === 'dress' && !S.dressed.includes(S.pile[j]) ? thingW(j, K.v1.clone()) : null) }),
  };
}

// ---------------- step 6: the snowball game ----------------
const BSP = [[3.0, 44.6, 1], [-3.4, 45.2], [-2.2, 46.6], [-0.9, 47.2], [1.4, 47.2], [2.4, 46.4], [-1.6, 44.4], [4.2, 46.6]];   // [x, z, on the snowman]
function boardsOf(lv) { if (lv === 1) return { nums: shuffle([1, 2, 3, 4, 5]) }; if (lv === 2) return { nums: shuffle([1, 2, 3, 4, 5, 6, 7]) }; return { nums: shuffle([2, 8, 3, 7, 4, 6, 1, 5]) }; }
function step6(K) {
  const { ctx, player } = K;
  const S = { nums: [], hit: [], q: null, balls: null, flakes: null, throwing: null, spin: {}, wob: {}, glow: false, wrongs: 0, framed: false, fin: false };
  const save = () => K.cp({ nums: S.nums, hit: S.hit.slice() });
  const lv = () => K.lv(), N = () => S.nums.length;
  const bx = (b) => BSP[b][0] * PX(K);
  const bz = (b) => PZ(K, BSP[b][1]);
  const top = (b) => { const s = BSP[b], x = bx(b), z = bz(b); return { x, y: K.hAt(x, z) + (s[2] ? 2.12 : 1.4), z }; };
  const boardW = (b, o) => { const p = top(b); return o.set(p.x, p.y, p.z); };
  const asked = (b) => (lv() === 1 ? true : lv() === 2 ? S.nums[b] <= 5 : S.nums[b] !== 1 && S.nums[b] !== 5);
  const need = () => (lv() === 1 ? 3 : lv() === 2 ? 5 : 6);
  const nextB = () => { if (S.hit.length >= need()) return -1; if (lv() === 2) return S.nums.indexOf(S.hit.length + 1); const open = S.hit.find(b => !S.hit.includes(S.nums.indexOf(10 - S.nums[b]))); if (lv() === 3 && open != null) return S.nums.indexOf(10 - S.nums[open]); return S.nums.findIndex((n, b) => !S.hit.includes(b) && asked(b)); };
  const sign = () => (lv() === 1 ? T.signAny(3) : lv() === 2 ? T.signOrder(1, 5) : T.signTen);
  function stripNow() { strip({ key: 'sign' + lv() + S.nums.join(), title: sign(), items: lv() === 2 ? [1, 2, 3, 4, 5].map(n => ({ art: (x, s) => digArt(x, n, s), got: n <= S.hit.length, now: n === S.hit.length + 1 })) : [] }); }
  function tapB(b) {
    if (S.fin || S.throwing || ctx.step !== 5) return; ctx.poke();
    if (S.hit.includes(b)) { S.wob[b] = 0.6; K.say(T.notThis, 2); return; }
    const ok = lv() === 1 || (lv() === 2 ? S.nums[b] === S.hit.length + 1 : asked(b));
    if (!ok) { S.wob[b] = 0.8; K.sfx('boing'); S.wrongs++; ctx.wrong(T.notThis); return; }
    const p = player.pos; S.throwing = { b, t: 0, from: { x: p.x, y: K.hAt(p.x, p.z) + 1.35, z: p.z } }; K.sfx('whoosh');
  }
  function landed(b) {
    S.throwing = null; S.balls.userData.set(0, 0, -999, 0, 0); S.hit.push(b); save(); S.spin[b] = 0.8; K.burst(boardW(b, K.v1), 0xffffff, 22); K.sfx('pop'); stripNow();
    if (S.hit.length >= need()) { S.fin = true; K.later(1000, () => { K.clap(true); K.sfx('chime'); K.say(T.s6done, 3.5); }); K.later(3800, () => { strip(null); K.done(5); }); return; }
    if (lv() === 3 && !S.hit.includes(S.nums.indexOf(10 - S.nums[b]))) K.say(T.partner(S.nums[b]), 3); else K.say(T.hit[S.hit.length % 3], 1.8);
  }
  return {
    room: 'out',
    line: () => (K.phone() ? sign() : null),
    begin(resumed, cp) { S.nums = cp && Array.isArray(cp.nums) && cp.nums.length === boardsOf(lv()).nums.length ? cp.nums : boardsOf(lv()).nums; S.hit = cp && Array.isArray(cp.hit) ? cp.hit.filter(b => b < S.nums.length) : []; S.fin = false; S.throwing = null; save(); K.say(resumed && S.hit.length ? T.back : T.s6in, 4); },
    enter(g) {
      const more = [{ k: 'snowman', x: bx(0), z: bz(0) }, { k: 'snowman', x: STACK.x, z: PZ(K, STACK.z), bucket: false }];
      for (let b = 1; b < N(); b++) more.push({ k: 'board', x: bx(b), z: bz(b), ry: Math.atan2(YST.x - bx(b), YST.z - bz(b)) });
      S.flakes = yardBase(K, g, more); S.balls = buildBalls(1); g.add(S.balls); S.framed = false;
      const items = S.nums.map((n, b) => { const p = top(b); return { x: p.x, y: p.y, z: p.z - 0.1, w: 0.72, h: 0.72, yaw: 0, flat: false, cell: digCell(n) }; });
      S.nums.forEach((n, b) => { const p = top(b); items.push({ x: p.x, y: p.y + 0.5, z: p.z, w: 0.4, h: 0.4, yaw: 0, flat: false, cell: CELL.q }); });
      const hy = K.hAt(STACK.x, PZ(K, STACK.z)); items.push({ x: STACK.x, y: hy + 1.92, z: PZ(K, STACK.z), w: 0.4, h: 0.4, yaw: 0, flat: false, cell: snowCell('tophat') }, { x: STACK.x, y: hy + 1.22, z: PZ(K, STACK.z) - 0.2, w: 0.36, h: 0.36, yaw: 0, flat: false, cell: snowCell('scarf') });
      S.q = cards(items, 'bxm-boards', { order: 2 }); g.add(S.q);
      K.col([{ type: 'circle', x: STACK.x, z: PZ(K, STACK.z), r: 0.55 }, { type: 'circle', x: bx(0), z: bz(0), r: 0.5 }]);
    },
    leave() { strip(null); S.q = null; S.balls = null; S.flakes = null; S.throwing = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 5) return; const t = performance.now() / 1000, U = S.q.userData;
      if (!S.framed) { S.framed = true; K.view(YST.x, YST.z, YST.tx, YST.tz, YARDVIEW); stripNow(); K.later(600, () => K.say(sign(), 3.5)); }
      S.flakes.userData.tick(dt, t);
      if (S.throwing) { const th = S.throwing, p = top(th.b), f = th.from; th.t += dt / 0.55; const u = Math.min(1, th.t); S.balls.userData.set(0, f.x + (p.x - f.x) * u, f.y + (p.y - f.y) * u + Math.sin(u * Math.PI) * 0.8, f.z + (p.z - f.z) * u, 0.11); if (th.t >= 1) landed(th.b); }
      const nb = nextB();
      S.nums.forEach((n, b) => { const sp = S.spin[b] || 0, wb = S.wob[b] || 0; if (sp > 0) S.spin[b] = sp - dt; if (wb > 0) S.wob[b] = wb - dt;
        U.pose(b, { rz: sp > 0 ? (1 - sp / 0.8) * Math.PI * 2 : wb > 0 ? Math.sin(t * 25) * 0.25 : 0, s: S.glow && b === nb ? 1 + Math.abs(Math.sin(t * 3.3)) * 0.25 : 1, tint: S.hit.includes(b) ? 0.6 : 1 });
        const pb = S.nums.indexOf(10 - n); U.pose(N() + b, { s: lv() === 3 && S.glow && S.hit.includes(pb) && !S.hit.includes(b) && asked(b) ? 1 : 0 }); });
      billboard(K, S.q, [...Array(N() * 2 + 2).keys()]);
    },
    tap(x, y) { const b = K.pick(S.nums.map((_, b) => boardW(b, K.v2.clone())), x, y, K.R() * 1.3); if (b < 0) return false; tapB(b); return true; },
    glow(on) { S.glow = on; },
    goal(out) { const b = nextB(); return b >= 0 ? boardW(b, out) : null; },
    next() { if (S.fin) return false; if (S.throwing) return true; const b = nextB(); if (b >= 0) tapB(b); return !S.fin; },
    fast() { strip(null); },
    pts: () => (S.q ? S.nums.map((_, b) => boardW(b, K.W(0, 0, 0))) : null),
    state: () => ({ s6: { nums: S.nums, hit: S.hit.slice(), need: need(), next: nextB(), wrong: S.nums.findIndex((n, b) => !S.hit.includes(b) && !asked(b) && lv() > 1), throwing: !!S.throwing, built: !!S.q, framed: S.framed, wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { boardW: (b) => (S.q ? boardW(b, K.v1.clone()) : null) }),
  };
}
export const makeC = (K) => [step5(K), step6(K)];
