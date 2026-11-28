// "מסיבת הפתעה להרמיוני": the puzzle panels (DOM, RTL, big tap targets). A bottom sheet that never covers the right-hand
// button column, the tracker or the owl; not modal (the ⏸ and the 🦉 stay usable). Panels: the torn list (jigsaw), the
// library shelf (three clues), the Honeydukes shelf (sweets by clues), Zonko's toy pad (memory game).
const FONT = "'Rubik','Arial Hebrew','Noto Sans Hebrew','Heebo',Arial,sans-serif";
let root = null, body = null, titleEl = null;
function ensure() {
  if (root) return;
  const css = document.createElement('style'); css.id = 'bpCss';
  css.textContent = `
  #bpPanel{position:fixed;left:calc(8px + env(safe-area-inset-left));right:calc(112px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom));z-index:13;display:none;
    max-height:62vh;overflow:auto;box-sizing:border-box;padding:8px 10px 10px;border-radius:20px;border:3px solid #b8862e;background:linear-gradient(#fbf1d6f2,#ecd9aef2);color:#3a2410;direction:rtl;
    font-family:${FONT};box-shadow:0 8px 28px rgba(0,0,0,.5);touch-action:manipulation;text-align:center}
  #bpPanel.on{display:block;animation:bpIn .35s cubic-bezier(.3,1.5,.5,1)}
  body:has(#fcWheel.on) #bpPanel{display:none}
  @keyframes bpIn{0%{transform:translateY(40px);opacity:0}100%{transform:none;opacity:1}}
  @media (min-width:701px){#bpPanel{left:calc(130px + env(safe-area-inset-left));right:calc(310px + env(safe-area-inset-right));bottom:calc(96px + env(safe-area-inset-bottom));max-height:calc(100vh - 300px)}
    #bpPanel.on{animation:none} body.bpOn #advHint{bottom:auto;top:calc(104px + env(safe-area-inset-top))}}
  @media (max-width:700px){html body.bpOn #advHint{top:calc(128px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));transform:none;animation:none;max-width:calc(100vw - 120px);font-size:16px;padding-top:6px;padding-bottom:6px}
    body.bpOn #camctl,body.bpOn #timeBtn,body.bpOn #musicBtn,body.bpOn #voiceBtn,body.bpOn #wandBtn,body.bpOn #fcBtn{visibility:hidden}}
  #bpPanel .tt{font-size:21px;font-weight:bold;margin-bottom:6px}
  #bpPanel .row{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:6px 0}
  #bpPanel button{font-family:inherit;touch-action:manipulation;cursor:pointer}
  #bpPanel .slot{width:72px;height:80px;border-radius:12px;border:3px dashed #a87a3a;background:rgba(255,255,255,.45);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;font-size:34px}
  #bpPanel .slot i{font-style:normal;filter:grayscale(1) brightness(.35);opacity:.35} #bpPanel .slot b{font-size:14px;color:#5a3010}
  #bpPanel .slot.ok{border-style:solid;border-color:#2e6a2a;background:#fff8e4} #bpPanel .slot.ok i{filter:none;opacity:1}
  #bpPanel .pc{width:72px;height:72px;border-radius:6px 14px 4px 12px;border:2px solid #c8a060;background:#fff4dc;font-size:38px;padding:0;box-shadow:0 3px 8px rgba(80,50,10,.35);transform:rotate(-3deg)}
  #bpPanel .pc:nth-child(2n){transform:rotate(4deg)} #bpPanel .pc.sel{border:4px solid #e0a020;box-shadow:0 0 16px rgba(255,200,60,.95)}
  #bpPanel .gl{animation:bpGlow 1s ease-in-out infinite}
  @keyframes bpGlow{0%,100%{box-shadow:0 0 0 0 rgba(255,215,90,0)}50%{box-shadow:0 0 0 6px rgba(255,215,90,.9),0 0 24px rgba(255,200,60,.95)}}
  #bpPanel .wig{animation:bpWig .5s ease-in-out}
  @keyframes bpWig{0%,100%{translate:0}20%{translate:-8px}40%{translate:8px}60%{translate:-6px}80%{translate:5px}}
  #bpPanel .clues{display:flex;flex-direction:column;gap:4px;margin:2px 0 6px} #bpPanel .clue{font-size:19px;font-weight:bold;background:#fff8e4;border-radius:12px;padding:4px 10px;border:2px solid #d8b070}
  #bpPanel .more{font-size:18px;font-weight:bold;padding:8px 18px;border-radius:16px;border:3px solid #7a3a12;background:#7a3a12;color:#ffe9a8;min-height:44px}
  #bpPanel .shelf{display:flex;justify-content:center;align-items:flex-end;gap:6px;padding:4px 6px 0;border-bottom:10px solid #6a4228;margin:4px 0 6px;min-height:96px}
  #bpPanel .bk{width:56px;height:92px;border-radius:5px 5px 2px 2px;border:2px solid rgba(0,0,0,.35);padding:0;font-size:24px;display:flex;align-items:center;justify-content:center;box-shadow:inset -6px 0 0 rgba(0,0,0,.18)}
  #bpPanel .sw{width:92px;height:96px;border-radius:16px;border:3px solid #c8a060;background:#fff8ec;padding:2px}
  #bpPanel .sw canvas{width:84px;height:84px;display:block;margin:auto}
  #bpPanel .bag{font-size:18px;font-weight:bold;margin-top:2px}
  #bpPanel .toy{width:92px;height:92px;border-radius:18px;border:4px solid #8a4ad8;background:#f4ecff;font-size:44px;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
  #bpPanel .toy b{font-size:14px;color:#3a2060} #bpPanel .toy.lit{background:#ffe48a;border-color:#ffb020;transform:scale(1.12);box-shadow:0 0 22px rgba(255,200,60,.95)}
  #bpPanel .toy:disabled{opacity:.75}`;
  document.head.appendChild(css);
  root = document.createElement('div'); root.id = 'bpPanel'; document.body.appendChild(root);
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) root.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  titleEl = document.createElement('div'); titleEl.className = 'tt'; root.appendChild(titleEl);
  body = document.createElement('div'); root.appendChild(body);
}
const mk = (tag, cls, parent, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; parent.appendChild(e); return e; };
const wig = (e) => { e.classList.remove('wig'); void e.offsetWidth; e.classList.add('wig'); };
const click = (e, fn) => e.addEventListener('click', (ev) => { ev.stopPropagation(); fn(); });
export function openPanel(kind, title) { ensure(); body.innerHTML = ''; titleEl.textContent = title; root.dataset.kind = kind; root.classList.add('on'); document.body.classList.add('bpOn'); return body; }
export function closePanel() { if (!root) return; root.classList.remove('on'); root.dataset.kind = ''; body.innerHTML = ''; document.body.classList.remove('bpOn'); }
export const panelKind = () => (root && root.classList.contains('on') ? root.dataset.kind : null);
// screen centre of a panel element (tests, together)
export function center(sel) { const e = root && root.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }

