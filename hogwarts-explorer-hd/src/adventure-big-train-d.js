// "השרביט והרכבת", steps 7 and 8 in the carriage `bhcar`. 7 the sweets trolley rolls up the corridor (a bell, no figure);
// share the sweets fairly: deal them one by one onto the friends' plates, then ✔ (uneven: the plates wobble and the sweets go
// back; level 3 first picks "how many each?" from three numbers). 8 the journey: picture cards of what passes the window, tap
// them in the trip's order (city ... castle; level 3 a look-alike pair: the lake by day and at dusk); each right card slides the
// window on. At the castle: Lumos at the compartment lantern (or a tap after two tries), everyone cheers, the finale.
import { T, SWEET, TRIP } from './adventure-big-train-words.js';
import { CAR, WIN } from './adventure-big-train-rooms.js';
import { CELL, BANDS, atlas } from './adventure-big-train-art.js';
import { quadSet } from './adventure-big-treasure-build.js';
import { buildSweetCart, buildFriend, buildCage, FRIENDS } from './adventure-big-train-figs.js';
import { sweetPanel, tripPanel } from './adventure-big-train-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { shuffle } from './adventure-big-train-a.js';
import { house } from './adventure-big-train.js';

export const CARVIEW = { pad: { pitch: 0.28, dist: 2.5, side: 0.25 }, phone: { pitch: 0.16, dist: 2.3, side: 0.08 } };
// the friends on the benches (as many as plates, up to 3) + Hedwig's cage on the rack; kids[] bounce when they cheer
function crew(K, g, n) {
  const kids = [];
  for (let i = 0; i < Math.min(3, n); i++) { const [x, z, yaw] = CAR.kids[i], k = buildFriend(...FRIENDS[i]); k.position.set(x, -0.08, z); k.rotation.y = yaw; k.userData.base = -0.08; k.userData.ph = i * 1.7; g.add(k); kids.push(k); }
  const c = buildCage(); c.position.set(0.24, CAR.table.y + 0.03, CAR.table.z + 0.05); c.rotation.y = 0.3; c.scale.setScalar(0.8); g.add(c);   // (Hedwig on the window table: in view, under the lantern)
  return kids;
}
function bob(kids, cheer, t) { for (const k of kids) k.position.y = k.userData.base + (cheer ? Math.abs(Math.sin(t * 8 + k.userData.ph)) * 0.12 : Math.abs(Math.sin(t * 1.5 + k.userData.ph)) * 0.015); }
const RND = { 1: [[4, 2]], 2: [[6, 2], [9, 3]], 3: [[12, 3], [12, 4]] };

