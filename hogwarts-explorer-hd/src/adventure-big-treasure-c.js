// "אוצר הקונדסאים", steps 7 and 8: 7 golden goblets on the Great Hall's four tables (each with a coloured runner); the twins'
// clues, one at a time, name the right one (a little map of the hall in the panel; 1 / 2 / 2 rounds); 8 numbered stars shine
// over the tower: tap them in order (L3: counting in twos) to draw a key in light; the star key drops down.
import { BoxGeometry, CylinderGeometry, SphereGeometry, InstancedMesh, Mesh, Object3D, Vector3 } from 'three';
import { T, COLS, CLUE7 } from './adventure-big-treasure-words.js';
import { vmesh, vmat, paint, place, merge, quiet, glowMat, quadSet, atlas, star, keyParts } from './adventure-big-treasure-build.js';
import { hall } from './adventure-big-treasure-ui2.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const tick = (list, dt) => { for (const a of list) { a.t += dt; a.fn(Math.min(1, a.t / a.d)); } return list.filter(a => a.t < a.d); };

// ---------------- step 7: the goblets (Great Hall) ----------------
// tables: 0 left-window (red), 1 right-window (blue), 2 left-door (yellow), 3 right-door (green); x -5 / 5, z -6 / 9
const TABLES = [{ x: -5, z: -6, c: 0, side: 'left', row: 'win' }, { x: 5, z: -6, c: 1, side: 'right', row: 'win' }, { x: -5, z: 9, c: 3, side: 'left', row: 'door' }, { x: 5, z: 9, c: 2, side: 'right', row: 'door' }];
const TOPY7 = 1.0;
const spotOf = (g) => { const t = TABLES[g.t]; return { x: t.x + (t.x < 0 ? 0.45 : -0.45), z: t.z + (g.e ? 5.5 : -5.5) }; };
function clueSet(gobs, ti) {
  const tg = gobs[ti], T0 = TABLES[tg.t], cands = [];
  for (let c = 0; c < 4; c++) if (c !== T0.c) cands.push({ text: CLUE7.notCol(COLS[c][1]), ok: (g) => TABLES[g.t].c !== c });
  cands.push({ text: T0.side === 'left' ? CLUE7.left : CLUE7.right, ok: (g) => TABLES[g.t].side === T0.side });
  cands.push({ text: T0.row === 'win' ? CLUE7.win : CLUE7.door, ok: (g) => TABLES[g.t].row === T0.row });
  const endC = { text: tg.e ? CLUE7.endDoor : CLUE7.endWin, ok: (g) => g.e === tg.e };
  const out = []; let left = gobs.map((_, i) => i).filter(i => i !== ti);
  for (const c of shuffle(cands)) { if (!left.length) break; const keep = left.filter(i => c.ok(gobs[i])); if (keep.length < left.length) { out.push(c); left = keep; } if (out.length >= 3) break; }
  if (left.length) { const keep = left.filter(i => endC.ok(gobs[i])); if (keep.length < left.length) { out.push(endC); left = keep; } }
  if (left.length) out.push({ text: CLUE7.col(COLS[T0.c][1]), ok: (g) => g.t === tg.t });
  return out;
}
function step7(K) {
  const { ctx } = K;
  const STAND = { x: 0, z: 12.5 };
  const S = { N: 4, R: 1, gobs: [], won: 0, target: -1, clues: [], shown: { n: 1 }, g: null, m: null, p: null, t: 0, glow: false, wrongs: 0, out: [], busy: false };
  const gW = (i, o = new Vector3()) => { const s = spotOf(S.gobs[i]); return K.W(s.x, TOPY7 + 0.2, s.z, o); };
  function newRound() { const pool = S.gobs.map((_, i) => i).filter(i => !S.out.includes(i)); S.target = pool[Math.floor(Math.random() * pool.length)]; S.clues = clueSet(S.gobs, S.target); S.shown = { n: 1 }; }
  function build(g) {
    const R = TABLES.map(t => paint(place(new BoxGeometry(0.7, 0.012, 13), t.x, TOPY7 - 0.004, t.z), parseInt(COLS[t.c][0].slice(1), 16)));
    g.add(vmesh(R, 'bt-runners'));
    const geo = merge([paint(place(new CylinderGeometry(0.14, 0.09, 0.2, 10), 0, 0.3, 0), 0xe8c040), paint(place(new CylinderGeometry(0.025, 0.025, 0.16, 6), 0, 0.12, 0), 0xd8b030), paint(place(new CylinderGeometry(0.11, 0.12, 0.03, 10), 0, 0.02, 0), 0xd8b030), paint(place(new SphereGeometry(0.03, 5, 3), 0, 0.42, 0), 0xfff0a0)]);
    S.m = quiet(new InstancedMesh(geo, vmat(), S.gobs.length), 'bt-goblets'); g.add(S.m); placeG();
  }
  function placeG(bob = -1, k = 0) { if (!S.m) return; const o = new Object3D(); S.gobs.forEach((gb, i) => { const s = spotOf(gb); o.position.set(s.x, TOPY7, s.z); o.rotation.set(0, 0, i === bob ? Math.sin(k * Math.PI * 4) * 0.25 * (1 - k) : 0); o.scale.setScalar(S.out.includes(i) ? 0.7 : 1.5); o.updateMatrix(); S.m.setMatrixAt(i, o.matrix); }); S.m.instanceMatrix.needsUpdate = true; }
  const mapT = () => TABLES.map(t => ({ col: COLS[t.c][0], side: t.side === 'left' ? 0 : 1, row: t.row }));
  function openP() {
    if (panelKind() === 'btgob') return;
    K.view(STAND.x, STAND.z, 0, 0, { pad: { pitch: 0.3, dist: 3.6, side: 0.4 }, phone: { pitch: 0.4, dist: 4.0, side: 0.2 } });
    S.p = hall(mapT(), S.gobs, S.clues.map(c => c.text), S.shown, { onPick: pick, onMore: (k) => { ctx.poke(); K.say(S.clues[k].text, 3); } });
    S.out.forEach(i => S.p.no(i)); if (S.glow) S.p.glow(S.target, true);
    K.say(CLUE7.first(S.clues[0].text), 4);
  }
  // what follows a right goblet (once): the step ends, or the next round opens; tick() calls it too if the timer was lost
  function after() { if (!S.busy) return; S.busy = false; S.bt = 0; if (S.won >= S.R) { closePanel(); S.p = null; K.done(6); return; } newRound(); closePanel(); S.p = null; openP(); }
  // (6 Dec) the real goblets can be picked too: a tap on one, or Harry walking up to one and staying 0.7 s
  function walkUp(dt) {
    const P = K.player.pos; let b = -1, bd = 1.5;
    S.gobs.forEach((g, i) => { if (S.out.includes(i)) return; const s = spotOf(g), d = Math.hypot(s.x - P.x, s.z - P.z); if (d < bd) { bd = d; b = i; } });
    if (b < 0) { S.at = -1; S.atT = 0; return; }
    if (b !== S.at) { S.at = b; S.atT = 0; S.atDone = false; }
    S.atT += dt; if (S.atT > 0.7 && !S.atDone) { S.atDone = true; pick(b); }
  }
  function pick(i) {
    if (S.busy || S.out.includes(i)) return;
    if (i === S.target) {
      S.busy = true; S.won++; S.out.push(i); ctx.poke(); K.cp({ won: S.won, out: S.out.slice() }); K.sfx('chime'); if (S.p) S.p.ok(i); K.burst(gW(i), 0xffd76a, 20); placeG();
      if (S.won >= S.R) { K.say(T.s7done, 3.5); K.later(2400, after); return; }
      K.say(T.round2, 2.6); K.later(2200, after);
      return;
    }
    S.wrongs++; const miss = S.clues.findIndex(c => !c.ok(S.gobs[i])), mi = miss < 0 ? 0 : miss;
    if (S.shown.n <= mi) { S.shown.n = mi + 1; if (S.p) S.p.draw(); }
    if (S.p) S.p.wiggle(i); S.anims = S.anims || []; S.anims.push({ t: 0, d: 0.8, fn: (u) => placeG(i, u) });
    ctx.wrong(T.gobWrong(S.clues[mi].text));
  }
  return {
    room: 'greathall', twins: () => ({ x: 2.2, z: 13.2, yaw: -2.6 }),
    begin(resumed, cp) {
      const lv = K.lv(); S.N = { 1: 4, 2: 6, 3: 8 }[lv] || 4; S.R = lv === 1 ? 1 : 2;
      const all = []; for (let t = 0; t < 4; t++) for (let e = 0; e < 2; e++) all.push({ t, e });
      // (6 Dec) level 1: each goblet at its table's outer end, so "by the window" / "by the door" reads at a glance on the map
      if (S.N === 4) S.gobs = [0, 1, 2, 3].map(t => ({ t, e: TABLES[t].row === 'win' ? 0 : 1 })); else { const pick = shuffle(all.slice()).slice(0, S.N); for (let t = 0; t < 4; t++) if (!pick.some(g => g.t === t)) pick[pick.findIndex((g, i) => pick.filter(h => h.t === g.t).length > 1)] = { t, e: 0 }; S.gobs = pick; }
      S.won = cp && Number.isInteger(cp.won) ? Math.min(cp.won, S.R - 1) : 0; S.out = []; S.busy = false; S.bt = 0; S.at = -1; S.atT = 0; S.anims = []; S.t = 0; newRound();
      K.say(resumed && S.won ? T.round2 : T.s7go, 3.5);
    },
    enter(g) { S.g = g; S.t = 0; build(g); K.view(null, null, 0, 0); },
    leave() { if (panelKind() === 'btgob') closePanel(); S.p = null; S.g = null; S.m = null; S.busy = false; },
    tick(dt) {
      S.anims = tick(S.anims || [], dt); if (!S.p && S.won < S.R && !S.busy) { S.t += dt; if (S.t > 1.0) openP(); }
      if (S.busy) { S.bt = (S.bt || 0) + dt; if (S.bt > 5) after(); } else { S.bt = 0; if (S.m && S.won < S.R) walkUp(dt); }
    },
    tap(x, y) { if (!S.m || S.busy) return false; const i = K.pick(S.gobs.map((_, k) => (S.out.includes(k) ? null : gW(k))), x, y, Math.max(K.R(), 52)); if (i < 0) return false; pick(i); return true; },
    glow(on) { S.glow = on; if (S.p) S.p.glow(S.target, on); },
    goal: (out) => (S.target >= 0 ? gW(S.target, out) : null),
    next() { if (S.won >= S.R || S.busy) return S.won < S.R; if (!S.p) openP(); pick(S.target); return S.won < S.R; },
    state: () => ({ s7: { N: S.N, R: S.R, won: S.won, target: S.target, clues: S.clues.map(c => c.text), shown: S.shown.n, out: S.out.slice(), wrongs: S.wrongs, panel: panelKind(), built: !!S.m, busy: S.busy, at: S.at } }),
    dbg: Object.assign(K.dbg, { gobW: (i) => (S.m ? gW(i) : null) }),
  };
}

