// "השרביט והרכבת", steps 3 and 4 in the wand shop `bhwand`. 3 the wand chooses: the wand-maker gives a clue (a ribbon colour;
// level 2 a length range; level 3 a colour + odd / even), boxes come down to the counter with a ribbon and a length number;
// a wrong wand does a funny harmless thing to an OBJECT (the box pile tumbles, the lamp turns green, the flowers shoot up,
// the stool hops) and he says the clue again; after two wrong tries the right box wiggles. 4 the lamps on the back shelves
// blink in an order; tap them in the same order (each tap a little Lumos puff); a wrong lamp: all dim, the order plays again
// slower. Then Lumos at the big lamp over the door (or a tap after two tries): the door opens.
import { Group, Mesh, MeshStandardMaterial, CylinderGeometry, SphereGeometry, ConeGeometry, PlaneGeometry, DoubleSide } from 'three';
import { T, MAKER } from './adventure-big-train-words.js';
import { WAND } from './adventure-big-train-rooms.js';
import { CELL, RIBS, boxArt, boxLabelArt, HEX } from './adventure-big-train-art.js';
import { atlas } from './adventure-big-train-art.js';
import { quadSet, vmesh, place, paint, atlas as atlas0, star } from './adventure-big-treasure-build.js';
import { buildMaker, box, cyl, ball, vcMat } from './adventure-big-train-figs.js';
import { strip } from './adventure-big-train-ui.js';
import { shuffle, rnd } from './adventure-big-train-a.js';
import { house } from './adventure-big-train.js';

export const SHOPVIEW = { pad: { pitch: 0.26, dist: 3.5, side: 0.15 }, phone: { pitch: 0.3, dist: 3.4, side: 0.0 } };   // (the phone's arm stays under the 3.4 m ceiling; 4-5 boxes stand in two rows)
const say = (K, t, s = 3.2) => K.say(t, s, MAKER);
// the shop's movable things (each its own small mesh: they move when a wand misfires)
function props(g) {
  const P1 = []; box(P1, 0.5, 0.05, 0.5, 0, 0.62, 0, 0x6a4428); for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) box(P1, 0.04, 0.62, 0.04, x, 0.31, z, 0x5a3a20, 0, x * 0.3, z * 0.3);
  const stool = vmesh(P1, 'bht-stool', vcMat()); stool.position.set(WAND.stool.x, 0, WAND.stool.z); g.add(stool);
  // the warm lamp hanging from the ceiling (it turns green when a wand misfires)
  const shade = new MeshStandardMaterial({ color: 0xf0d890, emissive: 0xffb850, emissiveIntensity: 0.9, roughness: 0.6, side: DoubleSide });
  const lamp = new Group(); lamp.position.set(WAND.lamp.x, WAND.lamp.y, WAND.lamp.z);
  const cord = new Mesh(new CylinderGeometry(0.012, 0.012, 0.8, 4), new MeshStandardMaterial({ color: 0x2a2018 })); cord.position.y = 0.42; lamp.add(cord);
  const sh = new Mesh(new ConeGeometry(0.26, 0.24, 12, 1, true), shade); sh.position.y = 0.0; lamp.add(sh);
  const bulb = new Mesh(new SphereGeometry(0.07, 8, 6), shade); bulb.position.y = -0.08; lamp.add(bulb); g.add(lamp);
  // a little round table with a vase of flowers, front right
  const P2 = []; cyl(P2, 0.3, 0.3, 0.04, 0, 0.7, 0, 0x6a4428, 14); cyl(P2, 0.04, 0.06, 0.7, 0, 0.35, 0, 0x5a3a20, 6); cyl(P2, 0.07, 0.1, 0.24, 0, 0.84, 0, 0x4a7ab0, 10);
  const vase = vmesh(P2, 'bht-vase', vcMat()); vase.position.set(WAND.vase.x, 0, WAND.vase.z); g.add(vase);
  const P3 = []; for (let k = 0; k < 5; k++) { const a = k * 1.25; cyl(P3, 0.008, 0.008, 0.3, Math.cos(a) * 0.03, 0.15, Math.sin(a) * 0.03, 0x3a8a3a, 3); ball(P3, 0.05, Math.cos(a) * 0.07, 0.31, Math.sin(a) * 0.07, [0xf04a6a, 0xf0c040, 0xffffff, 0xc060e0, 0xf08040][k], 1, 0.6, 1, 6); }
  const flowers = vmesh(P3, 'bht-flowers', vcMat()); flowers.position.set(WAND.vase.x, 0.92, WAND.vase.z); g.add(flowers);
  // a pile of boxes on the floor by the right wall (it tumbles toward the wall: it never hides the counter)
  const P4 = []; for (let k = 0; k < 9; k++) box(P4, 0.5, 0.1, 0.14, (k % 3 - 1) * 0.02, 0.05 + k * 0.1, ((k * 7) % 3 - 1) * 0.04, [0x5a3a24, 0x7a5030, 0x3a2a20, 0x6a2a24][k % 4], (k % 4) * 0.4);
  const pile = vmesh(P4, 'bht-pile', vcMat()); pile.position.set(WAND.pile.x, 0, WAND.pile.z); g.add(pile);
  const maker = buildMaker(); maker.scale.setScalar(1.1); maker.position.set(WAND.maker.x, 0, WAND.maker.z); maker.rotation.y = Math.atan2(WAND.stand.x - WAND.maker.x, WAND.stand.z - WAND.maker.z); g.add(maker);
  return { stool, lamp, shade, flowers, pile, maker, yaw0: maker.rotation.y };
}
function mishap(O, k, t) {   // t: 0..1 through the 2.4 s of the joke; k: which object
  const s = Math.sin(Math.min(1, t) * Math.PI);
  if (k === 0) { O.pile.rotation.z = -s * 1.2; O.pile.position.x = WAND.pile.x + s * 0.25; }
  else if (k === 1) { O.shade.color.setHex(t < 1 ? 0x60f070 : 0xf0d890); O.shade.emissive.setHex(t < 1 ? 0x30ff40 : 0xffc060); }
  else if (k === 2) { O.flowers.scale.y = 1 + s * 3; O.flowers.scale.x = O.flowers.scale.z = 1 + s * 0.6; }
  else { O.stool.position.y = Math.abs(Math.sin(t * Math.PI * 4)) * 0.4 * (1 - t); O.stool.rotation.y = s * 1.5; }
}

