// Long quest A: "מסיבת הפתעה להרמיוני" (a surprise party for Hermione), helper Ron. briefs/2026-11-28-long-quests-decisions.md.
// The first quest on the "הרפתקאות גדולות" shelf (long: true: the owl hint ladder, checkpoints, no arrow before rung 3).
// 8 steps through the castle and all of Hogsmeade: 1 the torn list's pieces in the common room (Leviosa / Accio / Lumos),
// 2 the jigsaw at the table, 3 the party book in the library (three clues), 4 the one-eyed witch statue -> Honeydukes: sweets
// by clues, 5 Ron's footprints in the snow on the High Street -> Zonko's, 6 Zonko's memory game (the prize: the trick wand),
// 7 the Three Broomsticks: mugs to the right tables (the cake), 8 back in the common room: decorate, hide, "הפתעה!".
// This module: the data + the step router; the parts live in adventure-big-party-{castle,hogsmeade,shops,finale}.js,
// the panels in -ui.js, the 3D props in -build.js. Debug (?debug=1): window.__adv._ctx._party.
import { Vector3 } from 'three';
import { FLOOR_Y } from './rooms.js';
import { makeCastle } from './adventure-big-party-castle.js';
import { makeHogsmeade } from './adventure-big-party-hogsmeade.js';
import { makeShops } from './adventure-big-party-shops.js';
import { makeFinale } from './adventure-big-party-finale.js';

export const RON = { ico: '👦', name: 'רון' };
export const RON_WHO = '👦 רון';
export const BIG_PARTY = {
  id: 'big-party', book: 'big', long: true, title: 'מסיבת הפתעה להרמיוני', ico: '🎂', col: '#5a2a5a', col2: '#e8a0c8', helper: RON,
  confetti: ['🎉', '🎈', '🎂', '✨'],
  pic: [['🎂', 0.5, 0.58, 64], ['🎈', 0.2, 0.32, 32], ['🎁', 0.8, 0.32, 30]],
  intro: [
    'היום יום ההולדת של הרמיוני! 🎂',
    'רון ואני מכינים לה מסיבת הפתעה 🤫',
    'קונים הכול בהוגסמיד, וחוזרים לפני שהיא באה! 🎉',
  ],
  steps: [
    { line: 'מצא את חלקי הרשימה של רון 📜', hints: ['הרשימה נקרעה. החלקים מסתתרים בחדר המועדון 📜', 'חפש מאחורי, מתחת, למעלה, ובפינה החשוכה', 'גש לחלק הזוהר והטל את הלחש 🪄'] },
    { line: 'חבר את חלקי הרשימה 🧩', hints: ['כל חלק מתאים לצל אחד במסגרת', 'גע בחלק, ואז בצל שדומה לו', 'החלק הזוהר הולך למקום הזוהר ✨'] },
    { line: 'מצא את ספר המסיבות בספרייה 📚', hints: ['הספרייה ליד אולם הכניסה 📚', 'קרא את הרמזים: צבע, סימן ומדף', 'הספר הנכון זוהר עכשיו ✨'] },
    { line: 'לך לפסל המכשפה חדת-העין 🗿', hints: ['הפסל עומד באולם המדרגות 🗿', 'גע בפסל, והוא יזוז הצידה', 'בחר את הממתק לפי הרמז 🍬'] },
    { line: 'לך בעקבות הצעדים של רון 👣', hints: ['צא מהדלת לרחוב. רואה צעדים קטנים? 👣', 'הצעדים של רון קטנים, עם פסים', 'הם מובילים לחנות התעלולים של זונקו!'] },
    { line: 'חזור על משחק הצעצועים 🎁', hints: ['תסתכל איזה צעצוע משחק', 'גע בצעצועים באותו סדר', 'הצעצוע הבא זוהר עכשיו ✨'] },
    { line: 'הגש ספלים לשולחנות הנכונים ☕', hints: ['תקשיב לאיזה שולחן צריך', 'גע בשולחן הנכון, והספל יעוף אליו', 'השולחן הנכון זוהר עכשיו ✨'] },
    { line: 'קשט את חדר המועדון 🎈', hints: ['בלונים, פנסים ופרחים מחכים 🎈', 'בלון: וינגארדיום לביוסה. נר: אינסנדיו', 'גש לקישוט הזוהר 🪄'] },
  ],
  create: (ctx) => partyScene(ctx),
  art: drawPartyCard,
  keep: drawKeepsake,
};

