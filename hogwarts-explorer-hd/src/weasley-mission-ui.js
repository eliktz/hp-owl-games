// "עוזרים לפרד וג'ורג'", step 3: the price-tag panel (the long quests' bottom panel from adventure-big-party-ui.js).
// Three shelves, each with a little sum ("2 + 3 = ?"); under each, three tags to pick from (big buttons, >= 72 px). The
// current shelf is outlined; a right tag sticks on the shelf with a ✓, a wrong one wiggles (the owl ladder counts it).
import { openPanel, closePanel, center } from './adventure-big-party-ui.js';
import { WZM } from './weasley-words.js';

let _css = false;
function css() {
  if (_css) return; _css = true; const st = document.createElement('style');
  st.textContent = `#bpPanel .wzRow{display:flex;align-items:center;justify-content:center;gap:8px;margin:6px 0;padding:4px;border-radius:14px;direction:rtl}
  #bpPanel .wzRow.cur{background:rgba(255,215,106,.25);box-shadow:0 0 0 3px #e0a030 inset} #bpPanel .wzRow.done{opacity:.75}
  #bpPanel .wzSum{min-width:118px;font-size:28px;font-weight:bold;direction:ltr;text-align:center;color:#5a2a6a}
  #bpPanel .wzTag{width:76px;height:76px;border-radius:16px;border:3px solid #a8306a;background:#fff3d8;font-size:34px;font-weight:bold;color:#5a2a6a;padding:0}
  #bpPanel .wzTag.gl{box-shadow:0 0 0 5px #ffd76a,0 0 18px #ffd76a} #bpPanel .wzTag.wig{animation:wzWig .4s} #bpPanel .wzTag:disabled{opacity:.35}
  #bpPanel .wzOk{width:76px;height:76px;border-radius:16px;background:#2f8a4a;color:#fff;font-size:30px;font-weight:bold;display:flex;align-items:center;justify-content:center}
  @media (max-width:700px){#bpPanel .wzRow{flex-wrap:wrap;gap:6px;margin:4px 0} #bpPanel .wzSum{width:100%;min-width:0;font-size:24px} #bpPanel .wzTag,#bpPanel .wzOk{flex:none;width:72px;height:72px}}   /* (phone) the sum on its own line, the tags 72 px */
  @keyframes wzWig{0%,100%{transform:none}30%{transform:rotate(-10deg)}70%{transform:rotate(9deg)}}`;
  document.head.appendChild(st);
}
// rows: [{ a, op, b, ans, opts: [3 numbers] }], solved: [bool]; onPick(row, value)
export function priceTags(rows, solved, { onPick }) {
  css(); const body = openPanel('wztags', WZM.tagTitle), R = [];
  rows.forEach((r, i) => {
    const row = document.createElement('div'); row.className = 'wzRow'; row.dataset.r = i; body.appendChild(row);
    const s = document.createElement('div'); s.className = 'wzSum'; s.textContent = r.a + ' ' + r.op + ' ' + r.b + ' = ' + (solved[i] ? r.ans : '?'); row.appendChild(s);
    const B = [];
    if (solved[i]) { const ok = document.createElement('div'); ok.className = 'wzOk'; ok.textContent = r.ans + ' ✓'; row.appendChild(ok); row.classList.add('done'); }
    else r.opts.forEach((v, k) => { const b = document.createElement('button'); b.className = 'wzTag'; b.dataset.k = k; b.textContent = v; b.setAttribute('aria-label', String(v));
      for (const ev of ['pointerdown', 'pointerup', 'touchstart']) b.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
      b.addEventListener('click', (e) => { e.stopPropagation(); onPick(i, v); }); row.appendChild(b); B.push(b); });
    R.push({ row, B, s });
  });
  const cur = () => solved.findIndex(x => !x);
  const mark = () => { const c = cur(); R.forEach((q, i) => q.row.classList.toggle('cur', i === c)); };
  mark();
  return {
    solve(i) { const q = R[i]; solved[i] = true; q.s.textContent = rows[i].a + ' ' + rows[i].op + ' ' + rows[i].b + ' = ' + rows[i].ans; for (const b of q.B) b.remove(); q.B = []; const ok = document.createElement('div'); ok.className = 'wzOk'; ok.textContent = rows[i].ans + ' ✓'; q.row.appendChild(ok); q.row.classList.add('done'); mark(); },
    wiggle(i, v) { const b = R[i].B.find(x => +x.textContent === v); if (!b) return; b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); },
    glow(on) { const c = cur(); R.forEach((q, i) => q.B.forEach(b => b.classList.toggle('gl', !!on && i === c && +b.textContent === rows[i].ans))); },
    tag: (i, v) => center('.wzRow[data-r="' + i + '"] .wzTag:nth-of-type(' + (rows[i].opts.indexOf(v) + 1) + ')'),
    close: () => closePanel(),
  };
}
// the sums by level (whole numbers, answers 1..9): level 3 has one "×"
const SUMS = { 1: [[2, '+', 3], [4, '+', 1], [2, '+', 2]], 2: [[3, '+', 4], [5, '+', 2], [6, '+', 3]], 3: [[4, '+', 5], [7, '+', 2], [3, '×', 2]] };
export function tagRows(lv) {
  return SUMS[lv].map(([a, op, b]) => {
    const ans = op === '+' ? a + b : a * b, set = new Set([ans]);
    for (const d of [1, -1, 2, -2, 3]) { if (set.size >= 3) break; const v = ans + d; if (v >= 1 && v <= 9) set.add(v); }
    const opts = [...set].sort((x, y) => (x * 7 + ans) % 5 - (y * 7 + ans) % 5);
    return { a, op, b, ans, opts };
  });
}
