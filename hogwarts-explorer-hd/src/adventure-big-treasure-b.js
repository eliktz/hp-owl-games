// "אוצר הקונדסאים", steps 4 to 6: 4 the light beam in the classrooms (Lumos by the lantern, then a tap turns a mirror a quarter
// turn; the beam redraws at once on a floor grid), 5 the heaviest bottle in the dungeon (a scale panel + "זה הכבד ביותר!"),
// 6 the star dials by the hourglasses in the entrance hall (banners on the north wall show stars; tap = +1).
import { BoxGeometry, CylinderGeometry, OctahedronGeometry, ConeGeometry, InstancedMesh, Mesh, Object3D, Vector3 } from 'three';
import { T, COLS } from './adventure-big-treasure-words.js';
import { vmesh, vmat, paint, place, merge, quiet, glowMat, quadSet, atlas, star } from './adventure-big-treasure-build.js';
import { dials } from './adventure-big-treasure-ui.js';
import { weigh } from './adventure-big-treasure-ui2.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const tick = (list, dt) => { for (const a of list) { a.t += dt; a.fn(Math.min(1, a.t / a.d)); } return list.filter(a => a.t < a.d); };

// ---------------- step 4: the beam (classrooms) ----------------
// grid cells 0.9 m: column c -> x = X0 + 0.9 c (east), row r -> z = Z0 - 0.9 r (north). '/' sends E->N, N->E, W->S, S->W.
const X0 = -2.2, Z0 = 2.0, CELL = 0.9, COLS4 = 5, ROWS4 = 4, BY = 0.55;
const LAY4 = {
  1: { m: [[3, 0, '/']], crystal: [3, 2] },
  2: { m: [[3, 0, '/'], [3, 2, '\\']], crystal: [0, 2] },
  3: { m: [[3, 0, '/'], [3, 3, '\\'], [1, 3, '/']], crystal: [1, 1] },
};
const DIR = { E: [1, 0], N: [0, 1], W: [-1, 0], S: [0, -1] };
const REF = { '/': { E: 'N', N: 'E', W: 'S', S: 'W' }, '\\': { E: 'S', S: 'E', W: 'N', N: 'W' } };
function step4(K) {
  const { ctx } = K;
  const S = { L: LAY4[1], rot: [], lit: false, g: null, mir: null, beam: null, path: [], hit: false, anims: [], glow: false, turns: 0, cur: [] };
  const cx = (c) => X0 + c * CELL, cz = (r) => Z0 - r * CELL;
  const type = (i) => (S.rot[i] % 2 ? '\\' : '/');
  const lanternW = (o = new Vector3()) => K.W(cx(0), BY, cz(0), o);
  const mirW = (i, o = new Vector3()) => { const m = S.L.m[i]; return K.W(cx(m[0]), 0.4, cz(m[1]), o); };
  const save = () => K.cp({ lit: S.lit ? 1 : 0, rot: S.rot.slice() });
  function trace() {
    let c = 0, r = 0, d = 'E'; const pts = [[c, r]]; let hit = false;
    for (let k = 0; k < 24; k++) {
      c += DIR[d][0]; r += DIR[d][1];
      if (c < -1 || c > COLS4 || r < -1 || r > ROWS4) { pts.push([c, r]); break; }
      if (c === S.L.crystal[0] && r === S.L.crystal[1]) { pts.push([c, r]); hit = true; break; }
      const mi = S.L.m.findIndex(m => m[0] === c && m[1] === r);
      if (mi >= 0) { pts.push([c, r]); d = REF[type(mi)][d]; }
    }
    if (!hit && pts.length && (pts[pts.length - 1] + '') !== ([c, r] + '')) pts.push([c, r]);
    return { pts, hit };
  }
  function drawBeam() {
    if (!S.g) return;
    if (S.beam) { S.beam.parent && S.beam.parent.remove(S.beam); S.beam.geometry.dispose(); S.beam = null; }
    if (!S.lit) return;
    const { pts, hit } = trace(); S.path = pts; const P = [];
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], x1 = cx(a), z1 = cz(b), x2 = cx(c), z2 = cz(d), L = Math.hypot(x2 - x1, z2 - z1);
      P.push(paint(place(new BoxGeometry(0.06, 0.06, L + 0.06), (x1 + x2) / 2, BY, (z1 + z2) / 2, 0, Math.atan2(x2 - x1, z2 - z1), 0), 0xfff0a0)); }
    P.push(paint(place(new OctahedronGeometry(0.16, 0), cx(0), BY, cz(0)), 0xffe080));
    if (hit) P.push(paint(place(new OctahedronGeometry(0.42, 0), cx(S.L.crystal[0]), BY + 0.15, cz(S.L.crystal[1])), 0xa0e8ff));
    S.beam = quiet(new Mesh(merge(P), glowMat(0xffffff, 0.85)), 'bt-beam'); S.beam.material.vertexColors = true; S.g.add(S.beam);
    if (hit && !S.hit) { S.hit = true; ctx.poke(); K.sfx('fanfare'); K.burst(K.W(cx(S.L.crystal[0]), BY + 0.2, cz(S.L.crystal[1])), 0xa0e8ff, 26); K.say(T.s4done, 3.5); K.later(2400, () => K.done(3)); }
  }
  function placeMirrors() { if (!S.mir) return; const o = new Object3D(); S.L.m.forEach((m, i) => { o.position.set(cx(m[0]), 0, cz(m[1])); o.rotation.set(0, S.cur[i], 0); o.updateMatrix(); S.mir.setMatrixAt(i, o.matrix); }); S.mir.instanceMatrix.needsUpdate = true; }
  const ang = (i) => Math.PI / 4 + S.rot[i] * Math.PI / 2;
  function build(g) {
    const P = [];
    for (let c = 0; c <= COLS4 - 1; c++) for (let r = 0; r <= ROWS4 - 1; r++) P.push(paint(place(new BoxGeometry(CELL - 0.08, 0.012, CELL - 0.08), cx(c), 0.006, cz(r)), (c + r) % 2 ? 0x8a7a64 : 0x9a8a72));
    P.push(paint(place(new CylinderGeometry(0.05, 0.08, BY - 0.12, 6), cx(0), (BY - 0.12) / 2, cz(0)), 0x4a3020), paint(place(new BoxGeometry(0.22, 0.24, 0.22), cx(0), BY, cz(0)), 0x3a3030), paint(place(new ConeGeometry(0.17, 0.12, 4), cx(0), BY + 0.18, cz(0), 0, Math.PI / 4, 0), 0x3a3030));
    const [kc, kr] = S.L.crystal; P.push(paint(place(new CylinderGeometry(0.06, 0.1, BY, 6), cx(kc), BY / 2, cz(kr)), 0x5a4a6a), paint(place(new OctahedronGeometry(0.16, 0), cx(kc), BY + 0.15, cz(kr)), 0x8ac8e8));
    const st = vmesh(P, 'bt-grid'); g.add(st);
    const mg = merge([paint(place(new CylinderGeometry(0.03, 0.05, 0.25, 6), 0, 0.125, 0), 0x4a3020), paint(place(new BoxGeometry(0.62, 0.42, 0.04), 0, 0.46, 0), 0xc8d8e8), paint(place(new BoxGeometry(0.66, 0.46, 0.02), 0, 0.46, -0.03), 0x8a6a2a)]);
    S.mir = quiet(new InstancedMesh(mg, vmat(), S.L.m.length), 'bt-mirrors'); g.add(S.mir);
    S.cur = S.L.m.map((_, i) => ang(i)); placeMirrors(); drawBeam();
  }
  function turn(i) {
    if (S.hit) return; if (!S.lit) { K.say(T.s4lumos, 3); return; }
    S.rot[i] = (S.rot[i] + 1) % 4; S.turns++; ctx.poke(); save(); K.sfx('tink', 1);
    const a0 = S.cur[i], a1 = a0 + Math.PI / 2; S.anims.push({ t: 0, d: 0.35, fn: (u) => { S.cur[i] = a0 + (a1 - a0) * u; placeMirrors(); } });
    drawBeam();
  }
  function light() { if (S.lit) return; S.lit = true; ctx.poke(); save(); K.sfx('chime'); K.say(T.beamOn, 3.5); drawBeam(); }
  const wrongM = () => S.L.m.findIndex((m, i) => type(i) !== m[2]);
  return {
    room: 'classrooms', twins: () => ({ x: -3.6, z: 3.6, yaw: 0.8 }),
    begin(resumed, cp) { S.L = LAY4[K.lv()] || LAY4[1]; S.rot = S.L.m.map((m, i) => (cp && Array.isArray(cp.rot) && Number.isInteger(cp.rot[i]) ? cp.rot[i] : (m[2] === '/' ? 1 : 0))); S.lit = !!(cp && cp.lit); S.hit = false; S.anims = []; save(); K.say(resumed && (S.lit || S.turns) ? T.s1back : T.s4go, 3.5); },
    enter(g) { S.g = g; build(g); K.view(-0.4, 5.2, -0.4, 0.9, { pad: { pitch: 0.55, dist: 3.8, side: 0.2 }, phone: { pitch: 0.6, dist: 3.8, side: 0.05 } }); },
    leave() { S.g = null; S.mir = null; S.beam = null; },
    tick(dt) {
      S.anims = tick(S.anims, dt);
      K.spell = S.lit ? null : 'lumos';
      if (!S.lit && K.lumosOn() && Math.hypot(K.player.pos.x - cx(0), K.player.pos.z - cz(0)) < 5) light();
      if (S.glow && S.lit && !S.hit && Math.random() < dt * 5) { const i = wrongM(); if (i >= 0) { const v = mirW(i, K.v1); ctx.emit(v.x + (Math.random() - 0.5) * 0.5, v.y + 0.3, v.z + (Math.random() - 0.5) * 0.5, 0, 0.3, 0, 0.8, 0.2, 0xffe07a, 0); } }
    },
    tap(x, y) { if (K.near(lanternW(), x, y) < K.R() * 1.5 && !S.lit) { K.say(T.s4lumos, 3); return true; } const i = K.pick(S.L.m.map((_, i) => mirW(i)), x, y, K.R() * 1.6); if (i >= 0) { turn(i); return true; } return false; },
    glow(on) { S.glow = on; },
    goal(out) { if (!S.lit) return lanternW(out); const i = wrongM(); return i >= 0 ? mirW(i, out) : null; },
    line: () => (S.lit ? null : T.s4lumos),
    next() { if (!S.lit) { light(); return true; } const i = wrongM(); if (i < 0) return false; turn(i); return wrongM() >= 0; },
    state: () => ({ s4: { lit: S.lit, rot: S.rot.slice(), types: S.L.m.map((_, i) => type(i)), need: S.L.m.map(m => m[2]), hit: S.hit, turns: S.turns, path: S.path, built: !!S.mir } }),
    dbg: Object.assign(K.dbg, { lanternW: () => (S.g ? lanternW() : null), mirW: (i) => (S.mir ? mirW(i) : null) }),
  };
}

