import { describe, it, expect } from 'vitest';
import {
  normalizeContent, encodeContent, decodeContent,
  EDITOR_MARKER, formatEditorExport, parseEditorExport, isEmptyGift,
} from '../../src/content/codec.js';

const sample = () => normalizeContent({
  intro: ['Đêm nay', 'có một món quà'],
  letter: { greeting: 'Gửi người thương,', body: 'Gửi người thương, Giáng sinh ấm áp nhé 🎄💖', signature: 'Thương nhiều ♡' },
  gifts: Array.from({ length: 24 }, (_, i) => (i % 3 ? `Quà số ${i + 1} — bắp rang 🍿` : '')),
  finale: 'Mãi yêu ❤',
});

describe('normalizeContent', () => {
  it('luôn có đủ 24 món quà', () => {
    expect(normalizeContent({ gifts: ['a'] }).gifts.length).toBe(24);
  });
  it('dữ liệu sai kiểu thành nội dung trống', () => {
    const c = normalizeContent(42);
    expect(c.version).toBe(1);
    expect(c.intro).toEqual([]);
    expect(c.letter).toEqual({ greeting: '', body: '', signature: '' });
    expect(c.gifts.every((g) => g === '')).toBe(true);
    expect(c.finale).toBe('');
  });
  it('cắt khoảng trắng hai đầu và bỏ dòng lời dẫn rỗng', () => {
    const c = normalizeContent({ intro: ['  a ', '', '   '], gifts: ['  x  '], letter: { body: ' b ' } });
    expect(c.intro).toEqual(['a']);
    expect(c.gifts[0]).toBe('x');
    expect(c.letter.body).toBe('b');
  });
});

describe('encode/decode', () => {
  it('mã hóa rồi giải mã ra đúng bản gốc, kể cả dấu tiếng Việt và emoji', () => {
    const c = sample();
    expect(decodeContent(encodeContent(c))).toEqual(c);
  });
  it('chuỗi đã mã hóa không lộ chữ đọc được', () => {
    const s = encodeContent(sample());
    expect(s).not.toContain('Giáng');
    expect(s).not.toContain('Quà số');
    expect(s).not.toContain('gifts');
  });
  it('dữ liệu hỏng thì trả về nội dung trống, không ném lỗi', () => {
    const c = decodeContent('rác!!');
    expect(c.gifts.length).toBe(24);
    expect(c.gifts.every((g) => g === '')).toBe(true);
    expect(decodeContent('').gifts.length).toBe(24);
    expect(decodeContent(undefined).gifts.length).toBe(24);
  });
});

describe('editor export', () => {
  it('đọc được dù có chữ thừa trước và sau marker', () => {
    const c = sample();
    const text = 'chào Claude\n' + formatEditorExport(c) + '\nhết nhé';
    expect(text).toContain(EDITOR_MARKER);
    expect(parseEditorExport(text)).toEqual(c);
  });
  it('không có marker thì ném lỗi rõ ràng', () => {
    expect(() => parseEditorExport('{"a":1}')).toThrow(/marker/i);
  });
});

describe('isEmptyGift', () => {
  it('ô trống và ô có nội dung', () => {
    const c = sample();
    expect(isEmptyGift(c, 1)).toBe(true);
    expect(isEmptyGift(c, 2)).toBe(false);
  });
});
