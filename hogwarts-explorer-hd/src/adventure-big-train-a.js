// "השרביט והרכבת", steps 1 and 2 on the shopping street `bhalley`. 1 the school list (a picture strip; level 3: riddle signs
// of colour + stars): walk to each shop on it and tap its door, or walk into the doorway; the thing hops into Harry's trolley;
// a shop not on the list tinkles "לא ברשימה"; level 2 keeps the list's order. 2 the bank's counter: a panel with the price, a
// purse and a tray of the quest's own coins (1, 2, 5); exactly the price, then ✔ (too much: the last coin hops back).
import { T, SHOP } from './adventure-big-train-words.js';
import { SLOT, LVSHOPS, doorAt, walkIn, BANK, SPAWN } from './adventure-big-train-alley.js';
import { CELL, shopPic, riddleArt } from './adventure-big-train-art.js';
import { atlas } from './adventure-big-train-art.js';
import { quadSet } from './adventure-big-treasure-build.js';
import { buildTrolley } from './adventure-big-train-figs.js';
import { strip, coinPanel } from './adventure-big-train-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';

export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const STREETVIEW = { pad: { pitch: 0.2, dist: 5.6, side: 0.22 }, phone: { pitch: 0.2, dist: 6.4, side: 0.08 } };
const N1 = { 1: 3, 2: 4, 3: 5 };

