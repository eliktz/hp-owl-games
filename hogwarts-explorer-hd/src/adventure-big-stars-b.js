// "לילה במגדל האסטרונומיה", steps 3 and 4. 3 new stars for the chart: one star at a time shows on top; tap the chart
// box it belongs in (level 1: three boxes by colour; level 2: four boxes by size and colour; level 3: a star with n
// points goes to box n). A wrong box wiggles and the star waits. 4 joining the stars: numbered stars hang in the sky;
// tap them from the smallest number up and a line joins each to the one before (level 1: 5 stars 1..5; level 2: 6 stars
// up to 12; level 3: 6 stars up to 20). A star tapped too early wiggles.
import { T } from './adventure-big-stars-words.js';
import { CELL, HEX } from './adventure-big-stars-art.js';
import { mkBoard, mkStep, slots, shuffle, pickN, Y0 } from './adventure-big-stars-kit.js';

function boxes(K) {
  function setCur(S) {
    const p = S.d.sh[S.d.queue[S.d.at]], b = S.b; if (!p) { b.show('cur', false); return; }
    b.cell('cur', p.num ? CELL.pts + p.num - 3 : CELL.star); b.tint('cur', p.num ? 0xffffff : HEX[p.c]); b.scale('cur', p.sz); b.pop('cur');
  }
  return mkStep(K, 2, {
    intro: T.s3in, how: () => T.boxHow, w: 2.6,
    make(lv) {
      let sh;
      if (lv === 1) sh = pickN(['red', 'yellow', 'blue', 'green', 'pink'], 3).map(c => ({ sz: 0.9, c }));
      else if (lv === 2) { const [a, b] = pickN(['red', 'yellow', 'blue', 'green'], 2); sh = [{ sz: 0.6, c: a }, { sz: 0.6, c: b }, { sz: 1, c: a }, { sz: 1, c: b }]; }
      else sh = pickN([3, 4, 5, 6, 7, 8], 5).map(num => ({ sz: 0.9, num }));
      shuffle(sh); return { sh, queue: shuffle(sh.map((_, i) => i)), at: 0 };
    },
    valid: (cp) => Array.isArray(cp.sh) && Array.isArray(cp.queue) && cp.at >= 0 && cp.at < cp.queue.length,
    build(S, g) {
      const ph = K.phone(), n = S.d.sh.length, per = ph ? (n === 4 ? 2 : 3) : 5, rows = Math.ceil(n / per), yT = Y0 + 0.36 + (rows - 1) * 0.74, P = slots(n, per, 0, yT, ph ? 0.6 : 0.68, 0.74), items = [];
      S.d.sh.forEach((p, i) => {
        const bs = p.num ? 1 : p.sz < 0.8 ? 0.72 : 1;
        items.push({ id: 'p' + i, x: P[i].x, y: P[i].y, w: 0.58, h: 0.58, cell: CELL.box, tap: true, s: bs });
        if (p.c) items.push({ id: 'g' + i, x: P[i].x - 0.2 * bs, y: P[i].y + 0.17 * bs, w: 0.22, h: 0.22, cell: CELL.tag, tint: HEX[p.c], dz: 0.02 });
        if (p.num) items.push({ id: 'n' + i, x: P[i].x - 0.19, y: P[i].y + 0.16, w: 0.24, h: 0.24, cell: CELL.num + p.num - 1, dz: 0.02 });
        items.push({ id: 'pl' + i, x: P[i].x + 0.03, y: P[i].y - 0.03, w: 0.36, h: 0.36, cell: p.num ? CELL.pts + p.num - 3 : CELL.star, tint: p.num ? 0xffffff : HEX[p.c], s: 0, dz: 0.03 });
      });
      const yc = yT + (ph ? 0.6 : 0.82), cw = ph ? 0.42 : 0.5;   // (phones: the waiting star stays below the hint bubble)
      items.push({ id: 'halo', x: 0, y: yc, w: cw * 1.7, h: cw * 1.7, cell: CELL.glow, dz: -0.02 }, { id: 'cur', x: 0, y: yc, w: cw, h: cw, cell: CELL.star, dz: 0.02, fit: true });
      const b = mkBoard(K, g, items, 'bsk-boxes'); S.b = b;
      S.d.queue.slice(0, S.d.at).forEach(i => { b.show('pl' + i, true, S.d.sh[i].sz); b.setTap('p' + i, false); });
      setCur(S); return b;
    },
    tap(S, id) {
      const d = S.d, i = +id.slice(1);
      if (i !== d.queue[d.at]) { S.bad(id, T.boxNo); return; }
      S.b.show('pl' + i, true, d.sh[i].sz); S.b.pop('pl' + i); S.b.setTap(id, false); d.at++; K.sfx('pop');
      if (d.at >= d.queue.length) { for (const q of ['cur', 'halo']) S.b.show(q, false); S.win(T.s3done); return; }
      S.save(); setCur(S);
    },
    hintIds: (S) => ['p' + S.d.queue[S.d.at]],
    wrongId: (S) => (S.d.at >= S.d.queue.length - 1 ? null : 'p' + S.d.queue[S.d.at + 1]),
    line: () => [T.box1, T.box2, T.box3][K.lv() - 1] || T.box1,
    state: (S) => ({ at: S.d.at, n: S.d.queue.length, sh: S.d.sh }),
  });
}

