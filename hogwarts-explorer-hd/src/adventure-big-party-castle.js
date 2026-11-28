// "מסיבת הפתעה להרמיוני", steps 1 to 3 in the castle: the torn list's pieces in the common room (Leviosa lifts, Accio
// brings down, Lumos lights the dark corner; a piece twinkles every 12 s), the jigsaw at the table, the library riddle.
import { Vector3 } from 'three';
import { buildPiece, buildSpot, SPOTS, SPOT_ORDER } from './adventure-big-party-build.js';
import { jigsaw, bookshelf, closePanel, panelKind } from './adventure-big-party-ui.js';

const NPIECE = { 1: 3, 2: 4, 3: 5 };
const ITEMS = [{ e: '🍬', w: 'ממתקים' }, { e: '🎁', w: 'מתנה' }, { e: '🎂', w: 'עוגה' }, { e: '☕', w: 'ספלים' }, { e: '🎈', w: 'בלונים' }];
const SPELL_HINT = { leviosa: 'וינגארדיום לביוסה מרים אותו 🪶', accio: 'אציו מביא אותו אליך 🧲', lumos: 'לומוס מאיר את החושך 💡' };
const WRONG_SPELL = { leviosa: 'כמעט! צריך להרים אותו באוויר 🪶', accio: 'כמעט! צריך לחש שמביא דברים אליך 🧲' };
const COLS = [['#c83a3a', 'אדום'], ['#3a6ac8', 'כחול'], ['#3a9a4a', 'ירוק'], ['#e0b830', 'צהוב'], ['#8a4ac8', 'סגול']];
const SIGNS = [['⭐', 'כוכב'], ['🌙', 'ירח'], ['❤️', 'לב'], ['☀️', 'שמש']];
const SHELF = { 2: ['העליון', 'התחתון'], 3: ['העליון', 'האמצעי', 'התחתון'] };
const rnd = (n) => Math.floor(Math.random() * n);

