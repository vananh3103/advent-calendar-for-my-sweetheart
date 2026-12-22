// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const audioCtx = { state: 'running', resume: vi.fn(() => Promise.resolve()) };
vi.mock('howler', () => {
  class Howl {
    constructor(o) { this.o = o; this._p = false; this._v = 0; setTimeout(() => o.onload?.(), 0); }
    playing() { return this._p; }
    play() { this._p = true; }
    pause() { this._p = false; }
    fade(a, b) { this._v = b; }
    volume() { return this._v; }
  }
  return { Howl, Howler: { get ctx() { return audioCtx; } } };
});

const plays = [];
class FakeAudio {
  constructor(src) { this.src = src; this.loop = false; plays.push(this); }
  play() { this.played = true; return Promise.resolve(); }
  pause() {}
  setAttribute() {}
}

beforeEach(() => {
  audioCtx.state = 'running';
  audioCtx.resume.mockClear();
  plays.length = 0;
  globalThis.Audio = FakeAudio;
});

const made = [];
const load = async () => { const m = (await import('../../src/audio/music.js')).createMusic('x.mp3'); made.push(m); return m; };
afterEach(() => { for (const m of made.splice(0)) if (m.isOn()) m.toggle(); });
const setHidden = (v) => Object.defineProperty(document, 'hidden', { value: v, configurable: true });

describe('nhạc trên iPhone', () => {
  it('quay lại trang sau khi bị ngắt (gọi điện, chuyển app) thì tiếp tục phát', async () => {
    const m = await load();
    m.start();
    audioCtx.state = 'interrupted';
    setHidden(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(audioCtx.resume).toHaveBeenCalled();
  });

  it('đã tắt nhạc thì quay lại trang không tự phát', async () => {
    const m = await load();
    m.start();
    m.toggle();
    audioCtx.state = 'interrupted';
    document.dispatchEvent(new Event('visibilitychange'));
    expect(audioCtx.resume).not.toHaveBeenCalled();
  });

  it('chạm đầu tiên phát kèm một âm thanh HTML5 im lặng để không bị nút gạt im lặng chặn', async () => {
    const m = await load();
    m.start();
    const silent = plays.find((a) => a.loop);
    expect(silent).toBeTruthy();
    expect(silent.played).toBe(true);
  });
});