// ---------------- step 5: the heaviest bottle (dungeon) ----------------
const BOT = [['#c83a3a', 'אדום'], ['#3a6ac8', 'כחול'], ['#3a9a4a', 'ירוק'], ['#8a4ac8', 'סגול'], ['#e8862a', 'כתום']];
function step5(K) {
  const { ctx } = K;
  const TB = { x: -3.0, z: 2.6 }, TOPY = 0.8;
  const S = { N: 3, w: [], g: null, beam: null, p: null, t: 0, onS: [], sel: -1, tip: 0, empty: [], glow: false, wrongs: 0, weighs: 0, won: false };
  const heavy = () => S.w.indexOf(Math.max(...S.w));
  function build(g) {
    const P = [paint(place(new BoxGeometry(1.6, 0.07, 0.8), 0, TOPY - 0.035, 0), 0x4a3a2e)];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.push(paint(place(new CylinderGeometry(0.05, 0.06, TOPY - 0.07, 6), a * 0.7, (TOPY - 0.07) / 2, b * 0.32), 0x2e241c));
    P.push(paint(place(new CylinderGeometry(0.03, 0.05, 0.5, 6), 0.45, TOPY + 0.25, -0.15), 0x8a6a2a), paint(place(new CylinderGeometry(0.12, 0.14, 0.04, 10), 0.45, TOPY + 0.02, -0.15), 0x8a6a2a));
    for (let i = 0; i < S.N; i++) { const x = -0.65 + i * 0.22, c = parseInt(BOT[i][0].slice(1), 16); P.push(paint(place(new CylinderGeometry(0.06, 0.07, 0.2, 8), x, TOPY + 0.1, 0.18), c), paint(place(new CylinderGeometry(0.025, 0.03, 0.08, 6), x, TOPY + 0.24, 0.18), c), paint(place(new CylinderGeometry(0.03, 0.03, 0.03, 6), x, TOPY + 0.29, 0.18), 0x8a6a4a)); }
    const t = vmesh(P, 'bt-bottles'); t.position.set(TB.x, 0, TB.z); g.add(t);
    const B = [paint(place(new BoxGeometry(0.7, 0.025, 0.03), 0, 0, 0), 0xc89a30)];
    for (const s of [-1, 1]) B.push(paint(place(new CylinderGeometry(0.11, 0.08, 0.03, 10), s * 0.33, -0.16, 0), 0xc89a30), paint(place(new CylinderGeometry(0.004, 0.004, 0.16, 4), s * 0.33, -0.08, 0), 0x8a6a2a));
    S.beam = vmesh(B, 'bt-scale'); S.beam.position.set(TB.x + 0.45, TOPY + 0.5, TB.z - 0.15); g.add(S.beam);
  }
  function openP() {
    if (panelKind() === 'btweigh') return;
    K.view(TB.x, TB.z + 2.0, TB.x, TB.z, { pad: { pitch: 0.2, dist: 3.4, side: 0.5 }, phone: { pitch: 0.3, dist: 3.6, side: 0.25 } });
    S.p = weigh(BOT.slice(0, S.N).map(([col, name]) => ({ col, name })), { onTap: tapB, onChoose: choose });
    S.empty.forEach(i => S.p.no(i)); if (S.glow) S.p.glow(heavy(), true);
  }
  function tapB(i) {
    if (S.won || S.empty.includes(i)) return; ctx.poke(); S.sel = i; K.sfx('tink', 1);
    if (!S.onS.includes(i)) { S.onS.push(i); if (S.onS.length > 2) S.onS.shift(); }
    const [a, c] = [S.onS[0] ?? -1, S.onS[1] ?? -1]; S.tip = a >= 0 && c >= 0 ? (S.w[a] > S.w[c] ? -1 : 1) : 0;
    if (S.p) { S.p.sel(i); S.p.scale(a, c, S.tip); }
    if (a >= 0 && c >= 0) { S.weighs++; K.say(T.heavier(BOT[S.tip < 0 ? a : c][1]), 2.4); }
  }
  function choose() {
    if (S.won) return; if (S.sel < 0) { K.say(T.pickFirst, 2.4); return; }
    if (S.sel === heavy()) { S.won = true; ctx.poke(); K.sfx('fanfare'); K.burst(K.W(TB.x, TOPY + 0.4, TB.z), 0xffd76a, 22); K.say(T.s5done, 4); K.later(2400, () => { closePanel(); S.p = null; K.done(4); }); return; }
    S.wrongs++; S.empty.push(S.sel); if (S.p) S.p.no(S.sel); S.onS = S.onS.filter(i => i !== S.sel); S.sel = -1; if (S.p) S.p.sel(-1); ctx.wrong(T.empty);
  }
  return {
    room: 'dungeon', twins: () => ({ x: -4.6, z: 4.4, yaw: 0.7 }),
    begin(resumed) { S.N = { 1: 3, 2: 4, 3: 5 }[K.lv()] || 3; S.w = shuffle([...Array(S.N).keys()].map(k => k + 1)); S.onS = []; S.sel = -1; S.tip = 0; S.empty = []; S.won = false; S.t = 0; K.say(T.s5go, 3.5); void resumed; },
    enter(g) { S.g = g; S.t = 0; build(g); K.view(null, null, TB.x, TB.z); },
    leave() { if (panelKind() === 'btweigh') closePanel(); S.p = null; S.g = null; S.beam = null; },
    tick(dt) { if (!S.p && !S.won) { S.t += dt; if (S.t > 1.0) openP(); } if (S.beam) S.beam.rotation.z += ((-S.tip * 0.25) - S.beam.rotation.z) * Math.min(1, dt * 4); },
    glow(on) { S.glow = on; if (S.p) S.p.glow(heavy(), on); },
    goal: (out) => K.W(TB.x, TOPY, TB.z, out),
    next() { if (S.won) return false; if (!S.p) openP(); tapB(heavy()); setTimeout(choose, 600); return false; },
    state: () => ({ s5: { N: S.N, w: S.w.slice(), heavy: heavy(), onS: S.onS.slice(), sel: S.sel, tip: S.tip, empty: S.empty.slice(), weighs: S.weighs, wrongs: S.wrongs, won: S.won, panel: panelKind(), built: !!S.beam } }),
    dbg: Object.assign(K.dbg, { weigh: () => S.p }),
  };
}

