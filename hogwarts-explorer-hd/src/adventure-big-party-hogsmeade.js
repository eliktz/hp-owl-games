// "מסיבת הפתעה להרמיוני", steps 4 and 5: the one-eyed witch statue (a tap, no map words) -> Honeydukes: sweets by clues
// (pick the right one of 3 look-alikes; the shop's free sweets are off) -> out of the north door onto the High Street:
// Ron's small striped footprints in the snow, crossed by Filch's big boots, a cat's paws and a bird's tracks -> Zonko's.
import { Vector3 } from 'three';
import { B3HS } from './adventure-b3-map.js';
import { STATUE, HSPAWN } from './adventure-b3-map-build.js';
import { HM_API, HM_DOOR, HM_OUT, STREET_QUEST } from './hogsmeade-street.js';
import { enterShop } from './hogsmeade-shop.js';
import { sweetShelf, closePanel, panelKind } from './adventure-big-party-ui.js';
import { buildPrints, track, PRINT_KINDS } from './adventure-big-party-build.js';

const NSWEET = { 1: 3, 2: 4, 3: 5 }, NCROSS = { 1: 1, 2: 2, 3: 3 };
const PINK = '#e87aa8', GREEN = '#4aa84a', YELLOW = '#e8c030', BLUE = '#4a7ad8', RED = '#d83a3a';
const SWEETS = [   // [clue, the right one, two look-alikes]
  ['הסוכרייה העגולה והירוקה', { shape: 'round', col: GREEN, pat: 'plain' }, { shape: 'round', col: RED, pat: 'plain' }, { shape: 'square', col: GREEN, pat: 'plain' }],
  ['המקל עם הפסים, לא ורוד', { shape: 'stick', col: YELLOW, pat: 'stripes' }, { shape: 'stick', col: PINK, pat: 'stripes' }, { shape: 'stick', col: YELLOW, pat: 'plain' }],
  ['הקובייה הכחולה עם הנקודות', { shape: 'square', col: BLUE, pat: 'dots' }, { shape: 'square', col: BLUE, pat: 'plain' }, { shape: 'round', col: BLUE, pat: 'dots' }],
  ['העגולה עם הפסים האדומים', { shape: 'round', col: RED, pat: 'stripes' }, { shape: 'round', col: RED, pat: 'plain' }, { shape: 'round', col: GREEN, pat: 'stripes' }],
  ['הקובייה הוורודה, בלי נקודות', { shape: 'square', col: PINK, pat: 'plain' }, { shape: 'square', col: PINK, pat: 'dots' }, { shape: 'square', col: YELLOW, pat: 'plain' }],
];
const WHOSE = { ron: 'אלה הצעדים של רון! קטנים, עם פסים 👟', boot: 'מגף גדול... זה של פילץ\'!', paw: 'עקבות של חתול. אולי גברת נוריס? 🐈', bird: 'עקבות של ציפור קטנה 🐦' };

