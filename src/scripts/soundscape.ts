/**
 * The sounds of the valley, made in the browser without any audio files. Wind and
 * water run all the time. Everything else happens now and then, at random intervals,
 * so that nothing seems to repeat. It works with any audio context, so the same
 * sounds can also be rendered into a file.
 */

/** How loud each sound is. Set one to 0 to leave it out. */
export const levels = { wind: 0.6, water: 0.65, cowbells: 1.1, birds: 1, crickets: 1, church: 1 };

const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

/** Four cows on the slopes: pitch of the bell, side from -1 (left) to 1 (right), nearness. */
const cows = [
  { hz: 570, side: 0.7, near: 1 },
  { hz: 675, side: 0.35, near: 0.6 },
  { hz: 480, side: -0.55, near: 0.5 },
  { hz: 785, side: -0.15, near: 0.35 },
];
/**
 * Overtones as [pitch, loudness, seconds until silent]. The long ringing is what makes a bell sound like
 * metal, short tones sound like wood. Pairs that lie close together make it shimmer.
 */
const cowbell = [[1, 0.8, 3.2], [1.006, 0.45, 2.9], [2.03, 0.5, 2.3], [2.74, 0.6, 1.9], [2.757, 0.35, 1.7], [4.1, 0.3, 1.1], [5.42, 0.28, 0.8], [7.9, 0.14, 0.35]];
const churchBell = [[0.5, 0.6, 7], [1, 0.8, 5.5], [1.19, 0.5, 4], [1.5, 0.25, 3], [2, 0.6, 3], [2.51, 0.15, 1.8], [3.01, 0.15, 1.3]];

