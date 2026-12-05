// "טקס המיון", steps 5 and 6: 5 courage at the Gryffindor table: house banners blew off their hooks and lie in the aisle;
// Wingardium Leviosa on one lifts it (a tap if the spell is not on the wheel, or on L1 from rung 2), then a tap on the hook
// stand of its own table (each stand shows its crest); a wrong hook: it floats back down kindly. 6 a clever plan at the
// Slytherin table: green-silver sparkles hid round the hall (in the open, in the dark corner by the hearth: Lumos, under a
// table; more on higher levels); a tap gathers one; one twinkles every 12 s.
import { Vector3 } from 'three';
import { T, HOUSES } from './adventure-big-sorting-words.js';
import { cards, CELL, buildHooks } from './adventure-big-sorting-build.js';

function billboard(K, q, list) { const c = K.ctx.camera.position; for (const i of list) { const it = q.userData.items[i]; it.yaw = Math.atan2(c.x - it.x, c.z - it.z); q.userData.pose(i, {}); } }
const SPELLS = ['leviosa', 'accio', 'alohomora', 'reparo', 'engorgio', 'reducio', 'glisseo', 'diffindo', 'incendio', 'aguamenti'];

// ---------------- step 5: the banners ----------------
// HOUSES order: gryf, slyt, rave, huff; their tables: gryf (-5, -6), huff (5, -6), rave (-5, 9), slyt (5, 9)
const HOOKS = [{ x: -2.3, y: 2.6, z: 0.6, dz: 1 }, { x: 2.3, y: 2.6, z: 5.0, dz: -1 }, { x: -2.3, y: 2.6, z: 5.0, dz: -1 }, { x: 2.3, y: 2.6, z: 0.6, dz: 1 }];
const FALL = [[-1.0, 7.9], [1.1, 7.5], [-0.4, 6.7], [0.8, 6.4]];
const DOWN = { 1: [0, 3], 2: [0, 3, 1], 3: [0, 3, 1, 2] };   // which houses' banners fell, per level
function step5(K) {
  const { ctx } = K;
  const S = { down: [], hung: [], up: -1, q: null, fly: null, glow: false, wrongs: 0 };
  const save = () => K.cp({ hung: S.hung.slice() });
  const tip = (h, o = new Vector3()) => { const H = HOOKS[h]; return K.W(H.x, H.y - 0.46, H.z + H.dz * 0.78, o); };
  const fallW = (k, o = new Vector3()) => K.W(FALL[k][0], 0.04, FALL[k][1], o);
  const upW = (k, o = new Vector3()) => K.W(FALL[k][0], 1.7, FALL[k][1], o);
  const left = () => S.down.filter(h => !S.hung.includes(h));
  const slot = (h) => S.down.indexOf(h);   // fallen banner k = slot of house h
  // cards: 0..3 the banners (one per house: hanging or lying), 4..7 the crest plates on the stands
  function build(g) {
    K.hatAt(g); g.add(buildHooks(HOOKS));
    const items = HOUSES.map((_, h) => ({ x: 0, y: 0, z: 0, w: 0.7, h: 1.1, yaw: 0, flat: false, cell: CELL.banner + h }));
    for (let h = 0; h < 4; h++) { const H = HOOKS[h]; items.push({ x: H.x, y: H.y + 0.18, z: H.z, w: 0.5, h: 0.5, yaw: 0, flat: false, cell: CELL.crest + h }); }
    S.q = cards(items, 'bs-banners', { order: 2 }); g.add(S.q); place();
  }
  function place() {
    if (!S.q) return; const it = S.q.userData.items;
    for (let h = 0; h < 4; h++) {
      const q = it[h], k = slot(h);
      if (S.fly && S.fly.h === h) continue;
      if (k < 0 || S.hung.includes(h)) { const v = tip(h, K.v1); q.x = v.x; q.y = v.y - K.Y(); q.z = v.z; q.flat = false; q.yaw = 0; }
      else if (S.up === h) { const v = upW(k, K.v1); q.x = v.x; q.y = v.y - K.Y() + Math.sin(performance.now() / 400) * 0.08; q.z = v.z; q.flat = false; q.yaw = 0; }
      else { const v = fallW(k, K.v1); q.x = v.x; q.y = 0.03; q.z = v.z; q.flat = true; q.yaw = 0.3 * (k % 2 ? 1 : -1); }
      S.q.userData.pose(h, {});
    }
  }
  function lift(h) { if (S.hung.includes(h) || S.fly || ctx.step !== 4) return; S.up = h; ctx.poke(); K.sfx('chime'); K.burst(upW(slot(h)), 0xffe07a, 14); K.say(T.bannerUp, 2.6); }
  function hook(t) {
    if (ctx.step !== 4 || S.fly) return;
    if (S.up < 0) { K.say(T.hookFirst, 2.2); return; }
    const h = S.up; if (S.hung.includes(t) || slot(t) < 0 && t !== h) { S.wrongs++; S.fly = { h, t: 0, from: upW(slot(h)), to: tip(t), back: true }; S.up = -1; ctx.wrong(T.hookWrong); return; }
    S.up = -1;
    if (t !== h) { S.wrongs++; S.fly = { h, t: 0, from: upW(slot(h)), to: tip(t), back: true }; ctx.wrong(T.hookWrong); return; }
    S.fly = { h, t: 0, from: upW(slot(h)), to: tip(h), back: false };
  }
  function hung(h) {
    S.hung.push(h); save(); ctx.poke(); K.sfx('sparkle'); K.burst(tip(h), parseInt(HOUSES[h].col.slice(1), 16), 18);
    const n = left().length; if (!n) { K.say(T.s5done, 3.5); K.later(2400, () => K.done(4)); } else K.say(T.bannerOk[n % 3], 2.2);
  }
  for (let h = 0; h < 4; h++) K.addTarget({ id: 'bs-banner' + h, spells: SPELLS, at: (o) => fallW(Math.max(0, slot(h)), o), ok: () => K.active && ctx.step === 4 && !!S.q && slot(h) >= 0 && !S.hung.includes(h) && S.up !== h && !S.fly,
    cast: (k) => { if (k === 'leviosa') lift(h); else { S.wrongs++; ctx.wrong(T.wrongSpellBanner); } } });
  const tapLift = () => !K.onWheel('leviosa') || (K.lv() === 1 && S.glow);
  return {
    room: 'greathall',
    begin(resumed, cp) { S.down = (DOWN[K.lv()] || DOWN[1]).slice(); S.hung = cp && Array.isArray(cp.hung) ? cp.hung.filter(h => S.down.includes(h)) : []; S.up = -1; S.fly = null; save(); K.say(resumed && S.hung.length ? T.back : T.s5in, 4); },
    enter(g) { S.fly = null; S.up = -1; build(g); K.view(0, 10.4, 0, 2.0, { pad: { pitch: 0.34, dist: 4.4, side: 0.3 }, phone: { pitch: 0.4, dist: 5.4, side: 0.06 } }); },
    leave() { S.q = null; S.fly = null; S.up = -1; },
    tick(dt) {
      if (!S.q) return; const T0 = performance.now() / 1000; place();
      if (S.fly) {
        const f = S.fly, it = S.q.userData.items[f.h]; f.t += dt; const dur = f.back ? 2.6 : 1.0;
        let u = Math.min(1, f.t / (f.back ? 1.0 : dur)), a = f.from, b = f.to;
        if (f.back && f.t > 1.0) { u = Math.min(1, (f.t - 1.0) / 1.6); a = f.to; b = fallW(slot(f.h), K.v2); }
        it.x = a.x + (b.x - a.x) * u; it.y = a.y - K.Y() + (b.y - a.y) * u; it.z = a.z + (b.z - a.z) * u; it.flat = false; it.yaw = Math.sin(T0 * 3) * 0.2; S.q.userData.pose(f.h, {});
        if (f.t >= dur) { S.fly = null; if (!f.back) hung(f.h); }
      }
      for (let h = 0; h < 4; h++) S.q.userData.pose(4 + h, { s: S.glow && S.up === h ? 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.35 : 1 });
      if (S.glow && S.up < 0 && !S.fly) { const h = left()[0]; if (h != null) S.q.userData.pose(h, { s: 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.2 }); }
      K.spell = S.up < 0 && K.onWheel('leviosa') ? 'leviosa' : null;
    },
    tap(x, y) {
      const t = K.pick(HOOKS.map((_, h) => tip(h)), x, y, K.R() * 1.6);
      if (t >= 0 && S.up >= 0) { hook(t); return true; }
      const k = K.pick(S.down.map(h => (S.hung.includes(h) || S.up === h ? null : fallW(slot(h)))), x, y, K.R() * 1.5);
      if (k >= 0) { const h = S.down[k]; if (tapLift()) lift(h); else K.say(T.bannerTap, 2.6); return true; }
      if (t >= 0) { hook(t); return true; }
      return false;
    },
    glow(on) { S.glow = on; },
    goal(out) { if (S.up >= 0) return tip(S.up, out); const h = left()[0]; return h != null ? fallW(slot(h), out) : null; },
    next() { if (S.fly) return true; if (S.up < 0) { const h = left()[0]; if (h == null) return false; lift(h); return true; } hook(S.up); return left().length > 1; },
    hint3: () => (S.up >= 0 ? T.s5way : null),
    state: () => ({ s5: { down: S.down.slice(), hung: S.hung.slice(), up: S.up, fly: !!S.fly, wrongs: S.wrongs, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { bannerW: (h) => (S.q && slot(h) >= 0 && !S.hung.includes(h) ? (S.up === h ? upW(slot(h)) : fallW(slot(h))) : null), hookW: (h) => (S.q ? tip(h) : null) }),
  };
}

// ---------------- step 6: the sparkles ----------------
const SPOTS6 = {
  open: { x: 2.3, y: 0.35, z: 13.4, way: 'tap' }, dark: { x: -8.4, y: 0.55, z: 14.6, way: 'lumos' }, under: { x: 4.7, y: 0.6, z: 11.6, way: 'tap' },
  open2: { x: -2.4, y: 0.35, z: 3.0, way: 'tap' }, under2: { x: -4.7, y: 0.6, z: 12.6, way: 'tap' },
};
const LIST6 = { 1: ['open', 'dark', 'under'], 2: ['open', 'dark', 'under', 'open2'], 3: ['open', 'dark', 'under', 'open2', 'under2'] };
function step6(K) {
  const { ctx, player } = K;
  const S = { ids: [], found: [], lit: false, q: null, fly: [], tw: 3, glow: false };
  const sW = (id, o = new Vector3()) => { const s = SPOTS6[id]; return K.W(s.x, s.y, s.z, o); };
  const left = () => S.ids.filter(id => !S.found.includes(id));
  const save = () => K.cp({ found: S.found.slice(), lit: S.lit ? 1 : 0 });
  function nearest() { let b = null, bd = 1e9; for (const id of left()) { const s = SPOTS6[id], d = Math.hypot(s.x - player.pos.x, s.z - player.pos.z); if (d < bd) { bd = d; b = id; } } return b; }
  function paint() { if (!S.q) return; S.ids.forEach((id, i) => S.q.userData.pose(i, { s: S.found.includes(id) || (id === 'dark' && !S.lit) ? 0 : 1 })); S.q.userData.pose(S.ids.length, { s: S.lit ? 0 : 1 }); }
  function gather(id) {
    if (S.found.includes(id) || ctx.step !== 5) return;
    S.found.push(id); ctx.poke(); save(); K.sfx('sparkle'); K.burst(sW(id), 0x40e080, 16); S.fly.push({ i: S.ids.indexOf(id), t: 0, from: sW(id) });
    const n = S.found.length; K.toast('💚', n + ' / ' + S.ids.length, 1000);
    if (n >= S.ids.length) { K.say(T.s6done, 3.5); K.later(2400, () => K.done(5)); } else K.say(T.sparkOk[n % 3], 2.2);
  }
  function light() { if (S.lit) return; S.lit = true; save(); paint(); K.burst(K.W(SPOTS6.dark.x, 0.8, SPOTS6.dark.z), 0xfff4c0, 20); K.later(700, () => gather('dark')); }
  return {
    room: 'greathall',
    begin(resumed, cp) { S.ids = (LIST6[K.lv()] || LIST6[1]).slice(); S.found = cp && Array.isArray(cp.found) ? cp.found.filter(id => S.ids.includes(id)) : []; S.lit = !!(cp && cp.lit) || S.found.includes('dark'); S.fly = []; save(); K.say(resumed && S.found.length ? T.back : T.s6in, 4); },
    enter(g) {
      K.hatAt(g); S.fly = [];
      const items = S.ids.map(id => { const s = SPOTS6[id]; return { x: s.x, y: s.y - 0.2, z: s.z, w: 0.6, h: 0.6, yaw: 0, flat: false, cell: CELL.spark }; });
      items.push({ x: SPOTS6.dark.x, y: 0.0, z: SPOTS6.dark.z, w: 2.4, h: 1.8, yaw: 0, flat: false, cell: CELL.dark });
      S.q = cards(items, 'bs-sparks', { depthWrite: false, order: 2 }); g.add(S.q); paint();
      K.view(0.6, 8.8, 4.6, 12.4, { pad: { pitch: 0.24, dist: 4.4, side: 0.4 }, phone: { pitch: 0.28, dist: 4.8, side: 0.15 } });
    },
    leave() { S.q = null; S.fly = []; },
    tick(dt) {
      if (!S.q) return; const T0 = performance.now() / 1000;
      for (const f of S.fly) { f.t += dt; const u = Math.min(1, f.t / 0.9), it = S.q.userData.items[f.i]; it.x = f.from.x + (player.pos.x - f.from.x) * u; it.z = f.from.z + (player.pos.z - f.from.z) * u; it.y = f.from.y - K.Y() + Math.sin(u * Math.PI) * 0.7 + (1.0 - f.from.y + K.Y()) * u; S.q.userData.pose(f.i, { s: 1 - u * 0.8 }); if (u >= 1) S.q.userData.pose(f.i, { s: 0 }); }
      S.fly = S.fly.filter(f => f.t < 0.9);
      S.ids.forEach((id, i) => { if (S.found.includes(id) || (id === 'dark' && !S.lit)) return; S.q.userData.pose(i, { s: 1 + Math.sin(T0 * 4 + i) * 0.12 + (S.glow && id === nearest() ? Math.abs(Math.sin(T0 * 3.3)) * 0.4 : 0), rz: T0 * 0.8 }); });
      billboard(K, S.q, [...S.ids.map((_, i) => i), S.ids.length]);
      if (ctx.step !== 5) return;
      if (S.ids.includes('dark') && !S.lit && K.lumosOn() && Math.hypot(player.pos.x - SPOTS6.dark.x, player.pos.z - SPOTS6.dark.z) < 4.6) light();
      S.tw -= dt; const L = left().filter(id => id !== 'dark' || S.lit); if (S.tw <= 0 && L.length) { S.tw = 12; const v = sW(L[Math.floor(Math.random() * L.length)], K.v1); ctx.burst(v.x, v.y + 0.1, v.z, 0x60f0a0, 12, 1.2, 0.9, 0.18, -0.3); }
      for (const id of left()) { if (id === 'dark' && !S.lit) continue; const s = SPOTS6[id]; if (Math.hypot(s.x - player.pos.x, s.z - player.pos.z) < 1.1) { gather(id); break; } }   // walking onto a sparkle gathers it too (on a phone one can sit under a button)
      const nb = nearest(); K.spell = nb === 'dark' && !S.lit ? 'lumos' : null;
    },
    tap(x, y) {
      const i = K.pick(S.ids.map(id => (S.found.includes(id) ? null : sW(id))), x, y, K.R() * 1.5);
      if (i >= 0) { const id = S.ids[i]; if (id !== 'dark' || S.lit) gather(id); else K.say(T.dark, 3); return true; }
      if (S.ids.includes('dark') && !S.lit && K.near(K.W(SPOTS6.dark.x, 0.8, SPOTS6.dark.z), x, y) < K.R() * 2.5) { K.say(T.dark, 3); return true; }
      return false;
    },
    glow(on) { S.glow = on; },
    goal(out) { const id = nearest(); return id ? sW(id, out) : null; },
    next() { const id = nearest(); if (!id) return false; if (id === 'dark' && !S.lit) light(); else gather(id); return left().length > 1; },
    state: () => ({ s6: { ids: S.ids, found: S.found.slice(), lit: S.lit, built: !!S.q, next: nearest() } }),
    dbg: Object.assign(K.dbg, { sparkW: (id) => (S.q && !S.found.includes(id) ? sW(id) : null), spot6: (id) => SPOTS6[id] }),
  };
}
export const makeC = (K) => [step5(K), step6(K)];