// ---------------- step 3: the wand chooses ----------------
function deal(lv) {
  const cols = shuffle(RIBS.slice());
  if (lv === 1) { const c = cols.slice(0, 3), r = rnd(0, 2); return { clue: { col: c[r] }, boxes: c.map(col => ({ col, len: rnd(8, 13) })), right: r }; }
  if (lv === 2) { const lens = shuffle([7, 8, 9, 12, 13, 14]).slice(0, 3), r = rnd(0, 3); lens.splice(r, 0, rnd(10, 11)); return { clue: { range: 1 }, boxes: lens.map((len, i) => ({ col: cols[i % 5], len })), right: r }; }
  const c = cols[0], odd = Math.random() < 0.5, par = (n) => (n % 2 === 1) === odd, pool = shuffle([7, 8, 9, 10, 11, 12, 13, 14]);
  const ok = pool.find(par), sameCol = pool.find(n => !par(n) && n !== ok), samePar = pool.filter(n => par(n) && n !== ok);
  const B = [{ col: c, len: ok }, { col: c, len: sameCol }, { col: cols[1], len: samePar[0] }, { col: cols[2], len: samePar[1] || samePar[0] + 0 }, { col: cols[3], len: pool.find(n => !par(n) && n !== sameCol) }];
  const order = shuffle([0, 1, 2, 3, 4]); return { clue: { col: c, odd }, boxes: order.map(i => B[i]), right: order.indexOf(0) };
}
function step3(K) {
  const { ctx } = K;
  const S = { rounds: 1, round: 0, d: null, q: null, O: null, tries: 0, framed: false, glow: false, wrongs: 0, fin: false, busy: false, drop: 0, mis: 0, joke: null };
  const save = () => K.cp({ round: S.round });
  const n = () => S.d.boxes.length, two = () => K.phone() && n() >= 4, fc = () => (two() ? 2 : n()), sp = () => (two() ? 0.56 : K.phone() ? 0.66 : n() >= 5 ? 0.6 : 0.8), CX = () => (K.phone() ? 0 : WAND.counter.x);
  // (on a phone 4 or 5 boxes stand in two rows: two on the counter's ends, a gap in the middle for Harry's head, the rest raised on a step behind)
  const row = (i) => (i < fc() ? 0 : 1), col = (i) => (!two() ? i - (n() - 1) / 2 : i < 2 ? i * 2 - 1 : i - 2 - (n() - 3) / 2);
  const bx = (i) => CX() + col(i) * sp(), by = (i) => row(i) * sp() * 0.62, bz = (i) => -row(i) * 0.22;
  const boxW = (i, o) => K.W(bx(i), WAND.counter.y + 0.22 + by(i), WAND.counter.z + 0.05 + bz(i), o);
  const clueText = () => { const c = S.d.clue; return c.range ? T.clueRange : c.odd != null ? T.clueOdd(c.col, c.odd) : T.clueCol(c.col); };
  function stripNow() {
    const c = S.d.clue; strip({ key: 'clue' + S.round + JSON.stringify(c), title: '🧙', items: [{ wide: !!(c.range || c.odd != null), art: (x, w, h) => {
      x.fillStyle = '#fff4dc'; x.fillRect(0, 0, w, h);
      if (c.range) { x.fillStyle = '#3a2410'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('9 < ? < 12', w / 2, h / 2); return; }
      x.save(); if (c.odd != null) x.translate(0, 0); boxArt(x, c.col, h); x.restore();
      if (c.odd != null) { x.fillStyle = '#3a2410'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(c.odd ? '1 3 5' : '2 4 6', w * 0.72, h / 2); } } }] });
  }
  function build(g) {
    // this round's boxes, each with its ribbon and its length on its own label: one small 4 x 2 texture (cell 7: a spark)
    const B = S.d.boxes, tex = atlas0(4, 2, 128, (x, i, s) => { if (i < B.length) boxLabelArt(x, B[i].col, B[i].len, s); else if (i === 7) star(x, s / 2, s / 2, s * 0.42, '#fff6b0', 4); });
    const w = sp() * 0.96, items = B.map((b, i) => ({ x: bx(i), y: WAND.counter.y + w * 0.29 + by(i), z: WAND.counter.z + 0.05 + bz(i), w, h: w, yaw: 0, flat: false, cell: i }));
    for (let k = 0; k < 8; k++) items.push({ x: 0, y: -9, z: 0, w: 0.18, h: 0.18, yaw: 0, flat: false, cell: 7 });
    S.q = quadSet(items, tex, 4, 2, 'bht-boxes', { order: 2 }); g.add(S.q); S.drop = 1;
    if (two() && !S.step) { const P = [], h = by(n() - 1); box(P, (n() - fc()) * sp() + 0.2, h, 0.3, CX(), WAND.counter.y + h / 2, WAND.counter.z - 0.2, 0x5a3520); S.step = vmesh(P, 'bht-box-step', vcMat()); g.add(S.step); }
  }
  function newRound(g) { S.d = deal(K.lv()); S.tries = 0; if (S.q) { S.q.parent.remove(S.q); S.q.geometry.dispose(); } build(g || K.cur.g); stripNow(); K.later(900, () => say(K, clueText(), 4)); }
  function tryBox(i) {
    if (ctx.step !== 2 || S.fin || S.busy || S.drop > 0) return; ctx.poke();
    if (i !== S.d.right) {
      S.tries++; S.wrongs++; const k = S.mis++ % 4; S.joke = { k, t: 0 }; K.sfx(['clank', 'zap', 'boing', 'boing'][k]); ctx.wrong(T.oops[k]);
      K.later(2600, () => say(K, S.tries >= 2 ? T.wiggle : clueText(), 3)); return;
    }
    S.busy = true; S.spark = 0; K.sfx('fanfare'); K.burst(boxW(i, K.v1), house().hex, 26); K.burst(K.player.pos.clone().setY(K.player.pos.y + 1.6), house().hex, 18); K.say(T.wandOk, 3, MAKER);
    if (S.round + 1 >= S.rounds) { S.fin = true; K.later(2400, () => K.say(T.s3done, 3.5)); K.later(4200, () => { strip(null); K.done(2); }); return; }
    K.later(2600, () => { S.round++; save(); S.busy = false; say(K, T.round2, 3); newRound(); });
  }
  return {
    room: 'bhwand',
    begin(resumed, cp) { S.rounds = { 1: 1, 2: 2, 3: 2 }[K.lv()] || 1; S.round = cp ? Math.min(cp.round | 0, S.rounds - 1) : 0; S.fin = false; S.busy = false; save(); K.say(resumed ? T.back : T.s3in, 3.5, MAKER); },
    enter(g) { S.step = null; S.O = props(g); if (K.phone()) S.O.lamp.position.set(0.9, 2.95, -4.0); S.framed = false; S.mis = 0; S.joke = null; newRound(g); },
    leave() { strip(null); S.q = null; S.O = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 2) return; const t = performance.now() / 1000, U = S.q.userData, N = n();
      if (!S.framed) { S.framed = true; K.view(WAND.stand.x, WAND.stand.z, CX(), WAND.counter.z, SHOPVIEW); }
      if (S.drop > 0) S.drop = Math.max(0, S.drop - dt / 1.2);
      const wig = S.glow || S.tries >= 2;
      for (let i = 0; i < N; i++) { const dy = S.drop * 2.2 * (1 + i * 0.15); U.pose(i, { dy, rz: wig && i === S.d.right ? Math.sin(t * 14) * 0.12 : 0, s: S.busy && i === S.d.right ? 1.12 : 1 }); }
      for (let k = 0; k < 8; k++) { const on = S.busy || S.fin ? 1 : 0, a = t * 3 + k * 0.8, it = U.items[N + k], r = S.d.right; it.x = bx(r) + Math.cos(a) * 0.4; it.y = WAND.counter.y + 0.6 + by(r) + Math.sin(a * 1.3) * 0.3; it.z = WAND.counter.z + 0.35; U.pose(N + k, { s: on }); }
      if (S.joke) { S.joke.t += dt / 2.4; mishap(S.O, S.joke.k, S.joke.t); if (S.joke.t >= 1) { mishap(S.O, S.joke.k, 1); S.joke = null; } }
      if (S.O) S.O.maker.rotation.y = S.O.yaw0 + Math.sin(t * 0.7) * 0.15;
      K.spell = null;
    },
    tap(x, y) { if (!S.d) return false; const i = K.pick(S.d.boxes.map((_, i) => boxW(i)), x, y, K.R() * 1.3); if (i < 0) return false; tryBox(i); return true; },
    glow(on) { S.glow = on; },
    goal: (out) => (S.d ? boxW(S.d.right, out) : null),
    next() { if (S.fin) return false; if (S.busy || S.drop > 0) return true; tryBox(S.d.right); return !S.fin; },
    fast() { strip(null); },
    pts: () => (S.q ? S.d.boxes.map((_, i) => boxW(i)) : null),
    state: () => ({ s3: { round: S.round, rounds: S.rounds, boxes: S.d ? S.d.boxes.map(b => b.col + ':' + b.len) : [], right: S.d ? S.d.right : -1, clue: S.d ? S.d.clue : null, tries: S.tries, built: !!S.q, framed: S.framed, wrongs: S.wrongs, busy: S.busy || S.drop > 0, fin: S.fin, mis: S.mis } }),
    dbg: Object.assign(K.dbg, { boxW: (i) => (S.q && S.d && i < S.d.boxes.length ? boxW(i, K.v1.clone()) : null), hex: HEX }),
  };
}

