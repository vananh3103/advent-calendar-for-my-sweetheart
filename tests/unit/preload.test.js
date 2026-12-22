import { it, expect } from 'vitest';
import { PRELOAD_IMAGES } from '../../src/app/preload.js';
import { NOTES } from '../../src/tree/notes.js';

it('ảnh 6 mẫu giấy note được tải sẵn từ đầu', () => {
  for (const n of NOTES) expect(PRELOAD_IMAGES).toContain(n.src);
});
