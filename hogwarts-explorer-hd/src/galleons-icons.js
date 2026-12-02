// Galleons piece 1: the item pictures for the shop panel and the backpack. Plain emoji where a fitting, friendly one
// exists; small canvas drawings for the rest (butterbeer: a glass mug with foam, never a beer emoji; pumpkin juice,
// the spinning top, the bouncy ball, the party hat). icon(id) -> HTML for a 56 px picture.
const EMO = { sw_straw: '🍓', sw_choc: '🍫', sw_gum: '🍬', cocoa: '☕', cake: '🍰', pie: '🥧', cookie: '🍪', popper: '🎉', wand: '🪄', box: '🎁', balloon: '🎈',
  wz_nose: '🍬', wz_ear: '👂', wz_decoy: '📯', wz_fireworks: '🎆', wz_hat: '🎩', wz_quill: '🪶', wz_bubbles: '🫧' };   // (weasleys1) Fred and George's items (the fluffy pet is drawn)
const cache = {};
function draw(id, x) {
  x.lineJoin = 'round'; x.lineCap = 'round';
  if (id === 'butterbeer' || id === 'pumpkin') {
    const liq = id === 'butterbeer' ? '#d0902a' : '#ee7a1c';
    x.fillStyle = 'rgba(230,240,240,.55)'; x.strokeStyle = '#8a9a9a'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(30, 30); x.lineTo(34, 108); x.lineTo(86, 108); x.lineTo(90, 30); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = liq; x.beginPath(); x.moveTo(33, 50); x.lineTo(36, 104); x.lineTo(84, 104); x.lineTo(87, 50); x.closePath(); x.fill();
    x.beginPath(); x.arc(103, 66, 15, -1.4, 1.4); x.stroke();
    if (id === 'butterbeer') { x.fillStyle = '#fbf3df'; for (const [cx, cy, r] of [[40, 34, 14], [60, 28, 17], [80, 34, 14], [50, 42, 12], [72, 42, 12]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } }
    else { x.fillStyle = '#3a8a3a'; x.fillRect(70, 12, 6, 30); x.fillStyle = '#f4c040'; x.beginPath(); x.arc(52, 70, 7, 0, 7); x.fill(); }
  } else if (id === 'top') {
    const c = ['#8a4ad8', '#e0b830', '#d84a9a', '#2ab8b0'];
    x.fillStyle = '#d8402a'; x.fillRect(57, 10, 8, 26);
    for (let i = 0; i < 4; i++) { x.fillStyle = c[i]; x.beginPath(); x.ellipse(61, 44 + i * 13, 46 - i * 9, 12, 0, 0, 7); x.fill(); }
    x.fillStyle = '#5a3a8a'; x.beginPath(); x.moveTo(30, 90); x.lineTo(92, 90); x.lineTo(61, 116); x.fill();
  } else if (id === 'wz_puff') {   // (weasleys1) the pink fluffy ball
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; x.fillStyle = i % 2 ? '#f08ac8' : '#f8b0dc'; x.beginPath(); x.arc(64 + Math.cos(a) * 40, 66 + Math.sin(a) * 38, 16, 0, 7); x.fill(); }
    x.fillStyle = '#f08ac8'; x.beginPath(); x.arc(64, 66, 42, 0, 7); x.fill(); x.fillStyle = '#1a1018'; for (const s of [-1, 1]) { x.beginPath(); x.arc(64 + s * 15, 58, 8, 0, 7); x.fill(); }
    x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.arc(61 + s * 15, 55, 3, 0, 7); x.fill(); }
  } else if (id === 'ball') {
    const c = ['#d8402a', '#ece0c8', '#2a7ad8', '#e0b830'];
    for (let i = 0; i < 4; i++) { x.fillStyle = c[i]; x.beginPath(); x.moveTo(64, 64); x.arc(64, 64, 46, i * Math.PI / 2, (i + 1) * Math.PI / 2); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(48, 46, 10, 0, 7); x.fill();
  } else if (id === 'hat') {
    x.save(); x.beginPath(); x.moveTo(64, 10); x.lineTo(104, 108); x.lineTo(24, 108); x.closePath(); x.clip();
    for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#2a7ad8' : '#e0b830'; x.fillRect(0, 10 + i * 11, 128, 11); }
    x.restore(); x.fillStyle = '#d84a9a'; x.beginPath(); x.arc(64, 12, 11, 0, 7); x.fill(); x.fillRect(22, 104, 84, 9);
  }
}
export function icon(id, px = 56) {
  if (EMO[id]) return '<span class="gIco" style="font-size:' + Math.round(px * 0.86) + 'px;line-height:1">' + EMO[id] + '</span>';
  if (!cache[id]) { try { const c = document.createElement('canvas'); c.width = c.height = 128; draw(id, c.getContext('2d')); cache[id] = c.toDataURL(); } catch { cache[id] = ''; } }
  return cache[id] ? '<img class="gIco" alt="" src="' + cache[id] + '" style="width:' + px + 'px;height:' + px + 'px">' : '<span class="gIco">✨</span>';
}
