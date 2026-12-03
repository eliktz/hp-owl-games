// "הינשופה האבודה", steps 3 and 4: 3 at the jetty her letter's torn pieces float on the lake: tap one (or Accio) and it
// flies to the deck by Harry; then put them in order in the panel (the picture shows Hogsmeade). 4 on the High Street three
// kinds of prints cross in the snow: follow the BIRD's three-toed prints to the Three Broomsticks sign where she sits, shy;
// a boot track ends at a friendly snowman, a paw track at a cat. Street cost: ONE QuadSet (prints, snowman, cat) + the owl.
import { Vector3 } from 'three';
import { WORLD } from './config.js';
import { T } from './adventure-big-owl-words.js';
import { quadSet, atlas, buildOwl } from './adventure-big-owl-build.js';
import { HM_OUT, STREET_QUEST } from './hogsmeade-street.js';
import { letterJig, drawTown, printArt } from './adventure-big-owl-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';

const N3 = { 1: 3, 2: 4, 3: 5 };
const jetty = () => { try { const j = window.__game.nature.jetty; if (j) return j; } catch { /* ok */ } return { x0: -50, x1: -62.5, z: -10, hw: 1, y: WORLD.waterLevel + 0.58 }; };
export const streetOn = (K) => K.active && K.ctx.step >= 3 && K.ctx.step <= 5;
export function goStreet(K) { const I = K.interiors; if (I.active === 'b3hogsmeade') return; try { I.enter('b3hogsmeade', { ...HM_OUT }); } catch (e) { console.warn('[big-owl] street -', e && e.message || e); } }

