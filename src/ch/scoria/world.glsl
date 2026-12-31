// What shows behind the S on the opening: cooled plates, the fire breathing in the seams. Three tones.
vec3 world(vec2 p, vec2 uv) {
  vec2 q = floor(pix()) / 11.0, i = floor(q), f = fract(q); float a = 9.0, b = 9.0; vec2 who = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), d2 = g + 0.12 + 0.76 * hash2(i + g) - f; float d = length(d2); if (d < a) { b = a; a = d; who = i + g; } else if (d < b) b = d;
  }
  float hot = 0.5 + 0.5 * sin(uT * 0.7 + 6.283 * hash(floor(who / 3.0)));
  if (b - a < 0.09) return mix(vec3(0.722, 0.224, 0.059), vec3(1.0, 0.353, 0.122), step(0.5, hot));
  return hash(who) > 0.62 ? vec3(0.204, 0.114, 0.090) : vec3(0.141, 0.075, 0.059);
}
