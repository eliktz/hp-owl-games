// Long quests, "הרפתקאות גדולות" (briefs/2026-11-28-long-quests-decisions.md, Piece 1). Everything in this module acts
// ONLY while the running quest has `long: true`; every other quest keeps the HINT_T ladder, the arrow and no owl button.
// - The shelf: a new book section 'big' (its quests are open from the start), a "⭐ ארוך" tag with the step count, and the
//   quest's keepsake picture (q.keep(x, w, h)) on the card once it is done.
// - The owl button #advOwl 🦉 "רמז": each tap gives the NEXT rung of the current step (1 nudge, 2 clearer + glow,
//   3 the arrow + a dense trail + the spell pulses, 4 the "🤝 ביחד!" button); the rung resets on every new step.
// - Automatic gentle hints: rung 1 after 75 s without progress (level 1: 60 s), then one more every 45 s, never past 3.
// - ctx.wrong(text): 3 wrong tries -> rung 2 at once, 6 -> rung 3; 3 more wrong tries at rung 3 -> the 🤝 button.
// - ctx.checkpoint(data): a small JSON object in the save (cur.cp), handed back as begin(step, resumed, cp).
export const LONG_BOOK = 'big';
export const LONG_TITLE = '🦉 הרפתקאות גדולות';
export const WRONG_LINE = 'כמעט! נסה שוב.';
const OWL_LINE = 'רוצה שנעשה את זה ביחד? 🤝';

export function createLong({ el, guard, sfx, getRun, setStage, helperSay, save, persist, isModal, FONT }) {
  const css = document.createElement('style');
  css.textContent = `
  #advOwl{display:none;position:fixed;right:calc(18px + env(safe-area-inset-right));bottom:calc(320px + env(safe-area-inset-bottom));width:84px;height:84px;z-index:14;padding:0;
    border-radius:50%;border:3px solid #ffd76a;background:radial-gradient(circle at 50% 35%,rgba(150,120,200,.95),rgba(50,30,90,.92));color:#fff;cursor:pointer;touch-action:manipulation;
    flex-direction:column;align-items:center;justify-content:center;font-size:40px;line-height:1;box-shadow:0 4px 14px rgba(0,0,0,.45);font-family:${FONT}}
  #advOwl span{font-size:16px;font-weight:bold;color:#ffe9a8;margin-top:2px;text-shadow:0 1px 0 #000}
  #advOwl.hoot{animation:advOwlHoot .5s ease-in-out}
  @keyframes advOwlHoot{0%,100%{transform:scale(1)}40%{transform:scale(1.15) rotate(-8deg)}70%{transform:scale(.95) rotate(6deg)}}
  body.inLong #advOwl{display:flex}
  body.modalOn #advOwl,body.inMatch #advOwl,body.inSpell #advOwl,body.inFloo #advOwl{display:none !important}
  #advBook .card .lg{font-size:15px;font-weight:bold;padding:2px 10px;border-radius:12px;background:#5a3a8a;color:#fff3c0;white-space:nowrap}
  #advBook .card.long{border-color:#7a5ac8}`;
  document.head.appendChild(css);
  const owl = el('button', 'advOwl'); owl.innerHTML = '🦉<span>רמז</span>'; owl.setAttribute('aria-label', 'רמז'); guard(owl);
  owl.addEventListener('click', (e) => { e.stopPropagation(); tapOwl(); });
  const L = { w: 0, w3: 0, owls: 0, autos: 0, jumps: 0, on: false, key: '' };
  const isLong = (r) => !!(r && r.q && r.q.long);

  // the visible state: body.inLong while a long quest runs past its intro (the owl shows)
  function sync(r) {
    const want = isLong(r) && r.intro < 0;
    if (want !== L.on) { L.on = want; document.body.classList.toggle('inLong', want); }
    const k = r ? r.q.id + ':' + r.step : '';
    if (k !== L.key) { L.key = k; L.w = 0; L.w3 = 0; }   // a new step: the wrong counter starts again (the rung is reset by beginStep)
  }
  function climb(r, n) { for (let k = r.stage + 1; k <= Math.min(4, n); k++) setStage(k); }
  function tapOwl() {
    const r = getRun(); if (!isLong(r) || r.intro >= 0 || isModal()) return null;
    L.owls++; sfx('hoot');
    owl.classList.remove('hoot'); void owl.offsetWidth; owl.classList.add('hoot');
    if (r.stage >= 4) helperSay(OWL_LINE); else setStage(r.stage + 1);
    return r.stage;
  }
  // instead of the HINT_T ladder (adventures.js calls this only for long quests)
  function tick(dt, r) {
    r.idle += dt;
    const t1 = r.lv === 1 ? 60 : 75;
    if (r.stage < 3 && r.idle >= t1 + 45 * r.stage) { L.autos++; setStage(r.stage + 1); }
  }
  function wrong(text) {
    const r = getRun(); if (!r) return 0;
    L.w++; helperSay(text || WRONG_LINE, true); sfx('soft');
    const step = r.step, q = r.q;
    let to = 0;
    if (r.stage >= 3) { L.w3++; if (L.w3 >= 3 && r.stage < 4) to = 4; }
    else if (L.w >= 6) to = 3;
    else if (L.w >= 3 && r.stage < 2) to = 2;
    if (to) { L.jumps++; setTimeout(() => { const r2 = getRun(); if (r2 === r && r2.q === q && r2.step === step && r2.stage < to) climb(r2, to); }, 1500); }
    return L.w;
  }
  function checkpoint(d) {
    const r = getRun(); if (!r || !save.cur || save.cur.id !== r.q.id) return false;
    try { save.cur.cp = d == null ? undefined : JSON.parse(JSON.stringify(d)); } catch { return false; }
    persist(); return true;
  }
  const cp = () => (save.cur && save.cur.cp) || null;
  // tickGoal: the arrow / trail only from rung 3 in a long quest
  const showWay = (r) => !isLong(r) || r.stage >= 3;
  // the book card: the "⭐ ארוך" tag and the keepsake picture once done
  function card(q, c, st, done) {
    if (!q.long) return;
    c.classList.add('long');
    let t = c.querySelector('.lg'); if (!t) { t = el('div', null, 'lg', c); }
    t.textContent = '⭐ ארוך · ' + q.steps.length + ' שלבים';
    if (done && q.keep && !c.dataset.keep) {
      const cv = c.querySelector('canvas');
      try { const x = cv.getContext('2d'); q.keep(x, cv.width, cv.height); c.dataset.keep = '1'; } catch { /* the keepsake is optional */ }
    }
  }
  const state = (r) => (isLong(r) ? { rung: r.stage, wrong: L.w, wrong3: L.w3, owls: L.owls, autos: L.autos, jumps: L.jumps, cp: cp(), owl: getComputedStyle(owl).display !== 'none' } : null);
  return { sync, tapOwl, tick, wrong, checkpoint, cp, showWay, card, state, isLong, owl };
}
