// Đo khung hình. Trung bình dưới ngưỡng trong một cửa sổ liên tục thì gọi onSlow đúng một lần.

export function createPerfMonitor(onSlow, { threshold = 45, windowMs = 2000, warmupMs = 1500 } = {}) {
  const t0 = performance.now();
  let winStart = t0;
  let frames = 0;
  let fired = false;
  let id = 0;

  const resetWindow = () => { frames = 0; winStart = performance.now(); };
  const onVis = () => resetWindow();
  document.addEventListener('visibilitychange', onVis);

  function tick(t) {
    if (fired) return;
    frames++;
    if (t - t0 < warmupMs || document.hidden) {
      frames = 0; winStart = t;
    } else if (t - winStart >= windowMs) {
      const fps = (frames * 1000) / (t - winStart);
      if (fps < threshold) { fired = true; onSlow(fps); return; }
      frames = 0; winStart = t;
    }
    id = requestAnimationFrame(tick);
  }
  id = requestAnimationFrame(tick);

  return {
    stop() { cancelAnimationFrame(id); document.removeEventListener('visibilitychange', onVis); },
  };
}