// ---------------- step 7: sharing sweets ----------------
function step7(K) {
  const { ctx } = K;
  const S = { rounds: [], round: 0, plates: [], left: 0, picked: null, p: null, cart: null, kids: [], roll: 0, framed: false, openT: 0, glow: false, wrongs: 0, fin: false, busy: false, cheer: 0 };
  const save = () => K.cp({ round: S.round });
  const R = () => S.rounds[S.round] || [4, 2];
  const each = () => R()[0] / R()[1];
  const choices = () => { const e = each(); return [e - 1, e, e + 1].filter(v => v > 0).concat(e === 1 ? [3] : []).slice(0, 3); };
  const sweet = () => (S.round % 2 ? '🍬' : '🐸');
  const fresh = () => { S.plates = Array(R()[1]).fill(0); S.left = R()[0]; S.picked = K.lv() === 3 ? null : each(); };
  const best = () => { if (S.picked == null) return 'n' + each(); if (S.left > 0) { let b = 0; S.plates.forEach((v, i) => { if (v < S.plates[b]) b = i; }); return b; } return 'ok'; };
  function paint() { if (!S.p) return; S.p.set(S.left, S.plates, S.picked); S.p.glow(S.glow ? best() : null); }
  function onPick(n) { if (S.fin || S.busy || S.picked != null) return; ctx.poke(); if (n !== each()) { S.wrongs++; S.p.shakeNum(n); ctx.wrong(T.pickNo); return; } S.picked = n; K.sfx('chime'); K.say(T.shareOk.replace('!', '') + ' ✨', 1.6); paint(); }
  function onPlate(i) { if (S.fin || S.busy || S.picked == null || S.left <= 0) return; ctx.poke(); S.plates[i]++; S.left--; K.sfx('pop'); paint(); }
  function ok() {
    if (ctx.step !== 6 || S.fin || S.busy || S.picked == null) return; ctx.poke();
    if (S.left > 0) { S.wrongs++; ctx.wrong(T.pileLeft); return; }
    if (!S.plates.every(v => v === S.plates[0])) { S.wrongs++; S.busy = true; S.p.wobble(); ctx.wrong(T.uneven); K.later(1100, () => { S.busy = false; S.plates.fill(0); S.left = R()[0]; paint(); }); return; }
    S.busy = true; S.cheer = 2; K.sfx('tada'); K.say(T.shareOk, 2.4);
    if (S.round + 1 >= S.rounds.length) { S.fin = true; K.later(1600, () => K.say(T.s7done, 3.5)); K.later(3400, () => { closePanel(); S.p = null; K.done(6); }); return; }
    K.later(1800, () => { S.round++; save(); fresh(); S.busy = false; closePanel(); S.p = null; open(); });
  }
  function open() { if (S.p || S.fin || !S.framed || S.roll < 1) return; S.p = sweetPanel(R()[1], sweet(), { pick: K.lv() === 3 ? choices() : null, onPick, onPlate, onOk: ok }); paint(); }
  return {
    room: 'bhcar',
    begin(resumed, cp) { S.rounds = RND[K.lv()] || RND[1]; S.round = cp ? Math.min(cp.round | 0, S.rounds.length - 1) : 0; fresh(); S.fin = false; S.busy = false; S.p = null; save(); K.say(resumed ? T.back : T.s7in, 4); },
    enter(g) { S.kids = crew(K, g, 3); S.cart = buildSweetCart(); S.cart.position.set(-4.2, 0, CAR.cart.z); g.add(S.cart); S.roll = 0; S.framed = false; S.openT = 0; WIN.band = 1; },
    leave() { if (panelKind() === 'bhtsweets') closePanel(); S.p = null; S.cart = null; S.kids = []; },
    tick(dt) {
      if (!S.cart || ctx.step !== 6) return; const t = performance.now() / 1000;
      if (!S.framed) { S.framed = true; K.view(CAR.stand.x, CAR.stand.z, 0, -1.9, CARVIEW); }
      if (S.roll < 1) { S.roll = Math.min(1, S.roll + dt / 3); S.cart.position.x = -4.2 + S.roll * 3.4; if (S.roll >= 1) { K.sfx('tink', 4); K.sfx('tink', 6); } }
      else if (!S.p && !S.fin) { S.openT += dt; if (S.openT > 0.6) open(); }
      if (S.cheer > 0) S.cheer -= dt; bob(S.kids, S.cheer > 0, t);
      K.spell = null;
    },
    tap: () => false,
    glow(on) { S.glow = on; paint(); },
    goal: () => null,
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } if (S.busy) return true; const b = best(); if (typeof b === 'string' && b[0] === 'n') onPick(+b.slice(1)); else if (b === 'ok') ok(); else onPlate(b); return !S.fin; },
    pts: () => (S.cart ? [K.W(0, CAR.win.y, CAR.win.z)] : null),
    state: () => ({ s7: { round: S.round, rounds: S.rounds.map(r => r.join('/')), plates: S.plates.slice(), left: S.left, picked: S.picked, each: each(), choices: K.lv() === 3 ? choices() : null, best: best(), built: !!S.cart, rolled: S.roll >= 1, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, busy: S.busy, fin: S.fin, sweet: sweet() === '🐸' ? SWEET.frog : SWEET.candy } }),
  };
}

