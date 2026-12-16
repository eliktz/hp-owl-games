// "החממה של פרופסור ספראוט", steps 1 and 2. 1 the tools: a few garden tools stand over the bench; tap the ones the work
// card asks for (level 1: their pictures; level 2: their names; level 3: one at a time, by what it does). A tool that is
// not needed wiggles and stays. 2 the seeds: one seed at a time shows on top; tap the paper packet it belongs in (level 1:
// two colours; level 2: shape and colour; level 3: striped or plain, big or small). A wrong packet wiggles.
import { T, TOOLS } from './adventure-big-herb-words.js';
import { CELL, TOOLK, HEX, CSS } from './adventure-big-herb-art.js';
import { mkBoard, mkStep, slots, shuffle, pickN, Y0 } from './adventure-big-herb-kit.js';

function tools(K) {
  const cur = (S) => S.d.need.find(k => !S.d.got.includes(k));
  return mkStep(K, 0, {
    intro: T.s1in, how: () => T.s1how, w: 2.4,
    make: (lv) => { const show = pickN(TOOLK, [5, 6, 7][lv - 1] || 5); return { show, need: pickN(show, lv === 1 ? 3 : 4), got: [] }; },
    valid: (cp) => Array.isArray(cp.show) && Array.isArray(cp.need) && Array.isArray(cp.got),
    build(S, g) {
      const ph = K.phone(), n = S.d.show.length, per = ph && !(n > 6 && innerHeight < 760) ? 3 : 4, rows = Math.ceil(n / per), P = slots(n, per, 0, Y0 + 0.36 + (rows - 1) * 0.56, ph ? (per === 4 ? 0.56 : 0.52) : 0.6, 0.56), items = [];
      S.d.show.forEach((k, i) => { items.push({ id: k, x: P[i].x, y: P[i].y, w: 0.46, h: 0.46, cell: CELL.tool + TOOLK.indexOf(k), tap: true }); items.push({ id: 'ok_' + k, x: P[i].x + 0.15, y: P[i].y - 0.14, w: 0.2, h: 0.2, cell: CELL.tick, s: 0, dz: 0.02 }); });
      const b = mkBoard(K, g, items, 'bkh-tools');
      for (const k of S.d.got) { b.show('ok_' + k, true); b.tint(k, 0x9a9a9a); b.setTap(k, false); }
      return b;
    },
    tap(S, id) {
      const d = S.d, lv = K.lv();
      if (!d.need.includes(id) || (lv === 3 && id !== cur(S))) { S.bad(id, T.toolNo); return; }
      d.got.push(id); S.save(); S.b.pop(id); S.b.show('ok_' + id, true); S.b.tint(id, 0x9a9a9a); S.b.setTap(id, false); K.sfx('pop');
      if (d.got.length >= d.need.length) S.win(T.s1done); else K.say(T.toolOk(TOOLS[id][0]), 1.8);
    },
    hintIds: (S) => (K.lv() === 3 ? [cur(S)] : S.d.need.filter(k => !S.d.got.includes(k))),
    wrongId: (S) => S.d.show.find(k => !S.d.need.includes(k)),
    line: (S) => (K.lv() === 3 && cur(S) ? T.give(TOOLS[cur(S)][1]) : T.s1how),
    chip(S) {
      const d = S.d, lv = K.lv(); if (lv === 3) return null;
      if (lv === 1) return { key: 't1' + d.got.join(), title: T.card, icons: d.need.map(k => ({ cell: CELL.tool + TOOLK.indexOf(k), done: d.got.includes(k) })) };
      return { key: 't2' + d.got.join(), title: T.card, lines: d.need.map(k => (d.got.includes(k) ? '✔ ' : '') + TOOLS[k][0]) };
    },
    state: (S) => ({ show: S.d.show, need: S.d.need, got: S.d.got }),
  });
}

function seeds(K) {
  const kindOf = (S) => S.d.kinds[S.d.queue[S.d.at]];
  const size = (k) => (k.big === 0 ? 0.6 : 1);
  function setCur(S) { const k = kindOf(S); if (!k) { S.b.show('cur', false); return; } S.b.cell('cur', CELL.seed + k.sh); S.b.tint('cur', HEX[k.c]); S.b.scale('cur', size(k)); S.b.pop('cur'); }
  return mkStep(K, 1, {
    intro: T.s2in, how: () => T.s2how, w: 2.4,
    make(lv) {
      const [a, b] = pickN(['red', 'yellow', 'blue', 'purple'], 2); let kinds, n;
      if (lv === 1) { kinds = [{ sh: 0, c: a }, { sh: 0, c: b }]; n = 6; }
      else if (lv === 2) { kinds = shuffle([{ sh: 0, c: a }, { sh: 1, c: a }, { sh: 0, c: b }]); n = 8; }
      else { kinds = shuffle([{ sh: 3, c: 'brown', big: 1 }, { sh: 3, c: 'brown', big: 0 }, { sh: 4, c: 'brown', big: 1 }, { sh: 4, c: 'brown', big: 0 }]); n = 9; }
      const queue = kinds.map((_, i) => i); while (queue.length < n) queue.push(Math.floor(Math.random() * kinds.length));
      return { kinds, queue: shuffle(queue), at: 0 };
    },
    valid: (cp) => Array.isArray(cp.kinds) && Array.isArray(cp.queue) && cp.at >= 0 && cp.at < cp.queue.length,
    build(S, g) {
      const ph = K.phone(), n = S.d.kinds.length, per = ph ? (n === 4 ? 2 : 3) : 4, rows = Math.ceil(n / per), yT = Y0 + 0.36 + (rows - 1) * 0.68, P = slots(n, per, 0, yT, ph ? 0.6 : 0.7, 0.68), items = [];
      S.d.kinds.forEach((k, i) => { items.push({ id: 'p' + i, x: P[i].x, y: P[i].y, w: 0.52, h: 0.58, cell: CELL.packet, tap: true }); items.push({ id: 'i' + i, x: P[i].x, y: P[i].y - 0.07, w: 0.26, h: 0.26, cell: CELL.seed + k.sh, tint: HEX[k.c], s: size(k), dz: 0.02 }); });
      items.push({ id: 'halo', x: 0, y: yT + 0.74, w: 0.8, h: 0.8, cell: CELL.glow, dz: -0.02 }, { id: 'cur', x: 0, y: yT + 0.74, w: 0.42, h: 0.42, cell: CELL.seed, dz: 0.02 });
      const b = mkBoard(K, g, items, 'bkh-seeds'); S.b = b; setCur(S); return b;
    },
    tap(S, id) {
      const d = S.d, k = +id.slice(1);
      if (k !== d.queue[d.at]) { S.bad(id, T.seedNo); return; }
      d.at++; S.b.pop(id); K.sfx('pop');
      if (d.at >= d.queue.length) { S.b.show('cur', false); S.b.show('halo', false); S.win(T.s2done); return; }
      S.save(); setCur(S);
    },
    hintIds: (S) => ['p' + S.d.queue[S.d.at]],
    wrongId: (S) => 'p' + ((S.d.queue[S.d.at] + 1) % S.d.kinds.length),
    line: () => [T.rule1, T.rule2, T.rule3][K.lv() - 1] || T.rule1,
    chip: (S) => ({ key: 's2' + S.d.at, lines: [(S.d.queue.length - S.d.at) + ' 🌰'] }),
    state: (S) => ({ at: S.d.at, n: S.d.queue.length, kinds: S.d.kinds.length, css: CSS.red ? 1 : 0 }),
  });
}
export const makeA = (K) => [tools(K), seeds(K)];
