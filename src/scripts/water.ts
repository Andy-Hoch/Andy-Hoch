/** Lets the lake in the background picture move. A shader gently shifts the pixels of the picture. */
import { waterTop } from '../scene';

const vertex = `#version 300 es
in vec2 corner; out vec2 at;
void main() { at = vec2(corner.x, 1.0 - corner.y) ; gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0); }`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D picture, mask;
uniform float time, top;
in vec2 at; out vec4 color;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  float water = texture(mask, at).r;
  if (water < 0.01) { color = vec4(0); return; }
  // Waves get smaller and denser towards the far shore.
  float near = at.y;
  float depth = 1.0 / (near + 0.16);
  vec2 plane = vec2((at.x - 0.6) * depth * 26.0, depth * 34.0);
  float a = noise(plane + vec2(time * 0.35, time * 0.9));
  float b = noise(plane * 2.1 + vec2(-time * 0.5, time * 1.3));
  float swell = (a + b * 0.6) / 1.6 - 0.5;

  vec2 shift = vec2(swell * 0.0016, swell * 0.016) * (0.25 + near);
  vec2 from = clamp(at + shift, 0.0, 1.0);
  // Never pull shore or flowers into the lake.
  from = mix(at, from, smoothstep(0.5, 1.0, texture(mask, from).r));
  vec3 c = texture(picture, vec2(from.x, top + from.y * (1.0 - top))).rgb;

  c *= 1.0 + swell * 0.2 * (0.4 + near);
  c += vec3(1.0, 0.98, 0.9) * smoothstep(0.3, 0.44, swell) * 0.16;
  color = vec4(c * water, water);
}`;

export function startWater(world: HTMLElement, canvas: HTMLCanvasElement) {
  const picture = world.querySelector('img')!;
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
  if (!gl) return;

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Water shader failed', gl.getProgramInfoLog(program));
    return;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1f(gl.getUniformLocation(program, 'top'), waterTop);
  const clock = gl.getUniformLocation(program, 'time');

  ['picture', 'mask'].forEach((name, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  });
  const upload = (unit: number, image: HTMLImageElement) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  };

  let frame = 0;
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const scale = Math.min(devicePixelRatio, 1.5);
    const width = Math.round(canvas.clientWidth * scale);
    const rows = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== width || canvas.height !== rows) {
      canvas.width = width;
      canvas.height = rows;
      gl!.viewport(0, 0, width, rows);
    }
    gl!.uniform1f(clock, (now / 1000) % 3600);
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  function toggle() {
    cancelAnimationFrame(frame);
    canvas.hidden = still.matches;
    if (!still.matches) frame = requestAnimationFrame(draw);
  }

  const mask = new Image();
  mask.src = canvas.dataset.mask!;
  Promise.all([mask.decode(), picture.decode()]).then(() => {
    upload(1, mask);
    upload(0, picture);
    // The browser may load a larger version after the window grows.
    picture.addEventListener('load', () => upload(0, picture));
    still.addEventListener('change', toggle);
    canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(frame); canvas.hidden = true; });
    toggle();
  }, () => { /* Without the images the picture simply stays still. */ });
}
