// "אוצר הקונדסאים": the reward card, the keepsake on the book card, and two puzzle panels (rune pairs, star dials), drawn
// into the long quests' shared bottom panel (openPanel from adventure-big-party-ui.js). Every new CSS class starts with "bt".
import { openPanel, center } from './adventure-big-party-ui.js';
import { rune, star } from './adventure-big-treasure-build.js';
import { FONT } from './adventure-b3-map-build.js';

let css = false;
export function btCss() {
  if (css) return; css = true;
  const s = document.createElement('style'); s.id = 'btCss';
  s.textContent = `
  @media (max-width:700px){html body.btHigh:not(:has(#advTogether.on)) #advHint{top:calc(128px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));transform:none;animation:none;max-width:calc(100vw - 120px);font-size:16px;padding-top:6px;padding-bottom:6px}}
  #bpPanel .btGrid{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:4px 0}
  #bpPanel .btCard{width:70px;height:84px;border-radius:12px;border:3px solid #8a5a2a;background:#e8d4a4;padding:0;display:flex;align-items:center;justify-content:center;transition:transform .25s}
  #bpPanel .btCard canvas{width:60px;height:72px;display:block}
  #bpPanel .btCard.up{background:#fff8e4;transform:rotateY(0)} #bpPanel .btCard.ok{border-color:#2e7a2a;background:#e8ffd8}
  #bpPanel .btDial{width:96px;min-height:108px;border-radius:16px;border:4px solid #8a5a2a;background:#fff4dc;padding:4px 0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:${FONT}}
  #bpPanel .btDial i{display:block;width:44px;height:16px;border-radius:6px;margin-bottom:4px}
  #bpPanel .btDial b{font-size:44px;line-height:1;color:#3a2410} #bpPanel .btDial.ok{border-color:#2e7a2a;background:#e8ffd8;box-shadow:0 0 16px rgba(120,220,90,.9)}
  #bpPanel .btNote{font-size:18px;font-weight:bold;margin:2px 0 4px}
  #bpPanel .btGl{animation:bpGlow 1s ease-in-out infinite}
  #bpPanel .btWig{animation:bpWig .5s ease-in-out}
  #bpPanel .btBig{font-size:21px;font-weight:bold;padding:10px 22px;border-radius:18px;border:3px solid #7a3a12;background:#7a3a12;color:#ffe9a8;min-height:52px;margin-top:4px}
  #bpPanel .btBtl{width:72px;height:96px;border-radius:14px;border:3px solid #6a6a8a;background:#eef0ff;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:${FONT}}
  #bpPanel .btBtl canvas{width:44px;height:66px} #bpPanel .btBtl b{font-size:16px;color:#2a2a4a} #bpPanel .btBtl.sel{border:4px solid #e0a020;box-shadow:0 0 14px rgba(255,200,60,.9)} #bpPanel .btBtl.no{opacity:.45}
  #bpPanel .btScale{display:block;margin:0 auto 2px;width:220px;height:84px}
  #bpPanel .btHall{position:relative;margin:2px auto 4px;width:250px;height:250px;border-radius:12px;background:#c8a878;border:3px solid #6a4a2a}
  #bpPanel .btHall .btT{position:absolute;width:30px;height:96px;border-radius:6px;border:2px solid rgba(0,0,0,.3)}
  #bpPanel .btHall .btW{position:absolute;left:0;right:0;font-size:15px;font-weight:bold;color:#3a2410}
  #bpPanel .btGob{position:absolute;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;border:3px solid #8a6a1a;background:#fff3c0;font-size:27px;padding:0;line-height:1;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer;box-shadow:0 2px 0 #8a6a1a}
  #bpPanel .btGob:active{transform:scale(.9)} #bpPanel .btTapIt{font-size:17px;font-weight:bold;margin:0 0 2px}
  #bpPanel[data-kind="btgob"]{max-height:calc(100vh - 140px);max-height:calc(100dvh - 140px)}
  @media (max-width:700px){#bpPanel[data-kind="btgob"] .clue{font-size:16px;padding:2px 8px} #bpPanel[data-kind="btgob"] .clues{gap:3px;margin:0 0 4px} #bpPanel[data-kind="btgob"] .more{font-size:16px;padding:4px 14px;min-height:38px} #bpPanel[data-kind="btgob"] .tt{margin-bottom:3px}}
  #bpPanel .btGob.no{opacity:.4} #bpPanel .btGob.ok{background:#b8ffa8}
  #bpPanel .btLock,#bpPanel .btKey{width:84px;height:84px;border-radius:16px;border:3px solid #8a5a2a;background:#fff4dc;padding:0}
  #bpPanel .btKey{background:#fff0b8;border-color:#c89020} #bpPanel .btKey.sel{border:4px solid #e0a020;box-shadow:0 0 16px rgba(255,200,60,.95)} #bpPanel .btKey.used,#bpPanel .btLock.ok{opacity:.35}
  #bpPanel .btLock canvas,#bpPanel .btKey canvas{width:66px;height:66px;display:block;margin:auto}`;
  document.head.appendChild(s);
}
export const mk = (tag, cls, parent, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; parent.appendChild(e); return e; };
export const wig = (e) => { if (!e) return; e.classList.remove('btWig'); void e.offsetWidth; e.classList.add('btWig'); };
export const click = (e, fn) => e.addEventListener('click', (ev) => { ev.stopPropagation(); fn(); });
// a tap that does not hang on the browser's synthesized click alone (6 Dec: on a real iPhone the goblets could not be picked):
// a pointer or a touch that goes down and up on the element counts too; one call per 450 ms whichever events arrive
export function tapOn(e, fn) {
  let last = -1e9, dn = null;
  const go = (ev) => { try { ev.stopPropagation(); } catch { /* ok */ } const t = performance.now(); if (t - last < 450) return; last = t; fn(); };
  const pt = (ev) => { const c = ev.changedTouches ? ev.changedTouches[0] : ev; return c ? { x: c.clientX, y: c.clientY } : null; };
  const down = (ev) => { dn = pt(ev); }, up = (ev) => { const d = dn, u = pt(ev); dn = null; if (d && u && Math.hypot(u.x - d.x, u.y - d.y) < 26) go(ev); };
  e.addEventListener('click', go);
  e.addEventListener('pointerdown', down, { passive: true }); e.addEventListener('pointerup', up, { passive: true });
  e.addEventListener('touchstart', down, { passive: true }); e.addEventListener('touchend', up, { passive: true });
}
export const glowOne = (list, i, on) => { for (const e of list) if (e) e.classList.remove('btGl'); if (on && list[i]) list[i].classList.add('btGl'); };
export function canvasIn(parent, w, h, fn) { const c = mk('canvas', null, parent); c.width = w; c.height = h; try { fn(c.getContext('2d'), w, h); } catch { /* ok */ } return c; }

