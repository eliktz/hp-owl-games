// "המעברים הסודיים", steps 1 and 2. 1 the common room: the parchment glows on a little table under the west windows; a tap
// opens the castle plan (a 3 x 3 grid of rooms) with the footprints: tap the room where the trail ends (level 2: two trails
// in two colours, follow the named one; level 3: no trail, arrows from the ⭐ room). The trail always ends at the library.
// 2 the library: the quest's narrow bookcase; the map names a book (colour / colour + which of that colour from the left /
// level 3: a shelf + a place, then a second book); the right book slides out and the case swings open on its hinge onto
// the dark passage; a wrong book wiggles and slides back.
import { T, COL, ORD } from './adventure-big-passage-words.js';
import { cards, buildTable, buildCase, SPOT } from './adventure-big-passage-build.js';
import { CELL, BOOKC, CSS } from './adventure-big-passage-art.js';
import { planPanel, strip, txt } from './adventure-big-passage-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';

export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export function face(K, q, list) { const c = K.ctx.camera.position; for (const i of list) { const it = q.userData.items[i]; it.yaw = Math.atan2(c.x - it.x, c.z - it.z); q.userData.pose(i, {}); } }
const ARR = { '1,0': '→', '-1,0': '←', '0,1': '↓', '0,-1': '↑' };

