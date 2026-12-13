// "המעברים הסודיים": CSS (every class starts with "bjp"), the map's parchment chip #bjpMap (a small drawn card that never
// takes a touch: on a phone in the free square left of the spell button, x 96..184, 224 px from the bottom on both phone
// sizes; on the iPad left of the hint bubble), the panels in the long quests' shared bottom panel (openPanel): the castle
// plan (1), the shield's rings (5), the keys (7), the marks and the map's goodbye (8); the book card and the keepsake.
// Every button: tapOn.
import { openPanel, center } from './adventure-big-party-ui.js';
import { tapOn, mk, canvasIn } from './adventure-big-treasure-ui.js';
import { FONT } from './adventure-b3-map-build.js';
import { star } from './adventure-big-treasure-build.js';
import { T, ROOMS, MARKS, RING, HOUSES } from './adventure-big-passage-words.js';
import { keyArt, shieldArt } from './adventure-big-passage-art.js';

let css = false;
export function bjpCss() {
  if (css) return; css = true;
  const s = document.createElement('style'); s.id = 'bjpCss';
  s.textContent = `
  @media (max-width:700px){html body.bjpHigh:not(:has(#advTogether.on)) #advHint{top:calc(128px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));transform:none;animation:none;max-width:calc(100vw - 120px);font-size:16px;padding-top:6px;padding-bottom:6px}}
  body.bjpRoom #funPrompt,body.bjpRoom #spPrompt,body.bjpRoom #enterBtn,body.bjpRoom #exitBtn,body.bjpRoom #mapBtn{display:none !important}
  @media (max-width:700px){body.bjpStones #fcBtn,body.bjpStones #fcWheel{display:none !important}}
  #bjpMap{position:fixed;left:calc(96px + env(safe-area-inset-left));bottom:calc(224px + env(safe-area-inset-bottom));z-index:12;width:88px;height:88px;display:none;pointer-events:none;
    border-radius:10px;box-shadow:0 3px 12px rgba(0,0,0,.55);transform-origin:50% 0;transition:transform .5s ease-in}
  #bjpMap canvas{width:100%;height:100%;display:block;border-radius:10px} #bjpMap.on{display:block} #bjpMap.fold{transform:scaleY(.04)}
  body.modalOn #bjpMap,body.inSpell #bjpMap,body:has(#fcWheel.on) #bjpMap,body.bpOn #bjpMap{display:none}
  @media (min-width:701px){#bjpMap{left:calc(130px + env(safe-area-inset-left));bottom:calc(100px + env(safe-area-inset-bottom));width:132px;height:132px}}
  #bpPanel .bjpRow{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin:3px 0;direction:rtl} #bpPanel .bjpLtr{direction:ltr}
  #bpPanel .bjpSign{font-size:19px;font-weight:bold;color:#3a2410;margin:2px 0}
  #bpPanel .bjpPlan{position:relative;display:grid;grid-template-columns:repeat(3,96px);gap:6px;margin:4px auto;width:max-content;direction:ltr}
  #bpPanel .bjpCell{height:70px;border-radius:12px;border:3px solid #8a5a2a;background:#f6e8c4;padding:0;font-family:${FONT};font-size:14px;font-weight:bold;color:#3a2410;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}
  #bpPanel .bjpCell i{font-style:normal;font-size:24px} #bpPanel .bjpCell.ok{background:#c8f0b0;border-color:#2e7a2a}
  #bpPanel .bjpPlan canvas{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
  #bpPanel .bjpTile{width:68px;height:76px;border-radius:14px;border:3px solid #8a5a2a;background:#fff6e0;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;font-family:${FONT};font-size:30px;color:#3a2410}
  #bpPanel .bjpTile canvas{width:60px;height:60px;display:block} #bpPanel .bjpTile b{font-size:13px} #bpPanel .bjpTile.done{opacity:.3}
  #bpPanel .bjpTile u{position:absolute;top:-8px;right:-6px;text-decoration:none;font-size:16px;background:#2e7a2a;color:#fff;border-radius:10px;padding:0 6px}
  #bpPanel .bjpBig{min-width:76px;height:58px;border-radius:18px;border:3px solid #7a3a12;background:#fff0d0;font-size:30px;font-weight:bold;color:#3a2410;font-family:${FONT}}
  #bpPanel .bjpOk{min-width:110px;height:56px;border-radius:16px;border:3px solid #2e7a2a;background:#e8ffd8;font-size:22px;font-weight:bold;color:#1e4a1a;font-family:${FONT};padding:0 12px}
  #bpPanel .bjpRing{display:flex;align-items:center;gap:6px;justify-content:center;direction:ltr} #bpPanel .bjpRing span{font-size:15px;font-weight:bold;min-width:96px}
  #bpPanel .bjpPic{width:84px;height:84px;margin:0 auto;display:block}
  #bpPanel .bjpGl{animation:bpGlow 1s ease-in-out infinite} #bpPanel .bjpShake{animation:bpWig .5s ease-in-out 2}
  @media (max-width:700px){#bpPanel[data-kind^="bjp"] .tt{font-size:18px;margin-bottom:2px} #bpPanel .bjpPlan{grid-template-columns:repeat(3,76px);gap:5px} #bpPanel .bjpCell{height:58px;font-size:12px} #bpPanel .bjpCell i{font-size:20px}
    #bpPanel .bjpTile{width:56px;height:64px} #bpPanel .bjpTile canvas{width:48px;height:48px} #bpPanel .bjpRow{gap:5px} #bpPanel .bjpSign{font-size:16px} #bpPanel .bjpBig{min-width:62px;height:52px;font-size:26px} #bpPanel .bjpRing span{min-width:70px;font-size:13px} #bpPanel .bjpPic{width:64px;height:64px}}`;
  document.head.appendChild(s);
}
export const shake = (e) => { if (!e) return; e.classList.remove('bjpShake'); void e.offsetWidth; e.classList.add('bjpShake'); };
export const glowEl = (list, e) => { for (const q of list) if (q) q.classList.remove('bjpGl'); if (e) e.classList.add('bjpGl'); };

