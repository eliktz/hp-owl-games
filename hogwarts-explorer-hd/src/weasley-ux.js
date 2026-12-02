// Fred and George's shop, clear choices (hotfix, Elik's son found it confusing): whenever Harry is inside the shop two big
// buttons are on screen: "🛍️ לקנות" (the shop panel at once) and "🦉 הרפתקה עם פרד וג'ורג'" (the mini-mission; if another
// adventure runs a bubble says so and how to leave it); and floating labels over the twins' heads: "פרד 🛍️" / "ג'ורג' 🦉"
// (display only: a touch passes through to the twin or the counter behind). All DOM (0 draw calls). Hidden while a panel / card is open and while
// the twins' own mission runs (the quest shows its own line). Debug: window.__wzUx.state().
import { Vector3 } from 'three';
import { FONT } from './adventure-b3-map-build.js';
import { sayHarry, roomY } from './hogsmeade-shop.js';
import { shopOpen } from './shop-ui.js';
import { WZ } from './weasley-words.js';
import { TWINS, wzOpen } from './weasley-twins.js';

const MISSION = 'weasley-help';
const G = () => window.__game;
const U = { R: null, bar: null, tags: null, css: null, clicks: { buy: 0, adv: 0 }, last: null, msg: null };
const _v = new Vector3();
const quest = () => { try { return G().adventures.state().quest || null; } catch { return null; } };
const blocked = () => { const c = document.body.classList; return c.contains('modalOn') || c.contains('inSpell') || c.contains('inMatch') || c.contains('inFloo') || shopOpen(); };

