// "החממה של פרופסור ספראוט", steps 7 and 8. 7 heights: young plants of different heights stand in a row; tap their pots
// from the shortest to the tallest (level 3: a numbered ruler stands beside them, and then one question read from it:
// who is 2 taller than the <colour> one?). 8 the finale: Lumos at the sun lamp (a plain tap works on the third try) opens
// the big bud; then the gift pot: tap flowers as the work card says and the ✔ card; the whole glasshouse blooms.
import { T, HOUSES } from './adventure-big-herb-words.js';
import { CELL, HEX } from './adventure-big-herb-art.js';
import { mkBoard, mkStep, shuffle, pickN, rnd, Y0 } from './adventure-big-herb-kit.js';

function heights(K) {
  const left = (S) => S.d.hs.map((_, i) => i).filter(i => !S.d.order.includes(i));
  const lowest = (S) => left(S).sort((a, b) => S.d.hs[a] - S.d.hs[b])[0];
  return mkStep(K, 6, {
    intro: T.s7in, how: () => T.tallHow, w: 2.8,
    make(lv) {
      const n = lv === 1 || (lv === 3 && K.phone()) ? 3 : (K.phone() ? 4 : 5), cols = pickN(['red', 'yellow', 'blue', 'purple', 'pink', 'orange'], n); let hs, q = null;
      if (lv === 1) hs = shuffle([2, 4, 6]); else if (lv === 2) hs = pickN([3, 4, 5, 6, 7], n);
      else { for (let t = 0; t < 60 && !q; t++) { hs = pickN([2, 3, 4, 5, 6, 7, 8], n); const c = hs.findIndex(h => hs.includes(h + 2)); if (c >= 0) q = { c, ans: hs.indexOf(hs[c] + 2) }; } if (!q) { hs = [2, 4, 5, 7, 8].slice(0, n); q = { c: 0, ans: 1 }; } }
      return { hs, cols, order: [], q, ph: 'order' };
    },
    valid: (cp) => Array.isArray(cp.hs) && Array.isArray(cp.cols) && Array.isArray(cp.order) && (cp.ph === 'q' || cp.order.length < cp.hs.length),
    build(S, g) {
      const ph = K.phone(), d = S.d, n = d.hs.length, dx = ph && d.q ? 0.72 : (ph === !!d.q ? 0.58 : (ph && n > 3 && innerHeight < 760 ? 0.56 : 0.5)), U = K.lv() === 2 ? 0.16 : 0.2, X = (i) => (i - (n - 1) / 2) * dx + (d.q ? 0.2 : 0), items = [], top = Math.max(...d.hs);
      d.hs.forEach((h, i) => {
        items.push({ id: 'st' + i, x: X(i), y: Y0 + 0.5 + h * U / 2, w: 0.3, h: h * U, cell: CELL.stem, dz: -0.02 }, { id: 'cr' + i, x: X(i), y: Y0 + 0.5 + h * U, w: 0.36, h: 0.36, cell: CELL.crown, tint: HEX[d.cols[i]], dz: 0.01, fit: h === top });
        items.push({ id: 'p' + i, x: X(i), y: Y0 + 0.27, w: 0.42, h: 0.47, cell: CELL.tpot, tap: true }, { id: 'ok' + i, x: X(i) + 0.13, y: Y0 + 0.16, w: 0.2, h: 0.2, cell: CELL.tick, s: 0, dz: 0.03 });
      });
      if (d.q) for (let u = 1; u <= 8; u++) items.push({ id: 'r' + u, x: X(0) - (ph ? 0.33 : 0.36), y: Y0 + 0.5 + u * U, w: 0.18, h: 0.18, cell: CELL.num + u - 1, fit: u === 8 });
      const b = mkBoard(K, g, items, 'bkh-tall'); S.b = b;
      if (d.ph === 'order') d.order.forEach(i => { b.show('ok' + i, true); b.setTap('p' + i, false); });
      return b;
    },
    tap(S, id) {
      const d = S.d, i = +id.slice(1);
      if (d.ph === 'q') { if (i !== d.q.ans) { S.bad(id, T.tallQNo); return; } S.b.pop('cr' + i); S.win(T.s7done); return; }
      if (i !== lowest(S)) { S.bad(id, T.tallNo); return; }
      d.order.push(i); S.b.show('ok' + i, true); S.b.pop('cr' + i); S.b.setTap(id, false); K.sfx('pop');
      if (d.order.length < d.hs.length) { S.save(); return; }
      if (!d.q) { S.win(T.s7done); return; }
      d.ph = 'q'; S.save(); d.hs.forEach((_, k) => { S.b.setTap('p' + k, true); S.b.show('ok' + k, false); }); K.sfx('chime'); K.say(T.tallQ(d.cols[d.q.c]), 4);
    },
    hintIds: (S) => (S.d.ph === 'q' ? ['p' + S.d.q.ans] : [lowest(S)].filter(i => i != null).map(i => 'p' + i)),
    wrongId: (S) => { const ok = S.d.ph === 'q' ? S.d.q.ans : lowest(S); return 'p' + (S.d.ph === 'q' ? S.d.hs.findIndex((_, i) => i !== ok) : left(S).find(i => i !== ok)); },
    line: (S) => (S.d.ph === 'q' ? T.tallQ(S.d.cols[S.d.q.c]) : T.tall1),
    chip: (S) => (S.d.ph === 'q' ? { key: 'q7', title: T.tallQT, icons: [{ cell: CELL.crown, tint: null }], lines: ['+ 2 = ?'] } : null),
    state: (S) => ({ hs: S.d.hs, cols: S.d.cols, order: S.d.order, q: S.d.q, ph: S.d.ph }),
  });
}

