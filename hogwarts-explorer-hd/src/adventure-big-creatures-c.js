// "יום החיות של האגריד", steps 5 and 6. 5 the hollow log: the shiny-lover will not come out until his treasure is tidy; he
// tips his pocket out; sort the pile into Hagrid's boxes (panel: tap a thing, then its box; a wrong box spits it back):
// L1 round / long, L2 by kind, L3 by colour (gold, silver, copper) where the kind would mislead. 6 back at the nest: the egg
// hatched; the hatchling cannot sleep: close the banging shutter (a tap), put the lantern low (a tap, or the Lumos / Nox
// card cast near it), lift the star mobile over the nest (Wingardium Leviosa; a tap after two tries or from rung 2), then
// rock the cradle: it swings to the glowing side and waits there for the tap (L3: the glowing side changes).
import { Vector3 } from 'three';
import { T, SHINY } from './adventure-big-creatures-words.js';
import { cards, CELL, buildProps, buildShiny, buildChick, piece, place, paint, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, WOOD } from './adventure-big-creatures-build.js';
import { sortPanel } from './adventure-big-creatures-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { frameOf, billboard, shuffle, SPELL_ACCIO } from './adventure-big-creatures-a.js';
import { LOG, NEST, F3, buildEgg, look3 } from './adventure-big-creatures-b.js';

