// Tạo SVG dấu sáp. Chép từ công cụ chọn (cong-cu-thiet-ke/chon-font-bao-thu-dau-sap.html).
// Chỉ dùng khi dựng ảnh (scripts/render-art.mjs): ảnh PNG sinh ra mới là thứ chạy trên trang.

export const HEART = 'M0 31 C -44 6, -38 -31, -15 -31 C -5 -31, 0 -24, 0 -19 C 0 -24, 5 -31, 15 -31 C 38 -31, 44 6, 0 31 Z';

export const SEAL_CHOICE = { shape: HEART, color: '#8fb8d6', finish: 'mirror', emblem: 'flake' };

const W = '#ffffff', K = '#000000';
const hx = (h) => [0, 2, 4].map((i) => parseInt(h.replace('#', '').substr(i, 2), 16));
export function mix(a, b, t) {
  const A = hx(a), B = hx(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

function flake(stroke) {
  const arm = '<line x1="0" y1="0" x2="0" y2="-14"/><line x1="0" y1="-8" x2="-4" y2="-12"/><line x1="0" y1="-8" x2="4" y2="-12"/>';
  const all = [0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a})">${arm}</g>`).join('');
  return `<g fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round">${all}</g>`;
}

/**
 * SVG dấu sáp (viewBox -48 -48 96 96), viền gọn, tráng gương, in nổi bông tuyết.
 * @param {{shadow?: boolean, id?: string}} o
 */
export function sealSVG({ shadow = true, id = 's' } = {}) {
  const b = SEAL_CHOICE.color, shape = SEAL_CHOICE.shape, u = id;
  const bands = [[0, mix(b, W, .55)], [.17, mix(b, K, .38)], [.31, mix(b, W, .88)], [.44, b], [.57, mix(b, K, .48)], [.71, mix(b, W, .62)], [.85, mix(b, K, .22)], [1, mix(b, W, .42)]];
  const st = bands.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  const light = mix(b, W, .72), dark = mix(b, K, .55);
  const defs = `<defs>
    <linearGradient id="${u}o" x1="0" y1="0" x2="1" y2="1">${st}</linearGradient>
    <linearGradient id="${u}i" x1="1" y1="1" x2="0" y2="0">${st}</linearGradient>
    <filter id="${u}s" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="2.5" stdDeviation="2.2" flood-color="#000" flood-opacity=".35"/></filter>
    <filter id="${u}b"><feGaussianBlur stdDeviation="1.6"/></filter>
  </defs>`;
  const body = `
    <path d="${shape}" fill="url(#${u}o)"/>
    <g transform="scale(.68)"><path d="${shape}" fill="url(#${u}i)"/><path d="${shape}" fill="none" stroke="${dark}" stroke-opacity=".55" stroke-width="2.4"/></g>
    <g transform="scale(.72)"><path d="${shape}" fill="none" stroke="${light}" stroke-opacity=".6" stroke-width="1.3"/></g>
    <g transform="translate(-.8,-.8)">${flake(light)}</g>
    <g transform="translate(.9,.9)" opacity=".6">${flake(dark)}</g>
    ${flake(`url(#${u}o)`)}
    <ellipse cx="-12" cy="-15" rx="12" ry="5.5" transform="rotate(-35 -12 -15)" fill="#fff" opacity=".7" filter="url(#${u}b)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-48 -48 96 96" width="480" height="480">${defs}<g ${shadow ? `filter="url(#${u}s)"` : ''}>${body}</g></svg>`;
}

/** Mặt nạ: hình trái tim trắng đặc, dùng cho dải sáng chạy qua mặt dấu. */
export function sealMaskSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-48 -48 96 96" width="480" height="480"><path d="${HEART}" fill="#fff"/></svg>`;
}

/** Đường nứt gấp khúc chạy dọc giữa trái tim (tọa độ viewBox). */
export const CRACK = [[1, -48], [3, -26], [-3, -14], [4, -2], [-2, 10], [3, 21], [0, 48]];
