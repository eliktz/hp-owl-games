// "לילה במגדל האסטרונומיה", steps 7 and 8. 7 the telescope: its round view shows stars; tap the plaque with how many,
// three rounds (level 1: count up to 6; level 2: yellow and blue stars, how many together, up to 9; level 3: a sum with
// a missing number). A wrong plaque wiggles. 8 the wish: Lumos wakes the big sleeping star (the third plain tap also
// works); then build the wish as the card says with yellow, blue and pink stars and tap ✔ (level 3: 10 in all, more
// yellow than blue: any right answer). A shooting star crosses the sky and the stars twinkle in the house colour.
import { T, HOUSES } from './adventure-big-stars-words.js';
import { CELL, HEX } from './adventure-big-stars-art.js';
import { mkBoard, mkStep, shuffle, rnd, Y0 } from './adventure-big-stars-kit.js';
import { OTHER } from './adventure-big-stars-a.js';

// (the missing-number sum is wrapped in left-to-right marks: the card itself is right to left)
function mkRound(lv) {
  let ans, lab = null, a = 0, b = 0;
  if (lv === 1) { ans = a = rnd(2, 6); } else if (lv === 2) { a = rnd(1, 5); b = rnd(1, 4); ans = a + b; } else { const p = rnd(1, 5), c = p + rnd(1, 4); ans = c - p; lab = '\u2066' + p + ' + ? = ' + c + '\u2069'; }
  const o = new Set([ans]); for (const dlt of shuffle([-1, 1, -2, 2, 3])) { const v = ans + dlt; if (v >= 1 && v <= 9 && o.size < 3) o.add(v); }
  return { ans, lab, a, b, opts: shuffle([...o]) };
}
function scope(K) {
  function show(S) {
    const d = S.d, r = d.rounds[d.at], b = S.b; if (!r) return;
    for (let i = 0; i < 9; i++) { b.show('f' + i, i < r.a + r.b, 1); b.tint('f' + i, i < r.a ? HEX.yellow : HEX.blue); } for (let k = 0; k < 3; k++) b.show('q' + k, k === d.at && !!r.lab);
    r.opts.forEach((v, k) => { b.cell('a' + k, CELL.num + v - 1); b.pop('a' + k); }); b.show('ra', false); S.busy = false;
  }
  return mkStep(K, 6, {
    intro: T.s7in, how: () => T.scopeHow, w: 2.6,
    make: (lv) => ({ rounds: [0, 1, 2].map(() => mkRound(lv)), at: 0 }),
    valid: (cp) => Array.isArray(cp.rounds) && cp.rounds.length === 3 && cp.at >= 0 && cp.at < 3 && cp.rounds.every(r => r && Array.isArray(r.opts) && r.opts.length === 3),
    build(S, g) {
      const ph = K.phone(), dx = ph ? 0.6 : 0.8, items = [], d = S.d, yl = Y0 + (ph ? 1.26 : 1.5), lw = ph ? 1.0 : 1.3, u = lw / 1.3;   // (phones: a smaller view, below the hint bubble)
      items.push({ id: 'lens', x: 0, y: yl, w: lw, h: lw, cell: CELL.lens, dz: -0.02, fit: true });
      for (let i = 0; i < 9; i++) items.push({ id: 'f' + i, x: (((i % 3) - 1) * 0.3 + (Math.floor(i / 3) === 1 ? 0.05 : -0.03)) * u, y: yl + (0.3 - Math.floor(i / 3) * 0.3) * u, w: 0.25 * u, h: 0.25 * u, cell: CELL.star, tint: HEX.yellow, s: 0, dz: 0.02 });
      for (let k = 0; k < 3; k++) items.push({ id: 'q' + k, x: 0, y: yl, w: 0.84 * u, h: 0.42 * u, txt: k, s: 0, dz: 0.02 });
      items.push({ id: 'ra', x: 0.72 * u, y: yl - 0.5 * u, w: 0.3, h: 0.3, cell: CELL.tick, s: 0, dz: 0.03 });
      for (let k = 0; k < 3; k++) items.push({ id: 'a' + k, x: (k - 1) * dx, y: Y0 + 0.4, w: 0.52, h: 0.52, cell: CELL.num, tap: true });
      const b = mkBoard(K, g, items, 'bsk-scope', d.rounds.map(r => r.lab || '')); S.b = b; show(S); return b;
    },
    tap(S, id) {
      const d = S.d, k = +id.slice(1), r = d.rounds[d.at]; if (S.busy || !r) return;
      if (r.opts[k] !== r.ans) { S.bad(id, T.scopeNo); return; }
      const b = S.b; b.pop(id); b.show('ra', true); b.pop('ra'); K.sfx('chime'); d.at++;
      if (d.at >= 3) { S.win(T.s7done); return; }
      S.save(); S.busy = true; K.say(T.scopeOk, 1.6); K.later(1300, () => { if (S.b && !S.fin) { show(S); S.chip(); } });
    },
    hintIds: (S) => { const r = S.d.rounds[S.d.at]; return S.busy || !r ? [] : ['a' + r.opts.indexOf(r.ans)]; },
    wrongId: (S) => { const r = S.d.rounds[S.d.at]; return S.busy || !r ? null : 'a' + ((r.opts.indexOf(r.ans) + 1) % 3); },
    line: () => [T.scope1, T.scope2, T.scope3][K.lv() - 1] || T.scope1,
    chip: (S) => ({ key: 's7' + S.d.at, lines: [T.roundOf(Math.min(3, S.d.at + 1))] }),
    state: (S) => ({ at: S.d.at, busy: !!S.busy }),
  });
}

