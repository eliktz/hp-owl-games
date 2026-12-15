// "החממה של פרופסור ספראוט", steps 3 and 4. 3 planting: one seedling at a time shows on top; tap the pot that fits it
// (level 1: by size; level 2: size and the colour tag; level 3: the seedling with n leaves goes in pot number n).
// 4 watering: every pot has a label with the pours it wants (a number / a sum / "twice 3", "5 less 1"); a tap on a pot is
// one pour (its blue counter shows them); the ✔ card checks: right pots are done, the others start again from zero.
import { T } from './adventure-big-herb-words.js';
import { CELL, HEX } from './adventure-big-herb-art.js';
import { mkBoard, mkStep, slots, shuffle, pickN, rnd, Y0 } from './adventure-big-herb-kit.js';

function planting(K) {
  const leafCell = (p) => CELL.seedling + (p.num ? p.num - 1 : 1);
  function setCur(S) {
    const p = S.d.pots[S.d.queue[S.d.at]], b = S.b; if (!p) { b.show('cur', false); b.show('ct', false); return; }
    b.cell('cur', leafCell(p)); b.scale('cur', p.num ? 1 : p.sz); b.pop('cur');
    if (p.c) { b.show('ct', true); b.tint('ct', HEX[p.c]); } else b.show('ct', false);
  }
  return mkStep(K, 2, {
    intro: T.s3in, how: () => T.plantHow, w: 2.6,
    make(lv) {
      let pots;
      if (lv === 1) pots = [0.6, 0.8, 1].map(sz => ({ sz }));
      else if (lv === 2) { const [a, b] = pickN(['red', 'yellow', 'blue', 'purple'], 2); pots = [{ sz: 0.65, c: a }, { sz: 0.65, c: b }, { sz: 1, c: a }, { sz: 1, c: b }]; }
      else pots = pickN([1, 2, 3, 4, 5, 6, 7, 8], 5).map(num => ({ sz: 0.85, num }));
      shuffle(pots); return { pots, queue: shuffle(pots.map((_, i) => i)), at: 0 };
    },
    valid: (cp) => Array.isArray(cp.pots) && Array.isArray(cp.queue) && cp.at >= 0 && cp.at < cp.queue.length,
    build(S, g) {
      const ph = K.phone(), n = S.d.pots.length, per = ph ? (n === 4 ? 2 : 3) : 5, rows = Math.ceil(n / per), yT = Y0 + 0.3 + (rows - 1) * 0.82, P = slots(n, per, 0, yT, ph ? 0.6 : 0.64, 0.82), items = [];
      S.d.pots.forEach((p, i) => {
        items.push({ id: 'p' + i, x: P[i].x, y: P[i].y, w: 0.52, h: 0.58, cell: CELL.tpot, tap: true, s: p.sz });
        if (p.c) items.push({ id: 'g' + i, x: P[i].x, y: P[i].y - 0.02, w: 0.3, h: 0.3, cell: CELL.tag, tint: HEX[p.c], s: p.sz, dz: 0.02 });
        if (p.num) items.push({ id: 'n' + i, x: P[i].x, y: P[i].y - 0.04, w: 0.26, h: 0.26, cell: CELL.num + p.num - 1, dz: 0.02 });
        items.push({ id: 'pl' + i, x: P[i].x, y: P[i].y + 0.3 * p.sz + 0.1, w: 0.36, h: 0.36, cell: leafCell(p), s: 0, dz: -0.02 });
      });
      const yc = yT + 0.86;
      items.push({ id: 'halo', x: 0, y: yc, w: 0.9, h: 0.9, cell: CELL.glow, dz: -0.02 }, { id: 'cur', x: 0, y: yc, w: 0.5, h: 0.5, cell: CELL.seedling + 1, dz: 0.02, fit: true }, { id: 'ct', x: 0.36, y: yc - 0.1, w: 0.3, h: 0.3, cell: CELL.tag, s: 0, dz: 0.03 });
      const b = mkBoard(K, g, items, 'bkh-plant'); S.b = b;
      S.d.queue.slice(0, S.d.at).forEach(i => { b.show('pl' + i, true, S.d.pots[i].sz); b.setTap('p' + i, false); });
      setCur(S); return b;
    },
    tap(S, id) {
      const d = S.d, i = +id.slice(1);
      if (i !== d.queue[d.at]) { S.bad(id, T.plantNo); return; }
      S.b.show('pl' + i, true, d.pots[i].sz); S.b.pop('pl' + i); S.b.setTap(id, false); d.at++; K.sfx('pop');
      if (d.at >= d.queue.length) { S.b.show('cur', false); S.b.show('ct', false); S.b.show('halo', false); S.win(T.s3done); return; }
      S.save(); setCur(S);
    },
    hintIds: (S) => ['p' + S.d.queue[S.d.at]],
    wrongId: (S) => 'p' + S.d.queue[S.d.queue.length - 1 === S.d.at ? 0 : S.d.at + 1],
    line: () => [T.plant1, T.plant2, T.plant3][K.lv() - 1] || T.plant1,
    state: (S) => ({ at: S.d.at, n: S.d.queue.length, pots: S.d.pots }),
  });
}