// ---------------- step 8: the journey, the lantern, the finale ----------------
const TRIPS = { 1: ['city', 'hills', 'castle'], 2: ['city', 'fields', 'lake', 'castle'], 3: ['city', 'fields', 'lake', 'dusk', 'castle'] };
function step8(K) {
  const { ctx } = K;
  const S = { order: [], deck: [], got: 0, ph: 'cards', p: null, q: null, kids: [], framed: false, openT: 0, glow: false, wrongs: 0, fin: false, taps: 0, cheer: 0, fx: 0 };
  const save = () => K.cp({ got: S.got, deck: S.deck, lamp: S.ph !== 'cards' });
  const lampW = (o) => K.W(CAR.lantern[0], CAR.lantern[1], CAR.lantern[2], o);
  function card(i) {
    if (ctx.step !== 7 || S.ph !== 'cards' || S.fin || !S.p) return; ctx.poke();
    if (S.deck[i] !== S.order[S.got]) { S.wrongs++; S.p.shake(i); ctx.wrong(T.cardNo); return; }
    S.got++; S.p.done(i, S.got); WIN.band = BANDS.indexOf(S.deck[i]); WIN.boost = 1.2; K.sfx('whoosh'); save();
    if (S.got >= S.order.length) { S.ph = 'lamp'; save(); K.later(1200, () => { closePanel(); S.p = null; K.say(T.castleOk, 4); }); } else K.say(T.cardOk[S.got % 3], 1.6);
    if (S.p) S.p.glow(S.glow ? S.deck.indexOf(S.order[S.got]) : null);
  }
  function lamp() {
    if (ctx.step !== 7 || S.ph !== 'lamp' || S.fin) return; ctx.poke();
    S.ph = 'lit'; S.fin = true; S.cheer = 5; S.fx = 4; save(); K.sfx('fanfare'); K.sfx('sparkle'); K.say(T.arrived, 4);
    K.later(4200, () => K.done(7));
  }
  K.addTarget({ id: 'bht-lantern', spells: ['incendio', 'leviosa', 'accio', 'alohomora', 'aguamenti', 'reparo'], at: (o) => lampW(o), ok: () => K.active && ctx.step === 7 && S.ph === 'lamp', cast: () => { S.wrongs++; ctx.wrong(T.wrongLight || T.lampHow); } });
  function open() { if (S.p || S.ph !== 'cards' || !S.framed) return; S.p = tripPanel(S.deck, { onCard: card }); S.deck.forEach((k, i) => { const j = S.order.indexOf(k); if (j < S.got) S.p.done(i, j + 1); }); S.p.glow(S.glow ? S.deck.indexOf(S.order[S.got]) : null); }
  return {
    room: 'bhcar',
    begin(resumed, cp) {
      S.order = TRIPS[K.lv()] || TRIPS[1]; S.deck = cp && Array.isArray(cp.deck) && cp.deck.length === S.order.length ? cp.deck : shuffle(S.order.slice());
      S.got = cp ? Math.min(cp.got | 0, S.order.length) : 0; S.ph = cp && cp.lamp ? 'lamp' : 'cards'; S.fin = false; S.taps = 0; S.p = null; save(); K.say(resumed ? T.back : T.s8in, 4);
    },
    enter(g) {
      S.kids = crew(K, g, 3); S.framed = false; S.openT = 0;
      WIN.band = S.got > 0 ? BANDS.indexOf(S.order[S.got - 1]) : 0;
      const items = [{ x: CAR.lantern[0], y: CAR.lantern[1], z: CAR.lantern[2], w: 0.5, h: 0.5, yaw: 0, flat: false, cell: CELL.lampOff }, { x: CAR.lantern[0], y: CAR.lantern[1], z: CAR.lantern[2] + 0.03, w: 0.75, h: 0.75, yaw: 0, flat: false, cell: CELL.lampOn }];
      for (let k = 0; k < 10; k++) items.push({ x: 0, y: -9, z: 0, w: 0.16, h: 0.16, yaw: 0, flat: false, cell: CELL.spark });
      S.q = quadSet(items, atlas(), 8, 8, 'bht-lantern', { depthWrite: false, order: 3 }); g.add(S.q);
    },
    leave() { if (panelKind() === 'bhttrip') closePanel(); S.p = null; S.q = null; S.kids = []; },
    tick(dt) {
      if (!S.q || ctx.step !== 7) return; const t = performance.now() / 1000, U = S.q.userData;
      if (!S.framed) { S.framed = true; K.view(CAR.stand.x, CAR.stand.z, 0, -1.9, CARVIEW); }
      if (!S.p && S.ph === 'cards') { S.openT += dt; if (S.openT > 1.0) open(); }
      const lit = S.ph === 'lit'; U.pose(0, { s: lit ? 0 : 1 }); U.pose(1, { s: lit ? 1 + Math.sin(t * 3) * 0.05 : S.ph === 'lamp' && S.glow ? 0.45 + Math.sin(t * 4) * 0.15 : 0 });
      if (S.ph === 'lamp' && K.lumosOn()) lamp();
      for (let k = 0; k < 10; k++) { const it = U.items[2 + k], a = t * 1.6 + k * 0.63, r = 0.5 + (k % 3) * 0.3; it.x = Math.cos(a) * r; it.y = 1.2 + ((t * 0.5 + k * 0.1) % 1) * 1.2; it.z = -0.6 + Math.sin(a) * r * 0.6; U.pose(2 + k, { s: lit ? 1 : 0 }); }
      if (S.fx > 0) { S.fx -= dt; if (Math.floor(S.fx * 2) !== Math.floor((S.fx + dt) * 2)) K.burst(K.W((Math.random() - 0.5) * 2, 1.6 + Math.random() * 0.6, -0.8, K.v1), house().hex, 14); }
      if (S.cheer > 0) S.cheer -= dt; bob(S.kids, S.cheer > 0, t);
      K.spell = S.ph === 'lamp' ? 'lumos' : null;
    },
    tap(x, y) {
      if (S.ph !== 'lamp') return false; if (K.near(lampW(K.v1), x, y) > K.R() * 1.8) return false;
      if (!K.onWheel('lumos') || S.glow || S.taps >= 2) lamp(); else { S.taps++; K.say(S.taps >= 2 ? T.lampMore : T.lampHow, 3); } return true;
    },
    glow(on) { S.glow = on; if (S.p) S.p.glow(on ? S.deck.indexOf(S.order[S.got]) : null); },
    goal: (out) => (S.ph === 'lamp' ? lampW(out) : null),
    next() { if (S.fin) return false; if (S.ph === 'cards') { if (!S.p) { open(); return true; } card(S.deck.indexOf(S.order[S.got])); return true; } if (S.ph === 'lamp' && !S.p) { lamp(); return false; } return true; },
    pts: () => (S.q ? [lampW(), K.W(0, CAR.win.y, CAR.win.z)] : null),
    state: () => ({ s8: { order: S.order.slice(), deck: S.deck.slice(), got: S.got, ph: S.ph, band: WIN.band, names: S.deck.map(k => TRIP[k]), built: !!S.q, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { lanternW: () => (S.q && S.ph === 'lamp' ? lampW(K.v1.clone()) : null) }),
  };
}
export const makeD = (K) => [step7(K), step8(K)];
