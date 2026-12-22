// Màn 0 + màn 1: đang tải, rồi "Chạm để mở quà".
import { gsap } from 'gsap';
import { isInAppBrowser } from '../env.js';
import { h } from '../ui/dom.js';

export function createStartScene(ctx) {
  const dots = h('div', { class: 'loading-dots', 'aria-label': 'Đang tải' }, [h('i'), h('i'), h('i')]);
  const title = h('h1', { class: 'start-title font-script' }, 'Chạm để mở quà');
  const sound = h('p', { class: 'start-sound' }, 'Bật âm thanh để nghe nhạc nhé 🎵');
  const content = h('div', { class: 'start-content', hidden: true }, [title, sound]);
  const hint = isInAppBrowser(navigator.userAgent)
    ? h('p', { class: 'inapp-hint' }, [h('b', {}, 'Mở bằng Safari để xem đẹp nhất'), h('span', {}, 'Bấm nút ⋯ ở góc rồi chọn mở bằng trình duyệt')])
    : null;
  const el = h('section', { role: 'button', 'aria-label': 'Chạm để mở quà' }, [dots, content, hint]);

  let ready = false;
  let started = false;

  function onTap() {
    if (!ready || started) return;
    started = true;
    ctx.music.start();
    ctx.chrome.showMusic();
    ctx.go('sky');
  }
  el.addEventListener('click', onTap);

  return {
    el,
    async enter() {
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.6 });
      await Promise.race([ctx.assetsReady, ctx.wait(ctx.loadTimeoutMs)]);
      dots.remove();
      content.hidden = false;
      ready = true;
      gsap.fromTo(title, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' });
      gsap.fromTo(sound, { opacity: 0 }, { opacity: 0.85, duration: 1.2, delay: 0.5 });
      gsap.to(title, { scale: 1.04, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.2 });
    },
    leave() {
      return gsap.to(el, { opacity: 0, duration: 0.8 }).then(() => gsap.killTweensOf(title));
    },
  };
}
