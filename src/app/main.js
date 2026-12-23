import '../styles/fonts.css';
import '../styles/base.css';
import '../styles/scenes.css';
import { gsap } from 'gsap';
import { createSceneManager } from './scenes.js';
import { SCENES } from './registry.js';
import { createSky } from '../fx/sky.js';
import { createPerfMonitor } from '../fx/perf.js';
import { createMusic } from '../audio/music.js';
import { createChrome } from '../ui/chrome.js';
import { h } from '../ui/dom.js';
import { loadContent } from '../content/load.js';
import { normalizeContent } from '../content/codec.js';
import { createStore } from '../state/storage.js';
import { isTestMode, isPreviewMode, prefersReducedMotion } from '../env.js';
import { PRELOAD_IMAGES } from './preload.js';

const test = isTestMode();
const preview = isPreviewMode();
const SPEED = test ? 20 : 1;
if (test) gsap.globalTimeline.timeScale(SPEED);

// Chiều cao thật của phần nhìn thấy (dự phòng cho trình duyệt không có dvh).
function setVh() {
  const vh = (window.visualViewport ? window.visualViewport.height : window.innerHeight) / 100;
  document.documentElement.style.setProperty('--vh', vh + 'px');
}
setVh();
window.addEventListener('resize', setVh);
window.visualViewport?.addEventListener('resize', setVh);

const app = document.getElementById('app');
const canvas = h('canvas', { class: 'sky-canvas', 'aria-hidden': 'true' });
const layer = h('div', { class: 'scene-layer' });
const stage = h('div', { class: 'stage' }, [canvas, layer]);
app.append(stage);

const music = createMusic(import.meta.env.BASE_URL + 'audio/music.mp3');
const sky = createSky(canvas, { speed: SPEED });
sky.start();
const store = createStore(preview ? 'advent.preview.' : 'advent.v1.');

const wait = (ms) => new Promise((r) => setTimeout(r, ms / SPEED));
const preloadImage = (src) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = () => r(); i.src = src; });
const loadFonts = () => Promise.all(['Great Vibes', 'Itim', 'Borel'].map((f) =>
  document.fonts.load(`32px "${f}"`, 'Chạm để mở quà ưởữẫđ').catch(() => {})));

const ctx = {
  content: normalizeContent(null),
  store, music, sky, preview, test, wait,
  reduced: prefersReducedMotion(), // người dùng bật "Giảm chuyển động": hiệu ứng nhẹ nhàng hơn
  lowPower: false,                  // máy chạy chậm: chỉ giảm tuyết và hạt sáng
  loadTimeoutMs: test ? 2500 * SPEED : 8000,
  stage,
};
ctx.chrome = createChrome(stage, music);

const contentReady = loadContent({ preview }).then((c) => { ctx.content = c; });
ctx.contentReady = contentReady;
ctx.assetsReady = Promise.all([contentReady, loadFonts(), ...PRELOAD_IMAGES.map(preloadImage), music.ready]);

function setLowPower() {
  if (ctx.lowPower) return;
  ctx.lowPower = true;
  document.documentElement.classList.add('low-power');
  sky.setDensity(0.35);
}
if (ctx.reduced) {
  document.documentElement.classList.add('reduced');
  sky.setDensity(0.35);
}
createPerfMonitor(() => setLowPower());

const mgr = createSceneManager(layer, ctx, SCENES);
ctx.go = (name) => mgr.go(name);

if (test) {
  window.__app = {
    get scene() { return mgr.current(); },
    get sceneLog() { return [...mgr.log]; },
    get reduced() { return ctx.reduced; },
    music, store, ctx,
    setSpeed(s) { gsap.globalTimeline.timeScale(s); },
    simulateSlow: () => setLowPower(),
  };
}

mgr.go('start');