// ---------------- step 1: the school list ----------------
function step1(K) {
  const { ctx } = K;
  const S = { list: [], got: [], tro: null, q: null, fly: null, framed: false, glow: false, wrongs: 0, fin: false, near: null, taps: {} };
  const shops = () => LVSHOPS[K.lv()] || LVSHOPS[1];
  const save = () => K.cp({ list: S.list, got: S.got.slice() });
  const want = () => S.list.filter(k => !S.got.includes(k));
  const nextK = () => (K.lv() === 2 ? want()[0] : want()[0]) || null;
  const doorW = (k, o) => { const d = doorAt(k); return K.W(d.x, d.y, d.z, o); };
  function stripNow() {
    const lv = K.lv();
    strip({ key: 'list' + S.list.join() + lv, title: T.listT, items: S.list.map((k) => ({ art: lv === 3 ? (x, w) => riddleArt(x, k, w) : (x, w) => { x.fillStyle = '#fbf2d8'; x.fillRect(0, 0, w, w); shopPic(x, k, w); }, got: S.got.includes(k), now: lv === 2 && k === nextK() })) });
  }
  function visit(k) {
    if (ctx.step !== 0 || S.fin || S.fly || S.got.includes(k)) return; ctx.poke();
    if (!S.list.includes(k)) { K.sfx('tink', 1.6); S.wrongs++; ctx.wrong(T.notList); return; }
    if (K.lv() === 2 && k !== want()[0]) { K.sfx('tink', 1.2); S.wrongs++; ctx.wrong(T.notYet); return; }
    S.got.push(k); save(); K.sfx('pop'); stripNow();
    const d = doorAt(k), j = S.list.indexOf(k); S.fly = { j, t: 0, from: { x: d.x, y: 1.6, z: d.z } };
    K.say(T.got(k) + (K.lv() === 3 ? '' : ''), 2.4);
    if (!want().length) { S.fin = true; K.later(1500, () => { K.sfx('chime'); K.say(T.s1done, 3.5); }); K.later(3600, () => { strip(null); K.done(0); }); }
  }
  // where a thing rides on the trolley (room-local): stacked above the trunk
  const ride = (j) => { const t = S.tro, n = S.got.indexOf(S.list[j]), a = t.rotation.y, lx = ((n % 3) - 1) * 0.26, ly = 1.55 + Math.floor(n / 3) * 0.3; return { x: t.position.x + Math.cos(a) * lx, y: ly, z: t.position.z - Math.sin(a) * lx }; };
  return {
    room: 'bhalley',
    begin(resumed, cp) {
      const on = LVSHOPS[K.lv()] || LVSHOPS[1];
      S.list = cp && Array.isArray(cp.list) && cp.list.every(k => on.includes(k)) ? cp.list : shuffle(on.slice()).slice(0, N1[K.lv()] || 3);
      S.got = cp && Array.isArray(cp.got) ? cp.got.filter(k => S.list.includes(k)) : []; S.fin = false; S.fly = null; S.taps = {}; save();
      K.say(resumed && S.got.length ? T.back : K.lv() === 3 ? T.s1in3 : K.lv() === 2 ? T.s1in2 : T.s1in, 4);
    },
    enter(g) {
      S.tro = buildTrolley(); g.add(S.tro); S.framed = false;
      const items = S.list.map((k) => ({ x: 0, y: -9, z: 0, w: 0.34, h: 0.34, yaw: 0, flat: false, cell: CELL.item(k) }));
      for (const k of S.list) { const d = doorAt(k); items.push({ x: d.x - d.side * 0.1, y: 1.2, z: d.z, w: 1.9, h: 2.7, yaw: Math.PI / 2, flat: false, cell: CELL.glow }); }
      S.q = quadSet(items, atlas(), 8, 8, 'bht-list', { depthWrite: false, order: 3 }); g.add(S.q);
    },
    leave() { strip(null); S.q = null; S.tro = null; S.fly = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 0) return; const t = performance.now() / 1000, U = S.q.userData, n = S.list.length;
      if (!S.framed) { S.framed = true; K.view(SPAWN.x, SPAWN.z, 0, 0, STREETVIEW); K.snap(S.tro); stripNow(); K.later(600, () => K.say(T.s1in, 3)); }
      K.follow(S.tro, dt);
      S.list.forEach((k, j) => {
        const it = U.items[j];
        if (S.fly && S.fly.j === j) { const f = S.fly, r = ride(j), u = Math.min(1, f.t); f.t += dt / 0.9; Object.assign(it, { x: f.from.x + (r.x - f.from.x) * u, y: f.from.y + (r.y - f.from.y) * u + Math.sin(u * Math.PI) * 1.2, z: f.from.z + (r.z - f.from.z) * u }); if (f.t >= 1) S.fly = null; }
        else if (S.got.includes(k)) Object.assign(it, ride(j)); else it.y = -9;
        U.pose(j, { s: S.got.includes(k) || (S.fly && S.fly.j === j) ? 1 : 0 });
        const nk = nextK(); U.pose(n + j, { s: S.glow && k === nk ? 0.85 + Math.sin(t * 4) * 0.15 : 0 });
      });
      // walking into a doorway visits the shop (once, until Harry steps away)
      let nearK = null; for (const k of shops()) { const w = walkIn(k); if (Math.hypot(K.player.pos.x - w.x, K.player.pos.z - w.z) < 1.15) nearK = k; }
      if (!S.fly) { if (nearK && nearK !== S.near) visit(nearK); S.near = nearK; }   // (while an item still flies, a doorway waits: it is not used up)
      K.spell = null;
    },
    tap(x, y) { const on = shops(), i = K.pick(on.map(k => doorW(k)), x, y, K.R() * 1.8); if (i < 0) return false; visit(on[i]); return true; },
    glow(on) { S.glow = on; },
    goal(out) { const k = nextK(); if (!k) return null; const w = walkIn(k); return K.W(w.x, 0, w.z, out); },
    next() { if (S.fin) return false; if (S.fly) return true; const k = nextK(); if (k) visit(k); return !S.fin; },
    fast() { strip(null); },
    line: () => null,
    pts: () => { const k = nextK(); return S.q && k ? [doorW(k)] : null; },
    state: () => ({ s1: { list: S.list.slice(), got: S.got.slice(), next: nextK(), shops: shops().slice(), built: !!S.q, framed: S.framed, wrongs: S.wrongs, fin: S.fin, strip: !!document.querySelector('#bhtStrip.on') } }),
    dbg: Object.assign(K.dbg, { doorW: (k) => (S.q ? doorW(typeof k === 'number' ? shops()[k] : k, K.v1.clone()) : null), walkIn: (k) => walkIn(k), slot: (k) => SLOT[k], shopName: (k) => SHOP[k] }),
  };
}

