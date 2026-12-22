// 24 hình vẽ trên hộp quà, tự vẽ bằng SVG (viewBox 0 0 100 100).
// Phong cách: khối tròn, viền nâu sẫm mảnh, tông đỏ, xanh lá, trắng, vàng, má hồng.
// Viền được tạo bằng cách vẽ cùng một khối hai lần: lớp dưới tô nâu có nét dày, lớp trên tô màu.

const OL = '#4a2c22';
const RED = '#d8323c';
const RED_D = '#a8222b';
const GREEN = '#2e7d4f';
const GREEN_L = '#4fa36a';
const WHITE = '#ffffff';
const CREAM = '#fdf3e3';
const GOLD = '#f4c542';
const GOLD_D = '#d99a1e';
const BROWN = '#b9773f';
const BROWN_D = '#8a5428';
const SKIN = '#fcd7b6';
const BLUSH = '#f49aa0';
const PINK = '#f7b6c2';

/** Khối có viền: shapes là các thẻ SVG không có fill. */
const blob = (shapes, fill, w = 4) =>
  `<g fill="${OL}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${shapes}</g><g fill="${fill}">${shapes}</g>`;

const line = (d, color = OL, w = 2.2) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Mắt, miệng cười, má hồng. */
function face(cx, cy, s = 1, { blush = true } = {}) {
  const e = 6.5 * s;
  return [
    blush ? `<ellipse cx="${cx - 11 * s}" cy="${cy + 5 * s}" rx="${4 * s}" ry="${2.6 * s}" fill="${BLUSH}"/>` : '',
    blush ? `<ellipse cx="${cx + 11 * s}" cy="${cy + 5 * s}" rx="${4 * s}" ry="${2.6 * s}" fill="${BLUSH}"/>` : '',
    `<circle cx="${cx - e}" cy="${cy}" r="${2.4 * s}" fill="${OL}"/>`,
    `<circle cx="${cx + e}" cy="${cy}" r="${2.4 * s}" fill="${OL}"/>`,
    line(`M${cx - 3.5 * s} ${cy + 4 * s} Q${cx} ${cy + 8 * s} ${cx + 3.5 * s} ${cy + 4 * s}`, OL, 2 * s),
  ].join('');
}

