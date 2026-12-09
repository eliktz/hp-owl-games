// "יום החיות של האגריד", steps 1 and 2. 1 by the hut's west wall: fill Hagrid's feed basket; the things lie on the lawn
// (pictures on the strip at the bottom; a phone: in the tracker line); one, the seed bag, hangs on a high hook on the hut wall
// (Accio brings it; a tap brings it after two tries or from rung 2); a thing not on the list wiggles and stays. 2 at the
// paddock: Buckbeak. The bow (a big button; Harry bows, then three dots count while nobody touches; a touch only restarts
// the count), Buckbeak bows back; then the fish: Hagrid's sign says how many, tap that many from the basket, then ✔.
import { Vector3 } from 'three';
import { T } from './adventure-big-creatures-words.js';
import { cards, CELL, buildProps } from './adventure-big-creatures-build.js';
import { feedStrip, bowPanel, fishPanel } from './adventure-big-creatures-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { BB } from './adventure-big-creatures-bb.js';

export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// a stand point and a look point: the local frame (+lz = the way Harry looks, +lx = to his LEFT on screen)
export function frameOf(sx, sz, tx, tz) { const yaw = Math.atan2(tx - sx, tz - sz), c = Math.cos(yaw), s = Math.sin(yaw); return { sx, sz, tx, tz, yaw, x: (lx, lz) => sx + lx * c + lz * s, z: (lx, lz) => sz - lx * s + lz * c, ox: (bx, lx, dz) => bx + lx * c + dz * s, oz: (bz, lx, dz) => bz - lx * s + dz * c }; }
export function billboard(K, q, list) { const c = K.ctx.camera.position; for (const i of list) { const it = q.userData.items[i]; it.yaw = Math.atan2(c.x - it.x, c.z - it.z); q.userData.pose(i, {}); } }
export const SPELL_ACCIO = ['accio', 'leviosa', 'incendio', 'alohomora', 'reparo', 'engorgio', 'reducio', 'glisseo', 'diffindo', 'aguamenti'];