export function soundscape(ctx: BaseAudioContext, output: AudioNode) {
  const began = ctx.currentTime;

  function gain(value: number, target: AudioNode | AudioParam) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(target as AudioNode);
    return node;
  }
  function filter(type: BiquadFilterType, frequency: number, q: number, target: AudioNode) {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    node.connect(target);
    return node;
  }
  /** Places a sound on the left or right. The echo of the valley is the louder the further away it is. */
  function place(side: number, near: number) {
    const spot = ctx.createStereoPanner();
    spot.pan.value = side;
    spot.connect(output);
    spot.connect(gain(0.25 + 0.75 * (1 - near), valley));
    return spot;
  }
  /** Slowly moves a value up and down. */
  function drift(param: AudioParam, seconds: number, amount: number) {
    const slow = ctx.createOscillator();
    slow.frequency.value = 1 / seconds;
    slow.connect(gain(amount, param));
    slow.start();
  }

  // The echo: noise that fades away.
  const valley = ctx.createConvolver();
  const echo = ctx.createBuffer(2, Math.round(ctx.sampleRate * 2.4), ctx.sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = echo.getChannelData(side);
    const fade = Math.exp(-6.5 / data.length);
    let level = 1;
    let soft = 0;
    for (let i = 0; i < data.length; i++) {
      soft += (Math.random() * 2 - 1 - soft) * 0.35;
      data[i] = soft * level;
      level *= fade;
    }
  }
  valley.buffer = echo;
  valley.connect(gain(0.5, output));

  // One piece of noise serves wind and water. They read it from different places.
  const noise = ctx.createBuffer(1, ctx.sampleRate * 9, ctx.sampleRate);
  const grains = noise.getChannelData(0);
  for (let i = 0; i < grains.length; i++) grains[i] = Math.random() * 2 - 1;
  function rush(from: number, side: number, target: AudioNode) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const spot = ctx.createStereoPanner();
    spot.pan.value = side;
    source.connect(spot).connect(target);
    source.start(began, from);
  }

  if (levels.wind) {
    const strength = gain(0.03 * levels.wind, output);
    drift(strength.gain, 19, 0.012 * levels.wind);
    drift(strength.gain, 31, 0.009 * levels.wind);
    const body = filter('lowpass', 330, 0.4, strength);
    drift(body.frequency, 23, 110);
    const whistle = filter('bandpass', 620, 2.2, gain(0.35, strength));
    drift(whistle.frequency, 27, 170);
    for (const target of [body, whistle]) {
      rush(0.4, -0.7, target);
      rush(4.9, 0.7, target);
    }
  }
  if (levels.water) {
    const strength = gain(0.011 * levels.water, output);
    // Two waves of different length, so the lapping never falls into a beat.
    drift(strength.gain, 5.3, 0.004 * levels.water);
    drift(strength.gain, 7.9, 0.003 * levels.water);
    const lake = filter('highpass', 350, 0.5, filter('lowpass', 1100, 0.5, strength));
    rush(2.1, -0.5, lake);
    rush(6.6, 0.5, lake);
  }

  /** One tone that swells quickly and dies away. Several pitches make it glide. */
  function tone(target: AudioNode, at: number, pitches: number[], seconds: number, volume: number, attack = 0.004, tail = 0) {
    const voice = ctx.createOscillator();
    const shape = gain(0, target);
    voice.connect(shape);
    voice.frequency.setValueAtTime(pitches[0], at);
    pitches.slice(1).forEach((hz, i) => voice.frequency.exponentialRampToValueAtTime(hz, at + (seconds * (i + 1)) / (pitches.length - 1)));
    shape.gain.setValueAtTime(0, at);
    shape.gain.linearRampToValueAtTime(volume, at + attack);
    if (tail) shape.gain.setValueAtTime(volume, at + seconds - tail);
    shape.gain.exponentialRampToValueAtTime(0.00001, at + seconds);
    voice.start(at);
    voice.stop(at + seconds);
    voice.onended = () => shape.disconnect();
    return voice;
  }
  /** Lets go of everything that was only needed for one call. */
  function release(voice: OscillatorNode, spot: AudioNode) {
    voice.addEventListener('ended', () => setTimeout(() => spot.disconnect(), 100));
  }
  function strike(target: AudioNode, at: number, overtones: number[][], hz: number, volume: number) {
    let longest: OscillatorNode;
    for (const [pitch, loudness, seconds] of overtones) {
      const voice = tone(target, at, [hz * pitch], seconds, volume * loudness);
      longest ??= voice; // The deepest overtone comes first and rings longest.
    }
    return longest!;
  }

  // Each of these plays one event and returns when it is over.
  function ripple(at: number) {
    const spot = place(between(-0.7, 0.7), 0.8);
    const drops = 2 + Math.floor(Math.random() * 5);
    let last: OscillatorNode;
    for (let i = 0; i < drops; i++) {
      const hz = between(380, 1150);
      at += between(0.04, 0.17);
      last = tone(spot, at, [hz, hz * between(1.15, 1.5)], between(0.04, 0.09), between(0.002, 0.007) * levels.water);
    }
    release(last!, spot);
    return at;
  }
  function graze(at: number) {
    const cow = pick(cows);
    const spot = place(cow.side + between(-0.08, 0.08), cow.near);
    // Metal sounds duller from afar.
    const air = filter('lowpass', 2800 + 5200 * cow.near, 0.3, spot);
    const steps = 2 + Math.floor(Math.random() * 6);
    let last: OscillatorNode;
    for (let i = 0; i < steps; i++) {
      const volume = 0.0105 * (0.35 + 0.65 * cow.near) * between(0.45, 1) * levels.cowbells;
      // The clapper hits the two sides of the bell in turn, and they never sound quite alike.
      last = strike(air, at, cowbell, cow.hz * (i % 2 ? 1.003 : 1), volume);
      at += pick([between(0.24, 0.4), between(0.5, 0.95)]);
    }
    release(last!, spot);
    return at;
  }
  function sing(at: number) {
    const near = between(0.15, 0.9);
    const spot = place(between(-0.9, 0.9), near);
    const volume = (0.004 + 0.009 * near) * levels.birds;
    const pitch = between(0.92, 1.08);
    const note = (hz: number[], seconds: number, loud = 1) => {
      const voice = tone(spot, at, hz.map((h) => h * pitch), seconds, volume * loud, 0.012, seconds * 0.6);
      at += seconds;
      return voice;
    };
    let last: OscillatorNode;
    const song = Math.random();
    if (song < 0.4) {
      // The falling whistle of a chough, once or twice.
      for (let i = Math.random() < 0.5 ? 1 : 2; i > 0; i--) {
        last = note([2700, 3150, 2500, 2050], between(0.3, 0.42));
        at += 0.16;
      }
    } else if (song < 0.75) {
      // A pipit: short notes that come faster and faster and sink a little.
      const notes = 9 + Math.floor(Math.random() * 8);
      for (let i = 0; i < notes; i++) {
        last = note([4500 - i * 45, 4050 - i * 45], 0.055, 0.45 + (0.4 * i) / notes);
        at += 0.12 - (0.08 * i) / notes;
      }
    } else {
      // A finch down by the houses: a few clear tones and a flourish.
      for (const [from, to, seconds] of [[2350, 2500, 0.13], [2950, 2800, 0.11], [2350, 2450, 0.12], [3300, 3900, 0.07], [3800, 2700, 0.16]]) {
        last = note([from, to], seconds, 0.8);
        at += between(0.03, 0.07);
      }
    }
    release(last!, spot);
    return at;
  }
  function chirp(at: number) {
    const spot = place(pick([-0.8, -0.5, 0.6, 0.85]), 0.95);
    const voice = ctx.createOscillator();
    voice.frequency.value = between(4100, 4700);
    const wings = gain(0, spot);
    voice.connect(wings);
    voice.start(at);
    const volume = between(0.003, 0.006) * levels.crickets;
    for (let i = 5 + Math.floor(Math.random() * 12); i > 0; i--) {
      for (let beat = 0; beat < 4; beat++) {
        wings.gain.setValueAtTime(0, at);
        wings.gain.linearRampToValueAtTime(volume, at + 0.007);
        wings.gain.linearRampToValueAtTime(0, at + 0.018);
        at += 0.024;
      }
      at += between(0.2, 0.26);
    }
    voice.stop(at);
    release(voice, spot);
    return at;
  }
  function toll(at: number) {
    const spot = place(-0.35, 0);
    const air = filter('lowpass', 1300, 0.4, spot);
    let last: OscillatorNode;
    for (let i = 5 + Math.floor(Math.random() * 4); i > 0; i--) {
      last = strike(air, at, churchBell, 392, 0.008 * between(0.85, 1) * levels.church);
      at += between(2.05, 2.15);
    }
    release(last!, spot);
    return at;
  }

  const voices = [
    { level: levels.water, play: ripple, next: 1, pause: [1.5, 5] },
    { level: levels.cowbells, play: graze, next: 1.8, pause: [2, 7.5] },
    { level: levels.birds, play: sing, next: 4, pause: [6, 17] },
    { level: levels.crickets, play: chirp, next: 7, pause: [4, 14] },
    { level: levels.church, play: toll, next: 24, pause: [60, 110] },
  ].filter((voice) => voice.level > 0);
  voices.forEach((voice) => { voice.next += began; });

  /** Plans everything that starts before this moment. Call it again and again, a little ahead of time. */
  return function plan(until: number) {
    for (const voice of voices) {
      while (voice.next < until) {
        const end = voice.play(Math.max(voice.next, ctx.currentTime + 0.02));
        voice.next = end + between(voice.pause[0], voice.pause[1]);
      }
    }
  };
}