// ---------------- step 2: the bank's counter ----------------
const TRAY = { 1: { 1: 5, 2: 3 }, 2: { 1: 4, 2: 4, 5: 2 }, 3: { 1: 1, 2: 3, 5: 2 } };
function prices(lv) { if (lv === 1) return [rnd(3, 5), rnd(2, 5)]; if (lv === 2) return [rnd(6, 10), rnd(6, 10)]; return [rnd(8, 11), rnd(9, 13), rnd(12, 15)]; }
function step2(K) {
  const { ctx } = K;
  const S = { prices: [], round: 0, purse: [], left: {}, p: null, tro: null, framed: false, openT: 0, glow: false, wrongs: 0, fin: false, busy: false };
  const price = () => S.prices[S.round] || 0, sum = () => S.purse.reduce((a, v) => a + v, 0);
  const save = () => K.cp({ prices: S.prices, round: S.round });
  const fresh = () => { S.purse = []; S.left = { ...TRAY[K.lv()] }; };
  const best = () => { const need = price() - sum(); if (need === 0) return 'ok'; for (const v of [5, 2, 1]) if (S.left[v] > 0 && v <= need) { if (v === 2 && need % 2 === 1 && need - 2 < 1 && !S.left[1]) continue; return v; } return null; };
  function paint() { if (!S.p) return; S.p.set(price(), S.purse, S.left); S.p.glow(S.glow ? best() : null); }
  function tray(v) {
    if (ctx.step !== 1 || S.fin || S.busy || !(S.left[v] > 0)) return; ctx.poke();
    S.left[v]--; S.purse.push(v); K.sfx('tink', 1 + v * 0.05); paint();
    if (sum() > price()) { S.busy = true; S.wrongs++; K.later(600, () => { const w = S.purse.pop(); S.left[w]++; S.busy = false; paint(); }); ctx.wrong(T.tooMuch); }
  }
  function back(i) { if (S.busy || S.fin || i >= S.purse.length) return; ctx.poke(); const v = S.purse.splice(i, 1)[0]; S.left[v]++; K.sfx('pop'); paint(); }
  function ok() {
    if (ctx.step !== 1 || S.fin || S.busy) return; ctx.poke();
    if (sum() < price()) { if (S.p) S.p.shake(); S.wrongs++; ctx.wrong(T.fewCoins); return; }
    if (sum() > price()) return;
    S.busy = true; K.sfx('chime'); K.say(T.payOk[S.round % 2], 2.2); K.burst(K.W(0, 1.4, -15.2, K.v1), 0xffd040, 16);
    if (S.round + 1 >= S.prices.length) { S.fin = true; K.later(1400, () => { K.say(T.s2done, 3.5); }); K.later(3200, () => { closePanel(); S.p = null; K.done(1); }); return; }
    K.later(1300, () => { S.round++; fresh(); save(); S.busy = false; paint(); });
  }
  function open() { if (S.p || S.fin || !S.framed) return; S.p = coinPanel({ onTray: tray, onPurse: back, onOk: ok }); paint(); }
  return {
    room: 'bhalley',
    begin(resumed, cp) {
      S.prices = cp && Array.isArray(cp.prices) && cp.prices.length ? cp.prices : prices(K.lv()); S.round = cp ? Math.min(cp.round | 0, S.prices.length - 1) : 0;
      fresh(); S.fin = false; S.busy = false; S.p = null; save(); K.say(resumed ? T.back : T.s2in, 4);
    },
    enter(g) { S.tro = buildTrolley(); g.add(S.tro); S.framed = false; S.openT = 0; K.col([{ type: 'circle', x: 1.4, z: BANK.stand.z + 0.4, r: 0.6 }]); },
    leave() { if (panelKind() === 'bhtcoins') closePanel(); S.p = null; S.tro = null; },
    tick(dt) {
      if (!S.tro || ctx.step !== 1) return;
      if (!S.framed) { S.framed = true; K.view(BANK.stand.x, BANK.stand.z, 0, -16, { pad: { pitch: 0.16, dist: 4.4, side: 0.35 }, phone: { pitch: 0.18, dist: 5.2, side: 0.15 } }); S.tro.position.set(1.4, 0, BANK.stand.z + 0.4); S.tro.rotation.y = Math.PI; }
      if (!S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2) open(); }
      K.spell = null;
    },
    tap: () => false,
    glow(on) { S.glow = on; paint(); },
    goal: (out) => K.W(0, 1.2, -15.2, out),
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } if (S.busy) return true; const b = best(); if (b === 'ok') ok(); else if (b) tray(b); else { while (S.purse.length) back(0); } return !S.fin; },
    pts: () => (S.tro ? [K.W(0, 1.3, -15.2)] : null),
    state: () => ({ s2: { prices: S.prices.slice(), round: S.round, price: price(), purse: S.purse.slice(), sum: sum(), left: { ...S.left }, best: best(), built: !!S.tro, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, busy: S.busy, fin: S.fin } }),
  };
}
export const makeA = (K) => [step1(K), step2(K)];
