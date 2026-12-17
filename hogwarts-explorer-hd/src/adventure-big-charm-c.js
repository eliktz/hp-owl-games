// "שיעור הלחשים", steps 5 and 6. 5 the hoops: three coloured hoops float over the desk and the work card shows an
// order; tap the hoops in that order and the little feather flies through them (level 1: three; level 2: four; level 3:
// the card shows the start of a pattern and the child continues it for four hoops). 6 the odd one out: four things
// float in a row; tap the one that does not belong, three rounds (level 1: one has another colour; level 2: one is
// another kind of thing; level 3: even and odd numbers, or one of another size). A wrong one wiggles and stays.
import { T } from './adventure-big-charm-words.js';
import { CELL, HEX, CSS } from './adventure-big-charm-art.js';
import { mkBoard, mkStep, slots, shuffle, pickN, rnd, Y0 } from './adventure-big-charm-kit.js';

function hoops(K) {
  return mkStep(K, 4, {
    intro: T.s5in, how: () => T.hoopHow, w: 2.6,
    make(lv) {
      const cols = pickN(['red', 'yellow', 'blue', 'green', 'purple'], 3); let seq, shown = 0;
      if (lv === 1) seq = shuffle([0, 1, 2]);
      else if (lv === 2) { seq = [rnd(0, 2)]; while (seq.length < 4) { const k = rnd(0, 2); if (k !== seq[seq.length - 1]) seq.push(k); } }
      else { const u = [[0, 1], [0, 1, 1], [0, 0, 1], [0, 1, 2]][rnd(0, 3)]; shown = u.length * 2; seq = []; for (let i = 0; i < shown + 4; i++) seq.push(u[i % u.length]); }
      return { cols, seq, shown, at: shown };
    },
    valid: (cp) => Array.isArray(cp.cols) && Array.isArray(cp.seq) && cp.at >= 0 && cp.at < cp.seq.length,
    build(S, g) {
      const ph = K.phone(), dx = ph ? 0.6 : 0.8, items = [];
      S.d.cols.forEach((c, k) => items.push({ id: 'h' + k, x: (k - 1) * dx, y: Y0 + 0.5, w: 0.56, h: 0.56, cell: CELL.hoop, tint: HEX[c], tap: true }));
      items.push({ id: 'fl', x: -dx - 0.5, y: Y0 + 0.5, w: 0.3, h: 0.3, cell: CELL.quill, dz: 0.03 });
      const b = mkBoard(K, g, items, 'blc-hoops'); S.b = b; return b;
    },
    tap(S, id) {
      const d = S.d, k = +id.slice(1);
      if (k !== d.seq[d.at]) { S.bad(id, T.hoopNo); return; }
      d.at++; S.b.pop(id); S.b.move('fl', S.b.at(id) ? (k - 1) * (K.phone() ? 0.6 : 0.8) : null, null); S.b.pop('fl'); K.sfx('pop');
      if (d.at >= d.seq.length) { S.win(T.s5done); return; }
      S.save();
    },
    hintIds: (S) => ['h' + S.d.seq[S.d.at]],
    wrongId: (S) => 'h' + ((S.d.seq[S.d.at] + 1) % 3),
    line: () => (K.lv() === 3 ? T.hoop3 : T.hoopHow),
    chip(S) {
      const d = S.d, l3 = d.shown > 0, upto = l3 ? d.at : d.seq.length;
      return { key: 'h5' + d.at, title: T.hoopT, rtl: true, icons: d.seq.slice(0, upto).map((k, i) => ({ cell: CELL.hoop, tint: CSS[d.cols[k]], n: i + 1, done: !l3 && i < d.at })), lines: l3 ? ['? '.repeat(d.seq.length - d.at).trim()] : [] };
    },
    state: (S) => ({ seq: S.d.seq, at: S.d.at, shown: S.d.shown }),
  });
}

