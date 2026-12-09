// "יום החיות של האגריד": CSS (every class starts with "bcr"), the feed list strip (step 1; pictures only, never takes a
// touch), and the panels in the long quests' shared bottom panel (openPanel): the bow (step 2), the fish (step 2), the
// blankets and the egg thermometer (step 3). Sorting, weights, card art and the keepsake in -ui2.js. Every button: tapOn.
import { openPanel, center } from './adventure-big-party-ui.js';
import { tapOn, mk, canvasIn } from './adventure-big-treasure-ui.js';
import { FONT } from './adventure-b3-map-build.js';
import { T, FEED } from './adventure-big-creatures-words.js';
import { thingArt } from './adventure-big-creatures-build.js';
export { drawCard, drawKeep, sortPanel, weighPanel } from './adventure-big-creatures-ui2.js';

let css = false;
export function bcrCss() {
  if (css) return; css = true;
  const s = document.createElement('style'); s.id = 'bcrCss';
  s.textContent = `
  @media (max-width:700px){html body.bcrHigh:not(:has(#advTogether.on)) #advHint{top:calc(128px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));transform:none;animation:none;max-width:calc(100vw - 120px);font-size:16px;padding-top:6px;padding-bottom:6px}}
  body.bcrYard #funPrompt,body.bcrYard #spPrompt{display:none !important}
  #bcrFeed{position:fixed;left:calc(10px + env(safe-area-inset-left));bottom:calc(12px + env(safe-area-inset-bottom));z-index:12;display:none;gap:6px;padding:6px 8px;border-radius:16px;
    background:rgba(40,24,10,.78);border:2px solid #d8a830;pointer-events:none;direction:rtl;font-family:${FONT}}
  #bcrFeed.on{display:flex} @media (max-width:700px){#bcrFeed.on{display:none}} body.modalOn #bcrFeed,body.inSpell #bcrFeed,body:has(#fcWheel.on) #bcrFeed{display:none}
  #bcrFeed .bcrK{position:relative;width:66px;height:66px;border-radius:12px;background:#fff4dc}
  #bcrFeed .bcrK canvas{width:66px;height:66px;display:block} #bcrFeed .bcrK.got{background:#c8f0b0}
  #bcrFeed .bcrK.got::after{content:'✔';position:absolute;right:-4px;top:-8px;font-size:22px;color:#2e8a2a;text-shadow:0 0 3px #fff}
  @media (min-width:701px){#bcrFeed{left:calc(130px + env(safe-area-inset-left));bottom:calc(20px + env(safe-area-inset-bottom))}}
  #bpPanel .bcrRow{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin:3px 0;direction:rtl}
  #bpPanel .bcrBig{min-width:170px;height:84px;border-radius:22px;border:4px solid #8a5a2a;background:#fff4dc;font-size:32px;font-weight:bold;color:#3a2410;font-family:${FONT}}
  #bpPanel .bcrDots{font-size:30px;letter-spacing:6px;min-height:40px;color:#c8a050} #bpPanel .bcrDots b{color:#e07a20}
  #bpPanel .bcrSign{font-size:20px;font-weight:bold;color:#3a2410;margin:2px 0}
  #bpPanel .bcrTile{width:58px;height:58px;border-radius:14px;border:3px solid #8a5a2a;background:#fff4dc;padding:0;display:flex;align-items:center;justify-content:center;position:relative;font-family:${FONT}}
  #bpPanel .bcrTile canvas{width:46px;height:46px;display:block} #bpPanel .bcrTile.used{visibility:hidden}
  #bpPanel .bcrTile.sel{border:4px solid #e0a020;box-shadow:0 0 14px rgba(255,200,60,.95)}
  #bpPanel .bcrTile i{position:absolute;bottom:-2px;left:0;right:0;font-style:normal;font-size:12px;letter-spacing:-1px;line-height:1}
  #bpPanel .bcrPile{min-height:46px;display:flex;flex-wrap:wrap;gap:3px;justify-content:center;align-items:center;font-size:30px}
  #bpPanel .bcrOk{min-width:110px;height:58px;border-radius:16px;border:3px solid #2e7a2a;background:#e8ffd8;font-size:24px;font-weight:bold;color:#1e4a1a;font-family:${FONT}}
  #bpPanel .bcrTherm{display:flex;align-items:center;justify-content:center;gap:8px;font-size:22px;font-weight:bold;color:#3a2410}
  #bpPanel .bcrTherm canvas{width:150px;height:34px}
  #bpPanel .bcrBox{min-width:74px;height:62px;border-radius:14px;border:3px solid #8a5a2a;background:#f4e4c0;padding:2px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:${FONT};font-size:14px;font-weight:bold;color:#3a2410}
  #bpPanel .bcrBox canvas{width:34px;height:34px}
  #bpPanel .bcrGl{animation:bpGlow 1s ease-in-out infinite} #bpPanel .bcrWig{animation:bpWig .5s ease-in-out}
  #bpPanel .bcrShake{animation:bpWig .5s ease-in-out 2}
  @media (max-width:700px){#bpPanel[data-kind^="bcr"] .tt{font-size:18px;margin-bottom:2px} #bpPanel .bcrTile{width:50px;height:50px} #bpPanel .bcrTile canvas{width:40px;height:40px} #bpPanel .bcrRow{gap:5px} #bpPanel .bcrBox{min-width:58px;height:58px;font-size:13px} #bpPanel .bcrBig{min-width:150px;height:76px;font-size:28px} #bpPanel .bcrTherm canvas{width:120px}}`;
  document.head.appendChild(s);
}
export const wig = (e, k = 'bcrWig') => { if (!e) return; e.classList.remove(k); void e.offsetWidth; e.classList.add(k); };
export const glowEl = (list, e) => { for (const q of list) if (q) q.classList.remove('bcrGl'); if (e) e.classList.add('bcrGl'); };
export const tileArt = (parent, k, metal) => canvasIn(parent, 96, 96, (x) => thingArt(x, k, 96, metal));

