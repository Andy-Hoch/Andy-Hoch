/**
 * The start page is a fixed stage. The page does not scroll. Links, wheel, swipes
 * and arrow keys choose a chapter, which fades in while the camera moves across
 * the backdrop.
 *
 * Do not build this on native scrolling with scroll-snap: Safari on iPhone and
 * iPad jumps back to an old snap point whenever its toolbar changes size.
 */
import { rest } from './loop';

const scene = document.querySelector<HTMLElement>('#scene')!;
const stops = [...document.querySelectorAll<HTMLElement>('.stop')];
const chapters = stops.map((stop) => stop.querySelector<HTMLElement>('.chapter')!);
const still = matchMedia('(prefers-reduced-motion: reduce)');

let active = -1;
function show(index: number) {
  const next = Math.max(0, Math.min(chapters.length - 1, index));
  if (next === active) return;
  if (active >= 0) rest(1400); // As long as the camera moves.
  active = next;
  chapters.forEach((chapter, i) => chapter.classList.toggle('active', i === active));
  chapters[active].scrollTop = 0;
  // Prepare the pictures here and in the neighbours, so that the next change does not have to wait for them.
  for (const near of [chapters[active], chapters[active + 1], chapters[active - 1]]) {
    near?.querySelectorAll('img').forEach((image) => {
      image.loading = 'eager'; // Projects further along the track would wait until they are swiped in.
      image.decode().catch(() => { /* Loads when it is shown. */ });
    });
  }

  aim();
}

function aim() {
  const { look, zoom, shade } = chapters[active].dataset;
  scene.style.setProperty('--shade', shade!);
  scene.style.setProperty('--zoom', zoom!);
  // Never pan further than the zoom covers, so no edge becomes visible.
  scene.style.setProperty('--pan', `${-Number(look) * ((Number(zoom) - 1) / 2) * 90}%`);
}

/** The chapter a hash like "#blog" belongs to. */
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

// The projects lie side by side in one chapter. The browser scrolls them, so swipes
// work by themselves. This adds the buttons, the arrow keys, the wheel and the camera.
const track = document.querySelector<HTMLElement>('.track');
const slides = track ? [...track.querySelectorAll<HTMLElement>('.slide')] : [];
const trackChapter = track?.closest<HTMLElement>('.chapter');
let slide = 0;
let goal = 0; // Where the buttons are heading, so that quick clicks add up.
let settling = 0;
function step(by: number) {
  goal = Math.max(0, Math.min(slides.length - 1, goal + by));
  track!.scrollTo({ left: goal * track!.clientWidth });
}
function showSlide() {
  const count = trackChapter!.querySelector('.track-nav b');
  if (count) count.textContent = String(slide + 1);
  trackChapter!.querySelectorAll<HTMLElement>('[data-step]').forEach((button) => {
    button.setAttribute('aria-disabled', String(!slides[slide + Number(button.dataset.step)]));
  });
  trackChapter!.dataset.look = slides[slide].dataset.look;
  if (chapters[active] !== trackChapter) return;
  rest(1400);
  aim();
}
if (track && slides.length) {
  track.addEventListener('scroll', () => {
    const now = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
    if (now !== slide) {
      slide = now;
      showSlide();
    }
    clearTimeout(settling);
    settling = window.setTimeout(() => { goal = slide; }, 150);
  }, { passive: true });
  trackChapter!.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-step]');
    if (button) step(Number(button.dataset.step));
  });
  showSlide();
}

const covered = () => Boolean(document.querySelector('dialog[open]'));
/** On very small screens a chapter can be taller than the screen. It scrolls first. */
function canScroll(direction: number) {
  const { scrollTop, scrollHeight, clientHeight } = chapters[active];
  return direction > 0 ? scrollTop + clientHeight < scrollHeight - 1 : scrollTop > 1;
}

/**
 * One turn of the wheel or one flick on the trackpad is one step. A trackpad
 * keeps sending shrinking values after the flick, those must not count again.
 */
