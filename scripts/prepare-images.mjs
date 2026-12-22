#!/usr/bin/env node
// Ảnh mẫu gốc (nằm ngoài repo, ở thư mục cha) → webp đã nén trong src/assets.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const repo = join(import.meta.dirname, '..');
const refs = join(repo, '..');
const out = join(repo, 'src/assets');
mkdirSync(out, { recursive: true });

const jobs = [
  { src: 'Merry Christmas⑤.jfif', dst: 'letter-paper.webp', width: 1000 },
  { src: 'stickynote/Christmas postit.jfif', dst: 'note-1.webp', width: 800 },
  { src: 'stickynote/download (1).jfif', dst: 'note-2.webp', width: 800 },
  { src: 'stickynote/download (2).jfif', dst: 'note-3.webp', width: 800 },
  { src: 'stickynote/Merry Christmas 🎄🥺🎉.jfif', dst: 'note-4.webp', width: 800 },
  { src: 'stickynote/300544975151529267.jfif', dst: 'note-5.webp', width: 800 },
  { src: 'stickynote/Canvaテンプレ｜クリスマス イラスト フレーム 枠 かわいい  手描き 装飾 冬 イベント.jfif', dst: 'note-6.webp', width: 800 },
];

for (const j of jobs) {
  const info = await sharp(join(refs, j.src))
    .resize({ width: j.width, withoutEnlargement: false })
    .webp({ quality: 82, effort: 6 })
    .toFile(join(out, j.dst));
  console.log(`${j.dst}: ${info.width}×${info.height}, ${(info.size / 1024).toFixed(0)} KB`);
}
