// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createStore } from '../../src/state/storage.js';

beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

describe('createStore', () => {
  it('ghi và đọc ô đã mở, không trùng', () => {
    const s = createStore('advent.v1.');
    s.markOpened(7); s.markOpened(7); s.markOpened(3);
    expect(s.getOpened().sort()).toEqual([3, 7]);
    expect(s.isOpened(7)).toBe(true);
    expect(s.isOpened(5)).toBe(false);
  });
  it('JSON hỏng thì coi như chưa mở ô nào', () => {
    localStorage.setItem('advent.v1.opened', '{hỏng');
    expect(createStore('advent.v1.').getOpened()).toEqual([]);
  });
  it('dữ liệu lạ trong mảng bị bỏ qua', () => {
    localStorage.setItem('advent.v1.opened', JSON.stringify([1, 'x', 99, 4, null]));
    expect(createStore('advent.v1.').getOpened()).toEqual([1, 4]);
  });
  it('ghi bị chặn thì không ném lỗi', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('QuotaExceeded'); });
    const s = createStore('advent.v1.');
    expect(() => s.markOpened(1)).not.toThrow();
    expect(() => s.setSeenIntro()).not.toThrow();
  });
  it('ghi bị chặn thì ô đã mở vẫn được nhớ trong lần xem đó', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('QuotaExceeded'); });
    const s = createStore('advent.v1.');
    s.markOpened(7);
    expect(s.getOpened()).toContain(7);
    expect(s.isOpened(7)).toBe(true);
  });
  it('đọc bị chặn thì không ném lỗi', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('SecurityError'); });
    const s = createStore('advent.v1.');
    expect(s.getOpened()).toEqual([]);
    expect(s.getSeenIntro()).toBe(false);
  });
  it('chế độ xem trước không đụng dữ liệu thật', () => {
    createStore('advent.v1.').markOpened(5);
    const p = createStore('advent.preview.');
    expect(p.getOpened()).toEqual([]);
    p.markOpened(9);
    expect(createStore('advent.v1.').getOpened()).toEqual([5]);
  });
  it('đánh dấu đã xem lời dẫn và reset', () => {
    const s = createStore('advent.v1.');
    expect(s.getSeenIntro()).toBe(false);
    s.setSeenIntro();
    expect(s.getSeenIntro()).toBe(true);
    s.markOpened(2); s.reset();
    expect(s.getOpened()).toEqual([]);
    expect(s.getSeenIntro()).toBe(false);
  });
});
