// "אוצר הקונדסאים", steps 1 to 3: 1 the map on a little table in the common room opens, ink footprints appear: tap them from
// the smallest to the biggest; 2 rune pairs in the library (a panel; the cards also lie on a reading table; the last pair
// becomes the rune key); 3 portraits on the staircase's west wall hold candles: tap them from the fewest to the most.
import { BoxGeometry, CylinderGeometry, Vector3 } from 'three';
import { T, STEPS } from './adventure-big-treasure-words.js';
import { vmesh, paint, place, quadSet, atlas, candle, rune, keyParts } from './adventure-big-treasure-build.js';
import { memo } from './adventure-big-treasure-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const N1 = { 1: 3, 2: 4, 3: 5 }, N2 = { 1: 3, 2: 4, 3: 5 }, C3 = { 1: [1, 2, 3], 2: [2, 4, 6, 8], 3: [1, 3, 5, 7, 9] };
const okLay = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isInteger);
function table(w, d, h, top = 0x6a4228) { return vmesh([paint(place(new BoxGeometry(w, 0.06, d), 0, h - 0.03, 0), top), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => paint(place(new CylinderGeometry(0.04, 0.05, h - 0.06, 6), a * (w / 2 - 0.08), (h - 0.06) / 2, b * (d / 2 - 0.08)), 0x4a2e1a))], 'bt-table'); }
const tick = (list, dt) => { for (const a of list) { a.t += dt; a.fn(Math.min(1, a.t / a.d)); } return list.filter(a => a.t < a.d); };