// ---------------- step 8: the stars (tower) ----------------
const KEY9 = [[0.18, 0.78], [0.05, 0.5], [0.18, 0.22], [0.31, 0.5], [0.6, 0.5], [0.95, 0.5], [0.95, 0.78], [0.8, 0.78], [0.8, 0.5]];
const PICK = { 5: [2, 1, 3, 5, 6], 7: [0, 1, 2, 3, 5, 6, 7], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
function step8(K) {
  const { ctx } = K;
  const ZS = -4.6, STAND = { x: 0, z: 0.6 };
  const S = { n: 5, top: 4.4, nums: [], joined: 0, g: null, q: null, lines: null, key: null, anims: [], glow: false, wrongs: 0, W: 4, H: 2.2, dropT: -1 };
  const pts = () => PICK[S.n].map(k => KEY9[k]);
  const sW = (i, o = new Vector3()) => { const P = pts(), us = P.map(p => p[0]), mid = (Math.min(...us) + Math.max(...us)) / 2, [u, v] = P[i]; return K.W(S.W * (u - mid) - (K.phone() ? 0.25 : 0), S.top - S.H * v, ZS, o); };   // (centred on the key; a phone keeps it clear of the right-hand buttons)
  function build(g) {
    S.W = K.phone() ? 2.0 : 4.0; S.H = K.phone() ? 2.0 : 2.2; S.top = K.phone() ? 4.0 : 4.5;
    const A = atlas(3, 3, 128, (x, i, w, h) => { if (i >= S.n) return; star(x, w / 2, h / 2, 56, '#fff2a0'); x.fillStyle = '#4a3200'; x.font = 'bold 54px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(S.nums[i]), w / 2, h / 2 + 6); });
    S.q = quadSet(pts().map((_, i) => { const v = sW(i); return { x: v.x, y: v.y - K.Y(), z: ZS, w: 0.72, h: 0.72, yaw: 0, flat: false, cell: i }; }), A, 3, 3, 'bt-stars', { depthWrite: false, order: 3 }); g.add(S.q);
    for (let i = 0; i < S.n; i++) S.q.userData.pose(i, { tint: i < S.joined ? 1 : 0.6 });
    drawLines();
  }
  function drawLines() {
    if (!S.g) return; if (S.lines) { S.lines.parent && S.lines.parent.remove(S.lines); S.lines.geometry.dispose(); S.lines = null; }
    const P = [], seg = (a, b) => { const p = sW(a), q = sW(b), L = Math.hypot(q.x - p.x, q.y - p.y); P.push(paint(place(new BoxGeometry(L, 0.05, 0.02), (p.x + q.x) / 2, (p.y + q.y) / 2 - K.Y(), ZS + 0.02, 0, 0, Math.atan2(q.y - p.y, q.x - p.x)), 0xfff0a0)); };
    for (let i = 0; i < S.joined - 1; i++) seg(i, i + 1);
    if (S.joined >= S.n) seg(3 - (S.n === 5 ? 1 : 0), 0);   // the ring closes
    if (!P.length) return;
    S.lines = quiet(new Mesh(merge(P), glowMat(0xffffff, 0.9)), 'bt-starlines'); S.lines.material.vertexColors = true; S.lines.renderOrder = 4; S.g.add(S.lines);
  }
  function hit(i) {
    if (i < S.joined) return;
    if (i !== S.joined) { S.wrongs++; ctx.wrong(T.starWrong); S.q.userData.pose(i, { tint: 0.25 }); S.anims.push({ t: 0, d: 1.2, fn: (u) => { if (u >= 1 && i >= S.joined) S.q.userData.pose(i, { tint: 0.6 }); } }); return; }
    S.joined++; ctx.poke(); K.cp({ joined: S.joined }); K.sfx('tink', 2); S.q.userData.pose(i, { tint: 1, s: 1.2 }); K.burst(sW(i), 0xfff0a0, 10); drawLines();
    if (S.joined >= S.n) { K.sfx('fanfare'); K.say(T.s8done, 4); S.key = vmesh(keyParts(0xf0d060), 'bt-starkey'); const c = sW(3); S.key.position.set(0, c.y - K.Y(), ZS + 0.3); S.key.scale.setScalar(2); S.g.add(S.key); S.dropT = 0; K.later(3200, () => K.done(7)); }
  }
  return {
    room: 'tower', twins: () => ({ x: -2.4, z: -0.4, yaw: 0.8 }),
    begin(resumed, cp) { const lv = K.lv(); S.n = { 1: 5, 2: 7, 3: 9 }[lv] || 5; S.nums = [...Array(S.n)].map((_, i) => (lv === 3 ? 2 * (i + 1) : i + 1)); S.joined = cp && Number.isInteger(cp.joined) ? Math.min(cp.joined, S.n) : 0; S.anims = []; S.dropT = -1; K.say(resumed && S.joined ? T.s1back : T.s8go, 3.5); },
    enter(g) { S.g = g; S.key = null; build(g); K.view(STAND.x, STAND.z, 0, ZS, { pad: { pitch: -0.12, dist: 3.4, side: 0.12 }, phone: { pitch: -0.1, dist: 3.6, side: 0.05 } }); },
    leave() { S.g = null; S.q = null; S.lines = null; S.key = null; },
    tick(dt) {
      S.anims = tick(S.anims, dt);
      if (S.glow && S.q && S.joined < S.n) S.q.userData.pose(S.joined, { s: 1 + Math.abs(Math.sin(performance.now() / 300)) * 0.3 });
      if (S.key && S.dropT >= 0) { S.dropT += dt; const u = Math.min(1, S.dropT / 1.6); S.key.position.y = (sW(3).y - K.Y()) * (1 - u) + 1.2 * u; S.key.rotation.y += dt * 3; }
    },
    tap(x, y) { const i = K.pick(pts().map((_, i) => (i < S.joined ? null : sW(i))), x, y, K.R() * 1.3); if (i >= 0) { hit(i); return true; } return false; },
    glow(on) { S.glow = on; if (!on && S.q && S.joined < S.n) S.q.userData.pose(S.joined, { s: 1 }); },
    goal: (out) => (S.joined < S.n ? sW(S.joined, out) : null),
    next() { if (S.joined >= S.n) return false; hit(S.joined); return S.joined < S.n; },
    state: () => ({ s8: { n: S.n, nums: S.nums, joined: S.joined, wrongs: S.wrongs, built: !!S.q, key: !!S.key } }),
    dbg: Object.assign(K.dbg, { starW: (i) => (S.q ? sW(i) : null) }),
  };
}
export const makeC = (K) => [step7(K), step8(K)];