// ---------------- step 3: the letter in the lake ----------------
function step3(K) {
  const { ctx, player } = K;
  const S = { n: 3, got: [], placed: [], g: null, q: null, fly: [], jig: null, glow: false, wrongs: 0, framed: false, jigT: 0 };
  const J = () => jetty(), END = () => { const j = J(); return { x: j.x1 + 0.9, z: j.z }; }, WY = () => WORLD.waterLevel + 0.04;
  const save = () => K.cp({ got: S.got.slice(), placed: S.placed.map(b => (b ? 1 : 0)) });
  const water = (i) => { const e = END(); const ph = K.phone(); return { x: e.x - (ph ? 3.4 : 3.0) - (i % 2) * (ph ? 0.6 : 0.9), z: e.z + (i - (S.n - 1) / 2) * (ph ? 0.8 : 1.35) }; };   // a row across the view, clear of Harry
  const deck = (i) => { const e = END(); return { x: e.x + 0.55 + (i % 2) * 0.1, z: e.z + 0.55 - i * 0.04 }; };
  const pW = (i, o = new Vector3()) => { const w = water(i), T0 = performance.now() / 1000; return o.set(w.x, WY() + Math.sin(T0 * 1.6 + i) * 0.04, w.z); };
  const nearEnd = (r) => { const e = END(); return Math.hypot(player.pos.x - e.x, player.pos.z - e.z) < r; };
  const left = () => [...Array(S.n).keys()].filter(i => !S.got.includes(i));
  function build(g) {
    const A = atlas(5, 1, 128, (x, i, w, h) => { if (i >= S.n) return; x.save(); x.translate(-i * w, 0); drawTown(x, S.n * w, h); x.restore(); x.strokeStyle = '#6a4a2a'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); });
    S.q = quadSet([...Array(S.n).keys()].map((i) => { const w = water(i); return { x: w.x, y: WY(), z: w.z, w: 0.95, h: 0.95, yaw: 0.25 * (i - 1) + Math.PI / 2, flat: true, cell: i }; }), A, 5, 1, 'bo-letter', { order: 2 });
    g.add(S.q); for (const i of S.got) { const d = deck(i), it = S.q.userData.items[i]; it.x = d.x; it.z = d.z; it.y = J().y + 0.03 + i * 0.01; S.q.userData.pose(i, {}); }
  }
  function fetch(i) {
    if (S.got.includes(i) || ctx.step !== 2) return;
    S.got.push(i); ctx.poke(); save(); K.sfx('tink', 2); K.burst(pW(i), 0x9fd8ff, 14); S.fly.push({ i, t: 0, from: pW(i) });
    const n = S.got.length; K.toast('📜', n + ' / ' + S.n, 900);
    if (n >= S.n) K.say(T.allPieces, 3); else K.say(T.pieceOk[n % 3], 2);
  }
  function openJig() {
    if (S.jig || panelKind() === 'bojig') return;
    S.jig = letterJig(S.n, S.placed, {
      onPlace: () => { ctx.poke(); save(); K.sfx('tink', 3); if (S.placed.every(Boolean)) { K.say(T.s3done, 4); K.later(2600, () => { closePanel(); S.jig = null; K.done(2); }); } },
      onWrong: () => { S.wrongs++; ctx.wrong(T.jigWrong); },
    });
    if (S.glow) S.jig.glow(true);
  }
  const SPELLS = ['accio', 'leviosa', 'alohomora', 'reparo', 'engorgio', 'reducio', 'glisseo', 'diffindo', 'aguamenti', 'incendio'];
  for (let i = 0; i < 5; i++) K.addTarget({ id: 'bo-piece' + i, spells: SPELLS, at: (o) => pW(i, o), ok: () => K.active && ctx.step === 2 && !!S.q && i < S.n && !S.got.includes(i),
    cast: (k) => { if (k === 'accio') fetch(i); else { S.wrongs++; ctx.wrong(T.wrongSpellAccio); } } });
  return {
    room: 'out', goKey: () => 'lake',
    begin(resumed, cp) {
      S.n = N3[K.lv()] || 3; S.got = cp && Array.isArray(cp.got) ? cp.got.filter(i => Number.isInteger(i) && i < S.n) : []; S.placed = [...Array(S.n)].map((_, i) => !!(cp && Array.isArray(cp.placed) && cp.placed[i])); S.fly = []; S.jig = null; S.framed = false; save();
      K.say(resumed && S.got.length ? T.back : T.s3go, 3.5);
    },
    enter(g) { S.g = g; S.fly = []; S.framed = false; build(g); },
    leave() { if (panelKind() === 'bojig') closePanel(); S.jig = null; S.g = null; S.q = null; S.fly = []; },
    tick(dt) {
      if (!S.q) return; const T0 = performance.now() / 1000;
      for (const i of left()) { const it = S.q.userData.items[i]; it.y = WY() + Math.sin(T0 * 1.6 + i) * 0.04; S.q.userData.pose(i, { rz: Math.sin(T0 + i) * 0.1 }); }
      for (const f of S.fly) { f.t += dt; const u = Math.min(1, f.t / 1.1), d = deck(f.i), it = S.q.userData.items[f.i], y1 = J().y + 0.03 + f.i * 0.01; it.x = f.from.x + (d.x - f.from.x) * u; it.z = f.from.z + (d.z - f.from.z) * u; it.y = f.from.y + (y1 - f.from.y) * u + Math.sin(u * Math.PI) * 1.2; S.q.userData.pose(f.i, { rz: 0 }); }
      S.fly = S.fly.filter(f => f.t < 1.1);
      if (S.glow) { const i = left()[0]; if (i != null) S.q.userData.pose(i, { s: 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.3 }); }
      if (ctx.step !== 2) return;
      if (!S.framed && nearEnd(3.2)) { S.framed = true; const e = END(); K.view(e.x + 0.9, e.z, e.x - 3.5, e.z, { pad: { pitch: 0.62, dist: 5.2, side: 0.55 }, phone: { pitch: 0.8, dist: 5.8, side: 0.3 } }); K.say(S.got.length >= S.n ? T.allPieces : T.s3in, 3.5); }
      if (S.got.length >= S.n && !S.fly.length && !S.jig && nearEnd(6)) { S.jigT += dt; if (S.jigT > 1.2) openJig(); } else S.jigT = 0;
    },
    tap(x, y) {
      const i = K.pick([...Array(S.n).keys()].map(k => (S.got.includes(k) || !nearEnd(26) ? null : pW(k))), x, y, K.R() * 1.5);
      if (i >= 0) { fetch(i); return true; } return false;
    },
    glow(on) { S.glow = on; if (S.jig) S.jig.glow(on); if (!on && S.q) for (const i of left()) S.q.userData.pose(i, { s: 1 }); },
    goal(out) { const e = END(); if (!nearEnd(5) || !left().length) return out.set(e.x, J().y, e.z); return pW(left()[0], out); },
    line: () => (nearEnd(8) ? null : T.s3go),
    next() { const L = left(); if (!nearEnd(5)) { const e = END(); player.teleport(e.x + 0.3, e.z); return true; } if (L.length) { fetch(L[0]); return true; } if (!S.jig) { openJig(); return true; } const k = S.placed.indexOf(false); if (k < 0) return false; S.jig.place(k); return S.placed.includes(false); },
    state: () => ({ s3: { n: S.n, got: S.got.slice(), placed: S.placed.slice(), wrongs: S.wrongs, built: !!S.q, panel: panelKind(), framed: S.framed, end: END() } }),
    dbg: Object.assign(K.dbg, { pieceW: (i) => (S.q && !S.got.includes(i) ? pW(i) : null), end3: () => END(), jig: () => S.jig }),
  };
}

