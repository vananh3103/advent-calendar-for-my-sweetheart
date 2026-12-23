// Màn 4: phong thư có dấu sáp. Chạm dấu sáp:
//   1. dấu sáp rung nhẹ, nứt đôi, hai nửa rơi
//   2. nắp trên lật lên (co giãn 2D; chế độ giảm hiệu ứng thì chỉ mờ đi)
//   3. tờ thư (đang gấp đôi) trượt lên khỏi bao
//   4. tờ thư bay ra giữa màn hình, nửa dưới mở nếp gấp
//   5. sang màn "letter" (tờ thư ở đúng chỗ đó, nên chuyển màn không giật)
import { gsap } from 'gsap';
import { h, svgEl } from '../ui/dom.js';
import { skipButton } from './skip.js';
import { envelopeLayers, SEAL_AT, ENV_VIEW, FLAP_HINGE_Y, FLAP_INSIDE } from '../art/envelope.js';
import sealUrl from '../assets/seal.png';
import sealLeftUrl from '../assets/seal-left.png';
import sealRightUrl from '../assets/seal-right.png';

const pct = (v, total) => (v / total) * 100 + '%';

export function createEnvelopeScene(ctx) {
  const layers = envelopeLayers();
  const back = svgEl(layers.back);
  const front = svgEl(layers.front);
  const flapWrap = h('div', { class: 'env-flap-wrap' }, [svgEl(layers.flap)]);
  const card = h('div', { class: 'env-letter' });

  const half = SEAL_AT.size / 2;
  const sealWhole = h('img', { class: 'seal-img seal-whole', src: sealUrl, alt: '', draggable: 'false' });
  const sealL = h('img', { class: 'seal-img seal-half', src: sealLeftUrl, alt: '', draggable: 'false' });
  const sealR = h('img', { class: 'seal-img seal-half', src: sealRightUrl, alt: '', draggable: 'false' });
  const shine = h('div', { class: 'seal-shine', 'aria-hidden': 'true' }, [h('i', { class: 'seal-shine-bar' })]);
  const sealArt = h('div', { class: 'seal-art' }, [sealWhole, sealL, sealR, shine]);
  const sealBtn = h('button', { class: 'seal-btn', type: 'button', 'aria-label': 'Mở thư' }, [sealArt]);
  sealBtn.style.left = pct(SEAL_AT.x - half, ENV_VIEW.w);
  sealBtn.style.top = pct(SEAL_AT.y - half, ENV_VIEW.h);
  sealBtn.style.width = pct(SEAL_AT.size, ENV_VIEW.w);
  sealBtn.style.height = pct(SEAL_AT.size, ENV_VIEW.h);

  const shadow = h('div', { class: 'env-shadow', 'aria-hidden': 'true' });
  const envelope = h('div', { class: 'envelope', onclick: open }, [shadow, back, flapWrap, card, front, sealBtn]);
  const title = h('p', { class: 'env-title font-script' }, 'Có một lá thư cho Honey');
  const hint = h('p', { class: 'env-hint' }, 'Chạm vào dấu sáp để mở thư nhé');
  const group = h('div', { class: 'env-group' }, [title, h('div', { class: 'env-float' }, [envelope]), hint]);

  // Tờ thư đang gấp: nửa trên + nửa dưới gập ra sau, cùng kích thước với tờ thư ở màn sau.
  const foldTop = h('div', { class: 'fold-half fold-top' });
  const foldBottom = h('div', { class: 'fold-half fold-bottom' });
  const crease = h('div', { class: 'fold-crease' });
  const fold = h('div', { class: 'letter-size letter-fold' }, [foldBottom, foldTop, crease]);
  const overlay = h('div', { class: 'letter-overlay' }, [fold]);

  const el = h('section', {}, [group, overlay, skipButton(ctx)]);
  let opened = false;
  let alive = true;
  let intro;

  async function open() {
    if (opened || !alive) return;
    opened = true;
    sealBtn.disabled = true;
    hint.style.visibility = 'hidden';
    intro?.progress(1);
    sealArt.classList.add('still');
    const reduced = ctx.reduced;
    const hinge = `50% ${pct(FLAP_HINGE_Y, ENV_VIEW.h)}`;

    const tl = gsap.timeline();
    // 1. dấu sáp nứt đôi và rơi
    tl.to(title, { opacity: 0, y: -10, duration: 0.5, ease: 'power1.out' }, 0)
      .to(sealArt, { rotation: 4, duration: 0.07, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0)
      .set(sealWhole, { opacity: 0 })
      .set([sealL, sealR], { opacity: 1 })
      .to(shine, { opacity: 0, duration: 0.15 }, '<')
      .to(sealL, { x: '-18%', y: '95%', rotation: -28, opacity: 0, duration: 0.75, ease: 'power2.in' }, '<')
      .to(sealR, { x: '18%', y: '110%', rotation: 24, opacity: 0, duration: 0.8, ease: 'power2.in' }, '<0.04');
    // 2. nắp thư lật lên
    tl.to(front.querySelector('#flap-shadow'), { opacity: 0, duration: 0.3 }, '-=0.35');
    if (reduced) {
      tl.to(flapWrap, { opacity: 0, duration: 0.5 }, '<');
    } else {
      // Lật bằng scaleY (2D): nhìn thẳng gần như giống lật 3D nhưng chạy chắc trên Safari.
      tl.to(flapWrap, { scaleY: 0, transformOrigin: hinge, duration: 0.34, ease: 'power2.in' }, '<')
        .add(() => {
          flapWrap.classList.add('open');
          flapWrap.querySelector('.flap-face').setAttribute('fill', FLAP_INSIDE);
        })
        .to(flapWrap, { scaleY: -1, transformOrigin: hinge, duration: 0.42, ease: 'power2.out' });
    }
    // 3. thư trượt lên khỏi bao
    tl.to(card, { yPercent: -78, duration: 0.9, ease: 'power2.inOut' }, '+=0.05');
    await tl;
    if (!alive) return;

    // 4. thư bay ra giữa màn hình rồi mở nếp gấp
    const c = card.getBoundingClientRect();
    const f = fold.getBoundingClientRect();
    gsap.set(fold, { transformOrigin: '0 0', x: c.left - f.left, y: c.top - f.top, scale: c.width / f.width });
    gsap.set(foldBottom, { scaleY: 0, transformOrigin: '50% 0' });
    overlay.style.visibility = 'visible';
    card.style.visibility = 'hidden';

    const tl2 = gsap.timeline();
    tl2.to(fold, { x: 0, y: 0, scale: 1, duration: 0.95, ease: 'power3.inOut' })
      .to(group, { y: 140, opacity: 0, duration: 0.8, ease: 'power2.in' }, '<');
    tl2.to(foldBottom, { scaleY: 1, duration: reduced ? 0.6 : 0.85, ease: 'power2.out' });
    tl2.to(crease, { opacity: 0, duration: 0.6 }, '-=0.3');
    await tl2;
    if (!alive) return;

    // 5. sang màn đọc thư
    ctx.letterHandoff = true;
    ctx.go('letter');
  }

  return {
    el,
    async enter() {
      gsap.set(overlay, { visibility: 'hidden' });
      gsap.set([sealL, sealR], { opacity: 0 });
      gsap.set(hint, { opacity: 0 });
      intro = gsap.timeline();
      intro.from(group, { opacity: 0, y: 40, duration: 1, ease: 'power2.out' })
        .to(hint, { opacity: 1, duration: 0.8 }, '+=0.6');
    },
    leave() {
      alive = false;
      return gsap.to(el, { opacity: 0, duration: 0.5, delay: 0.25 }).then(() => {});
    },
  };
}