function flicks(onStep: (direction: number) => void, blocked = (_direction: number) => false) {
  let lastWheel = 0;
  let lastStep = 0;
  let lastSize = 0;
  let travelled = 0;
  return (now: number, delta: number) => {
    const size = Math.abs(delta);
    const direction = Math.sign(delta);
    const gap = now - lastWheel;
    const settled = now - lastStep > 700;
    const fresh = gap > 400 // a clear pause
      || (gap > 160 && size >= lastSize) // the next notch of a mouse wheel
      || (settled && size >= 60 && size >= lastSize) // a wheel that keeps turning
      || (settled && size > lastSize * 1.5 + 8); // a new flick into the old one
    lastWheel = now;
    lastSize = size;
    if (fresh) travelled = 0;
    if (!direction || Number.isNaN(travelled) || blocked(direction)) return;
    travelled += size * direction;
    if (Math.abs(travelled) < 24) return;
    travelled = NaN; // Done until the next flick.
    if (now - lastStep < 350) return;
    lastStep = now;
    onStep(direction);
  };
}
const flickChapter = flicks((direction) => show(active + direction), (direction) => canScroll(direction));
const flickSlide = flicks(step);
addEventListener('wheel', (event) => {
  if (event.ctrlKey || covered()) return;
  const unit = event.deltaMode ? 30 : 1;
  if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
    flickChapter(event.timeStamp, event.deltaY * unit);
  } else if (track && chapters[active] === trackChapter) {
    // Browsers snap back to the old project when the wheel does not turn far enough.
    event.preventDefault();
    flickSlide(event.timeStamp, event.deltaX * unit);
  }
}, { passive: false });

let touch: { x: number; y: number; up: boolean; down: boolean; inTrack: boolean } | null = null;
addEventListener('touchstart', (event) => {
  const zoomed = (visualViewport?.scale ?? 1) > 1.01;
  const { clientX: x, clientY: y } = event.touches[0];
  touch = event.touches.length > 1 || zoomed || covered() ? null : { x, y, up: canScroll(-1), down: canScroll(1), inTrack: Boolean(track?.contains(event.target as Node)) };
}, { passive: true });
addEventListener('touchmove', (event) => {
  // Keeps Safari from reloading the page when swiping down.
  if (!touch || touch.up || touch.down || !event.cancelable) return;
  const { clientX, clientY } = event.touches[0];
  if (touch.inTrack && Math.abs(clientX - touch.x) > Math.abs(clientY - touch.y)) return; // A swipe through the projects.
  event.preventDefault();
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
  if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && track && chapters[active] === trackChapter) {
    step(event.key === 'ArrowLeft' ? -1 : 1);
    event.preventDefault();
    return;
  }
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

// The backdrop and the pins follow the mouse a little. Both glide after it, once per
// frame. Set on the two elements directly: a CSS variable on the root would restyle the page.
if (matchMedia('(hover: hover)').matches) {
  const moved = document.querySelectorAll<HTMLElement>('.scene-camera, .pins');
  const goal = { x: 0, y: 0 };
  const at = { x: 0, y: 0 };
  let before = 0;
  let gliding = false;
  const glide = (now: number) => {
    const share = 1 - Math.exp(-Math.min(now - before, 50) / 90);
    before = now;
    at.x += (goal.x - at.x) * share;
    at.y += (goal.y - at.y) * share;
    gliding = Math.hypot(goal.x - at.x, goal.y - at.y) > 0.05;
    if (!gliding) Object.assign(at, goal);
    for (const element of moved) element.style.translate = `${at.x.toFixed(2)}px ${at.y.toFixed(2)}px`;
    if (gliding) requestAnimationFrame(glide);
  };
  addEventListener('pointermove', (event) => {
    if (still.matches || event.pointerType === 'touch') return;
    goal.x = (event.clientX / innerWidth - 0.5) * -14;
    goal.y = (event.clientY / innerHeight - 0.5) * -10;
    if (gliding) return;
    gliding = true;
    before = performance.now();
    requestAnimationFrame(glide);
  }, { passive: true });
}
