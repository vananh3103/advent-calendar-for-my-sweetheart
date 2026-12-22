import { createStartScene } from '../scenes/start.js';
import { h } from '../ui/dom.js';

// Màn tạm, được thay bằng màn thật ở các task sau.
const placeholder = (name) => () => ({
  el: h('section', { 'data-placeholder': name }),
  enter: async () => {},
  leave: async () => {},
});

export const SCENES = {
  start: createStartScene,
  sky: placeholder('sky'),
};
