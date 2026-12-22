// Nhạc nền. Dùng Web Audio (âm lượng tăng dần được trên iPhone) + navigator.audioSession = 'playback'
// để vẫn phát khi gạt nút im lặng (iOS 17 trở lên).
import { Howl, Howler } from 'howler';

/** WAV im lặng 0,5 giây (8 kHz, 8 bit) dạng data URI. */
function silentWav() {
  const n = 4000;
  const b = new Uint8Array(44 + n);
  const dv = new DataView(b.buffer);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
  str(0, 'RIFF'); dv.setUint32(4, 36 + n, true); str(8, 'WAVEfmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true);
  str(36, 'data'); dv.setUint32(40, n, true);
  b.fill(128, 44);
  let bin = '';
  for (let i = 0; i < b.length; i++) bin += String.fromCharCode(b[i]);
  return 'data:audio/wav;base64,' + btoa(bin);
}

export function createMusic(src, { volume = 0.6, fadeMs = 4000 } = {}) {
  let on = false;
  let resolveReady;
  const ready = new Promise((r) => { resolveReady = r; });
  const howl = new Howl({
    src: [src], loop: true, volume: 0, html5: false, preload: true,
    onload: () => resolveReady(), onloaderror: () => resolveReady(),
  });

  const setSession = () => {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* không hỗ trợ */ }
  };

  // Phát kèm một âm HTML5 im lặng: Safari chuyển phiên âm thanh sang "playback",
  // nên Web Audio không bị nút gạt im lặng chặn (cả khi không có navigator.audioSession).
  let silent = null;
  const playSilent = () => {
    try {
      if (!silent && typeof Audio !== 'undefined') {
        silent = new Audio(silentWav());
        silent.loop = true;
        silent.setAttribute('playsinline', '');
      }
      silent?.play()?.catch?.(() => {});
    } catch { /* bỏ qua */ }
  };

  // iOS ngắt AudioContext khi gọi điện, chuyển app, khóa màn hình: quay lại thì tiếp tục phát.
  const resume = () => {
    if (!on) return;
    try {
      const c = Howler.ctx;
      if (c && c.state !== 'running') c.resume().catch(() => {});
    } catch { /* bỏ qua */ }
    try { if (!howl.playing()) howl.play(); } catch { /* bỏ qua */ }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) resume(); });
    document.addEventListener('pointerdown', resume, { capture: true, passive: true });
  }
  if (typeof window !== 'undefined') window.addEventListener('pageshow', resume);

  const music = {
    ready,
    start() {
      if (on) return;
      on = true;
      setSession();
      playSilent();
      try {
        if (!howl.playing()) howl.play();
        howl.fade(howl.volume(), volume, fadeMs);
      } catch { /* trình duyệt chặn: im lặng thôi, không lỗi */ }
    },
    toggle() {
      if (on) {
        on = false;
        try {
          howl.fade(howl.volume(), 0, 400);
          setTimeout(() => { if (!on) { howl.pause(); try { silent?.pause(); } catch { /* bỏ qua */ } } }, 450);
        } catch { /* bỏ qua */ }
      } else {
        music.start();
      }
      return on;
    },
    isOn: () => on,
  };
  return music;
}
