// "הינשופה האבודה", steps 5 and 6: 5 under the Three Broomsticks sign: pick the treat she likes by Hermione's clues (panel),
// then tap the three marks in the snow, nearer each time: she hops down to each and lands on Harry's arm. 6 into the inn
// (walk to the door or tap it): light the fire (Incendio on the logs if it is on the wheel, else tap three logs into the
// hearth), then brush the snow off her: the flakes sparkle in an order, tap them the same way (panel; a slip replays slowly).
import { Vector3 } from 'three';
import { T, TREATS } from './adventure-big-owl-words.js';
import { quadSet, atlas, buildOwl, buildInnProps } from './adventure-big-owl-build.js';
import { HM_API } from './hogsmeade-street.js';
import { SHOP_API, enterShop } from './hogsmeade-shop.js';
import { FIRE } from './hogsmeade-broom-build.js';
import { treatPanel, flakePanel, markArt, treatArt } from './adventure-big-owl-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { SIGN, goStreet } from './adventure-big-owl-b.js';

const NT = { 1: 4, 2: 6, 3: 8 }, NC = { 1: 2, 2: 3, 3: 3 }, SEQ = { 1: 3, 2: 4, 3: 5 }, ROUNDS = { 1: 1, 2: 2, 3: 2 };
const MARKS = [{ x: 21.0, z: 11.5 }, { x: 19.9, z: 9.4 }, { x: 18.5, z: 10.2 }],   // (a zigzag: the marks never line up on screen)
  STAND5 = { x: 16.6, z: 9.7 };   // (looking east along the street: the sign, the marks and Harry in one line, clear of the shop posts)
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function armW(player, out) { const y = player.yaw, cx = Math.cos(y), sx = Math.sin(y); return out.set(player.pos.x - cx * 0.34 + sx * 0.12, player.pos.y + 1.12, player.pos.z + sx * 0.34 + cx * 0.12); }
const missed = (t) => (t[3] ? 0 : t[2] !== 'round' ? 1 : t[1] !== 'brown' ? 2 : -1);

