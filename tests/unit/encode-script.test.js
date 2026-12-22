import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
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
});