// ---------------- step 5: the treasure ----------------
const F5 = frameOf(96.4, 65.0, LOG.x - 0.2, LOG.z);   // from the north-east, looking south-west past the log: the lawn and Hagrid at the paddock beyond
const SETS = {
  1: { boxes: ['round', 'long'], by: (t) => (t.k === 'button' || t.k === 'bell' ? 'round' : 'long'), things: [['button', 'gold'], ['bell', 'silver'], ['spoon', 'silver'], ['key', 'copper']] },
  2: { boxes: ['spoon', 'button', 'key'], by: (t) => t.k, things: [['spoon', 'silver'], ['spoon', 'gold'], ['button', 'gold'], ['button', 'copper'], ['key', 'copper'], ['key', 'silver']] },
  3: { boxes: ['gold', 'silver', 'copper'], by: (t) => t.metal, things: [['spoon', 'gold'], ['key', 'gold'], ['bell', 'gold'], ['button', 'silver'], ['spoon', 'silver'], ['key', 'silver'], ['bell', 'copper'], ['button', 'copper']] },
};
const BOXCOL = { round: 0xd8a830, long: 0x6a9ad8, spoon: 0xd0d4dc, button: 0xd8a830, key: 0xd07a40, gold: 0xf0c040, silver: 0xd0d4dc, copper: 0xd07a40 };
const TINT = { gold: [1, 0.82, 0.3], silver: [0.86, 0.88, 0.92], copper: [0.95, 0.58, 0.34] };
function step5(K) {
  const { ctx } = K;
  const S = { things: [], placed: [], sel: null, p: null, q: null, fig: null, framed: false, glow: false, wrongs: 0, fin: false, openT: 0, out: 0 };
  const set = () => SETS[K.lv()] || SETS[1];
  const save = () => K.cp({ things: S.things.map(t => [t.k, t.metal]), placed: S.placed.slice() });
  const want = () => S.things.findIndex((t, i) => !S.placed.includes(i));
  const pileW = (i, o = new Vector3()) => { const x = LOG.x + 1.75 + (i % 2) * 0.32, z = LOG.z - 0.95 + i * 0.26; return o.set(x, K.hAt(x, z) + 0.2, z); };
  const boxXZ = (j) => { const n = set().boxes.length; return [F5.ox(LOG.x, 1.5 + j * 0.75, -0.6), F5.oz(LOG.z, 1.5 + j * 0.75, -0.6)]; };
  function open() { if (S.p || S.fin || panelKind() === 'bcrsort') return; S.p = sortPanel(S.things, set().boxes, S.placed, { onThing, onBox }); if (S.sel != null) S.p.sel(S.sel); glowNow(); }
  function glowNow() { if (!S.p) return; if (!S.glow) { S.p.glow(null, null); return; } const i = want(); if (i < 0) return; if (S.sel === i) S.p.glow(null, set().by(S.things[i])); else S.p.glow(i, null); }
  function onThing(i) { if (S.fin) return; S.sel = i; S.p.sel(i); K.sfx('tink', 1.4); ctx.poke(); K.say(T.toBox, 1.8); glowNow(); }
  function onBox(k) {
    if (S.fin) return; if (S.sel == null) { K.say(T.pickThing, 2); return; }
    const i = S.sel, t = S.things[i];
    if (set().by(t) !== k) { S.p.spit(i); S.p.shakeBox(k); K.sfx('boing'); S.wrongs++; ctx.wrong(T.sortWrong); return; }
    S.placed.push(i); S.sel = null; save(); ctx.poke(); K.sfx('chime'); S.p.used(i); if (S.q) S.q.userData.pose(i, { s: 0 });
    const j = set().boxes.indexOf(k), [bx, bz] = boxXZ(j); K.burst(K.W(bx, 0.4, bz), 0xffe07a, 12);
    if (S.placed.length >= S.things.length) { S.fin = true; K.later(900, () => { closePanel(); S.p = null; S.out = 0.001; K.say(T.s5done, 3.5); K.sfx('tada'); }); K.later(4200, () => K.done(4)); }
    else K.say(T.sortOk[S.placed.length % 3], 1.6);
    glowNow();
  }
  return {
    r: 40,
    begin(resumed, cp) {
      const st = set(); S.things = cp && Array.isArray(cp.things) && cp.things.length === st.things.length ? cp.things.map(([k, metal]) => ({ k, metal })) : shuffle(st.things.map(([k, metal]) => ({ k, metal })));
      S.placed = cp && Array.isArray(cp.placed) ? cp.placed.slice() : []; S.sel = null; S.fin = false; S.out = 0; S.p = null; save();
      K.say(resumed && S.placed.length ? T.back : T.s5in, 3.5);
    },
    enter(g) {
      S.framed = false; const bx = set().boxes.map((k, j) => { const [x, z] = boxXZ(j); return { k: 'box', x, z, ry: F5.yaw, col: BOXCOL[k] }; });
      g.add(buildProps([{ k: 'log', x: LOG.x, z: LOG.z }, ...bx], K.hAt));
      S.fig = buildShiny(); S.fig.position.set(LOG.x + 1.0, K.hAt(LOG.x + 1, LOG.z) + 0.25, LOG.z); S.fig.rotation.y = Math.PI / 2; g.add(S.fig);
      const items = S.things.map((t, i) => { const v = pileW(i); return { x: v.x, y: v.y, z: v.z, w: 0.38, h: 0.38, yaw: 0, flat: false, cell: CELL[t.k] }; });
      S.q = cards(items, 'bcr-pile', { order: 2 }); g.add(S.q); S.things.forEach((t, i) => { S.q.userData.tintRGB(i, ...TINT[t.metal]); if (S.placed.includes(i)) S.q.userData.pose(i, { s: 0 }); });
    },
    leave() { if (panelKind() === 'bcrsort') closePanel(); S.p = null; S.q = null; S.fig = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 4) return; const T0 = performance.now() / 1000;
      if (!S.framed) { S.framed = true; K.view(F5.sx, F5.sz, F5.tx, F5.tz, { pad: { pitch: 0.22, dist: 5.0, side: 0.3 }, phone: { pitch: 0.26, dist: 5.4, side: 0.12 } }); K.later(400, () => K.say(T.s5in, 3.5)); }
      if (S.framed && !S.p && !S.fin) { S.openT += dt; if (S.openT > 1.5) open(); } else S.openT = 0;
      billboard(K, S.q, [...S.things.keys()]);
      if (S.fig) { const out = S.out > 0 ? Math.min(1, (S.out += dt / 1.5)) : 0, x = LOG.x + 1.0 + out * 1.2; S.fig.position.set(x, K.hAt(x, LOG.z) + (out ? Math.abs(Math.sin(T0 * 6)) * 0.15 : 0.25), LOG.z); S.fig.rotation.y = Math.PI / 2 + (out ? Math.sin(T0 * 3) * 0.3 : Math.sin(T0 * 1.3) * 0.2); }
    },
    tap(x, y) { if (!S.fig) return false; if (K.near(K.v1.copy(S.fig.position).setY(S.fig.position.y + 0.3), x, y) < K.R() * 1.5) { K.bubble(K.v1, '✨', 1.6, 'bcr-shiny'); return true; } return false; },
    glow(on) { S.glow = on; glowNow(); },
    goal(out) { return S.fig ? out.copy(S.fig.position).setY(S.fig.position.y + 0.4) : null; },
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } const i = want(); if (i < 0) return false; if (S.sel !== i) { onThing(i); return true; } onBox(set().by(S.things[i])); return true; },
    state: () => ({ s5: { things: S.things.map(t => t.k + ':' + t.metal), boxes: set().boxes, want: want(), wantBox: want() >= 0 ? set().by(S.things[want()]) : null, placed: S.placed.slice(), sel: S.sel, panel: panelKind(), framed: S.framed, wrongs: S.wrongs, fin: S.fin, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { shinyW: () => (S.fig ? S.fig.position.clone().setY(S.fig.position.y + 0.3) : null), sort: () => S.p }),
  };
}

