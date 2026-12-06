// "אוצר הקונדסאים": three more puzzle panels in the long quests' shared bottom panel: the bottles and the scale (step 5),
// the Great Hall goblets on a little map of the hall (step 7), the chest's keys and locks (step 9). CSS: -ui.js btCss().
import { openPanel, center } from './adventure-big-party-ui.js';
import { shape } from './adventure-big-treasure-build.js';
import { btCss, mk, wig, click, tapOn, glowOne, canvasIn } from './adventure-big-treasure-ui.js';
import { T, WALL, KEYS, SHAPES } from './adventure-big-treasure-words.js';

// ---- step 5: bottles [{ col, name }]; the scale shows the last two tapped; the button picks the selected one ----
export function drawBottle(x, col, w, h) { x.clearRect(0, 0, w, h); x.fillStyle = '#8a6a4a'; x.fillRect(w * 0.4, 0, w * 0.2, h * 0.12); x.fillStyle = col; x.beginPath(); x.moveTo(w * 0.36, h * 0.12); x.lineTo(w * 0.64, h * 0.12); x.lineTo(w * 0.64, h * 0.32); x.quadraticCurveTo(w * 0.95, h * 0.42, w * 0.9, h * 0.7); x.lineTo(w * 0.88, h * 0.96); x.lineTo(w * 0.12, h * 0.96); x.lineTo(w * 0.1, h * 0.7); x.quadraticCurveTo(w * 0.05, h * 0.42, w * 0.36, h * 0.32); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(w * 0.22, h * 0.45, w * 0.1, h * 0.35); }
export function weigh(bottles, { onTap, onChoose }) {
  btCss(); const b = openPanel('btweigh', '⚖️ ' + T.weigh);
  const cv = mk('canvas', 'btScale', b); cv.width = 440; cv.height = 168;
  const row = mk('div', 'btGrid', b), E = [];
  bottles.forEach((bt, i) => { const e = mk('button', 'btBtl', row); e.dataset.i = i; canvasIn(e, 44, 66, (x, w, h) => drawBottle(x, bt.col, w, h)); mk('b', null, e, bt.name); E.push(e); click(e, () => onTap(i)); });
  const go = mk('button', 'btBig', b, T.heavyBtn); go.dataset.k = 'heavy'; click(go, () => onChoose());
  function scale(a, c, tip) {   // a, c: bottle indices on the left / right pan (or -1); tip: -1 left down, 1 right down, 0 level
    const x = cv.getContext('2d'), W = cv.width, H = cv.height; x.clearRect(0, 0, W, H);
    x.fillStyle = '#6a4a2a'; x.fillRect(W / 2 - 8, 40, 16, H - 50); x.fillRect(W / 2 - 60, H - 14, 120, 12);
    const ang = tip * 0.22; x.save(); x.translate(W / 2, 46); x.rotate(ang); x.fillStyle = '#c89a30'; x.fillRect(-170, -6, 340, 12); x.restore();
    for (const [s, i] of [[-1, a], [1, c]]) { const px = W / 2 + s * 170 * Math.cos(ang), py = 46 + s * 170 * Math.sin(ang);
      x.strokeStyle = '#8a6a2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 40, py + 60); x.moveTo(px, py); x.lineTo(px + 40, py + 60); x.stroke();
      x.fillStyle = '#c89a30'; x.fillRect(px - 50, py + 60, 100, 8);
      if (i >= 0) { x.save(); x.translate(px - 22, py + 6); drawBottle(x, bottles[i].col, 44, 54); x.restore(); } }
  }
  scale(-1, -1, 0);
  return { scale, sel(i) { E.forEach((e, k) => e.classList.toggle('sel', k === i)); }, no(i) { if (E[i]) { E[i].classList.add('no'); wig(E[i]); } }, wiggle: (i) => wig(E[i]), glow: (i, on) => glowOne(E, i, on),
    bottle: (i) => center('.btBtl[data-i="' + i + '"]'), btn: () => center('.btBig') };
}

