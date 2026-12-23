// Lớp canvas phía sau mọi màn: sao lấp lánh, tuyết rơi, sao băng, vệt sáng thiên thần, pháo giấy.
// Chỉ vẽ 2D, không dùng filter. speed > 1 ở chế độ test để hiệu ứng chạy nhanh.

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);

export function createSky(canvas, { speed = 1 } = {}) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1;
  let density = 1;
  let running = false;
  let last = 0;
  let starAlpha = 1;
  const stars = [];
  const flakes = [];
  const meteors = [];   // sao băng
  const sparks = [];    // đốm sáng (đuôi thiên thần, pháo giấy)
  let angel = null;     // { t, dur, p0..p3, resolve }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars.length = 0;
    const n = Math.round((w * h) / 4200);
    for (let i = 0; i < n; i++) stars.push({ x: rand(0, w), y: rand(0, h * 0.85), r: rand(0.4, 1.4), ph: rand(0, TAU), sp: rand(0.6, 1.8) });
    syncFlakes();
  }

  function flakeTarget() { return Math.round(((w * h) / 3500) * density); }
  function newFlake(top) {
    const r = rand(0.8, 2.8);
    return { x: rand(0, w), y: top ? rand(-20, -5) : rand(0, h), r, vy: 18 + r * 14, sway: rand(8, 22), ph: rand(0, TAU), a: rand(0.45, 0.95) };
  }
  function syncFlakes() {
    const target = flakeTarget();
    while (flakes.length < target) flakes.push(newFlake(false));
    if (flakes.length > target) flakes.length = target;
  }

  function drawStars(t) {
    for (const s of stars) {
      const a = (0.45 + 0.55 * Math.sin(t * 0.001 * s.sp + s.ph) ** 2) * starAlpha;
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawFlakes(dt, t) {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.vy * dt * speed;
      const x = f.x + Math.sin(t * 0.0008 + f.ph) * f.sway;
      if (f.y > h + 10) { flakes[i] = newFlake(true); continue; }
      ctx.globalAlpha = f.a;
      ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMeteors(dt) {
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      if (m.delay > 0) { m.delay -= dt * speed; continue; }
      m.life += dt * speed;
      const k = m.life / m.dur;
      if (k >= 1) { meteors.splice(i, 1); m.done(); continue; }
      const x = m.x + m.vx * m.life, y = m.y + m.vy * m.life;
      const len = 120;
      const nx = m.vx / Math.hypot(m.vx, m.vy), ny = m.vy / Math.hypot(m.vx, m.vy);
      const alpha = Math.sin(Math.PI * k);
      const g = ctx.createLinearGradient(x, y, x - nx * len, y - ny * len);
      g.addColorStop(0, `rgba(255,250,235,${alpha})`);
      g.addColorStop(1, 'rgba(255,250,235,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - nx * len, y - ny * len); ctx.stroke();
      ctx.globalAlpha = alpha; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  const bez = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  };

  function drawAngel(dt, t) {
    if (!angel) return;
    angel.t += dt * speed;
    const k = Math.min(angel.t / angel.dur, 1);
    const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    const x = bez(angel.x[0], angel.x[1], angel.x[2], angel.x[3], e);
    const y = bez(angel.y[0], angel.y[1], angel.y[2], angel.y[3], e);
    const fade = Math.sin(Math.PI * k);
    // đuôi đốm sáng
    for (let i = 0; i < 3; i++) sparks.push({ x: x + rand(-6, 6), y: y + rand(-4, 8), vx: rand(-12, 12), vy: rand(4, 26), life: 0, dur: rand(0.9, 1.8), r: rand(0.8, 2.2), c: '255,236,190' });
    // đôi cánh ánh sáng
    const flap = 0.75 + 0.25 * Math.sin(t * 0.012);
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 0.85 * fade;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, flap);
      const g = ctx.createRadialGradient(14, -6, 0, 14, -6, 30);
      g.addColorStop(0, 'rgba(255,248,225,0.95)');
      g.addColorStop(1, 'rgba(255,230,170,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.bezierCurveTo(12, -30, 38, -30, 44, -14);
      ctx.bezierCurveTo(34, -12, 26, -4, 2, 4);
      ctx.fill();
      ctx.restore();
    }
    const core = ctx.createRadialGradient(0, 0, 0, 0, 0, 26);
    core.addColorStop(0, 'rgba(255,255,255,1)');
    core.addColorStop(0.25, 'rgba(255,244,210,0.9)');
    core.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
    if (k >= 1) { const r = angel.resolve; angel = null; r(); }
  }

  function drawSparks(dt) {
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt * speed;
      if (s.life >= s.dur) { sparks.splice(i, 1); continue; }
      s.x += s.vx * dt * speed; s.y += s.vy * dt * speed;
      if (s.g) s.vy += s.g * dt * speed;
      const a = 1 - s.life / s.dur;
      ctx.globalAlpha = a;
      ctx.fillStyle = `rgb(${s.c})`;
      if (s.rect) {
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot + s.life * 6);
        ctx.fillRect(-s.r, -s.r * 0.5, s.r * 2, s.r); ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function frame(t) {
    if (!running) return;
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    ctx.clearRect(0, 0, w, h);
    drawStars(t);
    drawMeteors(dt);
    drawAngel(dt, t);
    drawSparks(dt);
    drawFlakes(dt, t);
    requestAnimationFrame(frame);
  }

  const onResize = () => resize();
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false;
    else if (!running && started && !paused) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  });
  let started = false;
  let paused = false;

  return {
    start() {
      if (started) return;
      started = true; running = true;
      resize();
      last = performance.now();
      requestAnimationFrame(frame);
    },
    /** Ngừng vẽ khi màn phía trên che kín nền trời (tiết kiệm pin). */
    pause() { paused = true; running = false; },
    resume() {
      paused = false;
      if (started && !running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    },
    get running() { return running; },
    get density() { return density; },
    setDensity(d) { density = Math.max(0, Math.min(1, d)); syncFlakes(); },
    setStarAlpha(a) { starAlpha = a; },
    shootingStars(count = 3) {
      const all = [];
      for (let i = 0; i < count; i++) {
        all.push(new Promise((done) => meteors.push({
          x: rand(w * 0.3, w * 1.05), y: rand(-10, h * 0.3), vx: -rand(260, 360), vy: rand(140, 220),
          life: 0, dur: rand(0.9, 1.3), delay: i * rand(0.55, 0.9), done,
        })));
      }
      return Promise.all(all).then(() => {});
    },
    angelLight(dur = 3.6) {
      return new Promise((resolve) => {
        angel = { t: 0, dur, resolve,
          x: [-60, w * 0.25, w * 0.75, w + 60],
          y: [h * 0.42, h * 0.12, h * 0.38, h * 0.16] };
      });
    },
    celebrate(count = 140) {
      const colors = ['216,50,60', '46,125,79', '244,197,66', '255,255,255', '143,184,214'];
      for (let i = 0; i < count; i++) {
        const a = rand(-Math.PI * 0.9, -Math.PI * 0.1);
        const v = rand(180, 420);
        sparks.push({ x: w / 2 + rand(-30, 30), y: h * 0.55, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 380,
          life: 0, dur: rand(1.8, 3), r: rand(2.5, 4.5), c: colors[i % colors.length], rect: true, rot: rand(0, TAU) });
      }
    },
    get flakeCount() { return flakes.length; },
  };
}
