// 6 mẫu giấy note. inset: vùng chữ (phần giấy trống), tính theo % của ảnh.
import note1 from '../assets/note-1.webp';
import note2 from '../assets/note-2.webp';
import note3 from '../assets/note-3.webp';
import note4 from '../assets/note-4.webp';
import note5 from '../assets/note-5.webp';
import note6 from '../assets/note-6.webp';

export const NOTES = [
  { src: note1, aspect: 1, inset: { top: 13, right: 15, bottom: 15, left: 13 } },
  { src: note2, aspect: 1, inset: { top: 13, right: 14, bottom: 15, left: 14 } },
  { src: note3, aspect: 1, inset: { top: 26, right: 12, bottom: 17, left: 15 } },
  { src: note4, aspect: 1, inset: { top: 25, right: 12, bottom: 20, left: 12 } },
  { src: note5, aspect: 800 / 547, inset: { top: 17, right: 11, bottom: 16, left: 21 } },
  { src: note6, aspect: 800 / 566, inset: { top: 29, right: 18, bottom: 19, left: 18 } },
];

export const noteFor = (n) => NOTES[(n - 1) % NOTES.length];
