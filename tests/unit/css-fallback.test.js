import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(import.meta.dirname, '../../src/styles/scenes.css'), 'utf8');

it('có khối dự phòng vw/vh cho trình duyệt không hỗ trợ cqw (iOS dưới 16)', () => {
  const at = css.indexOf('@supports not (width: 1cqw)');
  expect(at).toBeGreaterThan(-1);
  const block = css.slice(css.indexOf('{', at), at + 2000).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const sel of ['.tree', '.envelope', '.letter-size', '.gift-note']) expect(block).toContain(sel);
  expect(block).toMatch(/--u:[^;]*vw/);
  expect(block).toMatch(/--uh:[^;]*vh/);
  expect(block).not.toMatch(/cq[wh]/);
});
