// "הינשופה האבודה", step 7: in the Three Broomsticks, choose the envelope whose seal matches the tower's sign among look-alikes
// (panel; a wrong one wiggles), tie it (tap), and Hedwig flies out towards the window; then the tower: she glides down from
// the night sky onto her perch and hoots; Hermione cheers; confetti; the keepsake "הנוצה של הדוויג" on the book card.
import { Vector3 } from 'three';
import { T } from './adventure-big-owl-words.js';
import { buildOwl, buildInnProps, buildTowerProps, PERCH_TOP } from './adventure-big-owl-build.js';
import { enterShop } from './hogsmeade-shop.js';
import { HM_API } from './hogsmeade-street.js';
import { envPanel } from './adventure-big-owl-ui.js';
import { closePanel, panelKind } from './adventure-big-party-ui.js';

const KINDS = { 1: ['tower', 'tree', 'moon'], 2: ['tower', 'towerNoStar', 'house', 'tree'], 3: ['tower', 'towerNoStar', 'twoTowers', 'towerFlag', 'house', 'starOnly'] };
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const STOOL = { x: -4.55, z: 1.75 }, WIN = { x: 0.8, y: 2.0, z: -4.3 }, PERCH = { x: -2.6, z: -2.4 }, BEAM = { x: -1.0, y: 3.2, z: -7.5, w: 4.0 };

