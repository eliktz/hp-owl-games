// "הינשופה האבודה", steps 1 and 2: 1 in the Astronomy tower her perch is empty; white feathers lie about (one in the open,
// one in a dark corner: Lumos, one on a high beam: Wingardium Leviosa brings it down; L2 / L3 one or two more); a feather
// twinkles every 12 s. 2 on the grounds feathers lie along the lake path: walk over / tap the WHITE ones; a brown or grey one
// just floats away ("זו של ינשוף אחר"). Cards: one QuadSet per view (feathers + the dark cloud), billboarded to the lens.
import { Vector3 } from 'three';
import { T } from './adventure-big-owl-words.js';
import { quadSet, atlas, feather, FEATHER_COLS, buildTowerProps } from './adventure-big-owl-build.js';
import { ROUTES } from './grounds-nature.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const FEATHER_ATLAS = () => atlas(2, 2, 128, (x, i, w, h) => {
  if (i < 3) { const c = FEATHER_COLS[['white', 'brown', 'grey'][i]]; feather(x, w / 2, h / 2, h * 0.86, c[0], c[1]); return; }
  const g = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(6,6,14,.97)'); g.addColorStop(0.6, 'rgba(10,10,22,.9)'); g.addColorStop(1, 'rgba(10,10,22,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
});
function billboard(K, q, list) { const c = K.ctx.camera.position; for (const i of list) { const it = q.userData.items[i]; it.yaw = Math.atan2(c.x - it.x, c.z - it.z); q.userData.pose(i, {}); } }

