// "טקס המיון", steps 7 and 8: 7 the floating candle groups over the aisle are out: Lumos near a group lights it (or
// Incendio cast at it, if on the wheel; a tap with Lumos on also works); on L2 / L3 each shows a plaque of stars: from the
// fewest to the most (a wrong one flickers and waits); then the enchanted ceiling fills with stars. 8 the Sorting: Harry sits
// on the stool (a tap or walking up), the hat goes on his head (a soft close-up), whispers what he did tonight and asks
// where his heart goes: four crests (2 x 2 on a phone); a saved house shines first with "נשאר ב..."; drum, the hat calls the
// house, that table cheers (bubbles, house confetti, sparkles at its banners); keepsake "הסמל של הבית".
import { Vector3 } from 'three';
import { T, HOUSES } from './adventure-big-sorting-words.js';
import { cards, CELL, buildCandles, buildSky, SEAT_Y, HAT_Y } from './adventure-big-sorting-build.js';
import { SPOT, delight } from './adventure-big-sorting.js';
import { crestPanel } from './adventure-big-sorting-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { sitPose } from './sit-pose.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function billboard(K, q, list) { const c = K.ctx.camera.position; for (const i of list) { const it = q.userData.items[i]; it.yaw = Math.atan2(c.x - it.x, c.z - it.z); q.userData.pose(i, {}); } }