// ---------------- step 1: the feed basket ----------------
const F1 = frameOf(76.5, 40.5, 82, 42);
const HOOK = { x: 81.7, z: 41.9, y: 1.9 };   // the seed bag under a peg on the hut's west wall (wall at x ~82.1)
const SPOT = { carrot: [-1.1, 3.1], apple: [1.5, 4.3], fish: [0.2, 5.5], lettuce: [-2.0, 4.9], boot: [2.4, 3.0], teapot: [-0.3, 3.9] };
const LIST = { 1: ['carrot', 'apple', 'seeds'], 2: ['carrot', 'apple', 'fish', 'seeds'], 3: ['carrot', 'apple', 'fish', 'lettuce', 'seeds'] };
const DECOY = ['boot', 'teapot'];
const EMO = { carrot: '🥕', apple: '🍎', fish: '🐟', lettuce: '🥬', seeds: '🌾' };
function step1(K) {
  const { ctx, player } = K;
  const S = { P: {}, list: [], ids: [], found: [], q: null, fly: {}, wig: {}, glow: false, wrongs: 0, highTaps: 0, framed: false, tw: 3 };
  const left = () => S.list.filter(id => !S.found.includes(id));
  const next = () => left().find(id => id !== 'seeds') || left()[0] || null;
  const iW = (id, o = new Vector3()) => { const s = S.P[id], f = S.fly[id]; if (!s) return null; if (f != null) { const u = Math.min(1, f), p = player.pos; return o.set(s.x + (p.x - s.x) * u, s.y + (p.y + 1.2 - s.y) * u + Math.sin(u * Math.PI) * 0.6, s.z + (p.z - s.z) * u); } return o.set(s.x, s.y, s.z); };
  const basketW = (o = new Vector3()) => K.W(F1.x(1.3, 1.7), 0.5, F1.z(1.3, 1.7), o);
  const save = () => K.cp({ found: S.found.slice() });
  function got(id) {
    if (S.found.includes(id) || ctx.step !== 0) return;
    S.found.push(id); delete S.fly[id]; save(); ctx.poke(); K.sfx('sparkle'); K.burst(basketW(), 0xffe07a, 14); paint(); feedStrip(S.list, S.found);
    const n = S.found.length; K.toast('🧺', n + ' / ' + S.list.length, 1000);
    if (n >= S.list.length) { K.say(T.s1done, 3.5); K.later(2400, () => { feedStrip(null); K.done(0); }); }
    else if (left().every(i => i === 'seeds')) K.say(T.high, 3.5); else K.say(T.feedOk[n % 3], 2.2);
  }
  function fetch(id) { if (S.found.includes(id) || S.fly[id] != null) return; S.fly[id] = 0.001; ctx.poke(); K.sfx('whoosh'); }
  function paint() { if (!S.q) return; S.ids.forEach((id, i) => S.q.userData.pose(i, { s: S.found.includes(id) ? 0 : 1 })); }
  K.addTarget({ id: 'bcr-seeds', spells: SPELL_ACCIO, overhead: true, at: (o) => iW('seeds', o) || o.set(0, -999, 0), ok: () => K.active && ctx.step === 0 && !!S.q && !S.found.includes('seeds') && S.fly.seeds == null,
    cast: (k) => { if (k === 'accio') fetch('seeds'); else { S.wrongs++; ctx.wrong(T.wrongSpell); } } });
  const tapHigh = () => !K.onWheel('accio') || S.glow || S.highTaps >= 2;
  return {
    line: () => (K.phone() && left().length && S.framed ? T.feedLine + left().map(id => EMO[id]).join(' ') : null),
    begin(resumed, cp) {
      S.list = (LIST[K.lv()] || LIST[1]).slice(); S.ids = [...S.list, ...DECOY]; S.highTaps = 0;
      const ph = K.phone(), sz = ph ? 1.0 : 0.8; S.sz = sz;
      for (const id of S.ids) { if (id === 'seeds') { S.P[id] = { x: HOOK.x - 0.08, y: K.hAt(HOOK.x, HOOK.z) + HOOK.y, z: HOOK.z }; continue; } const [lx, lz0] = SPOT[id], lz = ph ? lz0 * 1.15 + 0.6 : lz0, x = F1.x(ph ? lx * 0.6 + 0.2 : lx, lz), z = F1.z(ph ? lx * 0.6 + 0.2 : lx, lz); S.P[id] = { x, y: K.hAt(x, z) + sz / 2 + 0.02, z }; }
      S.found = cp && Array.isArray(cp.found) ? cp.found.filter(id => S.list.includes(id)) : []; S.fly = {}; save();
      K.say(resumed && S.found.length ? T.back : T.s1in, 4);
    },
    enter(g) {
      S.q = cards(S.ids.map((id) => { const s = S.P[id]; return { x: s.x, y: s.y, z: s.z, w: id === 'seeds' ? 0.8 : S.sz, h: id === 'seeds' ? 0.8 : S.sz, yaw: id === 'seeds' ? -Math.PI / 2 : 0, flat: false, cell: CELL[id] }; }), 'bcr-feed', { order: 2 });
      g.add(S.q); g.add(buildProps([{ k: 'basket', x: F1.x(1.3, 1.7), z: F1.z(1.3, 1.7) }, { k: 'hook', x: HOOK.x, z: HOOK.z, h: HOOK.y + 0.42, ry: -Math.PI / 2 }], K.hAt));
      paint(); S.fly = {}; S.framed = false;
    },
    leave() { S.q = null; S.fly = {}; feedStrip(null); },
    tick(dt) {
      if (!S.q || ctx.step !== 0) return; const T0 = performance.now() / 1000;
      if (!S.framed) { S.framed = true; K.view(F1.sx, F1.sz, F1.tx, F1.tz, { pad: { pitch: 0.3, dist: 5.2, side: 0.0 }, phone: { pitch: 0.32, dist: 6.6, side: 0.12 } }); feedStrip(S.list, S.found); K.later(600, () => K.say(T.s1in, 3.5)); }
      for (const id in S.fly) { S.fly[id] += dt / 1.3; const i = S.ids.indexOf(id), it = S.q.userData.items[i], v = iW(id, K.v1); it.x = v.x; it.y = v.y; it.z = v.z; if (S.fly[id] >= 1) got(id); }
      S.ids.forEach((id, i) => { if (S.found.includes(id) || S.fly[id] != null) return; const w = S.wig[id] || 0; if (w > 0) S.wig[id] = w - dt; S.q.userData.pose(i, { rz: w > 0 ? Math.sin(T0 * 30) * 0.3 : (id === 'seeds' ? Math.sin(T0 * 1.5) * 0.08 : 0), s: S.glow && id === next() ? 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.35 : 1 }); });
      billboard(K, S.q, S.ids.map((id, i) => i).filter(i => S.ids[i] !== 'seeds'));
      S.tw -= dt; if (S.tw <= 0) { const L = left(); S.tw = 9 / Math.max(1, L.length); S.twi = ((S.twi || 0) + 1) % Math.max(1, L.length); if (L.length) { const v = iW(L[S.twi], K.v1); ctx.burst(v.x, v.y + 0.2, v.z, 0xfff4d0, 8, 0.9, 0.9, 0.16, -0.25); } }
      for (const id of left()) { if (id === 'seeds') continue; const s = S.P[id]; if (Math.hypot(player.pos.x - s.x, player.pos.z - s.z) < 1.0) got(id); }   // walking onto it picks it up
      K.spell = left().length && left().every(i => i === 'seeds') && K.onWheel('accio') ? 'accio' : null;
    },
    tap(x, y) {
      const i = K.pick(S.ids.map(id => (S.found.includes(id) || S.fly[id] != null ? null : iW(id))), x, y, K.R() * 1.5);
      if (i < 0) return false; const id = S.ids[i];
      if (!S.list.includes(id)) { S.wig[id] = 0.6; K.sfx('boing'); S.wrongs++; ctx.wrong(T.notList); return true; }
      if (id !== 'seeds') got(id);
      else if (tapHigh()) fetch(id); else { S.highTaps++; S.wig.seeds = 0.5; K.say(S.highTaps >= 2 ? T.tapMore : T.highHow, 3); }
      return true;
    },
    glow(on) { S.glow = on; },
    goal(out) { const id = next(); return id ? iW(id, out) : null; },
    next() { const id = next(); if (!id) return false; if (id === 'seeds') fetch(id); else got(id); return left().length > 1; },
    fast() { feedStrip(null); },
    state: () => ({ s1: { list: S.list, ids: S.ids, found: S.found.slice(), wrongs: S.wrongs, built: !!S.q, framed: S.framed, next: next(), highTaps: S.highTaps, strip: !!document.querySelector('#bcrFeed.on') } }),
    dbg: Object.assign(K.dbg, { feedW: (id) => (S.q && !S.found.includes(id) && S.fly[id] == null ? iW(id) : null) }),
  };
}

