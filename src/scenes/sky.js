// Màn 2: sao băng, rồi vệt sáng thiên thần bay ngang trời, rồi tự sang lời dẫn.
import { h } from '../ui/dom.js';
import { skipButton } from './skip.js';

export function createSkyScene(ctx) {
  const el = h('section', { 'aria-label': 'Bầu trời đêm' }, [skipButton(ctx)]);
  let alive = true;

  async function play() {
    await ctx.wait(500);
    if (!alive) return;
    await ctx.sky.shootingStars(3);
    if (!alive) return;
    await ctx.sky.angelLight(3.6);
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
