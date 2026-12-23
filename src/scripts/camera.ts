/**
 * The start page is a fixed stage. The page does not scroll. Links, wheel, swipes
 * and arrow keys choose a chapter, which fades in while the camera moves across
 * the backdrop.
 *
 * Do not build this on native scrolling with scroll-snap: Safari on iPhone and
 * iPad jumps back to an old snap point whenever its toolbar changes size.
 */
const scene = document.querySelector<HTMLElement>('#scene')!;
const stops = [...document.querySelectorAll<HTMLElement>('.stop')];
const chapters = stops.map((stop) => stop.querySelector<HTMLElement>('.chapter')!);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;

let active = -1;
function show(index: number) {
  const next = Math.max(0, Math.min(chapters.length - 1, index));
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

/** The chapter a hash like "#blog" belongs to. "#projects" wraps several, the first one counts. */
function chapterOf(hash: string) {
  const target = hash && document.getElementById(hash.slice(1));
  return target ? stops.findIndex((stop) => target.contains(stop)) : -1;
}
const showAddressed = () => show(Math.max(0, chapterOf(location.hash)));
addEventListener('popstate', showAddressed);
showAddressed();

function toStart() {
  if (location.hash) history.pushState(null, '', location.pathname);
  show(0);
}
document.addEventListener('click', (event) => {
  const link = (event.target as Element).closest('a');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (link.classList.contains('brand')) {
    event.preventDefault();
    toStart();
    return;
  }
  const index = link.pathname === location.pathname ? chapterOf(link.hash) : -1;
  if (index < 0) return;
  event.preventDefault();
  if (link.hash !== location.hash) history.pushState(null, '', link.hash);
  show(index);
});

const covered = () => Boolean(document.querySelector('dialog[open]'));
/** On very small screens a chapter can be taller than the screen. It scrolls first. */
function canScroll(direction: number) {
  const { scrollTop, scrollHeight, clientHeight } = chapters[active];
  return direction > 0 ? scrollTop + clientHeight < scrollHeight - 1 : scrollTop > 1;
}

// One turn of the wheel or one flick on the trackpad is one chapter. A trackpad
// keeps sending shrinking values after the flick, those must not count again.
let lastWheel = 0;
let lastStep = 0;
let lastSize = 0;
let travelled = 0;
addEventListener('wheel', (event) => {
  if (event.ctrlKey || covered()) return;
  const now = event.timeStamp;
  const size = Math.abs(event.deltaY) * (event.deltaMode ? 30 : 1);
  const direction = Math.sign(event.deltaY);
  const gap = now - lastWheel;
  const settled = now - lastStep > 700;
  const fresh = gap > 400 // a clear pause
    || (gap > 160 && size >= lastSize) // the next notch of a mouse wheel
    || (settled && size >= 60 && size >= lastSize) // a wheel that keeps turning
    || (settled && size > lastSize * 1.5 + 8); // a new flick into the old one
  lastWheel = now;
  lastSize = size;
  if (fresh) travelled = 0;
  if (!direction || Number.isNaN(travelled) || canScroll(direction)) return;
  travelled += size * direction;
  if (Math.abs(travelled) < 24) return;
  travelled = NaN; // Done until the next flick.
  if (now - lastStep < 350) return;
  lastStep = now;
  show(active + direction);
}, { passive: true });

let touch: { x: number; y: number; up: boolean; down: boolean } | null = null;
addEventListener('touchstart', (event) => {
  const zoomed = (visualViewport?.scale ?? 1) > 1.01;
  const { clientX: x, clientY: y } = event.touches[0];
  touch = event.touches.length > 1 || zoomed || covered() ? null : { x, y, up: canScroll(-1), down: canScroll(1) };
}, { passive: true });
addEventListener('touchmove', (event) => {
  // Keeps Safari from reloading the page when swiping down.
  if (touch && !touch.up && !touch.down && event.cancelable) event.preventDefault();
}, { passive: false });
addEventListener('touchend', (event) => {
  if (!touch) return;
  const { clientX, clientY } = event.changedTouches[0];
  const way = touch.y - clientY;
  const blocked = way > 0 ? touch.down : touch.up;
  if (!blocked && Math.abs(way) > 40 && Math.abs(way) > Math.abs(touch.x - clientX) * 1.2) show(active + Math.sign(way));
  touch = null;
}, { passive: true });
addEventListener('touchcancel', () => { touch = null; }, { passive: true });

document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey || covered()) return;
  if (event.key === 'Escape') {
    if (!document.querySelector('.menu[open]')) toStart();
    return;
  }
  if (event.key === ' ' && (event.target as Element).closest('a, button, summary')) return;
  const target = {
    ArrowDown: active + 1, PageDown: active + 1, ' ': active + (event.shiftKey ? -1 : 1),
    ArrowUp: active - 1, PageUp: active - 1, Home: 0, End: chapters.length - 1,
  }[event.key];
  if (target === undefined) return;
  if (event.key !== 'Home' && event.key !== 'End' && canScroll(target - active)) {
    chapters[active].scrollBy({ top: (target - active) * chapters[active].clientHeight * 0.6 });
  } else show(target);
  event.preventDefault();
}, { capture: true });

if (matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', (event) => {
    if (still.matches) return;
    root.style.setProperty('--px', (event.clientX / innerWidth - 0.5).toFixed(3));
    root.style.setProperty('--py', (event.clientY / innerHeight - 0.5).toFixed(3));
  }, { passive: true });
}
