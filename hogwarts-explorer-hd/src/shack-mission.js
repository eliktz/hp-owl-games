// "סודות הצריף המצווח" (decisions brief): a long quest (owl hint ladder, checkpoints, never fails) on the "🦉 הרפתקאות גדולות"
// shelf. 1: find hidden things that only glow while Lumos is on within 3.5 m (L1 3 on the ground floor; L2 / L3 4 / 5, the
// extra ones upstairs; a checkpoint per thing); 2: "which board is loose?" (shack-mission-ui.js; 3 / 4 / 5 boards, 1 / 2 / 2
// rounds); 3: the loose panel lifts: walk into the secret tunnel and come out by the frozen willow, where Ron says well done.
// Pays 8 / 10 / 12 coins through the wallet (q.pay, once per real day; no per-step coins).
import { Mesh, PlaneGeometry, MeshBasicMaterial, Vector3, AdditiveBlending } from 'three';
import { SKM, SK, SK_PAY } from './shack-words.js';
import { SHACK_API, toShack, GROUND, UPPER, SK_QUEST } from './shack-rooms.js';
import { lumosOn } from './shack-light.js';
import { setOpen, onTunnel, goTunnel, HATCH } from './shack-tunnel.js';
import { canvasTex } from './hogsmeade-street-build.js';
import { knockPanel } from './shack-mission-ui.js';