export function makeHogsmeade(K) {
  const { ctx, player, interiors } = K;
  const H = { sub: 'statue', got: 0, N: 3, opts: null, right: 0, shelf: null, honeyRoom: null, shelfT: 0, glow: false, ownHS: false, prints: null, printRoom: null, paths: null, going: false, assist: 0, wrongs: 0, whose: 0 };
  const HS = B3HS.HS;
  const stairOk = () => K.inRoom('staircase') && !!B3HS.curStatue();
  // ---- step 4: the statue, then the sweets ----
  function round() {
    const c = SWEETS[H.got % SWEETS.length], order = [0, 1, 2].sort(() => Math.random() - 0.5);
    H.opts = order.map(k => c[k + 1]); H.right = order.indexOf(0);
    H.shelf = sweetShelf(c[0], H.opts, H.got, H.N, { onPick: pick });
    if (H.glow) H.shelf.glow(H.right, true);
    K.say('ברשימה: ' + c[0], 3.5);
  }
  function pick(i) {
    if (!H.shelf || ctx.step !== 3) return;
    const c = SWEETS[H.got % SWEETS.length];
    if (i !== H.right) { H.wrongs++; H.shelf.wiggle(i); ctx.wrong('כמעט! תסתכל שוב: ' + c[0]); return; }
    H.got++; ctx.poke(); ctx.checkpoint({ sub: 'honey', got: H.got });
    try { window.HPFun.sfx.munch(); window.HPFun.toast('🍬', H.got + ' / ' + H.N, 900); } catch { /* ok */ }
    if (H.got >= H.N) { H.shelf = null; closePanel(); K.say('כל הממתקים בשקית! 🛍️ יאמי!', 3); setTimeout(() => K.done(3), 1400); return; }
    H.shelf.glow(-1, false); setTimeout(() => { if (K.active && ctx.step === 3 && K.inRoom('b3honey')) round(); }, 700);
  }
  function honeyTick(dt) {
    if (!K.inRoom('b3honey')) { if (H.shelf) { closePanel(); H.shelf = null; } H.honeyRoom = null; return; }
    const B = B3HS.curHoney(); if (!B) return;
    if (H.honeyRoom !== interiors.room) { H.honeyRoom = interiors.room; B3HS.setSweets(B, []); H.shelfT = 0; H.sub = 'honey'; ctx.checkpoint({ sub: 'honey', got: H.got }); K.say('הדובשנרייה! בוא נבחר ממתקים לפי הרשימה 🍬', 3.5); }
    if (!H.shelf && H.got < H.N) { H.shelfT += dt; if (H.shelfT > 1.4) round(); }
  }
  // ---- step 5: the footprints on the street ----
  function doors() { try { return HM_API.state().doors || {}; } catch { return {}; } }
  function makePaths() {
    const D = doors(), z = D.zonko || { x: 12.7, z: 5.35 }, b = D.broomsticks || { x: 18.0, z: 10.6 };
    let w = null; try { w = HM_API.side().walk; } catch { w = null; }
    const cz = (v) => (w ? Math.max(w.z0 + 0.4, Math.min(w.z1 - 0.4, v)) : v), cx = (v) => (w ? Math.max(w.x0 + 0.4, Math.min(w.x1 - 0.4, v)) : v);
    const P = (a) => a.map(([x, q]) => [cx(x), cz(q)]);
    const zf = z.z > 8.5 ? -0.6 : 0.6, bf = b.z > 8.5 ? -0.6 : 0.6;
    return { zonko: z, ron: P([[HM_OUT.x, HM_OUT.z + 0.4], [HM_OUT.x + 2.6, 8.3], [(HM_OUT.x + z.x) / 2 + 1.5, 7.6], [z.x, z.z + zf]]),
      boot: P([[0.6, 10.8], [HM_OUT.x + 4.2, 7.0], [b.x - 4, 9.0], [b.x, b.z + bf]]), paw: P([[z.x - 1, 10.9], [HM_OUT.x + 5, 6.4], [HM_OUT.x - 1.5, 7.6], [-3, 8.8]]), bird: P([[HM_OUT.x + 1.2, 10.0], [z.x - 0.5, 6.3]]) };
  }
  function dropPrints() { if (H.prints) for (const m of Object.values(H.prints.mesh)) if (m.parent) m.parent.remove(m); H.prints = null; H.printRoom = null; }
  function streetTick() {
    const want = K.active && ctx.step === 4 && K.inRoom('b3hogsmeade');
    if (want && H.printRoom !== interiors.room) {
      dropPrints(); H.printRoom = interiors.room; H.paths = makePaths();
      const kinds = ['ron', ...PRINT_KINDS.filter(k => k !== 'ron').slice(0, NCROSS[K.lv()] || 1)], mesh = {}, pts = {};
      for (const k of kinds) { pts[k] = track(H.paths[k], k === 'boot' ? 0.7 : k === 'ron' ? 0.5 : 0.4, k === 'boot' ? 0.16 : 0.1); mesh[k] = buildPrints(k, pts[k], 0.025); interiors.room.group.add(mesh[k]); }
      H.prints = { mesh, pts };
      K.say('ששש... רון רץ קדימה. אלה הצעדים שלו? 👣', 3.5);
      const m = H.paths.ron[2]; K.frame(m[0], m[1], { pitch: 0.62, dist: K.phone() ? 5.6 : 6.2, side: K.phone() ? 0.15 : 0.35 });   // (looking down the street along Ron's track)
    } else if (!want && H.prints) dropPrints();
    if (!want || !H.paths || H.going) return;
    const z = H.paths.zonko; if (Math.hypot(player.pos.x - z.x, player.pos.z - z.z) < 1.5) goZonko();
    if (H.glow && Math.random() < 0.25) { const p = H.prints.pts.ron, q = p[Math.floor(Math.random() * p.length)]; ctx.emit(q.x, K.Y() + 0.1, q.z, 0, 0.3, 0, 0.8, 0.18, 0xffe07a, 0); }
  }
  function goZonko() {
    if (H.going) return; H.going = true; ctx.poke();
    K.say('הצעדים נגמרים כאן: חנות התעלולים של זונקו! 🎁', 3);
    const z = H.paths ? H.paths.zonko : { x: 12.7, z: 5.35 };
    setTimeout(() => { if (!K.active || ctx.step !== 4) return; enterShop('zonko', { x: z.x, z: z.z }, true); K.soon(() => K.inRoom('b3zonko'), () => K.done(4)); }, 1200);
  }
  return {
    steps: [3, 4],
    tick(dt, step) { try { if (step === 3 && ctx.step === 3 && K.active) honeyTick(dt); streetTick(); } catch (e) { if (!H.err) { H.err = 1; console.warn('[big-party] hogsmeade tick -', e && e.message || e); } } },
    begin(step, resumed, cp) {
      H.glow = false; H.assist = 0;
      if (step === 3) {
        H.N = NSWEET[K.lv()] || 3; H.got = cp && cp.sub === 'honey' ? Math.min(H.N - 1, cp.got | 0) : 0; H.sub = cp && cp.sub === 'honey' ? 'honey' : 'statue'; H.honeyRoom = null; H.shelf = null;
        HS.quest = true; HS.questOpen = false; HS.qctx = ctx; H.ownHS = true;
        if (H.sub === 'honey' && !K.inRoom('b3honey')) { interiors.enter('b3honey', { ...HSPAWN }); return; }
        if (!resumed) K.say('אני יודע את הדרך הסודית! לפסל המכשפה חדת-העין 🗿', 4);
      }
      if (step === 4) {
        H.going = false; STREET_QUEST.allow = () => K.active && ctx.step === 4;
        if (K.inRoom('b3honey')) K.say('רון רץ קדימה! צא מהדלת לרחוב 🚪', 3.5);
        else if (!K.inRoom('b3hogsmeade')) setTimeout(() => { if (K.active && ctx.step === 4 && !K.inRoom('b3hogsmeade')) interiors.enter('b3hogsmeade', { ...HM_OUT }); }, 600);
      }
    },
    update(step) { if (step === 3 && H.sub === 'statue' && HS.questOpen && HS.slide > 0.85) H.sub = 'passage'; },
    goal(step, out) {
      if (step === 3) {
        if (K.inRoom('b3honey')) return null;
        if (!K.inRoom('staircase')) return ctx.routeTo('staircase', out, ['staircase', 'entrancehall']);
        return out.set(STATUE.x, K.Y() + 0.6, STATUE.z);
      }
      if (step === 4) {
        if (K.inRoom('b3honey')) return out.set(HM_DOOR.x, K.Y(), HM_DOOR.z + 0.5);
        if (K.inRoom('b3hogsmeade') && H.paths) return out.set(H.paths.zonko.x, K.Y(), H.paths.zonko.z);
      }
      return null;
    },
    tap(step, x, y) {
      if (step === 3 && stairOk() && !HS.questOpen) {
        if (K.near(B3HS.stW(K.v1, 1.2), x, y) < K.R() * 2.6) { B3HS.openStatue(false); ctx.poke(); K.say('הפסל זז הצידה! קדימה, למעבר 🗿✨', 3); return true; }
        return false;
      }
      if (step === 4 && K.inRoom('b3hogsmeade') && H.prints && !H.going) {
        const p = player.pos, zr = HM_API.shopRect('zonko');
        if (zr && x >= zr.x0 && x <= zr.x1 && y >= zr.y0 && y <= zr.y1 && Math.hypot(p.x - H.paths.zonko.x, p.z - H.paths.zonko.z) < 20) { goZonko(); return true; }
        for (const k of ['broomsticks', 'hogshead']) { const r = HM_API.shopRect(k); if (r && x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) { H.wrongs++; ctx.wrong('כמעט! הצעדים של רון לא הולכים לשם'); return true; } }
        let best = null, bd = K.R() * 1.2;
        for (const k in H.prints.pts) for (const q of H.prints.pts[k]) { const d = K.near(K.v1.set(q.x, K.Y() + 0.03, q.z), x, y); if (d < bd) { bd = d; best = k; } }
        if (best) { H.whose++; K.say(WHOSE[best], 3); return true; }
      }
      return false;
    },
    lineText(step) { if (step === 3) return K.inRoom('b3honey') ? 'בחר את הממתקים מהרשימה 🍬' : null; if (step === 4 && K.inRoom('b3honey')) return 'צא מהדלת לרחוב 🚪'; return null; },
    glow(step, on) { H.glow = !!on; if (step === 3 && H.shelf) H.shelf.glow(H.right, on); },
    together(step, fast) {
      if (step === 3) {
        if (fast) { closePanel(); H.shelf = null; K.done(3); return; }
        if (!K.inRoom('b3honey')) { HS.questOpen = true; interiors.enter('b3honey', { ...HSPAWN }); }
        const go = () => { if (!K.active || ctx.step !== 3) return; if (H.shelf) { const p = H.shelf.sweet(H.right); if (p) document.elementFromPoint(p.x, p.y).click(); } setTimeout(go, 1500); };
        K.soon(() => !!H.shelf, () => setTimeout(go, 800));
      }
      if (step === 4) {
        if (fast) { K.done(4); return; }
        if (!K.inRoom('b3hogsmeade')) interiors.enter('b3hogsmeade', { ...HM_OUT });
        K.soon(() => !!H.paths && K.inRoom('b3hogsmeade'), () => setTimeout(goZonko, 1500));
      }
    },
    end() { if (H.ownHS) { HS.quest = false; HS.questOpen = false; HS.qctx = null; H.ownHS = false; } STREET_QUEST.allow = null; dropPrints(); if (panelKind() === 'sweets') closePanel(); H.shelf = null; },
    state() {
      return { hm: { sub: H.sub, got: H.got, N: H.N, right: H.right, panel: panelKind(), statueOpen: !!HS.questOpen, slide: +(HS.slide || 0).toFixed(2), wrongs: H.wrongs, whose: H.whose, going: H.going,
        prints: H.prints ? Object.fromEntries(Object.entries(H.prints.pts).map(([k, v]) => [k, v.length])) : null, zonko: H.paths ? H.paths.zonko : null } };
    },
    dbg: Object.assign(K.dbg, { statueW: () => (stairOk() ? B3HS.stW(new Vector3(), 1.2) : null), sweets: () => H.shelf, sweetRight: () => H.right, paths: () => H.paths,
      printW: (k, i) => { const q = H.prints && H.prints.pts[k] && H.prints.pts[k][i]; return q ? new Vector3(q.x, K.Y() + 0.03, q.z) : null; } }),
  };
}
