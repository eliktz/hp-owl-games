// "שיעור שיקויים", steps 3 and 4 at the desk. 3 the measuring vials: a panel of vials (marks / numbers / dots and sums), tap
// them from the smallest dose to the largest and each slides into the rack on the desk. 4 the burner: Incendio at it (or a
// tap after two tries) and the flame wakes; then the thermometer: ➕ / ➖ one step a press until the recipe's mark (too hot
// only makes fast bubbles and "קצת פחות"), then ✔. Level 3 says the mark as a riddle, two rounds.
import { T } from './adventure-big-potion-words.js';
import { cards, deskAt, BURNER, CA, ST } from './adventure-big-potion-build.js';
import { CELL, vialArt } from './adventure-big-potion-art.js';
import { vialPanel, heatPanel } from './adventure-big-potion-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { FONT } from './adventure-b3-map-build.js';
import { shuffle, rnd, face } from './adventure-big-potion-a.js';

// ---------------- step 3: the vials in order ----------------
function vials(lv) {
  const pick = (n, lo, hi) => { const a = []; while (a.length < n) { const v = rnd(lo, hi); if (!a.includes(v)) a.push(v); } return a; };
  if (lv === 1) return pick(3, 1, 5).map(n => ({ n }));
  if (lv === 2) return pick(5, 1, 10).map(n => ({ n }));
  return pick(5, 2, 10).map((n, i) => (i % 2 ? { n, a: rnd(1, n - 1) } : { n }));   // every other one a sum, the rest dots
}
function drawVial(lv, v) {
  return (x) => {
    x.save(); x.translate(-10, 0);
    if (lv === 1) { vialArt(x, 128, v.n / 6, '#7ad0f0', v.n); x.restore(); return; }
    vialArt(x, 128, 0.25 + v.n / 14, '#7ad0f0'); x.restore();
    x.fillStyle = 'rgba(255,250,235,.92)'; x.fillRect(4, 44, 104, 48); x.fillStyle = '#2a1a0a';
    if (lv === 2 || v.a) { x.font = 'bold ' + (v.a ? 34 : 42) + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v.a ? v.a + '+' + (v.n - v.a) : String(v.n), 56, 70); return; }
    for (let i = 0; i < v.n; i++) { x.beginPath(); x.arc(18 + (i % 5) * 19, 56 + Math.floor(i / 5) * 22, 7, 0, 7); x.fill(); }
  };
}
function step3(K) {
  const { ctx } = K;
  const S = { V: [], placed: [], q: null, p: null, slide: {}, glow: false, wrongs: 0, framed: false, fin: false, openT: 0 };
  const save = () => K.cp({ V: S.V, placed: S.placed.slice() });
  const nextI = () => { let b = -1; S.V.forEach((v, i) => { if (!S.placed.includes(i) && (b < 0 || v.n < S.V[b].n)) b = i; }); return b; };
  const slot = (k) => deskAt(-0.85 + k * 0.3, -0.28);
  function pick(i) {
    if (ctx.step !== 2 || S.fin || S.placed.includes(i) || !S.p) return; ctx.poke();
    if (i !== nextI()) { S.p.shake(i); K.sfx('boing'); S.wrongs++; ctx.wrong(T.vialNo); return; }
    S.placed.push(i); save(); S.p.done(i); S.slide[S.placed.length - 1] = 0; K.sfx('tink', S.placed.length); glowNow();
    if (S.placed.length >= S.V.length) { S.fin = true; K.later(900, () => { K.sfx('chime'); K.puff(false, 0x9ad8ff); K.say(T.s3done, 3.5); }); K.later(2400, () => { closePanel(); S.p = null; }); K.later(3600, () => K.done(2)); }
    else K.say(T.ok[S.placed.length % 3], 1.4);
  }
  function glowNow() { if (S.p) S.p.glow(S.glow ? nextI() : null); }
  function open() { if (S.p || S.fin || !S.framed) return; S.p = vialPanel(S.V.map(v => ({ n: v.n, art: drawVial(K.lv(), v) })), { onPick: pick }); for (const i of S.placed) S.p.done(i); glowNow(); }
  return {
    room: 'dungeon',
    begin(resumed, cp) { S.V = cp && Array.isArray(cp.V) && cp.V.length ? cp.V : vials(K.lv()); S.placed = cp && Array.isArray(cp.placed) ? cp.placed.filter(i => i < S.V.length) : []; S.fin = false; S.p = null; save(); K.say(resumed && S.placed.length ? T.back : T.s3in, 3.5); },
    enter(g) { const items = S.V.map((_, k) => ({ ...slot(k), w: 0.22, h: 0.34, yaw: 0, flat: false, cell: CELL.tube })); S.q = cards(items, 'bpo-rack', { depthWrite: false, order: 3 }); g.add(S.q); S.framed = false; S.openT = 0; S.slide = {}; },
    leave() { if (panelKind() === 'bpovial') closePanel(); S.p = null; S.q = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 2) return; const U = S.q.userData;
      if (!S.framed) { S.framed = true; K.desk(); }
      if (!S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2) open(); }
      S.V.forEach((_, k) => { const it = U.items[k], p = slot(k), on = k < S.placed.length; let u = 1; if (S.slide[k] != null) { S.slide[k] += dt / 0.6; u = Math.min(1, S.slide[k]); if (u >= 1) delete S.slide[k]; }
        Object.assign(it, { x: p.x + (1 - u) * 0.6, y: p.y + 0.17 + (1 - u) * 0.3, z: p.z }); U.pose(k, { s: on ? 1 : 0, tint: 0.7 + 0.3 * u }); });
      face(K, S.q, S.V.map((_, k) => k)); K.spell = null;
    },
    glow(on) { S.glow = on; glowNow(); },
    goal: (out) => (K.B.brew ? K.brewW(out) : null),   // (the arrow points at the cauldron, where the panel's work shows)
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } const i = nextI(); if (i >= 0) pick(i); return !S.fin; },
    pts: () => (S.q ? [K.brewW(), K.W(CA.x, CA.y + 0.6, CA.z)] : null),
    state: () => ({ s3: { V: S.V, placed: S.placed.slice(), next: nextI(), built: !!S.q, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { vialTile: (i) => (S.p ? S.p.tile(i) : null) }),
  };
}

