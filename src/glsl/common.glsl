// Shared by every moving background. A world file adds one function:
//   vec3 world(vec2 p, vec2 uv)
//     uv  0..1 across the screen, y grows DOWN like the page
//     p   the same point, centred, with the short side of the screen = 1 (y grows down)
//   and returns the colour. Keep it cheap: it runs for every pixel of a phone screen.
precision highp float;
uniform vec2 uR;      // this picture's size in its own pixels
uniform float uT;     // seconds
varying vec2 vUv;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash2(vec2 p) { float n = hash(p); return vec2(n, hash(p + n + 17.13)); }
vec2 pix() { return vUv * uR; }
