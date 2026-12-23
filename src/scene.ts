/**
 * Everything that belongs to the current background picture. All positions are
 * fractions of the picture: 0/0 is its top left corner, 1/1 its bottom right.
 * With a new picture, adjust this file, the mask src/assets/scene-water.png and
 * the positions in src/content/pins/.
 */

/** Which part stays visible when the screen cuts off the edges. */
export const focus = { x: 0.62, y: 0.4 };

/**
 * Top edge of the area covered by scene-water.png, which reaches down to the
 * bottom of the picture. White in the mask is water. No mask file, no waves.
 */
export const waterTop = 1000 / 1280;

/** The way the hikers take: x, y of the feet, body height. An empty list means no hikers. */
export const path: [number, number, number][] = (
  [
    [1380, 3082, 46], [2430, 3074, 46], [2900, 3070, 45], [3700, 3057, 44], [4260, 3053, 43],
    [4660, 3043, 42], [4820, 3011, 41], [4960, 2969, 40], [5090, 2929, 38], [5240, 2889, 37],
    [5370, 2856, 35], [5480, 2822, 34], [5600, 2795, 32], [5665, 2755, 30], [5650, 2718, 28],
    [5590, 2690, 27], [5510, 2655, 25],
  ] as const
).map(([x, y, h]) => [x / 5760, y / 3840, h / 3840]);

/** Buildings in front of the path, as left, top, right, bottom. Hikers pass behind them. */
export const hiding: [number, number, number, number][] = (
  [[3112, 2900, 3468, 3110], [5252, 2830, 5366, 2905]] as const
).map(([l, t, r, b]) => [l / 5760, t / 3840, r / 5760, b / 3840]);

/** The birds stay above this line. 0 means no birds. */
export const skyBottom = 0.42;