// ---- the torn list: items [{ e, w }], placed [bool]; tap a piece, then the slot with its shadow ----
export function jigsaw(items, placed, { onPlace, onWrong }) {
  const b = openPanel('jigsaw', '📜 הרשימה של רון');
  const slots = mk('div', 'row', b), pcs = mk('div', 'row', b);
  let sel = -1; const S = [], P = [];
  items.forEach((it, i) => {
    const s = mk('button', 'slot', slots); s.dataset.i = i; mk('i', null, s, it.e); mk('b', null, s, placed[i] ? it.w : String(i + 1)); if (placed[i]) s.classList.add('ok'); S.push(s);
    click(s, () => { if (placed[i] || sel < 0) return; const p = P[sel]; if (sel === i) { placed[i] = true; s.classList.add('ok'); s.querySelector('b').textContent = it.w; p.remove(); sel = -1; onPlace(i); } else { wig(p); p.classList.remove('sel'); sel = -1; onWrong(i); } });
  });
  const order = items.map((_, i) => i).sort(() => Math.random() - 0.5);
  for (const i of order) { const p = mk('button', 'pc', pcs, items[i].e); p.dataset.i = i; P[i] = p; if (placed[i]) p.remove(); click(p, () => { if (sel >= 0 && P[sel]) P[sel].classList.remove('sel'); sel = i; p.classList.add('sel'); }); }
  return { glow(on) { const i = placed.indexOf(false); for (const e of [...S, ...P]) if (e) e.classList.remove('gl'); if (on && i >= 0) { S[i].classList.add('gl'); if (P[i]) P[i].classList.add('gl'); } },
    slot: (i) => center('.slot[data-i="' + i + '"]'), piece: (i) => center('.pc[data-i="' + i + '"]') };
}

