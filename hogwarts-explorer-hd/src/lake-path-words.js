// Walking to the lake without the map (briefs/2026-12-01-lake-path-decisions.md): every Hebrew string of lake-path.js.
// Plain words only (no Harry Potter proper names). The signs paint the emoji as a small drawn icon on the wood.
export const LP = {
  toLake: 'אל האגם 🌊',          // signposts (a), (b), (c)
  lake: 'האגם 🌊',               // the shore post (d), towards the water
  toCastle: 'אל הטירה 🏰',       // the shore post (d) and the bend, pointing back
  toGlass: 'אל החממה 🌿',        // the branch post (b), along the glasshouse path
  go: '🌊 הולכים לאגם!',         // the invite button by the first post
  follow: 'לך בעקבות האורות הכחולים!',   // the bubble when the stronger trail turns on
  arrived: 'הגעת לאגם! 🌊',      // the arrival toast
  evening: '🦌 האגם בערב',       // the prompt at the jetty's end (the same as the map card)
};
export const PAY_WALK = 2;       // coins, once ever (wallet key 'walk-lake')
