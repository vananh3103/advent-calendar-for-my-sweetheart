import { describe, it, expect } from 'vitest';
import { existsSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const root = join(import.meta.dirname, '../..');
const p = (f) => join(root, f);
const KB = 1024;

const webps = ['src/assets/letter-paper.webp', ...[1, 2, 3, 4, 5, 6].map((i) => `src/assets/note-${i}.webp`)];
const seals = ['seal.png', 'seal-left.png', 'seal-right.png', 'seal-mask.png'].map((f) => `src/assets/${f}`);

describe('tài nguyên đã chuẩn bị', () => {
  it('đủ file ảnh webp, mỗi file dưới 250 KB', () => {
    for (const f of webps) {
      expect(existsSync(p(f)), f).toBe(true);
      expect(statSync(p(f)).size, f).toBeLessThan(250 * KB);
    }
  });
  it('ảnh dấu sáp 480×480, nền trong suốt, seal.png dưới 200 KB', async () => {
    for (const f of seals) {
      expect(existsSync(p(f)), f).toBe(true);
      const meta = await sharp(p(f)).metadata();
      expect([meta.width, meta.height], f).toEqual([480, 480]);
      expect(meta.hasAlpha, f).toBe(true);
    }
    expect(statSync(p('src/assets/seal.png')).size).toBeLessThan(200 * KB);
    const { data } = await sharp(p('src/assets/seal.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    expect(data[3]).toBe(0); // góc (0,0) trong suốt
    const mid = (240 * 480 + 240) * 4;
    expect(data[mid + 3]).toBeGreaterThan(200); // giữa dấu đặc
  });
  it('og.png 1200×630', async () => {
    const meta = await sharp(p('public/og.png')).metadata();
    expect([meta.width, meta.height]).toEqual([1200, 630]);
  });
  it('nhạc mp3 dưới 1,5 MB và có ghi công', () => {
    expect(statSync(p('public/audio/music.mp3')).size).toBeLessThan(1.5 * 1024 * KB);
    const src = readFileSync(p('src/audio/credit.js'), 'utf8');
    expect(src).toMatch(/MUSIC_CREDIT = 'Nhạc: ".+" của Kevin MacLeod \(incompetech\.com\), CC BY 4\.0'/);
  });
  it('fonts.css nạp Great Vibes, Itim, Borel kèm bộ tiếng Việt', () => {
    const css = readFileSync(p('src/styles/fonts.css'), 'utf8');
    for (const f of ['great-vibes', 'itim', 'borel']) {
      expect(css).toContain(`@fontsource/${f}/vietnamese-400.css`);
      expect(css).toContain(`@fontsource/${f}/latin-400.css`);
    }
  });
});
