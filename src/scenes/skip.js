import { h } from '../ui/dom.js';

/** Nút "Bỏ qua, đến cây thông" cho người đã xem phần đầu. Trả về null nếu là lần đầu. */
export function skipButton(ctx) {
  if (!ctx.store.getSeenIntro()) return null;
  return h('button', {
    class: 'skip-btn', type: 'button',
    onclick: (e) => { e.stopPropagation(); ctx.go('tree'); },
  }, 'Bỏ qua, đến cây thông');
}
