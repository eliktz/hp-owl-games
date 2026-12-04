// "טקס המיון", steps 1 and 2: 1 in the Entrance Hall the hat on its stool sneezes: tap the dust puffs on the hat and the
// stool; the last one sits up on an hourglass (Wingardium Leviosa brings it down; on L1 a tap also works from rung 2).
// 2 Wingardium Leviosa on the STOOL (a tap if the spell is not on the wheel): it floats after Harry, with the hat riding on
// it, into the Great Hall; it waits when he is far; put it on the spot before the staff table (glows on L1; L2 / L3 from rung 2).
import { Vector3 } from 'three';
import { T } from './adventure-big-sorting-words.js';
import { cards, CELL, buildHatStool, HAT_Y } from './adventure-big-sorting-build.js';
import { SPOT } from './adventure-big-sorting.js';

const HAT = { x: 5.2, z: 6.2 };   // delight.js HAT: the free-play hat's stool (hidden while the quest runs)
function billboard(K, q, list) { const c = K.ctx.camera.position; for (const i of list) { const it = q.userData.items[i]; it.yaw = Math.atan2(c.x - it.x, c.z - it.z); q.userData.pose(i, {}); } }
const SPELLS = ['leviosa', 'accio', 'alohomora', 'reparo', 'engorgio', 'reducio', 'glisseo', 'diffindo', 'incendio', 'aguamenti'];

// ---------------- step 1: the dust ----------------
const PUFFS = {
  brim: { x: HAT.x - 0.6, y: 1.12, z: HAT.z + 0.3 }, stool: { x: HAT.x - 0.4, y: 0.5, z: HAT.z + 0.45 }, high: { x: 4.6, y: 3.98, z: -10.6, high: true },
  crown: { x: HAT.x - 0.42, y: 1.62, z: HAT.z + 0.25 }, tip: { x: HAT.x - 0.3, y: 2.28, z: HAT.z + 0.15 },
};
const LIST1 = { 1: ['brim', 'stool', 'high'], 2: ['brim', 'stool', 'crown', 'high'], 3: ['brim', 'stool', 'crown', 'tip', 'high'] };
function step1(K) {
  const { ctx, player } = K;
  const S = { ids: [], found: [], down: {}, q: null, fly: [], tw: 4, glow: false, wrongs: 0 };
  const pW = (id, o = new Vector3()) => { const s = PUFFS[id], d = S.down[id] || 0; return K.W(s.x + (HAT.x + 0.9 - s.x) * d * (s.high ? 1 : 0), s.y - (s.y - 0.6) * d, s.z + (HAT.z + 1.2 - s.z) * d * (s.high ? 1 : 0), o); };
  const left = () => S.ids.filter(id => !S.found.includes(id));
  const save = () => K.cp({ found: S.found.slice() });
  const next = () => left().find(id => !PUFFS[id].high) || left()[0] || null;
  function paint() { if (!S.q) return; S.ids.forEach((id, i) => S.q.userData.pose(i, { s: S.found.includes(id) ? 0 : 1 })); }
  function clean(id) {
    if (S.found.includes(id) || ctx.step !== 0) return;
    S.found.push(id); ctx.poke(); save(); K.sfx('sparkle'); K.burst(pW(id), 0xf0e6d0, 14);
    S.fly.push({ i: S.ids.indexOf(id), t: 0 });
    const n = S.found.length; K.toast('🧹', n + ' / ' + S.ids.length, 1000);
    if (n >= S.ids.length) { K.say(T.s1done, 3.5); K.later(2200, () => K.done(0)); }
    else if (left().every(i => PUFFS[i].high)) K.say(T.high, 3.5); else K.say(T.puffOk[n % 3], 2.2);
  }
  function lower(id) { if (S.down[id] || S.found.includes(id)) return; S.down[id] = 0.001; ctx.poke(); K.sfx('chime'); }
  K.addTarget({ id: 'bs-puff-high', spells: SPELLS, overhead: true, at: (o) => pW('high', o), ok: () => K.active && ctx.step === 0 && !!S.q && !S.found.includes('high') && !S.down.high,
    cast: (k) => { if (k === 'leviosa') lower('high'); else { S.wrongs++; ctx.wrong(T.wrongSpellHigh); } } });
  const tapHigh = () => !K.onWheel('leviosa') || (K.lv() === 1 && S.glow);
  return {
    room: 'entrancehall',
    begin(resumed, cp) {
      S.ids = (LIST1[K.lv()] || LIST1[1]).slice(); S.found = cp && Array.isArray(cp.found) ? cp.found.filter(id => S.ids.includes(id)) : []; S.down = {}; S.fly = []; save();
      K.say(resumed && S.found.length ? T.back : T.s1go, 4);
    },
    enter(g) {
      K.hatAt(g, HAT.x, HAT.z);
      S.q = cards(S.ids.map((id) => { const s = PUFFS[id]; return { x: s.x, y: s.y - 0.22, z: s.z, w: 0.7, h: 0.6, yaw: 0, flat: false, cell: CELL.puff }; }), 'bs-puffs', { depthWrite: false, order: 2 });
      g.add(S.q); paint(); S.fly = [];
      K.view(2.4, 6.5, HAT.x, HAT.z, { pad: { pitch: 0.22, dist: 4.4, side: 0.4 }, phone: { pitch: 0.24, dist: 4.6, side: 0.15 } });
      K.later(600, () => { K.sfx('poof'); K.say(T.sneeze, 3); });
    },
    leave() { S.q = null; S.fly = []; for (const id in S.down) if (!S.found.includes(id)) delete S.down[id]; },
    tick(dt) {
      if (!S.q) return; const T0 = performance.now() / 1000;
      for (const id in S.down) { if (S.found.includes(id)) continue; S.down[id] = Math.min(1, S.down[id] + dt / 1.6); const it = S.q.userData.items[S.ids.indexOf(id)], v = pW(id, K.v1); it.x = v.x; it.y = v.y - K.Y() - 0.22; it.z = v.z; if (S.down[id] >= 1) clean(id); }
      for (const f of S.fly) { f.t += dt; const u = Math.min(1, f.t / 0.7); S.q.userData.pose(f.i, { s: (1 - u) * 1.6 + 0.01 }); if (u >= 1) S.q.userData.pose(f.i, { s: 0 }); }
      S.fly = S.fly.filter(f => f.t < 0.7);
      S.ids.forEach((id, i) => { if (S.found.includes(id) || S.fly.some(f => f.i === i)) return; const it = S.q.userData.items[i]; if (!S.down[id]) it.y = PUFFS[id].y - 0.22 + Math.sin(T0 * 1.5 + i) * 0.03; S.q.userData.pose(i, { s: S.glow && id === next() ? 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.35 : 1 }); });
      billboard(K, S.q, S.ids.map((_, i) => i));
      if (ctx.step !== 0) return;
      S.tw -= dt; if (S.tw <= 0) { S.tw = 12; const L = left(); if (L.length) { const v = pW(L[Math.floor(Math.random() * L.length)], K.v1); ctx.burst(v.x, v.y, v.z, 0xfff4d0, 10, 1.2, 0.9, 0.18, -0.3); } }
      K.spell = left().length && left().every(i => PUFFS[i].high) && K.onWheel('leviosa') ? 'leviosa' : null;
    },
    tap(x, y) {
      const i = K.pick(S.ids.map(id => (S.found.includes(id) ? null : pW(id))), x, y, K.R() * 1.5);
      if (i < 0) return false; const id = S.ids[i];
      if (!PUFFS[id].high || S.down[id] || tapHigh()) clean(id); else K.say(T.highHow, 3);
      return true;
    },
    glow(on) { S.glow = on; },
    goal(out) { const id = next(); return id ? pW(id, out) : null; },
    next() { const id = next(); if (!id) return false; if (PUFFS[id].high) lower(id); else clean(id); return left().length > 1; },
    state: () => ({ s1: { ids: S.ids, found: S.found.slice(), down: Object.keys(S.down), wrongs: S.wrongs, built: !!S.q, next: next() } }),
    dbg: Object.assign(K.dbg, { puffW: (id) => (S.q && !S.found.includes(id) ? pW(id) : null), puff: (id) => PUFFS[id] }),
  };
}