// ---------------- step 2: Buckbeak ----------------
// the quest's Buckbeak on the paddock's west side, facing Harry; Hagrid (the paddock teacher) stands beyond him. The view looks
// north: looking south or west from the paddock the castle fills an iPad lens (measured 158 draws / 309k tris), north it does not
export const BBQ = { x: 69.3, z: 43.6, yaw: Math.atan2(0.7, -4.4) };   // (0.9 m clear of the pen fence, r 3.2 round (74, 45))
const F2 = frameOf(70.0, 39.2, BBQ.x, BBQ.z);   // (Buckbeak a little left of Hagrid on screen: both read)
const ROUNDS = { 1: 1, 2: 2, 3: 2 };
function wantOf(lv) { if (lv === 1) return { n: rnd(2, 3) }; if (lv === 2) return { n: rnd(3, 5) }; const a = rnd(2, 4), b = rnd(1, 6 - a); return { n: a + b, a, b }; }   // (a sum of at most 6 of the 7 fish: one too many is always possible)
function step2(K) {
  const { ctx } = K;
  const S = { ph: 'bow', count: -1, ct: 0, round: 0, want: null, n: 0, p: null, q: null, framed: false, glow: false, wrongs: 0, early: 0, shake: 0, fin: false, openT: 0, onDown: null };
  const save = () => K.cp({ bow: S.ph !== 'bow', round: S.round });
  const fishW = (i, o = new Vector3()) => K.W(F2.ox(BBQ.x, (i - 3) * 0.3, -1.9), 0.15, F2.oz(BBQ.z, (i - 3) * 0.3, -1.9), o);
  function listen(on) { if (on && !S.onDown) { S.onDown = () => early(); document.addEventListener('pointerdown', S.onDown, true); } else if (!on && S.onDown) { document.removeEventListener('pointerdown', S.onDown, true); S.onDown = null; } }
  function early() { if (S.count < 0 || S.ph !== 'bow') return; S.early++; S.count = 0; S.ct = 0; if (S.p) S.p.dots(0); K.say(T.bowEarly, 2.6); }
  function startBow() { if (S.ph !== 'bow' || S.count >= 0) return; ctx.poke(); K.sfx('soft'); S.count = 0; S.ct = 0; K.bb.bowHarry(true); if (S.p) { S.p.hideBtn(true); S.p.dots(0); } K.say(T.bowWait, 3); setTimeout(() => listen(true), 450); }
  function bowed() {
    listen(false); S.count = -1; K.bb.bowHarry(false); K.bb.replay('Bow', 0.35); K.sfx('chime'); S.ph = 'fish'; save(); ctx.poke();
    K.say(T.bowOk, 3.5); K.later(900, () => { if (panelKind() === 'bcrbow') closePanel(); S.p = null; }); K.later(3200, () => { newRound(); open(); });
  }
  function newRound() { S.want = wantOf(K.lv()); S.n = 0; paintFish(); }
  const sign = () => (S.want.a ? T.wantsSum(S.want.a, S.want.b) : T.wants(S.want.n));
  function open() {
    if (S.p || S.fin || !S.framed) return;
    if (S.ph === 'bow') { if (panelKind() === 'bcrbow') return; S.p = bowPanel({ onBow: startBow }); S.p.glow(S.glow); if (S.count >= 0) { S.p.hideBtn(true); S.p.dots(S.count); } return; }
    if (!S.want) newRound();
    S.p = fishPanel(sign(), { onFish: addFish, onOk: ok }); S.p.set(S.n); if (S.glow) S.p.glow(S.n < S.want.n ? 'fish' : 'ok'); K.say(sign(), 3);
  }
  function paintFish() { if (!S.q) return; for (let i = 0; i < 7; i++) S.q.userData.pose(i, { s: i < S.n ? 1 : 0 }); }
  function addFish() { if (S.ph !== 'fish' || S.fin || S.n >= 7) return; S.n++; ctx.poke(); K.sfx('tink', 1 + S.n * 0.1); if (S.p) { S.p.set(S.n); if (S.glow) S.p.glow(S.n < S.want.n ? 'fish' : 'ok'); } paintFish(); }
  function ok() {
    if (S.ph !== 'fish' || S.fin) return; ctx.poke();
    if (S.n > S.want.n) { S.shake = 1.0; S.n = S.want.n; paintFish(); if (S.p) { S.p.set(S.n); S.p.shake(); } K.sfx('boing'); S.wrongs++; ctx.wrong(T.tooMany); return; }
    if (S.n < S.want.n) { if (S.p) S.p.shake(); S.wrongs++; ctx.wrong(T.tooFew); return; }
    K.bb.replay('Nuzzle', 0.25); K.sfx('chime'); const h = K.bb.headW(K.v1); K.burst(h, 0xff8ab0, 16); S.round++; save();
    K.later(1200, () => { S.n = 0; paintFish(); if (S.p) S.p.set(0); });
    if (S.round >= (ROUNDS[K.lv()] || 1)) { S.fin = true; K.say(T.yum[1], 3); K.later(1800, () => { closePanel(); S.p = null; K.say(T.s2done, 3.5); }); K.later(4200, () => K.done(1)); }
    else { K.say(T.yum[0], 2.4); K.later(2600, () => { newRound(); if (S.p) { S.p.sign(sign()); S.p.set(0); } K.say(sign(), 3); }); }
  }
  return {
    begin(resumed, cp) {
      S.ph = cp && cp.bow ? 'fish' : 'bow'; S.round = cp && cp.round ? Math.min(cp.round, (ROUNDS[K.lv()] || 1) - 1) : 0; S.want = null; S.n = 0; S.count = -1; S.fin = false; S.p = null; save();
      K.say(resumed ? T.back : T.s2in, 3.5);
    },
    enter(g) {
      K.bb.show(BBQ.x, BBQ.z, BBQ.yaw); S.framed = false;
      const items = []; for (let i = 0; i < 7; i++) { const v = fishW(i); items.push({ x: v.x, y: v.y, z: v.z, w: 0.42, h: 0.42, yaw: 0, flat: true, cell: CELL.fish }); }
      S.q = cards(items, 'bcr-fish', { order: 2 }); g.add(S.q); paintFish();
      g.add(buildProps([{ k: 'basket', x: F2.x(-1.2, 1.2), z: F2.z(-1.2, 1.2) }], K.hAt));
    },
    leave() { listen(false); K.bb.bowHarry(false); if (panelKind() === 'bcrbow' || panelKind() === 'bcrfish') closePanel(); S.p = null; S.q = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 1) return;
      if (!S.framed) { S.framed = true; K.view(F2.sx, F2.sz, F2.tx, F2.tz, { pad: { pitch: 0.16, dist: 7.0, side: 0.3 }, phone: { pitch: 0.18, dist: 7.8, side: 0.12 } }); K.later(400, () => K.say(T.s2in, 3.5)); }
      if (S.framed && !S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2 && (S.ph === 'fish' ? !!S.want || S.count < 0 : true)) open(); } else S.openT = 0;
      if (S.count >= 0) { S.ct += dt; const n = Math.min(3, Math.floor(S.ct / 1.1)); if (n !== S.count) { S.count = n; if (S.p) S.p.dots(n); if (n > 0) K.sfx('tink', 0.8 + n * 0.2); } if (S.ct >= 3.5) bowed(); }
      if (S.shake > 0) { S.shake -= dt; const o = K.bb.pos(); if (o) K.bb.place(BBQ.x, BBQ.z, BBQ.yaw + Math.sin(S.shake * 20) * 0.12 * S.shake); if (S.shake <= 0) K.bb.place(BBQ.x, BBQ.z, BBQ.yaw); }
    },
    tap(x, y) { if (S.count >= 0) return true; const h = K.bb.headW(K.v2); if (K.bb.ready() && K.near(h, x, y) < K.R() * 2.2) { K.bb.replay('Nuzzle', 0.25); K.burst(h, 0xff8ab0, 10); return true; } return false; },
    glow(on) { S.glow = on; if (!S.p) return; if (S.ph === 'bow') S.p.glow(on); else S.p.glow(on ? (S.n < S.want.n ? 'fish' : 'ok') : null); },
    goal(out) { return S.ph === 'bow' ? K.W(F2.sx, 0, F2.sz, out) : K.bb.headW(out); },
    next() {
      if (S.fin) return false; if (!S.p) { open(); return true; }
      if (S.ph === 'bow') { if (S.count < 0) startBow(); else S.ct = Math.max(S.ct, 3.4); return true; }
      if (!S.want) return true; if (S.n < S.want.n) addFish(); else ok(); return true;
    },
    end() { listen(false); },
    state: () => ({ s2: { ph: S.ph, count: S.count, early: S.early, round: S.round, rounds: ROUNDS[K.lv()], want: S.want, n: S.n, panel: panelKind(), framed: S.framed, wrongs: S.wrongs, built: !!S.q, bb: K.bb.state() } }),
    dbg: Object.assign(K.dbg, { bbHeadW: () => (K.bb.ready() ? K.bb.headW(new Vector3()) : null), fish: () => S.p }),
  };
}
export const makeA = (K) => [step1(K), step2(K)];
