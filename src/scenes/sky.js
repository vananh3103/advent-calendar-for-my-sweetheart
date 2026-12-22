// Màn 2: sao băng, rồi vệt sáng thiên thần bay ngang trời, rồi tự sang lời dẫn.
import { h } from '../ui/dom.js';
import { skipButton } from './skip.js';

export function createSkyScene(ctx) {
  const el = h('section', { 'aria-label': 'Bầu trời đêm' }, [skipButton(ctx)]);
  let alive = true;

  // Canvas chỉ chạy khi trình duyệt còn vẽ khung hình. Nếu trang bị ẩn hay bị tạm dừng,
  // mỗi bước có thời hạn tối đa để câu chuyện vẫn đi tiếp.
  const atMost = (p, ms) => Promise.race([p, ctx.wait(ms)]);

  async function play() {
    await ctx.wait(500);
    if (!alive) return;
    await atMost(ctx.sky.shootingStars(3), 4500);
    if (!alive) return;
    await atMost(ctx.sky.angelLight(3.6), 3600 + 1500);
    if (!alive) return;
    await ctx.wait(300);
    if (alive) ctx.go('intro');
  }

  return {
    el,
    async enter() { play(); },
    async leave() { alive = false; },
  };
}
