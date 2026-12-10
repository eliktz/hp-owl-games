// "חג המולד בהוגוורטס", steps 1 and 2 at the quest's big fir in the Great Hall's aisle before the dais (a smaller fir on the
// other side of the owl lectern). 1 the candles: Incendio at a candle (a tap lights it after two tries); the elf's card
// says how many; one too many puffs out kindly; then ✔. 2 the ornaments: Wingardium Leviosa at the crate (or a tap after two
// tries), they float out in two rows; hang them on the glowing hooks in the order of the elf's strip ("?" = continue it).
import { T } from './adventure-big-xmas-words.js';
import { cards, buildHall, buildCrate, spot, CANDLES, CFY, HOOKS } from './adventure-big-xmas-build.js';
import { CELL, ornCell, ornArt, OSH, OCO } from './adventure-big-xmas-art.js';
import { candlePanel, strip } from './adventure-big-xmas-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';

export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export function billboard(K, q, list) { const c = K.ctx.camera.position, Y = K.Y(); for (const i of list) { const it = q.userData.items[i]; it.yaw = Math.atan2(c.x - it.x, c.z - it.z); q.userData.pose(i, {}); } void Y; }
// the hall layout (room-local): the big fir, the small one, where Harry stands, the elf, the crate, the star's box
export const TREE = { x: 2.0, z: -10.5, h: 3.6, r: 1.3 }, TREE2 = { x: -2.3, z: -11.0, h: 2.5, r: 0.9 };
export const ST = { x: 0.9, z: -5.0 }, ELF = { x: -1.5, z: -8.4 }, CRATE = { x: 0.0, z: -7.5 };
export const FACE = Math.atan2(ST.x - TREE.x, ST.z - TREE.z);
export const HALLVIEW = { pad: { pitch: 0.26, dist: 6.0, side: 0.3 }, phone: { pitch: 0.24, dist: 7.0, side: 0.1 } };
export function hallBase(K, g, opt = {}) {
  g.add(buildHall([{ k: 'tree', ...TREE, candles: true }, { k: 'tree', ...TREE2 }, ...(opt.more || [])]));
  K.elf(g, ELF.x, ELF.z, Math.atan2(ST.x - ELF.x, ST.z - ELF.z));
  K.col([{ type: 'circle', x: TREE.x, z: TREE.z, r: 1.15 }, { type: 'circle', x: TREE2.x, z: TREE2.z, r: 0.75 }]);
}
export const flameAt = (i, o = {}) => { const [fy, a] = CANDLES[i], s = spot(TREE, CFY(fy), a + FACE, o, 0.98); s.y += 0.27; return s; };
export const hookAt = (i, o = {}) => { const [fy, a] = HOOKS[i]; return spot(TREE, fy, a + FACE, o, 1.02); };

