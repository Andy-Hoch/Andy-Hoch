/**
 * The button for the sound. Browsers only allow sound once the visitor has done
 * something, so it starts with the first click, tap or key. Switching it off is
 * remembered for the next visit.
 */
import { soundscape } from './soundscape';

const VOLUME = 1.5;
/** The browser calls back only a few times per second, so events are planned this many seconds ahead. */
const AHEAD = 1.5;

const button = document.querySelector<HTMLButtonElement>('.sound');
if (button && 'AudioContext' in window) {
  let wanted = true;
  try { wanted = localStorage.getItem('sound') !== 'off'; } catch { /* Private mode: always starts switched on. */ }
  let ctx: AudioContext | undefined;
  let volume: GainNode;
  let plan: (until: number) => void;
  let sleep = 0;
  let started = false;

  const playing = () => wanted && started && ctx?.state === 'running';
  const sync = () => button.setAttribute('aria-pressed', String(playing()));

  function fade(to: number, seconds: number) {
    volume.gain.cancelScheduledValues(ctx!.currentTime);
    volume.gain.setTargetAtTime(to, ctx!.currentTime, seconds / 3);
  }
  /** Opening the sound output can take a tenth of a second or more, so it happens before it is needed. */
  function prepare() {
    if (ctx) return;
    ctx = new AudioContext({ latencyHint: 'playback' });
    ctx.suspend(); // Some browsers would start right away.
    ctx.addEventListener('statechange', sync);
    const limiter = ctx.createDynamicsCompressor(); // Catches the rare moment when everything sounds at once.
    limiter.threshold.value = -14;
    limiter.connect(ctx.destination);
    volume = ctx.createGain();
    volume.gain.value = 0;
    volume.connect(limiter);
    plan = soundscape(ctx, volume);
    setInterval(() => { if (playing()) plan(ctx!.currentTime + AHEAD); }, 500);
  }
  /** Has to run directly inside a click, tap or key press, otherwise Safari stays silent. */
  function start() {
    clearTimeout(sleep);
    prepare();
    started = true;
    ctx!.resume().catch(() => { /* Not allowed yet. The next click tries again. */ });
    fade(VOLUME, 2.5);
    sync();
  }
  function toggle() {
    wanted = !playing();
    try { localStorage.setItem('sound', wanted ? 'on' : 'off'); } catch { /* Not remembered then. */ }
    if (wanted) {
      start();
      return;
    }
    fade(0, 0.3);
    sleep = window.setTimeout(() => ctx!.suspend(), 600);
    sync();
  }

  button.addEventListener('click', toggle);
  for (const type of ['pointerdown', 'pointerup', 'click', 'keydown']) {
    addEventListener(type, (event) => {
      if (!wanted || playing() || document.hidden) return;
      // The button and its key take care of themselves.
      if (button.contains(event.target as Node) || (event as KeyboardEvent).key?.toLowerCase() === 'm') return;
      if (navigator.userActivation && !navigator.userActivation.isActive) return;
      start();
    }, { passive: true });
  }
  addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() !== 'm' || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    toggle();
  });
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !wanted || !started) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume().catch(() => { /* The next click starts it again. */ });
  });

  if (wanted) setTimeout(prepare, 1200); // Once the page has settled.
  sync();
  button.hidden = false;
}
