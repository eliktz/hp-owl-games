// "המשחק הגדול", steps 7 and 8 at the pitch gate. 7 the team huddle: three team-mates in house robes stand in a row, each
// with a card naming the role (L3: a riddle line); pick a thing in the panel (the hoop glove, the bat, the red ball; on L2 /
// L3 last the gold wings badge, which goes to Harry, the Seeker) and tap the player it belongs to; a wrong player shakes the
// head kindly, nothing is lost. 8 the match: the whistle, the team cheers, the captain opens the Snitch's little door; the
// Golden Snitch darts up and circles; Harry sits on his broom 1.5 m up on the spot (no flying controls); the Snitch slows near
// him three times and waits: tap it each time ("כמעט!", "עוד קצת!", the catch); confetti in the house colour, the team's
// bubbles, the captain's line, the keepsake. L2 / L3: it circles once more between stops; from rung 2 it stops and glows.
import { Vector3 } from 'three';
import { T, ROLES } from './adventure-big-match-words.js';
import { buildProps, buildFigure, buildTeam, buildSnitch, quadSet, tex } from './adventure-big-match-build.js';
import { teamPanel } from './adventure-big-match-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';
import { house, houseKey } from './adventure-big-match.js';
import { arrive, standTo, CRATE, HOOPS } from './adventure-big-match-b.js';
import { FONT } from './adventure-b3-map-build.js';
import { sitPose } from './sit-pose.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const TEAM = ['keeper', 'beater', 'chaser'];

