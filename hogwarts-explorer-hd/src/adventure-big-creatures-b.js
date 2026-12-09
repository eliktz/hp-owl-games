// "יום החיות של האגריד", steps 3 and 4. 3 a straw nest beside the hut (the quest builds it): a big speckled egg, cold. Light
// the lanterns round the nest (Incendio on each; a tap lights one after two tries or from rung 2), then pick blankets in the
// panel so the suns add up to what the egg thermometer asks; a wrong total wobbles ("קצת קר" / "קצת חם מדי") and the
// blankets come off. 4 the shiny-lover slipped out: a trail of shiny things from the hut along the sunny forest edge; walk
// onto each (or tap it); on L2 / L3 the trail forks once / twice: the true branch continues the pattern, the other ends at a
// snail or a daisy (a kind line, a short walk back). The trail ends at a hollow log where two bright eyes blink.
import { Vector3 } from 'three';
import { T } from './adventure-big-creatures-words.js';
import { cards, CELL, buildProps, piece, place, paint, SphereGeometry } from './adventure-big-creatures-build.js';
import { blanketPanel } from './adventure-big-creatures-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { frameOf, billboard, shuffle, SPELL_ACCIO } from './adventure-big-creatures-a.js';

export const NEST = { x: 82.6, z: 49.2 };   // beside the hut's north-west wall, clear of the woodpile (86.5, 46.3)
export const F3 = frameOf(80.4, 45.8, NEST.x, NEST.z);   // Harry south-west of the nest looking north-north-east (a view west / south-west from here takes in the castle: 148 draws / 291k tris on an iPad)
export const look3 = (K) => (K && K.phone() ? [F3.ox(NEST.x, -0.6, 0), F3.oz(NEST.z, -0.6, 0)] : [F3.tx, F3.tz]);   // (a phone: the nest a little left of centre, clear of the right button column)
export function buildEgg() { const P = [paint(place(new SphereGeometry(0.26, 12, 9), 0, 0.32, 0, 0, 0, 0, 1, 1.3, 1), 0xf4ead4)]; for (let i = 0; i < 7; i++) P.push(paint(place(new SphereGeometry(0.045, 4, 3), Math.cos(i * 2.4) * 0.23, 0.2 + (i % 4) * 0.1, Math.sin(i * 2.4) * 0.23), 0xa08a6a)); return piece(P, 'bcr-egg'); }
const LAMPS = { 1: 2, 2: 3, 3: 4 };
const LPOS = [[1.3, -0.5], [-1.3, -0.5], [0.8, 0.9], [-0.8, 0.9]];   // round the nest (lx, dz in the view's axes; dz < 0 = toward Harry)
const BLANK = { 1: { want: 3, need: 1, opts: [1, 3, 5] }, 2: { want: 5, need: 2, opts: [1, 2, 3, 4] }, 3: { want: 8, need: 3, opts: [1, 2, 3, 4, 5] } };
function step3(K) {
  const { ctx } = K;
  const S = { n: 2, lit: [], taps: {}, q: null, egg: null, p: null, sel: [], opts: [], framed: false, glow: false, wrongs: 0, warm: false, fin: false, openT: 0, wob: 0 };
  const sp = () => (K.phone() ? 0.62 : 1);
  const lampW = (i, o = new Vector3()) => { const [lx, dz] = LPOS[i]; const x = F3.ox(NEST.x, lx * sp(), dz), z = F3.oz(NEST.z, lx * sp(), dz); return o.set(x, K.hAt(x, z) + 1.4, z); };
  const save = () => K.cp({ lit: S.lit.slice(), warm: S.warm });
  const nextLamp = () => [...Array(S.n).keys()].find(i => !S.lit.includes(i));
  function light(i) {
    if (S.lit.includes(i) || ctx.step !== 2) return; S.lit.push(i); save(); ctx.poke(); K.sfx('whoosh'); K.burst(lampW(i), 0xffa040, 18); paint();
    if (S.lit.length >= S.n) { K.say(T.wantSun(BLANK[K.lv()].want), 3.5); K.later(1500, open); } else K.say(T.lampOk[S.lit.length % 3], 2.2);
  }
  function paint() { if (!S.q) return; for (let i = 0; i < 4; i++) S.q.userData.pose(i, { s: i < S.n && S.lit.includes(i) ? 1 : 0 }); }
  for (let i = 0; i < 4; i++) K.addTarget({ id: 'bcr-lamp' + i, spells: SPELL_ACCIO, at: (o) => (S.q ? lampW(i, o) : o.set(0, -999, 0)), ok: () => K.active && ctx.step === 2 && !!S.q && i < S.n && !S.lit.includes(i),
    cast: (k) => { if (k === 'incendio') light(i); else { S.wrongs++; ctx.wrong(T.lampWrong); } } });
  function open() {
    if (S.p || S.warm || S.lit.length < S.n || panelKind() === 'bcrblanket') return; const B = BLANK[K.lv()];
    S.p = blanketPanel(B.want, S.opts, B.need, { onPick: pick }); S.sel = []; if (S.glow) S.p.glow(hintJ());
  }
  function hintJ() { const B = BLANK[K.lv()]; const left = B.want - S.sel.reduce((a, j) => a + S.opts[j], 0), k = B.need - S.sel.length; for (let j = 0; j < S.opts.length; j++) { if (S.sel.includes(j)) continue; const r = left - S.opts[j]; if (k === 1 ? r === 0 : r > 0 && canMake(r, k - 1, [...S.sel, j])) return j; } return null; }
  function canMake(r, k, used) { if (k === 0) return r === 0; for (let j = 0; j < S.opts.length; j++) if (!used.includes(j) && canMake(r - S.opts[j], k - 1, [...used, j])) return true; return false; }
  function pick(j) {
    if (S.warm || S.fin) return; const B = BLANK[K.lv()]; S.sel.push(j); S.p.sel(j, true); ctx.poke(); K.sfx('tink', 1.2);
    if (S.sel.length < B.need) { if (S.glow) S.p.glow(hintJ()); return; }
    const sum = S.sel.reduce((a, q) => a + S.opts[q], 0);
    if (sum === B.want) { S.warm = true; S.fin = true; save(); K.sfx('chime'); K.say(T.warmOk, 3.5); K.burst(K.W(NEST.x, 0.6, NEST.z), 0xffd070, 22); K.later(1800, () => { closePanel(); S.p = null; K.say(T.s3done, 3); }); K.later(4000, () => K.done(2)); return; }
    S.wob = 1.2; S.p.wobble(); K.sfx('boing'); S.wrongs++; ctx.wrong(sum < B.want ? T.cold : T.hot);
    K.later(1100, () => { S.sel = []; if (S.p) { S.p.clear(); if (S.glow) S.p.glow(hintJ()); } });
  }
  const tapOK = (i) => !K.onWheel('incendio') || S.glow || (S.taps[i] || 0) >= 2;
  return {
    begin(resumed, cp) {
      S.n = LAMPS[K.lv()] || 2; S.lit = cp && Array.isArray(cp.lit) ? cp.lit.filter(i => i < S.n) : []; S.warm = false; S.fin = false; S.taps = {}; S.p = null;
      S.opts = shuffle(BLANK[K.lv()].opts.slice()); save(); K.say(resumed && S.lit.length ? T.back : T.s3in, 3.5);
    },
    enter(g) {
      S.framed = false; const sp0 = sp(), list = [{ k: 'nest', x: NEST.x, z: NEST.z }];
      for (let i = 0; i < S.n; i++) { const [lx, dz] = LPOS[i]; list.push({ k: 'post', x: F3.ox(NEST.x, lx * sp0, dz), z: F3.oz(NEST.z, lx * sp0, dz), h: 1.2 }); }
      g.add(buildProps(list, K.hAt));
      S.egg = buildEgg(); S.egg.position.set(NEST.x, K.hAt(NEST.x, NEST.z) + 0.06, NEST.z); g.add(S.egg);
      const items = []; for (let i = 0; i < 4; i++) { const v = lampW(i); items.push({ x: v.x, y: v.y - 0.12, z: v.z, w: 0.5, h: 0.5, yaw: 0, flat: false, cell: CELL.flame }); }
      S.q = cards(items, 'bcr-flames', { order: 3, depthWrite: false }); g.add(S.q); paint();
    },
    leave() { if (panelKind() === 'bcrblanket') closePanel(); S.p = null; S.q = null; S.egg = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 2) return; const T0 = performance.now() / 1000;
      if (!S.framed) { S.framed = true; K.view(F3.sx, F3.sz, ...look3(K), { pad: { pitch: 0.3, dist: 5.6, side: 0.3 }, phone: { pitch: 0.36, dist: 6.4, side: 0.12 } }); K.later(500, () => K.say(S.lit.length >= S.n ? T.wantSun(BLANK[K.lv()].want) : T.lampsFirst, 3.5)); }
      if (S.framed && !S.p && !S.fin && S.lit.length >= S.n) { S.openT += dt; if (S.openT > 1.4) open(); } else S.openT = 0;
      billboard(K, S.q, [0, 1, 2, 3]); for (let i = 0; i < S.n; i++) if (S.lit.includes(i)) S.q.userData.pose(i, { s: 1 + Math.sin(T0 * 9 + i) * 0.08 });
      if (S.egg) { S.wob = Math.max(0, S.wob - dt); S.egg.rotation.z = S.wob > 0 ? Math.sin(T0 * 22) * 0.18 * S.wob : (S.warm ? Math.sin(T0 * 3) * 0.05 : 0); }
      if (S.glow && !S.fin) { const i = nextLamp(); if (i != null && Math.floor(T0 * 2) % 2) ctx.burst(...lampW(i, K.v1).toArray(), 0xfff0b0, 4, 0.6, 0.6, 0.14, -0.2); }
      K.spell = nextLamp() != null && K.onWheel('incendio') ? 'incendio' : null;
    },
    tap(x, y) {
      const i = K.pick([...Array(S.n).keys()].map(i => (S.lit.includes(i) ? null : lampW(i))), x, y, K.R() * 1.6);
      if (i < 0) { if (S.egg && K.near(K.W(NEST.x, 0.4, NEST.z), x, y) < K.R() * 1.4) { S.wob = 0.6; K.say(S.lit.length < S.n ? T.lampsFirst : T.wantSun(BLANK[K.lv()].want), 2.6); return true; } return false; }
      if (tapOK(i)) light(i); else { S.taps[i] = (S.taps[i] || 0) + 1; K.say(S.taps[i] >= 2 ? T.lampTap : T.lampHow, 2.6); }
      return true;
    },
    glow(on) { S.glow = on; if (S.p) S.p.glow(on ? hintJ() : null); },
    goal(out) { const i = nextLamp(); return i != null ? lampW(i, out) : (S.warm ? null : K.W(NEST.x, 0.5, NEST.z, out)); },
    next() { if (S.fin) return false; const i = nextLamp(); if (i != null) { light(i); return true; } if (!S.p) { open(); return true; } const j = hintJ(); if (j != null) pick(j); return true; },
    state: () => ({ s3: { n: S.n, lit: S.lit.slice(), warm: S.warm, opts: S.opts.slice(), sel: S.sel.slice(), want: BLANK[K.lv()].want, need: BLANK[K.lv()].need, hint: hintJ(), panel: panelKind(), framed: S.framed, wrongs: S.wrongs, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { lampW: (i) => (S.q && i < S.n && !S.lit.includes(i) ? lampW(i) : null), eggW: () => K.W(NEST.x, 0.4, NEST.z) }),
  };
}

// ---------------- step 4: the shiny trail ----------------
const PATH = [[88.0, 48.9], [90.6, 50.3], [93.2, 51.8], [95.1, 53.8], [96.2, 56.2], [96.3, 58.7], [95.5, 61.0]];
export const LOG = { x: 94.0, z: 63.2 };
const NT = { 1: 5, 2: 7, 3: 9 };
const FORKS = { 1: [], 2: [3], 3: [3, 6] };
const PAT = { 1: ['spoon', 'button', 'bell', 'key'], 2: ['spoon', 'button'], 3: ['spoon', 'button', 'bell'] };
function along(t) { const seg = []; let L = 0; for (let i = 1; i < PATH.length; i++) { const d = Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]); seg.push(d); L += d; } let s = t * L; for (let i = 0; i < seg.length; i++) { if (s <= seg[i]) { const u = s / seg[i], a = PATH[i], b = PATH[i + 1], dx = (b[0] - a[0]) / seg[i], dz = (b[1] - a[1]) / seg[i]; return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, dx, dz }; } s -= seg[i]; } const a = PATH[PATH.length - 1]; return { x: a[0], z: a[1], dx: 0, dz: 1 }; }
function step4(K) {
  const { ctx, player } = K;
  const S = { items: [], got: [], gone: [], q: null, framed: false, glow: false, wrongs: 0, fin: false, eyes: 0, tw: 2 };
  const save = () => K.cp({ got: S.got.slice(), gone: S.gone.slice() });
  function layout() {
    const n = NT[K.lv()] || 5, pat = PAT[K.lv()], forks = FORKS[K.lv()], it = [];
    for (let i = 0; i < n; i++) {
      const a = along(0.04 + 0.9 * i / (n - 1)), k = pat[i % pat.length], fork = forks.includes(i), rx = a.dz, rz = -a.dx;   // (rx, rz): to the right of the walk = toward the forest
      if (!fork) { it.push({ k, x: a.x, z: a.z, real: true }); continue; }
      it.push({ k, x: a.x + rx * 0.9, z: a.z + rz * 0.9, real: true });
      const wrongK = pat.find(q => q !== k) || 'key', end = i % 2 ? 'daisy' : 'snail';
      it.push({ k: wrongK, x: a.x - rx * 1.7, z: a.z - rz * 1.7, real: false, end });
      it.push({ k: end, x: a.x - rx * 3.1, z: a.z - rz * 3.1, deco: true });
    }
    return it;
  }
  const real = () => S.items.map((t, i) => i).filter(i => S.items[i].real);
  const nextI = () => real().find(i => !S.got.includes(i));
  const iW = (i, o = new Vector3()) => { const t = S.items[i]; return o.set(t.x, K.hAt(t.x, t.z) + (t.deco ? 0.35 : 0.45), t.z); };
  const eyesW = (o = new Vector3()) => K.W(LOG.x + 1.1, 0.5, LOG.z, o);
  function take(i) {
    const t = S.items[i]; if (!t || t.deco || S.got.includes(i) || S.gone.includes(i) || S.fin || ctx.step !== 3) return;
    if (!t.real) { S.gone.push(i); save(); K.sfx('boing'); S.wrongs++; ctx.wrong(T.deadEnd[t.end]); const e = S.items.findIndex(q => q.deco && Math.hypot(q.x - t.x, q.z - t.z) < 1.6); if (e >= 0) K.bubble(iW(e), t.end === 'snail' ? '🐌' : '🌼', 2.4, 'bcr-dead'); paint(); return; }
    S.got.push(i); save(); ctx.poke(); K.sfx('sparkle'); K.burst(iW(i), 0xfff0b0, 14); paint();
    const n = S.got.length, N = real().length; K.toast('✨', n + ' / ' + N, 900);
    if (n >= N) { S.fin = true; S.eyes = 1; K.say(T.logEyes, 3.5); K.later(3200, () => { K.say(T.s4done, 3); }); K.later(5200, () => K.done(3)); return; }
    const nx = nextI(); if (nx != null && S.items.some((q, j) => !q.real && !q.deco && !S.gone.includes(j) && Math.hypot(q.x - S.items[nx].x, q.z - S.items[nx].z) < 3.2)) K.say(T.fork, 3); else K.say(T.shinyOk[n % 3], 1.8);
  }
  function paint() { if (!S.q) return; S.items.forEach((t, i) => S.q.userData.pose(i, { s: S.got.includes(i) || S.gone.includes(i) ? 0 : 1 })); S.q.userData.pose(S.items.length, { s: S.eyes ? 1 : 0 }); }
  return {
    r: 40,
    begin(resumed, cp) { S.items = layout(); S.got = cp && Array.isArray(cp.got) ? cp.got.filter(i => i < S.items.length) : []; S.gone = cp && Array.isArray(cp.gone) ? cp.gone.slice() : []; S.fin = false; S.eyes = 0; save(); K.say(resumed && S.got.length ? T.back : T.s4in, 3.5); },
    enter(g) {
      S.framed = false;
      g.add(buildProps([{ k: 'log', x: LOG.x, z: LOG.z }, { k: 'box', x: PATH[0][0] - 0.9, z: PATH[0][1] - 0.6, ry: 0.4 }], K.hAt));
      const items = S.items.map((t, i) => { const v = iW(i); const metal = { spoon: 'silver', button: 'gold', bell: 'gold', key: 'copper' }[t.k]; void metal; return { x: v.x, y: v.y, z: v.z, w: t.deco ? 0.7 : 0.8, h: t.deco ? 0.7 : 0.8, yaw: 0, flat: false, cell: CELL[t.k] }; });
      const e = eyesW(); items.push({ x: e.x + 0.1, y: e.y, z: e.z, w: 0.5, h: 0.5, yaw: 0, flat: false, cell: CELL.ring });
      S.q = cards(items, 'bcr-trail', { order: 2 }); g.add(S.q);
      S.items.forEach((t, i) => { if (!t.deco) S.q.userData.tintRGB(i, ...({ spoon: [0.86, 0.88, 0.92], button: [1, 0.82, 0.3], bell: [1, 0.8, 0.28], key: [0.95, 0.58, 0.34] }[t.k] || [1, 1, 1])); });
      paint();
    },
    leave() { S.q = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 3) return; const T0 = performance.now() / 1000;
      if (!S.framed) { S.framed = true; const a = along(0), b = along(0.12); K.view(a.x - a.dx * 2.2, a.z - a.dz * 2.2, b.x, b.z, { pad: { pitch: 0.3, dist: 6.2, side: 0.3 }, phone: { pitch: 0.34, dist: 6.8, side: 0.12 } }); K.later(3600, () => K.say(T.s4trail, 3.2)); }
      billboard(K, S.q, [...S.items.keys(), S.items.length]);
      S.items.forEach((t, i) => { if (t.deco || S.got.includes(i) || S.gone.includes(i)) return; S.q.userData.pose(i, { s: (S.glow && i === nextI() ? 1.3 + Math.abs(Math.sin(T0 * 3.3)) * 0.3 : 1), dy: Math.abs(Math.sin(T0 * 2 + i)) * 0.06 }); });
      if (S.eyes) S.q.userData.pose(S.items.length, { s: Math.sin(T0 * 2.5) > -0.85 ? 1 : 0.1 });
      S.tw -= dt; if (S.tw <= 0) { S.tw = 1.6; const i = nextI(); if (i != null) { const v = iW(i, K.v1); ctx.burst(v.x, v.y + 0.25, v.z, 0xfff4d0, 8, 0.9, 0.9, 0.16, -0.25); } }
      S.items.forEach((t, i) => { if (!t.deco && !S.got.includes(i) && !S.gone.includes(i) && Math.hypot(player.pos.x - t.x, player.pos.z - t.z) < 1.0) take(i); });
    },
    tap(x, y) { const i = K.pick(S.items.map((t, j) => (t.deco || S.got.includes(j) || S.gone.includes(j) ? null : iW(j))), x, y, K.R() * 1.5); if (i < 0) return false; take(i); return true; },
    glow(on) { S.glow = on; },
    goal(out) { const i = nextI(); return i != null ? iW(i, out) : eyesW(out); },
    next() { const i = nextI(); if (i == null) return false; const t = S.items[i]; try { player.teleport(t.x - 0.6, t.z - 0.6); } catch { /* ok */ } take(i); return nextI() != null; },
    state: () => ({ s4: { items: S.items.map(t => ({ k: t.k, real: !!t.real, deco: !!t.deco, x: +t.x.toFixed(2), z: +t.z.toFixed(2) })), got: S.got.slice(), gone: S.gone.slice(), next: nextI(), n: real().length, fin: S.fin, framed: S.framed, wrongs: S.wrongs, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { trailW: (i) => (S.q && S.items[i] && !S.got.includes(i) && !S.gone.includes(i) ? iW(i) : null), trailXZ: (i) => (S.items[i] ? { x: S.items[i].x, z: S.items[i].z } : null) }),
  };
}
export const makeB = (K) => [step3(K), step4(K)];
