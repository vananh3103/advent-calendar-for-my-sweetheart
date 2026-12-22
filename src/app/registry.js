import { createStartScene } from '../scenes/start.js';
import { createSkyScene } from '../scenes/sky.js';
import { createIntroScene } from '../scenes/intro.js';
import { createEnvelopeScene } from '../scenes/envelope.js';
import { createLetterScene } from '../scenes/letter.js';
import { createTreeScene } from '../scenes/tree.js';
import { createFinaleScene } from '../scenes/finale.js';
import { h } from '../ui/dom.js';

// Màn tạm, được thay bằng màn thật ở các task sau.
const placeholder = (name) => () => ({
  el: h('section', { 'data-placeholder': name }),
  enter: async () => {},
  leave: async () => {},
});

export const SCENES = {
  start: createStartScene,
  sky: createSkyScene,
  intro: createIntroScene,
  envelope: createEnvelopeScene,
  letter: createLetterScene,
  tree: createTreeScene,
  finale: createFinaleScene,
};
