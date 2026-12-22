// Màn 3: lời dẫn hiện dần từng dòng, rồi nút "Tiếp tục".
import { gsap } from 'gsap';
import { h } from '../ui/dom.js';
import { skipButton } from './skip.js';

export const DEFAULT_INTRO = ['Đêm nay, có một món quà nhỏ', 'đang chờ được mở...'];

export function createIntroScene(ctx) {
  let lines = [];
  const next = h('button', {
    class: 'intro-next pill font-script', type: 'button',
    onclick: () => { ctx.store.setSeenIntro(); ctx.go('envelope'); },
  }, 'Tiếp tục');
  const box = h('div', { class: 'intro-lines' });
  const el = h('section', {}, [box, next, skipButton(ctx)]);
  let tl;

  return {
    el,
    async enter() {
      gsap.set(next, { opacity: 0, y: 10, pointerEvents: 'none' });
      // Mạng chậm: nội dung có thể về sau khi đã chạm bắt đầu. Chờ thêm tối đa 6 giây (thời gian thật).
      if (ctx.contentReady) await Promise.race([ctx.contentReady, new Promise((r) => setTimeout(r, 6000))]);
      lines = (ctx.content.intro.length ? ctx.content.intro : DEFAULT_INTRO)
        .map((t) => h('p', { class: 'intro-line font-script' }, t));
      box.replaceChildren(...lines);
      gsap.set(lines, { opacity: 0, y: 12, scale: 0.98 });
      tl = gsap.timeline({ delay: 0.4 });
      lines.forEach((l, i) => tl.to(l, { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: 'power2.out' }, i === 0 ? 0 : '-=0.35'));
      tl.to(next, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', pointerEvents: 'auto' }, '+=0.3');
    },
    leave() {
      tl?.kill();
      return gsap.to(el, { opacity: 0, duration: 0.7 }).then(() => {});
    },
  };
}
