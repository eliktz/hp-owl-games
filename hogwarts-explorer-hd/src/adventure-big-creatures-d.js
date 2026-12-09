// "יום החיות של האגריד", steps 7 and 8. 7 by the paddock gate, Hagrid's big scales (the quest builds them): a creature (or a
// pumpkin) sits on the left pan with a number of dots; put weights on the right pan (panel) until the beam is level; too heavy
// or too light tips the beam and the weights slide off. 8 the parade round the pumpkin patch: Harry leads, the shiny-lover,
// the hatchling (in Hagrid's basket-cart) and Buckbeak follow in a line; walk through the flower gates in number order (a
// tap on the next gate walks Harry through it); a wrong gate stays shut and shows its number bigger. Finale + keepsake.
import { Vector3 } from 'three';
import { T } from './adventure-big-creatures-words.js';
import { cards, buildProps, buildShiny, buildChick, piece, place, paint, BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, quadSet, tex, IRON } from './adventure-big-creatures-build.js';
import { weighPanel } from './adventure-big-creatures-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { frameOf, shuffle, rnd, billboard } from './adventure-big-creatures-a.js';
import { houseKey, HAG } from './adventure-big-creatures.js';
import { FONT } from './adventure-b3-map-build.js';

// ---------------- step 7: the scales ----------------
const SC = { x: 69.2, z: 43.6 };   // (the right pan stays 0.5 m clear of the pen fence)
const F7 = frameOf(69.9, 39.4, SC.x, SC.z);   // Harry south of the scales looking north (away from the castle): Hagrid (the paddock teacher) stands just beyond them
const ROUNDS = { 1: 2, 2: 3, 3: 3 }, MAXW = { 1: 1, 2: 2, 3: 3 };
const WHO = ['chick', 'shiny', 'pumpkin'];
function roundOf(lv, r) {
  const who = WHO[r % 3];
  if (lv === 1) { const n = rnd(2, 5); return { who, n, opts: shuffle([n, ...shuffle([1, 2, 3, 4, 5].filter(q => q !== n)).slice(0, 3)]) }; }
  if (lv === 2) return { who, n: rnd(4, 8), opts: shuffle([1, 2, 3, 4, 5]) };
  return { who, n: rnd(7, 12), opts: shuffle([1, 2, 3, 4, 5, 6]) };
}
const pan = () => piece([paint(place(new CylinderGeometry(0.36, 0.3, 0.06, 10), 0, 0, 0), 0xc8a050), ...[0, 2.1, 4.2].map(a => paint(place(new CylinderGeometry(0.008, 0.008, 0.62, 3), Math.cos(a) * 0.3, 0.31, Math.sin(a) * 0.3, 0, 0, -Math.cos(a) * 0.45), 0x444444))], 'bcr-pan');
function step7(K) {
  const { ctx } = K;
  const S = { round: 0, R: null, on: [], tilt: 0, tiltTo: 0, p: null, beam: null, pans: [], figs: {}, wts: null, framed: false, glow: false, wrongs: 0, fin: false, openT: 0, busy: false };
  const save = () => K.cp({ round: S.round });
  const sum = () => S.on.reduce((a, j) => a + S.R.opts[j], 0);
  function hintJ() { const n = S.R.n - sum(), k = MAXW[K.lv()] - S.on.length; for (let j = 0; j < S.R.opts.length; j++) { if (S.on.includes(j)) continue; const r = n - S.R.opts[j]; if (r === 0 || (r > 0 && k > 1 && S.R.opts.some((w, q) => q !== j && !S.on.includes(q) && (w === r || (k > 2 && S.R.opts.some((w2, q2) => q2 !== j && q2 !== q && !S.on.includes(q2) && w + w2 === r)))))) return j; } return null; }
  function weights() { if (S.wts) { S.pans[1].remove(S.wts); S.wts.geometry.dispose(); S.wts = null; } if (!S.on.length) return; const P = []; S.on.forEach((j, i) => { const w = S.R.opts[j], h = 0.06 + w * 0.025; P.push(paint(place(new BoxGeometry(0.16, h, 0.16), -0.16 + (i % 3) * 0.16, 0.03 + h / 2, (i % 2) * 0.05), 0x5a5a64)); P.push(paint(place(new TorusGeometry(0.035, 0.012, 3, 6, Math.PI), -0.16 + (i % 3) * 0.16, 0.06 + h, (i % 2) * 0.05), 0x5a5a64)); }); S.wts = piece(P, 'bcr-weights'); S.pans[1].add(S.wts); }
  function showWho() { for (const k in S.figs) S.figs[k].visible = k === S.R.who; }
  function open() { if (S.p || S.fin || panelKind() === 'bcrweigh') return; S.p = weighPanel(T.who[S.R.who], S.R.n, S.R.opts, { onW: addW }); S.p.set(S.on); if (S.glow) S.p.glow(hintJ()); }
  function addW(j) {
    if (S.busy || S.fin) return; S.on.push(j); ctx.poke(); K.sfx('tink', 1 + S.on.length * 0.15); weights(); if (S.p) S.p.set(S.on);
    const s = sum(), n = S.R.n; S.tiltTo = Math.max(-0.28, Math.min(0.28, (s - n) * 0.07));
    if (s === n) { S.busy = true; K.sfx('chime'); K.say(T.level, 2.6); K.burst(K.W(SC.x, 1.6, SC.z), 0xffe07a, 18); S.round++; save();
      if (S.round >= ROUNDS[K.lv()]) { S.fin = true; K.later(1800, () => { closePanel(); S.p = null; K.say(T.s7done, 3.5); }); K.later(4200, () => K.done(6)); }
      else K.later(2200, () => { S.busy = false; S.on = []; weights(); S.R = roundOf(K.lv(), S.round); S.tiltTo = -0.28; showWho(); closePanel(); S.p = null; open(); K.say(T.who[S.R.who] + ': ' + S.R.n + ' ●', 2.6); });
      return; }
    if (s > n || S.on.length >= MAXW[K.lv()]) { S.busy = true; S.wrongs++; ctx.wrong(s > n ? T.heavy : T.light); if (S.p) S.p.slide(); K.later(1300, () => { S.busy = false; S.on = []; weights(); S.tiltTo = -0.28; if (S.p) { S.p.set(S.on); if (S.glow) S.p.glow(hintJ()); } }); return; }
    if (S.glow && S.p) S.p.glow(hintJ());
  }
  return {
    begin(resumed, cp) { S.round = cp && cp.round ? Math.min(cp.round, ROUNDS[K.lv()] - 1) : 0; S.R = roundOf(K.lv(), S.round); S.on = []; S.fin = false; S.busy = false; S.p = null; S.tilt = S.tiltTo = -0.28; save(); K.say(resumed ? T.back : T.s7in, 3.5); },
    enter(g) {
      S.framed = false; g.add(buildProps([{ k: 'stand', x: SC.x, z: SC.z }], K.hAt));
      S.beam = piece([paint(place(new BoxGeometry(1.6, 0.07, 0.08), 0, 0, 0), 0x8a5a2a), paint(place(new SphereGeometry(0.07, 6, 4), 0, 0, 0), 0xd8a830)], 'bcr-beam');
      S.beam.position.copy(K.W(SC.x, 1.45, SC.z)); S.beam.rotation.y = F7.yaw; g.add(S.beam);
      S.pans = [pan(), pan()]; for (const p of S.pans) g.add(p);
      S.figs = { chick: buildChick(), shiny: buildShiny(), pumpkin: piece([paint(place(new SphereGeometry(0.24, 10, 7), 0, 0.2, 0, 0, 0, 0, 1, 0.8, 1), 0xe87a20), paint(place(new CylinderGeometry(0.025, 0.03, 0.1, 5), 0, 0.42, 0), 0x4a7a2a)], 'bcr-pumpkin') };
      for (const k in S.figs) { S.figs[k].position.y = 0.03; S.figs[k].rotation.y = F7.yaw + Math.PI; S.pans[0].add(S.figs[k]); }
      showWho(); S.wts = null; weights();
    },
    leave() { if (panelKind() === 'bcrweigh') closePanel(); S.p = null; S.beam = null; S.pans = []; S.figs = {}; S.wts = null; },
    tick(dt) {
      if (!S.beam || ctx.step !== 6) return;
      if (!S.framed) { S.framed = true; K.view(F7.sx, F7.sz, F7.tx, F7.tz, { pad: { pitch: 0.16, dist: 6.2, side: 0.3 }, phone: { pitch: 0.2, dist: 6.8, side: 0.12 } }); K.later(400, () => K.say(T.s7in, 3)); }
      if (S.framed && !S.p && !S.fin) { S.openT += dt; if (S.openT > 1.4) open(); } else S.openT = 0;
      S.tilt += (S.tiltTo - S.tilt) * Math.min(1, dt * 3); S.beam.rotation.set(0, F7.yaw, S.tilt, 'YXZ');
      [1, -1].forEach((s, i) => { const o = K.v1.set(s * 0.75, 0, 0).applyEuler(S.beam.rotation).add(S.beam.position); S.pans[i].position.set(o.x, o.y - 0.62, o.z); });
    },
    tap(x, y) { const v = S.pans[0] ? K.v1.copy(S.pans[0].position).setY(S.pans[0].position.y + 0.3) : null; if (v && K.near(v, x, y) < K.R() * 1.4) { K.say(T.who[S.R.who] + ': ' + S.R.n + ' ●', 2.4); return true; } return false; },
    glow(on) { S.glow = on; if (S.p) S.p.glow(on ? hintJ() : null); },
    goal(out) { return K.W(SC.x, 1.8, SC.z, out); },
    next() { if (S.fin) return false; if (!S.p) { open(); return true; } if (S.busy) return true; const j = hintJ(); if (j != null) addW(j); return true; },
    state: () => ({ s7: { round: S.round, rounds: ROUNDS[K.lv()], who: S.R && S.R.who, n: S.R && S.R.n, opts: S.R && S.R.opts.slice(), on: S.on.slice(), sum: S.R ? sum() : 0, hint: S.R ? hintJ() : null, max: MAXW[K.lv()], busy: S.busy, tilt: +S.tilt.toFixed(2), panel: panelKind(), framed: S.framed, wrongs: S.wrongs, fin: S.fin, built: !!S.beam } }),
    dbg: Object.assign(K.dbg, { panW: () => (S.pans[0] ? S.pans[0].position.clone().setY(S.pans[0].position.y + 0.3) : null), weigh: () => S.p }),
  };
}