// ---------------- step 4: the burner and the heat ----------------
function heats(lv) {
  if (lv === 1) return { max: 5, start: 1, R: [{ g: 3 }] };
  if (lv === 2) return { max: 10, start: 9, R: [{ g: 6 }] };
  return { max: 10, start: 2, R: [{ g: 7, more: [2, 5] }, { g: 6, less: [3, 9] }] };
}
function step4(K) {
  const { ctx } = K;
  const S = { ph: 'fire', H: null, r: 0, v: 1, p: null, taps: 0, glow: false, wrongs: 0, framed: false, fin: false, hot: 0 };
  const save = () => K.cp({ lit: S.ph !== 'fire', r: S.r, v: S.v });
  const burnW = (o) => K.W(BURNER.x, BURNER.y + 0.1, BURNER.z, o);
  const R = () => S.H.R[S.r] || S.H.R[0];
  const sign = () => (R().more ? T.heatMore(...R().more) : R().less ? T.heatLess(...R().less) : T.heatTo(R().g));
  const boilNow = () => { K.B.boil = S.ph === 'fire' ? 0 : S.v === R().g ? 1 : S.v > R().g ? 2 : 0.15 + 0.5 * S.v / R().g; };
  function light() {
    if (S.ph !== 'fire' || ctx.step !== 3) return; ctx.poke(); S.ph = 'heat'; K.B.flame = true; save(); K.sfx('whoosh'); K.burst(burnW(K.v1), 0xffa040, 18); K.say(T.fireOk, 3); boilNow();
    K.later(800, open);
  }
  function stepH(d) {
    if (S.ph !== 'heat' || S.fin || !S.p) return; ctx.poke(); S.v = Math.max(1, Math.min(S.H.max, S.v + d)); S.p.set(S.v, R().g); boilNow(); K.sfx('tink', S.v); save();
    if (S.v > R().g) { K.say(T.hot, 2); K.sfx('burp'); } else if (S.v === R().g) K.say(T.simmer, 2.2);
    glowNow();
  }
  function ok() {
    if (S.ph !== 'heat' || S.fin || !S.p) return; ctx.poke();
    if (S.v !== R().g) { S.p.shake(); S.wrongs++; ctx.wrong(S.v > R().g ? T.hot : T.cold); return; }
    K.sfx('chime'); K.puff(false, 0xfff0c0);
    if (S.r + 1 < S.H.R.length) { S.r++; save(); K.say(T.ok[S.r % 3] + ' ' + sign(), 3); S.p.sign(sign(), R().g); S.p.set(S.v, R().g); boilNow(); glowNow(); return; }
    S.fin = true; K.say(T.s4done, 3); K.later(1500, () => { closePanel(); S.p = null; }); K.later(2800, () => K.done(3));
  }
  function glowNow() { if (S.p) S.p.glow(S.glow ? (S.v === R().g ? 'ok' : S.v < R().g ? 1 : -1) : null); }
  function open() { if (S.p || S.fin || !S.framed || S.ph !== 'heat') return; S.p = heatPanel(sign(), S.H.max, R().g, { onStep: stepH, onOk: ok }); S.p.set(S.v, R().g); glowNow(); }
  K.addTarget({ id: 'bpo-burner', spells: ['incendio', 'aguamenti', 'leviosa', 'accio', 'lumos', 'glacius'], at: (o) => burnW(o), ok: () => K.active && ctx.step === 3 && !!K.cur.room && S.ph === 'fire',
    cast: (k) => { if (k === 'incendio') light(); else { S.wrongs++; ctx.wrong(T.wrongFire); } } });
  return {
    room: 'dungeon',
    begin(resumed, cp) {
      S.H = heats(K.lv()); S.ph = cp && cp.lit ? 'heat' : 'fire'; S.r = cp ? Math.min(cp.r | 0, S.H.R.length - 1) : 0; S.v = cp && cp.v ? cp.v : S.H.start;
      S.taps = 0; S.fin = false; S.p = null; K.B.flame = S.ph === 'heat'; save(); K.say(resumed && S.ph === 'heat' ? T.back : T.s4in, 3.5);
    },
    enter() { S.framed = false; },
    leave() { if (panelKind() === 'bpoheat') closePanel(); S.p = null; },
    tick() {
      if (ctx.step !== 3 || !K.cur.room) return;
      if (!S.framed) { S.framed = true; K.desk(); boilNow(); if (S.ph === 'heat') K.later(1200, open); }
      K.spell = S.ph === 'fire' ? 'incendio' : null;
    },
    tap(x, y) {
      if (S.ph !== 'fire') return false; if (K.near(burnW(K.v1), x, y) > K.R() * 1.6 && K.near(K.brewW(K.v2), x, y) > K.R() * 1.3) return false;
      if (!K.onWheel('incendio') || S.glow || S.taps >= 2) light(); else { S.taps++; K.puff(true); K.say(S.taps >= 2 ? T.fireMore : T.fireHow, 3); }
      return true;
    },
    glow(on) { S.glow = on; glowNow(); },
    goal(out) { return S.ph === 'fire' ? burnW(out) : null; },
    next() { if (S.fin) return false; if (S.ph === 'fire') { light(); return true; } if (!S.p) { open(); return true; } if (S.v === R().g) ok(); else stepH(S.v < R().g ? 1 : -1); return !S.fin; },
    pts: () => (K.cur.room ? [burnW(), K.brewW(), K.W(CA.x, CA.y + 0.6, CA.z)] : null),
    state: () => ({ s4: { ph: S.ph, r: S.r, n: S.H ? S.H.R.length : 0, v: S.v, goal: S.H ? R().g : 0, max: S.H ? S.H.max : 0, built: !!K.cur.room, framed: S.framed, panel: panelKind(), wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { burnerW: () => (K.cur.room && S.ph === 'fire' ? burnW(K.v1.clone()) : null) }),
  };
}
export const makeB = (K) => [step3(K), step4(K)];
void shuffle; void ST;
