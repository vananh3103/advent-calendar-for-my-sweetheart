import letterPaper from '../assets/letter-paper.webp';
import seal from '../assets/seal.png';
import sealLeft from '../assets/seal-left.png';
import sealRight from '../assets/seal-right.png';
import sealMask from '../assets/seal-mask.png';

import { NOTES } from '../tree/notes.js';

export const PRELOAD_IMAGES = [letterPaper, seal, sealLeft, sealRight, sealMask, ...NOTES.map((n) => n.src)];
