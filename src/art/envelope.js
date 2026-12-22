// Bao thư mẫu A (kem, viền sọc chéo đỏ – xanh như thư gửi đường xa, sao vàng nhỏ).
// Vẽ lại từ công cụ chọn, bỏ bộ lọc SVG: bóng nắp là một tam giác mờ.
// Chia 3 lớp chồng khít nhau (cùng viewBox) để tờ thư nằm giữa lòng và túi bao:
//   back  = viền sọc + lòng trong của bao (chỉ thấy khi nắp mở)
//   front = hai nắp bên + nắp dưới (túi bao) + sao + bóng nắp
//   flap  = nắp trên, <g id="flap">, lật bằng rotateX quanh mép trên.

export const ENV_VIEW = { w: 340, h: 230 };
/** Tâm dấu sáp trong hệ toạ độ bao thư. */
export const SEAL_AT = { x: 170, y: 132, size: 96 * 0.95 };
/** Mép trên của thân bao (trục lật nắp). */
export const FLAP_HINGE_Y = 17;

const C = {
  red: '#c8323a', green: '#2e6b45',
  body: '#fbf3e6', side: '#f6ead7', bottom: '#f1e2cb', top: '#fdf7ee',
  inner: '#ecdcc0', innerDeep: '#dcc6a2', star: '#e8b84a',
};
const x0 = 17, y0 = 17, x1 = 323, y1 = 213;
const STAR = '0,-13 3.23,-4.45 12.36,-4.02 5.23,1.7 7.64,10.52 0,5.5 -7.64,10.52 -5.23,1.7 -12.36,-4.02 -3.23,-4.45';
const svg = (cls, inner) =>
  `<svg class="${cls}" viewBox="0 0 ${ENV_VIEW.w} ${ENV_VIEW.h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${inner}</svg>`;

const backInner = `
  <defs>
    <pattern id="env-air" width="28" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <rect width="28" height="10" fill="${C.body}"/>
      <rect width="7" height="10" fill="${C.red}"/><rect x="14" width="7" height="10" fill="${C.green}"/>
    </pattern>
    <linearGradient id="env-inner" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.innerDeep}"/><stop offset=".6" stop-color="${C.inner}"/>
    </linearGradient>
  </defs>
  <rect x="10" y="10" width="320" height="210" rx="10" fill="url(#env-air)"/>
  <rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="6" fill="url(#env-inner)"/>`;

const frontInner = `
  <polygon id="flap-shadow" points="${x0},${y0} 170,${134 + 5} ${x1},${y0}" fill="#5a3a1a" opacity=".12"/>
  <polygon points="${x0},${y0} 170,128 ${x0},${y1}" fill="${C.side}"/>
  <polygon points="${x1},${y0} 170,128 ${x1},${y1}" fill="${C.side}"/>
  <polygon points="${x0},${y1} 170,112 ${x1},${y1}" fill="${C.bottom}"/>
  <path d="M${x0} ${y1} L170 112 L${x1} ${y1}" fill="none" stroke="#e2cfb0" stroke-width="1"/>
  <g fill="${C.star}" opacity=".85">
    <polygon transform="translate(52,185) scale(.55)" points="${STAR}"/>
    <polygon transform="translate(292,190) scale(.45)" points="${STAR}"/>
    <polygon transform="translate(78,203) scale(.3)" points="${STAR}"/>
  </g>`;

const flapInner = `
  <g id="flap">
    <polygon class="flap-face" points="${x0},${y0} 170,134 ${x1},${y0}" fill="${C.top}"/>
    <path d="M${x0} ${y0} L170 134 L${x1} ${y0}" fill="none" stroke="#eadbc2" stroke-width="1"/>
  </g>`;

/** Ba lớp SVG riêng, chồng khít nhau. */
export function envelopeLayers() {
  return {
    back: svg('env-layer env-back', backInner),
    front: svg('env-layer env-front', frontInner),
    flap: svg('env-layer env-flap', flapInner),
  };
}

/** Cả bao thư trong một SVG (nắp trên là <g id="flap">). */
export function envelopeSVG() {
  return svg('env-full', backInner + frontInner + flapInner);
}

export const FLAP_INSIDE = '#f1e4cc';