// buy: the panel at once (never during an adventure: a kind line instead)
export function uxBuy(R = U.R) {
  U.clicks.buy++; U.last = 'buy'; if (!R || R.torn) return false;
  if (quest()) { U.msg = WZ.uxBuyLater; sayHarry(WZ.uxBuyLater, 4); return false; }
  return wzOpen(R);
}
// adventure: the mini-mission; another adventure running -> say so and how to leave it (never silently the shop)
export function uxAdventure(R = U.R) {
  U.clicks.adv++; U.last = 'adv'; if (!R || R.torn) return false;
  const q = quest();
  if (q === MISSION) { U.msg = WZ.uxAdvOn; sayHarry(WZ.uxAdvOn, 4); return false; }
  if (q) { U.msg = WZ.uxAdvOther; sayHarry(WZ.uxAdvOther, 6); return false; }
  let ok = false; try { ok = !!(window.__wzMission && window.__wzMission.offer()); } catch { ok = false; }
  if (!ok) { U.msg = WZ.uxAdvLater; sayHarry(WZ.uxAdvLater, 4); }
  return ok;
}
function css() {
  if (U.css) return; const s = document.createElement('style'); s.id = 'wzUxCss';
  s.textContent = `#wzBar{position:fixed;left:50%;transform:translateX(-50%);top:calc(84px + env(safe-area-inset-top));z-index:15;display:none;gap:14px;direction:rtl;pointer-events:none}
  #wzBar.on{display:flex}
  #wzBar button{pointer-events:auto;min-height:64px;padding:12px 24px;border-radius:32px;border:3px solid #ffd76a;color:#fff6d8;font:bold 26px ${FONT};cursor:pointer;touch-action:manipulation;box-shadow:0 4px 16px rgba(0,0,0,.5);white-space:nowrap}
  #wzBuy{background:rgba(176,42,106,.96)} #wzAdv{background:rgba(74,42,154,.96)}
  .wzHead{position:fixed;z-index:14;display:none;transform:translate(-50%,-100%);padding:5px 14px;border-radius:16px;border:2px solid #ffd76a;color:#fff6d8;font:bold 22px ${FONT};direction:rtl;white-space:nowrap;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.45)}   /* display only: a touch goes through to the twin (or the counter) behind it */
  .wzHead.on{display:block} #wzTagF{background:rgba(176,42,106,.94)} #wzTagG{background:rgba(74,42,154,.94)}
  /* phone: low on the left, between the camera buttons and the right-hand columns: clear of the upper-middle box where the lens frames the counter and the twins (a tap meant for them must never land on a button) */
  @media (max-width:700px){#wzBar{flex-direction:column;gap:4px;top:auto;bottom:calc(312px + env(safe-area-inset-bottom));left:calc(78px + env(safe-area-inset-left));transform:none;align-items:stretch;width:200px}
    #wzBar button{font-size:18px;line-height:1.15;min-height:58px;padding:6px 10px;white-space:normal} .wzHead{font-size:17px;padding:4px 10px}}`;
  document.head.appendChild(s); U.css = s;
}
function mk(tag, id, text, fn) {
  const b = document.createElement(tag); b.id = id; b.textContent = text; b.setAttribute('aria-label', text);
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) b.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
  return b;
}
export function attachUx(R) {
  dropUx(); css(); U.R = R;
  const bar = document.createElement('div'); bar.id = 'wzBar';
  bar.append(mk('button', 'wzBuy', WZ.uxBuy, () => uxBuy()), mk('button', 'wzAdv', WZ.uxAdv, () => uxAdventure()));
  const tf = mk('div', 'wzTagF', WZ.uxTagF, () => uxBuy()), tg = mk('div', 'wzTagG', WZ.uxTagG, () => uxAdventure());
  tf.className = tg.className = 'wzHead';
  document.body.append(bar, tf, tg); U.bar = bar; U.tags = { fred: tf, george: tg };
  // (the room's tick stops when the room is torn down: a slow watchdog removes the buttons then)
  if (!U.iv) U.iv = setInterval(() => { if (!U.bar) return; let here = false; try { here = U.R && !U.R.torn && G().interiors.active === 'b3weasley'; } catch { here = false; } if (!here) dropUx(); }, 400);
}
export function dropUx() {
  try { if (U.bar) U.bar.remove(); if (U.tags) { U.tags.fred.remove(); U.tags.george.remove(); } } catch { /* ok */ }
  U.bar = null; U.tags = null; U.R = null;
}
// per frame: show / hide, and the two labels follow the twins' heads (clamped inside the screen, clear of the top pills)
export function tickUx(R) {
  if (!U.bar || U.R !== R) return;
  let here = false; try { here = !R.torn && G().interiors.active === 'b3weasley'; } catch { here = false; }
  if (!here) { dropUx(); return; }
  const show = !blocked() && quest() !== MISSION;
  U.bar.classList.toggle('on', show);
  const cam = G().camera;
  for (const k of ['fred', 'george']) {
    const el = U.tags[k], t = TWINS[k];
    _v.set(t.x, roomY() + 2.05, t.z).project(cam);
    const ok = show && _v.z > -1 && _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05;
    el.classList.toggle('on', ok); if (!ok) continue;
    const hw = el.offsetWidth / 2 + 6, x = (_v.x * 0.5 + 0.5) * innerWidth, y = (-_v.y * 0.5 + 0.5) * innerHeight;
    el.style.left = Math.max(hw, Math.min(innerWidth - hw, x)) + 'px'; el.style.top = Math.max(innerWidth > 700 ? 196 : 120, y) + 'px';   // (wide screens: below the button row at the top)
  }
}
const rect = (e) => { if (!e) return null; const r = e.getBoundingClientRect(), c = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), on: r.width > 0 && getComputedStyle(e).display !== 'none', top: c === e || (!!c && e.contains(c)) }; };
export const uxState = () => ({ ux: { bar: !!(U.bar && U.bar.classList.contains('on')), buy: rect(document.getElementById('wzBuy')), adv: rect(document.getElementById('wzAdv')), tagF: rect(document.getElementById('wzTagF')), tagG: rect(document.getElementById('wzTagG')), clicks: { ...U.clicks }, last: U.last, msg: U.msg } });
window.__wzUxAdv = (R) => uxAdventure(R);   // (weasley-twins.js: George's tap; a global, so the two modules do not import each other in a ring)
try { if (/[?&]debug=1/.test(location.search)) window.__wzUx = { state: () => uxState().ux, buy: () => uxBuy(), adventure: () => uxAdventure() }; } catch { /* ok */ }
