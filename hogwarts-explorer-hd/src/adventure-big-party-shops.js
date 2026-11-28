// "מסיבת הפתעה להרמיוני", steps 6 and 7: Zonko's memory game (the toys play a sequence; repeat it on the toy pad; a slip
// replays it slowly; two rounds; the prize is the trick wand that makes flowers), then the Three Broomsticks: carry mugs to
// the right tables (a wrong table: the mug slides back to Harry), and the cake is packed. Free play in both shops is off.
import { Vector3, Object3D } from 'three';
import { SHOP_API, enterShop } from './hogsmeade-shop.js';
import { HM_API } from './hogsmeade-street.js';
import { ROSMERTA } from './hogsmeade-broom.js';
import { toyPad, closePanel, panelKind } from './adventure-big-party-ui.js';
import { buildMugs, buildMarks } from './adventure-big-party-build.js';

const SEQ = { 1: 3, 2: 4, 3: 5 }, NMUG = { 1: 2, 2: 3, 3: 4 };
const TOYS = [{ k: 'ball', e: '⚽', name: 'כדור' }, { k: 'top', e: '🌀', name: 'סביבון' }, { k: 'box', e: '🎁', name: 'קופסה' }, { k: 'popper', e: '🎉', name: 'זיקוק' }];
const SELLER = '🎩 המוכר', ROS = '☕ ' + ROSMERTA;
const TABLES = { fire: { x: -3.2, z: 2.4, name: 'השולחן ליד האש' }, door: { x: 0.4, z: -2.4, name: 'השולחן המשובץ ליד הדלת' }, candle: { x: 1.6, z: 0.0, name: 'השולחן עם הנר' }, flowers: { x: -2.6, z: -1.95, name: 'השולחן עם הפרחים' } };
const ZDOOR = { x: -2.6, z: -3.5 }, BDOOR = { x: 3.4, z: -4.5 }, TOP = 0.79;
const _o = new Object3D();