// the reward card + the keepsake on the book card: a cake with candles, balloons
function cake(x, cx, cy, k) {
  x.save(); x.translate(cx, cy); x.scale(k, k);
  x.fillStyle = '#f6d8e8'; x.fillRect(-60, -10, 120, 50); x.fillStyle = '#e87aa8'; x.fillRect(-60, -10, 120, 10);
  x.fillStyle = '#fff4f0'; x.fillRect(-46, -40, 92, 32); x.fillStyle = '#e87aa8'; x.fillRect(-46, -40, 92, 8);
  for (let i = 0; i < 4; i++) { const px = -30 + i * 20; x.fillStyle = '#8ac8ff'; x.fillRect(px - 3, -62, 6, 22); x.fillStyle = '#ffd04a'; x.beginPath(); x.ellipse(px, -68, 4, 7, 0, 0, 7); x.fill(); }
  x.fillStyle = '#c87a4a'; x.fillRect(-70, 40, 140, 8);
  x.restore();
}
function balloons(x, pts) {
  for (const [bx, by, col] of pts) { x.strokeStyle = '#7a6a5a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(bx, by + 22); x.lineTo(bx + 4, by + 60); x.stroke(); x.fillStyle = col; x.beginPath(); x.ellipse(bx, by, 16, 21, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(bx - 5, by - 7, 4, 6, 0.4, 0, 7); x.fill(); }
}
function drawPartyCard(x, cx, cy) {
  const g = x.createLinearGradient(0, cy - 150, 0, cy + 130); g.addColorStop(0, '#fbe4f0'); g.addColorStop(1, '#e8b0cc'); x.fillStyle = g; x.fillRect(cx - 120, cy - 150, 240, 290);
  balloons(x, [[cx - 70, cy - 90, '#e84a6a'], [cx + 70, cy - 96, '#4a8ae8'], [cx + 40, cy - 120, '#f0c040']]);
  cake(x, cx, cy + 30, 1.1);
  x.save(); x.font = '26px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🎉', cx - 86, cy + 96); x.fillText('✨', cx + 86, cy + 96); x.restore();
}
function drawKeepsake(x, w, h) {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fbe4f0'); g.addColorStop(1, '#d890b8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  balloons(x, [[w * 0.18, h * 0.3, '#e84a6a'], [w * 0.82, h * 0.28, '#4a8ae8']]);
  cake(x, w / 2, h * 0.62, Math.min(w / 240, h / 170) * 0.95);
}

// the spell that pulses on the wheel at rung 3: what the running part says right now (K.spell)
const LIVE = { K: null };
BIG_PARTY.steps.forEach((st, i) => Object.defineProperty(st, 'spell', { get: () => { const K = LIVE.K; return K && K.active && K.ctx.step === i ? K.spell : null; }, enumerable: true }));

