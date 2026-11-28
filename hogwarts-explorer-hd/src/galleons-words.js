// Galleons piece 1 (briefs/2026-11-28-galleons-decisions.md): EVERY money / drink / shop word in ONE place, so the
// coin name ("מטבע זהב" until Elik confirms the book's word) or a drink name can be swapped later in one edit.
// Prices are whole coins 1..9. Nothing about alcohol anywhere.
export const COIN = '🪙';
export const W = {
  coin: 'מטבע זהב', coins: 'מטבעות זהב', ico: COIN,
  pill: (n) => COIN + ' ' + n,
  plus: (n) => '+' + n + ' ' + COIN,
  spokenN: (n) => (n === 1 ? 'מטבע זהב אחד' : n + ' מטבעות זהב'),
  // the shop panel
  sum: (have, cost, left) => 'יש לך ' + have + ' ' + COIN + '. זה עולה ' + cost + ' ' + COIN + '. יישארו לך ' + left + ' ' + COIN + '.',
  sumSpoken: (have, cost, left) => 'יש לך ' + W.spokenN(have) + '. זה עולה ' + W.spokenN(cost) + '. יישארו לך ' + W.spokenN(left) + '.',
  have: 'יש לך', costs: 'זה עולה', left: 'יישארו לך',
  missing: (k) => 'חסרים לך עוד ' + k + ' ' + COIN,
  missingSpoken: (k) => 'חסרים לך עוד ' + W.spokenN(k) + '. אפשר לאסוף עוד במשימות!',
  buy: 'קונים! ✅', later: 'לא עכשיו', close: 'סגירה', times: (p, q) => p + ' × ' + q + ' = ' + p * q,
  owned: 'כבר יש לך ✓', free: 'על חשבון הבית',
  bought: (name) => 'קנית ' + name + '! 🎉', inBag: 'זה מחכה לך בתיק 🎒',
  // earning
  welcome: 'מתנה! ' + 10 + ' ' + COIN + ' לקניות בהוגסמיד',
  hidden: 'מצאת מטבע זהב! ✨',
  // the backpack
  bag: 'התיק שלי', bagEmpty: 'התיק ריק. אפשר לקנות דברים בחנות של זונקו!', use: 'להשתמש', wear: 'ללבוש', takeOff: 'להוריד', soon: 'בקרוב אפשר לשחק בזה',
  bagBusy: 'אפשר לשחק בזה אחרי המשימה',
  // the Three Broomsticks
  rosmerta: 'מדאם רוזמרטה', pubTitle: 'התפריט של שלושת המטאטאים', menu: 'תפריט',
  pubGreet: 'שלום! מה תרצה היום?', pubFree: 'הבירה חמאה הראשונה על חשבון הבית!', pubServe: 'בבקשה, בתיאבון!',
  sit: '🪑 לשבת', yum: 'טעים! 😋', hic: 'היק! 😄',
  // Zonko's
  seller: 'המוכר של זונקו', zonkoTitle: 'החנות של זונקו', zonkoGreet: 'ברוך הבא! מה תרצה לקנות?', zonkoThanks: 'תהנה! זה בתיק שלך.',
};
// the pub menu (board + panel): id -> name, price, kind (drink: the mug, food: a plate), the sip / bite effect
export const PUB = [
  { id: 'butterbeer', name: 'בירה חמאה', price: 3, kind: 'drink', fx: 'foam', liq: 0xc88a2a, top: 0xf6eedc },
  { id: 'pumpkin', name: 'מיץ דלעת', price: 2, kind: 'drink', fx: 'lips', liq: 0xe8781e, top: 0xf0a040 },
  { id: 'cocoa', name: 'שוקו חם', price: 2, kind: 'drink', fx: 'cheeks', liq: 0x6a3a1e, top: 0xe8d8c0 },
  { id: 'cake', name: 'עוגת שוקולד', price: 4, kind: 'food', fx: 'crumbs' },
  { id: 'pie', name: 'פשטידת דלעת', price: 4, kind: 'food', fx: 'crumbs' },
  { id: 'cookie', name: 'עוגייה', price: 1, kind: 'food', fx: 'crunch' },
];
// Zonko's (into the backpack). kept: bought once and kept; else used up (sold ×1 / ×2 / ×3). play: usable in piece 1
export const ZONKO = [
  { id: 'popper', name: 'זיקוק קונפטי', price: 2, kept: false, play: true },
  { id: 'top', name: 'סביבון קסום', price: 4, kept: true, play: true },
  { id: 'ball', name: 'כדור קופצני', price: 3, kept: true, play: false },
  { id: 'wand', name: 'שרביט תעלולים', price: 5, kept: true, play: false },
  { id: 'box', name: 'קופסת הפתעות', price: 6, kept: true, play: false },
  { id: 'balloon', name: 'בלון מעופף', price: 1, kept: false, play: true },
  { id: 'hat', name: 'כובע מסיבה', price: 3, kept: true, play: true, wear: true },
];
export const ITEM = Object.fromEntries([...PUB, ...ZONKO].map(i => [i.id, i]));
// earning (the decisions table)
export const PAY = { quest: [10, 15, 20], long: [40, 50, 60], step: 3, lesson: 5, course: 5, quidditch: 5, first: 3, hidden: 2, welcome: 10 };