// ---------------- step 1: the tower ----------------
const SPOTS1 = {
  open: { x: 5.7, y: 0.32, z: -5.9, way: 'tap' }, dark: { x: -6.6, y: 0.32, z: -6.3, way: 'lumos' }, high: { x: -1.6, y: 3.42, z: -7.45, way: 'leviosa' },
  open2: { x: 6.2, y: 0.32, z: 4.6, way: 'tap' }, high2: { x: 4.4, y: 2.62, z: -4.25, way: 'leviosa' },
};
const LIST1 = { 1: ['open', 'dark', 'high'], 2: ['open', 'dark', 'high', 'open2'], 3: ['open', 'dark', 'high', 'open2', 'high2'] };
const PERCH = { x: -2.6, z: -2.4 }, BEAM = { x: -1.0, y: 3.2, z: -7.5, w: 4.0 }, STAND1 = { x: 0.6, z: 1.6 };
function step1(K) {
  const { ctx, player } = K;
  const S = { ids: [], found: [], lit: false, down: {}, g: null, q: null, fly: [], tw: 3, glow: false, wrongs: 0 };
  const fW = (id, o = new Vector3()) => { const s = SPOTS1[id], d = S.down[id] || 0; return K.W(s.x, s.y - (s.y - 0.32) * d, s.z, o); };
  const left = () => S.ids.filter(id => !S.found.includes(id));
  const save = () => K.cp({ found: S.found.slice(), lit: S.lit ? 1 : 0 });
  function nearest() { let b = null, bd = 1e9; for (const id of left()) { const s = SPOTS1[id], d = Math.hypot(s.x - player.pos.x, s.z - player.pos.z); if (d < bd) { bd = d; b = id; } } return b; }
  function build(g) {
    g.add(buildTowerProps(PERCH, BEAM));
    const items = S.ids.map((id) => { const s = SPOTS1[id]; return { x: s.x, y: s.y, z: s.z, w: 0.34, h: 0.5, yaw: 0, flat: false, cell: 0 }; });
    const sd = SPOTS1.dark; items.push({ x: sd.x, y: 0.7, z: sd.z, w: 2.4, h: 1.7, yaw: 0, flat: false, cell: 3 });
    S.q = quadSet(items, FEATHER_ATLAS(), 2, 2, 'bo-feathers', { depthWrite: false, order: 2 }); g.add(S.q);
    paint1();
  }
  function paint1() { if (!S.q) return; S.ids.forEach((id, i) => S.q.userData.pose(i, { s: S.found.includes(id) || (id === 'dark' && !S.lit) ? 0 : 1, dy: 0 })); S.q.userData.pose(S.ids.length, { s: S.lit ? 0 : 1 }); }
  function collect(id) {
    if (S.found.includes(id) || ctx.step !== 0) return;
    S.found.push(id); ctx.poke(); save(); K.sfx('sparkle');
    const i = S.ids.indexOf(id), from = fW(id); K.burst(from, 0xffffff, 14);
    S.fly.push({ i, t: 0, from: from.clone() });
    const n = S.found.length; K.toast('🪶', n + ' / ' + S.ids.length, 1000);
    if (n >= S.ids.length) { K.say(T.s1done, 3.5); K.later(1800, () => K.done(0)); } else K.say(T.featherOk[n % 3], 2.2);
  }
  function light() { if (S.lit) return; S.lit = true; save(); paint1(); K.burst(K.W(SPOTS1.dark.x, 0.8, SPOTS1.dark.z), 0xfff4c0, 20); K.later(700, () => collect('dark')); }
  function lower(id) { if (S.down[id] || S.found.includes(id)) return; S.down[id] = 0.001; ctx.poke(); K.sfx('chime'); }
  const SPELLS = ['leviosa', 'accio', 'alohomora', 'reparo', 'engorgio', 'reducio', 'glisseo', 'diffindo', 'incendio', 'aguamenti'];
  for (const id of ['high', 'high2']) K.addTarget({ id: 'bo-' + id, spells: SPELLS, at: (o) => fW(id, o), ok: () => K.active && ctx.step === 0 && !!S.q && S.ids.includes(id) && !S.found.includes(id) && !S.down[id],
    cast: (k) => { if (k === 'leviosa') lower(id); else { S.wrongs++; ctx.wrong(T.wrongSpellHigh); } } });
  return {
    room: 'tower', her: () => ({ x: -3.9, z: -1.2, yaw: 0.6 }),
    begin(resumed, cp) {
      S.ids = (LIST1[K.lv()] || LIST1[1]).slice(); S.found = cp && Array.isArray(cp.found) ? cp.found.filter(id => S.ids.includes(id)) : []; S.lit = !!(cp && cp.lit) || S.found.includes('dark'); S.down = {}; S.fly = []; save();
      K.say(resumed && S.found.length ? T.back : T.s1go, 4);
    },
    enter(g) { S.g = g; S.fly = []; build(g); K.view(STAND1.x, STAND1.z, PERCH.x, PERCH.z, { pad: { pitch: 0.2, dist: 4.4, side: 0.35 }, phone: { pitch: 0.22, dist: 4.4, side: 0.1 } }); K.say(T.s1in, 3.5); },
    leave() { S.g = null; S.q = null; S.fly = []; for (const id in S.down) if (!S.found.includes(id)) delete S.down[id]; },
    tick(dt) {
      if (!S.q) return;
      for (const id in S.down) { if (S.found.includes(id)) continue; S.down[id] = Math.min(1, S.down[id] + dt / 1.6); const i = S.ids.indexOf(id), s = SPOTS1[id]; S.q.userData.items[i].y = s.y - (s.y - 0.32) * S.down[id]; if (S.down[id] >= 1) collect(id); }
      for (const f of S.fly) { f.t += dt; const u = Math.min(1, f.t / 0.9), it = S.q.userData.items[f.i], Y = K.Y(); it.x = f.from.x + (player.pos.x - f.from.x) * u; it.z = f.from.z + (player.pos.z - f.from.z) * u; it.y = f.from.y - Y + (1.1 - (f.from.y - Y)) * u + Math.sin(u * Math.PI) * 0.6; S.q.userData.pose(f.i, { s: 1 - u * 0.8 }); if (u >= 1) S.q.userData.pose(f.i, { s: 0 }); }
      S.fly = S.fly.filter(f => f.t < 0.9);
      billboard(K, S.q, [...S.ids.map((_, i) => i), S.ids.length]);
      if (S.glow) { const id = nearest(); if (id && !(id === 'dark' && !S.lit)) S.q.userData.pose(S.ids.indexOf(id), { s: 1 + Math.abs(Math.sin(performance.now() / 300)) * 0.3 }); }
      if (ctx.step !== 0) return;
      if (S.ids.includes('dark') && !S.lit && K.lumosOn() && Math.hypot(player.pos.x - SPOTS1.dark.x, player.pos.z - SPOTS1.dark.z) < 4.6) light();
      S.tw -= dt; const L = left(); if (L.length && (S.tw <= 0 || (S.glow && Math.random() < dt * 3))) { if (S.tw <= 0) S.tw = 12; const v = fW(L[Math.floor(Math.random() * L.length)], K.v1); ctx.burst(v.x, v.y + 0.1, v.z, 0xffffff, S.glow ? 6 : 12, 1.2, 0.9, 0.18, -0.3); }
      const nb = nearest(); K.spell = nb ? (SPOTS1[nb].way === 'tap' ? null : SPOTS1[nb].way) : null;
    },
    tap(x, y) {
      const i = K.pick(S.ids.map(id => (S.found.includes(id) ? null : fW(id))), x, y, K.R() * 1.5);
      if (i >= 0) { const id = S.ids[i], w = SPOTS1[id].way; if (w === 'tap' || S.down[id]) collect(id); else if (w === 'lumos') { if (S.lit) collect(id); else K.say(T.dark, 3); } else K.say(T.high, 3); return true; }
      if (S.ids.includes('dark') && !S.lit && K.near(K.W(SPOTS1.dark.x, 0.7, SPOTS1.dark.z), x, y) < K.R() * 2.5) { K.say(T.dark, 3); return true; }
      return false;
    },
    glow(on) { S.glow = on; if (!on) paint1(); },
    goal(out) { const id = nearest(); return id ? fW(id, out) : null; },
    next() { const id = nearest(); if (!id) return false; const w = SPOTS1[id].way; if (w === 'tap') collect(id); else if (w === 'lumos') light(); else lower(id); return left().length > 1; },
    state: () => ({ s1: { ids: S.ids, found: S.found.slice(), lit: S.lit, down: Object.keys(S.down), wrongs: S.wrongs, built: !!S.q, next: nearest() } }),
    dbg: Object.assign(K.dbg, { featherW: (id) => (S.q && !S.found.includes(id) ? fW(id) : null), spot1: (id) => SPOTS1[id], perch: PERCH }),
  };
}

