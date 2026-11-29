// "עוזרים לפרד וג'ורג'" (briefs/2026-11-29-weasleys-decisions.md): a long quest (owl ladder, checkpoints, no fail) on the
// "🦉 הרפתקאות גדולות" shelf; George offers it in the shop too. Four steps: 1 find the fluffy pets that ran off (in the shop and
// on the High Street; the high ones by a tap or Accio), 2 bring them to the basket (found pets hop after Harry; a checkpoint per
// pet), 3 the price tags (weasley-mission-ui.js), 4 the twins say thank you with a little show. Levels 1 / 2 / 3: 3 / 4 / 5 pets
// and harder sums. Pays 8 / 10 / 12 coins through the wallet (q.pay, once per real day; no per-step coins).
import { InstancedMesh, Object3D, Vector3, Color } from 'three';
import { FLOOR_Y } from './rooms.js';
import { enterShop, SHOP_API } from './hogsmeade-shop.js';
import { WZM, WZ_PAY, WZ } from './weasley-words.js';
import { WZF } from './weasley-front.js';
import { petMesh } from './weasley-items2.js';
import { pair, TWINS } from './weasley-twins.js';
import { priceTags, tagRows } from './weasley-mission-ui.js';

const SHOP = 'b3weasley', STREET = 'b3hogsmeade', BASKET = { x: -2.6, z: 1.8 }, WDOOR = { x: WZF.door.x, z: 11.4 };
// [id, room, x, y, z, high]
const PETS = [['p1', SHOP, -0.9, 0, -1.2, false], ['p2', SHOP, 3.12, 3.32, 1.6, true], ['s1', STREET, -2.2, 0, 11.3, false], ['s2', STREET, 1.535, 2.55, 12.35, true], ['s3', STREET, 4.5, 0, 9.4, false]];
const N_BY = { 1: 3, 2: 4, 3: 5 };
export const WZ_MISSION = {
  id: 'weasley-help', book: 'big', long: true, title: WZM.title, ico: '💗', col: '#7a2a5a', col2: '#f0a060', helper: { ico: '🧡', name: WZ.twins },
  confetti: ['💗', '🎉', '✨', '🧡'], pic: [['💗', 0.5, 0.58, 60], ['🎩', 0.22, 0.32, 30], ['🏷️', 0.78, 0.32, 30]],
  intro: WZM.intro, steps: WZM.steps.map(s => ({ ...s })), pay: WZ_PAY, payDaily: true, noStepPay: true,
  create: (ctx) => scene(ctx),
  art: (x, cx, cy) => { x.fillStyle = '#f6c8a0'; x.fillRect(cx - 120, cy - 150, 240, 290); x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '90px serif'; x.fillText('💗', cx, cy); x.font = '40px serif'; x.fillText('🎩', cx - 70, cy - 90); x.fillText('🏷️', cx + 70, cy - 90); x.restore(); },
  keep: (x, w, h) => { x.fillStyle = '#f6c8a0'; x.fillRect(0, 0, w, h); x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = Math.round(h * 0.5) + 'px serif'; x.fillText('💗', w / 2, h / 2); x.restore(); },
};
WZ_MISSION.steps[0].spell = 'accio';
const _o = new Object3D(), _v = new Vector3(), _c = new Color();
const G = () => window.__game;

