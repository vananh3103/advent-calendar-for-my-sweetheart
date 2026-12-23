#!/usr/bin/env node
// Biến văn bản dán từ trang soạn (có marker) thành public/content.dat đã mã hóa nhẹ.
// Dùng:  node scripts/encode-content.mjs <file-văn-bản> [--out public/content.dat]
//        node scripts/encode-content.mjs --empty [--out public/content.dat]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { encodeContent, normalizeContent, parseEditorExport } from '../src/content/codec.js';

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const out = outIdx >= 0 ? args[outIdx + 1] : join(import.meta.dirname, '../public/content.dat');
const empty = args.includes('--empty');
const input = args.find((a, i) => !a.startsWith('--') && !(outIdx >= 0 && i === outIdx + 1));

let content;
if (empty) {
  content = normalizeContent(null);
} else {
  if (!input) {
    console.error('Thiếu file văn bản. Dùng: node scripts/encode-content.mjs <file> [--out <file>] hoặc --empty');
    process.exit(2);
  }
  content = parseEditorExport(readFileSync(input, 'utf8'));
}

writeFileSync(out, encodeContent(content) + '\n', 'utf8');
const filled = content.gifts.filter(Boolean).length;
console.log(`Đã ghi ${out}`);
console.log(`Lời dẫn: ${content.intro.length} dòng · Thư: ${content.letter.body ? 'có' : 'trống'} · Quà có nội dung: ${filled}/24 · Câu kết: ${content.finale ? 'có' : 'trống'}`);