// ---------------- step 2: the grounds, along the lake path ----------------
const NW = { 1: 4, 2: 5, 3: 6 }, NO = { 1: 2, 2: 4, 3: 6 };
export const PATH2 = [[-1.5, 40.8], [-5.5, 43.2], [-12, 45], ...ROUTES.lake.slice(1, 6)];   // (from the castle door: Harry comes out at about (0, 38))
function along(P, f) {
  const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; }
  let s = f * tot; for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { const u = Math.min(1, s / L[i]), a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1; return { x: a[0] + dx * u, z: a[1] + dz * u, nx: -dz / d, nz: dx / d }; } s -= L[i]; }
  return { x: P[0][0], z: P[0][1], nx: 1, nz: 0 };
}
function step2(K) {
  const { ctx, player } = K;
  const S = { lay: [], pts: [], got: [], gone: [], g: null, q: null, anim: [], glow: false, wrongs: 0, others: 0 };
  const nW = () => S.lay.filter(c => c === 0).length;
  const save = () => K.cp({ lay: S.lay, got: S.got.slice(), gone: S.gone.slice() });
  const live = (i) => !S.got.includes(i) && !S.gone.includes(i);
  const pW = (i, o = new Vector3()) => { const p = S.pts[i]; return o.set(p.x, K.hAt(p.x, p.z) + 0.34, p.z); };
  function place() { const n = S.lay.length; S.pts = S.lay.map((c, i) => { const a = along(PATH2, 0.05 + 0.9 * i / Math.max(1, n - 1)), side = (i % 2 ? 1 : -1) * (c === 0 ? 0.7 : 1.2); return { x: a.x + a.nx * side, z: a.z + a.nz * side }; }); }
  const nextW = () => { for (let i = 0; i < S.lay.length; i++) if (S.lay[i] === 0 && live(i)) return i; return -1; };
  function build(g) {
    S.q = quadSet(S.lay.map((c, i) => { const v = pW(i); return { x: v.x, y: v.y, z: v.z, w: 0.42, h: 0.6, yaw: 0, flat: false, cell: c }; }), FEATHER_ATLAS(), 2, 2, 'bo-feathers', { depthWrite: false, order: 2 });
    g.add(S.q); S.lay.forEach((_, i) => S.q.userData.pose(i, { s: live(i) ? 1 : 0 }));
  }
  function collect(i) {
    if (!live(i) || ctx.step !== 1) return;
    S.got.push(i); ctx.poke(); save(); K.sfx('sparkle'); K.burst(pW(i), 0xffffff, 14); S.anim.push({ i, t: 0, k: 'in', from: pW(i) });
    const n = S.got.length; K.toast('🪶', n + ' / ' + nW(), 1000);
    if (n >= nW()) { K.say(T.s2done, 3.5); K.later(1800, () => K.done(1)); } else K.say(T.featherOk[n % 3], 2);
  }
  function away(i, tapped) {
    if (!live(i)) return; S.gone.push(i); save(); S.others++; S.anim.push({ i, t: 0, k: 'away', from: pW(i) });
    if (tapped) { S.wrongs++; ctx.wrong(T.other); } else K.say(T.other, 2.2);
  }
  return {
    room: 'out',
    begin(resumed, cp) {
      const nw = NW[K.lv()] || 4, no = NO[K.lv()] || 2;
      const ok = cp && Array.isArray(cp.lay) && cp.lay.length === nw + no;
      S.lay = ok ? cp.lay : (() => { const o = shuffle([...Array(no)].map((_, k) => 1 + (k % 2))), a = [], n = nw + no, gap = Math.max(2, Math.floor(n / Math.max(1, no))); let w = nw; for (let i = 0; i < n; i++) { if (i > 0 && o.length && (i % gap === 1 || w === 0)) a.push(o.pop()); else if (w > 0) { a.push(0); w--; } else a.push(o.pop()); } return a; })();
      S.got = ok && Array.isArray(cp.got) ? cp.got.filter(Number.isInteger) : []; S.gone = ok && Array.isArray(cp.gone) ? cp.gone.filter(Number.isInteger) : []; S.anim = []; place(); save();
      K.say(resumed && S.got.length ? T.back : T.s2go, 3.5);
    },
    enter(g) { S.g = g; S.anim = []; build(g); K.say(T.s2in, 3.5); const i = nextW(); if (i >= 0 && Math.hypot(player.pos.x - S.pts[i].x, player.pos.z - S.pts[i].z) < 12) K.view(null, null, S.pts[i].x, S.pts[i].z, { pitch: 0.35 }); },
    leave() { S.g = null; S.q = null; S.anim = []; },
    tick(dt) {
      if (!S.q) return; const T0 = performance.now() / 1000;
      for (let i = 0; i < S.lay.length; i++) if (live(i)) { const it = S.q.userData.items[i], v = pW(i, K.v1); it.y = v.y + Math.sin(T0 * 2 + i) * 0.06; }
      for (const a of S.anim) { a.t += dt; const u = Math.min(1, a.t / 1.2), it = S.q.userData.items[a.i];
        if (a.k === 'in') { it.x = a.from.x + (player.pos.x - a.from.x) * u; it.z = a.from.z + (player.pos.z - a.from.z) * u; it.y = a.from.y + Math.sin(u * Math.PI) * 0.8 + (player.pos.y + 1.1 - a.from.y) * u; S.q.userData.pose(a.i, { s: 1 - u * 0.8 }); }
        else { it.y = a.from.y + u * 3.5; it.x = a.from.x + Math.sin(u * 6) * 0.4; S.q.userData.pose(a.i, { s: 1 - u * 0.5, rz: Math.sin(u * 8) * 0.5 }); }
        if (u >= 1) S.q.userData.pose(a.i, { s: 0 }); }
      S.anim = S.anim.filter(a => a.t < 1.2);
      billboard(K, S.q, S.lay.map((_, i) => i));
      if (ctx.step !== 1) return;
      for (let i = 0; i < S.lay.length; i++) { if (!live(i)) continue; const p = S.pts[i], d = Math.hypot(player.pos.x - p.x, player.pos.z - p.z); if (S.lay[i] === 0 && d < 1.25) collect(i); else if (S.lay[i] !== 0 && d < 0.8) away(i, false); }
      if (S.glow) { const i = nextW(); if (i >= 0) S.q.userData.pose(i, { s: 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.35 }); }
    },
    tap(x, y) {
      const i = K.pick(S.lay.map((_, k) => { if (!live(k)) return null; const p = S.pts[k]; return Math.hypot(player.pos.x - p.x, player.pos.z - p.z) < 20 ? pW(k) : null; }), x, y, K.R() * 1.4);
      if (i < 0) return false; if (S.lay[i] === 0) collect(i); else away(i, true); return true;
    },
    glow(on) { S.glow = on; if (!on && S.q) S.lay.forEach((_, i) => { if (live(i)) S.q.userData.pose(i, { s: 1 }); }); },
    goal(out) { const i = nextW(); return i >= 0 ? pW(i, out) : null; },
    next() { const i = nextW(); if (i < 0) return false; collect(i); return nextW() >= 0; },
    state: () => ({ s2: { lay: S.lay, got: S.got.slice(), gone: S.gone.slice(), white: nW(), wrongs: S.wrongs, others: S.others, built: !!S.q, next: nextW() } }),
    dbg: Object.assign(K.dbg, { feather2W: (i) => (S.q && live(i) ? pW(i) : null), pts2: () => S.pts.map((p, i) => ({ x: p.x, z: p.z, c: S.lay[i], live: live(i) })) }),
  };
}
export const makeA = (K) => [step1(K), step2(K)];
