import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decodeContent, formatEditorExport, normalizeContent } from '../../src/content/codec.js';

const script = join(import.meta.dirname, '../../scripts/encode-content.mjs');
const dir = mkdtempSync(join(tmpdir(), 'advent-'));

describe('encode-content.mjs', () => {
  it('mã hóa văn bản dán từ trang soạn thành file .dat giải mã lại đúng', () => {
    const c = normalizeContent({ intro: ['Xin chào'], gifts: ['Một nụ hôn 💋', '', 'Ăn lẩu'], letter: { body: 'Thương lắm' } });
    const input = join(dir, 'paste.txt');
    const out = join(dir, 'content.dat');
    writeFileSync(input, 'đây là nội dung nè\n' + formatEditorExport(c) + '\n', 'utf8');
    const log = execFileSync(process.execPath, [script, input, '--out', out], { encoding: 'utf8' });
    expect(decodeContent(readFileSync(out, 'utf8'))).toEqual(c);
    expect(log).toContain('2/24');
  });
  it('--empty ghi nội dung trống', () => {
    const out = join(dir, 'empty.dat');
    execFileSync(process.execPath, [script, '--empty', '--out', out]);
    const c = decodeContent(readFileSync(out, 'utf8'));
    expect(c.gifts).toEqual(Array(24).fill(''));
    expect(readFileSync(out, 'utf8').length).toBeGreaterThan(10);
  });
  it('không có --out thì vẫn đọc đúng file đầu vào và ghi vào public/content.dat', () => {
    // Chép script và codec sang thư mục tạm để không đụng public/content.dat thật của repo.
    const root = mkdtempSync(join(tmpdir(), 'advent-tree-'));
    mkdirSync(join(root, 'scripts')); mkdirSync(join(root, 'src/content'), { recursive: true }); mkdirSync(join(root, 'public'));
    copyFileSync(script, join(root, 'scripts/encode-content.mjs'));
    copyFileSync(join(import.meta.dirname, '../../src/content/codec.js'), join(root, 'src/content/codec.js'));
    const c = normalizeContent({ intro: ['Chào Honey'], gifts: ['Kẹo'], letter: { body: 'Thương' } });
    const input = join(dir, 'paste-no-out.txt');
    writeFileSync(input, formatEditorExport(c), 'utf8');
    execFileSync(process.execPath, [join(root, 'scripts/encode-content.mjs'), input], { encoding: 'utf8' });
    expect(decodeContent(readFileSync(join(root, 'public/content.dat'), 'utf8'))).toEqual(c);
  });
});