export function makeFinale(K) {
  const { ctx, interiors, player } = K;
  const F = { ph: 'pick', lay: [], g: null, owl: null, p: null, t: 0, fly: null, glow: false, wrongs: 0, won: false, flyT: -1 };
  const save = () => K.cp({ ph: F.ph, lay: F.lay });
  const owlW = (o = new Vector3()) => (F.owl ? o.copy(F.owl.position).setY(K.Y() + F.owl.position.y + 0.3) : K.W(STOOL.x, 0.8, STOOL.z, o));
  const inInn = () => F.ph === 'pick' || F.ph === 'tie' || F.ph === 'fly';
  function openP() {
    if (F.p || panelKind() === 'boenv') return;
    F.p = envPanel(F.lay, { onPick, onTie }); if (F.ph === 'tie') F.p.tieOn(); if (F.glow) glow(true);
  }
  function onPick(i) {
    if (F.ph !== 'pick' || ctx.step !== 6) return;
    if (F.lay[i] !== 'tower') { F.wrongs++; if (F.p) F.p.wiggle(i); ctx.wrong(T.envWrong); return; }
    F.ph = 'tie'; ctx.poke(); save(); K.sfx('chime'); if (F.p) { F.p.ok(i); F.p.tieOn(); } K.say(T.envOk, 3); if (F.glow) glow(true);
  }
  function onTie() {
    if (F.ph !== 'tie') return; F.ph = 'fly'; ctx.poke(); save(); K.sfx('sparkle'); K.say(T.fly, 3.5);
    K.later(700, () => { closePanel(); F.p = null; }); F.fly = { t: -0.8, from: F.owl ? F.owl.position.clone() : new Vector3(STOOL.x, 0.53, STOOL.z) }; F.flyT = 3.4;
  }
  function home() { F.flyT = -1; F.ph = 'home'; save(); try { interiors.enter('tower'); } catch (e) { console.warn('[big-owl] tower -', e && e.message || e); } }
  function win() {
    if (F.won) return; F.won = true; K.sfx('hoot'); K.later(700, () => K.sfx('hoot')); K.say(T.home, 3.5); K.cheer = 3.5;
    K.later(1500, () => { try { window.HPFun.confetti(['🦉', '🪶', '✨', '❄️'], 26); window.HPFun.sfx.fanfare(); } catch { /* ok */ } });
    K.later(3800, () => K.say(T.thanks, 3)); K.later(5600, () => K.toast('🪶', T.keep, 1800));
    K.later(7400, () => K.done(6));
  }
  function glow(on) { F.glow = on; if (F.p) F.p.glow(F.ph === 'pick' ? F.lay.indexOf('tower') : -1, on && F.ph !== 'fly', F.ph === 'tie' && on); }
  return {
    room: () => (inInn() ? 'b3broom' : 'tower'), goKey: () => (inInn() ? 'b3broom' : 'tower'),
    her: () => (inInn() ? { x: -3.5, z: -0.6, yaw: 1.0 } : { x: -3.9, z: -1.2, yaw: 0.6 }),
    travel() { if (inInn()) { let d = null; try { d = HM_API.state().doors.broomsticks; } catch { d = null; } enterShop('broomsticks', d || { x: 18, z: 10.6 }, true); } else interiors.enter('tower'); },
    begin(resumed, cp) {
      const ok = cp && Array.isArray(cp.lay) && cp.lay.length === (KINDS[K.lv()] || KINDS[1]).length;
      F.lay = ok ? cp.lay : shuffle((KINDS[K.lv()] || KINDS[1]).slice()); F.ph = cp && ['tie', 'home'].includes(cp.ph) ? cp.ph : cp && cp.ph === 'fly' ? 'home' : 'pick';
      F.p = null; F.won = false; F.fly = null; F.flyT = -1; save(); K.say(resumed ? T.back : T.s6done, 3.5);
      if (!K.inRoom(inInn() ? 'b3broom' : 'tower')) K.later(900, () => this.travel());   // (anywhere else: back to the inn's fire, as step 6 does)
    },
    enter(g) {
      F.g = g; F.t = 0; F.fly = null;
      F.owl = buildOwl(); g.add(F.owl);
      if (inInn()) { g.add(buildInnProps(STOOL, []).m); F.owl.position.set(STOOL.x, 0.53, STOOL.z); F.owl.rotation.y = -1.2; K.view(-2.7, 2.2, -4.6, 1.2, { pad: { pitch: 0.28, dist: 3.8, side: 0.45 }, phone: { pitch: 0.32, dist: 4.0, side: 0.2 } }); }
      else { g.add(buildTowerProps(PERCH, BEAM)); F.owl.position.set(PERCH.x + 1.5, 7.5, PERCH.z - 2.5); F.fly = { t: -0.4, from: F.owl.position.clone(), perch: true }; K.view(0.8, 1.4, PERCH.x, PERCH.z, { pad: { pitch: 0.05, dist: 4.4, side: 0.35 }, phone: { pitch: 0.08, dist: 4.4, side: 0.1 } }); }
    },
    leave() { if (panelKind() === 'boenv') closePanel(); F.p = null; F.g = null; F.owl = null; F.fly = null; },
    tick(dt) {
      if (!F.g) return; const o = F.owl, T0 = performance.now() / 1000;
      if (inInn() && F.ph !== 'fly' && !F.p) { F.t += dt; if (F.t > 1.2) openP(); }
      if (F.fly && o) { const f = F.fly; f.t += dt; const dur = f.perch ? 2.2 : 2.4, u = Math.max(0, Math.min(1, f.t / dur)), e = u * u * (3 - 2 * u);
        const to = f.perch ? { x: PERCH.x, y: PERCH_TOP + 0.02, z: PERCH.z } : WIN;
        o.position.set(f.from.x + (to.x - f.from.x) * e, f.from.y + (to.y - f.from.y) * e + (f.perch ? 0 : Math.sin(u * Math.PI) * 0.8), f.from.z + (to.z - f.from.z) * e);
        o.rotation.y = Math.atan2(to.x - f.from.x, to.z - f.from.z); o.rotation.z = Math.sin(T0 * 18) * 0.15 * (1 - u);
        if (!f.perch && u > 0.85) o.scale.setScalar(Math.max(0.05, (1 - u) / 0.15));
        if (u >= 1) { F.fly = null; o.rotation.z = 0; if (f.perch) { o.rotation.y = 0.4; win(); } else o.visible = false; } }
      if (F.flyT >= 0) { F.flyT -= dt; if (F.flyT < 0) home(); }
    },
    away(dt) { if (F.flyT >= 0) { F.flyT -= dt; if (F.flyT < 0) home(); } },
    tap() { return false; },
    glow,
    goal(out) { return owlW(out); },
    lineAway: () => false,
    hint3: () => (F.ph === 'tie' ? T.tie : null),
    next() { if (F.ph === 'pick') { if (!F.p) openP(); onPick(F.lay.indexOf('tower')); return true; } if (F.ph === 'tie') { onTie(); return true; } if (F.ph === 'home' && !K.inRoom('tower')) { home(); return true; } return false; },
    fast() { F.flyT = -1; },
    end() { F.flyT = -1; },
    state: () => ({ s7: { ph: F.ph, lay: F.lay.slice(), right: F.lay.indexOf('tower'), wrongs: F.wrongs, won: F.won, panel: panelKind(), perched: !!(F.owl && !F.fly && !inInn()), built: !!F.g } }),
    dbg: Object.assign(K.dbg, { env: () => F.p, owlNow: () => (F.owl ? owlW() : null) }),
  };
}