// ---------------- step 5: trust ----------------
function step5(K) {
  const { ctx, player } = K;
  const S = { ph: 'pick', hops: 0, order: [], g: null, q: null, owl: null, p: null, fly: null, onArm: false, glow: false, wrongs: 0, turn: 0, pT: 0 };
  const save = () => K.cp({ ph: S.ph, hops: S.hops });
  const mW = (k, o = new Vector3()) => K.W(MARKS[k].x, 0.05, MARKS[k].z, o);
  const owlAt = (k, o) => (k <= 0 ? o.set(SIGN.x, SIGN.y, SIGN.z) : o.set(MARKS[k - 1].x, 0.02, MARKS[k - 1].z));
  function build(g) {
    S.q = quadSet([...MARKS.map(m => ({ x: m.x, y: 0.035, z: m.z, w: 0.7, h: 0.7, yaw: 0, flat: true, cell: 0 })), { x: 0, y: 0.12, z: 0, w: 0.26, h: 0.26, yaw: 0, flat: false, cell: 1 }],
      atlas(2, 1, 128, (x, i, w, h) => (i === 0 ? markArt(x, w, h) : treatArt(x, TREATS[0], w, h))), 2, 1, 'bo-marks', { offset: true, order: 2 });
    g.add(S.q); paint();
    S.owl = buildOwl(); g.add(S.owl); S.onArm = S.ph === 'arm'; if (!S.onArm) { owlAt(S.hops, S.owl.position); S.owl.rotation.y = Math.PI; }
  }
  function paint() { if (!S.q) return; MARKS.forEach((_, k) => S.q.userData.pose(k, { s: S.ph === 'place' && k >= S.hops ? 1 : 0, tint: k === S.hops ? 1 : 0.55 })); S.q.userData.pose(3, { s: 0 }); }
  function openP() {
    if (S.p || panelKind() === 'botreat') return;
    if (!S.order.length) S.order = shuffle([...Array(NT[K.lv()] || 4).keys()]);
    S.p = treatPanel(S.order.map(i => TREATS[i]), T.clue.slice(0, NC[K.lv()] || 2), { onPick: pick });
    K.say(T.clue.slice(0, NC[K.lv()] || 2).join(', '), 4); if (S.glow) glow(true);
  }
  function pick(j) {
    if (S.ph !== 'pick' || ctx.step !== 4) return; const t = TREATS[S.order[j]];
    if (S.order[j] !== 0) { S.wrongs++; S.turn = 1.2; if (S.p) S.p.wiggle(j); ctx.wrong(T.treatWrong(T.clue[Math.max(0, missed(t))])); return; }
    S.ph = 'place'; ctx.poke(); save(); K.sfx('chime'); if (S.p) S.p.ok(j); K.say(T.treatOk, 3.5);
    K.later(1200, () => { closePanel(); S.p = null; paint(); high(); });
  }
  // the marks lie on the snow between her and Harry: a higher lens shows all three beyond him
  function high() { const ph = K.phone(); K.view(ph ? 15.2 : 16.0, ph ? 9.3 : 9.5, ph ? 20.4 : 19.8, ph ? 11.0 : 10.8, { pad: { pitch: 0.55, dist: 6.0, side: 0.3 }, phone: { pitch: 0.6, dist: 7.0, side: 0.05 } }); }   // (phone: the far mark below the together button)
  function put(k) {
    if (S.ph !== 'place' || k !== S.hops || S.fly) { if (S.ph === 'place' && k > S.hops) K.say(T.markHow, 2.2); return; }
    ctx.poke(); K.sfx('tink', 2); const it = S.q.userData.items[3]; it.x = MARKS[k].x; it.z = MARKS[k].z; S.q.userData.pose(3, { s: 1 });
    S.fly = { t: -0.6, from: owlAt(S.hops, new Vector3()), to: owlAt(S.hops + 1, new Vector3()), k };
  }
  function landed(k) {
    S.hops = k + 1; save(); S.q.userData.pose(3, { s: 0 }); K.burst(mW(k), 0xffffff, 10); paint();
    if (S.hops >= 3) { S.ph = 'arm'; save(); S.fly = { t: 0, from: S.owl.position.clone(), arm: true }; return; }
    K.say(T.markOk[k % 3], 2.4);
  }
  return {
    room: 'b3hogsmeade', route: () => null, travel: () => goStreet(K), lineAway: () => false,
    begin(resumed, cp) {
      S.ph = cp && (cp.ph === 'place' || cp.ph === 'arm') ? cp.ph : 'pick'; S.hops = cp ? Math.min(3, cp.hops | 0) : 0; if (S.ph === 'arm') { S.ph = 'place'; S.hops = 2; }
      S.order = []; S.p = null; S.fly = null; save(); K.say(resumed ? T.back : T.s5in, 3.5);
      if (!K.inRoom('b3hogsmeade')) K.later(900, () => goStreet(K));
    },
    enter(g) { S.g = g; S.fly = null; S.pT = 0; build(g); if (S.ph === 'place') { high(); return; } K.view(STAND5.x, STAND5.z, 21.6, K.phone() ? 12.9 : 11.4, { pad: { pitch: 0.22, dist: 4.6, side: 0.4 }, phone: { pitch: 0.26, dist: 5.0, side: 0.22 } }); },
    leave() { if (panelKind() === 'botreat') closePanel(); S.p = null; S.g = null; S.q = null; S.owl = null; S.fly = null; },
    tick(dt) {
      if (!S.q) return; const T0 = performance.now() / 1000;
      if (S.ph === 'pick' && !S.p) { S.pT += dt; if (S.pT > 1.2) openP(); }
      if (S.turn > 0) S.turn -= dt;
      const o = S.owl;
      if (S.fly) { const f = S.fly; f.t += dt; const u = Math.max(0, Math.min(1, f.t / 1.1)), to = f.arm ? armW(player, K.v2) : f.to, Y = f.arm ? K.Y() : 0;
        o.position.set(f.from.x + (to.x - f.from.x) * u, f.from.y + (to.y - Y - f.from.y) * u + Math.sin(u * Math.PI) * 0.6, f.from.z + (to.z - f.from.z) * u); if (f.arm) o.scale.setScalar(1 - 0.35 * u);
        if (u >= 1) { S.fly = null; if (f.arm) { S.onArm = true; K.sfx('hoot'); K.say(T.arm, 3.5); K.later(3400, () => { K.say(T.s5done, 3.5); K.done(4); }); } else landed(f.k); } }
      else if (S.onArm) { armW(player, o.position); o.position.y -= K.Y(); o.rotation.y = player.yaw; o.scale.setScalar(0.65); }
      if (o && !S.onArm) o.rotation.y = Math.PI * 0.8 + (S.turn > 0 ? Math.sin(S.turn * 9) * 0.9 : Math.sin(T0 * 0.6) * 0.3);
      if (S.glow && S.ph === 'place' && S.hops < 3) S.q.userData.pose(S.hops, { s: 1 + Math.abs(Math.sin(T0 * 3.3)) * 0.25 });
    },
    tap(x, y) { if (S.ph !== 'place' || S.hops >= 3) return false; if (K.near(mW(S.hops), x, y) < K.R() * 1.8) { put(S.hops); return true; } const k = K.pick(MARKS.map((_, i) => (i > S.hops ? mW(i) : null)), x, y, K.R() * 1.4); if (k >= 0) { put(k); return true; } return false; },   // (the glowing next mark wins a tap)
    glow, goal(out) { if (S.ph === 'place' && S.hops < 3) return mW(S.hops, out); return out.set(SIGN.x, K.Y() + SIGN.y, SIGN.z); },
    next() { if (S.ph === 'pick') { if (!S.p) openP(); pick(S.order.indexOf(0)); return true; } if (S.ph === 'place' && !S.fly) { put(S.hops); return true; } return S.ph !== 'arm'; },
    state: () => ({ s5: { ph: S.ph, hops: S.hops, order: S.order.slice(), right: S.order.indexOf(0), onArm: S.onArm, wrongs: S.wrongs, panel: panelKind(), built: !!S.q } }),
    dbg: Object.assign(K.dbg, { markW: (k) => (S.q ? mW(k) : null), treats: () => S.p }),
  };
  function glow(on) { S.glow = on; if (S.p) S.p.glow(S.order.indexOf(0), on); if (!on) paint(); }
}