// ---------------- step 4: the lamps, then Lumos at the lamp over the door ----------------
const LENS = { 1: [3], 2: [3, 4], 3: [4, 5] };
function step4(K) {
  const { ctx } = K;
  const S = { seqs: [], si: 0, seq: [], ph: 'show', show: 0, slow: 1, got: 0, lit: {}, q: null, door: null, framed: false, doorFramed: false, glow: false, wrongs: 0, fin: false, taps: 0, open: 0 };
  const save = () => K.cp({ si: S.si, door: S.ph === 'door' || S.ph === 'open' });
  const LX = (x) => x * (K.phone() ? 0.45 : 1);   // (on a phone the five lamps hang closer together: all inside the phone's safe box)
  const LY = (y) => y - (K.phone() ? 0.5 : 0);
  const lampW = (i, o) => { const [x, y, z] = WAND.lamps[i]; return K.W(LX(x), LY(y), z + 0.15, o); };
  const doorLampW = (o) => K.W(WAND.door.x, WAND.door.y, WAND.door.z - 0.2, o);
  const mk = (len) => { const s = []; while (s.length < len) { const i = rnd(0, 4); if (i !== s[s.length - 1]) s.push(i); } return s; };
  function play() { S.ph = 'show'; S.show = -0.8; S.got = 0; S.lit = {}; K.say(T.watch, 2); }
  function lampTap(i) {
    if (ctx.step !== 3 || S.ph !== 'input' || S.fin) return; ctx.poke();
    S.lit[i] = 0.45; K.sfx('tink', i * 2); K.burst(lampW(i, K.v1), 0xfff0a0, 8);
    if (i !== S.seq[S.got]) { S.wrongs++; ctx.wrong(T.lampNo); S.slow = 1.5; S.ph = 'wait'; K.later(1200, play); return; }
    S.got++;
    if (S.got >= S.seq.length) {
      S.ph = 'wait'; K.sfx('chime'); K.say(T.seqOk, 1.8);
      if (S.si + 1 < S.seqs.length) { K.later(1600, () => { S.si++; S.seq = S.seqs[S.si]; S.slow = 1; save(); play(); }); }
      else K.later(1600, () => { S.ph = 'door'; save(); S.doorFramed = false; });
    }
  }
  function openDoor() {
    if (ctx.step !== 3 || S.ph !== 'door' || S.fin) return; ctx.poke();
    S.ph = 'open'; S.fin = true; save(); K.sfx('sparkle'); K.burst(doorLampW(K.v1), 0xfff0a0, 24); K.say(T.s4done, 3.5);
    K.later(3600, () => K.done(3));
  }
  K.addTarget({ id: 'bht-doorlamp', spells: ['incendio', 'leviosa', 'accio', 'alohomora', 'aguamenti', 'reparo'], at: (o) => doorLampW(o), ok: () => K.active && ctx.step === 3 && S.ph === 'door',
    cast: () => { S.wrongs++; ctx.wrong(T.wrongLight); } });
  return {
    room: 'bhwand',
    begin(resumed, cp) {
      S.seqs = (LENS[K.lv()] || LENS[1]).map(mk); S.si = cp ? Math.min(cp.si | 0, S.seqs.length - 1) : 0; S.seq = S.seqs[S.si]; S.slow = 1; S.fin = false; S.taps = 0; S.open = 0;
      S.ph = cp && cp.door ? 'door' : 'wait'; save(); K.say(resumed ? T.back : T.s4in, 3.5, MAKER);
    },
    enter(g) {
      const O = props(g); O.lamp.position.set(-1.0, 2.75, -1.4); S.framed = false; S.doorFramed = false;   // (the hanging lamp moves aside: the five lamps on the back wall stay clear)
      const items = WAND.lamps.map(([x, y, z]) => ({ x: LX(x), y: LY(y), z: z + 0.15, w: 0.85, h: 0.85, yaw: 0, flat: false, cell: CELL.lampOff }));
      WAND.lamps.forEach(([x, y, z]) => items.push({ x: LX(x), y: LY(y), z: z + 0.2, w: 1.0, h: 1.0, yaw: 0, flat: false, cell: CELL.lampOn }));
      items.push({ x: WAND.door.x, y: WAND.door.y, z: WAND.door.z - 0.15, w: 0.8, h: 0.8, yaw: Math.PI, flat: false, cell: CELL.lampOff });
      items.push({ x: WAND.door.x, y: WAND.door.y, z: WAND.door.z - 0.2, w: 1.0, h: 1.0, yaw: Math.PI, flat: false, cell: CELL.lampOn });
      S.q = quadSet(items, atlas(), 8, 8, 'bht-lamps', { depthWrite: false, order: 2 }); g.add(S.q);
      const P = []; P.push(paint(place(new PlaneGeometry(1.2, 2.3), 0.6, 1.15, 0, 0, Math.PI, 0), 0x4a2c1a)); P.push(paint(place(new PlaneGeometry(0.1, 0.1), 1.05, 1.15, -0.01, 0, Math.PI, 0), 0xc8a040));   // (single-sided like the wall it sits in)
      S.door = vmesh(P, 'bht-door', vcMat()); S.door.position.set(-0.6, 0, 2.44); g.add(S.door);
      if (S.ph === 'wait') K.later(1400, play);
    },
    leave() { S.q = null; S.door = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 3) return; const t = performance.now() / 1000, U = S.q.userData;
      if (!S.framed) { S.framed = true; K.view(0, -1.0, 0, -4.3, { pad: { pitch: 0.12, dist: 3.4, side: 0.12 }, phone: { pitch: 0.16, dist: 3.4, side: 0.04 } }); }
      if ((S.ph === 'door' || S.ph === 'open') && !S.doorFramed) { S.doorFramed = true; K.view(0, 0.3, 0, 2.4, { pad: { pitch: 0.04, dist: 3.2, side: 0.3 }, phone: { pitch: 0.02, dist: 3.2, side: 0.1 } }); K.say(T.doorIn, 4); }
      if (S.ph === 'show') { S.show += dt / (0.75 * S.slow); const k = Math.floor(S.show), f = S.show - k; if (k >= S.seq.length) { S.ph = 'input'; K.say(T.yourTurn, 2.5); } else if (k >= 0) { S.lit = { [S.seq[k]]: f < 0.7 ? 1 : 0 }; if (f < dt * 2) K.sfx('tink', S.seq[k] * 2); } }
      for (const k in S.lit) if (S.ph !== 'show' && S.lit[k] > 0) S.lit[k] -= dt;
      const nx = S.ph === 'input' ? S.seq[S.got] : -1;
      for (let i = 0; i < 5; i++) { const on = S.lit[i] > 0 || S.ph === 'open'; U.pose(i, { s: on ? 0 : 1 }); U.pose(5 + i, { s: on ? 1 : S.glow && i === nx ? 0.6 + Math.sin(t * 5) * 0.2 : 0 }); }
      U.pose(10, { s: S.ph === 'open' ? 0 : 1 }); U.pose(11, { s: S.ph === 'open' ? 1.1 + Math.sin(t * 3) * 0.08 : S.ph === 'door' && S.glow ? 0.5 + Math.sin(t * 4) * 0.2 : 0 });
      if (S.ph === 'door' && K.lumosOn() && Math.hypot(K.player.pos.x - WAND.door.x, K.player.pos.z - WAND.door.z) < 11) openDoor();
      if (S.ph === 'open' && S.door) { S.open = Math.min(1, S.open + dt); S.door.rotation.y = -S.open * 1.3; }
      K.spell = S.ph === 'door' ? 'lumos' : null;
    },
    tap(x, y) {
      if (S.ph === 'door') { if (K.near(doorLampW(K.v1), x, y) > K.R() * 1.8) return false; if (!K.onWheel('lumos') || S.glow || S.taps >= 2) openDoor(); else { S.taps++; K.say(S.taps >= 2 ? T.lightMore : T.lightHow, 3); } return true; }
      const i = K.pick(WAND.lamps.map((_, i) => lampW(i)), x, y, K.R() * 1.2); if (i < 0) return false; lampTap(i); return true;
    },
    glow(on) { S.glow = on; },
    goal: (out) => (S.ph === 'door' ? doorLampW(out) : S.ph === 'input' ? lampW(S.seq[S.got], out) : null),
    next() { if (S.fin) return false; if (S.ph === 'door') { openDoor(); return false; } if (S.ph === 'input') lampTap(S.seq[S.got]); return true; },
    pts: () => (!S.q ? null : S.ph === 'door' || S.ph === 'open' ? [doorLampW()] : WAND.lamps.map((_, i) => lampW(i))),
    state: () => ({ s4: { ph: S.ph, si: S.si, n: S.seqs.length, seq: S.seq.slice(), got: S.got, lens: S.seqs.map(s => s.length), built: !!S.q, framed: S.framed && (S.ph !== 'door' || S.doorFramed), wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { lampW: (i) => (S.q ? lampW(i, K.v1.clone()) : null), doorLampW: () => (S.q && S.ph === 'door' ? doorLampW(K.v1.clone()) : null) }),
  };
}
export const makeB = (K) => [step3(K), step4(K)];