// ---- the parchment chip: spec { key, draw(x, s) } or null; fold() plays the closing fold ----
let chip = null, cv = null;
export function parchBg(x, s) { const g = x.createLinearGradient(0, 0, s, s); g.addColorStop(0, '#f6e8c0'); g.addColorStop(1, '#dcc490'); x.fillStyle = g; x.fillRect(0, 0, s, s); x.strokeStyle = '#8a5a2a'; x.lineWidth = s * 0.03; x.strokeRect(s * 0.03, s * 0.03, s * 0.94, s * 0.94); }
export function strip(spec) {
  if (!spec) { if (chip) chip.classList.remove('on', 'fold'); return; }
  bjpCss(); if (!chip) { chip = document.createElement('div'); chip.id = 'bjpMap'; cv = mk('canvas', null, chip); cv.width = cv.height = 176; document.body.appendChild(chip); }
  if (chip.dataset.k !== spec.key) { chip.dataset.k = spec.key; const x = cv.getContext('2d'); x.clearRect(0, 0, 176, 176); parchBg(x, 176); try { spec.draw(x, 176); } catch { /* ok */ } }
  chip.classList.remove('fold'); chip.classList.add('on');
}
export const stripOn = () => !!(chip && chip.classList.contains('on') && !chip.classList.contains('fold'));
export function fold() { if (chip) chip.classList.add('fold'); }
export const txt = (x, t, cx, cy, px, col = '#3a2410') => { x.save(); x.fillStyle = col; x.font = 'bold ' + px + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(t, cx, cy); x.restore(); };