function scene(ctx) {
  const { interiors, player } = ctx;
  const M = { pets: [], N: 3, im: null, glow: false, T: 0, tags: null, rows: null, solved: null, shown: false, enterT: 0, said: {}, done0: {}, targets: [], thanked: false, wrongs: 0 };
  const room = () => interiors.active;
  const Y = () => (interiors.room && interiors.room.group ? interiors.room.group.position.y : FLOOR_Y);
  const say = (t, sec = 3.5) => ctx.say(t, '🧡 ' + WZ.twins, sec);
  const done = (i) => { if (M.done0[i] || ctx.step !== i) return; M.done0[i] = 1; ctx.done(i); };
  const fi = () => { try { return G().freecast._internal; } catch { return null; } };
  function build() {
    if (M.im) return; const pm = petMesh(); M.im = new InstancedMesh(pm.geometry, pm.material, 5); M.im.name = 'wz-mission-pets'; M.im.frustumCulled = false; M.im.raycast = () => {};
    for (let i = 0; i < 5; i++) M.im.setColorAt(i, _c.setHex(i % 2 ? 0xc8a0ff : 0xffffff)); ctx.scene.add(M.im);
  }
  function setup(cp) {
    M.N = N_BY[ctx.level] || 3; const F = (cp && cp.found) || [], B = (cp && cp.basket) || 0;
    M.pets = PETS.slice(0, M.N).map(([id, rm, x, y, z, high], i) => ({ id, rm, x, y, z, high, found: F.includes(id), inB: false, fx: x, fz: z, k: i }));
    M.pets.filter(p => p.found).slice(0, B).forEach(p => { p.inB = true; });
    build(); M.im.count = M.N;
    const FI = fi(); if (FI && Array.isArray(FI.TARGETS) && !M.targets.length) for (const p of M.pets) { const t = { id: 'wz-pet-' + p.id, spells: ['accio'], overhead: true, at: (o) => o.set(p.x, Y() + p.y + 0.2, p.z), ok: () => ctx.step === 0 && !p.found && room() === p.rm, cast: (k) => { if (k === 'accio') find(p, 'accio'); } }; FI.TARGETS.push(t); M.targets.push(t); }
  }
  function dropTargets() { const FI = fi(); if (FI && Array.isArray(FI.TARGETS)) for (const t of M.targets) { const i = FI.TARGETS.indexOf(t); if (i >= 0) FI.TARGETS.splice(i, 1); } M.targets.length = 0; }
  const found = () => M.pets.filter(p => p.found).length, inB = () => M.pets.filter(p => p.inB).length;
  function find(p, how) {
    if (p.found || ctx.step !== 0) return; p.found = true; p.how = how; ctx.poke(); ctx.checkpoint({ found: M.pets.filter(q => q.found).map(q => q.id) });
    try { ctx.burst(p.x, Y() + p.y + 0.3, p.z, 0xff8ac0, 14, 1.2, 0.7, 0.16, -0.4); window.HPFun.toast('💗', found() + ' / ' + M.N, 900); window.HPFun.sfx.tink && window.HPFun.sfx.tink(2); } catch { /* ok */ }
    if (found() >= M.N) { say(WZM.allFound); setTimeout(() => done(0), 1200); return; }
    say(WZM.found(found(), M.N), 2.4);
    if (!M.pets.some(q => !q.found && q.rm === room())) setTimeout(() => { if (ctx.step === 0) say(room() === SHOP ? WZM.toStreet : WZM.toShop); }, 2600);
  }
  // per frame: the pets (unfound sit in their spot with a little bounce; found ones hop after Harry in a line; in the basket they nest)
  function tickPets(dt) {
    if (!M.im) return; M.T += dt; const P = player.pos, yaw = player.model ? player.model.rotation.y : player.yaw; let line = 0;
    M.pets.forEach((p, i) => {
      let vis = false, x = p.x, y = p.y, z = p.z, s = 1;
      if (p.inB) { vis = room() === SHOP; x = BASKET.x + Math.cos(i * 2.1) * 0.14; z = BASKET.z + Math.sin(i * 2.1) * 0.14; y = 0.2 + (i % 2) * 0.08; }
      else if (p.found) { vis = true; line++; const tx = P.x - Math.sin(yaw) * (0.6 + line * 0.45), tz = P.z - Math.cos(yaw) * (0.6 + line * 0.45); if (Math.hypot(tx - p.fx, tz - p.fz) > 8) { p.fx = tx; p.fz = tz; } p.fx += (tx - p.fx) * Math.min(1, dt * 3); p.fz += (tz - p.fz) * Math.min(1, dt * 3); x = p.fx; z = p.fz; y = (P.y - Y()) + Math.abs(Math.sin(M.T * 8 + i)) * 0.15; }
      else { vis = room() === p.rm; y = p.y + Math.abs(Math.sin(M.T * 3 + i)) * 0.06; s = M.glow ? 1.25 + Math.sin(M.T * 5) * 0.12 : 1; }
      _o.position.set(x, Y() + y + 0.16, z); _o.rotation.set(0, M.T * (p.found ? 0 : 0.6) + i, 0); _o.scale.setScalar(vis ? s : 0.0001); _o.updateMatrix(); M.im.setMatrixAt(i, _o.matrix);
    });
    M.im.instanceMatrix.needsUpdate = true;
  }
  // in and out of the shop while the quest runs (the street's own doors are off during a quest)
  function doors(dt) {
    M.enterT -= dt; if (M.enterT > 0) return;
    if (room() === STREET && Math.hypot(player.pos.x - WDOOR.x, player.pos.z - WDOOR.z) < 0.9) { M.enterT = 3; enterShop('weasley', { ...WZF.door }, true); }
  }
  function toShop() { if (room() !== SHOP && room() !== STREET) { M.enterT = 3; enterShop('weasley', { ...WZF.door }, true); } }
  function tagsOpen() {
    if (M.tags || ctx.step !== 2) return; M.rows = M.rows || tagRows(ctx.level); M.solved = M.solved || M.rows.map(() => false);
    M.tags = priceTags(M.rows, M.solved, { onPick: (i, v) => pick(i, v) }); if (M.glow) M.tags.glow(true); say(WZM.tagAsk, 2.6);
  }
  function pick(i, v) {
    if (ctx.step !== 2 || !M.tags) return; const c = M.solved.findIndex(x => !x); if (i !== c) return;
    if (v !== M.rows[i].ans) { M.wrongs++; M.tags.wiggle(i, v); ctx.wrong(); return; }
    M.tags.solve(i); ctx.poke(); ctx.checkpoint({ tags: M.solved.filter(Boolean).length }); say(WZM.tagGood, 1.6); try { window.HPFun.sfx.tink && window.HPFun.sfx.tink(2); } catch { /* ok */ }
    if (M.solved.every(Boolean)) { setTimeout(() => { if (M.tags) { M.tags.close(); M.tags = null; } done(2); }, 900); } else if (M.glow) M.tags.glow(true);
  }
  function thanks() {
    if (M.thanked || ctx.step !== 3) return; M.thanked = true; const R = SHOP_API.cur();
    if (R && R.twins) pair(R, [WZM.thanksF, WZM.thanksG]);
    try { const t = TWINS.fred; for (let k = 0; k < 4; k++) setTimeout(() => ctx.burst(t.x - 0.6, Y() + 2.6, t.z - 0.6, [0xffd76a, 0xff8ac0, 0x9ad0ff, 0xb88aff][k], 18, 1.4, 0.9, 0.18, -0.6), k * 600); window.HPFun.confetti(WZ_MISSION.confetti, 20); } catch { /* ok */ }
    setTimeout(() => done(3), 3200);
  }
  const twinNear = () => room() === SHOP && Math.hypot(player.pos.x - 0.85, player.pos.z - 0.15) < 1.4;
  return {
    begin(step, resumed, cp) {
      if (step === 0 || !M.pets.length) setup(step === 0 ? cp : { found: PETS.slice(0, N_BY[ctx.level] || 3).map(p => p[0]), basket: step >= 2 ? 9 : (cp && cp.basket) || 0 });
      if (step >= 2) M.pets.forEach(p => { p.found = true; p.inB = true; });
      toShop(); M.glow = false;
      if (step === 2) setTimeout(() => tagsOpen(), 900);
      if (step === 1) say(WZM.steps[1].line);
    },
    update(dt, step, busy) {
      tickPets(dt); if (busy) return; doors(dt);
      if (step === 1 && room() === SHOP && Math.hypot(player.pos.x - BASKET.x, player.pos.z - BASKET.z) < 1.5) {
        const p = M.pets.find(q => q.found && !q.inB); M.bT = (M.bT || 0) + dt;
        if (p && M.bT > 0.5) { M.bT = 0; p.inB = true; ctx.poke(); ctx.checkpoint({ found: M.pets.map(q => q.id), basket: inB() }); try { ctx.burst(BASKET.x, Y() + 0.5, BASKET.z, 0xff8ac0, 10, 0.9, 0.6, 0.14, -0.4); window.HPFun.toast('🧺', WZM.inBasket(inB(), M.N), 900); } catch { /* ok */ }
          if (inB() >= M.N) { say(WZM.allIn); setTimeout(() => done(1), 1200); } }
      }
      if (step === 2 && !M.tags && room() === SHOP) tagsOpen();
      if (step === 3 && twinNear()) thanks();
    },
    goal(step, out) {
      if (step === 0) { const p = M.pets.find(q => !q.found && q.rm === room()); if (p) return out.set(p.x, Y() + p.y + 0.3, p.z); if (room() === SHOP) return out.set(-1.8, Y() + 1, -2.8); return out.set(WDOOR.x, Y() + 1, WDOOR.z); }
      if (step === 1) return room() === SHOP ? out.set(BASKET.x, Y() + 0.5, BASKET.z) : out.set(WDOOR.x, Y() + 1, WDOOR.z);
      if (step === 3) return room() === SHOP ? out.set(0.85, Y() + 1, 0.15) : out.set(WDOOR.x, Y() + 1, WDOOR.z);
      return null;
    },
    tap(x, y, step) {
      const R = Math.max(46, Math.min(innerWidth, innerHeight) * 0.08) * 1.6;
      if (step === 0) { let best = null, bd = R; for (const p of M.pets) { if (p.found || p.rm !== room()) continue; if (Math.hypot(p.x - player.pos.x, p.z - player.pos.z) > (p.high ? 12 : 9)) continue; const s = ctx.screen(_v.set(p.x, Y() + p.y + 0.2, p.z)); if (!s.on) continue; const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = p; } } if (best) find(best, 'tap'); return !!best; }
      if (step === 3 && room() === SHOP) { for (const k of ['fred', 'george']) { const t = TWINS[k], s = ctx.screen(_v.set(t.x, Y() + 1.5, t.z)); if (s.on && Math.hypot(s.x - x, s.y - y) < R) { thanks(); return true; } } }
      return false;
    },
    glow(step, on) { M.glow = !!on; if (step === 2 && M.tags) M.tags.glow(on); },
    together(step) {
      if (step === 0) { for (const p of M.pets) if (!p.found) { p.found = true; } ctx.checkpoint({ found: M.pets.map(q => q.id) }); setTimeout(() => done(0), 600); }
      else if (step === 1) { for (const p of M.pets) { p.found = true; p.inB = true; } setTimeout(() => done(1), 600); }
      else if (step === 2) { if (!M.tags) tagsOpen(); if (M.tags) M.solved.forEach((s, i) => { if (!s) M.tags.solve(i); }); setTimeout(() => { if (M.tags) { M.tags.close(); M.tags = null; } done(2); }, 900); }
      else if (step === 3) thanks();
    },
    hintText: () => null,
    lineText: (step) => (step === 0 ? WZM.steps[0].line + ' ' + found() + '/' + M.N : step === 1 ? WZM.steps[1].line + ' ' + inB() + '/' + M.N : null),
    end() { dropTargets(); if (M.tags) { M.tags.close(); M.tags = null; } if (M.im) { ctx.scene.remove(M.im); M.im = null; } },
    state: () => ({ wz: { N: M.N, found: found(), basket: inB(), pets: M.pets.map(p => ({ id: p.id, rm: p.rm, found: p.found, inB: p.inB, how: p.how || null, high: p.high })), tags: M.solved ? M.solved.filter(Boolean).length : 0, rows: M.rows ? M.rows.map(r => r.a + r.op + r.b + '=' + r.ans) : null, wrongs: M.wrongs, thanked: M.thanked, room: room() } }),
  };
}
// George offers the mission (free play, in the shop): the quest's own intro card is the yes
export function offerMission() {
  try { const A = G().adventures; if (!A || A.state().quest) return false; return !!A.start(WZ_MISSION.id); } catch { return false; }
}
window.__wzMission = { offer: offerMission };
