/** A few dark birds that cross the sky. They only turn around outside the picture. */
import { skyBottom } from '../scene';

type Bird = { y: number; span: number; way: 1 | -1; crossing: number; pause: number; start: number };
// y: height, span: wings, both as a fraction of the picture width. crossing, pause: seconds.
// start: how much of the crossing is already done when the page opens.
const birds: Bird[] = [
  { y: 0.1, span: 0.0125, way: 1, crossing: 46, pause: 14, start: 0.3 },
  { y: 0.118, span: 0.0105, way: 1, crossing: 46, pause: 14, start: 0.265 },
  { y: 0.075, span: 0.0085, way: -1, crossing: 60, pause: 25, start: 0.12 },
];
/** How far outside the picture a crossing starts and ends. */
const MARGIN = 0.03;

function locate(bird: Bird, seconds: number) {
  const done = ((seconds + bird.start * bird.crossing) % (bird.crossing + bird.pause)) / bird.crossing;
  const x = -MARGIN + done * (1 + 2 * MARGIN);
  return {
    x: bird.way > 0 ? x : 1 - x,
    y: bird.y + 0.006 * Math.sin(done * 11 + bird.span * 900) + 0.003 * Math.sin(done * 23),
    resting: done >= 1,
  };
}

export function startBirds(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !skyBottom) return;
  canvas.style.top = '0';
  canvas.style.height = `${skyBottom * 100}%`;

  /** Seen from the side and slightly below: one wing reaches up, the other one away. */
  function wing(size: number, reach: number) {
    ctx!.beginPath();
    ctx!.moveTo(0.16 * size, 0);
    ctx!.quadraticCurveTo(0.12 * size, reach * 0.62 * size, -0.2 * size, reach * size);
    ctx!.quadraticCurveTo(-0.02 * size, reach * 0.42 * size, -0.12 * size, 0);
    ctx!.fill();
  }

  function draw(seconds: number) {
    const ratio = Math.min(devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const rows = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== rows) {
      canvas.width = width;
      canvas.height = rows;
    }
    ctx!.clearRect(0, 0, width, rows);
    ctx!.fillStyle = '#141c26';
    for (const bird of birds) {
      const at = locate(bird, seconds);
      if (at.resting) continue;
      const next = locate(bird, seconds + 0.05);
      const heading = Math.atan2(next.y - at.y, next.x - at.x);
      const size = bird.span * width;
      // A few wing beats, then gliding.
      const beating = Math.max(0, Math.min(1, Math.sin(seconds * 0.9 + bird.start * 20) * 3));
      const beat = Math.sin(seconds * 15 + bird.start * 40) * beating;
      ctx!.save();
      ctx!.globalAlpha = 0.55 + bird.span * 28;
      ctx!.translate(at.x * width, at.y * width);
      ctx!.rotate(heading);
      if (Math.cos(heading) < 0) ctx!.scale(1, -1);
      wing(size, -0.42 - beat * 0.2);
      wing(size, 0.2 - beat * 0.32);
      ctx!.beginPath();
      ctx!.ellipse(0.04 * size, 0, 0.24 * size, 0.055 * size, 0, 0, 7);
      ctx!.fill();
      // Forked tail
      ctx!.beginPath();
      ctx!.moveTo(-0.12 * size, 0);
      ctx!.lineTo(-0.42 * size, -0.09 * size);
      ctx!.lineTo(-0.3 * size, 0);
      ctx!.lineTo(-0.42 * size, 0.07 * size);
      ctx!.fill();
      ctx!.restore();
    }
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