// ---- step 7: the hall seen from the door (window at the top): four tables in two columns and two rows;
// tables [{ col (css), side: 0 left / 1 right, row: 'win' | 'door' }], gobs [{ t, e: 0 the table's window end / 1 its door end }] ----
export function hall(tables, gobs, clues, shown, { onPick, onMore }) {
  btCss(); const b = openPanel('btgob', '🏆 הגביעים באולם הגדול');
  const cl = mk('div', 'clues', b); const more = mk('button', 'more', b, T.clueBtn);
  const draw = () => { cl.innerHTML = ''; for (let k = 0; k < shown.n; k++) mk('div', 'clue', cl, (k + 1) + '. ' + clues[k]); more.style.display = shown.n < clues.length ? '' : 'none'; };
  click(more, () => { if (shown.n < clues.length) { shown.n++; draw(); onMore(shown.n - 1); } });
  mk('div', 'btTapIt', b, T.gobTap);
  const H = mk('div', 'btHall', b), E = [];
  const top = mk('div', 'btW', H, WALL.win); top.style.top = '2px'; const bot = mk('div', 'btW', H, WALL.door); bot.style.bottom = '2px';
  const tx = (t) => (t.side ? 170 : 50), ty = (t) => (t.row === 'win' ? 26 : 132);
  for (const t of tables) { const e = mk('div', 'btT', H); e.style.left = tx(t) + 'px'; e.style.top = ty(t) + 'px'; e.style.background = t.col; }
  gobs.forEach((g, i) => { const t = tables[g.t], e = mk('button', 'btGob', H, '🏆'); e.dataset.i = i; e.style.left = (tx(t) + 15) + 'px'; e.style.top = (ty(t) + (g.e ? 72 : 22)) + 'px'; e.setAttribute('aria-label', 'גביע ' + (i + 1)); E.push(e); tapOn(e, () => onPick(i)); });
  draw();
  return { draw, wiggle: (i) => wig(E[i]), no: (i) => E[i] && E[i].classList.add('no'), ok: (i) => E[i] && E[i].classList.add('ok'), glow: (i, on) => glowOne(E, i, on), gob: (i) => center('.btGob[data-i="' + i + '"]'), more: () => center('.more') };
}

// ---- step 9: keys (rune, bottle, star) and locks (the same shapes, shuffled; L2 turned, L3 mirrored + turned) ----
export function locks(keys, lockKinds, used, open, lv, { onKey, onLock }) {
  btCss(); const b = openPanel('btlocks', '🔐 ' + T.lockPick);
  const kr = mk('div', 'btGrid', b), lr = mk('div', 'btGrid', b), KE = [], LE = [];
  keys.forEach((k, i) => { const e = mk('button', 'btKey', kr); e.dataset.i = i; e.setAttribute('aria-label', KEYS[k]); canvasIn(e, 132, 132, (x, w) => { shape(x, k, w, '#ffd84a', '#7a5010'); }); if (used[i]) e.classList.add('used'); KE.push(e); click(e, () => onKey(i)); });
  lockKinds.forEach((k, i) => { const e = mk('button', 'btLock', lr); e.dataset.i = i; e.setAttribute('aria-label', SHAPES[k]); const c = canvasIn(e, 132, 132, (x, w) => { x.fillStyle = '#5a5060'; x.fillRect(10, 10, w - 20, w - 20); shape(x, k, w, '#1a1420', '#c8b8a0'); });
    if (lv >= 2) c.style.transform = (lv >= 3 ? 'scaleX(-1) ' : '') + 'rotate(' + (lv >= 3 ? 90 : 90) + 'deg)'; if (open[i]) e.classList.add('ok'); LE.push(e); click(e, () => onLock(i)); });
  return { sel(i) { KE.forEach((e, k) => e.classList.toggle('sel', k === i)); }, used: (i) => KE[i] && KE[i].classList.add('used'), open: (i) => LE[i] && LE[i].classList.add('ok'), hop: (i) => wig(KE[i]), glow(ki, li, on) { glowOne(KE, ki, on); glowOne(LE, li, on); },
    key: (i) => center('.btKey[data-i="' + i + '"]'), lock: (i) => center('.btLock[data-i="' + i + '"]') };
}
