// "שיעור הלחשים", steps 1 and 2. 1 the feathers: feathers float over the desk; tap the ones the work card asks for
// (level 1: by colour, pictures; level 2: colour and size, in words; level 3: one at a time, by a clue). A feather that
// is not asked for wiggles and stays. 2 the first Wingardium Leviosa: the spell at the feather (the third plain tap also
// works), then three things hover over three arrow buttons; a tap on an arrow lifts its thing one floor; each must reach
// the floor on its label (a number / a sum / "twice 2", "5 less 1"). Past the top it drifts back down. A thing that rests
// a moment on the right floor locks with a tick: no check button, nothing to lose.
import { T } from './adventure-big-charm-words.js';
import { CELL, HEX, CSS } from './adventure-big-charm-art.js';
import { mkBoard, mkStep, slots, shuffle, pickN, rnd, Y0 } from './adventure-big-charm-kit.js';

const COLS = ['red', 'yellow', 'blue', 'purple', 'green', 'orange'];
function feathers(K) {
  const cur = (S) => S.d.need.find(i => !S.d.got.includes(i));
  const clue = (S, i) => { const f = S.d.show[i], o = [...new Set(S.d.show.map(q => q.c))].filter(c => c !== f.c); return T.clue(f.big, o[0], o[1]); };
  return mkStep(K, 0, {
    intro: T.s1in, how: () => T.s1how, w: 2.4,
    make(lv) {
      let show;
      if (lv === 1) show = pickN(COLS, 5).map(c => ({ c, big: 1 }));
      else { const cs = pickN(COLS.slice(0, 4), 3); show = shuffle(cs.flatMap(c => [{ c, big: 1 }, { c, big: 0 }])); }
      return { show, need: pickN(show.map((_, i) => i), lv === 1 ? 3 : 4), got: [] };
    },
    valid: (cp) => Array.isArray(cp.show) && Array.isArray(cp.need) && Array.isArray(cp.got) && cp.got.length < cp.need.length,
    build(S, g) {
      const ph = K.phone(), n = S.d.show.length, per = ph ? 3 : n, rows = Math.ceil(n / per), P = slots(n, per, 0, Y0 + 0.4 + (rows - 1) * 0.6, ph ? 0.52 : 0.62, 0.6), items = [];
      S.d.show.forEach((f, i) => { items.push({ id: 'f' + i, x: P[i].x, y: P[i].y, w: 0.5, h: 0.5, cell: CELL.feather, tint: HEX[f.c], s: f.big ? 1 : 0.62, tap: true }); items.push({ id: 'k' + i, x: P[i].x + 0.16, y: P[i].y - 0.16, w: 0.2, h: 0.2, cell: CELL.tick, s: 0, dz: 0.02 }); });
      const b = mkBoard(K, g, items, 'blc-feathers');
      for (const i of S.d.got) { b.show('k' + i, true); b.setTap('f' + i, false); }
      return b;
    },
    tap(S, id) {
      const d = S.d, i = +id.slice(1), lv = K.lv();
      if (!d.need.includes(i) || (lv === 3 && i !== cur(S))) { S.bad(id, T.featherNo); return; }
      d.got.push(i); S.b.pop(id); S.b.show('k' + i, true); S.b.setTap(id, false); K.sfx('pop');
      if (d.got.length >= d.need.length) { S.win(T.s1done); return; }
      S.save(); K.say(T.featherOk, 1.6);
    },
    hintIds: (S) => (K.lv() === 3 ? [cur(S)] : S.d.need.filter(i => !S.d.got.includes(i))).filter(i => i != null).map(i => 'f' + i),
    wrongId: (S) => { const i = S.d.show.findIndex((_, k) => !S.d.need.includes(k)); return i < 0 ? null : 'f' + i; },
    line: (S) => (K.lv() === 3 && cur(S) != null ? clue(S, cur(S)) : T.s1how),
    chip(S) {
      const d = S.d, lv = K.lv(); if (lv === 3) return null;
      if (lv === 1) return { key: 'f1' + d.got.join(), title: T.card, icons: d.need.map(i => ({ cell: CELL.feather, tint: CSS[d.show[i].c], done: d.got.includes(i) })) };
      return { key: 'f2' + d.got.join(), title: T.card, lines: d.need.map(i => (d.got.includes(i) ? '✔ ' : '') + T.named(d.show[i].c, d.show[i].big)) };
    },
    state: (S) => ({ show: S.d.show, need: S.d.need, got: S.d.got }),
  });
}