// ---------------- step 2: the floating stool ----------------
function step2(K) {
  const { ctx, player, interiors } = K;
  const S = { ph: 'rest', q: null, hs: null, p: new Vector3(), glow: false, wrongs: 0, waitT: 0, land: -1 };
  const save = () => K.cp({ ph: S.ph });
  const room = () => (S.ph === 'hall' || S.ph === 'placed' || (S.ph === 'carry' && interiors.active === 'greathall') ? 'greathall' : 'entrancehall');
  const stoolW = (o = new Vector3()) => o.set(S.p.x, K.Y() + S.p.y + 0.9, S.p.z);
  const spotOn = () => K.lv() === 1 || S.glow;
  function lift() { if (S.ph !== 'rest') return; S.ph = 'carry'; save(); ctx.poke(); K.sfx('chime'); K.burst(stoolW(), 0xffe07a, 18); K.say(T.float, 3.5); }
  K.addTarget({ id: 'bs-stool', spells: SPELLS, at: (o) => stoolW(o), ok: () => K.active && ctx.step === 1 && !!S.hs && S.ph === 'rest',
    cast: (k) => { if (k === 'leviosa') lift(); else { S.wrongs++; ctx.wrong(T.wrongSpellStool); } } });
  const tapLift = () => !K.onWheel('leviosa') || (K.lv() === 1 && S.glow);
  function placeIt() { if (S.ph === 'placed') return; S.ph = 'placed'; save(); ctx.poke(); S.land = 0; K.sfx('tink', 2); K.say(T.s2done, 3.5); K.later(2600, () => K.done(1)); }
  return {
    room,
    begin(resumed, cp) { S.ph = cp && ['carry', 'hall'].includes(cp.ph) ? (cp.ph === 'carry' ? 'rest' : 'hall') : 'rest'; S.land = -1; save(); K.say(resumed ? T.back : T.s2in, 3.5); },
    enter(g) {
      const inHall = interiors.active === 'greathall';
      if (S.ph === 'carry' && inHall) { S.ph = 'hall'; save(); }
      S.hs = buildHatStool(); g.add(S.hs); K.hs = S.hs;
      if (S.ph === 'rest') S.p.set(HAT.x, 0, HAT.z); else { const f = player.yaw; S.p.set(player.pos.x + Math.cos(f) * 1.5, 0.5, player.pos.z - Math.sin(f) * 1.5); }   // (beside him, never between him and the lens)
      S.hs.position.copy(S.p);
      if (inHall) {
        S.q = cards([{ x: SPOT.x, y: 0.03, z: SPOT.z, w: 1.6, h: 1.6, yaw: 0, flat: true, cell: CELL.ring }], 'bs-spot', { offset: true, order: 2 }); g.add(S.q);
        K.say(T.inHall, 3.5);
      } else K.view(2.4, 6.5, HAT.x, HAT.z, { pad: { pitch: 0.22, dist: 4.4, side: 0.4 }, phone: { pitch: 0.24, dist: 4.6, side: 0.15 } });
    },
    leave() { S.q = null; S.hs = null; },
    tick(dt) {
      if (!S.hs) return; const T0 = performance.now() / 1000;
      if (S.q) S.q.userData.pose(0, { s: spotOn() && S.ph !== 'placed' ? 1 + Math.sin(T0 * 3) * 0.08 : 0 });
      if (S.ph === 'carry' || S.ph === 'hall') {
        const lx = player.pos.x, lz = player.pos.z, f = player.yaw, tx = lx - Math.sin(f) * 0.3 + Math.cos(f) * 1.5, tz = lz - Math.cos(f) * 0.3 - Math.sin(f) * 1.5, d = Math.hypot(lx - S.p.x, lz - S.p.z);
        if (d > 7.5) { S.waitT -= dt; if (S.waitT <= 0) { S.waitT = 6; K.say(T.wait, 2); } }
        else { const k = Math.min(1, dt * 1.6); S.p.x += (tx - S.p.x) * k; S.p.z += (tz - S.p.z) * k; }
        S.p.y = 0.5 + Math.sin(T0 * 2) * 0.12; S.hs.position.copy(S.p); S.hs.rotation.z = Math.sin(T0 * 1.3) * 0.05;
        if (Math.random() < dt * 4) { const v = stoolW(K.v1); ctx.emit(v.x, v.y - 0.9, v.z, 0, -0.2, 0, 0.7, 0.16, 0xffe9a0, 0); }
        if (S.ph === 'hall' && interiors.active === 'greathall' && (Math.hypot(S.p.x - SPOT.x, S.p.z - SPOT.z) < 2.2 || Math.hypot(player.pos.x - SPOT.x, player.pos.z - SPOT.z) < 1.9)) placeIt();   // (Harry on the spot: the stool glides onto it)
      }
      if (S.ph === 'placed' && S.land >= 0 && S.land < 1) { S.land = Math.min(1, S.land + dt / 1.4); S.p.x += (SPOT.x - S.p.x) * S.land; S.p.z += (SPOT.z - S.p.z) * S.land; S.p.y = 0.5 * (1 - S.land); S.hs.position.copy(S.p); S.hs.rotation.z = 0; if (S.land >= 1) K.burst(K.W(SPOT.x, 0.3, SPOT.z), 0xffe07a, 20); }
      K.spell = S.ph === 'rest' && K.onWheel('leviosa') ? 'leviosa' : null;
    },
    tap(x, y) {
      if (S.ph !== 'rest') return false;
      if (K.near(stoolW(), x, y) < K.R() * 2.2 || K.near(K.W(S.p.x, 0.5, S.p.z), x, y) < K.R() * 1.8) { if (tapLift()) lift(); else K.say(K.onWheel('leviosa') ? T.liftHow : T.liftTap, 3); return true; }
      return false;
    },
    glow(on) { S.glow = on; },
    goal(out) { if (S.ph === 'rest') return stoolW(out); if (interiors.active === 'greathall') return K.W(SPOT.x, 0, SPOT.z, out); return ctx.routeTo('greathall', out, ['entrancehall']); },
    next() { if (S.ph === 'rest') { lift(); return true; } if (S.ph === 'carry' && interiors.active !== 'greathall') { interiors.enter('greathall'); return true; } if (S.ph === 'hall') { placeIt(); return true; } return false; },
    hint3: () => (S.ph === 'rest' ? null : T.s2way),
    state: () => ({ s2: { ph: S.ph, wrongs: S.wrongs, built: !!S.hs, spotOn: spotOn(), x: +S.p.x.toFixed(2), z: +S.p.z.toFixed(2) } }),
    dbg: Object.assign(K.dbg, { stoolW: () => (S.hs ? stoolW() : null), spotW: () => K.W(SPOT.x, 0, SPOT.z), hatPos: HAT, spot: SPOT }),
  };
}
export const makeA = (K) => [step1(K), step2(K)];
void HAT_Y;
