// "חג המולד בהוגוורטס", steps 7 and 8 in the Great Hall. 7 the crackers at the elves' trestle: a panel of closed crackers,
// tap two; each pops with a puff and shows its little prize; two the same stay open, others close again (no count of tries).
// 8 the feast opens: Wingardium Leviosa at the star in its box (a tap after two tries), it floats to the top of the big fir;
// Lumos (or a tap after two tries) and everything lights: the candles, the ornaments, fairy lights, soft snow from the
// ceiling that melts before it lands; then the presents for Harry under the tree, opened in the tags' order; the finale.
import { T, PRIZE } from './adventure-big-xmas-words.js';
import { cards, buildHall, buildFlakes } from './adventure-big-xmas-build.js';
import { CELL, ornCell, presCell, digCell, OSH, OCO } from './adventure-big-xmas-art.js';
import { crackerPanel } from './adventure-big-xmas-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { shuffle, billboard, TREE, ST, FACE, HALLVIEW, hallBase, flameAt, hookAt } from './adventure-big-xmas-a.js';
import { TR, TST, TABLEVIEW } from './adventure-big-xmas-b.js';
import { house } from './adventure-big-xmas.js';
import { spot } from './adventure-big-xmas-build.js';

// ---------------- step 7: the crackers ----------------
const PAIRS = { 1: 3, 2: 4, 3: 6 };
function step7(K) {
  const { ctx } = K;
  const S = { deck: [], paired: [], open: [], p: null, framed: false, glow: false, busy: false, fin: false, openT: 0, misses: 0 };
  const save = () => K.cp({ deck: S.deck, paired: S.paired.slice() });
  const mate = (i) => S.deck.findIndex((k, j) => j !== i && k === S.deck[i]);
  const hintI = () => { if (S.open.length === 1) return mate(S.open[0]); return S.deck.findIndex((_, i) => !S.paired.includes(i)); };
  function pick(i) {
    if (S.busy || S.fin || ctx.step !== 6 || S.paired.includes(i) || S.open.includes(i) || !S.p) return; ctx.poke();
    S.open.push(i); S.p.open(i, S.deck[i]); K.sfx('pop'); K.burst(K.W(TR.x, 1.2, TR.z, K.v1), 0xffe07a, 8);
    if (S.open.length < 2) { glowNow(); return; }
    const [a, b] = S.open;
    if (S.deck[a] === S.deck[b]) { S.paired.push(a, b); S.open = []; save(); S.p.pair(a); S.p.pair(b); K.sfx('chime');
      if (S.paired.length >= S.deck.length) { S.fin = true; K.say(T.s7done, 3.5); K.later(2200, () => { closePanel(); S.p = null; K.clap(true); }); K.later(4200, () => K.done(6)); } else K.say(T.pairOk[S.paired.length % 3] + ' ' + PRIZE[S.deck[a]], 2.2); glowNow(); return; }
    S.busy = true; S.misses++; K.say(T.pairNo, 2); K.later(1100, () => { if (S.p) { S.p.close(a); S.p.close(b); } S.open = []; S.busy = false; glowNow(); });
  }
  function glowNow() { if (S.p) S.p.glow(S.glow ? hintI() : null); }
  function open() { if (S.p || S.fin || !S.framed) return; S.p = crackerPanel(S.deck.length, { onPick: pick }); for (const i of S.paired) { S.p.open(i, S.deck[i]); S.p.pair(i); } S.open = []; glowNow(); }
  return {
    room: 'greathall',
    begin(resumed, cp) {
      const n = PAIRS[K.lv()] || 3, keys = Object.keys(PRIZE).slice(0, n);
      S.deck = cp && Array.isArray(cp.deck) && cp.deck.length === n * 2 ? cp.deck : shuffle([...keys, ...keys]); S.paired = cp && Array.isArray(cp.paired) ? cp.paired.filter(i => i < S.deck.length) : [];
      S.open = []; S.busy = false; S.fin = false; S.p = null; save(); K.say(resumed && S.paired.length ? T.back : T.s7in, 4);
    },
    enter(g) { g.add(buildHall([{ k: 'trestle', ...TR }, { k: 'crackers', x: TR.x, z: TR.z - 0.4 }, { k: 'crackers', x: TR.x, z: TR.z + 0.5 }])); K.elf(g, TR.x - 0.1, TR.z - 1.6, Math.atan2(TST.x - TR.x, TST.z - TR.z + 1.6)); K.col([{ type: 'box', x: TR.x, z: TR.z, hw: TR.w / 2 + 0.1, hd: TR.d / 2 + 0.1, angle: 0 }]); S.framed = false; S.openT = 0; },
    leave() { if (panelKind() === 'bxmcrack') closePanel(); S.p = null; S.open = []; S.busy = false; },
    tick(dt) {
      if (ctx.step !== 6) return;
      if (!S.framed) { S.framed = true; K.view(TST.x, TST.z, TR.x, TR.z, TABLEVIEW); }
      if (!S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2) open(); }
    },
    glow(on) { S.glow = on; glowNow(); },
    goal: () => null,
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } if (S.busy) return true; const i = hintI(); if (i >= 0) pick(i); return !S.fin; },
    state: () => ({ s7: { deck: S.deck, paired: S.paired.slice(), open: S.open.slice(), busy: S.busy, misses: S.misses, hint: hintI(), fin: S.fin, panel: panelKind(), built: true, framed: S.framed } }),
    dbg: K.dbg,
  };
}