// ---------------- step 6: by the fire ----------------
const STOOL = { x: -4.55, z: 1.75 }, LOGS = [{ x: -4.2, z: -0.7, yaw: 0.4 }, { x: -3.9, z: -0.25, yaw: -0.3 }, { x: -4.4, z: -1.15, yaw: 0.9 }], STAND6 = { x: -2.7, z: 2.2 };
function step6(K) {
  const { ctx, player, interiors } = K;
  const S = { lit: false, logs: 0, rounds: 0, g: null, owl: null, logM: [], fly: [], p: null, seq: [], i: 0, mode: 'idle', t: 0, k: 0, slow: false, glow: false, wrongs: 0, armOwl: null, going: false, pT: 0 };
  const save = () => K.cp({ lit: S.lit ? 1 : 0, logs: S.logs, rounds: S.rounds });
  const room = () => SHOP_API.cur();
  const fire = (on) => { try { const R = room(); if (R && R.fire && R.fire.g) R.fire.g.visible = on; } catch { /* ok */ } };
  const hearthW = (o = new Vector3()) => K.W(FIRE.x + 0.25, 0.55, FIRE.z, o);
  const tapWay = () => !K.onWheel('incendio');
  const logW = (i, o = new Vector3()) => K.W(LOGS[i].x, 0.1, LOGS[i].z, o);
  const door = () => { try { return HM_API.state().doors.broomsticks; } catch { return { x: 18.0, z: 10.6 }; } };
  function inShop() { if (S.going) return; S.going = true; const d = door(); K.later(700, () => enterShop('broomsticks', { x: d.x, z: d.z }, true)); setTimeout(() => { S.going = false; }, 4000); }
  function light() { if (S.lit) return; S.lit = true; ctx.poke(); save(); fire(true); K.sfx('chime'); K.burst(hearthW(), 0xffa040, 26); K.say(T.fireOn, 3); S.pT = -1.6; }
  function addLog(i) { if (S.lit || i < S.logs || !S.logM[i]) return; if (i > S.logs) i = S.logs; S.fly.push({ i, t: 0, from: S.logM[i].position.clone() }); S.logs++; save(); ctx.poke(); K.sfx('tink', 1); if (S.logs >= 3) K.later(1300, light); }
  K.addTarget({ id: 'bo-hearth', spells: ['incendio', 'aguamenti', 'glacius', 'leviosa', 'accio', 'reparo', 'engorgio', 'alohomora'], at: (o) => hearthW(o), ok: () => K.active && ctx.step === 5 && !!S.g && !S.lit && !tapWay(),
    cast: (k) => { if (k === 'incendio') light(); else { S.wrongs++; ctx.wrong(T.wrongSpellFire); } } });
  function newSeq() { const n = SEQ[K.lv()] || 3, s = []; while (s.length < n) { const k = Math.floor(Math.random() * 5); if (s[s.length - 1] !== k) s.push(k); } S.seq = s; }
  function show(slow) { S.mode = 'show'; S.t = -0.8; S.k = 0; S.slow = !!slow; S.i = 0; if (S.p) { S.p.lock(true); S.p.info(slow ? T.watchSlow : T.watch); } }
  function openP() { if (S.p) return; S.p = flakePanel(5, { onTap: tapFlake }); newSeq(); show(false); S.t = -1.5; }
  function sparkle(k) { if (!S.owl) return; const a = k * 1.25, p = S.owl.position, Y = K.Y(); ctx.burst(p.x + Math.cos(a) * 0.18, Y + p.y + 0.15 + (k % 3) * 0.12, p.z + Math.sin(a) * 0.18, 0xe8f6ff, 8, 0.6, 0.6, 0.12, -0.2); }
  function tapFlake(k) {
    if (S.mode !== 'input' || ctx.step !== 5) return;
    S.p.light(k, true); setTimeout(() => S.p && S.p.light(k, false), 350); sparkle(k); ctx.poke(); K.sfx('tink', 2 + k);
    if (k !== S.seq[S.i]) { S.wrongs++; S.mode = 'wait'; ctx.wrong(T.flakeWrong); setTimeout(() => { if (S.p && ctx.step === 5) show(true); }, 1600); return; }
    S.i++; S.p.glow(-1, false); if (S.i < S.seq.length) { if (S.glow) S.p.glow(S.seq[S.i], true); return; }
    S.rounds++; save(); S.mode = 'wait';
    if (S.rounds >= (ROUNDS[K.lv()] || 1)) { K.say(T.s6done, 3.5); K.later(1600, () => { closePanel(); S.p = null; }); K.later(3200, () => K.done(5)); return; }
    K.say(T.round2, 2.5); newSeq(); setTimeout(() => { if (S.p && ctx.step === 5) show(false); }, 1800);
  }
  function streetSide(dt) {
    const inSt = K.inRoom('b3hogsmeade');
    if (inSt && !S.armOwl && interiors.room) { S.armOwl = buildOwl(); S.armOwl.scale.setScalar(0.65); interiors.room.group.add(S.armOwl); }   // (Hedwig on Harry's arm, a little smaller there)
    if (!inSt && S.armOwl) { if (S.armOwl.parent) S.armOwl.parent.remove(S.armOwl); S.armOwl = null; }
    if (S.armOwl) { armW(player, S.armOwl.position); S.armOwl.position.y -= K.Y(); S.armOwl.rotation.y = player.yaw; const d = door(); if (Math.hypot(player.pos.x - d.x, player.pos.z - d.z) < 1.7) inShop(); }
    void dt;
  }
  return {
    room: 'b3broom', goKey: () => 'b3broom',
    route(out) { if (K.inRoom('b3hogsmeade')) { const d = door(); return out.set(d.x, K.Y(), d.z); } return null; },
    travel() { if (K.inRoom('b3hogsmeade')) inShop(); else { const d = door(); enterShop('broomsticks', { x: d.x, z: d.z }, true); } },
    begin(resumed, cp) {
      S.lit = !!(cp && cp.lit); S.logs = cp ? Math.min(3, cp.logs | 0) : 0; S.rounds = cp ? Math.min((ROUNDS[K.lv()] || 1) - 1, cp.rounds | 0) : 0; S.p = null; S.mode = 'idle'; S.going = false; save();
      K.say(resumed ? T.back : T.s6go, 3.5);
      if (!K.inRoom('b3hogsmeade') && !K.inRoom('b3broom')) K.later(900, () => this.travel());
    },
    enter(g) {
      S.g = g; S.fly = []; S.pT = 0; if (S.armOwl && S.armOwl.parent) S.armOwl.parent.remove(S.armOwl); S.armOwl = null;
      const P = buildInnProps(STOOL, LOGS); g.add(P.m); S.logM = P.logs; P.logs.forEach((l, i) => { g.add(l); if (i < S.logs) l.visible = false; });
      S.owl = buildOwl(); S.owl.position.set(STOOL.x, 0.53, STOOL.z); S.owl.rotation.y = -1.2; g.add(S.owl);
      fire(S.lit); K.view(STAND6.x, STAND6.z, -5.0, 0.7, { pad: { pitch: 0.28, dist: 3.8, side: 0.45 }, phone: { pitch: 0.32, dist: 4.0, side: 0.2 } });
      K.say(S.lit ? T.fireOn : T.s6in, 3.5); if (!S.lit) K.later(3800, () => { if (!S.lit) K.say(tapWay() ? T.logTap : T.fireSpell, 3.5); });
    },
    leave() { if (panelKind() === 'boflake') closePanel(); S.p = null; fire(true); S.g = null; S.owl = null; S.logM = []; S.mode = 'idle'; },
    away(dt) { streetSide(dt); },
    tick(dt) {
      if (!S.g) return; const T0 = performance.now() / 1000;
      K.spell = !S.lit && !tapWay() ? 'incendio' : null; if (!S.lit) fire(false);
      for (const f of S.fly) { f.t += dt; const u = Math.min(1, f.t / 0.9), m = S.logM[f.i]; m.position.set(f.from.x + (FIRE.x + 0.15 - f.from.x) * u, 0.08 + Math.sin(u * Math.PI) * 0.6 + 0.3 * u, f.from.z + (FIRE.z - 0.25 + f.i * 0.25 - f.from.z) * u); m.rotation.y = Math.PI / 2 * u; }
      S.fly = S.fly.filter(f => f.t < 0.9);
      if (S.owl) { S.owl.rotation.z = S.lit ? Math.sin(T0 * 1.5) * 0.04 : Math.sin(T0 * 14) * 0.02; }
      if (S.glow && !S.lit && Math.random() < dt * 5) { const v = tapWay() ? logW(Math.min(2, S.logs), K.v1) : hearthW(K.v1); ctx.emit(v.x, v.y + 0.2, v.z, 0, 0.3, 0, 0.8, 0.2, 0xffe07a, 0); }
      if (S.lit && !S.p && S.rounds < (ROUNDS[K.lv()] || 1)) { S.pT += dt; if (S.pT > 1.0) openP(); }
      if (S.mode === 'show' && S.p) { S.t += dt; const gap = S.slow ? 1.7 : 1.1;
        if (S.t >= 0 && S.k < S.seq.length && S.t >= S.k * gap) { const k = S.seq[S.k]; S.p.light(k, true); sparkle(k); setTimeout(() => S.p && S.p.light(k, false), gap * 600); S.k++; }
        if (S.k >= S.seq.length && S.t > S.k * gap + 0.3) { S.mode = 'input'; S.i = 0; S.p.lock(false); S.p.info(T.yourTurn(S.seq.length)); if (S.glow) S.p.glow(S.seq[0], true); } }
    },
    tap(x, y) {
      if (S.lit) return false;
      if (tapWay()) { const i = K.pick(LOGS.map((_, k) => (k < S.logs ? null : logW(k))), x, y, K.R() * 1.6); if (i >= 0) { addLog(i); return true; } }
      if (K.near(hearthW(), x, y) < K.R() * 2) { K.say(tapWay() ? T.logTap : T.fireSpell, 3); return true; }
      return false;
    },
    glow(on) { S.glow = on; if (S.p && S.mode === 'input') S.p.glow(on ? S.seq[S.i] : -1, on); },
    goal(out) { return S.lit ? out.set(STOOL.x, K.Y() + 0.8, STOOL.z) : tapWay() ? logW(Math.min(2, S.logs), out) : hearthW(out); },
    next() { if (!S.lit) { if (tapWay()) addLog(S.logs); else light(); return true; } if (S.mode === 'input' && S.p) tapFlake(S.seq[S.i]); return S.rounds < (ROUNDS[K.lv()] || 1); },
    end() { fire(true); if (S.armOwl && S.armOwl.parent) S.armOwl.parent.remove(S.armOwl); S.armOwl = null; },
    state: () => ({ s6: { lit: S.lit, logs: S.logs, tapWay: tapWay(), rounds: S.rounds, mode: S.mode, seq: S.seq.slice(), i: S.i, wrongs: S.wrongs, panel: panelKind(), armOwl: !!S.armOwl, built: !!S.g } }),
    dbg: Object.assign(K.dbg, { hearthW: () => (S.g ? hearthW() : null), logW: (i) => (S.g && i >= S.logs ? logW(i) : null), innDoor: () => door(), flakes: () => S.p }),
  };
}
export const makeC = (K) => [step5(K), step6(K)];
