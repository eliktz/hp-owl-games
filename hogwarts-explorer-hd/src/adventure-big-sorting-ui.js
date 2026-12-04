// "טקס המיון": CSS (every class starts with "bs"), the panels in the long quests' shared bottom panel (openPanel from
// adventure-big-party-ui.js): the thinking game's choices (step 4) and the four crests (step 8: 2 x 2 on a phone, as #sortOv),
// the book card picture and the keepsake "הסמל של הבית" (the crest of the house saved by delight.js).
import { openPanel, center } from './adventure-big-party-ui.js';
import { FONT } from './adventure-b3-map-build.js';
import { T, HOUSES, SIGNS } from './adventure-big-sorting-words.js';
import { signArt } from './adventure-big-sorting-build.js';

let css = false;
export function bsCss() {
  if (css) return; css = true;
  const s = document.createElement('style'); s.id = 'bsCss';
  s.textContent = `
  @media (max-width:700px){html body.bsHigh:not(:has(#advTogether.on)) #advHint{top:calc(128px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));transform:none;animation:none;max-width:calc(100vw - 120px);font-size:16px;padding-top:6px;padding-bottom:6px}}
  #bpPanel .bsRow{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:4px 0}
  #bpPanel .bsSg{width:84px;height:92px;border-radius:16px;border:3px solid #6a7ab8;background:#eef0ff;padding:2px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:${FONT}}
  #bpPanel .bsSg canvas{width:60px;height:60px} #bpPanel .bsSg b{font-size:14px;color:#1d2a5a} #bpPanel .bsSg.ok{border-color:#2e7a2a;background:#e8ffd8}
  #bpPanel .bsGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:4px auto;max-width:520px}
  @media (max-width:700px){#bpPanel .bsGrid{grid-template-columns:repeat(2,1fr);max-width:250px;gap:8px}}
  #bpPanel .bsCr{aspect-ratio:1;min-height:96px;border-radius:22px;border:5px solid #ffd76a;color:#fff;font-family:${FONT};display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;text-shadow:0 2px 0 #000}
  #bpPanel .bsCr i{font-style:normal;font-size:48px;line-height:1.1} #bpPanel .bsCr b{font-size:15px}
  #bpPanel .bsCr.mine{border-color:#fff;box-shadow:0 0 0 4px #ffd76a,0 0 26px rgba(255,215,106,.95)}
  #bpPanel .bsStay{font-size:20px;font-weight:bold;padding:8px 20px;border-radius:18px;border:3px solid #7a3a12;background:#7a3a12;color:#ffe9a8;min-height:52px;margin:6px 0 2px}
  #bpPanel .bsGl{animation:bpGlow 1s ease-in-out infinite} #bpPanel .bsWig{animation:bpWig .5s ease-in-out}`;
  document.head.appendChild(s);
}
const mk = (tag, cls, parent, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; parent.appendChild(e); return e; };
const wig = (e) => { if (!e) return; e.classList.remove('bsWig'); void e.offsetWidth; e.classList.add('bsWig'); };
const click = (e, fn) => e.addEventListener('click', (ev) => { ev.stopPropagation(); fn(); });
function canvasIn(parent, w, h, fn) { const c = mk('canvas', null, parent); c.width = w; c.height = h; try { fn(c.getContext('2d'), w, h); } catch { /* ok */ } return c; }