const TOP = 6, BASE = Y0 + 1.12, THING = [[CELL.feather, 'blue'], [CELL.cushion, 'red'], [CELL.book, 'green']];
function lift(K) {
  const { ctx } = K;
  const oy = (n) => BASE + n * (K.phone() ? 0.13 : 0.17);   // (phones: lower floors, the top ones stay under the hint bubble's edge)
  function cols(S, on) { for (let i = 0; i < 3; i++) { for (const p of ['u', 'l', 'o']) S.b.show(p + i, on); S.b.setTap('u' + i, on && !S.d.done[i]); S.b.show('k' + i, on && S.d.done[i]); S.b.move('o' + i, null, oy(S.d.n[i])); } for (let u = 1; u <= TOP; u++) S.b.show('r' + u, on, 1); }
  function rise(S) { const d = S.d; if (d.ph !== 'cast') return; d.ph = 'lift'; S.save(); K.spell = null; K.sfx('chime'); K.say(T.up, 2.4); K.burst(S.b.at('fe'), 0xbfd8ff, 16); S.b.show('fe', false); S.b.setTap('fe', false); cols(S, true); S.chip(); K.later(2600, () => { if (!S.fin) K.say(T.liftHow, 3.5); }); }
  return mkStep(K, 1, {
    intro: T.s2in, how: (S) => (S.d.ph === 'cast' ? T.castHow : T.liftHow), w: 2.6,
    make(lv) {
      let need, lab;
      if (lv === 1) { need = shuffle([1, 2, 3]); lab = need.map(String); }
      else if (lv === 2) { need = []; lab = []; for (let i = 0; i < 3; i++) { const a = rnd(1, 3), b = rnd(1, 3); need.push(a + b); lab.push(a + ' + ' + b); } }
      else { need = []; lab = []; for (let i = 0; i < 3; i++) { if (i !== 1) { const a = rnd(1, 3); need.push(a * 2); lab.push(T.dbl(a)); } else { const a = rnd(2, 7); need.push(a - 1); lab.push(T.less(a)); } } }
      return { ph: 'cast', taps: 0, need, lab, n: [0, 0, 0], done: [false, false, false] };
    },
    valid: (cp) => (cp.ph === 'cast' || cp.ph === 'lift') && Array.isArray(cp.need) && Array.isArray(cp.n) && Array.isArray(cp.done) && Array.isArray(cp.lab) && cp.done.some(x => !x),
    build(S, g) {
      const ph = K.phone(), dx = ph ? 0.62 : 0.8, items = [], d = S.d; S.t = [0, 0, 0];
      items.push({ id: 'fe', x: 0, y: Y0 + 0.5, w: 0.6, h: 0.6, cell: CELL.feather, tint: HEX.blue, tap: true });
      for (let i = 0; i < 3; i++) { const x = (i - 1) * dx;
        items.push({ id: 'u' + i, x, y: Y0 + 0.3, w: 0.44, h: 0.44, cell: CELL.up, tap: true, s: 0 }, { id: 'l' + i, x, y: Y0 + 0.74, w: ph ? 0.58 : 0.5, h: ph ? 0.29 : 0.25, txt: i, s: 0, dz: 0.01 });
        items.push({ id: 'o' + i, x, y: oy(d.n[i]), w: 0.4, h: 0.4, cell: THING[i][0], tint: HEX[THING[i][1]], s: 0, dz: 0.02 }, { id: 'k' + i, x: x + 0.2, y: Y0 + 0.5, w: 0.2, h: 0.2, cell: CELL.tick, s: 0, dz: 0.03 }); }
      for (let u = 1; u <= TOP; u++) items.push({ id: 'r' + u, x: -dx - 0.42, y: oy(u), w: ph ? 0.12 : 0.15, h: ph ? 0.12 : 0.15, cell: CELL.num + u - 1, s: 0, fit: u === TOP });
      const b = mkBoard(K, g, items, 'blc-lift', d.lab); S.b = b;
      K.addTarget({ id: 'blc-feather', spells: ['leviosa', 'accio', 'incendio', 'alohomora', 'lumos', 'reparo', 'aguamenti'], at: (o) => b.at('fe', o), ok: () => K.active && ctx.step === 1 && S.d.ph === 'cast' && !S.fin, cast: (k) => { if (k === 'leviosa') rise(S); else { S.wrongs++; ctx.wrong(T.wrongSpell); } } });
      if (d.ph === 'lift') { b.show('fe', false); b.setTap('fe', false); cols(S, true); } else for (let i = 0; i < 3; i++) b.setTap('u' + i, false);
      return b;
    },
    leave() { K.dropTargets(); K.spell = null; },
    tap(S, id) {
      const d = S.d;
      if (id === 'fe') { d.taps++; S.b.pop('fe'); if (d.taps >= 3) rise(S); else K.say(d.taps === 1 ? T.castHow : T.castMore, 3); return; }
      const i = +id.slice(1); if (d.done[i]) return;
      d.n[i]++; S.t[i] = 0;
      if (d.n[i] > TOP) { d.n[i] = 0; K.say(T.tooHigh, 2.2); S.b.wig('o' + i); K.sfx('boing'); } else K.sfx('pop');
      S.b.move('o' + i, null, oy(d.n[i])); S.b.pop('u' + i); S.save();
    },
    tick(S, dt) {
      const d = S.d; K.spell = d.ph === 'cast' && !S.fin ? 'leviosa' : null; if (d.ph !== 'lift' || S.fin) return;
      for (let i = 0; i < 3; i++) { if (d.done[i] || d.n[i] !== d.need[i]) continue; S.t[i] += dt; if (S.t[i] < 1.0) continue;
        d.done[i] = true; S.b.show('k' + i, true); S.b.pop('o' + i); S.b.setTap('u' + i, false); K.burst(S.b.at('o' + i), 0xfff0a0, 10); K.sfx('chime');
        if (d.done.every(Boolean)) S.win(T.s2done); else { S.save(); K.say(T.locked, 1.8); } }
    },
    hintIds(S) { const d = S.d; if (d.ph === 'cast') return ['fe']; const i = d.need.findIndex((v, k) => !d.done[k] && d.n[k] !== v); return i < 0 ? [] : ['u' + i]; },
    wrongId: () => null,
    line: (S) => (S.d.ph === 'cast' ? T.castHow : [T.lift1, T.lift2, T.lift3][K.lv() - 1] || T.lift1),
    state: (S) => ({ ph: S.d.ph, taps: S.d.taps, need: S.d.need, n: S.d.n, done: S.d.done, lab: S.d.lab }),
  });
}
export const makeA = (K) => [feathers(K), lift(K)];
