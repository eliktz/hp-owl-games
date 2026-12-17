// "שיעור הלחשים", steps 3 and 4. 3 the cushions: one cushion at a time floats on top; tap the shelf it belongs on
// (level 1: by size; level 2: size and the colour tag; level 3: the cushion with n dots goes to shelf number n).
// 4 the book tower: books with numbers float over the desk; tap them from the biggest number to the smallest (level 1:
// three books 1..9; level 2: five books up to 20; level 3: five books with small sums). A wrong one wiggles and stays.
import { T } from './adventure-big-charm-words.js';
import { CELL, HEX } from './adventure-big-charm-art.js';
import { mkBoard, mkStep, slots, shuffle, pickN, rnd, Y0 } from './adventure-big-charm-kit.js';

function cushions(K) {
  function setCur(S) {
    const p = S.d.sh[S.d.queue[S.d.at]], b = S.b; if (!p) { for (const id of ['cur', 'ct', 'cd']) b.show(id, false); return; }
    b.scale('cur', p.sz); b.pop('cur');
    if (p.c) { b.show('ct', true); b.tint('ct', HEX[p.c]); } else b.show('ct', false);
    if (p.num) { b.cell('cd', CELL.dots + p.num - 1); b.show('cd', true); } else b.show('cd', false);
  }
  return mkStep(K, 2, {
    intro: T.s3in, how: () => T.cushHow, w: 2.6,
    make(lv) {
      let sh;
      if (lv === 1) sh = [0.6, 0.8, 1].map(sz => ({ sz }));
      else if (lv === 2) { const [a, b] = pickN(['red', 'yellow', 'blue', 'green'], 2); sh = [{ sz: 0.65, c: a }, { sz: 0.65, c: b }, { sz: 1, c: a }, { sz: 1, c: b }]; }
      else sh = pickN([1, 2, 3, 4, 5, 6], 5).map(num => ({ sz: 0.85, num }));
      shuffle(sh); return { sh, queue: shuffle(sh.map((_, i) => i)), at: 0 };
    },
    valid: (cp) => Array.isArray(cp.sh) && Array.isArray(cp.queue) && cp.at >= 0 && cp.at < cp.queue.length,
    build(S, g) {
      const ph = K.phone(), n = S.d.sh.length, per = ph ? (n === 4 ? 2 : 3) : 5, rows = Math.ceil(n / per), yT = Y0 + 0.3 + (rows - 1) * 0.74, P = slots(n, per, 0, yT, ph ? 0.6 : 0.66, 0.74), items = [];
      S.d.sh.forEach((p, i) => {
        items.push({ id: 'p' + i, x: P[i].x, y: P[i].y, w: 0.56, h: 0.5, cell: CELL.shelf, tap: true, s: p.sz });
        if (p.c) items.push({ id: 'g' + i, x: P[i].x, y: P[i].y - 0.2 * p.sz, w: 0.26, h: 0.26, cell: CELL.tag, tint: HEX[p.c], dz: 0.02 });
        if (p.num) items.push({ id: 'n' + i, x: P[i].x, y: P[i].y - 0.2, w: 0.24, h: 0.24, cell: CELL.num + p.num - 1, dz: 0.02 });
        items.push({ id: 'pl' + i, x: P[i].x, y: P[i].y + 0.22 * p.sz, w: 0.4, h: 0.4, cell: CELL.cushion, tint: HEX.purple, s: 0, dz: -0.02 });
      });
      const yc = yT + 0.8;
      items.push({ id: 'halo', x: 0, y: yc, w: 0.9, h: 0.9, cell: CELL.glow, dz: -0.02 }, { id: 'cur', x: 0, y: yc, w: 0.5, h: 0.5, cell: CELL.cushion, tint: HEX.purple, dz: 0.02, fit: true });
      items.push({ id: 'ct', x: 0.36, y: yc - 0.1, w: 0.28, h: 0.28, cell: CELL.tag, s: 0, dz: 0.03 }, { id: 'cd', x: 0, y: yc, w: 0.22, h: 0.22, cell: CELL.dots, s: 0, dz: 0.04 });
      const b = mkBoard(K, g, items, 'blc-cush'); S.b = b;
      S.d.queue.slice(0, S.d.at).forEach(i => { b.show('pl' + i, true, S.d.sh[i].sz); b.setTap('p' + i, false); });
      setCur(S); return b;
    },
    tap(S, id) {
      const d = S.d, i = +id.slice(1);
      if (i !== d.queue[d.at]) { S.bad(id, T.cushNo); return; }
      S.b.show('pl' + i, true, d.sh[i].sz); S.b.pop('pl' + i); S.b.setTap(id, false); d.at++; K.sfx('pop');
      if (d.at >= d.queue.length) { for (const q of ['cur', 'ct', 'cd', 'halo']) S.b.show(q, false); S.win(T.s3done); return; }
      S.save(); setCur(S);
    },
    hintIds: (S) => ['p' + S.d.queue[S.d.at]],
    wrongId: (S) => (S.d.at >= S.d.queue.length - 1 ? null : 'p' + S.d.queue[S.d.at + 1]),
    line: () => [T.cush1, T.cush2, T.cush3][K.lv() - 1] || T.cush1,
    state: (S) => ({ at: S.d.at, n: S.d.queue.length, sh: S.d.sh }),
  });
}