// ---------------- step 1: the candles ----------------
function wantOf(lv) { if (lv === 1) return { n: 3 }; if (lv === 2) return { n: 5 }; const a = rnd(2, 4), b = rnd(2, 7 - a); return { n: a + b, a, b }; }
function step1(K) {
  const { ctx } = K;
  const S = { want: null, lit: [], q: null, p: null, framed: false, glow: false, taps: {}, puff: {}, wrongs: 0, fin: false, openT: 0 };
  const save = () => K.cp({ lit: S.lit.slice(), want: S.want });
  const fW = (i, o) => { const s = flameAt(i); return K.W(s.x, s.y, s.z, o); };
  const sign = () => (S.want.a ? T.wantCSum(S.want.a, S.want.b) : T.wantC(S.want.n));
  const nextC = () => (S.lit.length < S.want.n ? [...Array(9).keys()].find(i => !S.lit.includes(i)) : -1);
  function paint() { if (!S.q) return; for (let i = 0; i < 9; i++) S.q.userData.pose(i, { s: S.lit.includes(i) || S.puff[i] > 0 ? 1 : 0 }); }
  function light(i) {
    if (ctx.step !== 0 || S.fin || S.lit.includes(i)) return; ctx.poke();
    if (S.lit.length >= S.want.n) { S.puff[i] = 0.7; paint(); K.sfx('poof'); S.wrongs++; ctx.wrong(T.puff); return; }
    S.lit.push(i); save(); K.sfx('sparkle'); K.burst(fW(i, K.v1), 0xffc060, 10); paint(); if (S.p) S.p.set(S.lit.length);
    K.say(T.litOk[S.lit.length % 3] + ' ' + T.lit(S.lit.length), 2.2); glowNow();
  }
  function ok() {
    if (ctx.step !== 0 || S.fin) return; ctx.poke();
    if (S.lit.length < S.want.n) { if (S.p) S.p.shake(); S.wrongs++; ctx.wrong(T.fewC); return; }
    S.fin = true; K.sfx('chime'); K.clap(true); K.say(T.s1done, 3.5); K.later(1600, () => { closePanel(); S.p = null; }); K.later(3000, () => K.done(0));
  }
  function open() { if (S.p || S.fin || !S.framed) return; S.p = candlePanel(sign(), { onOk: ok }); S.p.set(S.lit.length); glowNow(); }
  function glowNow() { if (S.p) S.p.glow(S.glow && S.lit.length >= S.want.n); }
  for (let i = 0; i < 9; i++) K.addTarget({ id: 'bxm-candle' + i, spells: ['incendio', 'lumos', 'aguamenti', 'leviosa', 'accio', 'glacius'], at: (o) => fW(i, o), ok: () => K.active && ctx.step === 0 && !!S.q && !S.lit.includes(i) && !S.fin,
    cast: (k) => { if (k === 'incendio') light(i); else { S.wrongs++; ctx.wrong(T.wrongFire); } } });
  return {
    room: 'greathall',
    begin(resumed, cp) {
      S.want = cp && cp.want && cp.want.n ? cp.want : wantOf(K.lv()); S.lit = cp && Array.isArray(cp.lit) ? cp.lit.filter(i => i >= 0 && i < 9).slice(0, S.want.n) : [];
      S.fin = false; S.p = null; S.taps = {}; S.puff = {}; save(); K.say(resumed && S.lit.length ? T.back : T.s1in, 4);
    },
    enter(g) {
      hallBase(K, g); S.framed = false; S.openT = 0;
      const items = []; for (let i = 0; i < 9; i++) { const s = flameAt(i); items.push({ x: s.x, y: s.y, z: s.z, w: 0.3, h: 0.36, yaw: 0, flat: false, cell: CELL.flame }); }
      S.q = cards(items, 'bxm-flames', { depthWrite: false, order: 3 }); g.add(S.q); paint();
    },
    leave() { if (panelKind() === 'bxmcandle') closePanel(); S.p = null; S.q = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 0) return; const t = performance.now() / 1000;
      if (!S.framed) { S.framed = true; K.view(ST.x, ST.z, TREE.x, TREE.z, HALLVIEW); K.later(500, () => K.say(sign(), 3.5)); }
      if (!S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2) open(); }
      for (const k in S.puff) { if (S.puff[k] > 0) { S.puff[k] -= dt; if (S.puff[k] <= 0) paint(); } }
      const nx = nextC();
      for (let i = 0; i < 9; i++) { const on = S.lit.includes(i) || S.puff[i] > 0; S.q.userData.pose(i, { s: on ? (S.puff[i] > 0 ? S.puff[i] : 0.9 + Math.sin(t * 9 + i) * 0.1) : (S.glow && i === nx ? 0.5 + Math.abs(Math.sin(t * 3)) * 0.3 : 0) }); }
      billboard(K, S.q, [...Array(9).keys()]);
      K.spell = S.lit.length < S.want.n ? 'incendio' : null;
    },
    tap(x, y) {
      const i = K.pick([...Array(9).keys()].map(i => (S.lit.includes(i) ? null : fW(i))), x, y, K.R() * 1.3); if (i < 0) return false;
      if (!K.onWheel('incendio') || S.glow || (S.taps[i] || 0) >= 2) light(i); else { S.taps[i] = (S.taps[i] || 0) + 1; K.say(S.taps[i] >= 2 ? T.candleMore : T.candleHow, 3); }
      return true;
    },
    glow(on) { S.glow = on; glowNow(); },
    goal(out) { const i = nextC(); return i >= 0 ? fW(i, out) : null; },
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } const i = nextC(); if (i >= 0) { light(i); return true; } ok(); return false; },
    pts: () => (S.q ? [...Array(9).keys()].map(i => fW(i)) : null),   // (the phone framing rule: every candle, the spare ones too)
    state: () => ({ s1: { want: S.want, lit: S.lit.slice(), n: 9, built: !!S.q, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, next: nextC(), fin: S.fin } }),
    dbg: Object.assign(K.dbg, { candleW: (i) => (S.q && !S.lit.includes(i) ? fW(i) : null), litCandleW: (i) => (S.q ? fW(S.lit[i] ?? 0) : null) }),
  };
}