// ---------------- step 4: the prints on the High Street ----------------
export const SIGN = { x: 22.33, y: 3.28, z: 12.13 };
const BIRD = [[4.4, 6.6], [7.4, 8.4], [10.8, 7.1], [14.4, 8.7], [18.0, 9.4], [21.0, 11.0]];
const WRONG = [{ k: 'boot', end: 'snowman', p: [[5.4, 11.2], [8.2, 7.4], [10.6, 5.6]] }, { k: 'paw', end: 'cat', p: [[6.4, 5.3], [9.6, 9.6], [13.2, 11.5]] }, { k: 'boot', end: 'snowman', p: [[12.0, 11.7], [15.0, 7.4], [16.7, 5.4]] }];
const NX = { 1: 1, 2: 2, 3: 3 };
function trackPts(P, gap) { const out = []; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(d / gap)); for (let k = 0; k < n; k++) { const u = k / n, s = (out.length % 2 ? 1 : -1) * 0.09; out.push({ x: ax + (bx - ax) * u - (bz - az) / d * s, z: az + (bz - az) * u + (bx - ax) / d * s, yaw: Math.atan2(-(bx - ax), -(bz - az)) }); } } return out; }
function step4(K) {
  const { ctx, player } = K;
  const S = { g: null, q: null, owl: null, tracks: [], ends: [], seen: false, hop: 0, glow: false, wrongs: 0, whose: 0, at: {}, going: false };
  const birdEnd = () => BIRD[BIRD.length - 1];
  function build(g) {
    const tr = [{ k: 'bird', pts: trackPts(BIRD, 0.4) }, ...WRONG.slice(0, NX[K.lv()] || 1).map(w => ({ k: w.k, end: w.end, last: w.p[w.p.length - 1], pts: trackPts(w.p, w.k === 'boot' ? 0.62 : 0.42) }))];
    S.tracks = tr; S.ends = tr.slice(1).map(t => ({ k: t.end, x: t.last[0], z: t.last[1] }));
    const items = [], cell = { bird: 0, boot: 1, paw: 2 };
    for (const t of tr) for (const p of t.pts) items.push({ x: p.x, y: 0.03, z: p.z, w: t.k === 'boot' ? 0.32 : 0.3, h: t.k === 'boot' ? 0.5 : 0.32, yaw: p.yaw, flat: true, cell: cell[t.k] });
    S.firstEnd = items.length;
    for (const e of S.ends) items.push({ x: e.x, y: e.k === 'snowman' ? 0.62 : 0.3, z: e.z, w: e.k === 'snowman' ? 0.9 : 0.6, h: e.k === 'snowman' ? 1.25 : 0.6, yaw: 0, flat: false, cell: e.k === 'snowman' ? 3 : 4 });
    S.q = quadSet(items, atlas(3, 2, 128, (x, i, w, h) => printArt(x, i, w, h)), 3, 2, 'bo-prints', { offset: true, order: 2 }); g.add(S.q);
    S.owl = buildOwl(); S.owl.position.set(SIGN.x, SIGN.y, SIGN.z); S.owl.rotation.y = Math.PI * 0.85; S.owl.visible = S.seen; g.add(S.owl);
  }
  function found() { if (S.seen) return; S.seen = true; ctx.poke(); if (S.owl) { S.owl.visible = true; S.hop = 1; } K.sfx('hoot'); K.say(T.found, 3.5); K.view(null, null, SIGN.x, SIGN.z, { pitch: -0.15, dist: 3.6 }); K.later(3200, () => { K.say(T.s4done, 3.5); K.done(3); }); }
  return {
    room: 'b3hogsmeade',
    route: () => null, travel: () => goStreet(K), lineAway: () => false,
    begin(resumed) {
      S.seen = false; S.at = {}; STREET_QUEST.allow = () => streetOn(K);
      K.say(resumed ? T.back : T.s4go, 3.5);
      if (!K.inRoom('b3hogsmeade')) K.later(resumed ? 900 : 3200, () => goStreet(K));
    },
    enter(g) { S.g = g; build(g); K.view(HM_OUT.x, HM_OUT.z, 10.8, 7.6, { pad: { pitch: 0.55, dist: 6.0, side: 0.3 }, phone: { pitch: 0.6, dist: 5.6, side: 0.12 } }); K.say(T.s4in, 3.5); },
    leave() { S.g = null; S.q = null; S.owl = null; },
    tick(dt) {
      if (!S.q) return;
      if (S.owl && S.owl.visible) { const T0 = performance.now() / 1000; S.hop = Math.max(0, S.hop - dt); S.owl.position.y = SIGN.y + Math.sin(S.hop * Math.PI) * 0.25; S.owl.rotation.y = Math.PI * 0.85 + Math.sin(T0 * 0.7) * 0.4; }
      const T0 = performance.now() / 1000; for (let i = 0; i < S.ends.length; i++) { const it = S.q.userData.items[S.firstEnd + i], c = ctx.camera.position; it.yaw = Math.atan2(c.x - it.x, c.z - it.z); S.q.userData.pose(S.firstEnd + i, { rz: Math.sin(T0 * 2 + i) * 0.05 }); }
      if (ctx.step !== 3 || S.seen) return;
      const be = birdEnd(); if (Math.hypot(player.pos.x - be[0], player.pos.z - be[1]) < 2.2) { found(); return; }
      for (let i = 0; i < S.ends.length; i++) { const e = S.ends[i], d = Math.hypot(player.pos.x - e.x, player.pos.z - e.z);
        if (d < 1.6 && !S.at[i]) { S.at[i] = 1; S.wrongs++; ctx.wrong(e.k === 'snowman' ? T.snowman : T.cat); } else if (d > 3.5) S.at[i] = 0; }
      if (S.glow && Math.random() < 0.3) { const p = S.tracks[0].pts, q = p[Math.floor(Math.random() * p.length)]; ctx.emit(q.x, K.Y() + 0.1, q.z, 0, 0.3, 0, 0.8, 0.18, 0xffe07a, 0); }
    },
    tap(x, y) {
      let best = null, bd = K.R() * 1.1;
      for (const t of S.tracks) for (const q of t.pts) { const d = K.near(K.v1.set(q.x, K.Y() + 0.03, q.z), x, y); if (d < bd) { bd = d; best = t.k; } }
      if (best) { S.whose++; K.say(T.whose[best], 3); return true; }
      return false;
    },
    glow(on) { S.glow = on; },
    goal(out) { const be = birdEnd(); return out.set(be[0], K.Y(), be[1]); },
    next() { if (S.seen) return false; const be = birdEnd(); player.teleport(be[0] - 0.6, be[1] - 0.8); found(); return false; },
    end() { STREET_QUEST.allow = null; },
    state: () => ({ s4: { tracks: S.tracks.map(t => t.k + ':' + t.pts.length), ends: S.ends, seen: S.seen, wrongs: S.wrongs, whose: S.whose, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { bird: () => BIRD.slice(), wrongTracks: () => S.tracks.slice(1).map(t => ({ k: t.k, end: t.last })), printOf: (k) => { const t = S.tracks.find(q => q.k === k); const q = t && t.pts[Math.floor(t.pts.length / 2)]; return q ? new Vector3(q.x, K.Y() + 0.03, q.z) : null; } }),
  };
}
export const makeB = (K) => [step3(K), step4(K)];
