/**
 * One shared clock for water, hikers and birds. They move slowly, so 30 pictures
 * per second are enough. They hold still while the camera moves or the contact
 * window is open, which leaves the whole frame to the visitor's own action.
 */
type Layer = { canvas: HTMLCanvasElement; width: (cssWidth: number) => number; draw: (seconds: number) => void };

const STEP = 1000 / 30;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const layers: Layer[] = [];
let seconds = performance.now() / 1000;
let last = 0;
let restUntil = 0;
let frame = 0;

/** On slow devices: 1 = coarser water, 0 = everything stands still. */
export let quality = 2;
let before = 0;
let frames = 0;
let late = 0;
let veryLate = 0;
function watch(now: number) {
  const gap = now - before;
  before = now;
  if (gap > 500) return; // The tab was in the background.
  frames++;
  if (gap > 24) late++;
  if (gap > 40) veryLate++;
  if (frames < 120) return;
  if (quality === 2 && late > 40) {
    quality = 1;
    layers.forEach(fit);
  } else if (quality === 1 && veryLate > 40) quality = 0;
  frames = late = veryLate = 0;
}

function fit({ canvas, width, draw }: Layer) {
  const { clientWidth, clientHeight } = canvas;
  if (!clientWidth) return;
  const columns = Math.round(width(clientWidth));
  const rows = Math.round((columns * clientHeight) / clientWidth);
  if (canvas.width === columns && canvas.height === rows) return;
  canvas.width = columns;
  canvas.height = rows;
  draw(seconds); // Resizing empties the canvas.
}

function tick(now: number) {
  if (still.matches || !quality) return;
  frame = requestAnimationFrame(tick);
  watch(now);
  if (now - last < STEP - 4) return;
  const passed = Math.min(now - last, 100);
  last = now;
  if (now < restUntil || document.querySelector('dialog[open]')) return;
  seconds += passed / 1000;
  for (const { draw } of layers) draw(seconds);
}
function restart() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(tick);
}
still.addEventListener('change', restart);

const sizes = new ResizeObserver((entries) => {
  for (const { target } of entries) fit(layers.find(({ canvas }) => canvas === target)!);
});

/** Draws the canvas from now on. `width` turns its width on the page into pixels. */
export function animate(layer: Layer) {
  layers.push(layer);
  sizes.observe(layer.canvas);
  restart();
}

export function rest(ms: number) {
  restUntil = performance.now() + ms;
}
