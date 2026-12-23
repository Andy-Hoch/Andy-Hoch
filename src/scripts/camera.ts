/**
 * The start page is a fixed stage. The page itself only scrolls through empty
 * stops, and the chapter that belongs to the current stop fades in, in place,
 * while the camera moves across the backdrop.
 */
const scene = document.querySelector<HTMLElement>('#scene')!;
const stops = [...document.querySelectorAll<HTMLElement>('.stop')];
const chapters = stops.map((stop) => stop.querySelector<HTMLElement>('.chapter')!);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;

let active = -1;
let frame = 0;

function update() {
  frame = 0;
  const distance = stops.map((stop) => Math.abs(stop.getBoundingClientRect().top));
  const next = distance.indexOf(Math.min(...distance));
  if (next === active) return;
  active = next;
  chapters.forEach((chapter, i) => chapter.classList.toggle('active', i === active));
  chapters[active].scrollTop = 0;

  const { look, zoom, shade } = chapters[active].dataset;
  scene.style.setProperty('--shade', shade!);
  scene.style.setProperty('--zoom', zoom!);
  // Never pan further than the zoom covers, so no edge becomes visible.
  scene.style.setProperty('--pan', `${-Number(look) * ((Number(zoom) - 1) / 2) * 90}%`);
}

const request = () => { frame ||= requestAnimationFrame(update); };
addEventListener('scroll', request, { passive: true });
addEventListener('resize', request);

/** Shows the chapter named in the address, also after "back" and on arrival from another page. */
function showAddressed() {
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView();
  else scrollTo(0, 0);
}
history.scrollRestoration = 'manual';
addEventListener('popstate', showAddressed);
showAddressed();
update();

function toStart() {
  if (location.hash) history.pushState(null, '', location.pathname);
  scrollTo(0, 0);
}
document.querySelector('.brand')!.addEventListener('click', (event) => {
  const { metaKey, ctrlKey, shiftKey } = event as MouseEvent;
  if (metaKey || ctrlKey || shiftKey) return;
  event.preventDefault();
  toStart();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !document.querySelector('dialog[open], .menu[open]')) toStart();
}, { capture: true });

if (matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', (event) => {
    if (still.matches) return;
    root.style.setProperty('--px', (event.clientX / innerWidth - 0.5).toFixed(3));
    root.style.setProperty('--py', (event.clientY / innerHeight - 0.5).toFixed(3));
  }, { passive: true });
}
