// "סודות הצריף המצווח", step 2: "which board is loose?" (the long quests' bottom panel from adventure-big-party-ui.js).
// A row of floorboards (big buttons, >= 72 px), each marked with a number of dots; the owl knocks (a "טוק!" per knock, the
// knock row lights one by one); the child taps the board with the same number. "🔁 עוד פעם" knocks again. Never fails.
import { openPanel, closePanel, center } from './adventure-big-party-ui.js';
import { SKM } from './shack-words.js';

let _css = false;
function css() {
  if (_css) return; _css = true; const st = document.createElement('style');
  st.textContent = `#bpPanel .skAsk{font-size:24px;font-weight:bold;color:#4a2e1a;text-align:center;margin:4px 0 8px;direction:rtl}
  #bpPanel .skKn{display:flex;justify-content:center;gap:10px;margin:4px 0 10px;min-height:44px}
  #bpPanel .skK{width:40px;height:40px;border-radius:50%;background:#d8c8a8;box-shadow:inset 0 0 0 3px #8a6a4a;transition:background .15s}
  #bpPanel .skK.on{background:#ffd76a;box-shadow:0 0 14px #ffd76a,inset 0 0 0 3px #a8782a}
  #bpPanel .skRow{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;direction:ltr}
  #bpPanel .skB{width:84px;height:96px;border-radius:12px;border:3px solid #5a3a22;background:repeating-linear-gradient(90deg,#8a6446 0 10px,#7a563a 10px 20px);color:#fff3c8;font-size:22px;line-height:1.1;padding:4px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;letter-spacing:2px}
  #bpPanel .skB.gl{box-shadow:0 0 0 5px #ffd76a,0 0 20px #ffd76a} #bpPanel .skB.wig{animation:skWig .4s} #bpPanel .skB.ok{background:#2f8a4a}
  #bpPanel .skAgain{display:block;margin:12px auto 0;min-height:60px;padding:8px 22px;border-radius:24px;border:3px solid #a8782a;background:#fff3d8;color:#4a2e1a;font-size:22px;font-weight:bold}
  @media (max-width:700px){#bpPanel .skB{width:72px;height:84px;font-size:19px} #bpPanel .skAsk{font-size:20px}}
  @keyframes skWig{0%,100%{transform:none}30%{transform:rotate(-8deg)}70%{transform:rotate(7deg)}}`;
  document.head.appendChild(st);
}
// counts: the dots on each board (left to right); n: the knocks; onPick(i), onAgain()
export function knockPanel(counts, n, { onPick, onAgain }) {
  css(); const body = openPanel('skknock', SKM.knockTitle);
  const ask = document.createElement('div'); ask.className = 'skAsk'; ask.textContent = SKM.knockAsk; body.appendChild(ask);
  const kn = document.createElement('div'); kn.className = 'skKn'; body.appendChild(kn);
  const row = document.createElement('div'); row.className = 'skRow'; body.appendChild(row);
  const stop = (b) => { for (const ev of ['pointerdown', 'pointerup', 'touchstart']) b.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }); };
  const B = counts.map((c, i) => { const b = document.createElement('button'); b.className = 'skB'; b.dataset.i = i; b.dataset.c = c; b.textContent = '●'.repeat(c); b.setAttribute('aria-label', String(c)); stop(b); b.addEventListener('click', (e) => { e.stopPropagation(); onPick(i); }); row.appendChild(b); return b; });
  const ag = document.createElement('button'); ag.className = 'skAgain'; ag.textContent = SKM.knockAgain; stop(ag); ag.addEventListener('click', (e) => { e.stopPropagation(); onAgain(); }); body.appendChild(ag);
  let K = [];
  const setKnocks = (m) => { kn.innerHTML = ''; K = []; for (let i = 0; i < m; i++) { const d = document.createElement('div'); d.className = 'skK'; kn.appendChild(d); K.push(d); } };
  setKnocks(n);
  return {
    light: (i) => { if (K[i]) K[i].classList.add('on'); },
    reset: () => K.forEach(d => d.classList.remove('on')),
    wiggle: (i) => { const b = B[i]; if (!b) return; b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); },
    ok: (i) => { if (B[i]) B[i].classList.add('ok'); },
    glow: (i) => B.forEach((b, k) => b.classList.toggle('gl', k === i)),
    board: (i) => center('.skB[data-i="' + i + '"]'), again: () => center('.skAgain'),
    close: () => closePanel(),
  };
}
