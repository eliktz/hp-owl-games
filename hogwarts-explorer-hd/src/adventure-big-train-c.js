// "השרביט והרכבת", steps 5 and 6 at the station `bhplat`. 5 the plain side: numbered pillars against the brick wall (level 2:
// 7..12 with two signs swapped; level 3: sums); walk the trolley to the wall between 9 and 10 and press "🏃 רוץ!": Harry runs
// through it with a whoosh into the hidden platform; a wrong wall is just solid (a soft bump, Hedwig: "לא כאן"). 6 the ticket
// (a carriage number / "the one after 3" / "2 x 2 + 1"): walk along the train to the right door and tap it, then Wingardium
// Leviosa at the trunk (or a tap after two tries): it floats in. The train never moves; steam puffs from the engine.
import { T } from './adventure-big-train-words.js';
import { PLAT, pillars, pillarX, buildTrain, doorX } from './adventure-big-train-station.js';
import { CELL, atlas } from './adventure-big-train-art.js';
import { quadSet } from './adventure-big-treasure-build.js';
import { buildTrolley, buildTrunk } from './adventure-big-train-figs.js';
import { strip, runPanel } from './adventure-big-train-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { FONT } from './adventure-b3-map-build.js';
import { rnd } from './adventure-big-train-a.js';

const NCAR = { 1: 3, 2: 5, 3: 6 };
// the engine's steam: two soft puffs over the chimney (one card set)
function steam(g) { const it = [0, 1].map(() => ({ x: PLAT.car0 - 7.0, y: 4.2, z: PLAT.trainZ, w: 1.4, h: 1.4, yaw: 0, flat: false, cell: CELL.steam })); const q = quadSet(it, atlas(), 8, 8, 'bht-steam', { depthWrite: false, order: 4 }); g.add(q); return q; }
function puff(q, t) { if (!q) return; for (let k = 0; k < 2; k++) { const u = (t * 0.35 + k * 0.5) % 1, it = q.userData.items[k]; it.y = 4.0 + u * 2.2; it.x = PLAT.car0 - 7.0 + u * 1.2; q.userData.pose(k, { s: 0.6 + u * 1.6 }); } }