// ---- step 1: the feed list (pictures; a tick when found). list null: hidden ----
let strip = null;
export function feedStrip(list, found = []) {
  if (!list) { if (strip) strip.classList.remove('on'); return; }
  bcrCss(); if (!strip) { strip = document.createElement('div'); strip.id = 'bcrFeed'; document.body.appendChild(strip); }
  if (strip.dataset.k !== list.join(',')) { strip.innerHTML = ''; strip.dataset.k = list.join(','); for (const k of list) { const e = mk('div', 'bcrK', strip); e.dataset.k = k; e.setAttribute('aria-label', FEED[k]); tileArt(e, k); } }
  for (const e of strip.children) e.classList.toggle('got', found.includes(e.dataset.k));
  strip.classList.add('on');
}
// ---- step 2: the bow: one big button, then three dots count while nobody touches ----
export function bowPanel({ onBow }) {
  bcrCss(); const b = openPanel('bcrbow', T.s2in);
  const btn = mk('button', 'bcrBig', mk('div', 'bcrRow', b), T.bowBtn); const dots = mk('div', 'bcrDots', b, '');
  tapOn(btn, onBow);
  return { dots: (n) => { dots.innerHTML = n < 0 ? '' : '<b>' + '●'.repeat(n) + '</b>' + '○'.repeat(Math.max(0, 3 - n)); }, hideBtn: (on) => { btn.style.visibility = on ? 'hidden' : ''; }, glow: (on) => btn.classList.toggle('bcrGl', !!on), btn: () => center('.bcrBig') };
}
// ---- step 2: the fish: Hagrid's sign, the fish given so far, the basket (7 fish), ✔ ----
export function fishPanel(sign, { onFish, onOk }) {
  bcrCss(); const b = openPanel('bcrfish', T.fishTitle);
  mk('div', 'bcrSign', b, sign); const pile = mk('div', 'bcrPile', b, '');
  const row = mk('div', 'bcrRow', b), F = [];
  for (let i = 0; i < 7; i++) { const e = mk('button', 'bcrTile', row); e.dataset.i = i; e.setAttribute('aria-label', T.fishAria); tileArt(e, 'fish'); F.push(e); tapOn(e, () => { if (!e.classList.contains('used')) onFish(i); }); }
  const ok = mk('button', 'bcrOk', mk('div', 'bcrRow', b), T.doneBtn); tapOn(ok, onOk);
  return {
    set(n) { pile.textContent = n ? '🐟'.repeat(n) : '·'; F.forEach((e, i) => e.classList.toggle('used', i < n)); },
    sign(t) { b.querySelector('.bcrSign').textContent = t; },
    shake: () => wig(pile, 'bcrShake'),
    glow(which) { glowEl([...F, ok], which === 'ok' ? ok : which === 'fish' ? F.find(e => !e.classList.contains('used')) : null); },
    fish: () => center('.bcrTile:not(.used)'), ok: () => center('.bcrOk'),
  };
}
// ---- step 3: the egg thermometer (target suns) and the blankets (each with its suns) ----
export function sunsArt(x, w, h, n, max = 8) { x.clearRect(0, 0, w, h); const r = Math.min(h * 0.42, w / (max * 2.3)); for (let i = 0; i < n; i++) { const cx = r * 1.2 + i * r * 2.3, cy = h / 2; x.fillStyle = '#ffb020'; x.beginPath(); x.arc(cx, cy, r * 0.62, 0, 7); x.fill(); x.strokeStyle = '#ff8a10'; x.lineWidth = 2; for (let k = 0; k < 8; k++) { const a = k * 0.785; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.75, cy + Math.sin(a) * r * 0.75); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); } } }
const BL_COL = ['#e8908a', '#8ab0e8', '#a8d88a', '#e8c86a', '#c8a0e0', '#f0a860'];
function blanketArt(x, w, h, n, j) { x.fillStyle = BL_COL[j % 6]; x.beginPath(); x.roundRect(4, 6, w - 8, h - 12, 8); x.fill(); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 2; for (let k = 1; k < 3; k++) { x.beginPath(); x.moveTo(4, 6 + k * (h - 12) / 3); x.lineTo(w - 4, 6 + k * (h - 12) / 3); x.stroke(); } x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#3a2410'; x.fillText(n + '☀', w / 2, h / 2 + 1); }
export function blanketPanel(want, opts, need, { onPick }) {
  bcrCss(); const b = openPanel('bcrblanket', T.blanketTitle);
  const th = mk('div', 'bcrTherm', b); mk('span', null, th, '🥚 ' + want + ' ☀'); const cv = canvasIn(th, 300, 68, (x, w, h) => sunsArt(x, w, h, want));
  const sub = mk('div', 'bcrSign', b, T.pickN(need));
  const row = mk('div', 'bcrRow', b), E = [];
  opts.forEach((n, j) => { const e = mk('button', 'bcrTile', row); e.dataset.j = j; e.dataset.n = n; e.setAttribute('aria-label', T.sunsAria(n)); canvasIn(e, 96, 96, (x) => blanketArt(x, 96, 96, n, j)); E.push(e); tapOn(e, () => { if (!e.classList.contains('sel')) onPick(j); }); });
  return {
    sel: (j, on) => E[j].classList.toggle('sel', on), clear: () => E.forEach(e => e.classList.remove('sel')),
    wobble: () => wig(cv, 'bcrShake'), sub: (t) => { sub.textContent = t; },
    glow: (j) => glowEl(E, j == null ? null : E[j]), tile: (j) => center('.bcrTile[data-j="' + j + '"]'),
  };
}
