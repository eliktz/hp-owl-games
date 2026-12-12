// "שיעור שיקויים", steps 1 and 2. 1 the jars: the recipe strip shows which jars (shape + lid colour; level 3: a lid colour + a
// count of dots on the label); tap the matching jar on the quest's shelf and it flies to the desk; a wrong one rattles and
// stays; one stands on the high top board: Accio (or a tap after two tries). 2 the glasshouse: an automatic trip outside to a
// potting bench before the glasshouse; tap leaves of the right plant into the basket (one too many hops back), then ✔.
import { T } from './adventure-big-potion-words.js';
import { cards, shelfAt, deskAt, buildBench, leafAt, NLEAF, BENCH, YST, BASKET, ST } from './adventure-big-potion-build.js';
import { CELL, jarCell, leafCell, jarArt, CSS, LIDS, SHAPES } from './adventure-big-potion-art.js';
import { countPanel, strip } from './adventure-big-potion-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';

export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export function face(K, q, list) { const c = K.ctx.camera.position, Y = K.Y(); for (const i of list) { const it = q.userData.items[i]; it.yaw = Math.atan2(c.x - it.x, c.z - it.z); q.userData.pose(i, {}); } void Y; }
const jid = (j) => j.s + '-' + j.c + '-' + j.d;
const SLOTS = [...[-1, -0.5, 0, 0.5, 1].map(u => [0, u]), ...[-1, -0.5, 0, 0.5, 1].map(u => [1, u]), [2, 0.85], [2, 0.3]];   // (the high jar at the right end of the top board: clear of the iPad 🤝 button)