// ---------------- step 6: the hatchling ----------------
const WALL = { x: 82.55, z: 44.33, ry: Math.atan2(-0.83, 0.56) };   // the hut's west wall beside Harry (he turns to it for the shutter)
const LANTERN = [-1.3, -0.4], MOB = [1.25, -0.2];   // beside the nest (lx, dz in the view's axes)
const COSY = { 1: ['shutter', 'mobile'], 2: ['shutter', 'lamp', 'mobile'], 3: ['shutter', 'lamp', 'mobile'] };
const ROCKS = { 1: 3, 2: 4, 3: 5 };
function buildMobile() { const P = [paint(place(new CylinderGeometry(0.02, 0.02, 1.0, 4), 0, 0, 0, 0, 0, Math.PI / 2), WOOD)]; for (let i = 0; i < 3; i++) { const x = -0.4 + i * 0.4; P.push(paint(place(new CylinderGeometry(0.006, 0.006, 0.3, 3), x, -0.15, 0), 0xeeeeee)); P.push(paint(place(new ConeGeometry(0.09, 0.05, 5), x, -0.33, 0, Math.PI / 2), 0xffd84a)); } return piece(P, 'bcr-mobile'); }
function buildCradle() { const P = [paint(place(new SphereGeometry(0.42, 10, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0, 0.42, 0), 0xb08040), paint(place(new CylinderGeometry(0.43, 0.43, 0.04, 10), 0, 0.42, 0), 0xc89858)]; return piece(P, 'bcr-cradle'); }
const FW = frameOf(F3.sx, F3.sz, WALL.x, WALL.z);   // (a phone: the shutter right of centre, clear of the 🤝 button's box x 115..275, y 196..255)
const wallLook = (K) => (K.phone() ? [FW.ox(WALL.x, 1.0, 0), FW.oz(WALL.z, 1.0, 0)] : [WALL.x, WALL.z]);
const VIEW6 = { pad: { pitch: 0.3, dist: 5.6, side: 0.3 }, phone: { pitch: 0.34, dist: 6.4, side: 0.12 } };
function step6(K) {
  const { ctx, player } = K;
  const S = { list: [], done: [], taps: {}, rocks: 0, side: 1, ph: 'swing', t: 0, hatch: 0, g: null, egg: null, chick: null, cradle: null, shutter: null, mobile: null, q: null, framed: false, glow: false, fin: false, lumosN: -1, mob: 0 };
  const sp = () => (K.phone() ? 0.62 : 1);
  const L = (p, y = 0, o = new Vector3()) => { const x = F3.ox(NEST.x, p[0] * sp(), p[1]), z = F3.oz(NEST.z, p[0] * sp(), p[1]); return o.set(x, K.hAt(x, z) + y, z); };
  const save = () => K.cp({ done: S.done.slice(), rocks: S.rocks });
  const nextC = () => S.list.find(k => !S.done.includes(k)) || null;
  const pt = { shutter: (o = new Vector3()) => o.set(WALL.x, K.hAt(WALL.x, WALL.z) + 1.6, WALL.z), lamp: (o) => L(LANTERN, 1.35, o), mobile: (o) => L(MOB, S.mob ? 1.6 : 0.9, o), cradle: (o = new Vector3()) => K.W(NEST.x, 0.5, NEST.z, o) };
  function cosy(k) {
    if (S.done.includes(k) || !S.list.includes(k) || S.hatch < 1 || ctx.step !== 5) return; S.done.push(k); save(); ctx.poke(); K.sfx('chime'); K.burst(pt[k](K.v1), 0xfff0b0, 12);
    if (!nextC()) { K.say(T.rock, 3.5); S.ph = 'swing'; S.t = 0; } else K.say(T.cosyOk[S.done.length % 3] + ' ' + ({ shutter: T.shutter, lamp: T.lamp, mobile: T.mobile }[nextC()] || ''), 3.2);
  }
  function rock() {
    if (nextC() || S.fin) return false; if (S.ph !== 'wait') { K.say(T.rockWait, 2); return true; }
    S.rocks++; save(); ctx.poke(); K.sfx('tone', 520 + S.rocks * 40, 0.4, 'sine', 0.05); S.ph = 'back'; S.t = 0;
    if (S.rocks >= (ROCKS[K.lv()] || 3)) { S.fin = true; K.say(T.s6done, 4); K.bubble(K.W(NEST.x, 1.0, NEST.z), '💤', 3, 'bcr-zzz'); K.later(4500, () => K.done(5)); } else { K.say(T.rockOk[S.rocks % 3], 1.6); if (K.lv() === 3) S.side = -S.side; }
    return true;
  }
  K.addTarget({ id: 'bcr-mobile', spells: SPELL_ACCIO, at: (o) => (S.mobile ? pt.mobile(o) : o.set(0, -999, 0)), ok: () => K.active && ctx.step === 5 && !!S.mobile && S.list.includes('mobile') && !S.done.includes('mobile') && S.hatch >= 1,
    cast: (k) => { if (k === 'leviosa') { S.mob = 0.001; cosy('mobile'); } else ctx.wrong(T.mobileWrong); } });
  const lumosN = () => { try { return K.fi().SP.lumos.toggles | 0; } catch { return -1; } };
  return {
    begin(resumed, cp) { S.list = (COSY[K.lv()] || COSY[1]).slice(); S.done = cp && Array.isArray(cp.done) ? cp.done.filter(k => S.list.includes(k)) : []; S.rocks = cp && cp.rocks ? cp.rocks : 0; S.fin = false; S.taps = {}; S.side = 1; S.mob = S.done.includes('mobile') ? 1 : 0; S.hatch = resumed ? 1 : 0; S.wallT = 0; save(); K.say(resumed ? T.back : T.hatch, 3); },
    enter(g) {
      S.framed = false; S.g = g;
      g.add(buildProps([{ k: 'nest', x: NEST.x, z: NEST.z }, { k: 'wall', x: WALL.x, z: WALL.z, ry: WALL.ry }, { k: 'post', x: L(LANTERN).x, z: L(LANTERN).z, h: 1.2 }], K.hAt));
      S.cradle = buildCradle(); S.cradle.position.copy(K.W(NEST.x, 0.02, NEST.z)); S.cradle.rotation.y = F3.yaw; g.add(S.cradle);
      S.chick = buildChick(); S.chick.position.set(0, 0.32, 0); S.chick.rotation.y = Math.PI; S.cradle.add(S.chick); S.chick.visible = S.hatch >= 1;
      if (S.hatch < 1) { S.egg = buildEgg(); S.egg.position.set(0, 0.2, 0); S.cradle.add(S.egg); }
      S.shutter = piece([paint(place(new BoxGeometry(0.5, 0.76, 0.05), 0.25, 0, 0.06), 0x4f8a9a), paint(place(new BoxGeometry(0.44, 0.06, 0.06), 0.25, 0.18, 0.09), 0x2e5a66), paint(place(new BoxGeometry(0.44, 0.06, 0.06), 0.25, -0.18, 0.09), 0x2e5a66)], 'bcr-shutter');
      S.shutter.position.set(WALL.x - 0.38 * Math.cos(WALL.ry), K.hAt(WALL.x, WALL.z) + 1.6, WALL.z + 0.38 * Math.sin(WALL.ry)); S.shutter.rotation.y = WALL.ry; g.add(S.shutter);
      S.mobile = buildMobile(); g.add(S.mobile);
      const lp = L(LANTERN, 1.3), items = [{ x: lp.x, y: lp.y, z: lp.z, w: 0.9, h: 0.9, yaw: 0, flat: false, cell: CELL.flame }, { x: NEST.x, y: K.hAt(NEST.x, NEST.z) + 0.05, z: NEST.z, w: 0.7, h: 0.7, yaw: 0, flat: true, cell: CELL.ring }];
      S.q = cards(items, 'bcr-cosy', { order: 3, depthWrite: false }); g.add(S.q); S.lumosN = lumosN();
    },
    leave() { S.q = null; S.egg = null; S.chick = null; S.cradle = null; S.shutter = null; S.mobile = null; S.g = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 5) return; const T0 = performance.now() / 1000;
      if (!S.framed) { S.framed = true; S.look = 'nest'; K.view(F3.sx, F3.sz, ...look3(K), VIEW6); }
      { const want = S.hatch >= 1 && nextC() === 'shutter' ? 'wall' : 'nest'; if (want !== S.look && (want === 'wall' ? S.hatch >= 1 && S.wallT > 2.6 : true)) { S.look = want; if (want === 'wall') K.view(F3.sx, F3.sz, ...wallLook(K), VIEW6); else K.view(F3.sx, F3.sz, ...look3(K), VIEW6); } if (S.hatch >= 1) S.wallT = (S.wallT || 0) + dt; }
      if (S.hatch < 1) { S.hatch += dt / 2.4; if (S.egg) S.egg.rotation.z = Math.sin(T0 * 20) * 0.15; if (S.hatch >= 1) { if (S.egg) { S.cradle.remove(S.egg); S.egg.geometry.dispose(); S.egg = null; } S.chick.visible = true; K.burst(pt.cradle(K.v1), 0xfff0b0, 24); K.sfx('pop'); K.later(500, () => K.say(T.s6in, 3.5)); K.later(4200, () => { const c = nextC(); if (c) K.say({ shutter: T.shutter, lamp: T.lamp, mobile: T.mobile }[c], 3); }); } }
      const shut = S.done.includes('shutter'); S.shutter.rotation.y = WALL.ry + (shut ? 0 : 0.5 + Math.sin(T0 * 2.2) * 0.45); if (!shut && Math.sin(T0 * 2.2) < -0.97 && !S.bang) { S.bang = 1; K.sfx('tone', 120, 0.08, 'square', 0.03); } else if (Math.sin(T0 * 2.2) > 0) S.bang = 0;
      const low = S.done.includes('lamp') || !S.list.includes('lamp'); S.q.userData.pose(0, { s: low ? 0.35 : 1 + Math.sin(T0 * 9) * 0.06, dy: low ? -0.25 : 0 });
      if (S.mob > 0 && S.mob < 1) S.mob = Math.min(1, S.mob + dt / 1.5); const m = L(MOB, 0.9), u = S.mob, ty = K.W(NEST.x, 1.7, NEST.z); S.mobile.position.set(m.x + (ty.x - m.x) * u, m.y + (ty.y - m.y) * u, m.z + (ty.z - m.z) * u); S.mobile.rotation.y = T0 * 0.4;
      billboard(K, S.q, [0]);
      if (!nextC() && S.hatch >= 1 && !S.fin) {   // rocking: swing to the glowing side, wait there for the tap, back
        const A = 0.32 * S.side; S.t += dt;
        if (S.ph === 'swing') { S.cradle.rotation.z = A * Math.min(1, S.t / 0.9); if (S.t >= 0.9) { S.ph = 'wait'; S.t = 0; } }
        else if (S.ph === 'wait') S.cradle.rotation.z = A + Math.sin(T0 * 3) * 0.02;
        else if (S.ph === 'back') { S.cradle.rotation.z = -S.side * 0.32 * Math.sin(Math.min(1, S.t / 1.4) * Math.PI) + A * Math.max(0, 1 - S.t / 0.5); if (S.t >= 1.4) { S.ph = 'swing'; S.t = 0; } }
        const off = 0.55 * S.side; S.q.userData.items[1].x = NEST.x + Math.cos(F3.yaw) * off; S.q.userData.items[1].z = NEST.z - Math.sin(F3.yaw) * off; S.q.userData.pose(1, { s: S.ph === 'wait' ? 1 + Math.sin(T0 * 4) * 0.1 : 0.7 });
      } else { S.cradle.rotation.z *= 0.9; S.q.userData.pose(1, { s: 0 }); }
      if (S.chick) S.chick.scale.setScalar(S.fin ? 1 : 1 + Math.sin(T0 * 2) * 0.03);
      if (S.list.includes('lamp') && !S.done.includes('lamp') && S.hatch >= 1) { const n = lumosN(); if (n >= 0 && S.lumosN >= 0 && n !== S.lumosN && K.dist(L(LANTERN).x, L(LANTERN).z) < 9) cosy('lamp'); S.lumosN = n; }
      K.spell = nextC() === 'mobile' && K.onWheel('leviosa') ? 'leviosa' : null;
    },
    tap(x, y) {
      if (S.hatch < 1) return false; const ks = ['shutter', 'lamp', 'mobile', 'cradle'], pts = ks.map(k => (k === 'cradle' ? pt.cradle() : S.list.includes(k) && !S.done.includes(k) ? pt[k](new Vector3()) : null));
      const i = K.pick(pts, x, y, K.R() * 1.6); if (i < 0) return false; const k = ks[i];
      if (k === 'cradle') return rock();
      if (k === 'mobile' && !(S.glow || !K.onWheel('leviosa') || (S.taps.mobile || 0) >= 2)) { S.taps.mobile = (S.taps.mobile || 0) + 1; K.say(S.taps.mobile >= 2 ? T.tapMore : T.mobileHow, 2.6); return true; }
      if (k === 'mobile') S.mob = 0.001; cosy(k); return true;
    },
    glow(on) { S.glow = on; },
    goal(out) { const c = nextC(); return c ? pt[c](out) : S.fin ? null : pt.cradle(out); },
    next() { if (S.fin) return false; if (S.hatch < 1) return true; const c = nextC(); if (c) { if (c === 'mobile') S.mob = 0.001; cosy(c); return true; } if (S.ph === 'wait') rock(); return true; },
    state: () => ({ s6: { look: S.look, list: S.list.slice(), done: S.done.slice(), next: nextC(), rocks: S.rocks, need: ROCKS[K.lv()], ph: S.ph, side: S.side, hatched: S.hatch >= 1, fin: S.fin, framed: S.framed, built: !!S.q, mob: +S.mob.toFixed(2) } }),
    dbg: Object.assign(K.dbg, { cosyW: (k) => (S.q ? (k === 'cradle' ? pt.cradle() : pt[k](new Vector3())) : null), player }),
  };
}
export const makeC = (K) => [step5(K), step6(K)];
