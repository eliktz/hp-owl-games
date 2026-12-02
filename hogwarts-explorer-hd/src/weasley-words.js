// Fred and George's shop in Hogsmeade (briefs/2026-11-29-weasleys-decisions.md): EVERY Hebrew word of the shop in ONE place.
// None of these names is in the glossary (briefs/hebrew-glossary.md): the official long shop name and the canon item names
// ("אוזניים מתארכות", "פיגמי פאף", "נפץ הסחה") are NOT used until someone verifies them; plain descriptive words instead.
// Coin words only from the wallet's constants (galleons-words.js).
import { W as GW } from './galleons-words.js';

export const WZ = {
  shop: "החנות של פרד וג'ורג'",               // map, room list, button, bubbles
  signBig: 'ויזלי', signSmall: 'סניף הוגסמיד',   // painted on the storefront's fascia / small board
  fred: 'פרד', george: "ג'ורג'", badgeF: 'פ', badgeG: "ג'", twins: "פרד וג'ורג'",
  street: "זו החנות של פרד וג'ורג'!",          // the street bubble
  enter: "🚪 היכנסו לחנות של פרד וג'ורג'",
  // the twins finish each other's sentences: [Fred, George]
  hello: ['ברוך הבא...', '...לחנות הכי מצחיקה בהוגסמיד!'],
  wow: ['רוצה לראות...', '...משהו מדהים?'],
  thanks: ['בחירה מצוינת!', 'תיהנה!'],
  title: "החנות של פרד וג'ורג'", who: "פרד וג'ורג' ויזלי", greet: 'מה תרצה לקנות?',
  // free play with the items
  noseOn: 'האף שלך זוהר! 🔴', noseOff: 'האף חזר להיות רגיל',
  overheard: ['מי אכל את כל העוגיות?', 'איפה שמתי את המשקפיים?', 'הכובע שלי שוב ברח!', 'מחר יורד שלג, איזה כיף!', 'השוקו הזה ממש טעים!', 'הינשוף שלי נרדם על הספר!'],
  earNone: 'אין פה אף אחד להקשיב לו',
  decoy: 'פוף! תראו, צעצוע הסחה!', look: 'מה זה היה?',
  fireworks: 'וואו! זיקוקי קסם! 🎆',
  pet: 'פוף!', petWalk: 'לצאת לטיול', petHome: 'הביתה', petOut: 'כדור הפרווה בא איתך! 💗', petIn: 'כדור הפרווה חזר הביתה',
  hatOn: 'הכובע מחליף צבעים! 🎩', hatOff: 'הכובע נח',
  quillName: 'הארי',
  bubbles: 'בועות! ✨',
  // (hotfix) the two clear choices in the shop: buttons, head labels, and the kind lines when one cannot start now
  uxBuy: '🛍️ לקנות', uxAdv: "🦉 הרפתקה עם פרד וג'ורג'", uxTagF: 'פרד 🛍️', uxTagG: "ג'ורג' 🦉",
  uxGreet: 'רוצה לראות משהו מדהים? מה תרצה לקנות?',   // the panel's own line (bubbles are hidden behind an open panel)
  uxBuyLater: 'קודם מסיימים את ההרפתקה, ואז קונים 🛍️',
  uxAdvOn: 'ההרפתקה כבר התחילה! 🦉',
  uxAdvOther: 'יש הרפתקה אחרת באמצע. לוחצים על ⏸ למעלה כדי לצאת ממנה, ואז חוזרים לכאן 🦉',
  uxAdvLater: 'עוד רגע, ואז נצא להרפתקה 🦉',
};
// the items (into the 🎒 backpack). kept: bought once and kept; else used up (sold ×1 / ×2 / ×3; the bubble wand ×1 each).
// act: the backpack button's word ('use' / 'toggle' / 'pet'); play: usable in free play (same gate as the Galleons toys)
export const WZ_ITEMS = [
  { id: 'wz_nose', name: 'סוכריית אף זוהר', price: 2, kept: false, play: true },
  { id: 'wz_ear', name: 'אוזן מקשיבה', price: 5, kept: true, play: true },
  { id: 'wz_decoy', name: 'צעצוע הסחה', price: 4, kept: true, play: true },
  { id: 'wz_fireworks', name: 'זיקוקי קסם', price: 3, kept: false, play: true },
  { id: 'wz_puff', name: 'כדור פרווה מקפץ', price: 8, kept: true, play: true, pet: true },
  { id: 'wz_hat', name: 'כובע מחליף צבעים', price: 3, kept: true, play: true, toggle: true },
  { id: 'wz_quill', name: 'נוצת נצנצים', price: 2, kept: true, play: true },
  { id: 'wz_bubbles', name: 'שרביט בועות', price: 1, kept: false, play: true, single: true },
];
export const WZ_ITEM = Object.fromEntries(WZ_ITEMS.map(i => [i.id, i]));
export const isWz = (id) => /^wz_/.test(String(id));
// the mini-mission (a long quest on the "🦉 הרפתקאות גדולות" shelf)
export const WZM = {
  title: "עוזרים לפרד וג'ורג'",
  intro: ["פרד וג'ורג' צריכים עזרה! 🧡", 'כדורי הפרווה שלהם ברחו מהסל!', 'בוא נמצא אותם, נחזיר אותם, ונסדר את המחירים ✨'],
  steps: [
    { line: 'מצא את כדורי הפרווה שברחו 💗', hints: ['כדורי הפרווה מסתתרים בחנות וברחוב 💗', 'חפש ורוד וסגול! אחד גבוה על מדף. גע בו או השתמש באקיו', 'גש לכדור הזוהר וגע בו ✨'] },
    { line: 'החזר את כדורי הפרווה לסל 🧺', hints: ['הסל עומד על הרצפה בחנות, ליד הקיר 🧺', 'כדורי הפרווה הולכים אחריך. לך אל הסל', 'לך אל החץ, אל הסל 🧺'] },
    { line: 'שים את תווית המחיר הנכונה על כל מדף 🏷️', hints: ['על כל מדף יש תרגיל. כמה זה יוצא?', 'ספור על האצבעות: 2 ועוד 3 זה...', 'התווית הנכונה זוהרת עכשיו ✨'] },
    { line: "פרד וג'ורג' רוצים להגיד תודה 🎉", hints: ["גש אל פרד וג'ורג' ליד הדלפק", "גע בפרד או בג'ורג'", "פרד וג'ורג' זוהרים עכשיו ✨"] },
  ],
  found: (n, N) => 'מצאת ' + n + ' מתוך ' + N + '! 💗', allFound: 'מצאת את כולם! עכשיו לסל 🧺', toShop: 'עוד כדורי פרווה מחכים בחנות!', toStreet: 'שמעתי "פוף!" מבחוץ, ברחוב!',
  inBasket: (n, N) => n + ' / ' + N + ' בסל 🧺', allIn: 'כולם בסל! תודה! 💗',
  tagAsk: 'כמה זה יוצא?', tagGood: 'נכון! ✨', tagTitle: 'תוויות מחיר 🏷️',
  thanksF: 'תודה, הארי!', thanksG: '...אתה עוזר מעולה!', pay: (n) => GW.plus(n), moreLater: 'מחר אפשר לעזור שוב ולקבל עוד מטבעות',
  roof: 'אחד כדור פרווה על אדן החלון! גע בו או השתמש באקיו', shelf: 'אחד על המדף הגבוה! גע בו או השתמש באקיו',
};
export const WZ_PAY = [8, 10, 12];
