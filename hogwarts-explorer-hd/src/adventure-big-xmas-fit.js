// Long quest G, the phone framing rule: after a step frames its view (K.view), every tappable world thing of the
// step (the module's pts(): candles with the spare ones, the crate and ornaments, presents, snowballs, the dress
// pile, boards, the star and Harry's presents) must land inside the phone's safe box: clear of the top bar, the
// bottom controls, the left camera column, the right button column (the owl and the spell buttons) and the 🤝
// button's place (it shows later, so it is always kept clear). A coarse grid search over the camera arm (longer
// arm, steeper or flatter pitch, a little more or less to the side, a higher or lower look point) runs 48 tries per frame (up to 378 in all), each tried at once
// with a synchronous camera update (the arm's wall clamp included), and keeps the best. Phones only: the iPad
// framing is never touched. Measured rects (10 Dec, 390 x 844 and 393 x 695): see tmp/quests9/scout.md.

// the safe box for a phone of w x h (css px), and the 🤝 button's rect (its top band, centred)
export function safeBox(w, h) {
  return {
    l: 76, r: w - 108, t: 126, b: h - 316,   // (camera column ends x 68; owl column starts w - 102; bell / door end y 122 / 184; spell button starts h - 308)
    hands: { l: w / 2 - 82, r: w / 2 + 83, t: 194, b: 257 },   // (🤝 measured x 115..276, y 196..255 at both sizes)
  };
}

// how far a screen point is from being a good tap spot (0 = fine); m is the margin kept round the point
export function badness(s, B, m = 14) {
  if (!s || !s.on) return 400;
  let d = Math.max(0, B.l + m - s.x) + Math.max(0, s.x - (B.r - m)) + Math.max(0, B.t + m - s.y) + Math.max(0, s.y - (B.b - m));
  const H = B.hands;
  if (s.x > H.l - m && s.x < H.r + m && s.y > H.t - m && s.y < H.b + m) d += Math.min(s.x - (H.l - m), H.r + m - s.x, s.y - (H.t - m), H.b + m - s.y);
  return d;
}

export function makeFit(K) {
  const F = { on: false, wait: 0, tries: 0, best: 1e9, last: null, head0: null };
  const C = () => K.player.cam;
  function score() {
    const P = K.fitPts ? K.fitPts() : null; if (!P || !P.length) return 0;
    const B = safeBox(innerWidth, innerHeight); let s = 0;
    for (const v of P) if (v) s += badness(K.ctx.screen(v), B);
    return s;
  }
  function apply(o) {
    const c = C(), p = K.player; if (!c) return;
    if (F.head0 == null) F.head0 = c.headY;
    c.dist = o.dist; c.pitch = o.pitch; c.yaw = o.yaw; c.headY = o.head; c.curDist = o.dist; c.idle = 0;
    try { c.update(0.016, p.pos, p.yaw, false); c.camera.updateMatrixWorld(true); } catch { /* ok */ }
  }
  const cur = () => { const c = C(); return { dist: c.dist, pitch: c.pitch, yaw: c.yaw, head: c.headY }; };
  return {
    state: () => ({ on: F.on, tries: F.tries, best: Math.round(F.best), last: F.last }),
    // a step framed its view: search a moment later (its things are built by then)
    start() { if (!K.phone()) return; F.on = true; F.wait = 0.5; F.tries = 0; F.best = 1e9; F.list = null; },
    // the view goes (or the quest ends): the camera looks at Harry's head again
    reset() { F.on = false; F.list = null; F.n = null; const c = C(); if (c && F.head0 != null) c.headY = F.head0; F.head0 = null; },
    tick(dt) {
      if (!F.on && K.phone() && C()) {   // more things appeared (the ornament row after the crate, the dress pile, Harry's presents): frame again
        const P = K.fitPts ? K.fitPts() : null, n = P ? P.filter(Boolean).length : -1;
        if (F.n != null && n > F.n) { F.n = n; this.start(); return; } F.n = n;
      }
      if (!F.on || !C()) return;
      if (F.wait > 0) { F.wait -= dt; return; }
      if (!F.list) {   // a coarse grid round the step's framing: look point x arm length x pitch
        const o = cur(); F.o = o; F.list = []; F.best = score(); F.bestO = o; F.tries = 0;
        if (F.best <= 0) { F.on = false; F.list = null; F.last = { ...o, score: 0 }; return; }
        const hy = (c) => c.head + c.dist * Math.sin(c.pitch), cap = hy(o) + 1.0, inside = !!K.interiors.active;   // (indoors the arm stays low: the hall's floating pumpkins hang above)
        for (const h of [1.6, 1.0, 1.3, 2.0, 2.4, 2.8, 3.4]) for (const dd of [0, 1, 2, 3.5, 5, 7]) for (const dp of [-0.06, 0.08, 0.22]) for (const y of [0, -0.15, 0.15]) {
          const c = { dist: Math.min(14, o.dist + dd), pitch: Math.min(0.9, Math.max(0.05, o.pitch + dp)), yaw: o.yaw + y, head: h }; if (!inside || hy(c) <= cap) F.list.push(c); }
      }
      const o = F.o;
      for (let n = 0; n < 48 && F.list.length; n++) {
        const c = F.list.pop(); apply(c); F.tries++;
        const s = score() + Math.abs(c.dist - o.dist) * 0.4 + Math.abs(c.head - o.head) * 2 + Math.abs(c.pitch - o.pitch) * 10 + Math.abs(c.yaw - o.yaw) * 10;   // (the least change that clears every thing)
        if (s < F.best) { F.best = s; F.bestO = c; }
      }
      apply(F.bestO);
      if (!F.list.length) { F.on = false; F.list = null; F.last = { ...F.bestO, score: score() }; }
    },
  };
}