function starPoints(cx, cy, R, r, n = 5, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rad = i % 2 ? r : R;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function snowflake(cx, cy, r, color = WHITE, w = 2) {
  let s = '';
  for (const a of [0, 60, 120]) {
    const t = (a * Math.PI) / 180;
    const dx = r * Math.cos(t), dy = r * Math.sin(t);
    s += line(`M${cx - dx} ${cy - dy} L${cx + dx} ${cy + dy}`, color, w);
  }
  for (let i = 0; i < 6; i++) {
    const t = ((i * 60) * Math.PI) / 180;
    const px = cx + r * 0.62 * Math.cos(t), py = cy + r * 0.62 * Math.sin(t);
    const t1 = t + 0.7, t2 = t - 0.7, k = r * 0.3;
    s += line(`M${px + k * Math.cos(t1)} ${py + k * Math.sin(t1)} L${px} ${py} L${px + k * Math.cos(t2)} ${py + k * Math.sin(t2)}`, color, w * 0.8);
  }
  return s;
}

/** Lá nhựa ruồi, gốc ở (cx,cy), xoay angle độ. */
function hollyLeaf(cx, cy, angle, L = 30, w = 11, fill = GREEN) {
  const p = [[0, 0], [L * .2, -w * .9], [L * .32, -w * .5], [L * .5, -w], [L * .62, -w * .5], [L * .8, -w * .85], [L, 0],
    [L * .8, w * .85], [L * .62, w * .5], [L * .5, w], [L * .32, w * .5], [L * .2, w * .9]].map((q) => q.join(',')).join(' ');
  return `<g transform="translate(${cx} ${cy}) rotate(${angle})">${blob(`<polygon points="${p}"/>`, fill, 3.4)}${line(`M3 0 L${L - 5} 0`, '#1f5a37', 1.6)}</g>`;
}

const berries = (pts) => pts.map(([x, y, r = 5]) =>
  blob(`<circle cx="${x}" cy="${y}" r="${r}"/>`, RED, 3) + `<circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .3}" fill="#fff" opacity=".7"/>`).join('');

function bow(cx, cy, s = 1, fill = RED) {
  const sh = `<path d="M${cx} ${cy} C${cx - 14 * s} ${cy - 12 * s} ${cx - 20 * s} ${cy + 2 * s} ${cx - 16 * s} ${cy + 6 * s} C${cx - 12 * s} ${cy + 9 * s} ${cx - 5 * s} ${cy + 5 * s} ${cx} ${cy} Z"/>`
    + `<path d="M${cx} ${cy} C${cx + 14 * s} ${cy - 12 * s} ${cx + 20 * s} ${cy + 2 * s} ${cx + 16 * s} ${cy + 6 * s} C${cx + 12 * s} ${cy + 9 * s} ${cx + 5 * s} ${cy + 5 * s} ${cx} ${cy} Z"/>`
    + `<path d="M${cx - 3 * s} ${cy + 2 * s} L${cx - 9 * s} ${cy + 16 * s} L${cx - 3 * s} ${cy + 13 * s} L${cx} ${cy + 3 * s} Z"/>`
    + `<path d="M${cx + 3 * s} ${cy + 2 * s} L${cx + 9 * s} ${cy + 16 * s} L${cx + 3 * s} ${cy + 13 * s} L${cx} ${cy + 3 * s} Z"/>`
    + `<circle cx="${cx}" cy="${cy}" r="${3.6 * s}"/>`;
  return blob(sh, fill, 3);
}

const svg = (body) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

export const ILLUSTRATIONS = {
  santaHat: svg(
    blob('<path d="M20 72 C22 46 40 22 62 24 C74 25 82 33 84 44 L74 48 C70 41 64 41 62 45 C66 55 76 62 82 72 Z"/>', RED)
    + line('M30 60 C34 46 44 36 56 33', '#f26b72', 3)
    + blob('<circle cx="80" cy="46" r="9"/>', WHITE)
    + blob('<rect x="14" y="64" width="74" height="17" rx="8.5"/>', WHITE)
    + '<circle cx="28" cy="72" r="2" fill="#e8e1d8"/><circle cx="48" cy="74" r="2" fill="#e8e1d8"/><circle cx="68" cy="71" r="2" fill="#e8e1d8"/>',
  ),

  candyCane: svg(
    `<path d="M58 88 L58 36 C58 16 32 16 32 34" fill="none" stroke="${OL}" stroke-width="18" stroke-linecap="round"/>`
    + `<path d="M58 88 L58 36 C58 16 32 16 32 34" fill="none" stroke="${WHITE}" stroke-width="13" stroke-linecap="round"/>`
    + `<path d="M58 88 L58 36 C58 16 32 16 32 34" fill="none" stroke="${RED}" stroke-width="13" stroke-dasharray="6 7"/>`
    + bow(58, 52, 0.9, GREEN),
  ),

  gingerbread: svg(
    blob('<circle cx="50" cy="28" r="15"/><rect x="20" y="42" width="60" height="15" rx="7.5"/><rect x="34" y="38" width="32" height="34" rx="12"/>'
      + '<rect x="30" y="62" width="15" height="28" rx="7.5" transform="rotate(14 37 66)"/><rect x="55" y="62" width="15" height="28" rx="7.5" transform="rotate(-14 63 66)"/>', BROWN)
    + face(50, 27, 0.9)
    + line('M24 47 l4 3 l4 -3 M68 47 l4 3 l4 -3', WHITE, 2)
    + line('M31 84 l4 2 l4 -2 M61 84 l4 2 l4 -2', WHITE, 2)
    + bow(50, 43, 0.45, RED)
    + `<circle cx="50" cy="54" r="2.6" fill="${WHITE}"/><circle cx="50" cy="63" r="2.6" fill="${WHITE}"/>`,
  ),

  mittens: svg(
    line('M30 30 C30 10 50 12 50 22 C50 12 70 10 70 30', RED_D, 2.4)
    + `<g transform="rotate(-12 32 58)">${blob('<path d="M20 44 C20 34 40 34 40 44 L42 74 L18 74 Z"/><ellipse cx="44" cy="52" rx="6" ry="9" transform="rotate(25 44 52)"/>', RED)}${blob('<rect x="15" y="70" width="30" height="13" rx="5"/>', WHITE, 3.4)}${snowflake(30, 56, 7)}</g>`
    + `<g transform="rotate(12 68 58)">${blob('<path d="M60 44 C60 34 80 34 80 44 L82 74 L58 74 Z"/><ellipse cx="56" cy="52" rx="6" ry="9" transform="rotate(-25 56 52)"/>', RED)}${blob('<rect x="55" y="70" width="30" height="13" rx="5"/>', WHITE, 3.4)}${snowflake(70, 56, 7)}</g>`,
  ),

  stocking: svg(
    blob('<path d="M36 24 H66 V58 C66 74 56 84 40 86 L30 87 C18 88 12 80 14 72 C16 64 24 62 32 60 L36 58 Z"/>', RED)
    + snowflake(50, 56, 8)
    + `<path d="M16 76 C18 70 24 68 30 70 C30 78 26 84 18 84 Z" fill="${WHITE}"/>`
    + blob('<rect x="30" y="14" width="42" height="15" rx="6"/>', WHITE)
    + hollyLeaf(36, 18, 200, 18, 7) + berries([[38, 16, 3.6]]),
  ),

  snowman: svg(
    blob('<circle cx="50" cy="70" r="22"/><circle cx="50" cy="38" r="16"/>', WHITE)
    + face(50, 37, 0.85)
    + `<path d="M49 41 L62 44 L49 46 Z" fill="#f28c28" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`
    + blob('<rect x="32" y="15" width="36" height="6" rx="3"/><rect x="38" y="2" width="24" height="17" rx="3"/>', '#2a2a35', 3.4)
    + `<rect x="38" y="13" width="24" height="4" fill="${RED}"/>`
    + blob('<path d="M33 51 C42 56 58 56 67 51 L67 58 C58 62 42 62 33 58 Z"/><rect x="56" y="55" width="8" height="18" rx="3"/>', RED, 3.2)
    + `<circle cx="50" cy="68" r="2.6" fill="${OL}"/><circle cx="50" cy="78" r="2.6" fill="${OL}"/>`
    + line('M29 64 L14 54 M19 57 L14 50', BROWN_D, 2.6) + line('M71 64 L86 54 M81 57 L86 50', BROWN_D, 2.6),
  ),

  giftBox: svg(
    blob('<rect x="16" y="44" width="68" height="44" rx="4"/>', PINK)
    + blob('<rect x="12" y="34" width="76" height="14" rx="4"/>', PINK)
    + [[24, 58], [38, 74], [70, 60], [74, 78], [26, 80], [62, 40], [26, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${WHITE}"/>`).join('')
    + `<rect x="44" y="34" width="12" height="54" fill="${RED}" stroke="${OL}" stroke-width="1.6"/>`
    + bow(50, 30, 1.1, RED),
  ),

  ornament: svg(
    `<circle cx="50" cy="16" r="6" fill="none" stroke="${GOLD_D}" stroke-width="3"/>`
    + blob('<rect x="41" y="20" width="18" height="11" rx="3"/>', GOLD)
    + blob('<circle cx="50" cy="60" r="30"/>', RED)
    + snowflake(50, 60, 15)
    + `<ellipse cx="38" cy="46" rx="7" ry="4" fill="#fff" opacity=".45" transform="rotate(-35 38 46)"/>`,
  ),

  star: svg(
    line('M14 30 L22 35 M86 30 L78 35 M12 62 L21 60 M88 62 L79 60', GOLD, 3)
    + blob(`<polygon points="${starPoints(50, 54, 38, 18)}"/>`, GOLD, 5)
    + face(50, 56, 0.95),
  ),

  cocoa: svg(
    `<path d="M62 30 L70 8" stroke="${OL}" stroke-width="8" stroke-linecap="round"/><path d="M62 30 L70 8" stroke="${WHITE}" stroke-width="5" stroke-linecap="round"/><path d="M62 30 L70 8" stroke="${RED}" stroke-width="5" stroke-dasharray="3 3"/>`
    + blob('<path d="M66 50 C84 48 84 74 64 72"/>', RED)
    + `<path d="M66 54 C76 54 76 68 64 67" fill="#1e5a38"/>`
    + blob('<path d="M18 40 H70 L66 82 C65 88 60 90 56 90 H32 C28 90 23 88 22 82 Z"/>', RED)
    + blob('<path d="M20 40 C16 30 26 24 32 28 C34 20 46 18 50 26 C54 20 66 22 66 30 C74 30 74 42 66 42 H22 Z"/>', WHITE, 3.4)
    + `<path d="M44 58 C44 52 36 52 36 58 C36 64 44 70 44 72 C44 70 52 64 52 58 C52 52 44 52 44 58 Z" fill="${WHITE}"/>`,
  ),

  xmasTree: svg(
    blob('<rect x="43" y="78" width="14" height="14" rx="2"/>', BROWN_D)
    + blob('<path d="M50 20 L80 82 H20 Z"/>', GREEN)
    + `<path d="M50 20 L65 52 H35 Z" fill="${GREEN_L}" opacity=".5"/>`
    + line('M30 62 C42 68 58 68 72 60', GOLD, 2) + line('M38 42 C46 46 54 46 62 40', GOLD, 2)
    + [[38, 52, RED], [60, 56, '#3a8fd8'], [44, 72, GOLD], [66, 74, RED], [30, 76, '#3a8fd8'], [52, 38, RED]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}" stroke="${OL}" stroke-width="1.4"/>`).join('')
    + blob(`<polygon points="${starPoints(50, 17, 10, 4.6)}"/>`, GOLD, 3),
  ),

  bell: svg(
    blob('<path d="M50 24 C34 24 28 38 28 54 C28 64 22 70 18 74 H82 C78 70 72 64 72 54 C72 38 66 24 50 24 Z"/>', GOLD)
    + `<path d="M40 34 C34 40 34 52 34 60" fill="none" stroke="#fff3c2" stroke-width="4" stroke-linecap="round"/>`
    + blob('<rect x="16" y="72" width="68" height="8" rx="4"/>', GOLD_D, 3)
    + blob('<circle cx="50" cy="84" r="6"/>', GOLD_D, 3)
    + bow(50, 22, 1.05, RED)
    + line('M12 40 L18 44 M88 40 L82 44 M10 58 L17 58 M90 58 L83 58', GOLD, 2.4),
  ),

  wreath: svg(
    `<circle cx="50" cy="48" r="28" fill="none" stroke="${OL}" stroke-width="20"/><circle cx="50" cy="48" r="28" fill="none" stroke="${GREEN}" stroke-width="15"/>`
    + Array.from({ length: 12 }, (_, i) => {
      const t = (i * 30 * Math.PI) / 180;
      return `<ellipse cx="${50 + 28 * Math.cos(t)}" cy="${48 + 28 * Math.sin(t)}" rx="6" ry="3.4" fill="${GREEN_L}" transform="rotate(${i * 30 + 60} ${50 + 28 * Math.cos(t)} ${48 + 28 * Math.sin(t)})"/>`;
    }).join('')
    + [[50, 20], [76, 40], [72, 66], [26, 64], [24, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${RED}" stroke="${OL}" stroke-width="1.2"/>`).join('')
    + bow(50, 76, 1.05, RED),
  ),

  candle: svg(
    `<path d="M50 6 C58 16 58 24 50 28 C42 24 42 16 50 6 Z" fill="#f28c28" stroke="${OL}" stroke-width="2"/><path d="M50 13 C54 18 54 22 50 25 C46 22 46 18 50 13 Z" fill="${GOLD}"/>`
    + line('M50 28 L50 33', OL, 2)
    + blob('<rect x="32" y="32" width="36" height="54" rx="6"/>', CREAM)
    + `<path d="M34 36 C36 44 40 44 40 38 C42 46 46 46 46 36" fill="#fff" opacity=".9"/>`
    + `<rect x="32" y="52" width="36" height="16" fill="${RED}" stroke="${OL}" stroke-width="1.6"/>`
    + snowflake(50, 60, 6)
    + hollyLeaf(32, 86, 200, 22, 8) + hollyLeaf(68, 86, -20, 22, 8) + berries([[46, 88, 3.6], [54, 88, 3.6]]),
  ),

  reindeer: svg(
    line('M34 30 L26 10 M30 20 L20 18 M28 14 L34 6', BROWN_D, 4) + line('M66 30 L74 10 M70 20 L80 18 M72 14 L66 6', BROWN_D, 4)
    + blob('<ellipse cx="24" cy="40" rx="11" ry="6" transform="rotate(-25 24 40)"/><ellipse cx="76" cy="40" rx="11" ry="6" transform="rotate(25 76 40)"/>', BROWN)
    + blob('<path d="M50 26 C32 26 28 42 30 56 C32 72 40 84 50 84 C60 84 68 72 70 56 C72 42 68 26 50 26 Z"/>', BROWN)
    + `<ellipse cx="50" cy="70" rx="13" ry="10" fill="#e8bd8c"/>`
    + face(50, 52, 0.95)
    + blob('<circle cx="50" cy="66" r="6"/>', RED, 3)
    + `<circle cx="48" cy="64" r="1.8" fill="#fff" opacity=".8"/>`,
  ),

  holly: svg(
    hollyLeaf(50, 56, 205, 38, 13) + hollyLeaf(50, 56, -25, 38, 13) + hollyLeaf(50, 56, 95, 30, 11, GREEN_L)
    + berries([[44, 52, 7], [57, 50, 7], [50, 62, 7]]),
  ),

  cookieStar: svg(
    blob(`<polygon points="${starPoints(50, 54, 40, 20)}"/>`, '#e6b77a', 6)
    + `<polygon points="${starPoints(50, 54, 33, 16.5)}" fill="#fff6ea" stroke="${WHITE}" stroke-width="2"/>`
    + [[44, 46, RED, 20], [56, 50, GREEN, -30], [48, 62, GREEN, 60], [60, 62, RED, 10], [38, 56, GOLD_D, -50], [52, 40, '#3a8fd8', 80], [62, 40, RED, -10]]
      .map(([x, y, c, a]) => `<rect x="${x - 3}" y="${y - 1.2}" width="6" height="2.4" rx="1.2" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join(''),
  ),

  teddy: svg(
    blob('<circle cx="30" cy="30" r="9"/><circle cx="70" cy="30" r="9"/>', BROWN)
    + `<circle cx="30" cy="30" r="4.5" fill="#e8bd8c"/><circle cx="70" cy="30" r="4.5" fill="#e8bd8c"/>`
    + blob('<ellipse cx="50" cy="76" rx="24" ry="18"/><circle cx="26" cy="84" r="8"/><circle cx="74" cy="84" r="8"/>', BROWN)
    + `<ellipse cx="50" cy="80" rx="13" ry="10" fill="#e8bd8c"/>`
    + blob('<circle cx="50" cy="44" r="22"/>', BROWN)
    + `<ellipse cx="50" cy="52" rx="10" ry="7.5" fill="#e8bd8c"/><ellipse cx="50" cy="49" rx="3.6" ry="2.6" fill="${OL}"/>`
    + `<circle cx="42" cy="42" r="2.4" fill="${OL}"/><circle cx="58" cy="42" r="2.4" fill="${OL}"/>`
    + line('M47 54 Q50 57 53 54', OL, 1.8)
    + `<ellipse cx="35" cy="50" rx="4" ry="2.6" fill="${BLUSH}"/><ellipse cx="65" cy="50" rx="4" ry="2.6" fill="${BLUSH}"/>`
    + blob('<path d="M30 63 C40 68 60 68 70 63 L70 70 C60 74 40 74 30 70 Z"/><rect x="58" y="66" width="9" height="16" rx="3" transform="rotate(-10 62 70)"/>', RED, 3),
  ),

  elfHat: svg(
    blob('<path d="M22 68 C26 44 40 26 58 18 C66 15 74 18 80 26 L70 32 C64 28 60 30 58 34 C60 46 66 58 78 68 Z"/>', GREEN)
    + `<path d="M30 60 C34 44 44 32 56 25" fill="none" stroke="${GREEN_L}" stroke-width="3" stroke-linecap="round"/>`
    + blob('<circle cx="79" cy="30" r="7"/>', GOLD, 3)
    + blob('<path d="M16 64 L84 64 L80 84 L70 76 L60 84 L50 76 L40 84 L30 76 L20 84 Z"/>', RED)
    + [[28, 70], [50, 70], [72, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${GOLD}"/>`).join(''),
  ),

  house: svg(
    blob('<rect x="18" y="12" width="10" height="20" rx="2"/>', RED)
    + blob('<rect x="20" y="44" width="60" height="42" rx="3"/>', '#f3dcc0')
    + blob('<path d="M12 50 L50 16 L88 50 C84 56 78 52 74 54 C70 58 64 52 60 55 C54 58 48 52 42 56 C36 58 30 52 26 55 C20 58 16 54 12 50 Z"/>', WHITE)
    + blob('<rect x="43" y="62" width="14" height="24" rx="7"/>', RED, 3)
    + blob('<rect x="25" y="60" width="12" height="11" rx="2"/><rect x="63" y="60" width="12" height="11" rx="2"/>', GOLD, 3)
    + line('M31 60 V71 M25 65.5 H37 M69 60 V71 M63 65.5 H75', OL, 1.4)
    + `<circle cx="50" cy="38" r="6" fill="none" stroke="${GREEN}" stroke-width="3.4"/><circle cx="50" cy="44" r="1.8" fill="${RED}"/>`
    + blob('<path d="M8 88 L15 74 L22 88 Z"/><path d="M78 88 L85 74 L92 88 Z"/>', GREEN, 3)
    + `<rect x="4" y="86" width="92" height="6" rx="3" fill="${WHITE}" stroke="${OL}" stroke-width="1.6"/>`,
  ),

  sleigh: svg(
    blob('<rect x="30" y="20" width="18" height="18" rx="2"/>', GREEN, 3) + `<rect x="37" y="20" width="4" height="18" fill="${RED}"/>`
    + blob('<rect x="48" y="26" width="16" height="13" rx="2"/>', PINK, 3) + `<rect x="54" y="26" width="4" height="13" fill="${GREEN}"/>`
    + bow(39, 19, 0.45, RED) + bow(56, 25, 0.4, GREEN)
    + blob('<path d="M14 36 C10 36 10 46 16 48 L22 66 H76 C86 66 90 56 86 48 L82 40 C80 36 74 36 74 42 L74 48 H28 L24 38 C22 34 16 34 14 36 Z"/>', RED)
    + snowflake(50, 57, 6)
    + line('M14 80 H80 C88 80 92 74 90 70', GOLD_D, 6) + line('M14 80 H80 C88 80 92 74 90 70', GOLD, 3.4)
    + line('M30 66 V80 M66 66 V80', GOLD_D, 4),
  ),

  drum: svg(
    line('M24 8 L54 34', BROWN_D, 4.4) + line('M76 8 L46 34', BROWN_D, 4.4)
    + blob('<circle cx="24" cy="8" r="5"/><circle cx="76" cy="8" r="5"/>', WHITE, 3)
    + blob('<path d="M16 40 V76 C16 86 84 86 84 76 V40 Z"/>', RED)
    + `<path d="M16 48 L28 66 L40 48 L50 66 L60 48 L72 66 L84 48" fill="none" stroke="${WHITE}" stroke-width="3.2" stroke-linejoin="round"/>`
    + `<path d="M16 76 C16 86 84 86 84 76" fill="none" stroke="${OL}" stroke-width="7"/><path d="M16 76 C16 86 84 86 84 76" fill="none" stroke="${GOLD}" stroke-width="4"/>`
    + blob('<ellipse cx="50" cy="40" rx="34" ry="10"/>', CREAM)
    + `<ellipse cx="50" cy="40" rx="34" ry="10" fill="none" stroke="${GOLD}" stroke-width="3.6"/>`,
  ),

  santa: svg(
    blob('<path d="M18 46 C16 30 34 14 54 16 C66 18 76 24 80 34 L70 38 C66 32 60 32 60 38 L84 46 Z"/>', RED)
    + blob('<circle cx="80" cy="36" r="7"/>', WHITE, 3)
    + blob('<path d="M22 56 C14 64 20 74 26 76 C26 86 36 92 50 92 C64 92 74 86 74 76 C80 74 86 64 78 56 Z"/>', WHITE)
    + blob('<ellipse cx="50" cy="56" rx="24" ry="16"/>', SKIN)
    + face(50, 52, 0.9)
    + blob('<path d="M50 62 C44 58 34 60 34 66 C40 66 46 66 50 64 C54 66 60 66 66 66 C66 60 56 58 50 62 Z"/>', WHITE, 2.6)
    + `<circle cx="50" cy="60" r="3.2" fill="#f28f8f" stroke="${OL}" stroke-width="1.2"/>`
    + blob('<rect x="16" y="40" width="68" height="12" rx="6"/>', WHITE),
  ),

  elf: svg(
    blob('<path d="M14 50 L28 46 L28 60 Z"/><path d="M86 50 L72 46 L72 60 Z"/>', SKIN, 3)
    + blob('<path d="M24 82 C28 70 72 70 76 82 L76 96 H24 Z"/>', GREEN)
    + blob('<path d="M36 74 L50 84 L64 74 L58 72 L50 78 L42 72 Z"/>', GOLD, 2.6)
    + blob('<circle cx="50" cy="54" r="22"/>', SKIN)
    + face(50, 56, 0.9)
    + `<path d="M40 63 Q50 72 60 63 Z" fill="${RED_D}" stroke="${OL}" stroke-width="1.6"/>`
    + blob('<path d="M26 44 C28 24 44 12 60 14 C72 16 82 22 86 32 L76 36 C72 30 66 30 64 34 C70 38 74 42 74 44 Z"/>', GREEN)
    + blob('<circle cx="86" cy="32" r="6"/>', GOLD, 3)
    + blob('<rect x="24" y="38" width="52" height="10" rx="5"/>', RED, 3),
  ),
};
