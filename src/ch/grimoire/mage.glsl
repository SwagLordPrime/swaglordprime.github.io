#version 300 es
// The mage of GRIMOIRE as solid shapes (signed distances), one unit = one dot of the site. photo.cjs photographs him, pix.py turns the photographs into pixels.
precision highp float; precision highp int;
uniform vec2 uRes, uAt; uniform float uSS, uFlip, uSway; uniform int uWhat, uOut, uPose; // what: 1 body, 2 his left arm on screen, 3 the right one, 4 the book
out vec4 o;
const float PI = 3.14159265;
// what a point belongs to: x distance, y material, z part (an outline runs between parts)
const float ROBE = 1., CLOTH = 2., GOLD = 3., BONE = 4., VOID = 5., GEM = 6., PAGE = 7., LEATHER = 8., LINING = 9., STEEL = 10.;
vec3 U(vec3 a, vec3 b) { return a.x < b.x ? a : b; }
float smin(float a, float b, float k) { float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float ell(vec3 p, vec3 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.) / k1; }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float cone(vec3 p, vec3 a, vec3 b, float r1, float r2) { // a rounded cone from a to b
  vec3 ba = b - a; float l2 = dot(ba, ba), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1. / l2; vec3 pa = p - a; float y = dot(pa, ba), z = y - l2; vec3 q = pa * l2 - ba * y; float x2 = dot(q, q), y2 = y * y * l2, z2 = z * z * l2, k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2; if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1; return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1; }
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

vec3 hat(vec3 p) {
  vec3 q = p; q.xy = rot(-.06) * q.xy; { float up = smoothstep(20., 52., q.y); q.x += uSway * 2.4 * up; q.y += uSway * 1.1 * up * smoothstep(4., 24., q.x); }   // the tip follows late
  float a = atan(q.x, q.z), r = length(q.xz * vec2(1., 1.22));
  // the brim: wide, tired, lower at the sides and over the eyes
  float droop = 12.2 - .0075 * q.x * q.x - .009 * max(q.z, 0.) * max(q.z, 0.) + 1.3 * sin(a * 3. + .8) * smoothstep(12., 32., r), th = mix(2.1, 1.1, smoothstep(10., 34., r));
  float brim = max(abs(q.y - droop) - th, r - 34.) * .72; vec3 d = vec3(brim, r > 31.6 ? GOLD : ROBE, 1.);
  // the cone: four bones, bent over at the end
  float c = cone(q, vec3(0., 10., -1.), vec3(-.5, 24., -2.), 17.4, 12.6); c = smin(c, cone(q, vec3(-.5, 24., -2.), vec3(2.5, 38., -3.), 12.2, 7.6), 4.); c = smin(c, cone(q, vec3(2.5, 38., -3.), vec3(11., 49., -3.), 7.4, 4.), 3.); c = smin(c, cone(q, vec3(11., 49., -3.), vec3(24., 49.5, -2.), 4., .9), 3.);
  c += .75 * sin(q.y * .62 + q.x * .16 + 1.2) * smoothstep(15., 24., q.y) + .35 * sin(q.y * 1.3 - q.x * .3);
  d = U(d, vec3(c * .8, ROBE, 2.));
  // the band, its stone and the two studs beside it
  float band = max(c - 1.5, abs(q.y - 17.2 + .004 * q.x * q.x) - 3.); d = U(d, vec3(band * .8, abs(q.y - 17.2 + .004 * q.x * q.x) > 1.9 ? GOLD : CLOTH, 3.));
  d = U(d, vec3(ell(q - vec3(0., 17.6, 17.4), vec3(4.3, 5.2, 2.6)), GOLD, 4.)); d = U(d, vec3(ell(q - vec3(0., 17.6, 19.), vec3(2.7, 3.6, 2.4)), GEM, 5.));
  return d; }