export function makeShops(K) {
  const { ctx, player, interiors } = K;
  const Z = { pad: null, seq: [], i: 0, round: 0, mode: 'idle', t: 0, k: 0, slow: false, room: null, glow: false, won: false, wrongs: 0 };
  const M = { order: [], got: 0, N: 2, room: null, mugs: null, marks: null, fly: null, glow: false, going: false, wrongs: 0, framed: false };
  const shopR = (id) => { const R = SHOP_API.cur(); return R && interiors.active === id && R.def.id === id && !R.torn ? R : null; };
  const doors = () => { try { return HM_API.state().doors || {}; } catch { return {}; } };
  function playToy(k) { const R = shopR('b3zonko'), o = R && R.toys && R.toys.list[k]; if (o) { o.playing = true; o.t = 0; } try { window.HPFun.sfx.tink(2 + TOYS.findIndex(t => t.k === k)); } catch { /* ok */ } }
  // ---- Zonko's ----
  function newSeq() { const n = SEQ[K.lv()] || 3, s = []; while (s.length < n) { const k = TOYS[Math.floor(Math.random() * TOYS.length)].k; if (s[s.length - 1] !== k) s.push(k); } Z.seq = s; }
  function show(slow) { Z.mode = 'show'; Z.t = -0.8; Z.k = 0; Z.slow = !!slow; Z.i = 0; if (Z.pad) { Z.pad.lock(true); Z.pad.info(slow ? 'צופים שוב, לאט 🐢' : 'תסתכל טוב! 👀'); } }
  function openPad() {
    Z.pad = toyPad(TOYS, { onTap: tapToy });
    if (!Z.seq.length) newSeq();
    K.ctx.say('משחק! תזכור איך הצעצועים משחקים, ותעשה אותו דבר 🎁', SELLER, 4);
    show(false); Z.t = -2.5;
  }
  function tapToy(k) {
    if (Z.mode !== 'input' || ctx.step !== 5) return;
    Z.pad.light(k, true); setTimeout(() => Z.pad && Z.pad.light(k, false), 350); playToy(k); ctx.poke();
    if (k !== Z.seq[Z.i]) { Z.wrongs++; ctx.wrong('כמעט! נצפה שוב, לאט 🐢'); setTimeout(() => { if (Z.pad && ctx.step === 5) show(true); }, 1600); Z.mode = 'wait'; return; }
    Z.i++; if (Z.pad) Z.pad.glow(null, false);
    if (Z.i < Z.seq.length) { if (Z.glow) Z.pad.glow(Z.seq[Z.i], true); return; }
    Z.round++; ctx.checkpoint({ round: Z.round }); Z.mode = 'wait';
    if (Z.round >= 2) { Z.won = true; K.ctx.say('ניצחת! הפרס: שרביט התעלולים! 🪄', SELLER, 4); setTimeout(() => { playToy('wand'); closePanel(); Z.pad = null; }, 1200); setTimeout(() => K.done(5), 4200); return; }
    K.ctx.say('כל הכבוד! עוד סיבוב אחד 🎁', SELLER, 3); newSeq(); setTimeout(() => { if (Z.pad && ctx.step === 5) show(false); }, 1800);
  }
  function zonkoTick(dt) {
    if (!shopR('b3zonko')) { if (Z.pad) { closePanel(); Z.pad = null; } Z.room = null; return; }
    if (Z.room !== interiors.room) { Z.room = interiors.room; if (!Z.won) setTimeout(() => { if (K.active && ctx.step === 5 && !Z.pad && shopR('b3zonko')) { K.frame(0.6, 0.4, { pitch: 0.5, dist: 3.2 }); openPad(); } }, 900); }
    if (Z.mode !== 'show' || !Z.pad) return;
    Z.t += dt; const gap = Z.slow ? 1.7 : 1.1;
    if (Z.t >= 0 && Z.k < Z.seq.length && Z.t >= Z.k * gap) { const k = Z.seq[Z.k]; Z.pad.light(k, true); playToy(k); setTimeout(() => Z.pad && Z.pad.light(k, false), gap * 600); Z.k++; }
    if (Z.k >= Z.seq.length && Z.t > Z.k * gap + 0.3) { Z.mode = 'input'; Z.i = 0; Z.pad.lock(false); Z.pad.info('עכשיו אתה! ' + Z.seq.length + ' צעצועים'); if (Z.glow) Z.pad.glow(Z.seq[0], true); }
  }
  // ---- the Three Broomsticks ----
  const tableW = (id, out = new Vector3()) => out.set(TABLES[id].x, K.Y() + TOP + 0.1, TABLES[id].z);
  const handW = (out) => out.set(player.pos.x + Math.sin(player.yaw) * 0.4, K.Y() + 1.05, player.pos.z + Math.cos(player.yaw) * 0.4);
  function sayOrder() { const id = M.order[M.got]; if (id) K.ctx.say('ספל ל' + TABLES[id].name.slice(1) + ', בבקשה!', ROS, 4); }
  function dropMugs() { for (const o of [M.mugs, M.marks]) if (o && o.parent) o.parent.remove(o); M.mugs = null; M.marks = null; M.room = null; }
  function broomTick(dt) {
    if (!shopR('b3broom') || ctx.step !== 6) { if (M.room) dropMugs(); return; }
    if (M.room !== interiors.room) {
      dropMugs(); M.room = interiors.room; const g = M.room.group;
      M.marks = buildMarks({ fire: [TABLES.fire.x, TABLES.fire.z], door: [TABLES.door.x, TABLES.door.z], candle: [TABLES.candle.x, TABLES.candle.z], flowers: [TABLES.flowers.x, TABLES.flowers.z] }); g.add(M.marks);
      M.mugs = buildMugs(5); g.add(M.mugs);
      player.yaw = Math.PI; player.teleport(1.2, 1.4);
      try { const C = player.cam; C.yaw = 0.25; C.pitch = K.phone() ? 0.75 : 0.62; C.dist = K.phone() ? 4.6 : 4.4; C.userControlled = false; C.idle = 0; } catch { /* ok */ }
      setTimeout(() => { if (K.active && ctx.step === 6) { K.ctx.say('תעזור לי עם הספלים, ואארוז לכם עוגה 🎂', ROS, 3.5); setTimeout(sayOrder, 3200); } }, 600);
    }
    // instances: 0 = the mug Harry carries (or the flying one), 1.. = delivered
    const Y = K.Y(); let n = 0;
    if (M.got < M.N) {
      handW(K.v1);
      if (M.fly) { const f = M.fly; f.t += dt; const u = Math.min(1, f.t / 0.6), a = f.back && u >= 1 ? null : f;
        const from = f.phase === 1 ? f.to : K.v1, to = f.phase === 1 ? K.v1 : f.to, e = u * u * (3 - 2 * u);
        _o.position.set(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e + Math.sin(u * Math.PI) * 0.5 - Y, from.z + (to.z - from.z) * e);
        if (u >= 1) { if (f.back && f.phase === 0) { f.phase = 1; f.t = 0; } else { M.fly = null; if (!f.back) arrive(f.id); } } void a;
      } else _o.position.set(K.v1.x, K.v1.y - Y, K.v1.z);
      _o.rotation.set(0, 0, 0); _o.updateMatrix(); M.mugs.setMatrixAt(n++, _o.matrix);
    }
    for (let i = 0; i < M.got; i++) { const t = TABLES[M.order[i]]; _o.position.set(t.x + 0.15, TOP, t.z + 0.1); _o.updateMatrix(); M.mugs.setMatrixAt(n++, _o.matrix); }
    M.mugs.count = n; M.mugs.instanceMatrix.needsUpdate = true;
    if (M.glow && M.order[M.got] && Math.random() < dt * 5) { tableW(M.order[M.got], K.v2); ctx.emit(K.v2.x + (Math.random() - 0.5) * 0.8, K.v2.y, K.v2.z + (Math.random() - 0.5) * 0.8, 0, 0.3, 0, 0.8, 0.2, 0xffe07a, 0); }
  }
  function serve(id) {
    if (M.fly || M.got >= M.N) return;
    const right = id === M.order[M.got]; ctx.poke();
    M.fly = { id, to: tableW(id, new Vector3()).setY(K.Y() + TOP), t: 0, phase: 0, back: !right };
    if (!right) { M.wrongs++; ctx.wrong('כמעט! זה לא השולחן הזה. נסה שוב!'); setTimeout(sayOrder, 2600); }
  }
  function arrive() {
    M.got++; ctx.checkpoint({ got: M.got }); try { window.HPFun.sfx.tink(3); window.HPFun.toast('☕', M.got + ' / ' + M.N, 900); } catch { /* ok */ }
    if (M.got >= M.N) { K.ctx.say('תודה, הארי! הנה העוגה, ארוזה יפה 🎂', ROS, 4); try { window.HPFun.confetti(['🎂', '✨'], 10); } catch { /* ok */ } setTimeout(() => K.done(6), 2600); }
    else { K.ctx.say('תודה! 😊', ROS, 1.6); setTimeout(sayOrder, 1500); }
  }
  // the street between the shops
  function streetTo(key, pass) {
    if (!K.inRoom('b3hogsmeade') || M.going) return;
    const d = doors()[key]; if (!d) return;
    if (pass || Math.hypot(player.pos.x - d.x, player.pos.z - d.z) < 1.6) { M.going = true; K.say('שלושת המטאטאים! נכנסים ☕', 2.5); setTimeout(() => { enterShop(key, { x: d.x, z: d.z }, true); setTimeout(() => { M.going = false; }, 3000); }, 900); }
  }
  return {
    steps: [5, 6],
    tick(dt, step) { try { if (K.active && ctx.step === 5 && step === 5) zonkoTick(dt); if (K.active) broomTick(dt); if (K.active && ctx.step === 6) streetTo('broomsticks', false); } catch (e) { if (!Z.err) { Z.err = 1; console.warn('[big-party] shops tick -', e && e.message || e); } } },
    begin(step, resumed, cp) {
      if (step === 5) { Z.round = cp ? Math.min(1, cp.round | 0) : 0; Z.won = false; Z.seq = []; Z.mode = 'idle'; Z.room = null; Z.glow = false;
        if (!K.inRoom('b3zonko')) { const d = doors().zonko || { x: 12.7, z: 5.35 }; setTimeout(() => { if (K.active && ctx.step === 5 && !K.inRoom('b3zonko')) enterShop('zonko', { x: d.x, z: d.z }, true); }, 600); } }
      if (step === 6) { M.N = NMUG[K.lv()] || 2; M.got = cp ? Math.min(M.N - 1, cp.got | 0) : 0; M.fly = null; M.going = false; M.glow = false;
        if (!M.order.length || resumed) M.order = Object.keys(TABLES).sort(() => Math.random() - 0.5).slice(0, M.N);
        if (K.inRoom('b3zonko')) K.say('עכשיו לשלושת המטאטאים! צא לרחוב ☕', 3.5);
        else if (!K.inRoom('b3hogsmeade') && !K.inRoom('b3broom')) { const d = doors().broomsticks || { x: 18, z: 10.6 }; setTimeout(() => { if (K.active && ctx.step === 6) enterShop('broomsticks', { x: d.x, z: d.z }, true); }, 600); } }
    },
    goal(step, out) {
      if (step === 5) { if (K.inRoom('b3zonko')) return null; const d = doors().zonko; return K.inRoom('b3hogsmeade') && d ? out.set(d.x, K.Y(), d.z) : null; }
      if (step === 6) {
        if (K.inRoom('b3zonko')) return out.set(ZDOOR.x, K.Y(), ZDOOR.z + 0.4);
        if (K.inRoom('b3hogsmeade')) { const d = doors().broomsticks; return d ? out.set(d.x, K.Y(), d.z) : null; }
        if (K.inRoom('b3broom') && M.order[M.got]) return tableW(M.order[M.got], out).setY(K.Y() + 0.4);
      }
      return null;
    },
    tap(step, x, y) {
      if (step === 6 && K.inRoom('b3hogsmeade')) { const r = HM_API.shopRect('broomsticks'); if (r && x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) { streetTo('broomsticks', true); return true; } return false; }
      if (step !== 6 || !M.room || M.got >= M.N) return false;
      let best = null, bd = K.R() * 2.4; for (const id in TABLES) { const d = K.near(tableW(id, K.v2), x, y); if (d < bd) { bd = d; best = id; } }
      if (best) { serve(best); return true; }
      return false;
    },
    lineText(step) { if (step === 5 && !K.inRoom('b3zonko')) return 'לך לחנות התעלולים של זונקו 🎁'; if (step === 6 && !K.inRoom('b3broom')) return 'לך לשלושת המטאטאים ☕'; return null; },
    glow(step, on) { if (step === 5) { Z.glow = !!on; if (Z.pad && Z.mode === 'input') Z.pad.glow(on ? Z.seq[Z.i] : null, on); } if (step === 6) M.glow = !!on; },
    together(step, fast) {
      if (fast) { if (step === 5) { closePanel(); Z.pad = null; } K.done(step); return; }
      if (step === 5) { const go = () => { if (!K.active || ctx.step !== 5) return; if (Z.mode === 'input' && Z.pad) tapToy(Z.seq[Z.i]); setTimeout(go, 800); }; K.soon(() => !!Z.pad, go); }
      if (step === 6) { if (!K.inRoom('b3broom')) enterShop('broomsticks', doors().broomsticks || null, true); const go = () => { if (!K.active || ctx.step !== 6) return; if (M.room && !M.fly) serve(M.order[M.got]); setTimeout(go, 1500); }; K.soon(() => !!M.room, () => setTimeout(go, 1500)); }
    },
    end() { if (panelKind() === 'toys') closePanel(); Z.pad = null; dropMugs(); M.order = []; },
    state() { return { zonko: { round: Z.round, mode: Z.mode, seq: Z.seq.slice(), i: Z.i, won: Z.won, wrongs: Z.wrongs, panel: panelKind() }, broom: { order: M.order.slice(), got: M.got, N: M.N, fly: !!M.fly, mugs: M.mugs ? M.mugs.count : 0, wrongs: M.wrongs } }; },
    dbg: Object.assign(K.dbg, { pad: () => Z.pad, tableW: (id) => (M.room ? tableW(id) : null), tables: () => Object.keys(TABLES) }),
  };
}
