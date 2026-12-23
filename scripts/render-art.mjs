#!/usr/bin/env node
// Dùng Playwright Chromium vẽ ảnh tĩnh: dấu sáp (nguyên dấu, nửa trái, nửa phải, mặt nạ) và og.png.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { sealSVG, sealMaskSVG, CRACK } from '../src/art/seal-svg.js';

const repo = join(import.meta.dirname, '..');
const assets = join(repo, 'src/assets');
const pub = join(repo, 'public');
mkdirSync(assets, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'advent-art-'));

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

async function shootSVG(svg, file, clip) {
  const html = `<!doctype html><html><body style="margin:0;background:transparent">
    <div id="s" style="width:480px;height:480px;${clip ? `clip-path:polygon(${clip});` : ''}">${svg}</div></body></html>`;
  await page.setViewportSize({ width: 480, height: 480 });
  await page.setContent(html);
  const buf = await page.locator('#s').screenshot({ omitBackground: true });
  await sharp(buf).png({ compressionLevel: 9, palette: false }).toFile(file);
  console.log('đã vẽ', file);
}

const pct = ([x, y]) => `${(((x + 48) / 96) * 100).toFixed(2)}% ${(((y + 48) / 96) * 100).toFixed(2)}%`;
const crack = CRACK.map(pct);
const leftPoly = ['0% 0%', ...crack, '0% 100%'].join(',');
const rightPoly = ['100% 0%', ...crack, '100% 100%'].join(',');

await shootSVG(sealSVG({ id: 'a' }), join(assets, 'seal.png'));
await shootSVG(sealSVG({ id: 'b' }), join(assets, 'seal-left.png'), leftPoly);
await shootSVG(sealSVG({ id: 'c' }), join(assets, 'seal-right.png'), rightPoly);
await shootSVG(sealMaskSVG(), join(assets, 'seal-mask.png'));

// Ảnh xem trước khi dán link: cây thông nhỏ trên nền trời đêm.
const font = (f) => pathToFileURL(join(repo, 'node_modules/@fontsource/great-vibes/files', f)).href;
const stars = Array.from({ length: 70 }, (_, i) => {
  const x = (i * 137.5) % 1200, y = (i * 89.3) % 630, r = (i % 3) * 0.6 + 0.8;
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fff" opacity="${0.35 + (i % 5) * 0.12}"/>`;
}).join('');
const ogHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:GV;src:url(${font('great-vibes-vietnamese-400-normal.woff2')}) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB;}
  @font-face{font-family:GV;src:url(${font('great-vibes-latin-400-normal.woff2')}) format('woff2');}
  body{margin:0;width:1200px;height:630px;overflow:hidden;background:linear-gradient(#0c1733,#1d2c5a 70%,#2d3f73);font-family:GV,cursive}
  h1{position:absolute;left:470px;top:190px;margin:0;color:#fff;font-weight:400;font-size:92px;line-height:1.15;text-shadow:0 0 18px rgba(255,220,150,.6)}
  p{position:absolute;left:480px;top:440px;margin:0;color:#ffe7b0;font:500 34px/1 GV,cursive}
</style></head><body>
<svg width="1200" height="630" style="position:absolute;inset:0">${stars}
  <g transform="translate(250,120)">
    <polygon points="0,-28 8,-8 30,-8 12,5 19,27 0,14 -19,27 -12,5 -30,-8 -8,-8" fill="#f4c542"/>
    <polygon points="0,10 -95,150 95,150" fill="#2e7d4f"/><polygon points="0,90 -130,250 130,250" fill="#276b44"/>
    <polygon points="0,180 -165,360 165,360" fill="#1f5b3a"/>
    <rect x="-24" y="360" width="48" height="50" rx="6" fill="#7a4a2e"/>
    <g fill="#d8323c"><circle cx="-40" cy="120" r="11"/><circle cx="55" cy="215" r="12"/><circle cx="-70" cy="300" r="12"/><circle cx="80" cy="320" r="11"/></g>
    <g fill="#f4c542"><circle cx="30" cy="110" r="9"/><circle cx="-55" cy="215" r="10"/><circle cx="10" cy="300" r="10"/></g>
    <g fill="#fff"><circle cx="-10" cy="160" r="7"/><circle cx="105" cy="255" r="7"/><circle cx="-120" cy="330" r="7"/></g>
  </g></svg>
<h1>Một món quà nhỏ<br>cho Honey 🎄</h1><p>Chạm để mở nhé</p></body></html>`;
const ogFile = join(tmp, 'og.html');
writeFileSync(ogFile, ogHtml, 'utf8');
await page.setViewportSize({ width: 1200, height: 630 });
await page.goto(pathToFileURL(ogFile).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(pub, 'og.png') });
console.log('đã vẽ', join(pub, 'og.png'));

await browser.close();