function join(K) {
  const left = (S) => S.d.v.map((_, i) => i).filter(i => !S.d.order.includes(i));
  const low = (S) => left(S).sort((a, b) => S.d.v[a] - S.d.v[b])[0];
  const line = (S, k) => { S.b.show('ln' + k, true); S.b.turn('ln' + k, S.rz[k]); };
  return mkStep(K, 3, {
    intro: T.s4in, how: () => T.joinHow, w: 3.3,
    make(lv) {
      const v = lv === 1 ? shuffle([1, 2, 3, 4, 5]) : pickN(Array.from({ length: lv === 2 ? 12 : 20 }, (_, i) => i + 1), 6);
      return { v, lab: v.map(String), order: [] };
    },
    valid: (cp) => Array.isArray(cp.v) && Array.isArray(cp.lab) && Array.isArray(cp.order) && cp.order.length < cp.v.length,
    build(S, g) {
      const ph = K.phone(), d = S.d, n = d.v.length, per = ph ? 3 : n === 5 ? 5 : 3, rows = Math.ceil(n / per), dx = ph ? 0.56 : per === 5 ? 0.66 : 0.9, P = slots(n, per, 0, Y0 + 0.42 + (rows - 1) * 0.66, dx, 0.66), items = [];
      P.forEach((p, i) => { p.y += rows === 1 ? (i % 2 ? 0.2 : -0.04) : (i % 2 ? 0.07 : -0.07); });
      const asc = d.v.map((_, i) => i).sort((a, b) => d.v[a] - d.v[b]); S.rz = [];
      for (let k = 0; k < n - 1; k++) { const a = P[asc[k]], c = P[asc[k + 1]]; S.rz.push(Math.atan2(c.y - a.y, c.x - a.x)); items.push({ id: 'ln' + k, x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, w: Math.hypot(c.x - a.x, c.y - a.y), h: 0.075, cell: CELL.line, tint: 0xfff2b0, s: 0, dz: -0.02 }); }
      d.v.forEach((_, i) => { items.push({ id: 'b' + i, x: P[i].x, y: P[i].y, w: 0.5, h: 0.5, cell: CELL.star, tint: HEX.yellow, tap: true }, { id: 't' + i, x: P[i].x, y: P[i].y - 0.01, w: ph ? 0.42 : 0.3, h: ph ? 0.21 : 0.15, txt: i, dz: 0.02 }, { id: 'k' + i, x: P[i].x + 0.18, y: P[i].y - 0.18, w: 0.18, h: 0.18, cell: CELL.tick, s: 0, dz: 0.03 }); });
      const b = mkBoard(K, g, items, 'bsk-join', d.lab); S.b = b;
      d.order.forEach((i, k) => { b.show('k' + i, true); b.setTap('b' + i, false); if (k > 0) line(S, k - 1); });
      return b;
    },
    tap(S, id) {
      const d = S.d, i = +id.slice(1);
      if (i !== low(S)) { S.bad(id, T.joinNo); return; }
      d.order.push(i); S.b.show('k' + i, true); S.b.pop(id); S.b.setTap(id, false); K.sfx('pop'); if (d.order.length > 1) line(S, d.order.length - 2);
      if (d.order.length >= d.v.length) { S.win(T.s4done); return; }
      S.save();
    },
    hintIds: (S) => [low(S)].filter(i => i != null).map(i => 'b' + i),
    wrongId: (S) => { const ok = low(S), i = left(S).find(k => k !== ok); return i == null ? null : 'b' + i; },
    line: () => T.join1,
    state: (S) => ({ v: S.d.v, lab: S.d.lab, order: S.d.order }),
  });
}
export const makeB = (K) => [boxes(K), join(K)];
