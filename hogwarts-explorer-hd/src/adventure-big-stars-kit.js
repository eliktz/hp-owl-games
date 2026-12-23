// "לילה במגדל האסטרונומיה": the kit every step shares. A BOARD is the step's things as cards standing over the north
// parapet (one mesh from the quest's atlas + one small mesh for cards with words): each card has an id; the tappable ones
// are picked by a touch near their screen point. mkStep wraps a small spec (make / build / tap / hintIds / state) into the
// long-quest step shape (begin, enter, leave, tick, tap, glow, goal, line, next, pts, state) with checkpoints.
import { Vector3 } from 'three';
import { quadSet } from './adventure-big-treasure-build.js';
import { atlas, textAtlas } from './adventure-big-stars-art.js';
import { T } from './adventure-big-stars-words.js';

export const ZB = -2.2, Y0 = 0.9;   // the board's plane (room-local z) and the parapet top
export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pickN = (a, n) => shuffle(a.slice()).slice(0, n);
// a pose rewrites the card's vertex colours: its tint goes back on afterwards
const ps = (e, o) => { e.m.userData.pose(e.i, o); if (e.rgb) e.m.userData.tintRGB(e.i, ...e.rgb); };
const rgb = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];

// n places in centred rows of at most `per`, the first row on top: [{x, y}]
export function slots(n, per, cx, yTop, dx, dy) {
  const out = [], rows = Math.ceil(n / per);
  for (let r = 0; r < rows; r++) { const k = Math.min(per, n - r * per); for (let i = 0; i < k; i++) out.push({ x: cx + (i - (k - 1) / 2) * dx, y: yTop - r * dy }); }
  return out;
}

// items: { id, x, y, w, h, cell | txt (index into texts), tint (hex), tap (bool), s (start scale), dz }
export function mkBoard(K, g, items, name, texts) {
  const A = items.filter(q => q.txt == null), B = items.filter(q => q.txt != null), map = new Map(), meshes = [];
  const mk = (list, tex, cols, rows, tag) => {
    if (!list.length) return null;
    const m = quadSet(list.map(q => ({ x: q.x, y: q.y, z: ZB + (q.dz || 0), w: q.w, h: q.h, yaw: 0, flat: false, cell: q.txt != null ? q.txt : q.cell })), tex, cols, rows, name + tag, { depthWrite: false, order: 3 });
    m.material.forceSinglePass = true; g.add(m); meshes.push(m);
    m.material.color.setHex(0xd6d6d6);   // (white card faces stay under the bloom threshold)
    list.forEach((q, i) => { const e = { m, i, q, s: q.s ?? 1, wig: 0, pop: 0, tap: !!q.tap, rgb: q.tint != null ? rgb(q.tint) : null }; map.set(q.id, e); ps(e, { s: e.s }); });
    return m;
  };
  const tt = B.length ? textAtlas(texts || []) : null;
  mk(A, atlas(), 8, 8, ''); mk(B, tt, 4, 4, '-txt');
  const E = (id) => map.get(id);
  const bd = {
    has: (id) => map.has(id),
    scale(id, s) { const e = E(id); if (e) { e.s = s; ps(e, { s }); } },
    show(id, on, s = 1) { bd.scale(id, on ? s : 0); },
    tint(id, hex) { const e = E(id); if (e) { e.rgb = rgb(hex); e.m.userData.tintRGB(e.i, ...e.rgb); } },
    cell(id, c) { const e = E(id); if (!e) return; const uv = e.m.geometry.attributes.uv, a = c % 8, r = Math.floor(c / 8), u0 = a / 8, u1 = (a + 1) / 8, v1 = 1 - r / 8, v0 = 1 - (r + 1) / 8; uv.array.set([u0, v0, u1, v0, u1, v1, u0, v1], e.i * 8); uv.needsUpdate = true; },
    move(id, x, y) { const e = E(id); if (!e) return; const it = e.m.userData.items[e.i]; if (x != null) { it.x = x; e.q.x = x; } if (y != null) { it.y = y; e.q.y = y; } ps(e, {}); },
    turn(id, rz) { const e = E(id); if (e) { e.base = rz; ps(e, { rz }); } },
    wig(id) { const e = E(id); if (e) e.wig = 0.6; },
    pop(id) { const e = E(id); if (e) e.pop = 0.45; },
    setTap(id, on) { const e = E(id); if (e) e.tap = !!on; },
    at(id, out = new Vector3()) { const e = E(id); return e ? K.W(e.q.x, e.q.y, ZB + (e.q.dz || 0), out) : null; },
    ids: () => [...map.entries()].filter(([, e]) => e.tap && e.s > 0.05).map(([id]) => id),
    pts: () => { const sh = innerHeight < 760; return [...map.entries()].filter(([, e]) => (e.tap || (e.q.fit && !sh)) && e.s > 0.05).map(([id]) => bd.at(id)); },   // (a short phone frames only what is tapped: its safe box is a strip)
    pick(x, y) { const ids = bd.ids(), i = K.pick(ids.map(id => bd.at(id)), x, y, K.R() * 1.15); return i < 0 ? null : ids[i]; },
    tick(dt, hint) {
      const t = performance.now() / 1000;
      for (const [id, e] of map) {
        const h = hint && hint.includes(id), live = e.wig > 0 || e.pop > 0 || h || e.hot;
        if (!live) continue;
        e.wig = Math.max(0, e.wig - dt); e.pop = Math.max(0, e.pop - dt); e.hot = h;
        ps(e, { rz: (e.base || 0) + (e.wig > 0 ? Math.sin(t * 32) * 0.22 * (e.wig / 0.6) : 0), s: e.s * (1 + (e.pop > 0 ? Math.sin(e.pop / 0.45 * Math.PI) * 0.3 : 0) + (h ? Math.abs(Math.sin(t * 3.2)) * 0.16 : 0)) });
      }
    },
    dispose() { if (tt) tt.dispose(); },
  };
  return bd;
}

