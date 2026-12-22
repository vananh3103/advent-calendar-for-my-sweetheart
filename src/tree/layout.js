// Bố cục 24 hộp trên cây thông. Số xếp xáo trộn như lịch Advent thật.
// span: độ rộng hộp tính theo "đơn vị" (--u); chiều cao do hình dạng quyết định (xem scenes.css).

const FILLS = ['#25633f', '#1c5134', '#2b6d46'];

/** @typedef {'square'|'wide'|'tall'|'round'|'star'} Shape */

const R = [
  // hàng 0: ngôi sao trên đỉnh
  [[24, 'star', 1.3, 'star']],
  [[3, 'square', 1, 'santaHat'], [17, 'round', 1, 'cookieStar']],
  [[9, 'tall', 0.85, 'candle'], [1, 'wide', 1.5, 'sleigh'], [12, 'tall', 0.85, 'xmasTree']],
  [[5, 'square', 1, 'stocking'], [20, 'wide', 1.3, 'reindeer'], [7, 'round', 1, 'wreath'], [14, 'square', 1, 'mittens']],
  [[2, 'tall', 0.85, 'candyCane'], [11, 'wide', 1.3, 'giftBox'], [6, 'round', 1, 'ornament'], [22, 'wide', 1.3, 'santa'], [15, 'tall', 0.85, 'bell']],
  [[8, 'square', 1, 'gingerbread'], [19, 'tall', 0.85, 'elfHat'], [4, 'wide', 1.45, 'house'], [13, 'round', 1, 'cocoa'], [10, 'tall', 0.85, 'snowman'], [16, 'square', 1, 'holly']],
  // hàng cuối: gốc cây
  [[18, 'square', 0.95, 'teddy'], [21, 'wide', 1.25, 'drum'], [23, 'square', 0.95, 'elf']],
];

const TRUNK_ROW = R.length - 1;

/** @type {Array<{n:number,row:number,shape:Shape,span:number,illus:string,color:string}>} */
export const BOXES = R.flatMap((row, ri) => row.map(([n, shape, span, illus], i) => ({
  n, row: ri, shape, span, illus,
  color: shape === 'star' ? '#f4c542' : ri === TRUNK_ROW ? '#7a4a2b' : FILLS[(ri + i) % FILLS.length],
})));

/** Các hàng, theo thứ tự từ đỉnh xuống gốc. */
export const ROWS = R.map((_, ri) => BOXES.filter((b) => b.row === ri));
