/** Small hikers on the path along the lake. */
import { hiding, path } from '../scene';

type Hiker = { start: number; way: 1 | -1; jacket: string; pack: string; trousers: string; size: number; pole?: boolean; pace: number };
const hikers: Hiker[] = [
  { start: 0.5, way: 1, jacket: '#d8432f', pack: '#27414a', trousers: '#2d3338', size: 1, pole: true, pace: 1 },
  { start: 0.487, way: 1, jacket: '#f2b01e', pack: '#7a2f2a', trousers: '#3b4650', size: 0.92, pace: 1 },
  { start: 0.8, way: -1, jacket: '#2f7fb8', pack: '#d9692b', trousers: '#4a4136', size: 1.02, pole: true, pace: 0.9 },
  { start: 0.18, way: 1, jacket: '#efece2', pack: '#b5382f', trousers: '#34404a', size: 0.96, pace: 1.12 },
  { start: 0.665, way: -1, jacket: '#c9486b', pack: '#2f4a3a', trousers: '#2b2f36', size: 0.94, pole: true, pace: 0.95 },
  { start: 0.677, way: -1, jacket: '#3d8f6a', pack: '#3a3a44', trousers: '#5a4a38', size: 0.7, pace: 0.95 },
];
/** Slightly larger than life, otherwise they are hard to spot. */
const SCALE = 1.35;
const ASPECT = 1.5;

export function startHikers(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx || path.length < 2) return;

  const lengths = path.slice(1).map(([x, y], i) => Math.hypot((x - path[i][0]) * ASPECT, y - path[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  function locate(share: number) {
    let rest = share * total;
    let i = 0;
    while (i < lengths.length - 1 && rest > lengths[i]) rest -= lengths[i++];
    const t = rest / lengths[i];
    const [a, b] = [path[i], path[i + 1]];
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, h: a[2] + (b[2] - a[2]) * t, right: b[0] >= a[0] };
  }

  // The canvas only covers the strip of the picture that contains the path.
  const top = Math.min(...path.map((p) => p[1] - p[2] * SCALE * 1.3));
  const bottom = Math.max(...path.map((p) => p[1])) + 0.004;
  canvas.style.top = `${top * 100}%`;
  canvas.style.height = `${(bottom - top) * 100}%`;

  function figure(h: number, step: number, hiker: Hiker) {
    const line = (color: string, width: number, ...points: number[]) => {
      ctx!.strokeStyle = color;
      ctx!.lineWidth = width * h;
      ctx!.beginPath();
      ctx!.moveTo(points[0] * h, points[1] * h);
      for (let i = 2; i < points.length; i += 2) ctx!.lineTo(points[i] * h, points[i + 1] * h);
      ctx!.stroke();
    };
    const swing = Math.sin(step);
    const bob = Math.abs(Math.cos(step)) * 0.02;
    ctx!.fillStyle = 'rgb(10 25 15 / 0.35)';
    ctx!.beginPath();
    ctx!.ellipse(0.04 * h, 0, 0.24 * h, 0.05 * h, 0, 0, 7);
    ctx!.fill();
    ctx!.lineCap = 'round';
    ctx!.lineJoin = 'round';
    for (const s of [swing, -swing]) {
      line(hiker.trousers, 0.11, 0, -0.47 - bob, s * 0.09 + 0.03, -0.25, s * 0.17, -0.03 - Math.max(0, -s * Math.cos(step)) * 0.05);
    }
    line(hiker.pack, 0.2, -0.13, -0.74 - bob, -0.12, -0.58 - bob);
    line(hiker.jacket, 0.21, 0.02, -0.75 - bob, 0, -0.53 - bob);
    line(hiker.jacket, 0.08, 0.04, -0.74 - bob, 0.1 - swing * 0.08, -0.6, 0.18 - swing * 0.06, -0.55);
    if (hiker.pole) line('#3a3f42', 0.03, 0.18 - swing * 0.06, -0.58, 0.24 - swing * 0.16, 0);
    ctx!.fillStyle = '#d9a077';
    ctx!.beginPath();
    ctx!.arc(0.04 * h, (-0.92 - bob) * h, 0.085 * h, 0, 7);
    ctx!.fill();
    line(hiker.pack, 0.06, -0.04, -0.98 - bob, 0.13, -0.97 - bob);
  }

  function draw(seconds: number) {
    const ratio = Math.min(devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const rows = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== rows) {
      canvas.width = width;
      canvas.height = rows;
    }
    const full = rows / (bottom - top);
    ctx!.clearRect(0, 0, width, rows);
    for (const hiker of hikers) {
      // About 1.3 metres per second for a person of 1.7 metres.
      const speed = (0.76 * 0.0115 * hiker.pace) / total;
      const share = (((hiker.start + hiker.way * seconds * speed) % 1) + 1) % 1;
      const { x, y, h, right } = locate(share);
      const size = h * SCALE * hiker.size * full;
      ctx!.save();
      ctx!.globalAlpha = Math.min(1, share * 40, (1 - share) * 40);
      ctx!.translate(x * width, (y - top) * full);
      if (right !== (hiker.way === 1)) ctx!.scale(-1, 1);
      figure(size, seconds * 5.6 * hiker.pace + hiker.start * 90, hiker);
      ctx!.restore();
    }
    for (const [l, t, r, b] of hiding) ctx!.clearRect(l * width, (t - top) * full, (r - l) * width, (b - t) * full);
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  const loop = (now: number) => {
    draw(now / 1000);
    if (!still.matches) frame = requestAnimationFrame(loop);
  };
  const restart = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(loop); };
  still.addEventListener('change', restart);
  addEventListener('resize', () => { if (still.matches) restart(); });
  restart();
}
