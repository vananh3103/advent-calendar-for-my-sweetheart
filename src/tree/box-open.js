// Mở một hộp: bản sao hộp bay lên giữa màn hình, nắp bật, tờ note trượt ra. Đóng thì chạy ngược lại.
import { gsap } from 'gsap';
import { h } from '../ui/dom.js';
import { fitText } from '../ui/fit-text.js';
import { noteFor } from './notes.js';
import { isEmptyGift, GIFT_COUNT } from '../content/codec.js';

export const EMPTY_GIFT = 'Món quà này đang được chuẩn bị...';

/**
 * @param {number} n
 * @param {object} ctx
 * @param {{host: HTMLElement, btn: HTMLElement}} where  host: màn cây thông; btn: nút hộp
 * @returns {Promise<void>} xong khi tờ note đã mở ra
 */
export async function openBox(n, ctx, { host, btn }) {
  if (ctx.boxBusy || host.querySelector('.gift-overlay')) return;
  ctx.boxBusy = true;

  const empty = isEmptyGift(ctx.content, n);
  const nt = noteFor(n);
  const i = nt.inset;

  const body = h('p', { class: 'gift-body' }, empty ? EMPTY_GIFT : ctx.content.gifts[n - 1]);
  const text = h('div', {
    class: 'gift-text',
    style: `top:${i.top}%;right:${i.right}%;bottom:${i.bottom}%;left:${i.left}%`,
  }, [h('p', { class: 'gift-label' }, `Ô số ${n}`), body]);
  const closeBtn = h('button', { class: 'gift-close', type: 'button', 'aria-label': 'Đóng' }, '×');
  const paper = h('div', { class: 'gift-note', style: `--aspect:${nt.aspect}` }, [
    h('img', { class: 'gift-paper', src: nt.src, alt: '', draggable: 'false' }), text, closeBtn,
  ]);

  const shape = [...btn.classList].find((c) => c.startsWith('box-')) || 'box-square';
  const fly = h('div', { class: `box-fly ${shape}`, style: btn.getAttribute('style') || '' }, [
    ...[...btn.children].map((c) => c.cloneNode(true)),
    h('span', { class: 'box-lid' }),
  ]);
  const backdrop = h('div', { class: 'gift-backdrop' });
  const overlay = h('div', { class: 'gift-overlay' }, [backdrop, fly, paper]);
  host.append(overlay);

  const hr = host.getBoundingClientRect();
  const br = btn.getBoundingClientRect();
  gsap.set(fly, { left: br.left - hr.left, top: br.top - hr.top, width: br.width, height: br.height, opacity: 1, scale: 1 });
  const numEl = btn.querySelector('.box-num');
  if (numEl) fly.style.setProperty('--u', parseFloat(getComputedStyle(numEl).fontSize) / 0.27 + 'px');
  btn.style.visibility = 'hidden';

  try { await document.fonts?.load?.('24px Borel'); } catch { /* bỏ qua */ }
  fitText(body, { min: 16, max: 30, box: text });

  const cx = hr.width / 2 - (br.left - hr.left) - br.width / 2;
  const cy = hr.height * 0.46 - (br.top - hr.top) - br.height / 2;
  const tilt = gsap.utils.random(-3, 3);
  const lid = fly.querySelector('.box-lid');

  const tl = gsap.timeline({ paused: true });
  tl.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0)
    .fromTo(fly, { x: 0, y: 0, scale: 1 }, { x: cx, y: cy, scale: 1.9, duration: 0.6, ease: 'power3.inOut' }, 0)
    .fromTo(lid, { y: 0, rotation: 0, opacity: 1 }, { y: '-120%', rotation: -14, opacity: 0, duration: 0.35, ease: 'power2.out' }, '>-0.05')
    .fromTo(paper, { xPercent: -50, yPercent: -50, y: 40, scale: 0.25, rotation: 0, opacity: 0 },
      { y: 0, scale: 1, rotation: tilt, opacity: 1, duration: 0.55, ease: 'back.out(1.4)' }, '<0.1')
    .to(fly, { opacity: 0, scale: 1.6, duration: 0.3 }, '<0.15');

  let ready = false; // chỉ cho đóng khi tờ note đã mở xong
  let closing = false;
  async function close() {
    if (!ready || closing) return;
    closing = true;
    ctx.boxBusy = true;
    await new Promise((res) => { tl.eventCallback('onReverseComplete', res); tl.timeScale(1.3).reverse(); });
    overlay.remove();
    btn.style.visibility = '';
    let finished = false;
    if (!empty) {
      const before = ctx.store.getOpened().length;
      ctx.store.markOpened(n);
      btn.dataset.opened = 'true';
      finished = before < GIFT_COUNT && ctx.store.getOpened().length >= GIFT_COUNT;
    }
    ctx.boxBusy = false;
    if (finished) ctx.go('finale');
  }
  closeBtn.addEventListener('click', (e) => { e.stopPropagation(); close(); });
  backdrop.addEventListener('click', close);

  await new Promise((res) => { tl.eventCallback('onComplete', res); tl.play(); });
  ready = true;
  ctx.boxBusy = false;
}