// ---------------- step 7: who plays where ----------------
function labels(texts) {   // one canvas: 1 x 4 cells of 256 x 128, a role / riddle card each
  return tex(256, 512, (x) => { [...texts, null].forEach((t, i) => {
    const y0 = i * 128; if (t === null) return; x.fillStyle = 'rgba(255,246,220,.97)'; x.strokeStyle = '#8a5a2a'; x.lineWidth = 6; x.beginPath(); x.roundRect(6, y0 + 10, 244, 108, 18); x.fill(); x.stroke();
    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#3a2410';
    const words = t.split(' '), long = t.length > 9; x.font = 'bold ' + (long ? 30 : 48) + 'px ' + FONT;
    if (long) { const h = Math.ceil(words.length / 2); x.fillText(words.slice(0, h).join(' '), 128, y0 + 46); x.fillText(words.slice(h).join(' '), 128, y0 + 86); } else x.fillText(t, 128, y0 + 64);
  });
    x.save(); x.translate(128, 448); x.scale(2, 1); x.strokeStyle = 'rgba(255,230,120,.95)'; x.lineWidth = 7; x.shadowColor = '#fff2b0'; x.shadowBlur = 12; x.beginPath(); x.arc(0, 0, 26, 0, 7); x.stroke(); x.restore(); });
}
function step7(K) {
  const { ctx, player } = K;
  const S = { roles: [], order: [], given: [], sel: null, p: null, figs: [], q: null, gate: null, shake: {}, framed: false, glow: false, wrongs: 0, fin: false, openT: 0 };
  const save = () => K.cp({ given: S.given.slice(), order: S.order.slice() });
  const slot = (j) => [1.5, 0, -1.5][j] * K.sp();
  const figW = (r, o = new Vector3()) => { const j = S.order.indexOf(r); return j < 0 ? null : K.L(slot(j), 1.3, 1.7, o); };
  const want = () => S.roles.find(r => !S.given.includes(r)) || null;
  function open() { if (S.p || panelKind() === 'bmteam' || S.fin) return; S.p = teamPanel(S.roles, S.given, { onPick: choose }); if (S.sel) S.p.sel(S.sel); if (S.glow) S.p.glow(want(), true); }
  function choose(r) {
    if (ctx.step !== 6 || S.fin) return; S.sel = r; if (S.p) S.p.sel(r); K.sfx('tink', 1.5); ctx.poke();
    if (r === 'seeker') { K.later(400, () => give('seeker')); return; }
    K.say(T.give, 2);
  }
  function give(r) {
    S.given.push(r); S.sel = null; save(); ctx.poke(); if (S.p) S.p.used(r); K.sfx('chime');
    if (r === 'seeker') { K.say(T.seekerMe, 3); K.burst(K.v1.set(player.pos.x, player.pos.y + 1.6, player.pos.z), 0xffe07a, 22); }
    else { K.burst(figW(r), 0xffe07a, 14); const j = S.order.indexOf(r); S.shake[j] = { t: 0.8, nod: true }; K.say(T.teamOk[S.given.length % 3], 2); }
    if (S.p && S.glow) S.p.glow(want(), true);
    if (S.given.length >= S.roles.length) { S.fin = true; K.later(1500, () => { K.say(T.s7done, 3.5); closePanel(); S.p = null; }); K.later(3800, () => K.done(6)); }
  }
  function tapFig(j) {
    const r = S.order[j]; if (S.given.includes(r)) return;
    if (!S.sel) { K.say(T.pick, 2.2); return; }
    if (S.sel !== r) { S.shake[j] = { t: 0.8 }; K.sfx('boing'); S.wrongs++; ctx.wrong(T.teamWrong); return; }
    give(r);
  }
  return {
    room: 'out',
    cap: () => ({ x: 2.4, z: -1.2 }),
    begin(resumed, cp) {
      S.roles = K.lv() === 1 ? TEAM.slice() : [...TEAM, 'seeker'];
      S.order = cp && Array.isArray(cp.order) && cp.order.length === 3 ? cp.order.slice() : shuffle(TEAM.slice());
      S.given = cp && Array.isArray(cp.given) ? cp.given.filter(r => S.roles.includes(r)) : []; S.sel = null; S.fin = false; S.p = null; save();
      K.say(resumed && S.given.length ? T.back : T.s2go, 3.5);
    },
    enter(g, gate) {
      S.gate = gate; S.framed = false; const H = house();
      // (no arch here: the three team-mates are one mesh each so one can nod / shake; the view stays at +5 draws)
      S.figs = S.order.map((r, j) => { const f = buildFigure(H.col, H.col2, j + 1, { name: 'bm-mate' + j }); f.position.set(slot(j), K.hy(slot(j), 1.7), 1.7); f.rotation.y = Math.PI; gate.add(f); return f; });
      const L3 = K.lv() === 3, texts = S.order.map(r => (L3 ? ROLES[r][2] : ROLES[r][1])), ph = K.phone(), lw = ph ? 0.9 : L3 ? 1.5 : 1.3;
      const items = S.order.map((r, j) => ({ x: slot(j), y: K.hy(slot(j), 1.7) + 2.15 + (ph && j === 1 ? 0.5 : 0), z: 1.7, w: lw, h: lw / 2, yaw: Math.PI, flat: false, cell: j }));   // (a phone: narrower signs, the middle one higher: they never overlap)
      items.push({ x: 0, y: 0.04, z: 1.7, w: 2.4, h: 2.4, yaw: 0, flat: true, cell: 3 });   // the ground ring under the asked player (rung 2)
      S.q = quadSet(items, labels(texts), 1, 4, 'bm-roles', { order: 2 }); S.q.userData.pose(3, { s: 0 });
      gate.add(S.q);
    },
    leave() { if (panelKind() === 'bmteam') closePanel(); S.p = null; S.figs = []; S.q = null; S.gate = null; },
    tick(dt) {
      if (!S.q || ctx.step !== 6) return; const T0 = performance.now() / 1000;
      arrive(K, S, T.s7in, { pad: { pitch: 0.18, dist: 5.6, side: 0.3 }, phone: { pitch: 0.2, dist: 6.4, side: 0.12 }, at: [0, -2.6], to: [0, 1.7] });
      if (S.framed && !S.p && !S.fin) { S.openT += dt; if (S.openT > 1.2) open(); } else S.openT = 0;
      S.figs.forEach((f, j) => { const s = S.shake[j]; if (s && s.t > 0) { s.t -= dt; if (s.nod) f.rotation.x = Math.sin(s.t * 14) * 0.08; else f.rotation.y = Math.PI + Math.sin(s.t * 22) * 0.3; } else { f.rotation.y = Math.PI; f.rotation.x = 0; }
        const r = S.order[j]; S.q.userData.pose(j, { s: S.glow && r === want() && S.sel === r ? 1.08 + Math.abs(Math.sin(T0 * 3.3)) * 0.15 : 1, tint: S.given.includes(r) ? 0.7 : 1 }); });
      { const r = want(), j = S.order.indexOf(r), ring = S.q.userData.items[3]; if (S.glow && j >= 0) { ring.x = slot(j); ring.y = K.hy(slot(j), 1.7) + 0.04; S.q.userData.pose(3, { s: 1 + Math.sin(T0 * 3.3) * 0.08 }); } else S.q.userData.pose(3, { s: 0 }); }
    },
    tap(x, y) { if (!S.framed) return false; const j = K.pick(S.order.map(r => figW(r)), x, y, K.R() * 2.0); if (j < 0) return false; tapFig(j); return true; },
    glow(on) { S.glow = on; if (S.p) S.p.glow(want(), on); },
    goal(out) { if (!K.atGate()) return K.L(0, 0, 0, out); const r = want(); return r && r !== 'seeker' && S.sel === r ? figW(r, out) : null; },
    line: () => (K.atGate() ? null : T.s2go),
    travel: () => standTo(K),
    next() { if (!K.atGate()) { standTo(K); return true; } if (S.fin) return false; if (!S.p) { open(); return true; } const r = want(); if (!r) return false; if (S.sel !== r) { choose(r); return true; } give(r); return true; },
    state: () => ({ s7: { roles: S.roles.slice(), order: S.order.slice(), given: S.given.slice(), sel: S.sel, want: want(), panel: panelKind(), framed: S.framed, wrongs: S.wrongs, built: !!S.q } }),
    dbg: Object.assign(K.dbg, { mateW: (r) => (S.q ? figW(r) : null), team: () => S.p }),
  };
}