// ---- the library shelf: books [{ c (css colour), s (sign emoji), r (shelf) }], clues [text], shown n; onPick(i) ----
export function bookshelf(books, shelves, clues, shown, { onPick, onMore }) {
  const b = openPanel('books', '📚 מדף הספרים');
  const cl = mk('div', 'clues', b); const more = mk('button', 'more', b, 'עוד רמז ◀');
  const draw = () => { cl.innerHTML = ''; for (let k = 0; k < shown.n; k++) mk('div', 'clue', cl, (k + 1) + '. ' + clues[k]); more.style.display = shown.n < clues.length ? '' : 'none'; };
  click(more, () => { if (shown.n < clues.length) { shown.n++; draw(); onMore(shown.n - 1); } });
  const E = [];
  for (let r = 0; r < shelves; r++) {
    const sh = mk('div', 'shelf', b);
    books.forEach((k, i) => { if (k.r !== r) return; const e = mk('button', 'bk', sh, k.s); e.style.background = k.c; e.dataset.i = i; E[i] = e; click(e, () => onPick(i)); });
  }
  draw();
  return { draw, wiggle: (i) => E[i] && wig(E[i]), glow(i, on) { for (const e of E) if (e) e.classList.remove('gl'); if (on && E[i]) E[i].classList.add('gl'); }, book: (i) => center('.bk[data-i="' + i + '"]'), more: () => center('.more') };
}

// ---- the Honeydukes shelf: three look-alike sweets [{ shape, col, pat }] for one clue ----
export function drawSweet(x, s, w) {
  x.clearRect(0, 0, w, w); x.save(); x.translate(w / 2, w / 2);
  const path = () => { x.beginPath(); if (s.shape === 'round') x.arc(0, 0, w * 0.3, 0, 7); else if (s.shape === 'square') x.rect(-w * 0.27, -w * 0.27, w * 0.54, w * 0.54); else { x.rect(-w * 0.11, -w * 0.38, w * 0.22, w * 0.76); } };
  if (s.shape === 'round') { x.fillStyle = '#e8e0d0'; x.fillRect(-w * 0.46, -w * 0.08, w * 0.16, w * 0.16); x.fillRect(w * 0.3, -w * 0.08, w * 0.16, w * 0.16); }   // the wrapper's twists
  path(); x.fillStyle = s.col; x.fill(); x.save(); path(); x.clip();
  x.fillStyle = 'rgba(255,255,255,.92)';
  if (s.pat === 'stripes') for (let k = -6; k < 6; k++) { x.save(); x.rotate(-0.6); x.fillRect(k * w * 0.12, -w, w * 0.05, w * 2); x.restore(); }
  if (s.pat === 'dots') for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) { x.beginPath(); x.arc(a * w * 0.12 + (c % 2) * w * 0.06, c * w * 0.12, w * 0.03, 0, 7); x.fill(); }
  x.restore(); x.lineWidth = 3; x.strokeStyle = 'rgba(60,30,10,.55)'; path(); x.stroke();
  x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(-w * 0.08, -w * 0.12, w * 0.05, w * 0.08, 0.5, 0, 7); x.fill();
  x.restore();
}
export function sweetShelf(clue, opts, got, n, { onPick }) {
  const b = openPanel('sweets', '🍬 ' + clue);
  const row = mk('div', 'row', b), E = [];
  opts.forEach((s, i) => { const e = mk('button', 'sw', row); e.dataset.i = i; const cv = mk('canvas', null, e); cv.width = cv.height = 120; try { drawSweet(cv.getContext('2d'), s, 120); } catch { /* ok */ } E.push(e); click(e, () => onPick(i)); });
  mk('div', 'bag', b, '🛍️ ' + got + ' / ' + n);
  return { wiggle: (i) => wig(E[i]), glow(i, on) { for (const e of E) e.classList.remove('gl'); if (on && E[i]) E[i].classList.add('gl'); }, sweet: (i) => center('.sw[data-i="' + i + '"]') };
}

// ---- Zonko's toy pad: toys [{ k, e, name }] ----
export function toyPad(toys, { onTap }) {
  const b = openPanel('toys', '🎁 משחק הזיכרון של זונקו');
  const info = mk('div', 'clue', b, ''); const row = mk('div', 'row', b), E = {};
  for (const t of toys) { const e = mk('button', 'toy', row); e.dataset.k = t.k; e.append(t.e); mk('b', null, e, t.name); E[t.k] = e; click(e, () => onTap(t.k)); }
  return { light(k, on) { if (E[k]) E[k].classList.toggle('lit', !!on); }, info: (t) => { info.textContent = t; }, lock(on) { for (const k in E) E[k].disabled = !!on; },
    glow(k, on) { for (const q in E) E[q].classList.remove('gl'); if (on && E[k]) E[k].classList.add('gl'); }, toy: (k) => center('.toy[data-k="' + k + '"]') };
}