// ---------------- step 1: the map and the footprints (common room) ----------------
function step1(K) {
  const { ctx } = K;
  const TB = { x: -6.7, z: 3.6 }, STAND = { x: -0.8, z: 3.6 }, TOPY = 0.76;
  const S = { N: 3, span: 3.0, lay: null, done: [], open: false, g: null, prints: null, map: null, anims: [], glow: false, wrongs: 0, fade: {} };
  const size = (k) => 0.55 + 0.9 * k / Math.max(1, S.N - 1);   // print k (0 smallest) -> scale
  const spot = (slot) => ({ x: -4.7 + (slot % 2 ? 0.3 : -0.1), z: 3.6 + S.span * (slot / Math.max(1, S.N - 1) - 0.5) });
  const pW = (k, o = new Vector3()) => { const p = spot(S.lay.indexOf(k)); return K.W(p.x, 0.05, p.z, o); };
  const nextK = () => { for (let k = 0; k < S.N; k++) if (!S.done.includes(k)) return k; return -1; };
  const save = () => K.cp({ lay: S.lay, done: S.done.slice(), open: S.open ? 1 : 0 });
  function enter(g) {
    S.g = g; S.span = K.phone() ? 2.4 : 3.2; const t = table(0.8, 1.1, TOPY); t.position.set(TB.x, 0, TB.z); g.add(t);
    const mapA = atlas(1, 1, 256, (x, i, w, h) => { x.fillStyle = '#efd9a6'; x.fillRect(6, 6, w - 12, h - 12); x.strokeStyle = '#7a4a1a'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = '#5a3414'; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(60 + k * 34, 190 - k * 26, 9, 14, 0.5, 0, 7); x.fill(); } x.strokeStyle = '#8a5a2a'; x.lineWidth = 3; x.strokeRect(40, 40, 70, 50); x.strokeRect(140, 60, 80, 40); });
    S.map = quadSet([{ x: TB.x, y: TOPY + 0.01, z: TB.z, w: 0.7, h: 0.5, yaw: -Math.PI / 2, flat: true, cell: 0 }], mapA, 1, 1, 'bt-map'); g.add(S.map);
    const prA = atlas(1, 1, 128, (x, i, w, h) => { x.shadowColor = '#ffe9a0'; x.shadowBlur = 14; x.fillStyle = '#1e2a5a'; x.beginPath(); x.ellipse(w / 2, h * 0.33, w * 0.26, h * 0.26, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(w / 2, h * 0.76, w * 0.2, h * 0.17, 0, 0, 7); x.fill(); for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(w * (0.3 + k * 0.13), h * 0.08 + (k % 3) * 2, w * 0.06, 0, 7); x.fill(); } });
    S.prints = quadSet(S.lay.map((k, slot) => { const p = spot(slot), s = size(k); return { x: p.x, y: 0.035, z: p.z, w: 0.4 * s, h: 0.64 * s, yaw: -Math.PI / 2 + (slot % 2 ? 0.25 : -0.2), flat: true, cell: 0 }; }), prA, 1, 1, 'bt-prints', { offset: true, order: 2 });
    g.add(S.prints); paintPrints();
    K.view(null, null, TB.x, TB.z);
    if (S.open) frame();
  }
  function paintPrints() { if (!S.prints) return; S.lay.forEach((k, slot) => { S.prints.userData.pose(slot, { s: S.open ? 1 : 0, tint: 1 }); if (S.done.includes(k)) S.prints.userData.tintRGB(slot, 1, 0.8, 0.25); }); if (S.map) S.map.userData.pose(0, { s: S.open ? 1.25 : 0.7 }); }
  const frame = () => K.view(STAND.x, STAND.z, -5.5, 3.6, { pad: { pitch: 0.5, dist: 4.0, side: 0.25 }, phone: { pitch: 0.55, dist: 3.6, side: 0.08 } });
  function openMap() {
    if (S.open) return; S.open = true; ctx.poke(); save(); K.sfx('sparkle'); K.say(T.mapTap, 3.5); paintPrints(); frame();
    K.burst(K.W(TB.x, TOPY + 0.2, TB.z), 0xffe9a0, 16);
  }
  function hit(k) {
    if (S.done.includes(k)) return;
    const slot = S.lay.indexOf(k);
    if (k !== nextK()) { S.wrongs++; ctx.wrong(T.printWrong); S.prints.userData.pose(slot, { tint: 0.25 }); S.anims.push({ t: 0, d: 1.4, fn: (u) => { if (u >= 1 && !S.done.includes(k)) S.prints.userData.pose(slot, { tint: 1 }); } }); return; }
    S.done.push(k); ctx.poke(); save(); K.sfx('tink', 2); S.prints.userData.tintRGB(slot, 1, 0.8, 0.25); K.burst(pW(k), 0xffd76a, 12);
    S.anims.push({ t: 0, d: 0.5, fn: (u) => S.prints.userData.pose(slot, { s: 1 + Math.sin(u * Math.PI) * 0.25 }) });
    if (S.done.length >= S.N) { K.say(T.s1done, 3.5); K.later(1800, () => K.done(0)); } else K.say(T.printOk[S.done.length % 3], 2);
  }
  return {
    room: 'commonroom', twins: () => ({ x: -7.0, z: 6.4, yaw: 2.0 }),
    begin(resumed, cp) {
      S.N = N1[K.lv()] || 3; S.lay = cp && okLay(cp.lay, S.N) ? cp.lay : shuffle([...Array(S.N).keys()]);
      S.done = cp && Array.isArray(cp.done) ? cp.done.filter(k => k < S.N) : []; S.open = !!(cp && cp.open); S.glow = false; S.anims = []; save();
      K.say(resumed && (S.open || S.done.length) ? T.s1back : T.s1go, 4);
    },
    enter, leave() { S.g = null; S.prints = null; S.map = null; },
    tick(dt) {
      S.anims = tick(S.anims, dt);
      if (S.glow && S.prints && S.open) { const k = nextK(); if (k >= 0) S.prints.userData.pose(S.lay.indexOf(k), { s: 1 + Math.abs(Math.sin(performance.now() / 300)) * 0.18 }); }
    },
    tap(x, y) {
      if (!S.open) { if (K.near(K.W(TB.x, TOPY, TB.z), x, y) < K.R() * 2.2) { openMap(); return true; } return false; }
      const pts = S.lay.map((k) => (S.done.includes(k) ? null : pW(k))), i = K.pick(pts, x, y, K.R() * 1.4);
      if (i >= 0) { hit(S.lay[i]); return true; } return false;
    },
    glow(on) { S.glow = on; if (!on && S.prints) paintPrints(); },
    goal(out) { if (!S.open) return K.W(TB.x, TOPY, TB.z, out); const k = nextK(); return k >= 0 ? pW(k, out) : null; },
    line: () => (S.open ? null : T.mapFirst),
    next() { if (!S.open) { openMap(); return true; } const k = nextK(); if (k < 0) return false; hit(k); return S.done.length < S.N; },
    state: () => ({ s1: { N: S.N, lay: S.lay, done: S.done.slice(), open: S.open, wrongs: S.wrongs, next: nextK(), built: !!S.prints } }),
    dbg: Object.assign(K.dbg, { mapW: () => (S.g ? K.W(TB.x, TOPY, TB.z) : null), printW: (k) => (S.g && S.open ? pW(k) : null), next1: () => nextK() }),
  };
}