// ---------------- step 5: the hidden wall ----------------
function labelsOf(lv) {
  if (lv === 1) return [8, 9, 10, 11];
  const L = [7, 8, 9, 10, 11, 12]; if (lv === 2) { const a = Math.random() < 0.5 ? 0 : 4; [L[a], L[a + 1]] = [L[a + 1], L[a]]; } return L;
}
function step5(K) {
  const { ctx } = K;
  const S = { labels: [], right: 0, P: null, tro: null, train: null, st: null, sec: -1, p: null, run: null, framed: false, glow: false, wrongs: 0, fin: false, bumps: 0, panelT: 0 };
  const save = () => K.cp({ labels: S.labels });
  const n = () => S.labels.length;
  const secX = (j) => (pillarX(n(), j) + pillarX(n(), j + 1)) / 2;
  const signW = (j, o) => K.W(pillarX(n(), j), 2.9, 1.0, o);
  function section() { const p = K.player.pos; if (p.z > 2.4 || p.z < 0) return -1; for (let j = 0; j < n() - 1; j++) if (p.x > pillarX(n(), j) + 0.4 && p.x < pillarX(n(), j + 1) - 0.4) return j; return -1; }
  function run() {
    if (ctx.step !== 4 || S.fin || S.run || S.sec < 0) return; ctx.poke();
    if (S.sec !== S.right) { S.wrongs++; S.bumps++; K.sfx('boing'); K.sfx('hoot'); ctx.wrong(T.notHere); S.run = { t: 0, bump: true, x: K.player.pos.x, z: K.player.pos.z }; return; }
    S.run = { t: 0, x: secX(S.right), z: K.player.pos.z }; closePanel(); S.p = null; K.sfx('whoosh');
  }
  return {
    room: 'bhplat',
    begin(resumed, cp) {
      S.labels = cp && Array.isArray(cp.labels) && cp.labels.length >= 4 ? cp.labels : labelsOf(K.lv()); S.right = S.labels.findIndex((v, j) => Math.min(v, S.labels[j + 1]) === 9 && Math.max(v, S.labels[j + 1]) === 10);
      S.fin = false; S.run = null; save(); K.say(resumed ? T.back : K.lv() === 3 ? T.s5in3 : T.s5in, 4);
    },
    enter(g) {
      S.P = pillars(S.labels, K.lv() === 3); g.add(S.P.m); g.add(S.P.q); K.col(S.P.cols);
      S.train = buildTrain(NCAR[K.lv()] || 3); g.add(S.train); S.st = steam(g);
      S.tro = buildTrolley(); g.add(S.tro); S.framed = false; S.sec = -1;
      S.glowQ = quadSet([{ x: 0, y: 1.6, z: 0.45, w: 2.2, h: 3.2, yaw: 0, flat: false, cell: CELL.glow }], atlas(), 8, 8, 'bht-wallglow', { depthWrite: false, order: 3 }); g.add(S.glowQ);
    },
    leave() { if (panelKind() === 'bhtrun') closePanel(); S.p = null; S.P = null; S.tro = null; S.train = null; S.st = null; K.fade(false); },
    tick(dt) {
      if (!S.P || ctx.step !== 4) return; const t = performance.now() / 1000;
      if (!S.framed) { S.framed = true; K.view(PLAT.spawn.x, PLAT.spawn.z, 0, 0, { pad: { pitch: 0.2, dist: 5.4, side: 0.2 }, phone: { pitch: 0.42, dist: 5.8, side: 0.04 } }); K.snap(S.tro); }
      puff(S.st, t);
      const G = S.glowQ.userData; G.items[0].x = secX(Math.max(0, S.right)); G.pose(0, { s: S.glow ? 0.85 + Math.sin(t * 4) * 0.15 : 0 });
      if (S.run) {
        const R = S.run; R.t += dt;
        if (R.bump) { const u = Math.min(1, R.t / 0.6), z = R.z - Math.sin(u * Math.PI) * 0.35; try { K.player.teleport(R.x, z); } catch { /* ok */ } if (u >= 1) S.run = null; }
        else {
          const u = Math.min(1, R.t / 1.1); if (u < 1) { try { K.player.teleport(R.x, R.z - u * (R.z + 0.2)); } catch { /* ok */ } }
          if (R.t > 0.5 && !R.faded) { R.faded = 1; K.fade(true); }
          if (R.t > 1.2 && !R.through) { R.through = 1; S.fin = true; K.view(R.x, -2.2, R.x - 6, -6.6, { pad: { pitch: 0.2, dist: 4.4, side: 0.4 }, phone: { pitch: 0.2, dist: 4.4, side: 0.2 } }); K.snap(S.tro, 0.9); K.later(250, () => { K.fade(false); K.sfx('sparkle'); K.say(T.whoosh, 3); K.burst(K.W(R.x, 1.4, -1.6, K.v1), 0xfff0d0, 24); }); K.later(2600, () => K.say(T.s5done, 2.5)); K.later(4400, () => K.done(4)); }
        }
      } else if (!S.fin) {
        K.follow(S.tro, dt);
        const sec = section(); if (sec !== S.sec) { S.sec = sec; S.panelT = 0.3; if (sec < 0 && panelKind() === 'bhtrun') { closePanel(); S.p = null; } }
        if (S.sec >= 0 && !S.p) { S.panelT -= dt; if (S.panelT <= 0) S.p = runPanel(run); }
        if (S.p) S.p.glow(S.glow && S.sec === S.right);
      }
      K.spell = null;
    },
    tap: () => false,
    glow(on) { S.glow = on; },
    goal: (out) => K.W(secX(Math.max(0, S.right)), 0, 1.5, out),
    next() { if (S.fin) return false; if (S.run) return true; if (S.sec !== S.right) { try { K.player.teleport(secX(S.right), 1.6); } catch { /* ok */ } return true; } if (!S.p) return true; run(); return true; },
    pts: () => null,   // (nothing to tap in the world: Harry walks to a wall; the free camera shows the signs)
    state: () => ({ s5: { labels: S.labels.slice(), right: S.right, sec: S.sec, secX: S.labels.length ? S.labels.slice(0, -1).map((_, j) => +secX(j).toFixed(2)) : [], panel: panelKind(), running: !!S.run, built: !!S.P, framed: S.framed, wrongs: S.wrongs, bumps: S.bumps, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { signW: (j) => (S.P ? signW(j, K.v1.clone()) : null), runBtn: () => (S.p ? S.p.btn() : null) }),
  };
}

// ---------------- step 6: the ticket, the door, the trunk ----------------
function ticketOf(lv) { if (lv === 1) return { ans: 2, text: T.tkt(2) }; if (lv === 2) { const k = rnd(2, 4); return { ans: k + 1, text: T.tktAfter(k) }; } const a = rnd(1, 2); return { ans: 2 * a + 1, text: T.tktSum(a) }; }
function ticketArt(text) { return (x, w, h) => { x.fillStyle = '#f4e8c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#a01e28'; x.fillRect(0, 0, w, h * 0.22); x.strokeStyle = '#a01e28'; x.lineWidth = 4; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#2a1a10'; x.font = 'bold ' + Math.round(h * 0.26) + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(text, w / 2, h * 0.6, w - 12); x.font = Math.round(h * 0.18) + 'px serif'; x.fillText('🎫 🚂', w / 2, h * 0.12); }; }
function step6(K) {
  const { ctx } = K;
  const S = { tk: null, ph: 'door', q: null, tro: null, trunk: null, train: null, st: null, framed: false, glow: false, wrongs: 0, fin: false, taps: 0, wig: {}, fly: 0, at: null };
  const save = () => K.cp({ tk: S.tk, ph: S.ph });
  const ncar = () => NCAR[K.lv()] || 3;
  const doorW = (i, o) => K.W(doorX(i), 1.5, PLAT.doorZ + 0.12, o);
  const trunkW = (o) => (S.trunk ? K.W(S.trunk.position.x, S.trunk.position.y + 0.25, S.trunk.position.z, o) : null);
  const stripNow = () => strip({ key: 'tk' + S.tk.text, title: '🎫', items: [{ wide: true, art: ticketArt(S.tk.text) }] });
  function door(i) {
    if (ctx.step !== 5 || S.ph !== 'door' || S.fin) return; ctx.poke();
    if (i + 1 !== S.tk.ans) { S.wig[i] = 0.7; S.wrongs++; K.sfx('clank'); ctx.wrong(T.doorNo); return; }
    S.ph = 'trunk'; save(); K.sfx('chime'); K.say(T.doorOk, 3); S.at = i; S.framed2 = false;
  }
  function lift() {
    if (ctx.step !== 5 || S.ph !== 'trunk' || S.fin) return; ctx.poke();
    S.ph = 'fly'; S.fin = true; S.fly = 0; S.from = S.trunk.position.clone(); save(); K.sfx('whoosh'); K.burst(trunkW(K.v1), 0xfff0a0, 16);
    K.later(1900, () => { K.sfx('pop'); K.say(T.s6done, 3); }); K.later(3800, () => { strip(null); K.done(5); });
  }
  K.addTarget({ id: 'bht-trunk', spells: ['leviosa', 'accio', 'incendio', 'alohomora', 'lumos', 'reparo', 'aguamenti'], at: (o) => trunkW(o), ok: () => K.active && ctx.step === 5 && S.ph === 'trunk' && !!S.trunk,
    cast: (k) => { if (k === 'leviosa') lift(); else { S.wrongs++; ctx.wrong(T.wrongLift); } } });
  return {
    room: 'bhplat',
    begin(resumed, cp) {
      S.tk = cp && cp.tk && cp.tk.ans ? cp.tk : ticketOf(K.lv()); S.ph = cp && cp.ph === 'trunk' ? 'trunk' : 'door'; S.at = S.ph === 'trunk' ? S.tk.ans - 1 : null;
      S.fin = false; S.taps = 0; S.wig = {}; save(); K.say(resumed ? T.back : T.s6in, 4);
    },
    enter(g) {
      S.train = buildTrain(ncar()); g.add(S.train); S.st = steam(g);
      S.tro = buildTrolley(false); g.add(S.tro); S.trunk = buildTrunk(); g.add(S.trunk);
      const items = []; for (let i = 0; i < ncar(); i++) items.push({ x: doorX(i), y: 3.25, z: PLAT.doorZ + 0.1, w: 0.85, h: 0.85, yaw: -0.7, flat: false, cell: CELL.num(i + 1) });
      for (let i = 0; i < ncar(); i++) items.push({ x: doorX(i), y: 1.5, z: PLAT.doorZ + 0.15, w: 1.6, h: 2.6, yaw: 0, flat: false, cell: CELL.glow });
      S.q = quadSet(items, atlas(), 8, 8, 'bht-doors', { depthWrite: false, order: 3 }); g.add(S.q); S.framed = false; S.framed2 = false;
    },
    leave() { strip(null); S.q = null; S.tro = null; S.trunk = null; S.train = null; S.st = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 5) return; const t = performance.now() / 1000, U = S.q.userData, N = ncar();
      if (!S.framed) { S.framed = true; S.framed2 = S.ph !== 'trunk'; if (S.ph !== 'trunk') { K.view(PLAT.car0 - 3.5, -2.3, PLAT.car0 + 6, -3.6, { pad: { pitch: 0.2, dist: 4.6, side: -0.35 }, phone: { pitch: 0.22, dist: 5.4, side: -0.12 } }); K.snap(S.tro); } stripNow(); }
      if (S.ph === 'trunk' && !S.framed2) { S.framed2 = true; const x = doorX(S.at); K.view(x - 2.2, -2.6, x, PLAT.doorZ, { pad: { pitch: 0.24, dist: 3.8, side: -0.5 }, phone: { pitch: 0.24, dist: 4.2, side: -0.3 } }); S.tro.position.set(x - 1.0, 0, -3.5); S.tro.rotation.y = Math.PI / 2; K.later(600, () => K.say(T.doorOk, 3)); }
      puff(S.st, t);
      if (S.ph === 'door') K.follow(S.tro, dt);
      const a = S.tro.rotation.y;
      if (S.ph === 'fly') { S.fly = Math.min(1, S.fly + dt / 1.6); const x = doorX(S.at), u = S.fly; S.trunk.position.set(S.from.x + (x - S.from.x) * u, S.from.y + Math.sin(u * Math.PI) * 1.6 + u * 0.6, S.from.z + (PLAT.doorZ - S.from.z) * u); S.trunk.rotation.y = a + u * 2; if (u >= 1) S.trunk.visible = false; }
      else { S.trunk.position.set(S.tro.position.x - Math.sin(a) * 0.02, 0.41 + (S.ph === 'trunk' && S.glow ? Math.abs(Math.sin(t * 4)) * 0.06 : 0), S.tro.position.z - Math.cos(a) * 0.02); S.trunk.rotation.y = a; }
      for (let i = 0; i < N; i++) { const w = S.wig[i] || 0; if (w > 0) S.wig[i] = w - dt; U.pose(i, { rz: w > 0 ? Math.sin(t * 30) * 0.3 : 0 }); U.pose(N + i, { s: S.ph === 'door' && S.glow && i === S.tk.ans - 1 ? 0.8 + Math.sin(t * 4) * 0.15 : 0 }); }
      K.spell = S.ph === 'trunk' ? 'leviosa' : null;
    },
    tap(x, y) {
      if (S.ph === 'trunk') { if (K.near(trunkW(K.v1), x, y) > K.R() * 1.8) return false; if (!K.onWheel('leviosa') || S.glow || S.taps >= 2) lift(); else { S.taps++; K.say(S.taps >= 2 ? T.trunkMore : T.trunkHow, 3); } return true; }
      if (S.ph !== 'door') return false; const i = K.pick([...Array(ncar()).keys()].map(i => doorW(i)), x, y, K.R() * 1.6); if (i < 0) return false; door(i); return true;
    },
    glow(on) { S.glow = on; },
    goal: (out) => (S.ph === 'door' ? K.W(doorX(S.tk.ans - 1), 0, -3.4, out) : trunkW(out)),
    next() { if (S.fin) return false; if (S.ph === 'door') { door(S.tk.ans - 1); return true; } if (S.ph === 'trunk' && S.framed2) lift(); return !S.fin; },
    fast() { strip(null); },
    pts: () => (!S.q ? null : S.ph === 'door' ? [doorW(S.tk.ans - 1)] : [trunkW()]),
    state: () => ({ s6: { ticket: S.tk, ph: S.ph, n: ncar(), built: !!S.q, framed: S.framed && (S.ph !== 'trunk' || S.framed2), wrongs: S.wrongs, fin: S.fin } }),
    dbg: Object.assign(K.dbg, { carDoorW: (i) => (S.q ? doorW(i, K.v1.clone()) : null), trunkW: () => (S.trunk && S.ph === 'trunk' ? trunkW(K.v1.clone()) : null), doorX }),
  };
}
export const makeC = (K) => [step5(K), step6(K)];