// ---------------- the scene: a router over the four parts ----------------
function partyScene(ctx) {
  const { interiors, player } = ctx;
  const done0 = {};
  const K = {
    ctx, interiors, player, RON_WHO,
    active: false,
    lv: () => ctx.level,
    say: (t, sec = 3.5) => ctx.say(t, RON_WHO, sec),
    done: (i) => { if (done0[i] || ctx.step !== i) return; done0[i] = 1; ctx.done(i); },
    inRoom: (id) => interiors.active === id && !!(interiors.room && interiors.room.group),
    Y: () => (interiors.room && interiors.room.group ? interiors.room.group.position.y : FLOOR_Y),
    R: () => Math.max(46, Math.min(innerWidth, innerHeight) * 0.08),
    phone: () => innerWidth / Math.max(1, innerHeight) < 0.8,
    near(v, x, y) { const s = ctx.screen(v); return s.on ? Math.hypot(s.x - x, s.y - y) : 1e9; },
    frame(tx, tz, opt = {}) {
      try {
        const ph = K.phone(), yaw = Math.atan2(tx - player.pos.x, tz - player.pos.z), C = player.cam, side = opt.side != null ? opt.side : (ph ? 0.3 : 0.45);
        player.yaw = yaw; if (player.model) player.model.rotation.y = yaw;
        if (C) { C.yaw = yaw + Math.PI + side; C.pitch = opt.pitch != null ? opt.pitch : (ph ? 0.2 : 0.3); C.dist = opt.dist || (ph ? 4.0 : 4.6); C.userControlled = false; C.idle = 0; }
      } catch { /* ok */ }
    },
    // spell targets through the free wand (freecast._internal.TARGETS); removed again on end()
    targets: [],
    addTarget(t) { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) { FI.TARGETS.push(t); K.targets.push(t); } return t; },
    dropTargets() { const FI = K.fi(); if (FI && Array.isArray(FI.TARGETS)) for (const t of K.targets) { const i = FI.TARGETS.indexOf(t); if (i >= 0) FI.TARGETS.splice(i, 1); } K.targets.length = 0; },
    fi: () => { try { return window.__game.freecast._internal; } catch { return null; } },
    soon(ok, fn, n = 0) { if (!K.active) return; if (ok()) { try { fn(); } catch (e) { console.warn('[big-party] soon -', e && e.message || e); } return; } if (n < 120) setTimeout(() => K.soon(ok, fn, n + 1), 250); },
    v1: new Vector3(), v2: new Vector3(),
    // a puzzle panel opens: Harry faces (tx, tz) and the lens sits low behind him, so he and the room show above the panel
    panelLens(tx, tz, at) { try { if (at) player.teleport(at.x, at.z); K.frame(tx, tz, { pitch: 0.12, dist: K.phone() ? 3.4 : 3.2, side: K.phone() ? 0.25 : 0.55 }); } catch { /* ok */ } },
    spell: null,   // the spell rung 3 pulses (a part may set it per moment)
    dbg: {},
  };
  const parts = [makeCastle(K), makeHogsmeade(K), makeShops(K), makeFinale(K)];
  const part = (step) => parts.find(p => p.steps.includes(step)) || parts[0];
  ctx._party = K.dbg;
  LIVE.K = K;   // the spell that pulses on the wheel at rung 3 (the steps' getter below reads the running scene's kit)
  const call = (step, k, ...a) => { const p = part(step); return p[k] ? p[k](step, ...a) : null; };
  return {
    begin(step, resumed, cp) { K.active = true; K.spell = null; return call(step, 'begin', resumed, cp || null); },
    update(dt, step, busy) { for (const p of parts) if (p.tick) p.tick(dt, step, busy); return call(step, 'update', dt, busy); },
    goal: (step, out) => call(step, 'goal', out),
    tap: (x, y, step) => call(step, 'tap', x, y),
    glow: (step, on) => call(step, 'glow', on),
    together: (step, fast) => call(step, 'together', fast),
    hintText: (step, n) => call(step, 'hintText', n),
    lineText: (step) => call(step, 'lineText'),

    end(finished) { K.active = false; for (const p of parts) { try { p.end(finished); } catch (e) { console.warn('[big-party] end -', e && e.message || e); } } K.dropTargets(); },
    state() { const o = { room: interiors.active }; for (const p of parts) { try { Object.assign(o, p.state()); } catch { /* ok */ } } return o; },
  };
}