// ---------------- step 2: the ornaments ----------------
const QN = { 1: 0, 2: 2, 3: 3 };
const oid = (o) => o.sh + '-' + o.co;
function pattern(lv) {
  const all = []; for (const sh of OSH) for (const co of OCO) all.push({ sh, co });
  if (lv === 1) return { seq: [0, 1, 0, 1].map(i => [{ sh: 'ball', co: 'red' }, { sh: 'ball', co: 'gold' }][i]), dis: [{ sh: 'ball', co: 'blue' }] };
  const pick = shuffle(all.slice()), A = pick[0];
  if (lv === 2) { const B = pick.find(o => o !== A && (o.sh === A.sh || o.co === A.co)) || pick[1], ab = Math.random() < 0.5; const base = ab ? [A, B] : [A, A, B]; const seq = []; for (let i = 0; i < 6; i++) seq.push(base[i % base.length]); return { seq, dis: pick.filter(o => o !== A && o !== B).slice(0, 2) }; }
  const B = pick.find(o => o !== A && o.sh !== A.sh && o.co !== A.co), C = pick.find(o => o !== A && o !== B && o.sh !== A.sh && o.sh !== B.sh && o.co !== A.co && o.co !== B.co) || pick[2];
  const abc = Math.random() < 0.5, base = abc ? [A, B, C] : [A, B, B], seq = []; for (let i = 0; i < 8; i++) seq.push(base[i % 3]);
  const dis = [{ sh: A.sh, co: B.co }, { sh: B.sh, co: A.co }].filter(d => !seq.some(o => oid(o) === oid(d)));   // look-alikes: a shape of one, the colour of another
  return { seq, dis };
}
function step2(K) {
  const { ctx } = K;
  const S = { ph: 'crate', seq: [], dis: [], row: [], hung: 0, at: [], q: null, crate: null, fly: {}, wig: {}, taps: 0, glow: false, wrongs: 0, framed: false, openT: 0, hop: 0, fin: false };
  const N = () => S.row.length;
  const save = () => K.cp({ open: S.ph !== 'crate', hung: S.hung, seq: S.seq.map(oid), dis: S.dis.map(oid) });
  const crateW = (o) => K.W(CRATE.x, 0.45, CRATE.z, o);
  const rowPos = (j) => { const per = Math.ceil(N() / 2), r = Math.floor(j / per), c = j % per, n = r ? N() - per : per; return { x: 0.9 + (c - (n - 1) / 2) * 0.56, y: 2.2 - r * 0.66, z: -7.6 }; };
  const cardW = (j, o) => { const it = S.q.userData.items[j]; return o.set(it.x, K.Y() + it.y, it.z); };
  const want = () => (S.hung < S.seq.length ? oid(S.seq[S.hung]) : null);
  const rightJ = () => S.row.findIndex((o, j) => S.at[j] < 0 && S.fly[j] == null && oid(o) === want());
  function stripNow() {
    const q = QN[K.lv()] || 0, L = S.seq.length;
    strip({ key: 'orn' + S.seq.map(oid).join(), items: S.seq.map((o, i) => ({ art: i >= L - q && i >= S.hung ? (x, s) => { x.fillStyle = '#fff8dc'; x.fillRect(0, 0, s, s); x.fillStyle = '#7a4a10'; x.font = 'bold ' + (s * 0.6) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', s / 2, s / 2); } : (x, s) => ornArt(x, o.sh, o.co, s), got: i < S.hung, now: i === S.hung })) });
  }
  function build() {
    const items = S.row.map((o, j) => { const p = rowPos(j); return { x: CRATE.x, y: 0.4, z: CRATE.z, w: 0.5, h: 0.5, yaw: 0, flat: false, cell: ornCell(o.sh, o.co), p }; });
    for (let h = 0; h < 8; h++) { const s = hookAt(h); items.push({ x: s.x, y: s.y, z: s.z, w: 0.34, h: 0.34, yaw: 0, flat: false, cell: CELL.ring }); }
    S.q = cards(items, 'bxm-orn', { depthWrite: false, order: 3 });
  }
  function place(j) { const it = S.q.userData.items[j]; if (S.at[j] >= 0) { const s = hookAt(S.at[j]); Object.assign(it, { x: s.x, y: s.y - 0.12, z: s.z, w: 0.38, h: 0.38 }); } else if (S.ph === 'crate') Object.assign(it, { x: CRATE.x, y: 0.2, z: CRATE.z }); else Object.assign(it, { x: it.p.x, y: it.p.y, z: it.p.z, w: 0.5, h: 0.5 }); }
  function openCrate() {
    if (S.ph !== 'crate' || ctx.step !== 1) return; ctx.poke(); S.ph = 'hang'; S.hop = 1; save(); K.sfx('whoosh'); K.burst(crateW(K.v1), 0xffe07a, 20);
    S.row.forEach((_, j) => { if (S.at[j] < 0) S.fly[j] = { t: -j * 0.12, kind: 'out' }; }); K.say(T.crateOpen, 3); stripNow();
  }
  function pickJ(j) {
    if (S.ph !== 'hang' || S.at[j] >= 0 || S.fly[j] != null || S.fin) return; ctx.poke();
    if (oid(S.row[j]) !== want()) { S.wig[j] = 0.7; K.sfx('boing'); S.wrongs++; ctx.wrong(T.ornNo); return; }
    S.at[j] = S.hung; S.hung++; save(); S.fly[j] = { t: 0, kind: 'hook', from: { ...S.q.userData.items[j] } }; K.sfx('tink', 1 + S.hung * 0.08); stripNow();
    if (S.hung >= S.seq.length) { S.fin = true; K.later(900, () => { K.sfx('chime'); K.clap(true); K.say(T.s2done, 3.5); }); K.later(3400, () => { strip(null); K.done(1); }); } else K.say(T.ornOk[S.hung % 3], 1.8);
  }
  K.addTarget({ id: 'bxm-crate', spells: ['leviosa', 'accio', 'incendio', 'alohomora', 'lumos', 'reparo'], at: (o) => crateW(o), ok: () => K.active && ctx.step === 1 && !!S.q && S.ph === 'crate',
    cast: (k) => { if (k === 'leviosa') openCrate(); else { S.wrongs++; ctx.wrong(T.wrongLift); } } });
  return {
    room: 'greathall',
    begin(resumed, cp) {
      const all = []; for (const sh of OSH) for (const co of OCO) all.push({ sh, co }); const by = (id) => all.find(o => oid(o) === id);
      const P = cp && Array.isArray(cp.seq) && cp.seq.every(by) ? { seq: cp.seq.map(by), dis: (cp.dis || []).map(by).filter(Boolean) } : pattern(K.lv());
      S.seq = P.seq; S.dis = P.dis; S.row = shuffle([...S.seq, ...S.dis]); S.ph = cp && cp.open ? 'hang' : 'crate'; S.hung = cp && cp.open ? Math.min(cp.hung | 0, S.seq.length - 1) : 0;
      S.at = S.row.map(() => -1); for (let h = 0; h < S.hung; h++) { const j = S.row.findIndex((o, j) => S.at[j] < 0 && oid(o) === oid(S.seq[h])); if (j >= 0) S.at[j] = h; }
      S.taps = 0; S.fin = false; S.fly = {}; save(); K.say(resumed && S.ph === 'hang' ? T.back : T.s2in, 4);
    },
    enter(g) {
      hallBase(K, g); S.crate = buildCrate(); S.crate.position.set(CRATE.x, 0, CRATE.z); S.crate.rotation.y = FACE; g.add(S.crate);
      build(); g.add(S.q); S.row.forEach((_, j) => place(j)); S.framed = false; S.fly = {};
    },
    leave() { strip(null); S.q = null; S.crate = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 1) return; const t = performance.now() / 1000, U = S.q.userData;
      if (!S.framed) { S.framed = true; K.view(ST.x, ST.z, TREE.x, TREE.z, HALLVIEW); if (S.ph === 'hang') stripNow(); K.later(500, () => K.say(S.ph === 'crate' ? T.s2in : T.crateOpen, 3)); }
      if (S.hop > 0) { S.hop -= dt; S.crate.position.y = Math.max(0, Math.sin(S.hop * 9)) * 0.12; }
      for (const j in S.fly) { const f = S.fly[j], it = U.items[j]; f.t += dt / 0.9; if (f.t < 0) continue; const u = Math.min(1, f.t);
        if (f.kind === 'out') { const p = it.p; it.x = CRATE.x + (p.x - CRATE.x) * u; it.z = CRATE.z + (p.z - CRATE.z) * u; it.y = 0.3 + (p.y - 0.3) * u + Math.sin(u * Math.PI) * 0.4; }
        else { const s = hookAt(S.at[j]); it.x = f.from.x + (s.x - f.from.x) * u; it.y = f.from.y + (s.y - 0.12 - f.from.y) * u + Math.sin(u * Math.PI) * 0.3; it.z = f.from.z + (s.z - f.from.z) * u; it.w = it.h = 0.5 - 0.12 * u; }
        if (f.t >= 1) { delete S.fly[j]; place(+j); if (f.kind === 'hook') K.burst(K.W(it.x, it.y, it.z, K.v1), 0xfff0a0, 10); } }
      const rj = rightJ();
      S.row.forEach((_, j) => { const w = S.wig[j] || 0; if (w > 0) S.wig[j] = w - dt; const free = S.at[j] < 0 && S.fly[j] == null && S.ph === 'hang';
        U.pose(j, { s: S.ph === 'crate' && S.at[j] < 0 ? 0 : (S.glow && j === rj ? 1 + Math.abs(Math.sin(t * 3.3)) * 0.3 : 1), rz: w > 0 ? Math.sin(t * 30) * 0.4 : 0, dy: free ? Math.sin(t * 2 + j) * 0.05 : 0 }); });
      for (let h = 0; h < 8; h++) U.pose(N() + h, { s: S.ph === 'hang' && h === S.hung && h < S.seq.length ? 0.8 + Math.sin(t * 4) * 0.15 : 0 });
      billboard(K, S.q, [...Array(N() + 8).keys()]);
      K.spell = S.ph === 'crate' ? 'leviosa' : null;
    },
    tap(x, y) {
      if (S.ph === 'crate') { if (K.near(crateW(K.v1), x, y) > K.R() * 1.8) return false; if (!K.onWheel('leviosa') || S.glow || S.taps >= 2) openCrate(); else { S.taps++; S.hop = 0.5; K.say(S.taps >= 2 ? T.crateMore : T.crateHow, 3); } return true; }
      const j = K.pick(S.row.map((_, j) => (S.at[j] < 0 && S.fly[j] == null ? cardW(j, K.v2.clone()) : null)), x, y, K.R() * 1.2); if (j < 0) return false; pickJ(j); return true;
    },
    glow(on) { S.glow = on; },
    goal(out) { if (S.ph === 'crate') return crateW(out); const j = rightJ(); return j >= 0 && S.q ? cardW(j, out) : null; },
    next() { if (S.fin) return false; if (S.ph === 'crate') { openCrate(); return true; } if (Object.keys(S.fly).length) return true; const j = rightJ(); if (j >= 0) pickJ(j); return !S.fin; },
    fast() { strip(null); },
    pts: () => (S.q ? [crateW(), ...S.row.map((_, j) => { const p = rowPos(j); return K.W(p.x, p.y, p.z); })] : null),   // (where the row floats once the crate opens)
    state: () => ({ s2: { ph: S.ph, seq: S.seq.map(oid), row: S.row.map(oid), hung: S.hung, n: S.seq.length, q: QN[K.lv()], right: rightJ(), built: !!S.q, framed: S.framed, wrongs: S.wrongs, flying: Object.keys(S.fly).length, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { crateW: () => (S.q && S.ph === 'crate' ? crateW(K.v1.clone()) : null), ornW: (j) => (S.q && S.at[j] < 0 ? cardW(j, K.v1.clone()) : null) }),
  };
}
export const makeA = (K) => [step1(K), step2(K)];