// ---------------- step 8: the match ----------------
const CONF = { gryf: '❤️', slyt: '💚', rave: '💙', huff: '💛' };
const TEAM8 = (sp) => [{ x: -3.6 * sp, z: 2.0 }, { x: -4.4 * sp, z: 0.6 }, { x: -2.8 * sp, z: 3.4 }];   // the team on the right of the view, the Snitch's stops on the left
const STOPS = [[1.6, 2.6, -2.0], [1.1, 3.0, -1.6], [1.9, 2.3, -1.3]];   // to the left of Harry, close to the lens: nothing behind but lawn   // ahead of Harry, clear of his body and of the team
function step8(K) {
  const { ctx, player } = K;
  const F = { ph: 'wait', t: 0, taps: 0, sn: null, gate: null, a: 0, loops: 0, from: new Vector3(), framed: false, glow: false, won: false, Y0: 0 };
  const seat = () => K.L(0, 1.5, -3.6);
  const snW = (o = new Vector3()) => (F.sn ? F.sn.getWorldPosition(o) : null);
  const circ = (a, o) => o.set(Math.cos(a) * 2.4 * K.sp(), K.hy(0, 1.2) + 3.0 + Math.sin(a * 2) * 0.5, 1.2 + Math.sin(a) * 1.4);
  function start() {
    if (F.ph !== 'wait') return; F.ph = 'gather'; K.whistle(); K.say(T.s8in, 3); K.cheer = 2.5;
    const H = house(), team = TEAM8(K.sp());
    T.cheer.forEach((c, i) => (K.phone() && i !== 1) || K.later(600 + i * 500, () => K.bubble(K.L(team[i].x, 2.2, team[i].z), c, 2.2, 'bm-cheer' + i)));
    void H;
    K.later(2600, () => { K.say(T.door, 3); K.sfx('pop'); F.ph = 'rise'; F.t = 0; F.sn.visible = true; });
  }
  function tapSnitch() {
    if (F.ph !== 'stop') return false; F.taps++; ctx.poke(); K.sfx('sparkle'); K.burst(snW(), 0xffe07a, 16);
    K.say(T.snitch[Math.min(2, F.taps - 1)], 2.4);
    if (F.taps >= 3) { win(); return true; }
    F.ph = 'circle'; F.loops = K.lv() === 1 ? 0.7 : 1.7; return true;
  }
  function win() {
    F.ph = 'won'; K.sfx('tada'); const k = houseKey() || 'gryf';
    try { window.HPFun.confetti([CONF[k] || '❤️', '🏆', '✨', '🧹'], 30); } catch { /* ok */ }
    T.cheer.forEach((c, i) => (K.phone() && i !== 1) || K.later(500 + i * 650, () => { const t = TEAM8(K.sp())[i]; K.bubble(K.L(t.x, 2.2, t.z), c, 2.4, 'bm-cheer' + i); }));
    K.cheer = 4; K.later(2600, () => K.say(T.captain, 3.5)); K.later(5600, () => K.say(T.thanks, 3)); K.later(6800, () => K.toast('🏆', T.keep, 1800));
    K.later(8200, () => { F.won = true; land(); K.done(7); });
  }
  function land() { F.ph = 'done'; try { const s = K.L(0.3, 0, -3.2); player.teleport(s.x, s.z); player.model.position.copy(player.pos); } catch { /* ok */ } }
  return {
    room: 'out',
    cap: () => ({ x: -2.8, z: -0.2 }),
    begin(resumed) { F.ph = 'wait'; F.taps = 0; F.won = false; K.say(resumed ? T.back : T.s2go, 3.5); },
    enter(g, gate) {
      F.gate = gate; F.framed = false; const H = house(), sp = K.sp();
      gate.add(buildProps([...HOOPS(sp).map(h => ({ k: 'hoop', ...h, x: h.x * 0.7 - 3.0 * sp, z: h.z + 3.0 }))   /* (back and to the right: the Snitch's stops on the left stay in the open) */, { k: 'crate', x: CRATE.x * sp, z: CRATE.z + 0.4 }, { k: 'broom', x: 0, z: -3.6, y: 1.42, ry: Math.PI / 2 }], K.hy, H));
      gate.add(buildTeam(TEAM8(sp).map((t, i) => ({ ...t, yaw: Math.PI, k: i + 1 })), H.col, H.col2, K.hy));
      F.sn = buildSnitch(); F.sn.position.set(CRATE.x * sp, K.hy(CRATE.x * sp, CRATE.z) + 0.5, CRATE.z + 0.4); F.sn.visible = F.ph !== 'wait'; gate.add(F.sn);
      if (F.ph !== 'wait' && F.ph !== 'done') { F.ph = 'wait'; F.taps = 0; }
    },
    leave() { F.sn = null; F.gate = null; if (F.ph !== 'done' && F.ph !== 'won') { F.ph = 'wait'; F.taps = 0; } },
    tick(dt) {
      if (!F.sn) return; const T0 = performance.now() / 1000;
      if (arrive(K, F, null, { pad: { pitch: 0.22, dist: 6.4, side: -0.55 }, phone: { pitch: 0.24, dist: 7.2, side: -0.5 }, to: [0, 1.5] })) K.later(1500, start);
      if (F.ph !== 'wait' && F.ph !== 'done' && F.framed) { const s = seat(); const st = K.L(0, 0, -3.6); player.pos.x = st.x; player.pos.z = st.z; sitPose(player, s.x, s.y, s.z, K.player.yaw); }
      const p = F.sn.position, wing = F.sn; wing.rotation.z = Math.sin(T0 * 40) * 0.25;
      if (F.ph === 'rise') { F.t += dt / 1.4; p.y += dt * 2.4; if (F.t >= 1) { F.ph = 'circle'; F.loops = 1.0; F.a = 0; K.later(400, () => K.say(T.mount, 2.4)); } }
      else if (F.ph === 'circle') { const w = (K.lv() === 3 ? 1.6 : 1.2) * (F.glow ? 0.7 : 1); F.a += dt * w; F.loops -= dt * w / (Math.PI * 2); const v = circ(F.a, K.v1); p.lerp(v, Math.min(1, dt * 3)); if (F.loops <= 0) { F.ph = 'go'; F.t = 0; F.from.copy(p); } }
      else if (F.ph === 'go') { F.t += dt / 1.3; const s = STOPS[Math.min(2, F.taps)], to = K.v1.set(s[0] * (K.phone() ? 0.4 : 1), K.hy(0, -3.6) + s[1], s[2]); const u = Math.min(1, F.t), e = u * u * (3 - 2 * u); p.lerpVectors(F.from, to, e); if (u >= 1) F.ph = 'stop'; }
      else if (F.ph === 'stop') { const s = STOPS[Math.min(2, F.taps)]; p.set(s[0] * (K.phone() ? 0.4 : 1) + Math.sin(T0 * 2) * 0.05, K.hy(0, -3.6) + s[1] + Math.sin(T0 * 3) * 0.06, s[2]); F.sn.scale.setScalar(F.glow ? 1.4 + Math.abs(Math.sin(T0 * 3.3)) * 0.3 : 1.15); }
      if (F.ph !== 'stop') F.sn.scale.setScalar(1);
    },
    tap(x, y) { if (F.ph !== 'stop' && F.ph !== 'go' && F.ph !== 'circle') return false; const v = snW(); if (!v || K.near(v, x, y) > K.R() * 2.0) return false; tapSnitch(); return true; },
    glow(on) { F.glow = on; },
    goal(out) { if (!K.atGate()) return K.L(0, 0, 0, out); return F.ph === 'stop' ? snW(out) : null; },
    line: () => (K.atGate() ? null : T.s2go),
    travel: () => standTo(K),
    next() { if (!K.atGate()) { standTo(K); return true; } if (F.ph === 'wait') { start(); return true; } if (F.ph === 'stop') { tapSnitch(); return F.ph !== 'won'; } if (F.ph === 'circle') F.loops = 0; return F.ph !== 'won' && F.ph !== 'done'; },
    end() { closePanel(); },
    state: () => ({ s8: { ph: F.ph, taps: F.taps, won: F.won, framed: F.framed, snitch: !!(F.sn && F.sn.visible), lift: player.model ? +(player.model.position.y - player.pos.y).toFixed(2) : null, built: !!F.sn } }),
    dbg: Object.assign(K.dbg, { snitchW: () => (F.sn && F.sn.visible ? snW() : null) }),
  };
}
export const makeD = (K) => [step7(K), step8(K)];