function watering(K) {
  function show(S, i) { const d = S.d, b = S.b; if (d.n[i] > 0) { b.cell('c' + i, CELL.num + d.n[i] - 1); b.show('c' + i, true); } else b.show('c' + i, false); }
  function lock(S, i) { S.b.tint('p' + i, 0xb4e89c); S.b.setTap('p' + i, false); S.b.show('sd' + i, true, 1.25); }
  return mkStep(K, 3, {
    intro: T.s4in, how: () => T.waterOk, w: 2.6,
    make(lv) {
      let need, lab;
      if (lv === 1) { need = shuffle([1, 2, 3]); lab = need.map(String); }
      else if (lv === 2) { need = []; lab = []; for (let i = 0; i < 4; i++) { const a = rnd(1, 3), b = rnd(1, 3); need.push(a + b); lab.push(a + ' + ' + b); } }
      else { need = []; lab = []; for (let i = 0; i < 4; i++) { if (i % 2 === 0) { const a = rnd(2, 4); need.push(a * 2); lab.push(T.dbl(a)); } else { const a = rnd(3, 8); need.push(a - 1); lab.push(T.less(a)); } } }
      return { need, lab, n: need.map(() => 0), done: need.map(() => false) };
    },
    valid: (cp) => Array.isArray(cp.need) && Array.isArray(cp.n) && Array.isArray(cp.done) && Array.isArray(cp.lab) && cp.done.some(x => !x),
    build(S, g) {
      const ph = K.phone(), n = S.d.need.length, per = ph ? (n === 4 ? 2 : 3) : 4, rows = Math.ceil(n / per), yT = Y0 + 0.3 + (rows - 1) * 1.12, P = slots(n, per, 0, yT, ph ? 0.72 : 0.74, 1.12), items = [];
      S.d.need.forEach((_, i) => {
        items.push({ id: 'p' + i, x: P[i].x, y: P[i].y, w: 0.5, h: 0.56, cell: CELL.tpot, tap: true });
        items.push({ id: 'sd' + i, x: P[i].x, y: P[i].y + 0.42, w: 0.34, h: 0.34, cell: CELL.seedling + 1, dz: -0.02 });
        items.push({ id: 'l' + i, x: P[i].x, y: P[i].y + 0.72, w: 0.56, h: 0.28, txt: i, dz: 0.01 });
        items.push({ id: 'c' + i, x: P[i].x, y: P[i].y - 0.04, w: 0.3, h: 0.3, cell: CELL.num, tint: 0x9ad0ff, s: 0, dz: 0.03 });
      });
      items.push({ id: 'ok', x: 0, y: yT + 1.16, w: 0.44, h: 0.44, cell: CELL.tick, tap: true });
      const b = mkBoard(K, g, items, 'bkh-water', S.d.lab); S.b = b;
      S.d.need.forEach((_, i) => { if (S.d.done[i]) { S.d.n[i] = S.d.need[i]; lock(S, i); } show(S, i); });
      return b;
    },
    tap(S, id) {
      const d = S.d;
      if (id !== 'ok') { const i = +id.slice(1); if (d.n[i] >= 9) { K.say(T.burp, 2); S.b.wig(id); return; } d.n[i]++; show(S, i); S.b.pop('c' + i); K.sfx('pop'); S.save(); return; }
      let bad = 0; d.need.forEach((v, i) => { if (d.done[i]) return; if (d.n[i] === v) { d.done[i] = true; lock(S, i); S.b.pop('p' + i); } else { bad++; d.n[i] = 0; show(S, i); S.b.wig('p' + i); } });
      if (!bad) { S.win(T.s4done); return; }
      S.save(); S.bad('ok', T.waterNo);
    },
    hintIds(S) { const d = S.d; if (d.need.some((v, i) => !d.done[i] && d.n[i] > v)) return ['ok']; const i = d.need.findIndex((v, k) => !d.done[k] && d.n[k] < v); return [i < 0 ? 'ok' : 'p' + i]; },
    wrongId: () => 'ok',
    line: () => [T.water1, T.water2, T.water3c][K.lv() - 1] || T.water1,
    state: (S) => ({ need: S.d.need, n: S.d.n, done: S.d.done, lab: S.d.lab }),
  });
}
export const makeB = (K) => [planting(K), watering(K)];
