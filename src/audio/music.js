// Nhạc nền. Dùng Web Audio (âm lượng tăng dần được trên iPhone) + navigator.audioSession = 'playback'
// để vẫn phát khi gạt nút im lặng (iOS 17 trở lên).
import { Howl } from 'howler';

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

  const music = {
    ready,
    start() {
      if (on) return;
      on = true;
      setSession();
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
          setTimeout(() => { if (!on) howl.pause(); }, 450);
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
