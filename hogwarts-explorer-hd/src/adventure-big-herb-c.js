// "החממה של פרופסור ספראוט", steps 5 and 6. 5 the shutters: a row of roof shutters, each with a pull cord, over a row of
// little plants; the plant with the ☀ card wants sun: pull the cord whose beam lands on it (level 1: straight down;
// level 2: one place to the right; level 3: the side changes after every plant). A wrong cord lights another place.
// 6 the buds: a row of flowers in a repeating colour pattern with blank places; tap the colour button of the next blank.
import { T } from './adventure-big-herb-words.js';
import { CELL, HEX } from './adventure-big-herb-art.js';
import { mkBoard, mkStep, shuffle, pickN, rnd, Y0 } from './adventure-big-herb-kit.js';

function shutters(K) {
  const X = (S, j) => (j - (S.d.N - 1) / 2) * S.dx;
  function mark(S) { const r = S.d.rounds[S.d.at]; if (!r) { S.b.show('sun', false); return; } S.b.move('sun', X(S, r.t), null); S.b.show('sun', true); S.b.pop('sun'); }
  function beam(S, j, land) { const b = S.b, x0 = X(S, j), x1 = X(S, Math.max(-1, Math.min(S.d.N, land))); b.move('beam', (x0 + x1) / 2, null); b.turn('beam', Math.atan2(x1 - x0, 1.5)); b.show('beam', true); S.bt = 1.3; }
  return mkStep(K, 4, {
    intro: T.s5in, how: () => T.sunHow, w: 2.8,
    make(lv) {
      const N = lv === 1 || K.phone() ? 3 : lv === 2 ? 4 : 5, slant = lv === 1 ? [0, 0] : lv === 2 ? [1, 1] : [1, -1, 1]; let rounds = [];   // (phones: three cords, a finger apart)
      for (let tr = 0; tr < 40; tr++) {
        rounds = []; const used = [];
        for (const s of slant) { const ok = []; for (let t = 0; t < N; t++) if (t - s >= 0 && t - s < N && !used.includes(t)) ok.push(t); if (!ok.length) break; const t = ok[rnd(0, ok.length - 1)]; used.push(t); rounds.push({ t, s }); }
        if (rounds.length === slant.length) break;
      }
      return { N, rounds, at: 0 };
    },
    valid: (cp) => cp.N >= 3 && Array.isArray(cp.rounds) && cp.at >= 0 && cp.at < cp.rounds.length,
    build(S, g) {
      const ph = K.phone(), N = S.d.N, items = []; S.dx = ph ? 0.5 : 0.58; S.bt = 0;
      for (let j = 0; j < N; j++) {
        items.push({ id: 'sh' + j, x: X(S, j), y: Y0 + 2.0, w: 0.46, h: 0.4, cell: CELL.shutter, fit: j === 0 });
        items.push({ id: 'k' + j, x: X(S, j), y: Y0 + 1.52, w: 0.3, h: 0.44, cell: CELL.handle, tap: true });
        items.push({ id: 'pl' + j, x: X(S, j), y: Y0 + 0.24, w: 0.4, h: 0.4, cell: CELL.seedling + 1 + (j % 2), fit: j === 0 });
      }
      items.push({ id: 'beam', x: 0, y: Y0 + 1.1, w: 0.46, h: 1.6, cell: CELL.glow, s: 0, dz: -0.03 }, { id: 'sun', x: 0, y: Y0 + 0.7, w: 0.3, h: 0.3, cell: CELL.sun, dz: 0.02 });
      const b = mkBoard(K, g, items, 'bkh-sun'); S.b = b;
      S.d.rounds.slice(0, S.d.at).forEach(r => b.scale('pl' + r.t, 1.4)); mark(S); return b;
    },
    tap(S, id) {
      const d = S.d, j = +id.slice(1), r = d.rounds[d.at], land = j + r.s; beam(S, j, land);
      if (land !== r.t) { S.bad(id, T.sunNo); return; }
      S.b.scale('pl' + r.t, 1.4); S.b.pop('pl' + r.t); S.b.pop(id); K.sfx('pop'); d.at++;
      if (d.at >= d.rounds.length) { S.b.show('sun', false); S.win(T.s5done); return; }
      S.save(); K.say(T.sunOk, 1.6); const st = d.at; K.later(1300, () => { if (S.b && S.d.at === st) { mark(S); S.chip(); if (K.lv() === 3) K.say(S.d.rounds[st].s > 0 ? T.sunR : T.sunLt, 3); } });
    },
    tick(S, dt) { if (S.bt > 0) { S.bt -= dt; if (S.bt <= 0 && S.b) S.b.show('beam', false); } },
    hintIds: (S) => { const r = S.d.rounds[S.d.at]; return r ? ['k' + (r.t - r.s)] : []; },
    wrongId: (S) => { const r = S.d.rounds[S.d.at], ok = r.t - r.s; return 'k' + (ok === 0 ? 1 : 0); },
    line: (S) => { const r = S.d.rounds[S.d.at]; return !r || r.s === 0 ? T.sun1 : r.s > 0 ? T.sunR : T.sunLt; },
    state: (S) => ({ N: S.d.N, rounds: S.d.rounds, at: S.d.at, beam: S.bt > 0 }),
  });
}

