// Galleons piece 2 (briefs/2026-11-28-galleons-decisions.md): the daily hidden coins. The 12 first-ever coins stay as they are
// (hidden-coins.js, 'hid:<id>', 2 coins once). From then on, each real day (the device's local date) 4 of the 12 spots, picked
// by a hash of the date, show a coin again for the spots the child has already found once; each pays 2, once that day.
// State in its own small save 'hpCoinsDay1' = { day, got: [ids] } (never one wallet key per day); it is only written when a
// daily coin is collected, so a reload or a new day never loses anything. Debug: HPHiddenCoins.setDay('2026-12-03') (memory only).
const KEY = 'hpCoinsDay1', PER_DAY = 4;
const D = { fake: null, s: null };
export function realDay() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
export const today = () => D.fake || realDay();
export function setDay(day) { D.fake = day ? String(day) : null; return today(); }
function load() {
  if (D.s) return D.s; let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch { s = null; }
  D.s = { day: s && typeof s.day === 'string' ? s.day : '', got: s && Array.isArray(s.got) ? s.got.filter(x => typeof x === 'string') : [] };
  return D.s;
}
// FNV-1a over the date, then a seeded shuffle of the spot indices; the first 4
export function daySpots(ids, day = today()) {
  let h = 2166136261; for (let i = 0; i < day.length; i++) { h ^= day.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  const idx = ids.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; const j = h % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, PER_DAY).map(i => ids[i]);
}
export function gotToday(id) { const s = load(); return s.day === today() && s.got.includes(id); }
export function markToday(id) {
  const s = load(), d = today(); if (s.day !== d) { s.day = d; s.got = []; }
  if (!s.got.includes(id)) s.got.push(id);
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ }
}
export const dayState = () => { const s = load(); return { day: today(), fake: D.fake, saved: { day: s.day, got: s.got.slice() } }; };