const FL = ['yellow', 'blue', 'pink'], DIM = 0x8088a4, YC = Y0 + 1.3;
function wish(K) {
  const { ctx } = K;
  const want = (S) => S.d.rec || { yellow: 6, blue: 2, pink: 2 };
  const total = (S) => FL.reduce((a, c) => a + S.d.cnt[c], 0);
  const right = (S) => (S.d.rec ? FL.every(c => S.d.cnt[c] === (S.d.rec[c] || 0)) : total(S) === 10 && S.d.cnt.yellow > S.d.cnt.blue);
  function count(S, c) { const n = S.d.cnt[c], b = S.b; if (n > 0) { b.cell('n' + c, CELL.num + Math.min(9, n) - 1); b.show('n' + c, true); } else b.show('n' + c, false); }
  function display(S, quick) { const b = S.b; b.tint('ch', HEX.yellow); b.setTap('ch', false); b.show('lg', true, 1.4); FL.forEach(c => { b.show('f' + c, true); b.setTap('f' + c, true); count(S, c); }); b.show('ok', true); b.setTap('ok', true); if (!quick) K.say(T.showHow, 3.5); S.chip(); }
  function wake(S) { const d = S.d; if (d.ph !== 'lamp') return; d.ph = 'show'; S.save(); K.spell = null; S.b.tint('ch', HEX.yellow); S.b.pop('ch'); S.b.show('lg', true, 1.4); K.sfx('chime'); K.say(T.open, 2.5); K.burst(S.b.at('ch'), 0xfff0a0, 16); K.later(1700, () => { if (S.b) display(S); }); }
  return mkStep(K, 7, {
    intro: T.s8in, how: (S) => (S.d.ph === 'lamp' ? T.wakeHow : T.showHow), w: 2.6,
    make(lv) { let rec = null; if (lv === 1) rec = { yellow: rnd(2, 3), blue: rnd(1, 2) }; else if (lv === 2) { const v = shuffle([2, 2, 1]); rec = { yellow: v[0], blue: v[1], pink: v[2] }; } return { ph: 'lamp', taps: 0, rec, cnt: { yellow: 0, blue: 0, pink: 0 } }; },
    valid: (cp) => (cp.ph === 'lamp' || cp.ph === 'show') && cp.cnt && typeof cp.cnt.yellow === 'number',
    build(S, g) {
      const ph = K.phone(), items = [], dx = ph ? 0.6 : 0.68; S.ft = -1; S.l0 = S.d.ph === 'lamp' ? K.lumosOut() : 0;
      items.push({ id: 'lg', x: 0, y: YC, w: 1.1, h: 1.1, cell: CELL.glow, s: 0, dz: -0.03 }, { id: 'ch', x: 0, y: YC, w: 0.74, h: 0.74, cell: CELL.star, tint: DIM, tap: true, fit: true });
      items.push({ id: 'ok', x: 0, y: Y0 + 2.0, w: 0.46, h: 0.46, cell: CELL.tick, s: 0 });
      FL.forEach((c, k) => { items.push({ id: 'f' + c, x: (k - 1) * dx, y: Y0 + 0.36, w: 0.5, h: 0.5, cell: CELL.star, tint: HEX[c], s: 0 }, { id: 'n' + c, x: (k - 1) * dx + 0.2, y: Y0 + 0.66, w: 0.24, h: 0.24, cell: CELL.num, s: 0, dz: 0.03 }); });
      for (let i = 0; i < 14; i++) { const a = i * 2.4, R = 0.55 + (i % 4) * 0.28; items.push({ id: 'bl' + i, x: Math.cos(a) * R * 1.25, y: YC + 0.1 + Math.sin(a) * R * 0.6, w: 0.26, h: 0.26, cell: i % 3 ? CELL.spark : CELL.star, s: 0, dz: 0.04 + (i % 3) * 0.01 }); }
      items.push({ id: 'sh', x: 2.2, y: YC + 0.95, w: 0.8, h: 0.8, cell: CELL.comet, s: 0, dz: 0.08 });
      const b = mkBoard(K, g, items, 'bsk-wish'); S.b = b;
      K.addTarget({ id: 'bsk-star', spells: OTHER, at: (o) => b.at('ch', o), ok: () => K.active && ctx.step === 7 && S.d.ph === 'lamp' && !S.fin, cast: () => { S.wrongs++; ctx.wrong(T.wrongSpell); } });
      if (S.d.ph === 'show') display(S, true);
      return b;
    },
    leave() { K.dropTargets(); K.spell = null; },
    tap(S, id) {
      const d = S.d;
      if (id === 'ch') { d.taps++; S.b.pop('ch'); if (d.taps >= 3) wake(S); else K.say(d.taps === 1 ? T.wakeHow : T.wakeMore, 3); return; }
      if (id[0] === 'f') { const c = id.slice(1); if (total(S) >= 10) { K.say(T.showFull, 2); S.b.wig(id); return; } d.cnt[c]++; count(S, c); S.b.pop(id); K.sfx('pop'); S.save(); return; }
      if (!right(S)) { FL.forEach(c => { d.cnt[c] = 0; count(S, c); }); S.save(); S.bad('ok', T.showBad); return; }
      let H = HOUSES.gryf; try { H = HOUSES[window.__game.delight.sorting.house()] || H; } catch { /* ok */ }
      K.bloom = 1; S.ft = 0; S.hex = H.hex; K.burst(S.b.at('ch'), H.hex, 26); S.b.show('ok', false); FL.forEach(c => S.b.setTap('f' + c, false));
      S.win(T.showOk, 8200); K.later(2300, () => K.say(T.float, 2.2)); K.later(4500, () => K.say(T.thanks, 2.2)); K.later(6500, () => K.say(T.keepIt, 2.2));
    },
    tick(S, dt) {
      K.spell = S.d.ph === 'lamp' && !S.fin ? 'lumos' : null; if (S.d.ph === 'lamp' && K.lumosOn() && K.lumosN() !== S.l0) wake(S);
      if (S.ft < 0 || !S.b) return; const t0 = S.ft, b = S.b; S.ft += dt;
      if (t0 === 0) b.show('sh', true); const u = Math.min(1, S.ft / 2.4); if (u < 1) b.move('sh', 2.2 - u * 4.4, YC + 0.95 - u * 0.55); else if (t0 < 2.4) b.show('sh', false);
      for (let i = 0; i < 14; i++) { const at = 0.6 + i * 0.16; if (t0 <= at && S.ft > at) b.tint('bl' + i, i % 2 ? S.hex : 0xfff0a0); if (S.ft > at) b.scale('bl' + i, 0.75 + Math.sin(S.ft * 4 + i * 1.7) * 0.3); }
    },
    hintIds(S) { const d = S.d; if (d.ph === 'lamp') return ['ch']; const w = want(S); if (FL.some(c => d.cnt[c] > (w[c] || 0))) return ['ok']; const c = FL.find(q => d.cnt[q] < (w[q] || 0)); return [c ? 'f' + c : 'ok']; },
    wrongId: (S) => (S.d.ph === 'show' && !right(S) ? 'ok' : null),
    line: (S) => (S.d.ph === 'lamp' ? T.wakeHow : T.showHow),
    chip(S) { const d = S.d; if (d.ph !== 'show') return null; return { key: 'g8' + K.lv(), title: T.showT, lines: d.rec ? FL.filter(c => d.rec[c]).map(c => T.show(c, d.rec[c])) : [T.show3a, T.show3b] }; },
    state: (S) => ({ ph: S.d.ph, taps: S.d.taps, rec: S.d.rec, cnt: S.d.cnt, bloom: S.ft >= 0 }),
  });
}
export const makeD = (K) => [scope(K), wish(K)];