const FL = ['red', 'yellow', 'blue'];
function finale(K) {
  const { ctx } = K;
  const want = (S) => S.d.rec || { red: 6, yellow: 2, blue: 2 };
  const total = (S) => FL.reduce((a, c) => a + S.d.cnt[c], 0);
  const right = (S) => (S.d.rec ? FL.every(c => S.d.cnt[c] === (S.d.rec[c] || 0)) : total(S) === 10 && S.d.cnt.red > S.d.cnt.yellow);
  function count(S, c) { const n = S.d.cnt[c], b = S.b; if (n > 0) { b.cell('n' + c, CELL.num + Math.min(9, n) - 1); b.show('n' + c, true); } else b.show('n' + c, false); }
  function gift(S, quick) { const b = S.b; b.show('lamp', false); b.setTap('lamp', false); b.show('lg', true, 1.5); b.cell('bud', CELL.flower); b.tint('bud', HEX.pink); b.scale('bud', 1.25); FL.forEach(c => { b.show('f' + c, true); b.setTap('f' + c, true); count(S, c); }); b.show('ok', true); b.setTap('ok', true); if (!quick) K.say(T.giftHow, 3.5); S.chip(); }
  function light(S) { const d = S.d; if (d.ph !== 'lamp') return; d.ph = 'gift'; S.save(); K.spell = null; S.b.pop('bud'); S.b.show('lg', true, 1.5); K.sfx('chime'); K.say(T.lit, 2.5); K.burst(S.b.at('bud'), 0xfff0a0, 16); K.later(1700, () => { if (S.b) gift(S); }); }
  return mkStep(K, 7, {
    intro: T.s8in, how: (S) => (S.d.ph === 'lamp' ? T.lampHow : T.giftHow), w: 2.6,
    make(lv) { let rec = null; if (lv === 1) rec = { red: rnd(2, 3), yellow: rnd(1, 2) }; else if (lv === 2) { const v = shuffle([2, 2, 1]); rec = { red: v[0], yellow: v[1], blue: v[2] }; } return { ph: 'lamp', taps: 0, rec, cnt: { red: 0, yellow: 0, blue: 0 } }; },
    valid: (cp) => (cp.ph === 'lamp' || cp.ph === 'gift') && cp.cnt && typeof cp.cnt.red === 'number',
    build(S, g) {
      const ph = K.phone(), items = [], dx = ph ? 0.6 : 0.68; S.ft = -1;
      items.push({ id: 'lg', x: 0, y: Y0 + 2.0, w: 1.0, h: 1.0, cell: CELL.glow, s: 0, dz: -0.03 }, { id: 'lamp', x: 0, y: Y0 + 2.0, w: 0.5, h: 0.5, cell: CELL.button, tint: 0xfff0a0, tap: true });
      items.push({ id: 'bud', x: 0, y: Y0 + 1.3, w: 0.62, h: 0.62, cell: CELL.bud, tint: HEX.pink, fit: true }, { id: 'ok', x: 0, y: Y0 + 2.0, w: 0.46, h: 0.46, cell: CELL.tick, s: 0 });
      FL.forEach((c, k) => { items.push({ id: 'f' + c, x: (k - 1) * dx, y: Y0 + 0.36, w: 0.48, h: 0.48, cell: CELL.flower, tint: HEX[c], s: 0 }, { id: 'n' + c, x: (k - 1) * dx + 0.2, y: Y0 + 0.66, w: 0.24, h: 0.24, cell: CELL.num, s: 0, dz: 0.03 }); });
      for (let i = 0; i < 14; i++) items.push({ id: 'bl' + i, x: -1.5 + (i % 7) * 0.5 + (i % 2) * 0.1, y: Y0 + 0.2 + ((i * 5) % 9) * 0.26, w: 0.34, h: 0.34, cell: CELL.flower, tint: HEX[['red', 'yellow', 'pink', 'purple', 'orange', 'blue'][i % 6]], s: 0, dz: -0.04 });
      for (let i = 0; i < 4; i++) items.push({ id: 'fy' + i, x: -1.2 + i * 0.8, y: Y0 + 1.6, w: 0.22, h: 0.22, cell: CELL.fly, tint: HEX[['yellow', 'pink', 'blue', 'orange'][i]], s: 0, dz: 0.05 });
      const b = mkBoard(K, g, items, 'bkh-fin'); S.b = b;
      K.addTarget({ id: 'bkh-lamp', spells: ['incendio', 'leviosa', 'accio', 'alohomora', 'aguamenti', 'reparo'], at: (o) => b.at('lamp', o), ok: () => K.active && ctx.step === 7 && S.d.ph === 'lamp', cast: () => { S.wrongs++; ctx.wrong(T.wrongLight); } });
      if (S.d.ph === 'gift') gift(S, true);
      return b;
    },
    leave() { K.dropTargets(); K.spell = null; },
    tap(S, id) {
      const d = S.d;
      if (id === 'lamp') { d.taps++; S.b.pop('lamp'); if (d.taps >= 3) light(S); else K.say(d.taps === 1 ? T.lampHow : T.lampMore, 3); return; }
      if (id[0] === 'f') { const c = id.slice(1); if (total(S) >= 10) { K.say(T.giftFull, 2); S.b.wig(id); return; } d.cnt[c]++; count(S, c); S.b.pop(id); K.sfx('pop'); S.save(); return; }
      if (!right(S)) { FL.forEach(c => { d.cnt[c] = 0; count(S, c); }); S.save(); S.bad('ok', T.giftBad); return; }
      let H = HOUSES.gryf; try { H = HOUSES[window.__game.delight.sorting.house()] || H; } catch { /* ok */ }
      K.bloom = 1; S.ft = 0; K.burst(S.b.at('bud'), H.hex, 26); S.b.show('ok', false); FL.forEach(c => S.b.setTap('f' + c, false));
      S.win(T.giftOk, 8200); K.later(1900, () => K.say(T.bloom, 2.4)); K.later(4300, () => K.say(T.thanks, 2.2)); K.later(6400, () => K.say(T.keepIt, 2.2));
    },
    tick(S, dt) {
      K.spell = S.d.ph === 'lamp' && !S.fin ? 'lumos' : null; if (S.d.ph === 'lamp' && K.lumosOn()) light(S);
      if (S.ft < 0 || !S.b) return; const t0 = S.ft; S.ft += dt;
      for (let i = 0; i < 14; i++) if (t0 <= i * 0.14 && S.ft > i * 0.14) { S.b.show('bl' + i, true); S.b.pop('bl' + i); }
      for (let i = 0; i < 4; i++) { if (t0 <= 0.5 && S.ft > 0.5) S.b.show('fy' + i, true); if (S.ft > 0.5) S.b.move('fy' + i, -1.2 + i * 0.8 + Math.sin(S.ft * 1.3 + i * 2) * 0.5, Y0 + 1.5 + Math.sin(S.ft * 2.1 + i) * 0.35 + i * 0.12); }
    },
    hintIds(S) { const d = S.d; if (d.ph === 'lamp') return ['lamp']; const w = want(S); if (FL.some(c => d.cnt[c] > (w[c] || 0))) return ['ok']; const c = FL.find(q => d.cnt[q] < (w[q] || 0)); return [c ? 'f' + c : 'ok']; },
    wrongId: (S) => (S.d.ph === 'gift' && !right(S) ? 'ok' : null),
    line: (S) => (S.d.ph === 'lamp' ? T.lampHow : T.giftHow),
    chip(S) { const d = S.d; if (d.ph !== 'gift') return null; return { key: 'g8' + K.lv(), title: T.giftT, lines: d.rec ? FL.filter(c => d.rec[c]).map(c => T.gift(c, d.rec[c])) : [T.gift3a, T.gift3b] }; },
    state: (S) => ({ ph: S.d.ph, taps: S.d.taps, rec: S.d.rec, cnt: S.d.cnt, bloom: S.ft >= 0 }),
  });
}
export const makeD = (K) => [heights(K), finale(K)];