// [id, floor, x, y, z, flat]
const THINGS = [['print', GROUND, 0.9, 0.02, -0.8, true], ['scarf', GROUND, -1.6, 0.6, 1.5, false], ['card', GROUND, -3.25, 1.0, -0.5, false], ['broom', UPPER, 1.2, 0.5, 2.3, false], ['photo', UPPER, 0.9, 0.85, -2.75, false]];
const EMO = { print: '👣', scarf: '🧣', card: '🐸', broom: '🧹', photo: '🖼️' };
const N_BY = { 1: 3, 2: 4, 3: 5 }, BOARDS = { 1: 3, 2: 4, 3: 5 }, ROUNDS = { 1: 1, 2: 2, 3: 2 }, SEE = 3.5, GET = 1.3;
export const SK_MISSION = {
  id: SK_QUEST, book: 'big', long: true, title: SKM.title, ico: '🏚️', col: '#3a4a7a', col2: '#c8b48a', helper: { ico: '🦉', name: 'הינשוף' },
  confetti: ['✨', '🏚️', '🦉', '🌙'], pic: [['🏚️', 0.5, 0.58, 60], ['💡', 0.22, 0.32, 30], ['🦉', 0.78, 0.32, 30]],
  intro: SKM.intro, steps: SKM.steps.map(s => ({ ...s })), pay: SK_PAY, payDaily: true, noStepPay: true,
  create: (ctx) => scene(ctx),
  art: (x, cx, cy) => { x.fillStyle = '#b8c0dc'; x.fillRect(cx - 120, cy - 150, 240, 290); x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '90px serif'; x.fillText('🏚️', cx, cy); x.font = '40px serif'; x.fillText('💡', cx - 70, cy - 90); x.fillText('🦉', cx + 70, cy - 90); x.restore(); },
  keep: (x, w, h) => { x.fillStyle = '#b8c0dc'; x.fillRect(0, 0, w, h); x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = Math.round(h * 0.5) + 'px serif'; x.fillText('🏚️', w / 2, h / 2); x.restore(); },
};
SK_MISSION.steps[0].spell = 'lumos';
const _v = new Vector3();
const G = () => window.__game;
function thingMesh(id, flat) {
  const t = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,230,150,.9)'); g.addColorStop(0.55, 'rgba(255,210,120,.35)'); g.addColorStop(1, 'rgba(255,210,120,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.font = '68px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(EMO[id], 64, 68); });
  const geo = new PlaneGeometry(0.62, 0.62); if (flat) geo.rotateX(-Math.PI / 2);
  const m = new Mesh(geo, new MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.name = 'sk-thing-' + id; m.frustumCulled = false; m.raycast = () => {}; m.userData.flat = flat;
  const halo = new Mesh(new PlaneGeometry(1.1, 1.1), new MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); halo.raycast = () => {}; if (flat) halo.geometry.rotateX(-Math.PI / 2); m.add(halo); m.userData.halo = halo;
  return m;
}
function scene(ctx) {
  const M = { things: [], N: 3, glow: false, round: 0, rounds: 1, counts: [], knocks: 0, pad: null, wrongs: 0, knockT: [], said: {}, done0: {}, tunnelled: false, T: 0 };
  const room = () => G().interiors.active;
  const R = () => { const r = SHACK_API.cur(); return r && !r.torn && room() === r.id ? r : null; };
  const say = (t, sec = 3.5) => ctx.say(t, '🦉 הינשוף', sec);
  const done = (i) => { if (M.done0[i] || ctx.step !== i) return; M.done0[i] = 1; ctx.done(i); };
  const found = () => M.things.filter(t => t.found).length;
  function setup(cp) { M.N = N_BY[ctx.level] || 3; const F = (cp && cp.found) || []; M.things = THINGS.slice(0, M.N).map(([id, rm, x, y, z, flat]) => ({ id, rm, x, y, z, flat, found: F.includes(id), mesh: null, a: 0 })); }
  function find(t, how) {
    if (t.found || ctx.step !== 0) return; t.found = true; t.how = how; ctx.poke(); ctx.checkpoint({ found: M.things.filter(q => q.found).map(q => q.id) });
    try { ctx.burst(t.x, (R() ? R().g.position.y : 0) + t.y + 0.2, t.z, 0xffd870, 14, 1.2, 0.7, 0.16, -0.4); window.HPFun.toast(EMO[t.id], SKM.things[t.id] + '  ' + found() + ' / ' + M.N, 1400); window.HPFun.sfx.tink && window.HPFun.sfx.tink(2); } catch { /* ok */ }
    if (found() >= M.N) { say(SKM.allFound); setTimeout(() => done(0), 1400); return; }
    say(SKM.found(found(), M.N), 2.4);
    if (!M.things.some(q => !q.found && q.rm === room())) setTimeout(() => { if (ctx.step === 0) say(room() === GROUND ? SKM.upMore : SKM.downMore); }, 2600);
  }
  function tickThings(dt) {
    const r = R(), lit = lumosOn(), p = G().player.pos;
    for (const t of M.things) {
      const here = r && t.rm === r.id && !t.found;
      if (here && (!t.mesh || t.mesh.parent !== r.g)) { t.mesh = thingMesh(t.id, t.flat); t.mesh.position.set(t.x, t.y, t.z); r.g.add(t.mesh); }
      if (!t.mesh) continue;
      if (!here) { t.mesh.visible = false; continue; }
      const d = Math.hypot(p.x - t.x, p.z - t.z), want = lit && d < SEE ? 1 : (M.glow ? 0.4 : 0);
      t.a += Math.sign(want - t.a) * Math.min(Math.abs(want - t.a), dt / 0.8);
      t.mesh.visible = t.a > 0.01; t.mesh.material.opacity = t.a; t.mesh.userData.halo.material.opacity = t.a * (0.5 + 0.2 * Math.sin(M.T * 3));
      if (!t.flat) t.mesh.quaternion.copy(G().camera.quaternion);
      if (lit && d < GET && t.a > 0.5) find(t, 'walk');
    }
  }
  // step 2: the knock puzzle
  function newRound() { const nb = BOARDS[ctx.level] || 3, pool = [1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, nb); M.knocks = pool.find(c => c >= 2 && c <= 4) || pool[0]; M.counts = pool; }
  function knock() {
    for (const h of M.knockT) clearTimeout(h); M.knockT = []; if (!M.pad) return; M.pad.reset(); const r = R(), y0 = r ? r.g.position.y : -200;
    for (let i = 0; i < M.knocks; i++) M.knockT.push(setTimeout(() => { if (!M.pad) return; M.pad.light(i); try { window.HPFun.say(_v.set(-1.5, y0 + 3.4, 0.4), SKM.knock, 0.6); window.HPFun.sfx.tink && window.HPFun.sfx.tink(1); } catch { /* ok */ } }, 600 + i * 750));
  }
  function padOpen() {
    if (M.pad || ctx.step !== 1) return; if (!M.counts.length) newRound();
    M.pad = knockPanel(M.counts, M.knocks, { onPick: (i) => pick(i), onAgain: () => { ctx.poke(); knock(); } }); if (M.glow) M.pad.glow(M.counts.indexOf(M.knocks)); knock();
  }
  function pick(i) {
    if (ctx.step !== 1 || !M.pad) return;
    if (M.counts[i] !== M.knocks) { M.wrongs++; M.pad.wiggle(i); ctx.wrong(); return; }
    M.pad.ok(i); ctx.poke(); M.round++; ctx.checkpoint({ round: M.round }); say(SKM.knockGood, 1.8);
    setTimeout(() => { if (M.pad) { M.pad.close(); M.pad = null; } if (M.round >= M.rounds) done(1); else { newRound(); padOpen(); } }, 1100);
  }
  function toRoom(rm) { if (room() !== GROUND && room() !== UPPER) setTimeout(() => toShack(rm || GROUND, null, 'quest'), 500); }
  function openHatch() { setOpen(true, false); onTunnel(() => { if (ctx.step !== 2 || M.tunnelled) return; M.tunnelled = true; setOpen(true, true); ctx.say(SK.ronFound, '🧑 ' + SK.ron, 3.5); setTimeout(() => done(2), 2600); }); }
  return {
    begin(step, resumed, cp) {
      M.rounds = ROUNDS[ctx.level] || 1;
      if (step === 0 || !M.things.length) setup(step === 0 ? cp : { found: THINGS.slice(0, N_BY[ctx.level] || 3).map(t => t[0]) });
      if (step === 1) { M.round = (cp && cp.round) || 0; newRound(); }
      M.glow = false; toRoom(GROUND);
      if (step === 0 && !M.said.tip) { M.said.tip = 1; setTimeout(() => { if (ctx.step === 0) say(SK.lumosTip, 2.6); }, 1500); }
      if (step === 2) { openHatch(); say(SK.hatch); }
    },
    update(dt, step, busy) {
      M.T += dt; if (step === 0) tickThings(dt);
      if (busy) return;
      if (step === 1 && !M.pad && room() === GROUND) padOpen();
      if (step === 1 && M.pad && room() !== GROUND) { M.pad.close(); M.pad = null; }
    },
    goal(step, out) {
      const r = R(), y = r ? r.g.position.y : -200;
      if (step === 0) { const t = M.things.find(q => !q.found && q.rm === room()); if (t) return out.set(t.x, y + t.y + 0.2, t.z); if (room() === GROUND) return out.set(3.0, y + 1, 1.9); if (room() === UPPER) return out.set(2.6, y + 1, -1.6); return null; }
      if (step === 2 && room() === GROUND) return out.set(HATCH.x, y + 0.3, HATCH.z);
      return null;
    },
    tap(x, y, step) {
      if (step !== 0) return false; const r = R(); if (!r) return false; const rad = Math.max(46, Math.min(innerWidth, innerHeight) * 0.08) * 1.6;
      for (const t of M.things) { if (t.found || t.rm !== r.id || t.a < 0.3) continue; const s = ctx.screen(_v.set(t.x, r.g.position.y + t.y, t.z)); if (s.on && Math.hypot(s.x - x, s.y - y) < rad) { find(t, 'tap'); return true; } }
      return false;
    },
    glow(step, on) { M.glow = !!on; if (step === 1 && M.pad) M.pad.glow(on ? M.counts.indexOf(M.knocks) : -1); },
    together(step) {
      if (step === 0) { for (const t of M.things) t.found = true; ctx.checkpoint({ found: M.things.map(q => q.id) }); setTimeout(() => done(0), 600); }
      else if (step === 1) { if (M.pad) { M.pad.close(); M.pad = null; } setTimeout(() => done(1), 600); }
      else if (step === 2) { openHatch(); if (room() === GROUND || room() === UPPER) goTunnel('together'); }
    },
    hintText: () => null,
    lineText: (step) => (step === 0 ? SKM.steps[0].line + ' ' + found() + '/' + M.N : null),
    end() { for (const h of M.knockT) clearTimeout(h); if (M.pad) { M.pad.close(); M.pad = null; } for (const t of M.things) if (t.mesh && t.mesh.parent) t.mesh.parent.remove(t.mesh); onTunnel(null); },
    state: () => ({ sk: { N: M.N, found: found(), things: M.things.map(t => ({ id: t.id, rm: t.rm, found: t.found, how: t.how || null, a: +t.a.toFixed(2) })), round: M.round, rounds: M.rounds, counts: M.counts.slice(), knocks: M.knocks, pad: !!M.pad, wrongs: M.wrongs, tunnelled: M.tunnelled, room: room() } }),
  };
}