vec3 body(vec3 p) {
  vec3 d = hat(p), q = p; float s = sign(p.x), ax = abs(p.x); vec3 m = vec3(ax, p.yz);
  d = U(d, vec3(ell(p - vec3(0., -3., 0.), vec3(15.5, 14.5, 13.)), VOID, 6.));                                                     // his face: nobody has seen it
  // the scarf, wound twice
  float w = .5 * sin(atan(p.x, p.z) * 5. + p.y * .8);
  d = U(d, vec3((ell(p - vec3(1., -14.6, 1.), vec3(17.6, 5.2, 15.)) + w) * .8, CLOTH, 7.)); d = U(d, vec3((ell(p - vec3(-1., -20., 1.), vec3(20., 5.4, 16.)) - w) * .8, CLOTH, 8.));
  // the collar: two high wings behind his head
  vec3 k = m - vec3(20., -8., -7.); k.xy = rot(.42) * k.xy; k.xz = rot(-.5) * k.xz; float wing = max(box(k, vec3(10. , 19., 1.3), 1.), dot(k.xy - vec2(-2., 18.), normalize(vec2(-.62, .8)))); wing = max(wing, dot(k.xy - vec2(9., 0.), normalize(vec2(1., -.12))));
  float edge = max(dot(k.xy - vec2(-2., 18.), normalize(vec2(-.62, .8))), dot(k.xy - vec2(9., 0.), normalize(vec2(1., -.12)))); d = U(d, vec3(wing * .9, edge > -2. ? GOLD : LINING, 9.));
  // shoulders: three plates over each other, a spike on the first
  for (int i = 0; i < 3; i++) { float f = float(i); vec3 c = vec3(23. + 6.4 * f, -24.5 - 5.2 * f, 1.), r = vec3(15.5 - 1.3 * f, 9.6 - .5 * f, 14.5 - f), v = m - c; v.xy = rot(.38 + .14 * f) * v.xy; float e = ell(v, r); e = max(e, -(v.y + 3.6)); d = U(d, vec3(e * .9, v.y < -1.7 ? GOLD : STEEL, 10. + f)); }
  d = U(d, vec3(cone(m, vec3(27., -17., 2.), vec3(36.5, -3., 0.), 3.4, .5), GOLD, 13.)); d = U(d, vec3(cone(m, vec3(35.5, -23., 2.), vec3(45., -13.5, 1.), 2.8, .5), GOLD, 14.));
  // the robe: a bell with deep folds, and the panel down its front
  float h = clamp((-20. - p.y) / 100., 0., 1.4), a = atan(p.x, p.z * 1.5); vec2 rr = mix(vec2(23., 16.), vec2(50., 30.), h); float fold = (1.1 + 3. * h) * cos(a * 11. + .7 * sin(p.y * .05)) + (.3 + h) * cos(a * 23. + 1.);
  float bell = (length(p.xz / rr) - 1.) * min(rr.x, rr.y) - fold * .55; bell = smax(bell, p.y + 19., 3.); d = U(d, vec3(bell * .62, ROBE, 15.));
  float pw = 8.6 + 5. * h, front = max(max(abs(p.x) - pw, p.y + 22.), max(-p.z, bell - 1.5)); d = U(d, vec3(front * .62, abs(p.x) > pw - 1.7 ? GOLD : CLOTH, 16.));
  // the lock that holds it all shut
  vec3 l = p - vec3(0., -27.5, 17.5); d = U(d, vec3(box(l, vec3(5.6, 5., 1.8), 1.2), GOLD, 17.)); float sh = max(abs(length(l.xy - vec2(0., 5.)) - 3.9) - 1.1, abs(l.z) - 1.1); d = U(d, vec3(max(sh, -(l.y - 4.)), GOLD, 18.));
  d = U(d, vec3(max(min(length(l.xy - vec2(0., .9)) - 1.5, box(l - vec3(0., -1.4, 0.), vec3(.85, 1.9, 9.), .1)), abs(l.z - 2.) - .5), GEM, 19.));
  // the cape behind him
  float ch = clamp((-18. - p.y) / 100., 0., 1.3); vec2 cr = vec2(37. + 27. * ch, 12.); float cf = (1. + 2.4 * ch) * sin(p.x * .28 + sin(p.y * .04) + uSway * ch * 2.); float cape = max(abs(p.z + 15. + .006 * p.x * p.x - cf) - 1.6, abs(p.x + uSway * 3. * ch) - cr.x); cape = max(cape, p.y + 17. + .012 * p.x * p.x); d = U(d, vec3(cape * .55, p.z > -15. - .006 * p.x * p.x + cf ? LINING : ROBE, 20.));
  return d; }

