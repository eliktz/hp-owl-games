// "חג המולד בהוגוורטס", steps 3 and 4. 3 the elves' trestle table in the Great Hall's aisle (beside the Gryffindor table:
// the house tables are laid with the feast already): the elf's order card, tap dishes from the tray, ✔; too many of a kind
// hop back; the two other elves carry the tray away. 4 the presents: hidden round the common room (L2 / L3 also the
// entrance hall; the child walks there: the arrow from rung 3); find them by paper + ribbon (L1 the paper only); things that
// are not presents wiggle and stay; one sits high on the mantel: Accio (a tap after two tries). Walking onto one picks it up.
import { T, DISH } from './adventure-big-xmas-words.js';
import { cards, buildHall } from './adventure-big-xmas-build.js';
import { CELL, dishCell, presCell, presArt, PAPER, RIB } from './adventure-big-xmas-art.js';
import { tablePanel, strip } from './adventure-big-xmas-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { shuffle, rnd, billboard } from './adventure-big-xmas-a.js';

// ---------------- step 3: the table ----------------
export const TR = { x: -1.7, z: -3.0, w: 1.0, d: 2.2 }, TST = { x: 1.4, z: -1.2 };
export const TABLEVIEW = { pad: { pitch: 0.42, dist: 4.4, side: 0.35 }, phone: { pitch: 0.46, dist: 5.0, side: 0.12 } };
const KX = { plate: 0.3, cup: 0, pud: -0.3 };
const ROUNDS = { 1: 2, 2: 2, 3: 3 };
function orderOf(lv, r) {
  if (lv === 1) return { kinds: ['plate', 'cup'], want: { plate: rnd(2, 4), cup: rnd(1, 4) } };
  const kinds = ['plate', 'cup', 'pud'];
  if (lv === 2) return { kinds, want: { plate: rnd(2, 6), cup: rnd(1, 6), pud: rnd(1, 4) } };
  const w = { plate: rnd(3, 8), cup: rnd(2, 7), pud: rnd(2, 6) }, sk = kinds[r % 3], a = rnd(1, w[sk] - 1);
  return { kinds, want: w, sum: { k: sk, a, b: w[sk] - a } };
}
function step3(K) {
  const { ctx } = K;
  const S = { round: 0, ord: null, n: {}, q: null, p: null, framed: false, glow: false, wrongs: 0, fin: false, busy: false, openT: 0, helpers: [], walk: -1 };
  const save = () => K.cp({ round: S.round });
  const sign = () => T.order(S.ord.kinds.map(k => (S.ord.sum && S.ord.sum.k === k ? T.partSum(S.ord.sum.a, S.ord.sum.b, k) : T.part(S.ord.want[k], k))));
  const slot = (k, i) => ({ x: TR.x + KX[k], y: 0.98, z: TR.z - 0.9 + i * 0.22 });
  function paint() { if (!S.q) return; ['plate', 'cup', 'pud'].forEach((k, ki) => { for (let i = 0; i < 9; i++) S.q.userData.pose(ki * 9 + i, { s: i < (S.n[k] || 0) ? 1 : 0 }); }); }
  const nextK = () => (S.ord ? S.ord.kinds.find(k => (S.n[k] || 0) < S.ord.want[k]) || null : null);
  function glowNow() { if (S.p) S.p.glow(S.glow ? (nextK() || (S.ord.kinds.some(k => S.n[k] > S.ord.want[k]) ? null : 'ok')) : null); }
  function dish(k) { if (S.busy || S.fin || ctx.step !== 2 || (S.n[k] || 0) >= 9) return; ctx.poke(); S.n[k] = (S.n[k] || 0) + 1; K.sfx('tink', 1 + S.n[k] * 0.06); paint(); if (S.p) S.p.set(S.n); glowNow(); }
  function ok() {
    if (S.busy || S.fin || ctx.step !== 2) return; ctx.poke(); const W = S.ord.want;
    if (S.ord.kinds.some(k => (S.n[k] || 0) > W[k])) { for (const k of S.ord.kinds) S.n[k] = Math.min(S.n[k] || 0, W[k]); paint(); if (S.p) { S.p.set(S.n); S.p.shake(); } K.sfx('boing'); S.wrongs++; ctx.wrong(T.tooManyD); glowNow(); return; }
    if (S.ord.kinds.some(k => (S.n[k] || 0) < W[k])) { if (S.p) S.p.shake(); S.wrongs++; ctx.wrong(T.fewD); return; }
    S.round++; save(); S.busy = true; K.sfx('chime'); K.burst(K.W(TR.x, 1.1, TR.z, K.v1), 0xffe07a, 18); S.walk = 0;
    if (S.round >= (ROUNDS[K.lv()] || 2)) { S.fin = true; K.say(T.roundOk[0], 3); K.later(2600, () => { closePanel(); S.p = null; K.clap(true); K.say(T.s3done, 3.5); }); K.later(5200, () => K.done(2)); return; }
    K.say(T.roundOk[0], 3); K.later(3200, () => { S.busy = false; S.ord = orderOf(K.lv(), S.round); S.n = {}; paint(); if (S.p) { S.p.sign(sign()); S.p.set(S.n); } K.say(T.roundOk[1] + ' ' + sign(), 3.5); glowNow(); });
  }
  function open() { if (S.p || S.fin || !S.framed) return; S.p = tablePanel(sign(), S.ord.kinds, { onDish: dish, onOk: ok }); S.p.set(S.n); glowNow(); }
  return {
    room: 'greathall',
    begin(resumed, cp) { S.round = cp && cp.round ? Math.min(cp.round | 0, (ROUNDS[K.lv()] || 2) - 1) : 0; S.ord = orderOf(K.lv(), S.round); S.n = {}; S.fin = false; S.busy = false; S.p = null; save(); K.say(resumed && S.round ? T.back : T.s3in, 4); },
    enter(g) {
      g.add(buildHall([{ k: 'trestle', ...TR }]));
      K.elf(g, TR.x - 0.1, TR.z - 1.6, Math.atan2(TST.x - TR.x, TST.z - TR.z + 1.6));
      S.helpers = [K.elf(g, TR.x - 1.0, TR.z - 0.5, Math.PI / 2, 0x3a8a4a), K.elf(g, TR.x - 1.0, TR.z + 0.5, Math.PI / 2, 0x3a6ad8)];
      K.col([{ type: 'box', x: TR.x, z: TR.z, hw: TR.w / 2 + 0.1, hd: TR.d / 2 + 0.1, angle: 0 }]);
      const items = []; for (const k of ['plate', 'cup', 'pud']) for (let i = 0; i < 9; i++) { const s = slot(k, i); items.push({ x: s.x, y: s.y, z: s.z, w: 0.24, h: 0.24, yaw: Math.PI / 2, flat: false, cell: dishCell(k) }); }
      S.q = cards(items, 'bxm-dishes', { order: 2 }); g.add(S.q); paint(); S.framed = false; S.openT = 0;
    },
    leave() { if (panelKind() === 'bxmtable') closePanel(); S.p = null; S.q = null; S.helpers = []; },
    tick(dt) {
      if (!S.q || ctx.step !== 2) return;
      if (!S.framed) { S.framed = true; K.view(TST.x, TST.z, TR.x, TR.z, TABLEVIEW); }
      if (!S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2) open(); }
      if (S.walk >= 0) { S.walk += dt; const u = S.walk < 1.4 ? S.walk / 1.4 : S.walk < 2.8 ? 1 - (S.walk - 1.4) / 1.4 : 0; S.helpers.forEach((e, i) => { e.position.x = TR.x - 1.0 - u * 2.4; e.rotation.y = S.walk < 1.4 ? -Math.PI / 2 : Math.PI / 2; void i; });
        if (S.walk > 1.0 && Object.values(S.n).some(v => v)) { S.n = {}; paint(); if (S.p) S.p.set(S.n); } if (S.walk >= 2.8) S.walk = -1; }
    },
    glow(on) { S.glow = on; glowNow(); },
    goal: () => null,
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } if (S.busy) return true; const k = nextK(); if (k) dish(k); else ok(); return true; },
    state: () => ({ s3: { round: S.round, rounds: ROUNDS[K.lv()], kinds: S.ord && S.ord.kinds, want: S.ord && S.ord.want, sum: S.ord && S.ord.sum, n: { ...S.n }, busy: S.busy, fin: S.fin, panel: panelKind(), built: !!S.q, framed: S.framed, wrongs: S.wrongs } }),
    dbg: K.dbg,
  };
}