// ---- step 1: the castle plan: 9 rooms in a 3 x 3 grid, the trail(s) drawn over it; tap the room where the trail ends ----
export function planPanel(P, { onPick }) {
  bjpCss(); const b = openPanel('bjpplan', T.mapTitle);
  const sg = mk('div', 'bjpSign', b, P.sign || ''); const grid = mk('div', 'bjpPlan', b), E = [];
  P.cells.forEach((k, i) => { const e = mk('button', 'bjpCell', grid); e.dataset.i = i; const [ic, nm] = ROOMS[k]; mk('i', null, e, i === P.start && P.arrows ? '⭐' : ic); mk('span', null, e, nm); e.setAttribute('aria-label', nm); E.push(e); tapOn(e, () => onPick(i)); });
  const c = mk('canvas', null, grid);
  const draw = () => { const r = grid.getBoundingClientRect(); if (!r.width) return; c.width = r.width * 2; c.height = r.height * 2; const x = c.getContext('2d'); x.scale(2, 2);
    const at = (i) => { const q = E[i].getBoundingClientRect(); return [q.left - r.left + q.width / 2, q.top - r.top + q.height / 2]; };
    (P.trails || []).forEach((tr, n) => { const off = (n - ((P.trails.length - 1) / 2)) * 7; x.fillStyle = tr.col; let k = 0;
      for (let s = 0; s + 1 < tr.path.length; s++) { const [a, b2] = at(tr.path[s]), [c2, d] = at(tr.path[s + 1]), len = Math.hypot(c2 - a, d - b2), ang = Math.atan2(d - b2, c2 - a);
        for (let u = 14; u < len - 8; u += 13) { const px = a + (c2 - a) * u / len - Math.sin(ang) * (off + (k % 2 ? 4 : -4)), py = b2 + (d - b2) * u / len + Math.cos(ang) * (off + (k % 2 ? 4 : -4)); x.save(); x.translate(px, py); x.rotate(ang + Math.PI / 2); x.beginPath(); x.ellipse(0, 0, 3, 5, 0, 0, 7); x.fill(); x.restore(); k++; } }
      const [ex, ey] = at(tr.path[tr.path.length - 1]); x.strokeStyle = tr.col; x.lineWidth = 2.5; x.beginPath(); x.arc(ex + off, ey - 24, 6, 0, 7); x.stroke(); });
    if (!P.arrows) { const [sx, sy] = at(P.start); star(x, sx - 30, sy - 22, 9, '#e8a020'); } };
  requestAnimationFrame(draw); setTimeout(draw, 400);
  return { shake: (i) => shake(E[i]), glow: (i) => glowEl(E, i == null ? null : E[i]), ok: (i) => E[i].classList.add('ok'), cell: (i) => center('.bjpCell[data-i="' + i + '"]'), sign: (t) => { sg.textContent = t; } };
}
// ---- step 5: the map's picture of the shield (or its words on level 3), a row of ↺ / ↻ per ring, ✔ ----
export function shieldPanel(n, goal, words, { onTurn, onOk }) {
  bjpCss(); const b = openPanel('bjpshield', T.shieldTitle);
  const top = mk('div', 'bjpRow', b);
  if (words) { const w = mk('div', null, top); words.forEach(t => mk('div', 'bjpSign', w, t)); } else { const c = canvasIn(top, 168, 168, (x) => { parchBg(x, 168); shieldArt(x, 168, goal, n); }); c.className = 'bjpPic'; mk('div', 'bjpSign', top, T.shieldAsk); }
  const R = [];
  for (let j = n - 1; j >= 0; j--) { const row = mk('div', 'bjpRing', b), l = mk('button', 'bjpBig', row, '↺'); if (n > 1) mk('span', null, row, n === 2 ? RING[j ? 0 : 2] : RING[2 - j]); const r = mk('button', 'bjpBig', row, '↻');
    l.dataset.k = j + 'ccw'; r.dataset.k = j + 'cw'; tapOn(l, () => onTurn(j, -1)); tapOn(r, () => onTurn(j, 1)); R[j] = { l, r }; }
  const ok = mk('button', 'bjpOk', mk('div', 'bjpRow', b), T.doneBtn); tapOn(ok, onOk);
  const all = () => [...R.flatMap(q => [q.l, q.r]), ok];
  return { glow: (j, d) => glowEl(all(), j === 'ok' ? ok : j == null ? null : d > 0 ? R[j].r : R[j].l), btn: (j, d) => center('.bjpBig[data-k="' + j + (d > 0 ? 'cw' : 'ccw') + '"]'), ok: () => center('.bjpOk'), shake: () => shake(ok) };
}
// ---- step 7: the keys (each drawn turned / mirrored as it hangs); done(i) fades it ----
export function keyPanel(keys, sign, { onPick }) {
  bjpCss(); const b = openPanel('bjpkeys', '🗝️ ' + sign);
  const row = mk('div', 'bjpRow bjpLtr', b), E = [];
  keys.forEach((k, i) => { const e = mk('button', 'bjpTile', row); e.dataset.i = i; canvasIn(e, 120, 120, (x) => { x.translate(60, 60); x.rotate((k.rot || 0) * Math.PI / 2); x.translate(-60, -60); keyArt(x, k.s, k.dot, 120, !!k.mir); }); E.push(e); tapOn(e, () => onPick(i)); });
  return { done: (i) => E[i].classList.add('done'), shake: (i) => shake(E[i]), glow: (i) => glowEl(E, i == null ? null : E[i]), tile: (i) => center('.bjpTile[data-i="' + i + '"]') };
}
// ---- step 8: the marks to tap in the order of the journey; then the goodbye button ----
export function marksPanel(list, sign, { onPick }) {
  bjpCss(); const b = openPanel('bjpmarks', T.marksTitle); mk('div', 'bjpSign', b, sign);
  const row = mk('div', 'bjpRow', b), E = [];
  list.forEach((k, i) => { const e = mk('button', 'bjpTile', row, ''); e.dataset.k = k; mk('span', null, e, MARKS[k][0]); mk('b', null, e, MARKS[k][1]); E.push(e); tapOn(e, () => onPick(k)); });
  return { done: (k, n) => { const e = E.find(q => q.dataset.k === k); if (e) { e.classList.add('done'); mk('u', null, e, String(n)); } }, shake: (k) => shake(E.find(q => q.dataset.k === k)), glow: (k) => glowEl(E, k ? E.find(q => q.dataset.k === k) : null), tile: (k) => center('.bjpTile[data-k="' + k + '"]'), sign: (t) => { const e = document.querySelector('#bpPanel .bjpSign'); if (e) e.textContent = t; } };
}
export function byePanel({ onClose }) { bjpCss(); const b = openPanel('bjpbye', T.mapTitle); mk('div', 'bjpSign', b, T.bye); const ok = mk('button', 'bjpOk', mk('div', 'bjpRow', b), '📜 ' + T.closeBtn); tapOn(ok, onClose); return { ok: () => center('.bjpOk'), glow: (on) => ok.classList.toggle('bjpGl', !!on) }; }