export function makeCastle(K) {
  const { ctx, player } = K;
  const C = { N: 3, found: [], props: {}, room: null, piece: null, fly: null, anims: [], tw: 0, glow: false, jig: null, placed: [], lib: null, shelf: null, libT: 0, assist: 0, wrongs: 0 };
  const spotW = (id, out = new Vector3()) => { const s = SPOTS[id]; return out.set(s.x, K.Y() + s.y + (id === 'shelf' ? 0.1 : id === 'dark' ? 0 : 0.2), s.z); };
  const list = () => SPOT_ORDER.slice(0, C.N);
  const left = () => list().filter(id => !C.found.includes(id));
  function nearest() { let b = null, bd = 1e9; for (const id of left()) { const s = SPOTS[id], d = Math.hypot(s.x - player.pos.x, s.z - player.pos.z); if (d < bd) { bd = d; b = id; } } return b; }

  // ---- the props (only in the common room during step 1) ----
  function dropProps() {
    for (const id in C.props) { const m = C.props[id]; if (m.parent) m.parent.remove(m); }
    C.props = {}; if (C.piece && C.piece.parent) C.piece.parent.remove(C.piece); C.room = null; C.fly = null; C.anims.length = 0;
  }
  function propsTick() {
    const want = K.active && ctx.step === 0 && K.inRoom('commonroom');
    if (want && C.room !== K.interiors.room) {
      dropProps(); C.room = K.interiors.room; const g = C.room.group;
      for (const id of list()) { const s = SPOTS[id], m = buildSpot(id); m.position.set(s.x, s.y + (id === 'rug' || id === 'chair' || id === 'basket' ? -s.y : 0), s.z); if (id === 'shelf') m.position.y = s.y; g.add(m); C.props[id] = m; if (C.found.includes(id)) settle(id, m); }
      C.piece = buildPiece(); C.piece.visible = false; g.add(C.piece);
    } else if (!want && C.room) dropProps();
  }
  function settle(id, m) { if (id === 'dark') m.material.opacity = 0.2; if (id === 'shelf') m.children.length; }
  // the spell targets (one per hiding place but the dark corner: Lumos is a light, not a bolt)
  const SPELLS = ['leviosa', 'accio', 'alohomora', 'reparo', 'engorgio', 'reducio', 'glisseo', 'diffindo'];
  for (const id of SPOT_ORDER) {
    if (id === 'dark') continue;
    K.addTarget({ id: 'bp-spot-' + id, spells: SPELLS, at: (o) => spotW(id, o), ok: () => K.active && ctx.step === 0 && !!C.props[id] && list().includes(id) && !C.found.includes(id),
      cast: (k) => { if (k === SPOTS[id].spell) reveal(id); else { C.wrongs++; ctx.wrong(WRONG_SPELL[SPOTS[id].spell]); } } });
  }
  function reveal(id) {
    if (C.found.includes(id) || ctx.step !== 0) return;
    C.found.push(id); ctx.poke(); ctx.checkpoint({ found: C.found.slice() });
    const m = C.props[id], from = spotW(id);
    if (m && id !== 'dark') C.anims.push({ m, t: 0, y0: m.position.y, up: id === 'shelf' ? 0 : 0.9 });
    if (C.piece) { C.piece.visible = true; C.fly = { t: 0, from: from.clone() }; }
    ctx.burst(from.x, from.y, from.z, 0xffe07a, 18, 2, 0.9, 0.22, -0.6);
    try { window.HPFun.sfx.sparkle(); } catch { /* ok */ }
    const n = C.found.length;
    if (n >= C.N) { K.say('כל החלקים! עכשיו מחברים אותם 🧩', 3); setTimeout(() => K.done(0), 1600); }
    else K.say(['מצאת חלק! 📜', 'עוד חלק! כל הכבוד ✨', 'יופי! עוד קצת 📜'][n % 3], 2.4);
    try { window.HPFun.toast('📜', n + ' / ' + C.N, 1000); } catch { /* ok */ }
  }
  function tick0(dt) {
    propsTick();
    if (!C.room) return;
    for (const a of C.anims) { a.t += dt; const k = a.t < 0.8 ? a.t / 0.8 : a.t < 2.8 ? 1 : Math.max(0, 1 - (a.t - 2.8) / 0.8); a.m.position.y = a.y0 + a.up * k * k * (3 - 2 * k); a.m.rotation.z = Math.sin(a.t * 3) * 0.08 * k; }
    C.anims = C.anims.filter(a => a.t < 3.6);
    if (C.fly) { const f = C.fly; f.t += dt; const u = Math.min(1, f.t / 1.2), p = C.piece, Y = K.Y(); p.position.set(f.from.x + (player.pos.x - f.from.x) * u, f.from.y - Y + Math.sin(u * Math.PI) * 0.8 + (1.2 - (f.from.y - Y)) * u, f.from.z + (player.pos.z - f.from.z) * u); p.rotation.y += dt * 6; if (u >= 1) { p.visible = false; C.fly = null; } }
    const dk = C.props.dark; if (dk) { const lit = C.found.includes('dark'); dk.material.opacity += ((lit ? 0.2 : 1) - dk.material.opacity) * Math.min(1, dt * 2); }
    if (ctx.step !== 0) return;
    // Lumos near the dark corner
    if (list().includes('dark') && !C.found.includes('dark')) {
      let on = false; try { on = K.fi().SP.lumos.isOn(); } catch { on = false; }
      const s = SPOTS.dark; if (on && Math.hypot(player.pos.x - s.x, player.pos.z - s.z) < 4.2) reveal('dark');
    }
    // a faint twinkle every 12 s (often while the hint glows)
    C.tw -= dt; const ids = left();
    if (ids.length && (C.tw <= 0 || (C.glow && Math.random() < dt * 4))) { if (C.tw <= 0) C.tw = 12; const id = ids[rnd(ids.length)], v = spotW(id, K.v1); ctx.burst(v.x, v.y + 0.1, v.z, 0xffe9a0, C.glow ? 6 : 12, 1.2, 0.9, 0.18, -0.3); }
    const nb = nearest(); K.spell = nb ? SPOTS[nb].spell : null;
    if (C.assist > 0) { C.assist -= dt; if (C.assist <= 0) { const id = left()[0]; if (id) { reveal(id); C.assist = 1.4; } } }
  }

  // ---- step 2: the jigsaw (in the common room) ----
  function openJig() {
    const items = ITEMS.slice(0, C.N);
    K.panelLens(0, -8.2);
    C.jig = jigsaw(items, C.placed, {
      onPlace: () => { ctx.poke(); ctx.checkpoint({ placed: C.placed.slice() }); try { window.HPFun.sfx.tink(2); } catch { /* ok */ }
        if (C.placed.every(Boolean)) { K.say('הרשימה שלמה! ורגע... כתוב פה: "ספר המסיבות", בספרייה! 📚', 4.5); setTimeout(() => { closePanel(); C.jig = null; K.done(1); }, 2200); } },
      onWrong: () => ctx.wrong('כמעט! החלק הזה לא מתאים לשם'),
    });
    if (C.glow) C.jig.glow(true);
  }
  // ---- step 3: the library shelf ----
  function makeLib() {
    const lv = K.lv(), R = lv === 1 ? 2 : 3, per = lv === 3 ? 4 : 3, nc = lv === 1 ? 3 : 4, ns = lv === 1 ? 3 : 4;
    const t = { c: rnd(nc), s: rnd(ns), r: rnd(R) }, key = (b) => b.c + ':' + b.s + ':' + b.r, books = [t], have = new Set([key(t)]);
    const add = (b) => { if (have.has(key(b)) || books.filter(x => x.r === b.r).length >= per) return false; have.add(key(b)); books.push(b); return true; };
    add({ c: t.c, s: t.s, r: (t.r + 1 + rnd(R - 1)) % R }); add({ c: t.c, s: (t.s + 1 + rnd(ns - 1)) % ns, r: t.r }); add({ c: (t.c + 1 + rnd(nc - 1)) % nc, s: t.s, r: t.r });
    for (let r = 0; r < R; r++) for (let k = 0; k < 60 && books.filter(x => x.r === r).length < per; k++) add({ c: rnd(nc), s: rnd(ns), r });
    const sh = books.map((b, i) => ({ b, i, o: Math.random() })).sort((a, b) => a.o - b.o).map(x => x.b);
    const clues = ['הספר ' + COLS[t.c][1], 'על הגב שלו יש ' + SIGNS[t.s][1] + ' ' + SIGNS[t.s][0], 'הוא במדף ' + SHELF[R][t.r]];
    return { books: sh, target: sh.indexOf(t), R, clues, shown: { n: 1 } };
  }
  function openLib() {
    if (!C.lib) C.lib = makeLib();
    K.panelLens(10.9, 3.0, { x: 7.6, z: 3.0 });   // (by the east bookcases: clear of the globe and the tables)
    const L = C.lib;
    C.shelf = bookshelf(L.books.map(b => ({ c: COLS[b.c][0], s: SIGNS[b.s][0], r: b.r })), L.R, L.clues, L.shown, {
      onMore: (k) => { ctx.poke(); K.say(L.clues[k], 3.5); },
      onPick: (i) => {
        if (i === L.target) { ctx.poke(); C.shelf.glow(i, true); try { window.HPFun.sfx.chime(); } catch { /* ok */ } K.say('מצאת! ספר המסיבות! 🎉 עכשיו להוגסמיד', 4); setTimeout(() => { closePanel(); C.shelf = null; K.done(2); }, 1800); return; }
        const b = L.books[i], t = L.books[L.target], miss = b.c !== t.c ? 0 : b.s !== t.s ? 1 : 2;
        C.shelf.wiggle(i); if (L.shown.n <= miss) { L.shown.n = miss + 1; C.shelf.draw(); }
        ctx.wrong('כמעט! זוכר? ' + L.clues[miss]);
      },
    });
    if (C.glow) C.shelf.glow(L.target, true);
    K.say('ספר המסיבות מסתתר כאן. רמז ראשון: ' + L.clues[0], 4.5);
  }

  return {
    steps: [0, 1, 2],
    tick(dt) { try { tick0(dt); } catch (e) { if (!C.err) { C.err = 1; console.warn('[big-party] castle tick -', e && e.message || e); } } },
    begin(step, resumed, cp) {
      C.glow = false; C.assist = 0;
      if (step === 0) { C.N = NPIECE[K.lv()] || 3; C.found = cp && Array.isArray(cp.found) ? cp.found.filter(id => SPOT_ORDER.slice(0, C.N).includes(id)) : []; C.tw = 4;
        K.say(resumed && C.found.length ? 'ממשיכים לחפש! מצאנו כבר ' + C.found.length + ' 📜' : 'אוי! הרשימה שלי נקרעה ועפה בחדר המועדון 📜 עזור לי!', 4); }
      if (step === 1) { C.N = NPIECE[K.lv()] || 3; C.placed = ITEMS.slice(0, C.N).map((_, i) => !!(cp && Array.isArray(cp.placed) && cp.placed[i])); C.jig = null; K.say('בוא נחבר את החלקים, כמו פאזל 🧩', 3); }
      if (step === 2) { C.lib = null; C.shelf = null; C.libT = 0; K.say('לספרייה! צריך למצוא את ספר המסיבות 📚', 3.5); }
    },
    update(step, dt) {
      if (step === 1 && !C.jig && K.inRoom('commonroom')) openJig();
      if (step === 1 && C.jig && !K.inRoom('commonroom')) { closePanel(); C.jig = null; }
      if (step === 2) {
        if (K.inRoom('library') && !C.shelf) { C.libT += dt; if (C.libT > 1.2) openLib(); }
        if (C.shelf && !K.inRoom('library')) { closePanel(); C.shelf = null; C.libT = 0; }
      }
    },
    goal(step, out) {
      if (step === 0 || step === 1) { if (!K.inRoom('commonroom')) return ctx.routeTo('commonroom', out); if (step === 1) return null; const id = nearest(); return id ? spotW(id, out) : null; }
      if (step === 2) { if (!K.inRoom('library')) return ctx.routeTo('library', out, ['entrancehall', 'staircase']); return null; }
      return null;
    },
    tap(step, x, y) {
      if (step !== 0 || !C.room) return false;
      for (const id of left()) if (K.near(spotW(id, K.v1), x, y) < K.R() * 2) { K.say(id === 'dark' ? 'חשוך שם! איך מאירים? 💡' : 'משהו מסתתר שם! איזה לחש יעזור? 🪄', 3); return true; }
      return false;
    },
    glow(step, on) { C.glow = !!on; if (step === 1 && C.jig) C.jig.glow(on); if (step === 2 && C.shelf && C.lib) C.shelf.glow(C.lib.target, on); },
    lineText(step) { if (step === 2) return K.inRoom('library') ? 'מצא את ספר המסיבות במדף 📚' : 'לך לספרייה 📚'; if (step === 1 && !K.inRoom('commonroom')) return 'חזור לחדר המועדון 🧩'; return null; },
    hintText(step, n) { if (step === 0 && n === 3) { const id = nearest(); return id ? SPOTS[id].name + ': ' + SPELL_HINT[SPOTS[id].spell] : null; } return null; },
    together(step, fast) {
      if (fast) { if (step === 0) K.done(0); if (step === 1 || step === 2) { closePanel(); C.jig = null; C.shelf = null; K.done(step); } return; }
      if (step === 0) { if (!K.inRoom('commonroom')) K.interiors.enter('commonroom', { x: 0, z: 4, yaw: Math.PI }); K.soon(() => !!C.room, () => { C.assist = 0.6; }); }
      if (step === 1) K.soon(() => !!C.jig, () => C.placed.forEach((p, i) => { if (!p) setTimeout(() => { const a = C.jig && C.jig.piece(i), b = C.jig && C.jig.slot(i); if (a && b) { document.elementFromPoint(a.x, a.y).click(); document.elementFromPoint(b.x, b.y).click(); } }, 700 * (i + 1)); }));
      if (step === 2) { if (!K.inRoom('library')) K.interiors.enter('library'); K.soon(() => !!C.shelf, () => setTimeout(() => { const p = C.shelf && C.shelf.book(C.lib.target); if (p) document.elementFromPoint(p.x, p.y).click(); }, 1200)); }
    },
    end() { dropProps(); if (['jigsaw', 'books'].includes(panelKind())) closePanel(); C.jig = null; C.shelf = null; },
    state() {
      return { castle: { N: C.N, found: C.found.slice(), list: list(), props: Object.keys(C.props), placed: C.placed.slice(), panel: panelKind(), wrongs: C.wrongs,
        lib: C.lib ? { n: C.lib.books.length, target: C.lib.target, clues: C.lib.clues, shown: C.lib.shown.n, shelves: C.lib.R } : null } };
    },
    dbg: Object.assign(K.dbg, { spotW: (id) => (C.room ? spotW(id) : null), jig: () => C.jig, shelf: () => C.shelf, lib: () => C.lib }),
  };
}