// ---- step 4: three signs to choose what comes next ----
export function patPanel(opts, { onPick }) {
  bsCss(); const b = openPanel('bspat', T.patTitle);
  const row = mk('div', 'bsRow', b), E = [];
  opts.forEach((k, j) => { const e = mk('button', 'bsSg', row); e.dataset.i = j; e.setAttribute('aria-label', SIGNS[k]); canvasIn(e, 120, 120, (x, w) => { x.fillStyle = '#1e2850'; x.beginPath(); x.arc(w / 2, w / 2, w * 0.47, 0, 7); x.fill(); signArt(x, k, w / 2, w / 2, w * 0.34); }); mk('b', null, e, SIGNS[k]); E.push(e); click(e, () => onPick(j)); });
  return { wiggle: (j) => wig(E[j]), ok: (j) => E[j] && E[j].classList.add('ok'), glow: (j, on) => { E.forEach(e => e.classList.remove('bsGl')); if (on && E[j]) E[j].classList.add('bsGl'); }, sg: (j) => center('.bsSg[data-i="' + j + '"]') };
}
// ---- step 8: the four crests; a saved house first, shining, with "נשאר ב..." ----
export function crestPanel(mine, { onPick }) {
  bsCss(); const b = openPanel('bscrest', T.crestTitle);
  const list = HOUSES.slice(); const m = list.findIndex(h => h.key === mine); if (m > 0) list.unshift(list.splice(m, 1)[0]);
  let stay = null;
  if (m >= 0) { stay = mk('button', 'bsStay', b, T.stay(list[0].name)); stay.dataset.k = list[0].key; click(stay, () => onPick(list[0].key)); }
  const grid = mk('div', 'bsGrid', b), E = {};
  for (const h of list) { const e = mk('button', 'bsCr' + (h.key === mine ? ' mine' : ''), grid); e.dataset.k = h.key; e.setAttribute('aria-label', h.name); e.style.background = 'radial-gradient(circle at 40% 30%,' + h.col + ',#150b30)'; mk('i', null, e, h.ico); mk('b', null, e, h.name); E[h.key] = e; click(e, () => onPick(h.key)); }
  return { glow: (on) => { const e = stay || E[list[0].key]; if (e) e.classList.toggle('bsGl', !!on); }, cr: (k) => center('.bsCr[data-k="' + k + '"]'), stay: () => (stay ? center('.bsStay') : null), order: () => list.map(h => h.key) };
}

// ---- the book card and the keepsake ----
function parchment(x, X0, Y0, w, h) { const g = x.createLinearGradient(0, Y0, 0, Y0 + h); g.addColorStop(0, '#f6ecd4'); g.addColorStop(1, '#e0cc9c'); x.fillStyle = g; x.fillRect(X0, Y0, w, h); x.strokeStyle = '#8a6a3a'; x.lineWidth = 4; x.strokeRect(X0 + 6, Y0 + 6, w - 12, h - 12); }
export function hatArt(x, cx, cy, s) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  x.fillStyle = '#6b4a2a'; x.beginPath(); x.ellipse(0, 40, 70, 14, 0, 0, 7); x.fill();
  x.beginPath(); x.moveTo(-38, 38); x.lineTo(-22, -20); x.quadraticCurveTo(-8, -60, 10, -58); x.quadraticCurveTo(34, -62, 40, -40); x.lineTo(14, -30); x.lineTo(30, 38); x.fill();
  x.fillStyle = '#1c1108'; x.save(); x.translate(-14, 0); x.rotate(0.3); x.fillRect(-9, -3, 18, 6); x.restore(); x.save(); x.translate(12, 0); x.rotate(-0.3); x.fillRect(-9, -3, 18, 6); x.restore(); x.fillRect(-14, 18, 26, 5);
  x.restore();
}
function crest(x, h, cx, cy, s) {
  x.save(); x.translate(cx, cy); x.fillStyle = h.col; x.strokeStyle = h.col2; x.lineWidth = s * 0.08;
  x.beginPath(); x.moveTo(-s * 0.5, -s * 0.55); x.lineTo(s * 0.5, -s * 0.55); x.lineTo(s * 0.5, s * 0.05); x.quadraticCurveTo(s * 0.48, s * 0.5, 0, s * 0.62); x.quadraticCurveTo(-s * 0.48, s * 0.5, -s * 0.5, s * 0.05); x.closePath(); x.fill(); x.stroke();
  x.font = Math.round(s * 0.55) + 'px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(h.ico, 0, -s * 0.02); x.restore();
}
export function drawCard(x, cx, cy) {
  parchment(x, cx - 120, cy - 150, 240, 290);
  hatArt(x, cx, cy - 20, 1.3);
  HOUSES.forEach((h, i) => crest(x, h, cx - 84 + i * 56, cy + 100, 44));
  x.save(); x.font = '28px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🕯️', cx - 85, cy - 115); x.fillText('✨', cx + 85, cy - 115); x.restore();
}
export function drawKeep(x, w, h) {
  parchment(x, 0, 0, w, h);
  let key = null; try { key = window.__game.delight.sorting.house(); } catch { key = null; }
  const H = HOUSES.find(q => q.key === key) || HOUSES[0], k = Math.min(w / 240, h / 170);
  crest(x, H, w / 2, h * 0.58, 92 * k);
  x.save(); x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#3a2060'; x.font = 'bold ' + Math.round(15 * k) + 'px ' + FONT; x.fillText(T.keep + ': ' + H.name, w / 2, h * 0.17); x.restore();
}
