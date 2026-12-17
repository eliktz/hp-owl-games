// "שיעור הלחשים", steps 7 and 8. 7 the floating scales: the left tray holds feathers (level 1: count them; level 2: a
// sum; level 3: "3 + ? = 7"); tap the numbered cushion that balances it, three rounds; the beam levels out. 8 the finale:
// Wingardium Leviosa at the chest (the third plain tap also works) opens it; then the display: tap feathers, cushions and
// books as the work card says and the ✔ card; everything rises and circles over the desk with sparkles in the house colour.
import { T, HOUSES } from './adventure-big-charm-words.js';
import { CELL, HEX } from './adventure-big-charm-art.js';
import { mkBoard, mkStep, shuffle, rnd, Y0 } from './adventure-big-charm-kit.js';

// (the missing-number sum is wrapped in left-to-right marks: the card itself is right to left)
function mkRound(lv) {
  let ans, lab = null, n = 0;
  if (lv === 1) { ans = n = rnd(2, 6); } else if (lv === 2) { const a = rnd(1, 5), b = rnd(1, 4); ans = a + b; lab = a + ' + ' + b; } else { const a = rnd(1, 5), c = a + rnd(1, 4); ans = c - a; lab = '\u2066' + a + ' + ? = ' + c + '\u2069'; }
  const o = new Set([ans]); for (const dlt of shuffle([-1, 1, -2, 2, 3])) { const v = ans + dlt; if (v >= 1 && v <= 9 && o.size < 3) o.add(v); }
  return { ans, lab, n, opts: shuffle([...o]) };
}
function scales(K) {
  function show(S) {
    const d = S.d, r = d.rounds[d.at], b = S.b; if (!r) return;
    for (let i = 0; i < 6; i++) b.show('f' + i, i < r.n, 1); for (let k = 0; k < 3; k++) b.show('q' + k, k === d.at && !!r.lab);
    r.opts.forEach((v, k) => { b.cell('n' + k, CELL.num + v - 1); b.pop('a' + k); }); b.show('ra', false); b.turn('beam', 0.12); b.move('tl', null, Y0 + 1.27); b.move('tr', null, Y0 + 1.43); S.busy = false;
  }
  return mkStep(K, 6, {
    intro: T.s7in, how: () => T.scaleHow, w: 2.6,
    make: (lv) => ({ rounds: [0, 1, 2].map(() => mkRound(lv)), at: 0 }),
    valid: (cp) => Array.isArray(cp.rounds) && cp.rounds.length === 3 && cp.at >= 0 && cp.at < 3 && cp.rounds.every(r => r && Array.isArray(r.opts) && r.opts.length === 3),
    build(S, g) {
      const ph = K.phone(), dx = ph ? 0.6 : 0.8, items = [], d = S.d;
      items.push({ id: 'beam', x: 0, y: Y0 + 1.72, w: 1.3, h: 1.3, cell: CELL.beam, dz: -0.02, fit: true }, { id: 'tl', x: -0.52, y: Y0 + 1.27, w: 0.62, h: 0.62, cell: CELL.tray, dz: -0.01 }, { id: 'tr', x: 0.52, y: Y0 + 1.43, w: 0.62, h: 0.62, cell: CELL.tray, dz: -0.01 });
      for (let i = 0; i < 6; i++) items.push({ id: 'f' + i, x: -0.52 + ((i % 3) - 1) * 0.15, y: Y0 + 1.2 + Math.floor(i / 3) * 0.16, w: 0.2, h: 0.2, cell: CELL.feather, tint: HEX.blue, s: 0, dz: 0.02 });
      for (let k = 0; k < 3; k++) items.push({ id: 'q' + k, x: -0.52, y: Y0 + 1.24, w: 0.52, h: 0.26, txt: k, s: 0, dz: 0.02 });
      items.push({ id: 'ra', x: 0.52, y: Y0 + 1.28, w: 0.26, h: 0.26, cell: CELL.num, s: 0, dz: 0.02 });
      for (let k = 0; k < 3; k++) items.push({ id: 'a' + k, x: (k - 1) * dx, y: Y0 + 0.4, w: 0.52, h: 0.52, cell: CELL.cushion, tint: HEX.purple, tap: true }, { id: 'n' + k, x: (k - 1) * dx, y: Y0 + 0.4, w: 0.24, h: 0.24, cell: CELL.num, dz: 0.02 });
      const b = mkBoard(K, g, items, 'blc-scales', d.rounds.map(r => r.lab || '')); S.b = b; show(S); return b;
    },
    tap(S, id) {
      const d = S.d, k = +id.slice(1), r = d.rounds[d.at]; if (S.busy || !r) return;
      if (r.opts[k] !== r.ans) { S.bad(id, T.scaleNo); return; }
      const b = S.b; b.pop(id); b.turn('beam', 0); b.move('tl', null, Y0 + 1.35); b.move('tr', null, Y0 + 1.35); b.cell('ra', CELL.num + r.ans - 1); b.show('ra', true); b.pop('ra'); K.sfx('chime'); d.at++;
      if (d.at >= 3) { S.win(T.s7done); return; }
      S.save(); S.busy = true; K.say(T.scaleOk, 1.6); K.later(1300, () => { if (S.b && !S.fin) { show(S); S.chip(); } });
    },
    hintIds: (S) => { const r = S.d.rounds[S.d.at]; return S.busy || !r ? [] : ['a' + r.opts.indexOf(r.ans)]; },
    wrongId: (S) => { const r = S.d.rounds[S.d.at]; return S.busy || !r ? null : 'a' + ((r.opts.indexOf(r.ans) + 1) % 3); },
    line: () => [T.scale1, T.scale2, T.scale3][K.lv() - 1] || T.scale1,
    chip: (S) => ({ key: 's7' + S.d.at, lines: [T.roundOf(Math.min(3, S.d.at + 1))] }),
    state: (S) => ({ at: S.d.at, busy: !!S.busy }),
  });
}