// ---------------- step 1: the parchment and the plan ----------------
function walk(start, n, avoid = []) {
  for (let t = 0; t < 200; t++) {
    const p = [start];
    while (p.length < n + 1) { const c = p[p.length - 1], x = c % 3, y = Math.floor(c / 3); const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && a < 3 && b >= 0 && b < 3).map(([a, b]) => b * 3 + a).filter(q => !p.includes(q)); if (!nb.length) break; p.push(nb[Math.floor(Math.random() * nb.length)]); }
    if (p.length === n + 1 && !avoid.includes(p[n])) return p;
  }
  return [start, (start + 1) % 9];
}
export function makePlan(lv) {
  const start = rnd(0, 8), path = walk(start, lv === 1 ? rnd(2, 3) : 3), end = path[path.length - 1];
  const cells = Array(9).fill(null); cells[start] = 'common'; cells[end] = 'library';
  const rest = shuffle(['hall', 'entrance', 'stairs', 'dungeon', 'tower', 'trophy', 'owls']); for (let i = 0; i < 9; i++) if (!cells[i]) cells[i] = rest.pop();
  const P = { cells, start, end, trails: [], arrows: null, col: null };
  if (lv === 1) P.trails = [{ col: '#6a3a14', path }];
  else if (lv === 2) { const other = walk(start, 3, [end]), [a, b] = shuffle(['red', 'blue']); P.col = a; P.trails = [{ col: a === 'red' ? '#d8302a' : '#2e5ad8', path }, { col: b === 'red' ? '#d8302a' : '#2e5ad8', path: other }]; }
  else P.arrows = path.slice(1).map((c, i) => ARR[((c % 3) - (path[i] % 3)) + ',' + (Math.floor(c / 3) - Math.floor(path[i] / 3))]).join(' ');
  return P;
}
const signOf = (P) => (P.arrows ? '⭐ ' + P.arrows : P.col ? T.whereCol(P.col) : T.where);
function step1(K) {
  const { ctx } = K, TB = SPOT.table;
  const S = { P: null, ph: 'table', p: null, q: null, glow: false, wrongs: 0, framed: false, fin: false, taps: 0 };
  const save = () => K.cp({ P: S.P, ph: S.ph });
  const parchW = (o) => K.W(TB.x, TB.top + 0.03, TB.z, o);
  function open() { if (S.p || S.fin) return; ctx.poke(); S.ph = 'plan'; save(); K.sfx('pop'); S.p = planPanel({ ...S.P, sign: signOf(S.P) }, { onPick: pick }); S.p.glow(S.glow ? S.P.end : null); K.say(signOf(S.P).startsWith('⭐') ? T.whereArr : signOf(S.P), 3.5); }
  function pick(i) {
    if (ctx.step !== 0 || S.fin || !S.p) return; ctx.poke();
    if (i !== S.P.end) { S.p.shake(i); K.sfx('boing'); S.wrongs++; ctx.wrong(T.planNo); return; }
    S.fin = true; S.p.ok(i); K.sfx('chime'); K.say(T.s1done, 3.5); K.later(1700, () => { closePanel(); S.p = null; }); K.later(2800, () => K.done(0));
  }
  return {
    room: 'commonroom',
    begin(resumed, cp) { S.P = cp && cp.P && Array.isArray(cp.P.cells) ? cp.P : makePlan(K.lv()); S.ph = cp && cp.ph === 'plan' ? 'plan' : 'table'; S.fin = false; S.p = null; S.taps = 0; save(); K.say(resumed ? T.back : T.s1in, 3.5); },
    enter(g) {
      g.add(buildTable());
      S.q = cards([{ x: TB.x, y: TB.top + 0.015, z: TB.z, w: 0.72, h: 0.56, yaw: 0.25 + Math.PI / 2, flat: true, cell: CELL.parch }, { x: TB.x, y: TB.top + 0.12, z: TB.z, w: 0.75, h: 0.5, yaw: 0, flat: false, cell: CELL.glow }, { x: TB.x - 0.25, y: TB.top + 0.26, z: TB.z - 0.22, w: 0.3, h: 0.3, yaw: 0, flat: false, cell: CELL.glow }], 'bjp-parch', { depthWrite: false, order: 3 });
      g.add(S.q); K.col([{ type: 'circle', x: TB.x, z: TB.z, r: 0.55 }]); S.framed = false;
    },
    leave() { if (panelKind() === 'bjpplan') closePanel(); S.p = null; S.q = null; },
    tick() {
      if (!S.q || ctx.step !== 0) return; const t = performance.now() / 1000, U = S.q.userData;
      if (!S.framed) { S.framed = true; K.view(SPOT.s1.x, SPOT.s1.z, TB.x, TB.z, { pad: { pitch: 0.5, dist: 2.6, side: 0.5 }, phone: { pitch: 0.55, dist: 3.4, side: 0.12 } }); if (S.ph === 'plan') K.later(900, open); else K.later(2200, () => K.say(T.s1tap, 3)); }
      U.pose(0, { s: S.ph === 'table' ? 1 + (S.glow ? Math.abs(Math.sin(t * 3)) * 0.15 : 0) : 0.001 }); U.pose(1, { s: S.ph === 'table' ? 0.75 + Math.sin(t * 2.4) * 0.12 : 0 }); U.tintRGB(1, 0.7, 0.62, 0.5); U.pose(2, { s: 0.7 + Math.sin(t * 9) * 0.1 });
      face(K, S.q, [1, 2]); K.spell = null;
    },
    tap(x, y) { if (S.ph !== 'table' || S.fin) return false; if (K.near(parchW(K.v1), x, y) > K.R() * 1.7) return false; K.later(300, open); return true; },
    glow(on) { S.glow = on; if (S.p) S.p.glow(on ? S.P.end : null); },
    goal: (out) => parchW(out),
    hint3: () => (S.P ? (S.P.arrows ? T.whereArr + ' ' + S.P.arrows : null) : null),
    line: () => (S.ph === 'plan' && S.P ? signOf(S.P) : null),
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } pick(S.P.end); return !S.fin; },
    pts: () => (S.q ? [parchW(), K.W(TB.x, 0.4, TB.z)] : null),
    state: () => ({ s1: { ph: S.ph, end: S.P && S.P.end, start: S.P && S.P.start, cells: S.P && S.P.cells, col: S.P && S.P.col, arrows: S.P && S.P.arrows, built: !!S.q, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { parchW: () => (S.q && S.ph === 'table' ? parchW(K.v1.clone()) : null) }),
  };
}