// ---------------- step 8: the parade ----------------
const GATES = [[81.2, 33.4, 0.2], [81.6, 29.8, 0.9], [84.6, 27.6, 1.5], [88.2, 27.6, 1.7], [91.4, 29.6, 2.4]];   // x, z, yaw (facing along the loop) west and south of the patch
const START = { x: 79.6, z: 37.0 };
const NUMS = { 1: [1, 2, 3], 2: [1, 2, 3, 4], 3: [2, 4, 6, 8, 10] };
const CONF = { gryf: '❤️', slyt: '💚', rave: '💙', huff: '💛' };
function numTex(nums) { return tex(128 * 4, 128 * 2, (x) => { nums.forEach((n, i) => { const cx = (i % 4) * 128 + 64, cy = Math.floor(i / 4) * 128 + 64; x.fillStyle = '#fff6dc'; x.strokeStyle = '#8a5a2a'; x.lineWidth = 8; x.beginPath(); x.arc(cx, cy, 54, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#3a2410'; x.font = 'bold 66px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), cx, cy + 4); }); }); }
function step8(K) {
  const { ctx, player } = K;
  const S = { nums: [], order: [], passed: [], q: null, shiny: null, cart: null, chick: null, crumbs: [], framed: false, glow: false, wrongs: 0, fin: false, shutT: 0, shutI: -1, big: {}, finT: 0 };
  const save = () => K.cp({ passed: S.passed.slice(), order: S.order.slice() });
  const nG = () => S.nums.length;
  const gW = (i, o = new Vector3()) => K.W(GATES[i][0], 2.2, GATES[i][1], o);
  const nextI = () => S.order.findIndex((n, i) => n === S.nums[S.passed.length]);
  function pass(i) {
    if (S.passed.includes(i) || S.fin || ctx.step !== 7) return;
    if (i !== nextI()) { if (S.shutI !== i || S.shutT <= 0) { S.shutI = i; S.shutT = 3; S.big[i] = 2.5; S.wrongs++; ctx.wrong(T.gateShut(S.nums[S.passed.length])); } return; }
    S.passed.push(i); save(); ctx.poke(); K.sfx('chime'); K.sfx('tone', 660 + S.passed.length * 80, 0.5, 'sine', 0.06); K.burst(gW(i), 0xff9ac8, 26); K.burst(gW(i, K.v2).setY(K.v2.y - 0.6), 0xfff070, 14);
    if (S.passed.length >= nG()) finale(); else { K.say(T.gateOk[S.passed.length % 3], 1.8); if (K.phone()) K.later(700, aim); }
  }
  function aim() {   // a phone's narrow lens: Harry turns toward the next gate (no teleport), so its number is on screen to walk to or tap
    const j = nextI(); if (j < 0 || S.fin) return; const G = GATES[j]; K.view(null, null, G[0], G[1], { pad: { pitch: 0.3, dist: 7.6, side: 0.6 }, phone: { pitch: 0.34, dist: 8.2, side: 0.18 } });
  }
  function finale() {
    S.fin = true; S.finT = 0.001; K.sfx('tada'); const k = houseKey() || 'gryf';
    K.later(300, () => K.view(null, null, HAG.x, HAG.z, { pad: { pitch: 0.16, dist: 6.4, side: 0.35 }, phone: { pitch: 0.18, dist: 7.2, side: 0.2 } }));   // Harry turns to Hagrid, who claps
    try { window.HPFun.confetti([CONF[k] || '❤️', '🌸', '🐾', '🌼'], 32); } catch { /* ok */ }
    K.later(600, () => { K.bubble(K.hagW(), '👏', 2.6, 'bcr-clap'); K.burst(K.hagW(), 0xff9ac8, 24); }); K.bb.replay('Bow', 0.35);
    K.later(1800, () => K.say(T.clap, 4)); K.later(6000, () => K.say(T.name, 3)); K.later(9200, () => K.say(T.thanks, 3)); K.later(10400, () => K.toast('🐾', T.keep, 1800));
    K.later(11800, () => K.done(7));
  }
  return {
    begin(resumed, cp) {
      S.nums = (NUMS[K.lv()] || NUMS[1]).slice(); const n = S.nums.length;
      S.order = cp && Array.isArray(cp.order) && cp.order.length === n ? cp.order.slice() : (K.lv() === 1 ? S.nums.slice() : shuffle(S.nums.slice()));
      S.passed = cp && Array.isArray(cp.passed) ? cp.passed.slice() : []; S.fin = false; S.finT = 0; S.crumbs = []; save(); K.say(resumed ? T.back : T.s8in, 3.5);
    },
    enter(g) {
      S.framed = false; const n = nG();
      g.add(buildProps(GATES.slice(0, n).map(([x, z, ry]) => ({ k: 'gate', x, z, ry })), K.hAt));
      S.q = quadSet(GATES.slice(0, n).map((G, i) => { const v = gW(i); return { x: v.x, y: v.y + 0.1, z: v.z, w: 0.7, h: 0.7, yaw: G[2], flat: false, cell: S.nums.indexOf(S.order[i]) }; }), numTex(S.nums), 4, 2, 'bcr-nums', { order: 2 }); g.add(S.q);
      S.shiny = buildShiny(); g.add(S.shiny);
      S.cart = buildProps([{ k: 'cart', x: 0, z: 0 }], () => 0, 'bcr-cart'); S.chick = buildChick(); S.chick.position.set(0, 0.55, 0); S.chick.scale.setScalar(0.8); S.cart.add(S.chick); g.add(S.cart);
      K.bb.show(START.x - 4, START.z + 3, Math.PI);
    },
    leave() { S.q = null; S.shiny = null; S.cart = null; S.chick = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 7) return; const T0 = performance.now() / 1000;
      if (!S.framed) { S.framed = true; const G = GATES[nextI() < 0 ? 0 : nextI()]; K.view(START.x, START.z, G[0], G[1], { pad: { pitch: 0.3, dist: 7.6, side: 0.6 }, phone: { pitch: 0.34, dist: 8.2, side: 0.18 } }); S.crumbs = []; for (let k = 0; k < 30; k++) S.crumbs.push({ x: START.x - 0.2 * k * 0.6, z: START.z + 0.2 * k }); K.later(3600, () => K.say(T.s8order, 3)); }
      const p = player.pos, c0 = S.crumbs[0]; if (!c0 || Math.hypot(p.x - c0.x, p.z - c0.z) > 0.35) { S.crumbs.unshift({ x: p.x, z: p.z }); if (S.crumbs.length > 60) S.crumbs.pop(); }
      const at = (d) => { let acc = 0; for (let k = 1; k < S.crumbs.length; k++) { const a = S.crumbs[k - 1], b = S.crumbs[k], s = Math.hypot(b.x - a.x, b.z - a.z); if (acc + s >= d) { const u = (d - acc) / (s || 1); return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, yaw: Math.atan2(a.x - b.x, a.z - b.z) }; } acc += s; } const L = S.crumbs[S.crumbs.length - 1]; return { x: L.x, z: L.z, yaw: 0 }; };
      const hop = S.finT > 0 ? Math.abs(Math.sin(T0 * 7)) * 0.25 : 0;
      { const a = at(1.6); S.shiny.position.set(a.x, K.hAt(a.x, a.z) + hop, a.z); S.shiny.rotation.y = a.yaw; }
      { const a = at(3.1); S.cart.position.set(a.x, K.hAt(a.x, a.z), a.z); S.cart.rotation.y = a.yaw; S.chick.position.y = 0.55 + (S.finT > 0 ? Math.abs(Math.sin(T0 * 5)) * 0.12 : 0); }
      { const a = at(5.4); const o = K.bb.pos(), moving = o && Math.hypot(o.x - a.x, o.z - a.z) > 0.02; K.bb.place(a.x, a.z, a.yaw); if (!S.fin) K.bb.play(moving ? 'Walk' : 'Idle', 0.3); }
      S.q.userData.items.forEach((it, i) => { const b = S.big[i] || 0; if (b > 0) S.big[i] = b - dt; const nx = i === nextI(); S.q.userData.pose(i, { s: S.passed.includes(i) ? 0.75 : b > 0 ? 1.6 : (S.glow && nx ? 1.25 + Math.abs(Math.sin(T0 * 3.3)) * 0.2 : 1), tint: S.passed.includes(i) ? 0.6 : 1 }); });
      billboard(K, S.q, [...S.q.userData.items.keys()]);
      if (S.shutT > 0) S.shutT -= dt;
      for (let i = 0; i < nG(); i++) { const G = GATES[i]; if (Math.hypot(p.x - G[0], p.z - G[1]) < 0.95) pass(i); }
    },
    tap(x, y) { const i = K.pick(GATES.slice(0, nG()).map((G, j) => (S.passed.includes(j) ? null : gW(j))), x, y, K.R() * 1.8); if (i < 0) return false; if (i === nextI()) { try { player.teleport(GATES[i][0], GATES[i][1]); } catch { /* ok */ } } pass(i); return true; },
    glow(on) { S.glow = on; },
    goal(out) { const i = nextI(); return i >= 0 && !S.fin ? gW(i, out).setY(out.y - 1.6) : null; },
    next() { if (S.fin) return false; const i = nextI(); if (i < 0) return false; try { player.teleport(GATES[i][0], GATES[i][1]); } catch { /* ok */ } pass(i); return !S.fin; },
    state: () => ({ s8: { nums: S.nums.slice(), order: S.order.slice(), passed: S.passed.slice(), next: nextI(), fin: S.fin, framed: S.framed, wrongs: S.wrongs, built: !!S.q, bb: K.bb.state(), hag: { x: HAG.x, z: HAG.z } } }),
    dbg: Object.assign(K.dbg, { gateW: (i) => (S.q ? gW(i) : null), gateXZ: (i) => ({ x: GATES[i][0], z: GATES[i][1] }), nextGate: () => nextI() }),
  };
}
export const makeD = (K) => [step7(K), step8(K)];