const THINGS = [CELL.feather, CELL.cushion, CELL.book, CELL.cup, CELL.hat, CELL.candle], CN = ['red', 'yellow', 'blue', 'green', 'purple', 'orange'];
function round(lv, r) {
  const odd = rnd(0, 3); let it, rule;
  if (lv === 1) { const k = THINGS[rnd(0, 5)], [a, b] = pickN(CN, 2); it = [0, 1, 2, 3].map(i => ({ cell: k, tint: HEX[i === odd ? b : a], s: 1 })); rule = 1; }
  else if (lv === 2) { const [k, o] = pickN(THINGS, 2), cs = pickN(CN, 4); it = [0, 1, 2, 3].map(i => ({ cell: i === odd ? o : k, tint: HEX[cs[i]], s: 1 })); rule = 2; }
  else if (r % 2 === 0) { const ev = pickN([2, 4, 6, 8], 3), od = pickN([1, 3, 5, 7, 9], 3), flip = rnd(0, 1), main = flip ? od : ev, other = flip ? ev : od; let m = 0; it = [0, 1, 2, 3].map(i => ({ cell: CELL.num + (i === odd ? other[0] : main[m++]) - 1, tint: 0xffffff, s: 1 })); rule = 3; }
  else { const k = THINGS[rnd(0, 5)], cs = pickN(CN, 4), flip = rnd(0, 1); it = [0, 1, 2, 3].map(i => ({ cell: k, tint: HEX[cs[i]], s: (i === odd) === !!flip ? 1 : 0.6 })); rule = 4; }
  return { it, odd, rule };
}
function oddOne(K) {
  function show(S) { const r = S.d.rounds[S.d.at]; if (!r) return; r.it.forEach((q, i) => { S.b.cell('o' + i, q.cell); S.b.tint('o' + i, q.tint); S.b.scale('o' + i, q.s); S.b.pop('o' + i); }); S.busy = false; }
  return mkStep(K, 5, {
    intro: T.s6in, how: () => T.oddHow, w: 2.6,
    make: (lv) => ({ rounds: [0, 1, 2].map(r => round(lv, r)), at: 0 }),
    valid: (cp) => Array.isArray(cp.rounds) && cp.rounds.length === 3 && cp.at >= 0 && cp.at < 3 && cp.rounds.every(r => r && Array.isArray(r.it) && r.it.length === 4),
    build(S, g) {
      const ph = K.phone(), P = slots(4, ph ? 2 : 4, 0, Y0 + 0.42 + (ph ? 0.7 : 0), ph ? 0.72 : 0.72, 0.7), items = [];
      for (let i = 0; i < 4; i++) items.push({ id: 'o' + i, x: P[i].x, y: P[i].y, w: 0.52, h: 0.52, cell: CELL.feather, tap: true });
      const b = mkBoard(K, g, items, 'blc-odd'); S.b = b; show(S); return b;
    },
    tap(S, id) {
      const d = S.d, i = +id.slice(1), r = d.rounds[d.at]; if (S.busy || !r) return;
      if (i !== r.odd) { S.bad(id, T.oddNo); return; }
      S.b.pop(id); K.sfx('pop'); K.burst(S.b.at(id), 0xfff0a0, 10); d.at++;
      if (d.at >= 3) { S.win(T.s6done); return; }
      S.save(); S.busy = true; K.say(T.oddOk, 1.6); K.later(1000, () => { if (S.b && !S.fin) { show(S); S.chip(); } });
    },
    hintIds: (S) => (S.busy || !S.d.rounds[S.d.at] ? [] : ['o' + S.d.rounds[S.d.at].odd]),
    wrongId: (S) => (S.busy || !S.d.rounds[S.d.at] ? null : 'o' + ((S.d.rounds[S.d.at].odd + 1) % 4)),
    line: (S) => { const r = S.d.rounds[S.d.at]; return r ? [T.odd1, T.odd2, T.odd3a, T.odd3b][r.rule - 1] : T.oddHow; },
    chip: (S) => ({ key: 'o6' + S.d.at, lines: [T.roundOf(Math.min(3, S.d.at + 1))] }),
    state: (S) => ({ at: S.d.at, busy: !!S.busy, rule: S.d.rounds[S.d.at] ? S.d.rounds[S.d.at].rule : 0 }),
  });
}
export const makeC = (K) => [hoops(K), oddOne(K)];
