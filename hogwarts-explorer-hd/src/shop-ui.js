// Galleons piece 1: the one friendly buying panel for every shop (briefs/2026-11-28-galleons-decisions.md). RTL, big tiles
// (>= 72 px), read aloud by the narrator voice. Tiles: picture, name, price "3 🪙"; what he cannot afford is dimmed with
// "חסרים לך עוד 2 🪙" (never an error). A tile -> the sum as three big numbers, spoken: "יש לך 12 🪙. זה עולה 3 🪙.
// יישארו לך 9 🪙." + "קונים! ✅" / "לא עכשיו"; used-up things also ×1 / ×2 / ×3 ("3 × 2 = 6"). Only "קונים!" spends.
// (galleons2) After 5 purchases ever the confirm step first asks "כמה יישאר לך?" (shop-quiz.js). openShop({ title, who, greet, items [{ id, name, price, kept, owned, multi, note }],
// onBuy(item, qty), onClose }). body.gShopOn while open. Debug: window.HPShopUI.state() / tap(id) / buy() / close().
import { W } from './galleons-words.js';
import { icon } from './galleons-icons.js';
import { speak } from './voice.js';
import { quizBox, showQuiz, quizWanted, quizState } from './shop-quiz.js';

const S = { el: null, open: false, view: 'grid', def: null, item: null, qty: 1, spoken: [], buys: 0, opens: 0, refused: 0, pre: '', quizPaid: 0 };
const H = () => window.HPWallet;
const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function say(text, spoken) { S.spoken.push(text); if (S.spoken.length > 12) S.spoken.shift(); try { speak(spoken || text); } catch { /* no voice */ } }
function css() {
  const st = document.createElement('style');
  st.textContent = `#gShop{position:fixed;inset:0;z-index:36;display:none;align-items:center;justify-content:center;background:rgba(10,6,24,.45);direction:rtl;
    font-family:'Rubik','Arial Hebrew',sans-serif;padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom))}
  body.gShopOn #gShop{display:flex} body.gShopOn .funBub,body.gBagOn .funBub{visibility:hidden}
  #gShop .card{width:min(94vw,780px);max-height:calc(100% - 8px);overflow:auto;box-sizing:border-box;border-radius:24px;border:4px solid #ffd76a;
    background:linear-gradient(#3a2470,#24164c);box-shadow:0 10px 40px rgba(0,0,0,.6);padding:14px 16px 18px;color:#fff}
  #gShop .hd{display:flex;align-items:center;gap:10px}
  #gShop .ttl{flex:1;font-size:26px;font-weight:bold;color:#ffe08a;text-shadow:0 2px 0 #000;line-height:1.15}
  #gShop .who{font-size:18px;color:#e8dcff;margin:2px 0 10px}
  #gShop .have{font-size:24px;font-weight:bold;padding:4px 14px;border-radius:18px;background:rgba(0,0,0,.3);border:2px solid #ffd76a;color:#ffe9a8;white-space:nowrap}
  #gShop .x{width:64px;height:64px;border-radius:50%;border:3px solid #ffd76a;background:rgba(60,40,120,.9);color:#fff;font-size:28px;flex:none;cursor:pointer}
  #gShop .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
  @media (max-width:560px){#gShop .grid{grid-template-columns:repeat(3,1fr);gap:8px} #gShop .ttl{font-size:21px} #gShop .card{padding:10px 10px 14px}}
  #gShop .t{min-height:124px;border-radius:18px;border:3px solid #ffd76a;background:rgba(70,48,140,.85);display:flex;flex-direction:column;align-items:center;
    justify-content:center;gap:4px;padding:8px 4px;cursor:pointer;text-align:center;touch-action:manipulation;font:inherit;color:#fff}
  #gShop .t:active{transform:scale(.95)}
  #gShop .t .nm{font-size:19px;font-weight:bold;line-height:1.1}
  #gShop .t .pr{font-size:21px;font-weight:bold;color:#ffe08a;direction:rtl}
  #gShop .t .ms{font-size:15px;color:#ffd0a0;line-height:1.1}
  #gShop .t.poor{opacity:.55;filter:saturate(.5)} #gShop .t.own{opacity:.6}
  #gShop .conf{display:none;flex-direction:column;align-items:center;gap:12px}
  #gShop.cf .grid{display:none} #gShop.cf .conf{display:flex}
  #gShop .nums{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
  #gShop .n{min-width:110px;border-radius:18px;background:rgba(0,0,0,.3);border:3px solid #b89aff;padding:8px 10px;text-align:center}
  #gShop .n b{display:block;font-size:44px;color:#ffe08a;line-height:1.1;direction:ltr} #gShop .n span{font-size:18px}
  #gShop .n.l{border-color:#7ae0a0}
  #gShop .mult{display:flex;gap:10px} #gShop .mult button{min-width:78px;height:72px;border-radius:16px;border:3px solid #ffd76a;background:rgba(70,48,140,.85);color:#fff;font-weight:bold;font-size:26px;font-family:inherit;cursor:pointer}
  #gShop .mult button.on{background:#ffd76a;color:#2a1a50} #gShop .mult button:disabled{opacity:.35}
  #gShop .eq{font-size:26px;font-weight:bold;color:#ffe9a8;direction:ltr}
  #gShop .btns{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
  #gShop .btns button{min-height:76px;min-width:150px;border-radius:22px;border:4px solid #ffd76a;font-weight:bold;font-size:26px;font-family:inherit;cursor:pointer;padding:0 18px}
  #gShop .pre{font-size:28px;font-weight:bold;color:#9af0b8;text-align:center} #gShop .pre:empty{display:none}
  #gShop .yes{background:#2f8a4a;color:#fff} #gShop .no{background:rgba(60,40,120,.9);color:#ffe9a8}`;
  document.head.appendChild(st);
}
function build() {
  if (S.el) return S.el; css();
  const d = document.createElement('div'); d.id = 'gShop';
  d.innerHTML = '<div class="card"><div class="hd"><div class="ttl"></div><div class="have"></div><button class="x" aria-label="' + W.close + '">✖</button></div><div class="who"></div><div class="grid"></div>'
    + '<div class="conf"><div class="pre"></div><div class="ci"></div><div class="nums"></div><div class="mult"></div><div class="eq"></div><div class="btns"><button class="yes">' + W.buy + '</button><button class="no">' + W.later + '</button></div></div></div>';
  for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'click']) d.addEventListener(ev, (e) => e.stopPropagation());
  d.querySelector('.x').addEventListener('click', () => closeShop());
  d.querySelector('.no').addEventListener('click', () => grid());
  d.querySelector('.yes').addEventListener('click', () => buy());
  quizBox(d.querySelector('.card'), () => grid());
  d.addEventListener('click', (e) => { if (e.target === d) closeShop(); });
  document.body.appendChild(d); S.el = d; return d;
}
const coins = () => (H() ? H().coins() : 0);
const priceOf = (it) => Math.max(0, it.price | 0);
function grid() {
  const d = build(), def = S.def, c = coins(); S.view = 'grid'; S.item = null; d.classList.remove('cf', 'qz');
  d.querySelector('.have').textContent = W.pill(c);
  const g = d.querySelector('.grid'); g.innerHTML = '';
  for (const it of def.items) {
    const p = priceOf(it), poor = p > c, b = document.createElement('button'); b.className = 't' + (poor ? ' poor' : '') + (it.owned ? ' own' : ''); b.dataset.id = it.id;
    b.innerHTML = icon(it.id, 56) + '<div class="nm">' + esc(it.name) + '</div><div class="pr">' + (it.note ? esc(it.note) : p + ' ' + W.ico) + '</div>'
      + (it.owned ? '<div class="ms">' + W.owned + '</div>' : poor ? '<div class="ms">' + esc(W.missing(p - c)) + '</div>' : '');
    b.addEventListener('click', () => tapTile(it.id)); g.appendChild(b);
  }
}
function tapTile(id) {
  const it = S.def && S.def.items.find(i => i.id === id); if (!it) return false;
  const p = priceOf(it), c = coins();
  if (it.owned) { say(W.owned); return 'owned'; }
  if (p > c) { S.refused++; say(W.missing(p - c), W.missingSpoken(p - c)); return 'poor'; }
  S.item = it; S.qty = 1; S.pre = '';
  if (quizWanted()) { S.view = 'quiz'; showQuiz(build(), { it, have: c, cost: p, say, onPick: (right) => pick(right) }); return 'quiz'; }
  S.view = 'confirm'; conf(true); return 'confirm';
}
// (galleons2) the picker's answer: right = "נכון! 🎉" (+1 coin once a day), wrong = "כמעט! בוא נספור יחד:"; then the normal sum
function pick(right) {
  if (S.view !== 'quiz' || !S.item) return false;
  if (right) { try { if (H() && H().quizPay()) S.quizPaid++; } catch { /* ok */ } }
  S.pre = right ? W.quizRight : W.quizWrong; S.view = 'confirm'; conf(true); return true;
}
function conf(speakIt) {
  const d = build(), it = S.item, p = priceOf(it), c = coins(), q = S.qty, cost = p * q, left = c - cost;
  d.classList.remove('qz'); d.classList.add('cf'); d.querySelector('.pre').textContent = S.pre;
  d.querySelector('.ci').innerHTML = icon(it.id, 72) + '<div style="font-size:26px;font-weight:bold;text-align:center">' + esc(it.name) + (it.note ? ' · ' + esc(it.note) : '') + '</div>';
  d.querySelector('.nums').innerHTML = '<div class="n"><b>' + c + ' ' + W.ico + '</b><span>' + W.have + '</span></div><div class="n"><b>' + cost + ' ' + W.ico + '</b><span>' + W.costs + '</span></div><div class="n l"><b>' + left + ' ' + W.ico + '</b><span>' + W.left + '</span></div>';
  const m = d.querySelector('.mult'); m.innerHTML = '';
  if (it.multi && p > 0) for (const k of [1, 2, 3]) { const b = document.createElement('button'); b.textContent = '×' + k; b.className = k === q ? 'on' : ''; b.disabled = p * k > c; b.addEventListener('click', () => { S.qty = k; S.pre = ''; conf(true); }); m.appendChild(b); }
  d.querySelector('.eq').textContent = it.multi && q > 1 ? W.times(p, q) : '';
  if (speakIt) say((S.pre ? S.pre + ' ' : '') + W.sum(c, cost, left), (S.pre ? S.pre + ' ' : '') + W.sumSpoken(c, cost, left));
}
function buy() {
  const it = S.item; if (!it || S.view !== 'confirm') return false;
  const cost = priceOf(it) * S.qty;
  if (cost > 0 && !(H() && H().spend(cost, it.id))) { grid(); return false; }
  S.buys++; const def = S.def, q = S.qty; closeShop(true);
  try { def.onBuy && def.onBuy(it, q); } catch (e) { console.warn('[shop-ui] onBuy failed -', e && e.message || e); }
  return true;
}
export function openShop(def) {
  const d = build(); S.def = def; S.open = true; S.opens++;
  d.querySelector('.ttl').textContent = def.title || ''; d.querySelector('.who').textContent = def.who || '';
  grid(); document.body.classList.add('gShopOn');
  if (def.greet) say(def.greet);
  return true;
}
export function closeShop(bought = false) {
  if (!S.open) return false; S.open = false; document.body.classList.remove('gShopOn');
  const def = S.def; if (!bought) { try { def && def.onClose && def.onClose(); } catch { /* ok */ } }
  return true;
}
export const shopOpen = () => S.open;
export const SHOP_UI = {
  state: () => ({ open: S.open, view: S.view, title: S.def ? S.def.title : null, item: S.item ? S.item.id : null, qty: S.qty, spoken: S.spoken.slice(), last: S.spoken[S.spoken.length - 1] || null,
    buys: S.buys, opens: S.opens, refused: S.refused, quiz: quizState(), quizPaid: S.quizPaid, pre: S.pre, tiles: S.def ? S.def.items.map(i => ({ id: i.id, price: priceOf(i), poor: priceOf(i) > coins(), owned: !!i.owned })) : [] }),
  tap: (id) => tapTile(id), qty: (k) => { if (S.view !== 'confirm') return false; S.qty = k; S.pre = ''; conf(true); return true; }, buy: () => buy(), later: () => grid(), close: () => closeShop(),
};
window.HPShopUI = SHOP_UI;
