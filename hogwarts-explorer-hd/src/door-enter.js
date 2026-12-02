// The shared door-entry mechanism (briefs/2026-11-28-shop-entry-bug.md, generalised for the Shrieking Shack: decisions brief
// 2026-11-29). Used by the High Street (the shop doors + the way out to the Shack's hill) and the hill room (the Shack door).
// Per door: an ARMED walk-in trigger (armed once Harry is r + 1.2 m away), a clear enter button within `near` metres (with a
// little hysteresis), and a PENDING enter after a tap that is retried every frame until Harry is at rest by the door: it only
// lapses if he walks away (> 3.2 m) or after 10 s, and a repeat tap never cancels it.
// makeDoorEnter(o) -> { tick(R, dt, busy), tryEnter(k, how), pend(k, t), setButton(R, k), drop(R) }
//   o.st: the caller's state object (gets pend, lastEnter, enterRefused, shopIn, enterClicks: the street's debug fields)
//   o.doors(): { k: { x, z, ... } }, o.keys(): door keys that lead in, o.point(d): the walk-in point (default the door spot)
//   o.walkD(k, d, p) (optional): distance to a walk-in ZONE instead of the point; o.r: trigger radius; o.near: button radius
//   o.can(k): the room is right and nothing else runs; o.enter(k, d): the room switch (true once begun; false = retry)
//   o.hold(), o.walking(), o.stop(): the caller's own walk; o.label(k): the button text; o.id: the button's element id
const FONT = "'Rubik','Arial Hebrew','Noto Sans Hebrew','Heebo',Arial,sans-serif";
export function makeDoorEnter(o) {
  const st = o.st, R0 = o.r ?? 0.85, NEAR = o.near ?? 3.2, id = o.id || 'hmEnter';
  const pt = (d) => (o.point ? o.point(d) : d);
  const nearR = (k) => (o.nearR && o.nearR(k)) || NEAR;
  function tryEnter(k, how) {
    const D = o.doors(), d = D && D[k]; if (!d || !o.keys().includes(k)) return false;
    try {
      if (!o.can(k)) return false;
      if (o.stop) o.stop();
      if (!o.enter(k, d)) { st.enterRefused = (st.enterRefused || 0) + 1; return false; }
      st.shopIn = (st.shopIn || 0) + 1; st.lastEnter = { k, how }; st.pend = null; return true;
    } catch (e) { if (o.warn) o.warn('enter ' + k, e); return false; }
  }
  function tick(R, dt, busy) {
    const D = o.doors(); if (!D) return;
    const p = window.__game.player.pos; let near = null, nd = 1e9;
    const hold = o.hold ? o.hold() : false, walking = o.walking ? o.walking() : false;
    for (const k of o.keys()) {
      const d = D[k]; if (!d) continue;
      const q = pt(d), dd = o.walkD ? o.walkD(k, d, p) : Math.hypot(p.x - q.x, p.z - q.z), ds = Math.hypot(p.x - d.x, p.z - d.z);
      const m = (o.nearD ? o.nearD(k, d, p) : Math.min(dd, ds)) * (NEAR / nearR(k));
      if (m < nd) { nd = m; near = k; }
      R.arm = R.arm || {};
      const r = (o.rOf && o.rOf(k)) ?? R0;
      if (dd > r + 1.2) R.arm[k] = true;
      if (R.arm[k] && dd < r && !busy && !hold && !walking && !(st.pend && st.pend.k === k)) { if (tryEnter(k, 'walk')) { R.arm[k] = false; return; } }
    }
    const P = st.pend;
    if (P) {
      P.t += dt; const d = D[P.k], far = !d || Math.hypot(p.x - d.x, p.z - d.z) > 3.2;
      if (far || P.t > 10) st.pend = null;
      else if (P.t > 1.1 && !busy && !hold && !walking) { if (tryEnter(P.k, 'tap')) return; }
    }
    const want = !busy && near && nd < (R.enterKey === near ? NEAR + 0.7 : NEAR) ? near : null;   // (hysteresis: never flickers)
    if (want !== (R.enterKey || null)) setButton(R, want);
  }
  function setButton(R, k) {
    R.enterKey = k || null;
    let b = document.getElementById(id);
    if (!k) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('button'); b.id = id;
      b.style.cssText = `position:fixed;left:50%;transform:translateX(-50%);top:calc(${innerWidth < 560 ? 196 : 84}px + env(safe-area-inset-top));z-index:15;padding:14px 26px;min-height:60px;border-radius:30px;border:3px solid #ffd76a;background:rgba(150,70,20,.94);color:#fff3c8;font:bold ${innerWidth < 560 ? 22 : 28}px ${FONT};cursor:pointer;touch-action:manipulation;box-shadow:0 4px 16px rgba(0,0,0,.5);white-space:nowrap`;
      for (const ev of ['pointerdown', 'touchstart', 'mousedown']) b.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
      b.addEventListener('click', (e) => { e.stopPropagation(); const key = R.enterKey; if (!key) return; st.enterClicks = (st.enterClicks || 0) + 1; if (!tryEnter(key, 'button')) st.pend = { k: key, t: 1.2 }; });
      document.body.appendChild(b);
    }
    b.textContent = o.label(k) || '🚪 היכנסו'; b.setAttribute('aria-label', o.aria ? o.aria(k) : 'היכנסו'); b.dataset.k = k;
    b.style.fontSize = (innerWidth < 560 ? (b.textContent.length > 20 ? 18 : 22) : 28) + 'px';
  }
  const drop = (R) => { try { const e = document.getElementById(id); if (e) e.remove(); } catch { /* ok */ } if (R) R.enterKey = null; };
  return { tick, tryEnter, setButton, drop, pend: (k, t = 0) => { st.pend = { k, t }; } };
}