// ---------------- step 1: the jars ----------------
function makeJars(lv) {
  if (lv === 1) { const c = shuffle(LIDS.slice()); return { jars: c.map(c => ({ s: 'round', c, d: 0 })), list: c.slice(0, 3).map(c => ({ s: 'round', c, d: 0 })) }; }
  if (lv === 2) {
    const all = []; for (const s of SHAPES) for (const c of LIDS) all.push({ s, c, d: 0 });
    const list = []; for (const j of shuffle(all.slice())) if (list.length < 4 && !list.some(q => q.s === j.s && q.c === j.c)) list.push(j);
    const dec = []; for (const w of list) { const a = all.find(j => j.s === w.s && j.c !== w.c && ![...list, ...dec].some(q => jid(q) === jid(j))); if (a && dec.length < 4) dec.push(a); }
    for (const j of shuffle(all.slice())) if (dec.length < 4 && ![...list, ...dec].some(q => jid(q) === jid(j))) dec.push(j);
    return { jars: shuffle([...list, ...dec]), list };
  }
  const cs = shuffle(LIDS.slice()).slice(0, 4), all = []; for (const c of cs) for (let d = 1; d <= 3; d++) all.push({ s: 'round', c, d });
  const pool = shuffle(all.slice()), list = pool.slice(0, 5), dec = pool.slice(5, 10);
  return { jars: shuffle([...list, ...dec]), list };
}
function step1(K) {
  const { ctx } = K;
  const S = { jars: [], list: [], at: [], got: [], high: -1, q: null, fly: {}, wig: {}, taps: 0, glow: false, wrongs: 0, framed: false, fin: false };
  const save = () => K.cp({ jars: S.jars.map(jid), list: S.list.map(jid), got: S.got.slice() });
  const want = (i) => S.list.some(w => jid(w) === jid(S.jars[i]));
  const nextI = () => S.jars.findIndex((j, i) => want(i) && !S.got.includes(i) && S.fly[i] == null);
  const pos = (i) => { if (S.got.includes(i) && S.fly[i] == null) { const k = S.got.indexOf(i); return deskAt(-0.95 + k * 0.38, 0.12); } return shelfAt(S.at[i][0], S.at[i][1]); };
  const jarW = (i, o) => { const it = S.q.userData.items[i]; return K.W(it.x, it.y, it.z, o); };
  const L3 = () => K.lv() === 3;
  function stripNow() {
    strip({ key: 'jars' + S.list.map(jid).join(), title: T.recipe, items: S.list.map((w) => ({ art: L3() ? (x, s) => { x.fillStyle = '#fff3d0'; x.fillRect(0, 0, s, s); x.fillStyle = CSS[w.c]; x.fillRect(s * 0.12, s * 0.08, s * 0.76, s * 0.3); x.fillStyle = '#2a1a0a'; for (let i = 0; i < w.d; i++) { x.beginPath(); x.arc(s / 2 + (i - (w.d - 1) / 2) * s * 0.22, s * 0.66, s * 0.09, 0, 7); x.fill(); } } : (x, s) => jarArt(x, w.s, w.c, s),
      got: S.got.some(i => jid(S.jars[i]) === jid(w)), now: false })) });
  }
  function fetch(i) {
    if (ctx.step !== 0 || S.fin || S.got.includes(i)) return; ctx.poke();
    if (!want(i)) { S.wig[i] = 0.7; K.sfx('clank'); S.wrongs++; ctx.wrong(T.jarNo); return; }
    S.got.push(i); save(); S.fly[i] = { t: 0, from: { ...shelfAt(S.at[i][0], S.at[i][1]) } }; K.sfx('whoosh'); stripNow();
    if (S.got.length >= S.list.length) { S.fin = true; K.later(1200, () => { K.sfx('chime'); K.say(T.s1done, 3.5); }); K.later(3600, () => { strip(null); K.done(0); }); } else K.say(T.ok[S.got.length % 3], 1.6);
  }
  K.addTarget({ id: 'bpo-highjar', spells: ['accio', 'leviosa', 'incendio', 'alohomora', 'lumos', 'reparo'], at: (o) => (S.q && S.high >= 0 ? jarW(S.high, o) : o.set(0, -999, 0)), ok: () => K.active && ctx.step === 0 && !!S.q && S.high >= 0 && !S.got.includes(S.high),
    cast: (k) => { if (k === 'accio') fetch(S.high); else { S.wrongs++; ctx.wrong(T.wrongAccio); } } });
  return {
    room: 'dungeon',
    begin(resumed, cp) {
      const all = []; for (const s of SHAPES) for (const c of LIDS) for (let d = 0; d <= 3; d++) all.push({ s, c, d }); const by = (id) => all.find(j => jid(j) === id);
      const P = cp && Array.isArray(cp.jars) && cp.jars.every(by) && Array.isArray(cp.list) ? { jars: cp.jars.map(by), list: cp.list.map(by) } : makeJars(K.lv());
      S.jars = P.jars; S.list = P.list; S.got = cp && Array.isArray(cp.got) ? cp.got.filter(i => i < S.jars.length) : [];
      const wi = S.jars.findIndex((j, i) => want(i) && !S.got.includes(i)); S.high = wi;   // one jar of the recipe stands on the high board
      let k = 0; const ZZ = [0, 6, 2, 8, 4, 5, 1, 7, 3, 9, 11]; S.at = S.jars.map((_, i) => (i === S.high ? SLOTS[10] : SLOTS[ZZ[k++]]));
      S.fin = false; S.fly = {}; S.taps = 0; save(); K.say(resumed && S.got.length ? T.back : T.s1in, 3.5);
    },
    enter(g) {
      const items = S.jars.map((j, i) => { const p = shelfAt(S.at[i][0], S.at[i][1]); return { ...p, w: K.phone() ? 0.5 : 0.62, h: K.phone() ? 0.58 : 0.72, yaw: 0, flat: false, cell: jarCell(j.s, j.c) }; });
      S.jars.forEach((j, i) => { const p = shelfAt(S.at[i][0], S.at[i][1]); items.push({ ...p, y: p.y - 0.11, w: 0.36, h: 0.36, yaw: 0, flat: false, cell: CELL.dots + Math.max(0, j.d - 1) }); });
      S.q = cards(items, 'bpo-jars', { depthWrite: false, order: 3 }); g.add(S.q); S.framed = false;
    },
    leave() { strip(null); S.q = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 0) return; const t = performance.now() / 1000, U = S.q.userData, N = S.jars.length;
      if (!S.framed) { S.framed = true; K.view(ST.x, ST.z, -3.9, -5.0, { pad: { pitch: 0.36, dist: 3.5, side: 0.32 }, phone: { pitch: 0.4, dist: 4.6, side: 0.06 } }); stripNow(); K.later(2600, () => K.say(T.s1how, 3)); }
      const nx = nextI();
      for (let i = 0; i < N; i++) {
        const it = U.items[i], f = S.fly[i], w = S.wig[i] || 0; if (w > 0) S.wig[i] = w - dt;
        if (f) { f.t += dt / 0.9; const u = Math.min(1, f.t), to = pos(i); delete S.fly[i]; const d = pos(i); S.fly[i] = f; Object.assign(it, { x: f.from.x + (d.x - f.from.x) * u, y: f.from.y + (d.y + 0.2 - f.from.y) * u + Math.sin(u * Math.PI) * 0.5, z: f.from.z + (d.z - f.from.z) * u }); void to; if (f.t >= 1) delete S.fly[i]; }
        else { const p = pos(i); Object.assign(it, { x: p.x, y: S.got.includes(i) ? p.y + 0.18 : p.y, z: p.z }); }
        U.pose(i, { s: S.got.includes(i) && !f ? 0.6 : S.glow && i === nx ? 1 + Math.abs(Math.sin(t * 3.3)) * 0.25 : 1, rz: w > 0 ? Math.sin(t * 30) * 0.3 : 0 });
        const d = U.items[N + i]; Object.assign(d, { x: it.x, y: it.y - 0.11 * (S.got.includes(i) && !f ? 0.6 : 1), z: it.z }); U.pose(N + i, { s: S.jars[i].d ? (S.got.includes(i) && !f ? 0.6 : 1) : 0, dz: 0.02, rz: w > 0 ? Math.sin(t * 30) * 0.3 : 0 });
      }
      face(K, S.q, [...Array(N * 2).keys()]);
      K.spell = S.high >= 0 && !S.got.includes(S.high) && nx === S.high ? 'accio' : null;
    },
    tap(x, y) {
      const i = K.pick(S.jars.map((_, i) => (S.got.includes(i) ? null : jarW(i, K.v2.clone()))), x, y, K.R() * 1.1); if (i < 0) return false;
      if (i === S.high && want(i) && K.onWheel('accio') && !S.glow && S.taps < 2) { S.taps++; S.wig[i] = 0.5; K.say(S.taps >= 2 ? T.jarMore : T.jarHigh, 3); return true; }
      fetch(i); return true;
    },
    glow(on) { S.glow = on; },
    goal(out) { const i = nextI(); return i >= 0 && S.q ? jarW(i, out) : null; },
    next() { if (S.fin) return false; const i = nextI(); if (i >= 0) fetch(i); return !S.fin; },
    fast() { strip(null); },
    pts: () => (S.q ? S.jars.map((_, i) => (S.got.includes(i) ? null : jarW(i))) : null),
    state: () => ({ s1: { list: S.list.map(jid), jars: S.jars.map(jid), got: S.got.slice(), high: S.high, next: nextI(), built: !!S.q, framed: S.framed, wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { jarW: (i) => (S.q && !S.got.includes(i) ? jarW(i, K.v1.clone()) : null) }),
  };
}

// ---------------- step 2: the leaves at the glasshouse ----------------
const KINDS = { 1: ['round', 'pointy'], 2: ['round', 'pointy'], 3: ['round', 'pointy', 'curly'] };
function rounds(lv) {
  if (lv === 1) return [{ k: shuffle(['round', 'pointy'])[0], n: rnd(2, 4) }];
  if (lv === 2) { const [a, b] = shuffle(['round', 'pointy']); return [{ k: a, n: rnd(3, 5) }, { k: b, n: rnd(3, 5) }]; }
  const a = rnd(2, 4), b = rnd(2, 8 - a), [k1, k2] = shuffle(['round', 'curly']); return [{ k: k1, n: a + b, a, b }, { k: k2, n: rnd(3, 6) }];
}
function step2(K) {
  const { ctx } = K;
  const S = { R: [], r: 0, n: 0, picked: [], kinds: [], q: null, p: null, fly: {}, wig: {}, glow: false, wrongs: 0, framed: false, fin: false, openT: 0 };
  const save = () => K.cp({ R: S.R, r: S.r });
  const cur = () => S.R[S.r] || S.R[0];
  const sign = () => (cur().a ? T.wantLSum(cur().a, cur().b, cur().k) : T.wantL(cur().n, cur().k));
  const NL = () => S.kinds.length * NLEAF;
  const leafW = (i, o) => { const it = S.q.userData.items[i]; return K.W(it.x, it.y - K.hAt(it.x, it.z), it.z, o); };
  const kindOf = (i) => S.kinds[Math.floor(i / NLEAF)];
  const nextL = () => (S.n < cur().n ? [...Array(NL()).keys()].find(i => !S.picked.includes(i) && kindOf(i) === cur().k) ?? -1 : -1);
  function pickL(i) {
    if (ctx.step !== 1 || S.fin || S.picked.includes(i) || !S.p) return; ctx.poke();
    if (kindOf(i) !== cur().k) { S.wig[i] = 0.7; K.sfx('boing'); S.wrongs++; ctx.wrong(T.leafNo); return; }
    if (S.n >= cur().n) { S.wig[i] = 0.9; K.sfx('boing'); S.wrongs++; ctx.wrong(T.leafMany); return; }
    S.picked.push(i); S.n++; S.fly[i] = { t: 0, from: { ...S.q.userData.items[i] } }; K.sfx('pop'); if (S.p) S.p.set(S.n); K.say(T.leafOk[S.n % 3] + ' ' + T.inBasket(S.n), 1.6); glowNow();
  }
  function ok() {
    if (ctx.step !== 1 || S.fin || !S.p) return; ctx.poke();
    if (S.n < cur().n) { S.p.shake(); S.wrongs++; ctx.wrong(T.leafFew); return; }
    K.sfx('chime'); K.burst(K.W(BASKET.x, 0.5, BASKET.z, K.v1), 0x9af07a, 16);
    if (S.r + 1 < S.R.length) { S.r++; S.n = 0; save(); K.say(T.roundDone, 2.5); S.p.sign(sign()); S.p.set(0); glowNow(); return; }
    S.fin = true; K.say(T.s2done, 3.5); K.later(1500, () => { closePanel(); S.p = null; }); K.later(3000, () => K.done(1));
  }
  function glowNow() { if (S.p) S.p.glow(S.glow && S.n >= cur().n); }
  function open() { if (S.p || S.fin || !S.framed) return; S.p = countPanel(sign(), { onOk: ok }); S.p.set(S.n); glowNow(); }
  return {
    room: 'out',
    begin(resumed, cp) {
      S.R = cp && Array.isArray(cp.R) && cp.R.length ? cp.R : rounds(K.lv()); S.r = cp ? Math.min(cp.r | 0, S.R.length - 1) : 0; S.n = 0; S.picked = []; S.fin = false; S.p = null;
      S.kinds = (KINDS[K.lv()] || KINDS[1]).slice(); save(); K.say(resumed && S.r ? T.back : T.s2in, 3.5);
    },
    enter(g) {
      g.add(buildBench(S.kinds.length, K.hAt));
      const items = []; for (let p = 0; p < S.kinds.length; p++) for (let j = 0; j < NLEAF; j++) { const l = leafAt(p, j); items.push({ x: l.x, y: K.hAt(l.x, l.z) + l.y, z: l.z, w: 0.34, h: 0.34, yaw: 0, flat: false, cell: leafCell(S.kinds[p]) }); }
      S.q = cards(items, 'bpo-leaves', { depthWrite: false, order: 3 }); g.add(S.q);
      K.col([{ type: 'box', x: BENCH.x, z: BENCH.z, hw: BENCH.w / 2 + 0.1, hd: 0.4, angle: 0 }, { type: 'circle', x: BASKET.x, z: BASKET.z, r: 0.4 }]); S.framed = false; S.openT = 0;
    },
    leave() { if (panelKind() === 'bpoleaf') closePanel(); S.p = null; S.q = null; S.fly = {}; for (const i of S.picked) if (S.fly[i]) delete S.fly[i]; },
    tick(dt) {
      if (!S.q || ctx.step !== 1) return; const t = performance.now() / 1000, U = S.q.userData;
      if (!S.framed) { S.framed = true; K.view(YST.x, YST.z, BENCH.x, BENCH.z, { pad: { pitch: 0.3, dist: 4.2, side: 0.28 }, phone: { pitch: 0.32, dist: 5.4, side: 0.08 } }); K.later(500, () => K.say(sign(), 3.5)); }
      if (!S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2) open(); }
      const nx = S.glow ? nextL() : -1, yb = K.hAt(BASKET.x, BASKET.z);
      for (let i = 0; i < NL(); i++) {
        const it = U.items[i], w = S.wig[i] || 0, f = S.fly[i]; if (w > 0) S.wig[i] = w - dt;
        const k = S.picked.indexOf(i), bx = BASKET.x + ((k % 3) - 1) * 0.12, bz = BASKET.z + (Math.floor(k / 3) % 2) * 0.08, by = yb + 0.36 + Math.floor(k / 6) * 0.04;
        if (f) { f.t += dt / 0.8; const u = Math.min(1, f.t); Object.assign(it, { x: f.from.x + (bx - f.from.x) * u, y: f.from.y + (by - f.from.y) * u + Math.sin(u * Math.PI) * 0.4, z: f.from.z + (bz - f.from.z) * u }); if (f.t >= 1) delete S.fly[i]; }
        else if (k >= 0) Object.assign(it, { x: bx, y: by, z: bz });
        const inOld = k >= 0 && k < S.picked.length - S.n;   // (leaves of a finished round rest in the basket, small)
        U.pose(i, { s: inOld ? 0.6 : nx === i ? 1.1 + Math.abs(Math.sin(t * 3.3)) * 0.3 : 1, rz: w > 0 ? Math.sin(t * 30) * 0.4 : Math.sin(t * 1.5 + i) * 0.06 });
      }
      face(K, S.q, [...Array(NL()).keys()]);
      K.spell = null;
    },
    tap(x, y) { const i = K.pick([...Array(NL()).keys()].map(i => (S.picked.includes(i) ? null : leafW(i, K.v2.clone()))), x, y, K.R() * 0.9); if (i < 0) return false; pickL(i); return true; },
    glow(on) { S.glow = on; glowNow(); },
    goal(out) { const i = nextL(); return i >= 0 && S.q ? leafW(i, out) : null; },
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } const i = nextL(); if (i >= 0) { pickL(i); return true; } ok(); return !S.fin; },
    pts: () => (S.q ? [...Array(NL()).keys()].filter(i => i % 2 === 0 || i % NLEAF === NLEAF - 1).map(i => (S.picked.includes(i) ? null : leafW(i))) : null),
    state: () => ({ s2: { R: S.R, r: S.r, n: S.n, want: cur(), kinds: S.kinds, picked: S.picked.length, next: nextL(), built: !!S.q, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { leafW: (i) => (S.q && !S.picked.includes(i) ? leafW(i, K.v1.clone()) : null), leafOf: (k, n = 0) => { const L = [...Array(NL()).keys()].filter(i => kindOf(i) === k && !S.picked.includes(i)); return L[n] ?? -1; } }),
  };
}
export const makeA = (K) => [step1(K), step2(K)];