// ---------------- step 7: the candles ----------------
const GROUPS = [{ x: -1.5, y: 2.5, z: 6.0 }, { x: 1.5, y: 2.5, z: 3.4 }, { x: -1.5, y: 2.6, z: 0.8 }, { x: 1.5, y: 2.6, z: -1.8 }, { x: 0, y: 2.8, z: -4.4 }];
const NG = { 1: 3, 2: 4, 3: 5 };
function step7(K) {
  const { ctx, player } = K;
  const S = { n: 3, stars: [], lit: [], q: null, sky: null, skyK: 0, flick: {}, glow: false, wrongs: 0, warn: {} };
  const save = () => K.cp({ lit: S.lit.slice(), stars: S.stars });
  const order = () => K.lv() > 1;
  const gW = (i, o = new Vector3()) => K.W(GROUPS[i].x, GROUPS[i].y + 0.3, GROUPS[i].z, o);
  const want = () => { const L = [...Array(S.n).keys()].filter(i => !S.lit.includes(i)); if (!order()) return L; const m = Math.min(...L.map(i => S.stars[i])); return L.filter(i => S.stars[i] === m); };
  // cards: per group 5 flames (5i .. 5i+4), then the plaques (5n + i)
  function paint() { if (!S.q) return; for (let i = 0; i < S.n; i++) { const on = S.lit.includes(i); for (let k = 0; k < 5; k++) S.q.userData.pose(i * 5 + k, { s: on ? 1 : 0 }); S.q.userData.pose(S.n * 5 + i, { s: order() ? 1 : 0, tint: on ? 0.6 : 1 }); } }
  function tryLight(i) {
    if (S.lit.includes(i) || ctx.step !== 6) return;
    if (!want().includes(i)) { S.flick[i] = 1.0; if (!(S.warn[i] > 0)) { S.warn[i] = 4; S.wrongs++; ctx.wrong(T.candleWrong); } return; }
    S.lit.push(i); save(); ctx.poke(); K.sfx('chime'); K.burst(gW(i), 0xffc860, 20); paint();
    const n = S.n - S.lit.length;
    if (!n) { S.skyK = 0.001; K.sfx('sparkle'); K.say(T.sky, 3.5); K.later(3600, () => K.say(T.s7done, 3)); K.later(6000, () => K.done(6)); } else K.say(T.candleOk[n % 3], 2.2);
  }
  for (let i = 0; i < 5; i++) K.addTarget({ id: 'bs-candles' + i, spells: ['incendio', 'aguamenti', 'leviosa', 'accio', 'glacius', 'reparo'], at: (o) => gW(i, o), ok: () => K.active && ctx.step === 6 && !!S.q && i < S.n && !S.lit.includes(i),
    cast: (k) => { if (k === 'incendio') tryLight(i); else { S.wrongs++; ctx.wrong(T.wrongSpellCandle); } } });
  return {
    room: 'greathall',
    begin(resumed, cp) {
      S.n = NG[K.lv()] || 3; const ok = cp && Array.isArray(cp.stars) && cp.stars.length === S.n;
      S.stars = ok ? cp.stars : shuffle([...Array(S.n).keys()].map(k => k + 1)); S.lit = ok && Array.isArray(cp.lit) ? cp.lit.filter(i => i < S.n) : []; S.skyK = 0; S.flick = {}; S.warn = {}; save();
      K.say(resumed && S.lit.length ? T.back : T.s7in, 3.5); if (order()) K.later(3800, () => K.say(T.s7order, 3.5));
    },
    enter(g) {
      K.hatAt(g); const gs = GROUPS.slice(0, S.n); g.add(buildCandles(gs));
      const items = [];
      gs.forEach((q) => { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, r = k ? 0.28 : 0, h = k ? 0.3 : 0.42; items.push({ x: q.x + Math.cos(a) * r, y: q.y + h + 0.07, z: q.z + Math.sin(a) * r, w: 0.2, h: 0.26, yaw: 0, flat: false, cell: CELL.flame }); } });
      gs.forEach((q, i) => items.push({ x: q.x, y: q.y - 0.3, z: q.z, w: 0.62, h: 0.5, yaw: 0, flat: false, cell: CELL.plaque + (S.stars[i] - 1) }));
      S.q = cards(items, 'bs-flames', { depthWrite: false, order: 3 }); g.add(S.q); paint();
      S.sky = buildSky(); g.add(S.sky); if (S.lit.length >= S.n) S.skyK = 1;
      K.view(0, 10.4, 0, 2.0, { pad: { pitch: 0.12, dist: 4.4, side: 0.3 }, phone: { pitch: 0.16, dist: 5.0, side: 0.08 } });
    },
    leave() { S.q = null; S.sky = null; },
    tick(dt) {
      if (!S.q) return; const T0 = performance.now() / 1000;
      for (let i = 0; i < S.n; i++) {
        if (S.warn[i] > 0) S.warn[i] -= dt;
        if (S.flick[i] > 0) { S.flick[i] -= dt; for (let k = 0; k < 5; k++) S.q.userData.pose(i * 5 + k, { s: Math.sin(T0 * 30) > 0 ? 0.8 : 0 }); if (S.flick[i] <= 0) paint(); }
        else if (S.lit.includes(i)) for (let k = 0; k < 5; k++) S.q.userData.pose(i * 5 + k, { s: 1 + Math.sin(T0 * 9 + k * 2 + i) * 0.1 });
      }
      billboard(K, S.q, [...Array(S.n * 6).keys()]);
      if (S.glow) for (const i of want()) S.q.userData.pose(S.n * 5 + i, { s: 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.3 });
      if (S.sky) { if (S.skyK > 0 && S.skyK < 1) S.skyK = Math.min(1, S.skyK + dt / 3); S.sky.material.opacity = S.skyK * 0.9; S.sky.visible = S.skyK > 0; }
      if (ctx.step !== 6) return;
      if (K.lumosOn()) for (let i = 0; i < S.n; i++) { if (S.lit.includes(i)) continue; const q = GROUPS[i]; if (Math.hypot(player.pos.x - q.x, player.pos.z - q.z) < 2.6) tryLight(i); }
      K.spell = S.lit.length < S.n ? (K.onWheel('incendio') && !K.lumosOn() ? 'lumos' : 'lumos') : null;
    },
    tap(x, y) {
      const i = K.pick([...Array(S.n).keys()].map(k => (S.lit.includes(k) ? null : gW(k))), x, y, K.R() * 1.8);
      if (i < 0) return false;
      const q = GROUPS[i]; if (K.lumosOn() && Math.hypot(player.pos.x - q.x, player.pos.z - q.z) < 6) tryLight(i); else K.say(T.lightHow, 3);
      return true;
    },
    glow(on) { S.glow = on; },
    goal(out) { const w = want(); return w.length ? gW(w[0], out) : null; },
    next() { const w = want(); if (!w.length) return false; tryLight(w[0]); return S.lit.length < S.n; },
    state: () => ({ s7: { n: S.n, stars: S.stars.slice(), lit: S.lit.slice(), want: want(), order: order(), sky: +S.skyK.toFixed(2), wrongs: S.wrongs, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { groupW: (i) => (S.q ? gW(i) : null), group: (i) => GROUPS[i] }),
  };
}

// ---------------- step 8: the Sorting ----------------
const TABLE = { gryf: { x: -5, z: -6 }, huff: { x: 5, z: -6 }, rave: { x: -5, z: 9 }, slyt: { x: 5, z: 9 } };
function step8(K) {
  const { ctx, player } = K;
  const F = { ph: 'sit', hs: null, hat: null, p: null, t: 0, pick: null, prev: null, glow: false, head: new Vector3(), from: new Vector3(), won: false };
  const stoolW = (o = new Vector3()) => K.W(SPOT.x, 0.9, SPOT.z, o);
  const house = () => { const d = delight(); return d ? d.sorting.house() || null : null; };
  function headW(o) {
    const m = player.model; let b = F.headBone;
    if (m && b === undefined) { b = null; m.traverse(q => { if (!b && q.isBone && /head$/i.test(q.name)) b = q; }); F.headBone = b; }
    if (b) { b.getWorldPosition(o); o.y += 0.16; return o; }
    return o.set(SPOT.x, K.Y() + SEAT_Y + 0.85, SPOT.z);
  }
  function sit() {
    if (F.ph !== 'sit') return; F.ph = 'hat'; F.t = 0; ctx.poke(); K.sfx('tink', 1); K.look = false; try { F.hs.userData.stool.scale.set(0.72, 1, 0.72); } catch { /* ok */ }   // (the seat narrower than Harry while he sits)
    try { const C = player.cam; if (C) { C.yaw = 0.3; C.pitch = 0.1; C.dist = K.phone() ? 3.4 : 3.0; C.userControlled = false; C.idle = 0; } } catch { /* ok */ }
    F.hat.getWorldPosition(F.from);
  }
  function whisper() {
    F.ph = 'whisper'; const L = T.whisper.slice(), h = house(); let t = 0;
    L.forEach((l) => { K.later(t, () => K.say(l, 2.6)); t += 2500; });
    if (h) { K.later(t, () => K.say(T.remember, 2.4)); t += 2200; }
    K.later(t, () => { K.say(T.ask, 3.5); F.ph = 'choose'; K.later(300, openP); });
  }
  function openP() { if (F.p || panelKind() === 'bscrest' || F.ph !== 'choose') return; F.p = crestPanel(house(), { onPick: choose }); if (F.glow) F.p.glow(true); }
  function choose(key) {
    if (F.ph !== 'choose' || ctx.step !== 7) return; const h = HOUSES.find(x => x.key === key); if (!h) return;
    F.ph = 'call'; F.pick = key; ctx.poke(); K.sfx('drum'); K.say(T.think, 1.6); K.later(500, () => { closePanel(); F.p = null; });
    K.later(1700, () => {
      const d = delight(); try { if (d && d.sorting.setHouse) d.sorting.setHouse(key); } catch (e) { console.warn('[big-sorting] house -', e && e.message || e); }
      K.say(h.ico + ' ' + h.name + '!', 3.5); K.sfx('tada');
      try { window.HPFun.confetti([h.ico, '✨', '🎉', '⭐'], 30); } catch { /* ok */ }
      cheer(key); F.ph = 'cheer';
    });
    K.later(6200, () => { K.say(T.thanks, 3); });
    K.later(7600, () => { K.toast(h.ico, T.keep, 1800); });
    K.later(9200, () => { F.won = true; standUp(); K.done(7); });
  }
  function cheer(key) {
    const t = TABLE[key], Y = K.Y(), v = new Vector3();
    T.cheer.forEach((c, i) => K.later(300 + i * 700, () => { try { window.HPFun.say(v.set(t.x + (t.x < 0 ? 1.4 : -1.4), Y + 1.9, t.z - 3 + i * 3), c, 2.6, 'bs-cheer' + i); } catch { /* ok */ } }));
    const col = parseInt(HOUSES.find(x => x.key === key).col.slice(1), 16);
    for (const dz of [-2.25, 2.25]) K.later(600, () => ctx.burst(t.x, Y + 12.6, t.z + (t.z < 0 ? -2.75 : 0) + dz, col, 30, 2.4, 1.6, 0.4, -0.4));
    for (let k = 0; k < 4; k++) K.later(k * 400, () => ctx.burst(t.x, Y + 1.4, t.z - 4 + k * 2.7, col, 16, 2, 1.2, 0.26, -0.8));
  }
  function standUp() { F.ph = 'done'; if (F.hat && F.hs && F.hat.parent !== F.hs) { F.hs.add(F.hat); F.hat.position.set(0, HAT_Y, 0); F.hat.scale.setScalar(1); F.hat.rotation.set(0, 0, 0); } try { player.teleport(SPOT.x + 0.2, SPOT.z + 1.5); player.model.position.copy(player.pos); } catch { /* ok */ } K.look = true; try { F.hs.userData.stool.scale.set(1, 1, 1); } catch { /* ok */ } }
  return {
    room: 'greathall',
    begin(resumed) { F.ph = 'sit'; F.p = null; F.won = false; F.prev = house(); K.say(resumed ? T.back : T.s8in, 3.5); },
    enter(g) {
      F.hs = K.hatAt(g); F.hat = F.hs.userData.hat; const sky = buildSky(); sky.material.opacity = 0.9; g.add(sky);
      if (F.ph !== 'sit' && F.ph !== 'done') F.ph = 'sit';
      K.view(SPOT.x + 0.6, SPOT.z + 3.4, SPOT.x, SPOT.z, { pad: { pitch: 0.2, dist: 4.0, side: 0.35 }, phone: { pitch: 0.24, dist: 4.4, side: 0.12 } });
      K.later(2600, () => { if (F.ph === 'sit') K.say(T.sitHow, 3); });
    },
    leave() { if (panelKind() === 'bscrest') closePanel(); F.p = null; F.hs = null; F.hat = null; if (F.ph !== 'done' && F.ph !== 'cheer') F.ph = 'sit'; K.look = true; },
    tick(dt) {
      if (!F.hs) return;
      if (F.ph === 'sit') { if (Math.hypot(player.pos.x - SPOT.x, player.pos.z - SPOT.z) < 1.2) sit(); return; }
      if (F.ph === 'done') return;
      player.pos.x = SPOT.x; player.pos.z = SPOT.z + 0.05;
      sitPose(player, SPOT.x, K.Y() + SEAT_Y + 0.1, SPOT.z + 0.05, 0);   // (a little above the seat: the legs hang clear of it)
      headW(F.head);
      if (F.ph === 'hat') {
        F.t += dt; const u = Math.min(1, F.t / 1.6), e = u * u * (3 - 2 * u);
        if (F.hat.parent === F.hs) { K.cur.g.add(F.hat); }
        F.hat.position.set(F.from.x + (F.head.x - F.from.x) * e, F.from.y - K.Y() + (F.head.y - F.from.y) * e + Math.sin(u * Math.PI) * 0.6, F.from.z + (F.head.z - F.from.z) * e);
        F.hat.scale.setScalar(1 - 0.58 * e); F.hat.rotation.y = 0;
        if (u >= 1) { K.sfx('sparkle'); whisper(); }
      } else if (F.hat.parent !== F.hs) { F.hat.position.set(F.head.x, F.head.y - K.Y() - 0.04, F.head.z); F.hat.rotation.z = Math.sin(performance.now() / 600) * 0.06; }
      if (K.talk > 0 && F.hat.userData.mouth) F.hat.userData.mouth.scale.y = 1 + Math.abs(Math.sin(performance.now() / 60)) * 2.6;
      if (F.ph === 'choose' && !F.p) openP();
    },
    tap(x, y) { if (F.ph !== 'sit') return false; if (K.near(stoolW(), x, y) < K.R() * 2.4) { sit(); return true; } return false; },
    glow(on) { F.glow = on; if (F.p) F.p.glow(on); },
    goal(out) { return F.ph === 'sit' ? stoolW(out) : null; },
    next() { if (F.ph === 'sit') { sit(); return true; } if (F.ph === 'choose') { if (!F.p) openP(); choose(house() || 'gryf'); return false; } return F.ph !== 'done'; },
    end() { closePanel(); },
    state: () => ({ s8: { ph: F.ph, pick: F.pick, prev: F.prev, house: house(), panel: panelKind(), onHead: !!(F.hat && F.hs && F.hat.parent !== F.hs), won: F.won, built: !!F.hs } }),
    dbg: Object.assign(K.dbg, { stool8W: () => (F.hs ? stoolW() : null), crest: () => F.p }),
  };
}
export const makeD = (K) => [step7(K), step8(K)];