// ---------------- step 8: the star, the lights, the presents ----------------
const TAGS = { 1: [1, 2, 3], 2: [1, 2, 3, 4], 3: [3, 6, 9, 12] };
const BOX = { x: 0.0, z: -7.5 }, GP = [[1.0, -8.7], [2.1, -8.45], [3.1, -8.8], [1.6, -9.2]];
const TOP = { x: TREE.x, y: 0.55 + TREE.h + 0.22, z: TREE.z };
const LIGHTS = [[0.2, -0.5], [0.2, 0.6], [0.33, 0.1], [0.45, -1.1], [0.45, 1.05], [0.55, 0.25], [0.66, -0.55], [0.75, 0.7], [0.85, 0.05], [0.12, 1.25], [0.3, -1.3], [0.62, 1.3]];
function step8(K) {
  const { ctx, player } = K;
  const S = { ph: 'star', up: 0, tags: [], order: [], opened: [], q: null, flakes: null, taps: 0, glow: false, wrongs: 0, framed: false, shake: {}, fin: false, lightT: 0 };
  const save = () => K.cp({ ph: S.ph === 'up' ? 'light' : S.ph === 'fin' ? 'gifts' : S.ph, opened: S.opened.slice(), order: S.order });
  const n = () => S.tags.length, I0 = 1, IF = I0 + 9, IO = IF, IL = IO + 8, IG = IL + 12;   // card indices: star 0, flames, ornaments, lights, gifts, tags
  const starP = () => { if (S.ph === 'star') return { x: BOX.x, y: 0.55, z: BOX.z }; if (S.ph === 'up') { const u = Math.min(1, S.up); return { x: BOX.x + (TOP.x - BOX.x) * u, y: 0.55 + (TOP.y - 0.55) * u + Math.sin(u * Math.PI) * 0.6, z: BOX.z + (TOP.z - BOX.z) * u }; } return TOP; };
  const starW = (o) => { const p = starP(); return K.W(p.x, p.y, p.z, o); };
  const giftW = (k, o) => { const g = GP[S.order[k]]; return K.W(g[0], 0.3, g[1], o); };
  const nextG = () => (S.ph === 'gifts' ? S.order.findIndex((_, k) => !S.opened.includes(k) && S.tags[k] === S.tags.filter((_, j) => !S.opened.includes(j)).sort((a, b) => a - b)[0]) : -1);
  function lift() { if (S.ph !== 'star' || ctx.step !== 7) return; ctx.poke(); S.ph = 'up'; S.up = 0; K.sfx('whoosh'); }
  function light() {
    if (S.ph !== 'light' || ctx.step !== 7) return; ctx.poke(); S.ph = 'gifts'; save(); K.sfx('chime'); K.clap(true);
    K.burst(starW(K.v1), 0xfff0a0, 30); if (S.flakes) S.flakes.visible = true; K.say(T.allLit, 3); K.later(3200, () => { if (S.ph === 'gifts') K.say(T.gifts, 3.5); });
  }
  function openG(k) {
    if (S.ph !== 'gifts' || S.opened.includes(k) || S.fin) return; ctx.poke();
    const want = nextG(); if (k !== want) { S.shake[k] = 0.8; K.sfx('boing'); S.wrongs++; ctx.wrong(T.giftNo(S.tags[want])); return; }
    S.opened.push(k); save(); K.sfx('sparkle'); K.burst(giftW(k, K.v1), house().hex, 18);
    if (S.opened.length >= n()) { S.fin = true; K.toast('🔮', T.keep, 2200); K.later(1200, () => finale()); } else K.say(T.giftOk[S.opened.length % 3], 1.8);
  }
  function finale() { K.clap(true); K.sfx('fanfare'); const h = house().hex; for (let i = 0; i < 6; i++) K.later(i * 350, () => K.burst(K.W(TREE.x + Math.cos(i) * 1.4, 1.5 + i * 0.5, TREE.z + Math.sin(i) * 1.4, K.v2), h, 16)); K.say(T.merry, 4); K.later(3600, () => K.say(T.thanks, 3)); K.later(6200, () => K.done(7)); }
  K.addTarget({ id: 'bxm-star', spells: ['leviosa', 'lumos', 'incendio', 'accio', 'alohomora', 'reparo', 'aguamenti'], at: (o) => starW(o), ok: () => K.active && ctx.step === 7 && !!S.q && (S.ph === 'star' || S.ph === 'light'),
    cast: (k) => { if (S.ph === 'star') { if (k === 'leviosa') lift(); else { S.wrongs++; ctx.wrong(T.wrongLift); } } else if (k === 'lumos') light(); else { S.wrongs++; ctx.wrong(T.wrongLight); } } });
  return {
    room: 'greathall',
    begin(resumed, cp) {
      S.tags = (TAGS[K.lv()] || TAGS[1]).slice(); S.order = cp && Array.isArray(cp.order) && cp.order.length === n() ? cp.order : shuffle([...Array(n()).keys()]);
      S.ph = cp && ['light', 'gifts'].includes(cp.ph) ? cp.ph : 'star'; S.opened = cp && Array.isArray(cp.opened) ? cp.opened.filter(k => k < n()) : []; S.taps = 0; S.fin = false; save();
      K.say(resumed && S.ph !== 'star' ? T.back : T.s8in, 4);
    },
    enter(g) {
      hallBase(K, g, { more: [{ k: 'box', x: BOX.x, z: BOX.z, s: 0.5, col: 0x2a5a9a }] });
      K.elf(g, 3.9, -7.6, -2.2, 0x3a8a4a); K.elf(g, -1.6, -7.2, 2.4, 0x3a6ad8);
      const items = [{ x: 0, y: 0, z: 0, w: 0.62, h: 0.62, yaw: 0, flat: false, cell: CELL.star }];
      for (let i = 0; i < 9; i++) { const s = flameAt(i); items.push({ x: s.x, y: s.y, z: s.z, w: 0.3, h: 0.36, yaw: 0, flat: false, cell: CELL.flame }); }
      for (let h = 0; h < 8; h++) { const s = hookAt(h); items.push({ x: s.x, y: s.y - 0.12, z: s.z, w: 0.38, h: 0.38, yaw: 0, flat: false, cell: ornCell(OSH[h % 3], OCO[(h + 1) % 3]) }); }
      for (const [fy, a] of LIGHTS) { const s = spot(TREE, fy, a + FACE, {}, 1.0); items.push({ x: s.x, y: s.y, z: s.z, w: 0.26, h: 0.26, yaw: 0, flat: false, cell: CELL.glow }); }
      const PP = [['red', 'gold'], ['green', 'white'], ['purple', 'pink'], ['blue', 'gold']];
      S.order.forEach((gi, k) => items.push({ x: GP[gi][0], y: 0.3, z: GP[gi][1], w: 0.62, h: 0.62, yaw: 0, flat: false, cell: presCell(PP[k][0], PP[k][1]) }));
      S.order.forEach((gi, k) => items.push({ x: GP[gi][0], y: 0.9, z: GP[gi][1], w: 0.5, h: 0.5, yaw: 0, flat: false, cell: digCell(S.tags[k]) }));
      S.q = cards(items, 'bxm-feast', { depthWrite: false, order: 3 }); g.add(S.q);
      S.flakes = buildFlakes(140, { x0: -5, x1: 7, y0: 3.2, y1: 10, z0: -15, z1: -3, size: 0.1 }); S.flakes.visible = S.ph !== 'star' && S.ph !== 'up' && S.ph !== 'light'; g.add(S.flakes);
      S.framed = false;
    },
    leave() { S.q = null; S.flakes = null; if (S.ph === 'up') S.ph = 'light'; },
    tick(dt) {
      if (!S.q || ctx.step !== 7) return; const t = performance.now() / 1000, U = S.q.userData, lit = S.ph === 'gifts' || S.ph === 'fin';
      if (!S.framed) { S.framed = true; K.view(ST.x, ST.z, TREE.x, TREE.z, HALLVIEW); K.later(500, () => K.say(S.ph === 'star' ? T.s8in : S.ph === 'light' ? T.starUp : T.gifts, 3.5)); }
      if (S.ph === 'up') { S.up += dt / 2.2; if (S.up >= 1) { S.ph = 'light'; save(); K.burst(starW(K.v1), 0xfff0a0, 16); K.say(T.starUp, 3.5); } }
      if (S.ph === 'light' && K.lumosOn() && Math.hypot(player.pos.x - TREE.x, player.pos.z - TREE.z) < 11) light();
      if (S.flakes && S.flakes.visible) S.flakes.userData.tick(dt, t);
      const sp = starP(); Object.assign(U.items[0], sp); U.pose(0, { s: (S.ph === 'light' ? 1.15 + Math.sin(t * 4) * 0.1 : lit ? 1.4 : 1) * (S.glow && (S.ph === 'star' || S.ph === 'light') ? 1 + Math.abs(Math.sin(t * 3.3)) * 0.3 : 1), tint: lit ? 1.4 : 1 });
      for (let i = 0; i < 9; i++) U.pose(I0 + i, { s: lit ? 0.9 + Math.sin(t * 9 + i) * 0.1 : 0 });
      for (let h = 0; h < 8; h++) U.pose(IO + h, { tint: lit ? 1.25 : 0.75 });
      for (let i = 0; i < 12; i++) U.pose(IL + i, { s: lit ? 0.7 + Math.abs(Math.sin(t * 2 + i * 1.3)) * 0.4 : 0 });
      const ng = nextG();
      for (let k = 0; k < n(); k++) { const sh = S.shake[k] || 0; if (sh > 0) S.shake[k] = sh - dt; const show = lit && !S.opened.includes(k);
        U.pose(IG + k, { s: show ? (S.glow && k === ng ? 1 + Math.abs(Math.sin(t * 3.3)) * 0.25 : 1) : 0, rz: sh > 0 ? Math.sin(t * 30) * 0.25 : 0 }); U.pose(IG + n() + k, { s: show ? (sh > 0 ? 1.6 : 1) : 0 }); }
      billboard(K, S.q, [...Array(IG + n() * 2).keys()]);
      K.spell = S.ph === 'star' ? 'leviosa' : S.ph === 'light' ? 'lumos' : null;
    },
    tap(x, y) {
      if (S.ph === 'star' || S.ph === 'light') { if (K.near(starW(K.v1), x, y) > K.R() * 1.8) return false; const sp = S.ph === 'star' ? 'leviosa' : 'lumos';
        if (!K.onWheel(sp) || S.glow || S.taps >= 2) { S.taps = 0; if (S.ph === 'star') lift(); else light(); } else { S.taps++; K.say(S.taps >= 2 ? T.lightMore : (S.ph === 'star' ? T.starHow : T.lightHow), 3); } return true; }
      if (S.ph !== 'gifts') return S.ph === 'up';
      const k = K.pick(S.order.map((_, k) => (S.opened.includes(k) ? null : giftW(k, K.v2.clone()))), x, y, K.R() * 1.3); if (k < 0) return false; openG(k); return true;
    },
    glow(on) { S.glow = on; },
    goal(out) { if (S.ph === 'star' || S.ph === 'light') return starW(out); const k = nextG(); return k >= 0 ? giftW(k, out) : null; },
    next() { if (S.fin) return false; if (S.ph === 'star') lift(); else if (S.ph === 'light') light(); else if (S.ph === 'gifts') { const k = nextG(); if (k >= 0) openG(k); } return !S.fin; },
    pts: () => (S.q ? [K.W(BOX.x, 0.55, BOX.z), K.W(TOP.x, TOP.y, TOP.z), ...S.order.map((_, k) => giftW(k, K.W(0, 0, 0)))] : null),
    state: () => ({ s8: { ph: S.ph, tags: S.tags, order: S.order, opened: S.opened.slice(), next: nextG(), built: !!S.q, framed: S.framed, wrongs: S.wrongs, flakes: !!(S.flakes && S.flakes.visible), fin: S.fin } }),
    dbg: Object.assign(K.dbg, { starW: () => (S.q && (S.ph === 'star' || S.ph === 'light') ? starW(K.v1.clone()) : null), giftW: (k) => (S.q && S.ph === 'gifts' && !S.opened.includes(k) ? giftW(k, K.v1.clone()) : null) }),
  };
}
export const makeD = (K) => [step7(K), step8(K)];
