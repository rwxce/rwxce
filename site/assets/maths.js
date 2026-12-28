// Small maths helpers shared by the scene and the toys.
const mq = matchMedia('(prefers-reduced-motion: reduce)');
/** True while the visitor asks for less motion. */
export const calm = () => mq.matches;

export const mix = (a, b, t) => a + (b - a) * t;
export const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (t) => {
  t = cl(t);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const outX = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * cl(t)));
export const back = (t) => {
  t = cl(t) - 1;
  return 1 + 2.2 * t * t * t + 1.2 * t * t;
};
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const mixc = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
export const css = (c) => 'rgb(' + c.map((v) => Math.round(v * 255)).join(',') + ')';
export const pad = (n) => ('00' + n).slice(-3);

// Damped spring: x goes to `goal` without bouncing (z = 1) or with a bounce (z < 1).
export const spring = (o, k, goal, w, z, dt) => {
  if (calm()) {
    o[k] = goal;
    o['v' + k] = 0;
    return;
  }
  const n = Math.max(1, Math.ceil((dt * w) / 0.35)),
    h = dt / n;
  let v = o['v' + k] || 0,
    x = o[k];
  for (let i = 0; i < n; i++) {
    v += ((goal - x) * w * w - 2 * z * w * v) * h;
    x += v * h;
  }
  o['v' + k] = v;
  o[k] = x;
};