const FL = ['feather', 'cushion', 'book'], TINT = { feather: 'blue', cushion: 'purple', book: 'green' };
function finale(K) {
  const { ctx } = K;
  const want = (S) => S.d.rec || { feather: 6, cushion: 2, book: 2 };
  const total = (S) => FL.reduce((a, c) => a + S.d.cnt[c], 0);
  const right = (S) => (S.d.rec ? FL.every(c => S.d.cnt[c] === (S.d.rec[c] || 0)) : total(S) === 10 && S.d.cnt.feather > S.d.cnt.book);
  function count(S, c) { const n = S.d.cnt[c], b = S.b; if (n > 0) { b.cell('n' + c, CELL.num + Math.min(9, n) - 1); b.show('n' + c, true); } else b.show('n' + c, false); }
  function display(S, quick) { const b = S.b; b.cell('ch', CELL.chestOpen); b.setTap('ch', false); b.show('lg', true, 1.4); FL.forEach(c => { b.show('f' + c, true); b.setTap('f' + c, true); count(S, c); }); b.show('ok', true); b.setTap('ok', true); if (!quick) K.say(T.showHow, 3.5); S.chip(); }
  function open(S) { const d = S.d; if (d.ph !== 'chest') return; d.ph = 'show'; S.save(); K.spell = null; S.b.pop('ch'); K.sfx('chime'); K.say(T.open, 2.5); K.burst(S.b.at('ch'), 0xfff0a0, 16); K.later(1700, () => { if (S.b) display(S); }); }
  return mkStep(K, 7, {
    intro: T.s8in, how: (S) => (S.d.ph === 'chest' ? T.chestHow : T.showHow), w: 2.6,
    make(lv) { let rec = null; if (lv === 1) rec = { feather: rnd(2, 3), book: rnd(1, 2) }; else if (lv === 2) { const v = shuffle([2, 2, 1]); rec = { feather: v[0], cushion: v[1], book: v[2] }; } return { ph: 'chest', taps: 0, rec, cnt: { feather: 0, cushion: 0, book: 0 } }; },
    valid: (cp) => (cp.ph === 'chest' || cp.ph === 'show') && cp.cnt && typeof cp.cnt.feather === 'number',
    build(S, g) {
      const ph = K.phone(), items = [], dx = ph ? 0.6 : 0.68; S.ft = -1;
      items.push({ id: 'lg', x: 0, y: Y0 + 1.3, w: 1.0, h: 1.0, cell: CELL.glow, s: 0, dz: -0.03 }, { id: 'ch', x: 0, y: Y0 + 1.3, w: 0.7, h: 0.7, cell: CELL.chest, tap: true, fit: true });
      items.push({ id: 'ok', x: 0, y: Y0 + 2.0, w: 0.46, h: 0.46, cell: CELL.tick, s: 0 });
      FL.forEach((c, k) => { items.push({ id: 'f' + c, x: (k - 1) * dx, y: Y0 + 0.36, w: 0.48, h: 0.48, cell: CELL[c], tint: HEX[TINT[c]], s: 0 }, { id: 'n' + c, x: (k - 1) * dx + 0.2, y: Y0 + 0.66, w: 0.24, h: 0.24, cell: CELL.num, s: 0, dz: 0.03 }); });
      for (let i = 0; i < 14; i++) items.push({ id: 'bl' + i, x: 0, y: Y0 + 0.5, w: 0.32, h: 0.32, cell: [CELL.feather, CELL.cushion, CELL.book, CELL.hat, CELL.cup, CELL.candle, CELL.spark][i % 7], tint: HEX[['red', 'yellow', 'pink', 'purple', 'orange', 'blue', 'green'][(i * 3) % 7]], s: 0, dz: 0.04 + (i % 3) * 0.01 });
      const b = mkBoard(K, g, items, 'blc-fin'); S.b = b;
      K.addTarget({ id: 'blc-chest', spells: ['leviosa', 'accio', 'incendio', 'alohomora', 'lumos', 'reparo', 'aguamenti'], at: (o) => b.at('ch', o), ok: () => K.active && ctx.step === 7 && S.d.ph === 'chest' && !S.fin, cast: (k) => { if (k === 'leviosa') open(S); else { S.wrongs++; ctx.wrong(T.wrongSpell); } } });
      if (S.d.ph === 'show') display(S, true);
      return b;
    },
    leave() { K.dropTargets(); K.spell = null; },
    tap(S, id) {
      const d = S.d;
      if (id === 'ch') { d.taps++; S.b.pop('ch'); if (d.taps >= 3) open(S); else K.say(d.taps === 1 ? T.chestHow : T.chestMore, 3); return; }
      if (id[0] === 'f') { const c = id.slice(1); if (total(S) >= 10) { K.say(T.showFull, 2); S.b.wig(id); return; } d.cnt[c]++; count(S, c); S.b.pop(id); K.sfx('pop'); S.save(); return; }
      if (!right(S)) { FL.forEach(c => { d.cnt[c] = 0; count(S, c); }); S.save(); S.bad('ok', T.showBad); return; }
      let H = HOUSES.gryf; try { H = HOUSES[window.__game.delight.sorting.house()] || H; } catch { /* ok */ }
      K.bloom = 1; S.ft = 0; K.burst(S.b.at('ch'), H.hex, 26); S.b.show('ok', false); FL.forEach(c => S.b.setTap('f' + c, false));
      S.win(T.showOk, 8200); K.later(1900, () => K.say(T.float, 2.4)); K.later(4300, () => K.say(T.thanks, 2.2)); K.later(6400, () => K.say(T.keepIt, 2.2));
    },
    tick(S, dt) {
      K.spell = S.d.ph === 'chest' && !S.fin ? 'leviosa' : null;
      if (S.ft < 0 || !S.b) return; const t0 = S.ft; S.ft += dt;
      for (let i = 0; i < 14; i++) { const at = i * 0.14; if (t0 <= at && S.ft > at) { S.b.show('bl' + i, true); S.b.pop('bl' + i); } if (S.ft > at) { const a = (S.ft - at) * (0.9 + (i % 3) * 0.2) + i * 0.45, R = Math.min(1, (S.ft - at) * 0.6) * (0.55 + (i % 4) * 0.3); S.b.move('bl' + i, Math.cos(a) * R, Y0 + 1.3 + Math.sin(a) * R * 0.62 + Math.sin(S.ft * 2 + i) * 0.05); } }
    },
    hintIds(S) { const d = S.d; if (d.ph === 'chest') return ['ch']; const w = want(S); if (FL.some(c => d.cnt[c] > (w[c] || 0))) return ['ok']; const c = FL.find(q => d.cnt[q] < (w[q] || 0)); return [c ? 'f' + c : 'ok']; },
    wrongId: (S) => (S.d.ph === 'show' && !right(S) ? 'ok' : null),
    line: (S) => (S.d.ph === 'chest' ? T.chestHow : T.showHow),
    chip(S) { const d = S.d; if (d.ph !== 'show') return null; return { key: 'g8' + K.lv(), title: T.showT, lines: d.rec ? FL.filter(c => d.rec[c]).map(c => T.show(c, d.rec[c])) : [T.show3a, T.show3b] }; },
    state: (S) => ({ ph: S.d.ph, taps: S.d.taps, rec: S.d.rec, cnt: S.d.cnt, bloom: S.ft >= 0 }),
  });
}
export const makeD = (K) => [scales(K), finale(K)];