function buds(K) {
  function halo(S) { const i = S.d.miss[S.d.at]; if (i == null) { S.b.show('halo', false); return; } S.b.move('halo', S.bx(i), null); }
  return mkStep(K, 5, {
    intro: T.s6in, how: () => T.budHow, w: 2.8,
    make(lv) {
      const [A, B, C] = pickN(['red', 'yellow', 'blue', 'purple', 'pink', 'orange'], 3);
      const unit = lv === 1 ? [A, B] : [[A, B, B], [A, B, C], [A, A, B]][rnd(0, lv === 2 ? 1 : 2)], len = lv === 1 ? 6 : 8;
      const seq = []; for (let i = 0; i < len; i++) seq.push(unit[i % unit.length]);
      return { seq, miss: lv === 1 ? [4, 5] : lv === 2 ? [5, 6, 7] : [rnd(3, 4), 6, 7], at: 0, cols: shuffle([A, B, C]) };
    },
    valid: (cp) => Array.isArray(cp.seq) && Array.isArray(cp.miss) && Array.isArray(cp.cols) && cp.at >= 0 && cp.at < cp.miss.length,
    build(S, g) {
      const ph = K.phone(), d = S.d, n = d.seq.length, dx = ph ? 0.27 : 0.34, items = []; S.bx = (i) => (i - (n - 1) / 2) * dx;
      const open = (i) => !d.miss.includes(i) || d.miss.indexOf(i) < d.at;
      items.push({ id: 'halo', x: 0, y: Y0 + 1.3, w: 0.6, h: 0.6, cell: CELL.glow, dz: -0.02 });
      d.seq.forEach((c, i) => items.push({ id: 'b' + i, x: S.bx(i), y: Y0 + 1.3, w: 0.3, h: 0.3, cell: open(i) ? CELL.flower : CELL.blank, tint: open(i) ? HEX[c] : 0xffffff, fit: i === 0 || i === n - 1 }));
      d.cols.forEach((c, k) => items.push({ id: 'c' + k, x: (k - 1) * (ph ? 0.6 : 0.72), y: Y0 + 0.4, w: 0.5, h: 0.5, cell: CELL.button, tint: HEX[c], tap: true }));
      const b = mkBoard(K, g, items, 'bkh-buds'); S.b = b; halo(S); return b;
    },
    tap(S, id) {
      const d = S.d, i = d.miss[d.at], c = d.cols[+id.slice(1)];
      if (c !== d.seq[i]) { S.bad(id, T.budNo); return; }
      S.b.cell('b' + i, CELL.flower); S.b.tint('b' + i, HEX[c]); S.b.pop('b' + i); S.b.pop(id); K.sfx('pop'); d.at++;
      if (d.at >= d.miss.length) { S.b.show('halo', false); S.win(T.s6done); return; }
      S.save(); halo(S); K.say(T.budOk, 1.6);
    },
    hintIds: (S) => { const c = S.d.seq[S.d.miss[S.d.at]]; return ['c' + S.d.cols.indexOf(c)]; },
    wrongId: (S) => { const c = S.d.seq[S.d.miss[S.d.at]]; return 'c' + ((S.d.cols.indexOf(c) + 1) % 3); },
    line: () => T.bud1,
    state: (S) => ({ seq: S.d.seq, miss: S.d.miss, at: S.d.at, cols: S.d.cols }),
  });
}
export const makeC = (K) => [shutters(K), buds(K)];