// ---------------- step 2: rune pairs (library) ----------------
function step2(K) {
  const { ctx } = K;
  const TB = { x: 4.2, z: 3.4 }, TOPY = 0.78;
  const S = { N: 3, lay: null, ok: [], up: [], first: -1, lock: false, g: null, cards: null, key: null, p: null, t: 0, glow: false, wrongs: 0, pairs: 0 };
  const save = () => K.cp({ lay: S.lay, ok: S.ok.map(b => (b ? 1 : 0)) });
  function cardsMesh(g) {
    const A = atlas(3, 2, 128, (x, i, w, h) => { if (i === 0) { x.fillStyle = '#b88a4a'; x.fillRect(8, 4, w - 16, h - 8); x.strokeStyle = '#6a3a1a'; x.lineWidth = 5; x.strokeRect(16, 12, w - 32, h - 24); } else { x.fillStyle = '#fff4dc'; x.fillRect(8, 4, w - 16, h - 8); rune(x, i - 1, w / 2, h / 2, 70, '#3a1a0a', 0.12); } });
    const n = S.lay.length, cols = Math.ceil(n / 2), items = [];
    S.lay.forEach((r, i) => { const c = i % cols, row = Math.floor(i / cols), x = TB.x - 0.45 + 0.9 * (cols > 1 ? c / (cols - 1) : 0.5), z = TB.z - 0.15 + row * 0.3;
      items.push({ x, y: TOPY + 0.005, z, w: 0.16, h: 0.22, yaw: 0, flat: true, cell: 0 }, { x, y: TOPY + 0.01, z, w: 0.16, h: 0.22, yaw: 0, flat: true, cell: 1 + r }); });
    S.cards = quadSet(items, A, 3, 2, 'bt-cards'); g.add(S.cards); paint3();
  }
  function paint3() { if (!S.cards) return; S.lay.forEach((_, i) => { const up = S.ok[i] || S.up[i]; S.cards.userData.pose(i * 2, { s: up ? 0 : 1 }); S.cards.userData.pose(i * 2 + 1, { s: up ? 1 : 0 }); }); }
  function openP() {
    if (panelKind() === 'btmemo') return;
    K.view(TB.x, TB.z + 2.2, TB.x, TB.z, { pad: { pitch: 0.2, dist: 3.4, side: 0.5 }, phone: { pitch: 0.3, dist: 3.6, side: 0.25 } });
    S.p = memo(S.lay, S.ok, { onPick: pick }); if (S.glow) glow(true);
  }
  function pick(i) {
    if (S.lock || S.ok[i] || S.up[i] || ctx.step !== 1) return;
    S.up[i] = true; S.p && S.p.flip(i, true); paint3(); K.sfx('tink', 1);
    if (S.first < 0) { S.first = i; return; }
    const a = S.first; S.first = -1;
    if (S.lay[a] === S.lay[i]) {
      S.ok[a] = S.ok[i] = true; S.up[a] = S.up[i] = false; S.pairs++; ctx.poke(); save(); if (S.p) { S.p.ok(a); S.p.ok(i); }
      K.sfx('chime'); paint3();
      if (S.ok.every(Boolean)) { K.say(T.runeKey, 3.5); showKey(); K.later(2600, () => { closePanel(); S.p = null; K.say(T.s2done, 3.5); K.done(1); }); } else K.say(T.pairOk, 1.8);
      if (S.glow) glow(true);
      return;
    }
    S.lock = true; S.wrongs++; ctx.wrong(T.pairWrong);
    K.later(1500, () => { S.up[a] = S.up[i] = false; if (S.p) { S.p.flip(a, false); S.p.flip(i, false); } paint3(); S.lock = false; });
  }
  function showKey() { if (!S.g || S.key) return; S.key = vmesh(keyParts(0xe8c040), 'bt-runekey'); S.key.position.set(TB.x, TOPY + 0.35, TB.z); S.g.add(S.key); K.burst(K.W(TB.x, TOPY + 0.4, TB.z), 0xffd76a, 20); }
  function pairLeft() { for (let i = 0; i < S.lay.length; i++) if (!S.ok[i]) for (let j = i + 1; j < S.lay.length; j++) if (!S.ok[j] && S.lay[j] === S.lay[i]) return [i, j]; return null; }
  function glow(on) { S.glow = on; const p = pairLeft(); if (S.p) S.p.glow(p ? p[0] : -1, p ? p[1] : -1, on && !!p); }
  return {
    room: 'library', twins: () => ({ x: 5.9, z: 2.6, yaw: -1.2 }),
    begin(resumed, cp) {
      S.N = N2[K.lv()] || 3; const n = S.N * 2;
      S.lay = cp && okLay(cp.lay, n) ? cp.lay : shuffle([...Array(S.N).keys(), ...Array(S.N).keys()]);
      S.ok = S.lay.map((_, i) => !!(cp && Array.isArray(cp.ok) && cp.ok[i])); S.up = S.lay.map(() => false); S.first = -1; S.lock = false; S.key = null; S.t = 0; S.pairs = S.ok.filter(Boolean).length / 2; save();
      K.say(resumed && S.pairs ? T.s1back : T.s2go, 3.5);
    },
    enter(g) { S.g = g; S.key = null; S.t = 0; const t = vmesh([paint(place(new BoxGeometry(1.3, 0.06, 0.8), 0, TOPY - 0.03, 0), 0x5a3a22), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => paint(place(new CylinderGeometry(0.04, 0.05, TOPY - 0.06, 6), a * 0.57, (TOPY - 0.06) / 2, b * 0.32), 0x3a2414))], 'bt-table'); t.position.set(TB.x, 0, TB.z); g.add(t); cardsMesh(g); K.view(null, null, TB.x, TB.z); },
    leave() { if (panelKind() === 'btmemo') closePanel(); S.p = null; S.g = null; S.cards = null; S.key = null; S.first = -1; S.lock = false; S.up = S.lay ? S.lay.map(() => false) : []; },
    tick(dt) { if (!S.p && !S.ok.every(Boolean)) { S.t += dt; if (S.t > 1.0) openP(); } if (S.key) S.key.rotation.y += dt * 2; },
    glow,
    goal: (out) => K.W(TB.x, TOPY, TB.z, out),
    next() { const p = pairLeft(); if (!p) return false; if (!S.p) openP(); pick(p[0]); setTimeout(() => pick(p[1]), 500); return !!pairLeft(); },
    state: () => ({ s2: { N: S.N, lay: S.lay, ok: S.ok.slice(), pairs: S.pairs, wrongs: S.wrongs, panel: panelKind(), key: !!S.key, left: pairLeft() } }),
    dbg: Object.assign(K.dbg, { memo: () => S.p, pairLeft }),
  };
}