function books(K) {
  const left = (S) => S.d.v.map((_, i) => i).filter(i => !S.d.order.includes(i));
  const top = (S) => left(S).sort((a, b) => S.d.v[b] - S.d.v[a])[0];
  return mkStep(K, 3, {
    intro: T.s4in, how: () => T.bookHow, w: 2.8,
    make(lv) {
      let v, lab;
      if (lv === 1) { v = pickN([1, 2, 3, 4, 5, 6, 7, 8, 9], 3); lab = v.map(String); }
      else if (lv === 2) { v = pickN(Array.from({ length: 20 }, (_, i) => i + 1), 5); lab = v.map(String); }
      else { v = []; lab = []; for (let t = 0; v.length < 5 && t < 200; t++) { const a = rnd(2, 9), b = rnd(1, 9); if (v.includes(a + b)) continue; v.push(a + b); lab.push(a + ' + ' + b); } }
      return { v, lab, cols: pickN(['red', 'blue', 'green', 'purple', 'orange', 'yellow'], v.length), order: [] };
    },
    valid: (cp) => Array.isArray(cp.v) && Array.isArray(cp.lab) && Array.isArray(cp.cols) && Array.isArray(cp.order) && cp.order.length < cp.v.length,
    build(S, g) {
      const ph = K.phone(), d = S.d, n = d.v.length, per = ph ? 3 : 5, rows = Math.ceil(n / per), P = slots(n, per, 0, Y0 + 0.4 + (rows - 1) * 0.62, ph ? 0.54 : 0.62, 0.62), items = [];
      d.v.forEach((_, i) => { items.push({ id: 'b' + i, x: P[i].x, y: P[i].y, w: 0.5, h: 0.5, cell: CELL.book, tint: HEX[d.cols[i]], tap: true }, { id: 't' + i, x: P[i].x + 0.03, y: P[i].y + 0.02, w: 0.36, h: 0.18, txt: i, dz: 0.02 }, { id: 'k' + i, x: P[i].x + 0.17, y: P[i].y - 0.17, w: 0.2, h: 0.2, cell: CELL.tick, s: 0, dz: 0.03 }); });
      const b = mkBoard(K, g, items, 'blc-books', d.lab); S.b = b;
      d.order.forEach(i => { b.show('k' + i, true); b.setTap('b' + i, false); });
      return b;
    },
    tap(S, id) {
      const d = S.d, i = +id.slice(1);
      if (i !== top(S)) { S.bad(id, T.bookNo); return; }
      d.order.push(i); S.b.show('k' + i, true); S.b.pop(id); S.b.setTap(id, false); K.sfx('pop');
      if (d.order.length >= d.v.length) { S.win(T.s4done); return; }
      S.save();
    },
    hintIds: (S) => [top(S)].filter(i => i != null).map(i => 'b' + i),
    wrongId: (S) => { const ok = top(S), i = left(S).find(k => k !== ok); return i == null ? null : 'b' + i; },
    line: () => (K.lv() === 3 ? T.book3 : T.book1),
    state: (S) => ({ v: S.d.v, lab: S.d.lab, order: S.d.order }),
  });
}
export const makeB = (K) => [cushions(K), books(K)];
