// Màn 6: cây thông Advent 24 hộp.
import { gsap } from 'gsap';
import { h, svgEl } from '../ui/dom.js';
import { ROWS } from '../tree/layout.js';
import { ILLUSTRATIONS } from '../art/illustrations.js';
import { MUSIC_CREDIT } from '../audio/credit.js';
import { openBox } from '../tree/box-open.js';

const SILHOUETTE = `<svg class="tree-shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  <path d="M50 0 L99 100 H1 Z" fill="#174a2d"/>
</svg>`;

export function createTreeScene(ctx) {
  const opened = new Set(ctx.store.getOpened());

  const boxEls = [];
  const rows = ROWS.map((row, ri) => h('div', {
    class: 'tree-row' + (ri === 0 ? ' tree-row-top' : ri === ROWS.length - 1 ? ' tree-row-trunk' : ''),
  }, row.map((b) => {
    const btn = h('button', {
      class: `box box-${b.shape}`,
      type: 'button',
      'data-n': String(b.n),
      'data-opened': String(opened.has(b.n)),
      'aria-label': `Ô số ${b.n}`,
      style: `--span:${b.span};--fill:${b.color}`,
      onclick: () => ctx.openBox?.(b.n, btn),
    }, [
      h('span', { class: 'box-illus' }, [svgEl(ILLUSTRATIONS[b.illus])]),
      h('span', { class: 'box-num' }, String(b.n)),
    ]);
    boxEls.push(btn);
    return btn;
  })));

  const tree = h('div', { class: 'tree' }, [svgEl(SILHOUETTE), ...rows]);
  const reread = h('button', {
    class: 'tree-reread font-script', type: 'button',
    onclick: () => { ctx.letterHandoff = false; ctx.go('letter'); },
  }, 'Đọc lại thư');
  const el = h('section', {}, [
    h('div', { class: 'tree-top' }, [reread]),
    h('div', { class: 'tree-area' }, [tree]),
    h('p', { class: 'music-credit' }, MUSIC_CREDIT),
  ]);

  ctx.boxBusy = false;
  ctx.openBox = (n, btn) => openBox(n, ctx, { host: el, btn });

  return {
    el,
    boxes: boxEls,
    async enter() {
      ctx.boxBusy = true; // chưa cho mở hộp khi cây còn đang hiện ra
      gsap.set(el, { opacity: 0 });
      const order = [...boxEls].sort((a, b) => a.offsetTop - b.offsetTop || a.offsetLeft - b.offsetLeft);
      gsap.set(order, { opacity: 0, scale: 0.6 });
      await gsap.timeline()
        .to(el, { opacity: 1, duration: 0.6, ease: 'power1.out' })
        .to(order, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2)', stagger: 0.035 }, '-=0.2');
      ctx.sky.pause?.();
      ctx.boxBusy = false;
    },
    leave() {
      ctx.openBox = null;
      ctx.sky.resume?.();
      return gsap.to(el, { opacity: 0, duration: 0.6 }).then(() => {});
    },
  };
}
