// "לילה במגדל האסטרונומיה": the DOM side. The CSS (prefix bsk), the work card (#bskCard: a small cream chip that shows
// what the step asks: tool pictures, a list, a recipe) and the book card / keepsake drawings (the companion star).
import { FONT } from './adventure-b3-map-build.js';
import { mk } from './adventure-big-treasure-ui.js';
import { atlas, starArt } from './adventure-big-stars-art.js';
import { T, HOUSES } from './adventure-big-stars-words.js';

let css = false;
export function bskCss() {
  if (css) return; css = true;
  const s = document.createElement('style'); s.id = 'bskCss';
  s.textContent = `
  @media (max-width:700px){html body.bskHigh:not(:has(#advTogether.on)) #advHint{top:calc(128px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));transform:none;animation:none;max-width:calc(100vw - 120px);font-size:16px;padding-top:6px;padding-bottom:6px}}
  body.bskRoom #funPrompt,body.bskRoom #spPrompt,body.bskRoom #enterBtn,body.bskRoom #exitBtn,body.bskRoom #mapBtn{display:none !important}
  #bskCard{position:fixed;left:calc(96px + env(safe-area-inset-left));bottom:calc(224px + env(safe-area-inset-bottom));z-index:12;width:96px;height:96px;display:none;pointer-events:none;border-radius:12px;box-shadow:0 3px 12px rgba(0,0,0,.45)}
  #bskCard canvas{width:100%;height:100%;display:block;border-radius:12px} #bskCard.on{display:block}
  body.modalOn #bskCard,body.inSpell #bskCard,body:has(#fcWheel.on) #bskCard,body.bpOn #bskCard{display:none}
  @media (max-width:700px){#bskCard{left:auto;bottom:auto;right:calc(8px + env(safe-area-inset-right));top:calc(130px + env(safe-area-inset-top))}}
  @media (min-width:701px){#bskCard{left:calc(130px + env(safe-area-inset-left));bottom:calc(100px + env(safe-area-inset-bottom));width:150px;height:150px}}`;
  document.head.appendChild(s);
}
const txt = (x, t, cx, cy, px, col = '#3a2410') => { x.save(); x.fillStyle = col; x.font = 'bold ' + px + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(t, cx, cy, 280); x.restore(); };
function bg(x, s) { x.fillStyle = '#fff6dc'; x.fillRect(0, 0, s, s); x.strokeStyle = '#d8b040'; x.lineWidth = s * 0.035; x.strokeRect(s * 0.03, s * 0.03, s * 0.94, s * 0.94); }
// spec: { key, title, icons: [{ cell, tint (css), done, n }], lines: [text], rtl (icons run right to left) } or null
let chip = null, cv = null;
export function card(spec) {
  if (!spec) { if (chip) chip.classList.remove('on'); return; }
  bskCss(); if (!chip) { chip = document.createElement('div'); chip.id = 'bskCard'; cv = mk('canvas', null, chip); cv.width = cv.height = 300; document.body.appendChild(chip); }
  if (chip.dataset.k !== spec.key) {
    chip.dataset.k = spec.key; const x = cv.getContext('2d'), s = 300; x.clearRect(0, 0, s, s); bg(x, s);
    let y = 24; if (spec.title) { txt(x, spec.title, s / 2, 40, 34, '#3a2a6a'); y = 70; }
    const ic = spec.icons || [], ln = spec.lines || [];
    if (ic.length) {
      const per = ic.length > 4 ? 3 : 2, rows = Math.ceil(ic.length / per), c = Math.min((s - 30) / per, (s - y - 14 - ln.length * 44) / rows), img = atlas().image;
      ic.forEach((q, i) => { const k = Math.min(per, ic.length - Math.floor(i / per) * per), X = s / 2 + ((spec.rtl ? k - 1 - (i % per) : i % per) - (k - 1) / 2) * c - c / 2, Y = y + Math.floor(i / per) * c;
        x.save(); x.globalAlpha = q.done ? 0.28 : 1; try { x.drawImage(img, (q.cell % 8) * 128, Math.floor(q.cell / 8) * 128, 128, 128, X + 4, Y + 4, c - 8, c - 8); } catch { /* ok */ }
        if (q.tint) { x.globalCompositeOperation = 'source-atop'; } x.restore();
        if (q.tint) { x.fillStyle = q.tint; x.beginPath(); x.arc(X + c - 16, Y + 18, 12, 0, 7); x.fill(); x.strokeStyle = '#3a2a18'; x.lineWidth = 3; x.stroke(); }
        if (q.n != null) txt(x, String(q.n), X + 22, Y + c - 22, 40, '#2a1a0a');
        if (q.done) txt(x, '✔', X + c / 2, Y + c / 2, c * 0.5, '#2e7a2a'); });
      y += rows * c;
    }
    const lh = Math.min(52, (s - y - 10) / Math.max(1, ln.length)); ln.forEach((t, i) => txt(x, t, s / 2, y + lh * (i + 0.5), Math.min(38, lh * 0.74)));
  }
  chip.classList.add('on');
}
export const cardOn = () => !!(chip && chip.classList.contains('on'));
export function cardRect() { if (!cardOn()) return null; const r = chip.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }

// ---- the book card and the keepsake ----
export function drawCard(x, cx, cy) {
  x.save(); x.fillStyle = 'rgba(232,238,255,.9)'; x.beginPath(); x.ellipse(cx, cy + 20, 110, 120, 0, 0, 7); x.fill(); x.restore();
  starArt(x, cx, cy + 24, 190, false);
}
export function drawKeep(x, w, h) {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dfe8fa'); g.addColorStop(1, '#f6ecd0'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  let key = null; try { key = window.__game.delight.sorting.house(); } catch { key = null; }
  const H = HOUSES[key] || HOUSES.gryf, k = Math.min(w / 240, h / 170);
  starArt(x, w * 0.5, h * 0.42, 100 * k, true);
  x.fillStyle = H.css; x.fillRect(w * 0.12, h * 0.8, w * 0.76, h * 0.14); x.strokeStyle = H.col2; x.lineWidth = 2 * k; x.strokeRect(w * 0.12, h * 0.8, w * 0.76, h * 0.14);
  txt(x, T.keep, w * 0.5, h * 0.87, Math.round(13 * k), '#fff8dc');
}
