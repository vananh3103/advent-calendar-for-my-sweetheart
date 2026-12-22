import { describe, it, expect } from 'vitest';
import { BOXES, ROWS } from '../../src/tree/layout.js';
import { ILLUSTRATIONS } from '../../src/art/illustrations.js';

describe('BOXES', () => {
  it('có đủ các số từ 1 đến 24, mỗi số một lần', () => {
    const ns = BOXES.map((b) => b.n).sort((a, b) => a - b);
    expect(ns).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
  });

  it('ô 24 là ngôi sao ở hàng 0', () => {
    const b = BOXES.find((x) => x.n === 24);
    expect(b.shape).toBe('star');
    expect(b.row).toBe(0);
  });

  it('ba ô 18, 21, 23 là gốc cây (hàng cuối)', () => {
    const last = Math.max(...BOXES.map((b) => b.row));
    expect(BOXES.filter((b) => b.row === last).map((b) => b.n).sort((a, b) => a - b)).toEqual([18, 21, 23]);
  });

  it('mỗi hình vẽ là một khóa có trong ILLUSTRATIONS, không hình nào lặp lại', () => {
    for (const b of BOXES) expect(Object.keys(ILLUSTRATIONS)).toContain(b.illus);
    expect(new Set(BOXES.map((b) => b.illus)).size).toBe(24);
  });

  it('ILLUSTRATIONS có đúng 24 hình SVG viewBox 0 0 100 100, không dùng bộ lọc', () => {
    expect(Object.keys(ILLUSTRATIONS)).toHaveLength(24);
    for (const svg of Object.values(ILLUSTRATIONS)) {
      expect(svg).toContain('viewBox="0 0 100 100"');
      expect(svg).not.toMatch(/<filter|feTurbulence|feDisplacementMap|feDropShadow/);
    }
  });

  it('ROWS xếp hộp theo hàng, hàng sau không hẹp hơn hàng trước (trừ gốc cây)', () => {
    expect(ROWS.flat().length).toBe(24);
    const widths = ROWS.slice(0, -1).map((r) => r.reduce((s, b) => s + b.span, 0));
    for (let i = 1; i < widths.length; i++) expect(widths[i]).toBeGreaterThan(widths[i - 1]);
  });
});