// ---------------- step 4: the presents ----------------
const SPOTS = {
  // the common room stand: within 8 m of the mantel present (Accio's reach) and to the right, so the chessboard at
  // (-1.5, -2.9), a real Accio target, is off to the side and does not take the cast (freecast's aim score)
  commonroom: { st: [2.4, -2.4, 0.6, -6.6], f: [[-2.2, -6.0], [2.0, -6.6], [-0.8, -4.6], [2.6, -3.6], [-2.6, -3.8], [0.6, -6.9], [-1.2, -0.4], [1.4, -4.8]], high: { x: 1.4, y: 4.0, z: -7.25 },
    pf: [[-1.3, -5.6], [-0.4, -6.0], [0.5, -5.6], [1.4, -6.0], [2.1, -5.6], [-0.9, -6.9], [0.9, -6.9], [1.9, -6.9]] },   // (in front of the hearth: seen through the gap between the table and the sofa)
  entrancehall: { st: [0, 3.5, 0, -5], stp: [0, 1.5, 0, -5], f: [[-2.6, -3.0], [2.4, -5.2], [-1.6, -6.8], [2.8, -1.6], [-2.8, -1.0], [1.0, -7.4]],
    pp: [[-1.0, -4.0], [1.0, -5.6], [-1.0, -5.6], [1.0, -4.0], [0.0, -4.6], [0.0, -6.2]] },   // (a phone: two rows ahead, well inside its narrow lens)
};
const EHVIEW = { pad: { pitch: 0.2, dist: 4.6, side: 0.25 }, phone: { pitch: 0.3, dist: 5.0, side: 0.0 } };   // (the entrance hall: a phone looks straight down the hall, its arm clear of the walls)
export const PRESVIEW = { pad: { pitch: 0.2, dist: 4.6, side: 0.25 }, phone: { pitch: 0.2, dist: 5.2, side: 0.32 } };   // (a phone looks past Harry's shoulder at the hearth)
function plan(lv) {
  const all = []; for (const p of PAPER) for (const r of RIB) all.push({ p, r });
  let L, A;
  if (lv === 1) { L = shuffle(PAPER.slice()).slice(0, 3).map(p => ({ p, r: 'gold' })); A = []; }
  else { L = lv === 2 ? shuffle(PAPER.slice()).map(p => ({ p, r: RIB[rnd(0, 2)] })) : shuffle(all.slice()).slice(0, 5);
    A = shuffle(all.filter(c => !L.some(l => l.p === c.p && l.r === c.r) && L.some(l => l.p === c.p))).slice(0, lv === 2 ? 2 : 3); }
  const n1 = lv === 1 ? 3 : lv === 2 ? 2 : 3, cf = shuffle([...SPOTS.commonroom.f.keys()]), ef = shuffle([...SPOTS.entrancehall.f.keys()]);
  L = L.map((c, i) => ({ ...c, room: i < n1 ? 'commonroom' : 'entrancehall', spot: i === 0 ? -1 : (i < n1 ? cf.pop() : ef.pop()) }));
  A = A.map((c, i) => ({ ...c, room: i % 2 && lv > 1 ? 'entrancehall' : 'commonroom', spot: i % 2 && lv > 1 ? ef.pop() : cf.pop() }));
  return { L, A, D: [{ k: 'cushion', room: 'commonroom', spot: cf.pop() }, { k: 'boot', room: 'commonroom', spot: cf.pop() }, { k: 'books', room: 'entrancehall', spot: ef.pop() }] };
}
function step4(K) {
  const { ctx, player, interiors } = K;
  const S = { L: [], A: [], D: [], found: [], here: [], q: null, fly: {}, wig: {}, taps: 0, glow: false, wrongs: 0, framed: false, look: 0 };
  const save = () => K.cp({ L: S.L, A: S.A, D: S.D, found: S.found.slice() });
  const left = () => S.L.map((_, i) => i).filter(i => !S.found.includes(i));
  const room = () => { const i = left()[0]; return i == null ? 'commonroom' : S.L[i].room; };
  const posOf = (o) => { if (o.spot < 0) return { ...SPOTS.commonroom.high, x: K.phone() ? 0.7 : 1.6 }; const R = SPOTS[o.room]; if (K.phone() && R.pp) return { x: R.pp[o.spot][0], y: 0.32, z: R.pp[o.spot][1] }; if (R.pf) return { x: K.phone() ? 0.4 + (R.pf[o.spot][0] - 0.4) * 0.7 : R.pf[o.spot][0], y: 0.32, z: R.pf[o.spot][1] }; const x = R.f[o.spot][0]; return { x: K.phone() ? x * 0.35 : x, y: 0.32, z: R.f[o.spot][1] }; };
  const iW = (j, o) => { const h = S.here[j], f = S.fly[j]; if (!h) return null; if (f != null) { const u = Math.min(1, f), p = player.pos, Y = K.Y(); return o.set(h.x + (p.x - h.x) * u, Y + h.y + (1.2 - h.y) * u + Math.sin(u * Math.PI) * 0.5, h.z + (p.z - h.z) * u); } return K.W(h.x, h.y, h.z, o); };
  const nextJ = () => { const L = left().filter(i => S.L[i].room === interiors.active); const i = L.find(i => S.L[i].spot >= 0) ?? L[0]; return i == null ? -1 : S.here.findIndex(h => h.t === 'L' && h.i === i); };
  function stripNow() { strip({ key: 'pres' + S.L.map(c => c.p + c.r).join(), items: S.L.map((c, i) => ({ art: K.lv() === 1 ? (x, s) => presArt(x, c.p, 'gold', s) : (x, s) => presArt(x, c.p, c.r, s), got: S.found.includes(i) })) }); }
  function got(j) {
    const h = S.here[j]; if (!h || S.found.includes(h.i) || ctx.step !== 3) return;
    S.found.push(h.i); delete S.fly[j]; h.gone = true; save(); ctx.poke(); K.sfx('sparkle'); K.burst(K.W(player.pos.x, 1.2, player.pos.z, K.v1), 0xffe07a, 14); stripNow();
    K.toast('🎁', S.found.length + ' / ' + S.L.length, 1000);
    if (!left().length) { K.say(T.s4done, 3.5); K.later(2600, () => { strip(null); K.done(3); }); }
    else if (!left().some(i => S.L[i].room === interiors.active)) K.say(T.s4go, 4);
    else if (left().every(i => S.L[i].spot < 0)) K.say(T.highP, 3.5); else K.say(T.presOk[S.found.length % 3], 2);
  }
  function fetch(j) { if (S.fly[j] != null) return; S.fly[j] = 0.001; ctx.poke(); K.sfx('whoosh'); }
  function pickJ(j) {
    const h = S.here[j]; if (!h || h.gone || S.fly[j] != null) return;
    if (h.t === 'D') { S.wig[j] = 0.6; K.sfx('boing'); S.wrongs++; ctx.wrong(T.notPres); return; }
    if (h.t === 'A') { S.wig[j] = 0.6; K.sfx('boing'); S.wrongs++; ctx.wrong(T.lookAlike); return; }
    if (S.L[h.i].spot >= 0) { got(j); return; }
    if (!K.onWheel('accio') || S.glow || S.taps >= 2) fetch(j); else { S.taps++; S.wig[j] = 0.5; K.say(S.taps >= 2 ? T.tapMore : T.highHow, 3); }
  }
  const highJ = () => S.here.findIndex(h => h.t === 'L' && S.L[h.i].spot < 0 && !h.gone);
  K.addTarget({ id: 'bxm-high', spells: ['accio', 'leviosa', 'incendio', 'lumos', 'alohomora', 'reparo', 'aguamenti'], overhead: true, at: (o) => { const j = highJ(); return j >= 0 ? iW(j, o) : o.set(0, -999, 0); }, ok: () => K.active && ctx.step === 3 && !!S.q && highJ() >= 0 && S.fly[highJ()] == null,
    cast: (k) => { if (k === 'accio') fetch(highJ()); else { S.wrongs++; ctx.wrong(T.wrongBring); } } });
  return {
    room, trip: () => room(),
    line: () => (K.phone() && left().length ? T.presLine + left().length : null),
    begin(resumed, cp) {
      const P = cp && Array.isArray(cp.L) && cp.L.length ? cp : plan(K.lv()); S.L = P.L; S.A = P.A || []; S.D = P.D || [];
      S.found = cp && Array.isArray(cp.found) ? cp.found.filter(i => i < S.L.length) : []; S.taps = 0; save(); K.say(resumed && S.found.length ? T.back : T.s4in, 4);
    },
    enter(g) {
      const r = interiors.active; S.here = []; S.fly = {}; S.framed = false;
      S.L.forEach((c, i) => { if (c.room === r) S.here.push({ t: 'L', i, cell: presCell(c.p, c.r), gone: S.found.includes(i), ...posOf(c) }); });
      S.A.forEach((c, i) => { if (c.room === r) S.here.push({ t: 'A', i, cell: presCell(c.p, c.r), ...posOf(c) }); });
      S.D.forEach((c, i) => { if (c.room === r && c.spot != null) S.here.push({ t: 'D', i, cell: CELL[c.k], ...posOf(c) }); });
      S.q = cards(S.here.map(h => ({ x: h.x, y: h.y, z: h.z, w: 0.62, h: 0.62, yaw: 0, flat: false, cell: h.cell })), 'bxm-presents', { order: 2 }); g.add(S.q);
      if (r === 'commonroom') K.elf(g, 2.6, -6.2, -2.6); stripNow();
    },
    leave() { S.q = null; S.here = []; S.fly = {}; },
    tick(dt) {
      if (!S.q || ctx.step !== 3) return; const t = performance.now() / 1000, U = S.q.userData;
      if (!S.framed) { S.framed = true; const R0 = SPOTS[interiors.active], v = (K.phone() && R0.stp) || R0.st; K.view(v[0], v[1], v[2], v[3], interiors.active === 'entrancehall' ? EHVIEW : PRESVIEW); stripNow(); K.later(600, () => K.say(left().every(i => S.L[i].spot < 0) ? T.highP : T.s4in, 3.5)); }
      for (const j in S.fly) { S.fly[j] += dt / 1.3; const v = iW(+j, K.v1), it = U.items[j]; it.x = v.x; it.y = v.y - K.Y(); it.z = v.z; if (S.fly[j] >= 1) got(+j); }
      const nj = nextJ();
      S.here.forEach((h, j) => { const w = S.wig[j] || 0; if (w > 0) S.wig[j] = w - dt; U.pose(j, { s: h.gone ? 0 : (S.glow && j === nj ? 1 + Math.abs(Math.sin(t * 3.3)) * 0.3 : 1), rz: w > 0 ? Math.sin(t * 30) * 0.3 : 0 }); });
      billboard(K, S.q, [...S.here.keys()]);
      S.here.forEach((h, j) => { if (h.t === 'L' && !h.gone && S.L[h.i].spot >= 0 && S.fly[j] == null && Math.hypot(player.pos.x - h.x, player.pos.z - h.z) < 0.9) got(j); });
      K.spell = highJ() >= 0 && left().every(i => S.L[i].spot < 0 || S.L[i].room !== interiors.active) ? 'accio' : null;
    },
    tap(x, y) { const j = K.pick(S.here.map((h, j) => (h.gone || S.fly[j] != null ? null : iW(j, K.v2.clone()))), x, y, K.R() * 1.4); if (j < 0) return false; pickJ(j); return true; },
    glow(on) { S.glow = on; },
    goal(out) { const j = nextJ(); return j >= 0 ? iW(j, out) : null; },
    next() { const j = nextJ(); if (j < 0) return false; const h = S.here[j]; if (S.L[h.i].spot < 0) fetch(j); else got(j); return left().length > 1; },
    fast() { strip(null); },
    pts: () => (S.q ? S.here.map((h, j) => (h.gone ? null : iW(j, K.W(0, 0, 0)))) : null),
    state: () => ({ s4: { L: S.L, A: S.A, found: S.found.slice(), room: room(), here: S.here.map(h => h.t + h.i + (h.gone ? 'x' : '')), built: !!S.q, framed: S.framed, wrongs: S.wrongs, next: nextJ(), high: highJ() } }),
    dbg: Object.assign(K.dbg, { presW: (j) => (S.q && S.here[j] && !S.here[j].gone ? iW(j, K.v1.clone()) : null), presIdx: (t, i) => S.here.findIndex(h => h.t === t && h.i === i) }),
  };
}
export const makeB = (K) => [step3(K), step4(K)];