// ---------------- step 6: the star dials (entrance hall) ----------------
function step6(K) {
  const { ctx } = K;
  const BOX = { x: 5.3, z: -2.6 }, BZ6 = -2.2, BY6 = 2.2, XC6 = 2.9;   // banners on poles in front of the stairs, the box beside them (the house hourglasses stand behind, z -10.6)
  const S = { D: 2, max: 5, counts: [], vals: [], g: null, q: null, lid: null, p: null, t: 0, open: false, glow: false, anims: [] };
  const bx = (i) => XC6 - (i - (S.D - 1) / 2) * 1.25;   // (RTL: the first dial's banner is on the right)
  const save = () => K.cp({ counts: S.counts, vals: S.vals });
  const ok = (i) => S.vals[i] === S.counts[i];
  function build(g) {
    const A = atlas(3, 1, 256, (x, i, w, h) => { if (i >= S.D) return; const col = COLS[i][0]; x.fillStyle = col; x.beginPath(); x.moveTo(30, 0); x.lineTo(w - 30, 0); x.lineTo(w - 30, h * 0.86); x.lineTo(w / 2, h); x.lineTo(30, h * 0.86); x.closePath(); x.fill(); x.fillStyle = '#e8c040'; x.fillRect(30, 0, w - 60, 10);
      const c = S.counts[i]; for (let k = 0; k < c; k++) { const col2 = k % 2, row = Math.floor(k / 2), cxp = c === 1 ? w / 2 : (col2 ? w * 0.66 : w * 0.34), cyp = 40 + row * 40; star(x, k === c - 1 && c % 2 ? w / 2 : cxp, cyp, 18, '#fff4c0'); } });
    S.q = quadSet([...Array(S.D).keys()].map(i => ({ x: bx(i), y: BY6, z: BZ6, w: 0.95, h: 1.3, yaw: 0, flat: false, cell: i })), A, 3, 1, 'bt-banners'); g.add(S.q);
    const P = [paint(place(new BoxGeometry(0.5, 0.7, 0.4), 0, 0.35, 0), 0x6a5a4a), paint(place(new BoxGeometry(0.62, 0.26, 0.38), 0, 0.83, 0), 0x7a4a22), paint(place(new BoxGeometry(0.64, 0.03, 0.4), 0, 0.85, 0), 0xc8a030)];
    for (let i = 0; i < S.D; i++) P.push(paint(place(new CylinderGeometry(0.05, 0.05, 0.04, 10), -0.18 + i * 0.18 * (3 - S.D + 1) / 1.5, 0.82, 0.2, Math.PI / 2, 0, 0), parseInt(COLS[i][0].slice(1), 16)));
    for (let i = 0; i < S.D; i++) { const dx = bx(i) - BOX.x, dz = BZ6 - 0.04 - BOX.z; P.push(paint(place(new CylinderGeometry(0.035, 0.045, 3.0, 6), dx, 1.5, dz), 0x5a3a22), paint(place(new BoxGeometry(1.1, 0.05, 0.05), dx, 2.88, dz), 0xc8a030), paint(place(new CylinderGeometry(0.2, 0.25, 0.08, 8), dx, 0.04, dz), 0x5a3a22)); }   // the poles
    const b = vmesh(P, 'bt-box'); b.position.set(BOX.x, 0, BOX.z); g.add(b);
    S.lid = vmesh([paint(place(new BoxGeometry(0.62, 0.12, 0.38), 0, 0.06, 0.19), 0x8a5428)], 'bt-lid'); S.lid.position.set(BOX.x, 0.96, BOX.z - 0.19); S.lid.rotation.order = 'YXZ'; g.add(S.lid); if (S.open) S.lid.rotation.x = -1.6;
  }
  function openP() { if (panelKind() === 'btdials') return; K.view(XC6 + 0.3, 1.6, XC6, BZ6, { pad: { pitch: 0.0, dist: 3.6, side: 0.3 }, phone: { pitch: 0.02, dist: 3.8, side: 0.1 } }); S.p = dials(COLS.slice(0, S.D).map(([col, name]) => ({ col, name })), S.vals, S.vals.map((_, i) => ok(i)), { onTap: turn }); if (S.glow) glow(true); }
  function turn(i) {
    if (S.open || ok(i)) return; S.vals[i] = (S.vals[i] + 1) % (S.max + 1); ctx.poke(); K.sfx('tink', 1);
    if (S.p) S.p.set(i, S.vals[i], ok(i)); save();
    if (ok(i)) { K.sfx('chime'); K.say(T.dialOk, 1.6); if (S.q) S.q.userData.tintRGB(i, 1, 1, 0.8); if (S.glow) glow(true); }
    if (S.vals.every((_, k) => ok(k))) { S.open = true; K.sfx('fanfare'); S.anims.push({ t: 0, d: 1.2, fn: (u) => { if (S.lid) S.lid.rotation.x = -1.6 * u; } }); K.burst(K.W(BOX.x, 1.1, BOX.z), 0xffd76a, 20); K.say(T.s6done, 4); K.later(2600, () => { closePanel(); S.p = null; K.done(5); }); }
  }
  const nextD = () => S.vals.findIndex((_, i) => !ok(i));
  function glow(on) { S.glow = on; const i = nextD(); if (S.p) S.p.glow(i, on && i >= 0); }
  return {
    room: 'entrancehall', twins: () => ({ x: 0.4, z: -1.0, yaw: 2.4 }),
    begin(resumed, cp) { const lv = K.lv(); S.D = { 1: 2, 2: 3, 3: 3 }[lv] || 2; S.max = { 1: 5, 2: 7, 3: 9 }[lv] || 5;
      const good = cp && Array.isArray(cp.counts) && cp.counts.length === S.D; S.counts = good ? cp.counts : [...Array(S.D)].map((_, i) => 1 + ((Math.floor(Math.random() * S.max) + i * 2) % S.max));
      S.vals = good && Array.isArray(cp.vals) ? cp.vals.map(v => v | 0) : S.counts.map(() => 0); S.open = false; S.t = 0; S.anims = []; save(); K.say(resumed && S.vals.some(v => v) ? T.s1back : T.s6go, 3.5); },
    enter(g) { S.g = g; S.t = 0; build(g); K.view(null, null, BOX.x, BOX.z); },
    leave() { if (panelKind() === 'btdials') closePanel(); S.p = null; S.g = null; S.q = null; S.lid = null; },
    tick(dt) { S.anims = tick(S.anims, dt); if (!S.p && !S.open) { S.t += dt; if (S.t > 1.0) openP(); } },
    glow, goal: (out) => K.W(BOX.x, 0.9, BOX.z, out),
    next() { const i = nextD(); if (i < 0) return false; if (!S.p) openP(); while (!ok(i)) turn(i); return nextD() >= 0; },
    state: () => ({ s6: { D: S.D, max: S.max, counts: S.counts.slice(), vals: S.vals.slice(), open: S.open, panel: panelKind(), built: !!S.q } }),
    dbg: Object.assign(K.dbg, { dials: () => S.p, bannerW: (i) => (S.q ? K.W(bx(i), BY6, BZ6) : null) }),
  };
}
export const makeB = (K) => [step4(K), step5(K), step6(K)];
