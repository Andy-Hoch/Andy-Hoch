/** Pans and darkens the backdrop while scrolling from chapter to chapter. */
const scene = document.querySelector<HTMLElement>('#scene')!;
const chapters = [...document.querySelectorAll<HTMLElement>('.chapter')];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;

let stops: { top: number; look: number; zoom: number; shade: number }[] = [];
let frame = 0;

function measure() {
  stops = chapters.map((el) => ({
    top: el.getBoundingClientRect().top + scrollY,
    look: Number(el.dataset.look),
    zoom: Number(el.dataset.zoom),
    shade: Number(el.dataset.shade),
  }));
  request();
}

function draw() {
  frame = 0;
  let i = stops.findLastIndex((s) => s.top <= scrollY + 1);
  if (i < 0) i = 0;
  const from = stops[i];
  const to = stops[i + 1] ?? from;
  const linear = to === from ? 0 : Math.min(1, Math.max(0, (scrollY - from.top) / (to.top - from.top)));
  const t = linear * linear * (3 - 2 * linear);
  const mix = (a: number, b: number) => a + (b - a) * t;

  scene.style.setProperty('--shade', String(mix(from.shade, to.shade)));
  if (still.matches) return;
  const zoom = mix(from.zoom, to.zoom);
  // Never pan further than the zoom covers, so no edge becomes visible.
  scene.style.setProperty('--zoom', String(zoom));
  scene.style.setProperty('--pan', `${-mix(from.look, to.look) * ((zoom - 1) / 2) * 90}%`);
}

const request = () => { frame ||= requestAnimationFrame(draw); };

addEventListener('scroll', request, { passive: true });
new ResizeObserver(measure).observe(document.body);
addEventListener('resize', measure);
if (matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', (event) => {
    if (still.matches) return;
    root.style.setProperty('--px', (event.clientX / innerWidth - 0.5).toFixed(3));
    root.style.setProperty('--py', (event.clientY / innerHeight - 0.5).toFixed(3));
  }, { passive: true });
}
still.addEventListener('change', () => {
  for (const name of ['--zoom', '--pan']) scene.style.removeProperty(name);
  request();
});