// an arm. Three poses: holding a flame, raised, and thrown forward at the page
vec3 arm(vec3 p, float side) {
  p.x *= side; vec3 sh, el, wr, up, out_; // up: where the hand points. out_: where its fingers fan out to
  if (uPose == 0) { sh = vec3(33., -31., 2.); el = vec3(46., -50., 9.); wr = vec3(53., -30., 19.); up = normalize(vec3(.10, 1., .10)); out_ = vec3(1., 0., 0.); }
  else if (uPose == 1) { sh = vec3(33., -30., 2.); el = vec3(50., -34., 5.); wr = vec3(55., -10., 10.); up = normalize(vec3(-.12, 1., .12)); out_ = vec3(1., 0., 0.); }
  else { sh = vec3(33., -31., 2.); el = vec3(41., -40., 20.); wr = vec3(31., -47., 40.); up = normalize(vec3(-.30, -.55, .78)); out_ = normalize(vec3(.95, -.25, .2)); }
  vec3 f = normalize(wr - el), n = normalize(cross(out_, up)), t = cross(up, n);
  float s = cone(p, sh, el, 9.5, 8.6); s = smin(s, cone(p, el, wr - f * 1., 8.4, 11.), 5.); vec3 hang = uPose == 2 ? vec3(6., -17., -6.) : vec3(1.5, -27., -5.); s = smin(s, cone(p, wr - f * 5., wr - f * 6. + hang, 9., 2.2), 6.);
  float along = dot(p - wr, f), wrk = .6 * sin(along * .9 + p.x * .35) * smoothstep(2., -4., along); s += wrk; float mouth = length((p - wr) - f * along); float cuff = max(abs(along - 1.) - 2.1, mouth - 12.);
  vec3 d = vec3(s * .75, ROBE, 1.); d = U(d, vec3(max(cuff, -(mouth - 8.5)) * .8, GOLD, 2.)); d = U(d, vec3(max(abs(along - .8) - 1.5, mouth - 9.), VOID, 3.));
  // the hand: a wrist, a palm, four long fingers of three bones and a thumb
  vec3 c = wr + up * 8.5; d = U(d, vec3(cone(p, wr, c - up * 3., 3., 3.3), BONE, 4.)); vec3 q = p - c; q = vec3(dot(q, t), dot(q, up), dot(q, n)); q.x = -q.x; float palm = ell(q - vec3(0., 0., 0.), vec3(5.6, 5.6, 2.9)); d = U(d, vec3(palm, BONE, 4.));
  float spread = uPose == 2 ? 1.25 : 1.;
  for (int i = 0; i < 4; i++) { float k = float(i) - 1.5, ln = i == 1 || i == 2 ? 1.12 : i == 0 ? 1. : .86; vec3 a = vec3(k * 3., 4., .4), b = a + vec3(k * 1.9 * spread, 6. * ln, 1.6), e = b + vec3(k * .9 * spread, 5. * ln, 3.2 - 1.6 * float(uPose == 2)), g = e + vec3(-k * .7, 4.2 * ln, 1.6); float fi = cone(q, a, b, 1.9, 1.55); fi = min(fi, cone(q, b, e, 1.65, 1.3)); d = U(d, vec3(fi, BONE, 5. + float(i))); d = U(d, vec3(cone(q, e, g, 1.35, .25), BONE, 5. + float(i))); }
  { vec3 a = vec3(4.6, -1.5, 1.), b = a + vec3(4.4, 3.2, 2.4), e = b + vec3(1.6, 5., 1.4); d = U(d, vec3(min(cone(q, a, b, 2., 1.6), cone(q, b, e, 1.55, .3)), BONE, 9.)); }
  return d; }

