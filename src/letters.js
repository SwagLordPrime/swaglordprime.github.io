// ── the letters: one block alphabet, every edge on the grid, whose middle bars slide like faders ──
// All of it in whole pixels of the art. w, h: the box. s: stem. b: bar. m: where the middle bar sits, 0 top to 1 bottom.
const bend = (r) => Array.from({ length: r }, (_, i) => r - Math.round(Math.sqrt(r * r - (r - i - 0.5) ** 2))).filter((n) => n > 0); // a round corner as steps: how far in each row starts
const rr = (x, y, w, h, a = 0, b = 0, c = 0, d = 0) => {
  if (w < 1 || h < 1) return ''; const k = Math.min(w, h), [A, B, C, D] = [a, b, c, d].map((r) => bend(Math.min(r, k))), X = x + w, Y = y + h;
  let p = `M${x + (A[0] ?? 0)} ${y}H${X - (B[0] ?? 0)}`; B.forEach((_, i) => { p += `V${y + i + 1}H${X - (B[i + 1] ?? 0)}`; }); p += `V${Y - C.length}`;
  for (let i = C.length; i--;) p += `H${X - C[i]}V${Y - i}`; p += `H${x + (D[0] ?? 0)}`; D.forEach((_, i) => { p += `V${Y - i - 1}H${x + (D[i + 1] ?? 0)}`; }); p += `V${y + A.length}`;
  for (let i = A.length; i--;) p += `H${x + A[i]}V${y + i}`; return p + 'Z';
};
// the stem and the bar that suit a box, in whole pixels; the stem stands in the middle, so it is odd or even with the box
const weigh = (w, h) => { let s = Math.round(clamp(w * 0.28, 2, h * 0.26)); s += (w - s) % 2; return [s, Math.round(clamp(h * 0.09, Math.min(s * 0.8, h * 0.17), Math.max(s, h * 0.12)))]; };
function glyph(ch, w, h, s, b, m = 0.5) {
  const r = Math.min(s, b); let t = Math.max(2, Math.round(s * 0.6)); t -= (w - t) % 2; const thin = Math.min(s, Math.floor((w - t) / 2) - Math.max(2, Math.round(w * 0.11))), in3 = (w - t) / 2; // M and W stand on three legs: the middle one is thinner, and there is always air between them
  const my = Math.round(clamp(m * h - b / 2, b * 1.5, h - b * 2.5)), mid = (w - s) / 2, end = Math.round(b * 1.8), k = Math.round((m - 0.5) * b * 0.9);
  const L = (a = 0, d = 0) => rr(0, 0, s, h, a, 0, 0, d), T = (a = 0, c = 0, t = b) => rr(0, 0, w, t, a, c, 0, 0), B = (c = 0, d = 0, t = b) => rr(0, h - t, w, t, 0, 0, c, d);
  switch (ch) {
    case 'S': { const gap = Math.round(h * 0.13), e = Math.round(b * 1.45), y = Math.round(clamp(m * h - b / 2, e + gap, h - e - gap - b)); return T(r, r) + rr(0, 0, s, y + b, r, 0, 0, r) + rr(0, y, w, b, 0, r, 0, r) + rr(w - s, y, s, h - y, 0, r, r, 0) + B(r, r) + rr(w - s, 0, s, e, 0, r, 0, 0) + rr(0, h - e, s, e, 0, 0, 0, r); }
    case 'W': return rr(0, 0, thin, h, 0, 0, 0, r) + rr(w - thin, 0, thin, h, 0, 0, r, 0) + B(r, r) + rr(in3, my, t, h - my);
    case 'A': return L(r, 0) + rr(w - s, 0, s, h, 0, r, 0, 0) + T(r, r) + rr(0, my, w, b);
    case 'G': { const x = Math.round(w * 0.5), y = Math.round(clamp(my, end + h * 0.18, h - b * 2.2)); return L(r, r) + T(r, r) + B(r, r) + rr(w - s, y, s, h - y, 0, 0, r, 0) + rr(x, y, w - x, b) + rr(w - s, 0, s, end, 0, r, 0, 0); }
    case 'L': { const x = Math.round(s * 0.8); return L(0, r) + B(0, r, b - k) + rr(w - x, h - end + k * 2, x, end - k * 2); }
    case 'O': return L(r, r) + rr(w - s, 0, s, h, 0, r, r, 0) + T(r, r, b + k) + B(r, r, b - k);
    case 'R': { const bite = my + b + Math.round(Math.min(b * 0.5, s * 0.8)), x = Math.round(s * 0.45); return L() + T(0, r) + rr(w - s, 0, s, my + b, 0, r, r, 0) + rr(0, my, w, b, 0, 0, r, 0) + rr(w - s, my, x, h - my) + rr(w - s, bite, s, h - bite, 0, r, 0, 0); }
    case 'D': { const R = Math.min(s, h >> 1, Math.round(Math.min(w * 0.5, r * 1.7))); return L() + rr(0, 0, w - R, b + k) + rr(0, h - b + k, w - R, b - k) + rr(w - s, 0, s, h, 0, R, R, 0); } // the bars end where the curve begins, or their corners would stick out of it
    case 'P': return L() + T(0, r) + rr(w - s, 0, s, my + b, 0, r, r, 0) + rr(0, my, w, b, 0, 0, r, 0);
    case 'I': return rr(mid, 0, s, h) + T(0, 0, b + k) + B(0, 0, b - k);
    case 'M': return rr(0, 0, thin, h, r, 0, 0, 0) + rr(w - thin, 0, thin, h, 0, r, 0, 0) + T(r, r) + rr(in3, 0, t, my + b);
    case 'N': { const n = w - s, y = (i) => Math.round(i * h / (n + 1)); let p = L() + rr(n, 0, s, h); for (let i = 0; i <= n; i++) p += rr(i, y(i), s, y(i + 1) - y(i)); return p; } // the slope goes down in stairs
    case 'E': return L() + T() + B() + rr(0, my, Math.round(w * 0.86), b);
  }
  return '';
}
