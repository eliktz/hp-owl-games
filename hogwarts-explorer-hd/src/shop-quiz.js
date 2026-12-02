// Galleons piece 2 (briefs/2026-11-28-galleons-decisions.md, "כמה יישאר?"): after 5 purchases ever, the shop panel's confirm
// step first asks "כמה יישאר לך?" (spoken with the two numbers) with three big number buttons: the right answer and two near
// ones (never negative, shuffled). Right: "נכון! 🎉" and +1 coin (at most once per real day: HPWallet.quizPay), then the normal
// sum with "קונים!". Wrong: "כמעט! בוא נספור יחד:" and the normal sum (no penalty, no second try). "לא עכשיו" always works.
// Buying is never blocked: whatever is picked, the normal confirm step follows. The view lives inside #gShop (shop-ui.js);
// class names are prefixed "gq" (unique to this module). Debug: window.HPShopUI.state().quiz.
import { W } from './galleons-words.js';
import { icon } from './galleons-icons.js';

export const QUIZ_AFTER = 5;
const Q = { shown: 0, right: 0, wrong: 0, last: null, opts: [], ans: null, picked: false, css: false };
export const quizWanted = () => { try { return window.HPWallet.buys() >= QUIZ_AFTER; } catch { return false; } };
// the right answer and two near ones, never negative, shuffled
export function quizOptions(ans) {
  const near = [ans - 2, ans - 1, ans + 1, ans + 2].filter(v => v >= 0).sort(() => Math.random() - 0.5);
  const opts = [ans, near[0], near[1]].filter(v => v !== undefined);
  for (let k = 3; opts.length < 3; k++) opts.push(ans + k);   // (only when ans is 0 and the near list ran short)
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return opts;
}
function css() {
  if (Q.css) return; Q.css = true;
  const st = document.createElement('style');
  st.textContent = `#gShop .gqBox{display:none;flex-direction:column;align-items:center;gap:12px}
  #gShop.qz .grid{display:none} #gShop.qz .gqBox{display:flex}
  #gShop .gqAsk{font-size:30px;font-weight:bold;color:#ffe08a;text-shadow:0 2px 0 #000;text-align:center}
  #gShop .gqNums{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
  #gShop .gqN{min-width:104px;border-radius:18px;background:rgba(0,0,0,.3);border:3px solid #b89aff;padding:8px 10px;text-align:center}
  #gShop .gqN b{display:block;font-size:40px;color:#ffe08a;line-height:1.1;direction:ltr} #gShop .gqN span{font-size:18px}
  #gShop .gqN.q{border-color:#7ae0a0} #gShop .gqN.q b{color:#9af0b8}
  #gShop .gqPick{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}
  #gShop .gqPick button{min-width:96px;min-height:88px;border-radius:22px;border:4px solid #ffd76a;background:rgba(70,48,140,.9);color:#fff;font-weight:bold;font-size:44px;font-family:inherit;cursor:pointer;direction:ltr;touch-action:manipulation}
  #gShop .gqPick button:active{transform:scale(.95)} #gShop .gqPick button:disabled{opacity:.6}
  #gShop .gqNo{min-height:72px;min-width:150px;border-radius:22px;border:4px solid #ffd76a;background:rgba(60,40,120,.9);color:#ffe9a8;font-weight:bold;font-size:24px;font-family:inherit;cursor:pointer}
  #gShop .gqPre{font-size:28px;font-weight:bold;color:#9af0b8;text-align:center;min-height:0}
  @media (max-width:560px){#gShop .gqN{min-width:88px} #gShop .gqN b{font-size:32px} #gShop .gqAsk{font-size:25px}}`;
  document.head.appendChild(st);
}
// the box inside the card (shop-ui.js calls this once from build())
export function quizBox(card, later) {
  css(); const q = document.createElement('div'); q.className = 'gqBox';
  q.innerHTML = '<div class="gqCi"></div><div class="gqNums"></div><div class="gqAsk">' + W.quizAsk + '</div><div class="gqPick"></div><button class="gqNo">' + W.later + '</button>';
  q.querySelector('.gqNo').addEventListener('click', () => later());
  card.appendChild(q); return q;
}
// show the question; onPick(right) is called once (then the shop shows the normal sum)
export function showQuiz(d, { it, have, cost, say, onPick }) {
  css(); const q = d.querySelector('.gqBox'); if (!q) return false;
  const ans = have - cost, opts = quizOptions(ans); Q.ans = ans; Q.opts = opts; Q.picked = false; Q.shown++;
  d.classList.remove('cf'); d.classList.add('qz');
  q.querySelector('.gqCi').innerHTML = icon(it.id, 64) + '<div style="font-size:24px;font-weight:bold;text-align:center">' + String(it.name).replace(/[&<>"]/g, '') + '</div>';
  q.querySelector('.gqNums').innerHTML = '<div class="gqN"><b>' + have + ' ' + W.ico + '</b><span>' + W.have + '</span></div><div class="gqN"><b>' + cost + ' ' + W.ico + '</b><span>' + W.costs + '</span></div><div class="gqN q"><b>?</b><span>' + W.left + '</span></div>';
  const pick = q.querySelector('.gqPick'); pick.innerHTML = '';
  for (const v of opts) {
    const b = document.createElement('button'); b.textContent = String(v); b.dataset.v = String(v);
    b.addEventListener('click', () => { if (Q.picked) return; Q.picked = true; for (const x of pick.children) x.disabled = true; const right = v === ans; if (right) Q.right++; else Q.wrong++; Q.last = { v, ans, right }; onPick(right); });
    pick.appendChild(b);
  }
  say(W.quizAsk, W.quizSpoken(have, cost));
  return true;
}
export const quizState = () => ({ shown: Q.shown, right: Q.right, wrong: Q.wrong, last: Q.last, opts: Q.opts.slice(), ans: Q.ans, wanted: quizWanted() });
