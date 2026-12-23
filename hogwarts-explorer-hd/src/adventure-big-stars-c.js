// "לילה במגדל האסטרונומיה", steps 5 and 6. 5 the star chart's order: a moon, a star and a planet hang over the wall;
// tap them in the order on the work card (level 1: 3 shown; level 2: 4 shown; level 3: a pattern is shown twice and the
// child continues it for 4). The little star hops to each right one. 6 the twin picture: one star picture shows on top;
// tap its twin among three, three rounds (level 1: the very same; level 2: the twin has another colour and size;
// level 3: the top picture lies on its side). A wrong picture wiggles and stays.
import { T } from './adventure-big-stars-words.js';
import { CELL, HEX } from './adventure-big-stars-art.js';
import { mkBoard, mkStep, shuffle, pickN, rnd, Y0 } from './adventure-big-stars-kit.js';

const SKY = [[CELL.moon, 0xf4f0dc, '#f4f0dc'], [CELL.star, HEX.yellow, '#f2c62a'], [CELL.planet, HEX.orange, '#f08a2a']];
function order(K) {
  return mkStep(K, 4, {
    intro: T.s5in, how: () => T.seqHow, w: 2.6,
    make(lv) {
      let seq, shown = 0;
      if (lv === 1) seq = shuffle([0, 1, 2]);
      else if (lv === 2) { seq = [rnd(0, 2)]; while (seq.length < 4) { const k = rnd(0, 2); if (k !== seq[seq.length - 1]) seq.push(k); } }
      else { const u = [[0, 1], [0, 1, 1], [0, 0, 1], [0, 1, 2]][rnd(0, 3)], m = shuffle([0, 1, 2]); shown = u.length * 2; seq = []; for (let i = 0; i < shown + 4; i++) seq.push(m[u[i % u.length]]); }
      return { seq, shown, at: shown };
    },
    valid: (cp) => Array.isArray(cp.seq) && cp.at >= 0 && cp.at < cp.seq.length,
    build(S, g) {
      const ph = K.phone(), dx = ph ? 0.6 : 0.8, items = [];
      SKY.forEach((c, k) => items.push({ id: 'h' + k, x: (k - 1) * dx, y: Y0 + 0.5, w: 0.56, h: 0.56, cell: c[0], tint: c[1], tap: true }));
      items.push({ id: 'fl', x: -dx - 0.5, y: Y0 + 0.5, w: 0.3, h: 0.3, cell: CELL.mate, dz: 0.03 });
      const b = mkBoard(K, g, items, 'bsk-order'); S.b = b; return b;
    },
    tap(S, id) {
      const d = S.d, k = +id.slice(1);
      if (k !== d.seq[d.at]) { S.bad(id, T.seqNo); return; }
      d.at++; S.b.pop(id); S.b.move('fl', (k - 1) * (K.phone() ? 0.6 : 0.8) + 0.2, Y0 + 0.86); S.b.pop('fl'); K.sfx('pop');
      if (d.at >= d.seq.length) { S.win(T.s5done); return; }
      S.save();
    },
    hintIds: (S) => ['h' + S.d.seq[S.d.at]],
    wrongId: (S) => 'h' + ((S.d.seq[S.d.at] + 1) % 3),
    line: () => (K.lv() === 3 ? T.seq3 : T.seqHow),
    chip(S) {
      const d = S.d, l3 = d.shown > 0, upto = l3 ? d.at : d.seq.length;
      return { key: 'h5' + d.at, title: T.seqT, rtl: true, icons: d.seq.slice(0, upto).map((k, i) => ({ cell: SKY[k][0], tint: SKY[k][2], n: i + 1, done: !l3 && i < d.at })), lines: l3 ? ['? '.repeat(d.seq.length - d.at).trim()] : [] };
    },
    state: (S) => ({ seq: S.d.seq, at: S.d.at, shown: S.d.shown }),
  });
}

const PALE = [0xffffff, 0xffc8c8, 0xc8ffc8, 0xfff0a8, 0xe0c8ff];
function round(lv) {
  const pics = pickN([0, 1, 2, 3, 4, 5], 3), odd = rnd(0, 2), tints = lv === 2 ? pickN(PALE.slice(1), 3) : [PALE[0], PALE[0], PALE[0]];
  return { pics, odd, tints, sc: lv === 2 ? shuffle([0.8, 0.9, 1]) : [1, 1, 1], rule: lv };
}
function twin(K) {
  function show(S) {
    const r = S.d.rounds[S.d.at], b = S.b; if (!r) return;
    r.pics.forEach((p, i) => { b.cell('o' + i, CELL.pic + p); b.tint('o' + i, r.tints[i]); b.scale('o' + i, r.sc[i]); b.pop('o' + i); });
    b.cell('top', CELL.pic + r.pics[r.odd]); b.tint('top', r.rule === 2 ? 0xbfd8ff : 0xffffff); b.turn('top', r.rule === 3 ? Math.PI / 2 : 0); b.pop('top'); S.busy = false;
  }
  return mkStep(K, 5, {
    intro: T.s6in, how: () => T.twinHow, w: 2.6,
    make: (lv) => ({ rounds: [0, 1, 2].map(() => round(lv)), at: 0 }),
    valid: (cp) => Array.isArray(cp.rounds) && cp.rounds.length === 3 && cp.at >= 0 && cp.at < 3 && cp.rounds.every(r => r && Array.isArray(r.pics) && r.pics.length === 3),
    build(S, g) {
      const ph = K.phone(), dx = ph ? 0.6 : 0.8, items = [];
      items.push({ id: 'halo', x: 0, y: Y0 + 1.3, w: 1.1, h: 1.1, cell: CELL.glow, dz: -0.03 }, { id: 'top', x: 0, y: Y0 + 1.3, w: 0.66, h: 0.66, cell: CELL.pic, fit: true });
      for (let i = 0; i < 3; i++) items.push({ id: 'o' + i, x: (i - 1) * dx, y: Y0 + 0.44, w: 0.56, h: 0.56, cell: CELL.pic, tap: true });
      const b = mkBoard(K, g, items, 'bsk-twin'); S.b = b; show(S); return b;
    },
    tap(S, id) {
      const d = S.d, i = +id.slice(1), r = d.rounds[d.at]; if (S.busy || !r) return;
      if (i !== r.odd) { S.bad(id, T.twinNo); return; }
      S.b.pop(id); S.b.pop('top'); K.sfx('pop'); K.burst(S.b.at(id), 0xfff0a0, 10); d.at++;
      if (d.at >= 3) { S.win(T.s6done); return; }
      S.save(); S.busy = true; K.say(T.twinOk, 1.6); K.later(1000, () => { if (S.b && !S.fin) { show(S); S.chip(); } });
    },
    hintIds: (S) => (S.busy || !S.d.rounds[S.d.at] ? [] : ['o' + S.d.rounds[S.d.at].odd]),
    wrongId: (S) => (S.busy || !S.d.rounds[S.d.at] ? null : 'o' + ((S.d.rounds[S.d.at].odd + 1) % 3)),
    line: () => [T.twin1, T.twin2, T.twin3][K.lv() - 1] || T.twin1,
    chip: (S) => ({ key: 'o6' + S.d.at, lines: [T.roundOf(Math.min(3, S.d.at + 1))] }),
    state: (S) => ({ at: S.d.at, busy: !!S.busy, rule: S.d.rounds[S.d.at] ? S.d.rounds[S.d.at].rule : 0 }),
  });
}
export const makeC = (K) => [order(K), twin(K)];