// sp: { intro, how(S), w, make(lv, K), valid(cp), build(S, g) -> board, tap(S, id), hintIds(S), wrongId(S), line(S), chip(S), state(S), tick(S, dt), leave(S) }
export function mkStep(K, i, sp) {
  const S = { d: null, b: null, fin: false, framed: false, glow: false, wrongs: 0, K };
  S.save = () => K.cp(S.d);
  S.win = (msg, ms = 2000) => { if (S.fin) return; S.fin = true; K.sfx('chime'); K.say(msg, 3.5); K.chip(null); K.later(ms, () => K.done(i)); };
  S.bad = (id, msg) => { S.wrongs++; if (S.b) S.b.wig(id); K.sfx('boing'); K.ctx.wrong(msg); };
  S.good = (id, say = true) => { if (S.b) S.b.pop(id); K.sfx('pop'); if (say) K.say(T.ok[rnd(0, T.ok.length - 1)], 1.6); };
  S.chip = () => K.chip(sp.chip && !S.fin ? sp.chip(S) : null);
  const hint = () => { try { return (sp.hintIds(S) || []).filter(id => id != null); } catch { return []; } };
  const api = {
    room: 'bsktower',
    begin(resumed, cp) {
      S.fin = false; S.b = null; S.wrongs = 0;
      S.d = cp && cp.lv === K.lv() && sp.valid(cp) ? cp : sp.make(K.lv(), K); S.d.lv = K.lv(); S.save();
      K.say(resumed ? T.back : sp.intro, 3.5);
    },
    enter(g) { S.b = sp.build(S, g); S.framed = false; },
    leave() { if (sp.leave) sp.leave(S); if (S.b) S.b.dispose(); S.b = null; K.chip(null); },
    tick(dt) {
      if (!S.b || K.ctx.step !== i) return;
      if (!S.framed) { S.framed = true; K.stage(sp.w || 2.6); S.chip(); K.later(2000, () => { if (!S.fin) K.say(sp.how(S), 3.5); }); }
      S.b.tick(dt, S.glow && !S.fin ? hint() : null);
      if (sp.tick) sp.tick(S, dt);
    },
    tap(x, y) { if (S.fin || !S.b) return false; const id = S.b.pick(x, y); if (id == null) return false; K.ctx.poke(); sp.tap(S, id); S.chip(); return true; },
    glow(on) { S.glow = !!on; },
    goal: (out) => { const h = hint(); return S.b && h.length ? S.b.at(h[0], out) : null; },
    line: () => (S.b && sp.line && !S.fin ? sp.line(S) : null),
    next() { if (S.fin || !S.b) return false; const h = hint(); if (!h.length) return false; sp.tap(S, h[0]); S.chip(); return !S.fin; },
    fast() { S.fin = true; },
    pts: () => (S.b ? S.b.pts() : null),
    state: () => ({ ['s' + (i + 1)]: { ...(S.d && sp.state ? sp.state(S) : {}), built: !!S.b, framed: S.framed, fin: S.fin, wrongs: S.wrongs, ids: S.b ? S.b.ids() : [], right: S.b ? hint() : [], wrong: S.b && sp.wrongId && !S.fin ? (sp.wrongId(S) ?? null) : null } }),
    S, sp,
  };
  return api;
}