// ---------------- step 2: the bookcase ----------------
const ROWS = (lv, ph) => (lv === 1 ? (ph ? [3, 2] : [5]) : ph ? [3, 3] : [4, 4]);   // (a phone's safe box fits three books across at a finger's distance)
export function makeBooks(lv, ph) {
  const rows = ROWS(lv, ph), per = rows[0], n = rows.reduce((a, b) => a + b, 0), slots = []; rows.forEach((k, r) => { for (let i = 0; i < k; i++) slots.push({ r, i, k }); });
  if (lv === 1) { const cs = shuffle(BOOKC.slice()).slice(0, n); const want = rnd(0, n - 1); return { rows, books: cs, want: [want], clue: [{ c: cs[want] }] }; }
  if (lv === 2) {
    const c = BOOKC[rnd(0, 5)], r = rnd(0, 1), k = rnd(2, 3), pos = shuffle([...Array(per).keys()]).slice(0, k).sort(), books = Array(n).fill(null);
    pos.forEach(i => { books[r * per + i] = c; }); const others = BOOKC.filter(q => q !== c); for (let i = 0; i < n; i++) if (!books[i]) books[i] = others[rnd(0, others.length - 1)];
    const m = rnd(1, k); return { rows, books, want: [r * per + pos[m - 1]], clue: [{ c, n: m }] };
  }
  const books = Array(n).fill(0).map(() => BOOKC[rnd(0, 5)]), a = rnd(0, n - 1); let b = rnd(0, n - 1); while (b === a) b = rnd(0, n - 1);
  const cl = (j) => { const r = Math.floor(j / per), i = j % per, fromR = Math.random() < 0.5; return { top: r === 1, n: fromR ? per - i : i + 1, fromR }; };
  return { rows, books, want: [a, b], clue: [cl(a), cl(b)] };
}
export const clueText = (c) => (c.top != null ? T.book3(c.top, c.n, c.fromR) : c.n ? T.book2(c.c, c.n) : T.book1(c.c));
function step2(K) {
  const { ctx } = K, CS = SPOT.case;
  const S = { B: null, got: 0, q: null, cs: null, wig: {}, out: {}, swing: 0, glow: false, wrongs: 0, framed: false, fin: false };
  const save = () => K.cp({ B: S.B, got: S.got });
  const local = (i) => { let k = i, r = 0; while (k >= S.B.rows[r]) { k -= S.B.rows[r]; r++; } const n = S.B.rows[r]; return S.cs.bookAt(r, (k - (n - 1) / 2) * 0.34); };
  const bookW = (i, o) => { const p = local(i); return K.W(S.cs.pivot.position.x + p.x, p.y, S.cs.pivot.position.z + p.z, o); };
  const cur = () => S.B.clue[S.got], want = () => S.B.want[S.got];
  function chip() {
    const c = cur(); if (!c) return;
    strip({ key: 'book' + S.got + JSON.stringify(c), draw: (x, s) => {
      if (c.top == null && !c.n) { x.fillStyle = CSS[c.c]; x.fillRect(s * 0.38, s * 0.16, s * 0.24, s * 0.62); x.strokeStyle = '#2a1a0a'; x.lineWidth = 4; x.strokeRect(s * 0.38, s * 0.16, s * 0.24, s * 0.62); txt(x, '?', s * 0.5, s * 0.88, s * 0.14); return; }
      if (c.n && c.top == null) { const k = S.B.books.filter(q => q === c.c).length; for (let i = 0; i < k; i++) { const bx = s * (0.5 + (i - (k - 1) / 2) * 0.22) - s * 0.08; x.fillStyle = CSS[c.c]; x.fillRect(bx, s * 0.22, s * 0.16, s * 0.48); if (i === c.n - 1) { x.strokeStyle = '#e8a020'; x.lineWidth = 6; x.strokeRect(bx - 4, s * 0.22 - 4, s * 0.16 + 8, s * 0.48 + 8); } } txt(x, '→', s * 0.5, s * 0.86, s * 0.16); return; }
      for (let r = 0, per = S.B.rows[0]; r < 2; r++) for (let i = 0; i < per; i++) { const hit = (r === 1) === c.top && (c.fromR ? per - i : i + 1) === c.n, bx = s * (0.14 + (i + (4 - per) / 2) * 0.19), by = s * (r ? 0.12 : 0.52); x.fillStyle = hit ? '#e8a020' : '#a89070'; x.fillRect(bx, by, s * 0.14, s * 0.34); }
      txt(x, c.fromR ? '←' : '→', s * 0.5, s * 0.93, s * 0.1); } });
  }
  function pick(i) {
    if (ctx.step !== 1 || S.fin || !S.q) return; ctx.poke();
    if (i !== want()) { S.wig[i] = 0.8; K.sfx('boing'); S.wrongs++; ctx.wrong(T.bookNo); return; }
    S.out[i] = 0.001; K.sfx('clank'); S.got++; save();
    if (S.got < S.B.want.length) { K.say(T.bookOk + ' ' + clueText(cur()), 4); chip(); return; }
    S.fin = true; strip(null); K.later(700, () => { S.swing = 0.001; K.sfx('whoosh'); K.burst(K.W(CS.x, 1.4, CS.z + 0.6, K.v1), 0xffe07a, 22); K.say(T.s2done, 3.5); }); K.later(3600, () => K.done(1));
  }
  return {
    room: 'library',
    begin(resumed, cp) { S.B = cp && cp.B && Array.isArray(cp.B.books) && cp.B.rows.join() === ROWS(K.lv(), K.phone()).join() ? cp.B : makeBooks(K.lv(), K.phone()); S.got = cp ? Math.min(cp.got | 0, S.B.want.length - 1) : 0; S.fin = false; S.swing = 0; S.out = {}; S.wig = {}; save(); K.say(resumed ? T.back : T.s2in, 3.5); },
    enter(g) {
      S.cs = buildCase(); g.add(S.cs.pivot);
      S.q = cards(S.B.books.map((c, i) => ({ ...local(i), w: 0.34, h: 0.5, yaw: 0, flat: false, cell: CELL.book + BOOKC.indexOf(c) })), 'bjp-books', { order: 2 }); S.cs.pivot.add(S.q);
      for (let i = 0; i < S.got; i++) S.out[S.B.want[i]] = 1;
      g.add(cards([{ x: CS.x, y: 1.3, z: CS.z - 0.004, w: CS.w - 0.1, h: 2.6, yaw: 0, flat: false, cell: CELL.passage }], 'bjp-hole', { order: 1 }));
      K.col([{ type: 'box', x: CS.x, z: CS.z + 0.25, hw: CS.w / 2 + 0.1, hd: 0.3, angle: 0 }]); S.framed = false;
    },
    leave() { strip(null); S.q = null; S.cs = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 1) return; const t = performance.now() / 1000, U = S.q.userData;
      if (!S.framed) { S.framed = true; K.frame({ x: CS.x, z: CS.z, nx: 0, nz: 1, w: CS.w, sd: -1 }, { pad: { a: 0.35, b: 0.32, D: 3.1, pitch: 0.1, k: 0.3 }, phone: { a: 1.2, D: 3.3, pitch: 0.14 } }); chip(); K.later(900, () => K.say(clueText(cur()), 4)); }
      for (let i = 0; i < S.B.books.length; i++) {
        const w = S.wig[i] || 0, o = S.out[i] || 0; if (w > 0) S.wig[i] = w - dt; if (o > 0 && o < 1) S.out[i] = Math.min(1, o + dt * 2);
        U.pose(i, { rz: w > 0 ? Math.sin(t * 30) * 0.12 : o ? -0.18 * o : 0, dz: w > 0 ? Math.sin((0.8 - w) / 0.8 * Math.PI) * 0.12 : o * 0.14, s: S.glow && i === want() && !S.fin ? 1 + Math.abs(Math.sin(t * 3.3)) * 0.12 : 1 });
      }
      if (S.swing > 0) { S.swing = Math.min(1, S.swing + dt / 1.8); S.cs.pivot.rotation.y = -1.3 * (1 - Math.pow(1 - S.swing, 3)); }
      K.spell = null;
    },
    tap(x, y) { if (S.fin) return false; const i = K.pick(S.B.books.map((_, i) => bookW(i, K.v2.clone())), x, y, K.R() * 0.8); if (i < 0) return false; pick(i); return true; },
    glow(on) { S.glow = on; },
    goal(out) { return S.cs && !S.fin ? bookW(want(), out) : null; },
    line: () => (S.B && cur() ? clueText(cur()) : null),
    hint3: () => (S.B && cur() ? clueText(cur()) + ' ✨' : null),
    next() { if (S.fin) return false; pick(want()); return !S.fin; },
    fast() { strip(null); },
    pts: () => (S.cs ? S.B.books.map((_, i) => bookW(i)) : null),
    state: () => ({ s2: { rows: S.B && S.B.rows, books: S.B && S.B.books, want: S.B && S.B.want, got: S.got, clue: S.B && cur() ? clueText(cur()) : null, swing: +S.swing.toFixed(2), built: !!S.q, framed: S.framed, wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { bookW: (i) => (S.cs ? bookW(i, K.v1.clone()) : null) }),
  };
}
export const makeA = (K) => [step1(K), step2(K)];
