// Màn kết: mở hết 24 hộp thì tuyết sáng, pháo giấy và câu chúc cuối.
import { gsap } from 'gsap';
import { h } from '../ui/dom.js';

export const DEFAULT_FINALE = 'Giáng sinh vui vẻ nhé! ♡';

export function createFinaleScene(ctx) {
  const title = h('p', { class: 'finale-sub' }, 'Honey đã mở hết 24 món quà rồi!');
  const msg = h('p', { class: 'finale-text font-script' }, ctx.content.finale || DEFAULT_FINALE);
  const back = h('button', {
    class: 'finale-back pill font-script', type: 'button',
    onclick: () => ctx.go('tree'),
  }, 'Về cây thông');
  const el = h('section', {}, [title, msg, back]);
  const timers = [];
  let prevDensity = null;
  const light = () => ctx.lowPower || ctx.reduced;

  return {
    el,
    async enter() {
      prevDensity = ctx.sky.density ?? 1;
      ctx.sky.setDensity?.(light() ? Math.min(prevDensity, 0.35) : 1);
      ctx.sky.celebrate?.(light() ? 70 : 160);
      timers.push(setTimeout(() => ctx.sky.celebrate?.(light() ? 50 : 120), ctx.test ? 60 : 1200));
      gsap.set([title, msg, back], { opacity: 0, y: 16 });
      gsap.set(back, { pointerEvents: 'none' });
      await gsap.timeline({ delay: 0.3 })
        .to(title, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' })
        .to(msg, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out' }, '-=0.3')
        .to(back, { opacity: 1, y: 0, duration: 0.7, pointerEvents: 'auto' }, '+=0.2');
    },
    leave() {
      timers.forEach(clearTimeout);
      if (prevDensity != null) ctx.sky.setDensity?.(light() ? Math.min(prevDensity, 0.35) : prevDensity);
      return gsap.to(el, { opacity: 0, duration: 0.6 }).then(() => {});
    },
  };
}