// ---------------- step 3: portraits with candles (staircase, west wall) ----------------
function step3(K) {
  const { ctx } = K;
  const WX = -9.45, ZC = -5.0, STAND = { x: -7.5, z: -5.0 };
  const S = { counts: [], lay: null, done: 0, g: null, q: null, anims: [], glow: false, wrongs: 0 };
  const n = () => S.counts.length;
  function slots() { const N = n(), out = []; if (N <= 3) for (let i = 0; i < N; i++) out.push({ z: ZC + (i - (N - 1) / 2) * 1.05, y: 1.9 }); else { const top = Math.ceil(N / 2); for (let i = 0; i < N; i++) { const r = i < top ? 0 : 1, k = r ? i - top : i, m = r ? N - top : top; out.push({ z: ZC + (k - (m - 1) / 2) * 1.05, y: r ? 1.3 : 2.5 }); } } return out; }
  const sW = (slot, o = new Vector3()) => { const s = slots()[slot]; return K.W(WX + 0.05, s.y, s.z, o); };
  const save = () => K.cp({ lay: S.lay, done: S.done });
  function build(g) {
    const FACES = [['#e8b88a', '#6a3a1a', '#7a1020'], ['#f0c8a0', '#d8a020', '#2a5ab8'], ['#d8a070', '#2a2a2a', '#2e7a3e'], ['#f4d0b0', '#a83a1a', '#8a4ac8'], ['#e0b090', '#e8e0d0', '#c87a2a']];
    const A = atlas(3, 2, 256, (x, i, w, h) => { if (i >= n()) return; const f = FACES[i % 5], c = S.counts[i];
      x.fillStyle = '#c89a30'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a2a3a'; x.fillRect(16, 16, w - 32, h - 32);
      x.fillStyle = f[2]; x.beginPath(); x.ellipse(w / 2, h * 0.62, 70, 50, 0, Math.PI, 0); x.fill();
      x.fillStyle = f[0]; x.beginPath(); x.arc(w / 2, h * 0.36, 40, 0, 7); x.fill(); x.fillStyle = f[1]; x.beginPath(); x.arc(w / 2, h * 0.3, 42, Math.PI, 0); x.fill();
      x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(w / 2 - 14, h * 0.36, 5, 0, 7); x.arc(w / 2 + 14, h * 0.36, 5, 0, 7); x.fill(); x.strokeStyle = '#8a2a2a'; x.lineWidth = 4; x.beginPath(); x.arc(w / 2, h * 0.4, 14, 0.3, Math.PI - 0.3); x.stroke();
      x.fillStyle = '#5a3a22'; x.fillRect(24, h * 0.8, w - 48, 10);
      const sp = Math.min(42, (w - 60) / c); for (let k = 0; k < c; k++) candle(x, w / 2 + (k - (c - 1) / 2) * sp, h * 0.8, Math.min(46, sp * 1.3)); });
    const sl = slots();
    S.q = quadSet(S.lay.map((pi, slot) => ({ x: WX, y: sl[slot].y, z: sl[slot].z, w: 0.86, h: 0.86, yaw: Math.PI / 2, flat: false, cell: pi })), A, 3, 2, 'bt-portraits'); g.add(S.q);
    for (let k = 0; k < S.done; k++) S.q.userData.tintRGB(S.lay.indexOf(k), 1, 0.95, 0.75);
  }
  // portrait index pi holds S.counts[pi] candles; counts are sorted, so the order to tap is pi 0, 1, 2 ...
  function hit(pi) {
    const slot = S.lay.indexOf(pi);
    if (pi < S.done) return;
    if (pi !== S.done) { S.wrongs++; ctx.wrong(T.portWrong); S.anims.push({ t: 0, d: 0.9, fn: (u) => S.q.userData.pose(slot, { rz: Math.sin(u * Math.PI * 4) * 0.12 * (1 - u) }) }); return; }
    S.done++; ctx.poke(); save(); K.sfx('chime'); S.q.userData.tintRGB(slot, 1, 0.95, 0.75); K.burst(sW(slot), 0xffe07a, 14);
    S.anims.push({ t: 0, d: 1.2, fn: (u) => S.q.userData.pose(slot, { bow: -Math.sin(u * Math.PI) * 0.35 }) });
    if (S.done >= n()) { K.say(T.s3done, 3.5); S.anims.push({ t: 0, d: 2.0, fn: (u) => S.q.userData.pose(slot, { rz: Math.sin(u * Math.PI) * 0.3 }) }); K.later(2200, () => K.done(2)); }
    else K.say(T.portOk[S.done % 3], 2);
  }
  return {
    room: 'staircase', twins: () => ({ x: -7.4, z: -2.4, yaw: -2.2 }),
    begin(resumed, cp) { S.counts = (C3[K.lv()] || C3[1]).slice(); S.lay = cp && okLay(cp.lay, n()) ? cp.lay : shuffle([...Array(n()).keys()]); S.done = cp && Number.isInteger(cp.done) ? Math.min(cp.done, n()) : 0; S.anims = []; save(); K.say(resumed && S.done ? T.s1back : T.s3go, 3.5); },
    enter(g) { S.g = g; build(g); K.view(STAND.x, STAND.z, WX, ZC, { pad: { pitch: 0.08, dist: 4.0, side: 0.3 }, phone: { pitch: 0.1, dist: 4.6, side: 0.0 } }); },
    leave() { S.g = null; S.q = null; },
    tick(dt) { S.anims = tick(S.anims, dt); if (S.glow && S.q && S.done < n()) S.q.userData.pose(S.lay.indexOf(S.done), { s: 1 + Math.abs(Math.sin(performance.now() / 300)) * 0.08 }); },
    tap(x, y) { const i = K.pick(S.lay.map((pi, slot) => (pi < S.done ? null : sW(slot))), x, y, K.R() * 1.6); if (i >= 0) { hit(S.lay[i]); return true; } return false; },
    glow(on) { S.glow = on; if (!on && S.q && S.done < n()) S.q.userData.pose(S.lay.indexOf(S.done), { s: 1 }); },
    goal: (out) => (S.done < n() ? sW(S.lay.indexOf(S.done), out) : null),
    next() { if (S.done >= n()) return false; hit(S.done); return S.done < n(); },
    state: () => ({ s3: { counts: S.counts, lay: S.lay, done: S.done, wrongs: S.wrongs, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { portW: (pi) => (S.q ? sW(S.lay.indexOf(pi)) : null) }),
  };
}
export const makeA = (K) => [step1(K), step2(K), step3(K)];
void STEPS;
