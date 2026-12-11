// "שיעור שיקויים": the bigger panels. 5 the recipe rows (a colour + a count per row) with a jar tile per colour, 6 the
// stirring line with the two big ↻ / ↺ buttons, 7 Snape's sample vial and the dropper bottles, 8 how many vials (three
// number choices) and the vials to fill. All in the shared bottom panel (openPanel), every button tapOn.
import { openPanel, center } from './adventure-big-party-ui.js';
import { tapOn, mk, canvasIn } from './adventure-big-treasure-ui.js';
import { T, COL } from './adventure-big-potion-words.js';
import { bpoCss, shake, glowEl } from './adventure-big-potion-ui.js';
import { jarArt, dropperArt, vialArt, CSS } from './adventure-big-potion-art.js';

const dot = (p, c, big = 20) => { const e = mk('span', null, p, ''); e.style.cssText = `display:inline-block;width:${big}px;height:${big}px;border-radius:50%;background:${CSS[c] || c};border:2px solid #2a2a2a;vertical-align:middle;margin:0 2px`; return e; };

// ---- step 5: rows [{ c, n, sum: [a, b] | null }], jar tiles per colour; set(row, count) ----
export function rowPanel(rows, kinds, { onAdd }) {
  bpoCss(); const b = openPanel('bporow', '📜 ' + T.rowTitle);
  const list = mk('div', 'bpoRow', b), R = [];
  rows.forEach((r, i) => { const e = mk('div', 'bpoSign', list); e.style.cssText = 'padding:0 8px;border-radius:12px;background:#fff8e4;border:2px solid #d8b070'; dot(e, r.c); mk('span', null, e, ' × ' + (r.sum ? r.sum[0] + '+' + r.sum[1] : r.n)); const pr = mk('span', null, e, ''); pr.style.cssText = 'margin-right:4px;color:#2e7a2a'; R.push({ e, pr }); });
  const row = mk('div', 'bpoRow', b), E = [];
  kinds.forEach((k) => { const e = mk('button', 'bpoTile', row); e.dataset.k = k; e.setAttribute('aria-label', COL[k]); canvasIn(e, 112, 128, (x) => { x.translate(-8, 0); jarArt(x, 'round', k, 128); }); E.push(e); tapOn(e, () => onAdd(k)); });
  return {
    set(i, n) { R.forEach((r, j) => { r.e.style.opacity = j < i ? '0.55' : '1'; r.e.style.outline = j === i ? '3px solid #ffb020' : 'none'; r.pr.textContent = j < i ? ' ✔' : j === i && n ? ' ' + '•'.repeat(n) : ''; }); },
    shake: (i) => shake(R[i] && R[i].e), glow: (k) => glowEl(E, k ? E.find(e => e.dataset.k === k) : null), tile: (k) => center('.bpoTile[data-k="' + k + '"]'),
  };
}
// ---- step 6: the stirring line (seq of 'cw' / 'ccw', gap = index shown as "?" or -1) and ↻ / ↺ ----
export function stirPanel({ onTurn }) {
  bpoCss(); const b = openPanel('bpostir', '🥄 ' + T.stirTitle);
  const sg = mk('div', 'bpoSign', b, ''), line = mk('div', 'bpoRow bpoLtr', b);
  const row = mk('div', 'bpoRow bpoLtr', b), cw = mk('button', 'bpoBig', row, '↻'), ccw = mk('button', 'bpoBig', row, '↺');
  cw.dataset.k = 'cw'; ccw.dataset.k = 'ccw'; tapOn(cw, () => onTurn('cw')); tapOn(ccw, () => onTurn('ccw'));
  let A = [];
  return {
    show(seq, gap, sign) { sg.textContent = sign || ''; line.innerHTML = ''; A = seq.map((d, i) => { const e = mk('span', null, line, i === gap ? '?' : d === 'cw' ? '↻' : '↺'); e.style.cssText = 'font-size:30px;font-weight:bold;width:38px;height:44px;line-height:44px;border-radius:10px;background:#f0e8d8;color:#5a3a1a;display:inline-block'; return e; }); },
    set(n, seq) { A.forEach((e, i) => { e.style.background = i < n ? '#c8f0b0' : '#f0e8d8'; if (i < n && seq) e.textContent = seq[i] === 'cw' ? '↻' : '↺'; }); },
    shake: () => shake(line), glow: (k) => glowEl([cw, ccw], k === 'cw' ? cw : k === 'ccw' ? ccw : null), btn: (k) => center('.bpoBig[data-k="' + k + '"]'),
  };
}
// ---- step 7: Snape's sample (a vial of the colour), the drops chosen so far, the dropper bottles ----
export function colourPanel(drops, { onDrop }) {
  bpoCss(); const b = openPanel('bpocol', '🎨 ' + T.colTitle);
  const top = mk('div', 'bpoRow', b), sample = mk('div', null, top), mix = mk('div', 'bpoPile', top), sg = mk('div', 'bpoSign', b, '');
  sample.style.cssText = 'width:52px;height:60px'; mix.style.minWidth = '90px';
  const row = mk('div', 'bpoRow', b), E = [];
  drops.forEach((k) => { const e = mk('button', 'bpoTile', row); e.dataset.k = k; e.setAttribute('aria-label', COL[k]); canvasIn(e, 112, 128, (x) => { x.translate(-8, 0); dropperArt(x, k, 128); }); E.push(e); tapOn(e, () => onDrop(k)); });
  return {
    target(c, sign) { sample.innerHTML = ''; const cv = canvasIn(sample, 104, 120, (x) => { x.translate(-12, -4); vialArt(x, 128, 0.85, CSS[c]); }); cv.style.cssText = 'width:52px;height:60px'; sg.textContent = sign; },
    chosen(list, show) { mix.innerHTML = ''; list.forEach(c => dot(mix, c, 26)); if (show) { mk('span', null, mix, ' = '); dot(mix, show, 32); } },
    shake: () => shake(mix), glow: (k) => glowEl(E, k ? E.find(e => e.dataset.k === k) : null), tile: (k) => center('.bpoTile[data-k="' + k + '"]'),
  };
}
// ---- step 8: how many vials (choices), then the vials to fill ----
export function numPanel(sign, choices, { onNum }) {
  bpoCss(); const b = openPanel('bponum', '✨ ' + T.howMany);
  mk('div', 'bpoSign', b, sign); const row = mk('div', 'bpoRow bpoLtr', b), E = [];
  choices.forEach((n) => { const e = mk('button', 'bpoBig', row, String(n)); e.dataset.n = n; E.push(e); tapOn(e, () => onNum(n)); });
  return { shake: (n) => shake(E.find(e => +e.dataset.n === n)), glow: (n) => glowEl(E, E.find(e => +e.dataset.n === n) || null), btn: (n) => center('.bpoBig[data-n="' + n + '"]') };
}
export function fillPanel(n, col, { onFill }) {
  bpoCss(); const b = openPanel('bpofill', '✨ ' + T.fill3);
  const row = mk('div', 'bpoRow', b), E = [];
  for (let i = 0; i < n; i++) { const e = mk('button', 'bpoTile', row); e.dataset.i = i; canvasIn(e, 112, 128, (x) => { x.translate(-8, 0); vialArt(x, 128, 0); }); E.push(e); tapOn(e, () => onFill(i)); }
  return {
    fill(i) { const e = E[i]; e.innerHTML = ''; canvasIn(e, 112, 128, (x) => { x.translate(-8, 0); vialArt(x, 128, 0.85, col); }); e.disabled = true; },
    glow: (i) => glowEl(E, i == null ? null : E[i]), tile: (i) => center('.bpoTile[data-i="' + i + '"]'),
  };
}