// the book, open, leaning towards you. flip: where the turning page is, 0 right .. 1 left, under 0: none turns
float leaf(vec2 p) { return 3.1 * (1. - exp(-abs(p.x) * .34)) * (1. - .0013 * p.x * p.x); }   // how high the paper stands over the spine
vec3 book(vec3 p) {
  p.yz = rot(.86) * p.yz; vec3 q = p.xzy; q.z = -q.z; q = vec3(p.x, p.y, p.z);                  // lying: x across, z towards the reader, y up
  float ax = abs(p.x); vec3 d = vec3(box(p - vec3(0., -1.6 + .02 * ax, 0.), vec3(25., 1., 17.), .8) * .9, LEATHER, 1.);
  vec3 c = vec3(ax, p.y, abs(p.z)) - vec3(22.2, -1.5, 14.2); d = U(d, vec3(max(box(c, vec3(3.4, 1.7, 3.4), .6), -(c.x + c.z + 1.4)), GOLD, 2.));
  float top = leaf(p.xz) + .3; float pages = max(max(p.y - top, -(p.y + .8)), max(ax - 22.6, abs(p.z) - 14.8)); d = U(d, vec3(pages * .7, PAGE, p.x < 0. ? 3. : 4.));
  if (uFlip >= 0.) { float a = PI * uFlip, bend = .9 * sin(a); vec2 v = vec2(p.x, p.y - .6); float r = length(v), g = atan(v.y, v.x) - (a + bend * (r / 22. - .5)); float s = max(max(abs(r * sin(g)) - .55, -cos(g) * 4.), max(r - 22.4, abs(p.z) - 14.4)); d = U(d, vec3(s * .5, PAGE, 5.)); }
  return d; }

vec3 map(vec3 p) { if (uWhat == 1) return body(p); if (uWhat == 2) return arm(p, -1.); if (uWhat == 3) return arm(p, 1.); return book(p); }
vec3 normal(vec3 p) { vec2 e = vec2(.06, 0.); return normalize(vec3(map(p + e.xyy).x - map(p - e.xyy).x, map(p + e.yxy).x - map(p - e.yxy).x, map(p + e.yyx).x - map(p - e.yyx).x)); }

void main() {
  vec2 xy = uAt + vec2(gl_FragCoord.x, gl_FragCoord.y - uRes.y) / uSS;          // uAt: the dot in the upper left corner, y counted upwards
  float tilt = uWhat == 4 ? 0. : .10; vec3 rd = vec3(0., -sin(tilt), -cos(tilt)), ro = vec3(xy.x, xy.y / cos(tilt) , 0.) - rd * 90.; ro.y += 0.;
  float t = 0.; vec3 h; bool hit = false; for (int i = 0; i < 260; i++) { h = map(ro + rd * t); if (h.x < .02) { hit = true; break; } t += h.x; if (t > 200.) break; }
  if (!hit) { o = vec4(0.); return; }
  vec3 p = ro + rd * t, n = normal(p);
  if (uOut == 0) { o = vec4(h.y / 16., h.z / 32., floor(t) / 255., 1.); return; }
  // light. x: the green fire from below and in front, y: cold light from behind (rim), z: a little from the upper left, so that shapes read
  vec3 fire = uWhat == 4 ? vec3(0., 40., 60.) : vec3(0., -44., 46.); vec3 L = fire - p; float dist = length(L); L /= dist; float key = max(dot(n, L), 0.) * (uWhat == 4 ? .9 : 1.55 / (1. + dist * dist * .00055));
  for (float s = -1.; s < 2.; s += 2.) { vec3 F = vec3(s * 54., 2., 22.) - p; float fd = length(F); F /= fd; key += .85 * max(dot(n, F), 0.) / (1. + fd * fd * .0022); }
  float sh = 1.; { float s = 1.2; vec3 q = p + n * .4; for (int i = 0; i < 22; i++) { float g = map(q + L * s).x; sh = min(sh, 9. * g / s); s += clamp(g, .5, 5.); if (s > dist || sh < .02) break; } } key *= mix(.35, 1., clamp(sh, 0., 1.));
  float ao = 0.; for (int i = 1; i <= 4; i++) { float s = float(i) * 1.6; ao += (s - map(p + n * s).x) / exp2(float(i)); } ao = clamp(1. - .55 * ao, 0., 1.);
  float top = max(dot(n, normalize(vec3(-.45, .75, .55))), 0.), rim = pow(clamp(1. - n.z, 0., 1.), 2.2) * smoothstep(-.35, .55, n.y + .35 * abs(n.x));
  o = vec4(clamp(key * .5 * mix(.6, 1., ao), 0., 1.), clamp(rim, 0., 1.), clamp(top * ao, 0., 1.), 1.); }
