// Phần giao diện cố định trên mọi màn: nút bật/tắt nhạc.

const NOTE_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18.5a2.5 2.5 0 1 1-2-2.45V5.5l11-2v11a2.5 2.5 0 1 1-2-2.45V7.1L9 8.4v10.1Z" fill="currentColor"/></svg>';
const NOTE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18.5a2.5 2.5 0 1 1-2-2.45V5.5l11-2v11a2.5 2.5 0 1 1-2-2.45V7.1L9 8.4v10.1Z" fill="currentColor" opacity=".45"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

export function createChrome(stage, music) {
  const btn = document.createElement('button');
  btn.className = 'music-btn';
  btn.type = 'button';
  btn.hidden = true;
  const render = () => {
    btn.innerHTML = music.isOn() ? NOTE_ON : NOTE_OFF;
    btn.setAttribute('aria-label', music.isOn() ? 'Tắt nhạc' : 'Bật nhạc');
    btn.classList.toggle('off', !music.isOn());
  };
  btn.addEventListener('click', (e) => { e.stopPropagation(); music.toggle(); render(); });
  stage.appendChild(btn);
  render();
  return {
    showMusic() { btn.hidden = false; render(); },
  };
}