// ---- step 2: rune pairs. cards: [rune index]; up / ok: [bool]; onPick(i) ----
export function memo(cards, ok, { onPick }) {
  btCss(); const b = openPanel('btmemo', '🃏 קלפי הרונות');
  const g = mk('div', 'btGrid', b), E = [];
  const face = (i, up) => { const e = E[i]; e.innerHTML = ''; e.classList.toggle('up', up); canvasIn(e, 60, 72, (x, w, h) => { if (up) rune(x, cards[i], w / 2, h / 2, 46, '#3a1a0a', 0.12); else { x.fillStyle = '#b88a4a'; x.fillRect(4, 4, w - 8, h - 8); x.strokeStyle = '#7a4a1a'; x.lineWidth = 3; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#7a4a1a'; x.font = 'bold 30px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', w / 2, h / 2 + 2); } }); };
  cards.forEach((_, i) => { const e = mk('button', 'btCard', g); e.dataset.i = i; E.push(e); face(i, !!ok[i]); if (ok[i]) e.classList.add('ok'); click(e, () => onPick(i)); });
  return { flip: face, ok: (i) => E[i] && E[i].classList.add('ok'), wiggle: (i) => wig(E[i]), glow(i, j, on) { for (const e of E) e.classList.remove('btGl'); if (on) { if (E[i]) E[i].classList.add('btGl'); if (E[j]) E[j].classList.add('btGl'); } }, card: (i) => center('.btCard[data-i="' + i + '"]') };
}
// ---- step 6: dials. list: [{ col, name }], vals [n], onTap(i) ----
export function dials(list, vals, done, { onTap }) {
  btCss(); const b = openPanel('btdials', '🔒 התיבה עם הגלגלים');
  mk('div', 'btNote', b, 'ספור את הכוכבים על כל דגל ⭐');
  const g = mk('div', 'btGrid', b), E = [];
  list.forEach((d, i) => { const e = mk('button', 'btDial', g); e.dataset.i = i; const c = mk('i', null, e); c.style.background = d.col; mk('b', null, e, String(vals[i])); if (done[i]) e.classList.add('ok'); e.setAttribute('aria-label', 'הדגל ' + d.name); E.push(e); click(e, () => onTap(i)); });
  return { set(i, v, ok) { const e = E[i]; if (!e) return; e.querySelector('b').textContent = String(v); e.classList.toggle('ok', !!ok); }, glow: (i, on) => glowOne(E, i, on), dial: (i) => center('.btDial[data-i="' + i + '"]') };
}

// ---- the reward card + the keepsake: a parchment map with footprints, a chest, and the honour certificate ----
function parchment(x, X0, Y0, w, h) { const g = x.createLinearGradient(0, Y0, 0, Y0 + h); g.addColorStop(0, '#f4e2b4'); g.addColorStop(1, '#d8b878'); x.fillStyle = g; x.fillRect(X0, Y0, w, h); x.strokeStyle = '#8a5a2a'; x.lineWidth = 4; x.strokeRect(X0 + 6, Y0 + 6, w - 12, h - 12); }
function prints(x, pts, s) { x.fillStyle = '#3a2410'; for (const [px, py, a] of pts) { x.save(); x.translate(px, py); x.rotate(a); x.beginPath(); x.ellipse(0, -s * 0.3, s * 0.32, s * 0.5, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, s * 0.55, s * 0.26, s * 0.3, 0, 0, 7); x.fill(); x.restore(); } }
function chest(x, cx, cy, k) {
  x.save(); x.translate(cx, cy); x.scale(k, k);
  x.fillStyle = 'rgba(255,220,120,.55)'; x.beginPath(); x.ellipse(0, -28, 70, 40, 0, 0, 7); x.fill();
  x.fillStyle = '#7a4a22'; x.fillRect(-52, -10, 104, 50); x.fillStyle = '#9a6030'; x.fillRect(-52, -34, 104, 24);
  x.fillStyle = '#e8c040'; x.fillRect(-52, -12, 104, 6); x.fillRect(-6, -14, 12, 24); for (const sx of [-40, 40]) x.fillRect(sx - 4, -34, 8, 74);
  for (let i = 0; i < 6; i++) { x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(-30 + i * 12, -38 - (i % 2) * 6, 7, 0, 7); x.fill(); }
  x.restore();
}
export function drawCard(x, cx, cy) {
  parchment(x, cx - 120, cy - 150, 240, 290);
  prints(x, [[cx - 80, cy + 100, -0.3], [cx - 50, cy + 70, -0.2], [cx - 30, cy + 34, 0], [cx - 4, cy + 4, 0.2]], 12);
  chest(x, cx + 30, cy - 50, 1.1);
  star(x, cx - 80, cy - 110, 14, '#e8b030'); star(x, cx + 90, cy + 90, 12, '#e8b030');
  x.save(); x.font = '28px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🔑', cx + 80, cy + 40); x.restore();
}
export function drawKeep(x, w, h) {
  parchment(x, 0, 0, w, h);
  const k = Math.min(w / 240, h / 170);
  chest(x, w * 0.5, h * 0.58, k * 0.9);
  x.save(); x.fillStyle = '#c83a3a'; x.beginPath(); x.arc(w * 0.84, h * 0.8, 14 * k, 0, 7); x.fill(); star(x, w * 0.84, h * 0.8, 8 * k, '#ffe08a'); x.restore();
  x.save(); x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#4a2a10'; x.font = 'bold ' + Math.round(15 * k) + 'px ' + FONT; x.fillText('תעודת קונדסאי של כבוד', w / 2, h * 0.2); x.restore();
}