// ---- the book card and the keepsake: a torn corner of parchment with footprints and a small key ----
function corner(x, X0, Y0, w, h) {
  const g = x.createLinearGradient(X0, Y0, X0 + w, Y0 + h); g.addColorStop(0, '#f4e4b8'); g.addColorStop(1, '#d8bc84'); x.fillStyle = g;
  x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X0 + w, Y0); x.lineTo(X0 + w, Y0 + h * 0.55); for (let k = 0; k <= 8; k++) x.lineTo(X0 + w - k * w / 8, Y0 + h * 0.55 + (k / 8) * h * 0.45 + (k % 2 ? 6 : -6)); x.closePath(); x.fill();
  x.strokeStyle = '#8a5a2a'; x.lineWidth = 3; x.stroke();
}
function trail(x, X0, Y0, w, h) {
  x.fillStyle = '#5a3a1a';
  for (let k = 0; k < 7; k++) { const u = k / 6, px = X0 + w * (0.12 + u * 0.62), py = Y0 + h * (0.72 - Math.sin(u * 2.6) * 0.38), a = -0.6 + u; x.save(); x.translate(px + (k % 2 ? 5 : -5), py); x.rotate(a); x.beginPath(); x.ellipse(0, 0, w * 0.022, w * 0.036, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, -w * 0.05, w * 0.014, w * 0.014, 0, 0, 7); x.fill(); x.restore(); }
  x.save(); x.translate(X0 + w * 0.82, Y0 + h * 0.26); x.rotate(0.5); keyArt(x, 'heart', false, w * 0.26); x.restore();
  star(x, X0 + w * 0.9, Y0 + h * 0.12, w * 0.04, '#e8a020');
}
export function drawCard(x, cx, cy) { corner(x, cx - 120, cy - 150, 240, 290); trail(x, cx - 120, cy - 150, 240, 230); }
export function drawKeep(x, w, h) {
  corner(x, 0, 0, w, h); trail(x, 0, 0, w, h * 0.78);
  let key = null; try { key = window.__game.delight.sorting.house(); } catch { key = null; }
  const H = HOUSES[key] || HOUSES.gryf, k = Math.min(w / 240, h / 170);
  x.fillStyle = H.css; x.fillRect(w * 0.08, h * 0.76, w * 0.7, h * 0.14); x.strokeStyle = H.col2; x.lineWidth = 2 * k; x.strokeRect(w * 0.08, h * 0.76, w * 0.7, h * 0.14);
  txt(x, T.keep, w * 0.43, h * 0.83, Math.round(13 * k), '#fff8dc');
}
