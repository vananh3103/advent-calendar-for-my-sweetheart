// Màn 5: đọc thư trên giấy thư vẽ sáp màu. Cuối thư có nút "Mở quà".
import { gsap } from 'gsap';
import { h } from '../ui/dom.js';

export const DEFAULT_LETTER = {
  greeting: 'Gửi người thương,',
  body: 'Có thật nhiều điều muốn nói, nên mình gói chúng vào từng món quà nhỏ trên cây thông. Mở dần từng ô nhé!',
  signature: 'Thương nhiều ♡',
};

export function createLetterScene(ctx) {
  const L = ctx.content.letter;
  const greeting = h('p', { class: 'letter-greeting' }, L.greeting || DEFAULT_LETTER.greeting);
  const body = h('p', { class: 'letter-body' }, L.body || DEFAULT_LETTER.body);
  const signature = h('p', { class: 'letter-signature' }, L.signature || DEFAULT_LETTER.signature);
  const openBtn = h('button', {
    class: 'letter-open pill font-script', type: 'button',
    onclick: () => ctx.go('tree'),
  }, 'Mở quà');
  const text = h('div', { class: 'letter-text' }, [greeting, body, signature, h('div', { class: 'letter-actions' }, [openBtn])]);
  const more = h('span', { class: 'letter-more', 'aria-hidden': 'true' }, '↓');
  const paper = h('div', { class: 'letter-size letter' }, [text, more]);
  const updateMore = () => {
    const has = text.scrollHeight - text.scrollTop - text.clientHeight > 4;
    text.classList.toggle('has-more', has);
    paper.classList.toggle('has-more', has);
  };
  text.addEventListener('scroll', updateMore, { passive: true });
  const el = h('section', {}, [paper]);
  let tl;

  return {
    el,
    async enter() {
      const handoff = ctx.letterHandoff;
      ctx.letterHandoff = false;
      gsap.set([greeting, body, signature], { opacity: 0, y: 8 });
      gsap.set(openBtn, { opacity: 0, y: 8, pointerEvents: 'none' });
      tl = gsap.timeline();
      if (!handoff) tl.from(paper, { opacity: 0, y: 24, scale: 0.97, duration: 0.8, ease: 'power2.out' });
      tl.to([greeting, body, signature], { opacity: 1, y: 0, duration: 0.9, stagger: 0.35, ease: 'power2.out' })
        .to(openBtn, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', pointerEvents: 'auto' }, '-=0.2');
      requestAnimationFrame(updateMore);
      if (!handoff) await new Promise((r) => gsap.delayedCall(0.8, r));
    },
    leave() {
      tl?.kill();
      return gsap.to(el, { opacity: 0, duration: 0.6 }).then(() => {});
    },
  };
}
