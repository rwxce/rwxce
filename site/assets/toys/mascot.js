// 002 Mascot Studio: springs, moods and stretching.
import { cl, spring, calm } from '../maths.js';

const LIMB = 'fill="none" stroke="var(--mc)" stroke-linecap="round" stroke-linejoin="round" stroke-width="38"';
const HEART = 'M11 19S1 12.6 1 6.4A5 5 0 0 1 11 4a5 5 0 0 1 10 2.4C21 12.6 11 19 11 19Z';
const eye = (x) =>
  `<g data-eye transform="translate(${x} 232)"><g data-lid><rect x="-46" y="-80" width="92" height="160" rx="46" fill="#16181C"/><circle data-pup cx="12" cy="-34" r="17" fill="#FFFFFF"/></g><g data-love transform="scale(0)"><path d="${HEART}" transform="scale(6.4) translate(-11 -11)" fill="#FF3B5C"/></g></g>`;
const palm = (x, r) =>
  `<g data-palm transform="translate(${x} 445) rotate(${r})"><circle cx="8" r="28" fill="var(--mc)" class="mcf"/><circle cx="4" cy="-27" r="12" fill="var(--mc)" class="mcf"/></g>`;

export const html = (t) => `<div class="in">
<p class="m-hint">${t.hint}</p>
<i class="foot" style="left:30%"></i><i class="foot" style="left:53.8%"></i>
<svg viewBox="0 0 640 560" aria-hidden="true" class="limbs"><path data-arm ${LIMB} d="M124 341 Q76 359 53 384 Q43 411 58 445"/><path data-arm ${LIMB} d="M516 341 Q564 359 587 384 Q597 411 582 445"/></svg>
<button class="m-face" data-face type="button" aria-label="${t.face}"><span class="m-body" data-body><svg viewBox="83 80 474 476" aria-hidden="true"><g data-fg><ellipse data-cheek cx="118" cy="340" rx="46" ry="26" fill="#FF6F5E"/><ellipse data-cheek cx="522" cy="340" rx="46" ry="26" fill="#FF6F5E"/>${eye(210)}${eye(430)}<path data-mouth d="M240 366 Q320 420 400 366 Q320 420 240 366 Z" fill="#FF6F5E" stroke="#16181C" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/></g></svg></span></button>
<svg viewBox="0 0 640 560" aria-hidden="true" class="limbs"><path data-fore ${LIMB} d="M53 384 Q43 411 58 445"/><path data-fore ${LIMB} d="M587 384 Q597 411 582 445"/>${palm(58, 80)}${palm(582, 100)}</svg></div>`;

export const mount = (card, { $, $$, on, at, ptr }) => {
  const face = $('[data-face]'),
    fg = $('[data-fg]'),
    eyes = $$('[data-eye]'),
    lids = $$('[data-lid]'),
    loves = $$('[data-love]'),
    pups = $$('[data-pup]'),
    mouth = $('[data-mouth]'),
    cheeks = $$('[data-cheek]'),
    arms = $$('[data-arm]'),
    fores = $$('[data-fore]'),
    palms = $$('[data-palm]'),
    hands = [
      { x: 58, y: 445, ex: 28, ey: 377 },
      { x: 582, y: 445, ex: 612, ey: 377 },
    ],
    body = $('[data-body]');
  const MOOD = [
    { w: 80, c: 54, o: 0, l: 1, r: 1, h: 0, k: 1, bg: '#3ED3BE' },
    { w: 98, c: 16, o: 150, l: 0.13, r: 0.13, h: 0, k: 1.25, bg: '#FFD84D' },
    { w: 32, c: -52, o: 118, l: 1.16, r: 1.16, h: 0, k: 0.7, bg: '#8FD0FF' },
    { w: 84, c: 66, o: 0, l: 1.04, r: 0.1, h: 0, k: 1.2, bg: '#C8F53C' },
    { w: 88, c: 30, o: 104, l: 0, r: 0, h: 1, k: 1.5, bg: '#FFB3CB' },
  ];
  const F = { x: 0, y: 0, px: 0, py: 0, sx: 1, sy: 1, arm: 0, w: 80, c: 54, o: 0, l: 1, r: 1, h: 0, k: 1, mood: 0, next: 1, t: -1e9, blink: 0, drag: null, wake: 0 };
  on(face, 'pointerdown', (e) => {
    try {
      face.setPointerCapture(e.pointerId);
    } catch (_) {}
    F.drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    face.style.cursor = 'grabbing';
  });
  on(face, 'pointermove', (e) => {
    if (F.drag) {
      F.drag.dx = e.clientX - F.drag.x;
      F.drag.dy = e.clientY - F.drag.y;
    }
  });
  const mood = () => {
    F.mood = F.next;
    F.next = (F.next % 4) + 1;
    F.t = performance.now();
    if (!calm()) F.vsy = -3.4;
  };
  const letgo = () => {
    if (!F.drag) return;
    const d = Math.hypot(F.drag.dx, F.drag.dy);
    F.drag = null;
    face.style.cursor = 'grab';
    if (d < 8) mood();
    else {
      F.mood = 2;
      F.t = performance.now() - 1500;
    }
  };
  on(face, 'pointerup', letgo);
  on(face, 'pointercancel', letgo);
  on(face, 'click', (e) => {
    if (e.detail === 0) mood();
  });
  const enter = () => {
    F.mood = 0;
    F.next = 1;
    F.wake = performance.now();
    if (!calm()) {
      F.y = 0;
      F.sy = 0.55;
      F.vsy = 0;
      F.sx = 1.25;
      F.l = F.r = 0.06;
    }
  };
  const step = (now, dt, inn, sc, card) => {
    const p = at(face, sc),
      W = face.clientWidth,
      H = face.clientHeight,
      idle = !ptr.in || now - ptr.t > 6000,
      sm = Math.min(W / 640, H / 560);
    // The head only goes along; the eyes are what follows you. That way it never touches the edge.
    const ux = calm() ? 0 : idle ? Math.sin(now / 1900) * 0.5 : Math.tanh((p.x - W / 2) / (W * 0.55)),
      uy = calm() ? 0 : idle ? Math.cos(now / 2600) * 0.3 : Math.tanh((p.y - H / 2) / (H * 0.55));
    if (F.mood && now - F.t > 2600) F.mood = 0;
    const m = MOOD[F.mood],
      d = F.drag,
      big = d ? cl(Math.hypot(d.dx, d.dy) / sc / 260) : 0;
    const gx = d ? Math.tanh(d.dx / sc / 220) * 78 : ux * 20,
      gy = d ? Math.tanh(d.dy / sc / 220) * 66 : uy * 13,
      z = d ? 1 : 0.34,
      w = d ? 12 : 9;
    spring(F, 'x', gx, w, F.y > 60 ? 0.8 : z, dt);
    spring(F, 'y', gy, w, F.y > 60 ? 0.8 : z, dt);
    spring(F, 'sx', 1 + (d ? Math.abs(Math.tanh(d.dx / sc / 260)) * 0.22 - Math.abs(Math.tanh(d.dy / sc / 260)) * 0.1 : 0), 13, d ? 1 : 0.22, dt);
    spring(F, 'sy', 1 + (d ? Math.abs(Math.tanh(d.dy / sc / 260)) * 0.22 - Math.abs(Math.tanh(d.dx / sc / 260)) * 0.1 : 0), 13, d ? 1 : 0.22, dt);
    spring(F, 'px', ux * 17, 7, 1, dt);
    spring(F, 'py', uy * 34, 7, 1, dt);
    if (now > F.blink + 4400) F.blink = now;
    const bl = !calm() && now - F.blink < 140 ? 0.08 : 1,
      wk = now - F.wake < 900 && !calm() ? 0.06 : 1;
    ['w', 'c', 'o', 'h', 'k'].forEach((q) => spring(F, q, q === 'o' && d ? 60 + big * 70 : m[q], 11, 0.8, dt));
    spring(F, 'l', m.l * bl * wk, bl < 1 ? 40 : 14, 0.9, dt);
    spring(F, 'r', m.r * bl * wk, bl < 1 ? 40 : 14, 0.9, dt);
    const sy = cl(F.sy, 0.7, 1.35),
      sx = cl(F.sx, 0.7, 1.35);
    fg.setAttribute('transform', 'translate(' + (320 + F.x * 0.5).toFixed(2) + ' ' + (290 + F.y * 0.5).toFixed(2) + ') scale(.64) translate(-320 -318)');
    const lean = F.x / 78,
      up = F.y / 66,
      q = 'px';
    body.style.transform =
      'translate(' +
      (F.x * 0.55).toFixed(1) +
      q +
      ',0) skewX(' +
      (-lean * 9).toFixed(2) +
      'deg) scale(' +
      (sx * (1 + Math.max(0, up) * 0.13)).toFixed(4) +
      ',' +
      (sy * (1 - up * 0.17) * (1 + (calm() ? 0 : Math.sin(now / 900) * 0.012))).toFixed(4) +
      ')';
    body.style.borderRadius =
      '50% 50% ' + (40 + up * 6).toFixed(1) + '% ' + (40 + up * 6).toFixed(1) + '% / ' + (58 - lean * 6).toFixed(1) + '% ' + (58 + lean * 6).toFixed(1) + '% 40% 40%';
    const tk = Math.tan((-lean * 9 * Math.PI) / 180),
      bx = sx * (1 + Math.max(0, up) * 0.13),
      by = sy * (1 - up * 0.17),
      at2 = (x, y) => {
        const X = x * bx,
          Y = y * by;
        return [320 + X + tk * Y + F.x * 0.55, 537 + Y];
      };
    const wv = calm() ? 0 : Math.sin(now / 95),
      sl = calm() ? 0 : Math.sin(now / 1000),
      M = d ? 5 : F.mood;
    [0, 1].forEach((i) => {
      const g = i ? 1 : -1,
        sh = at2(g * 196, -196),
        P = [
          [262, -92 + sl * 5, 292, -160],
          [292 + wv * 13, -352, 308, -236],
          [104, -196, 268, -120],
          i ? [288 + wv * 16, -340, 306, -232] : [226, -120, 300, -150],
          [40, -118, 262, -86],
          [296, -262 + sl * 4, 262, -206],
        ][M],
        h0 = at2(g * P[0], P[1]),
        e0 = at2(g * P[2], P[3]),
        h = hands[i];
      spring(h, 'x', h0[0], 10, 0.42, dt);
      spring(h, 'y', h0[1], 10, 0.42, dt);
      spring(h, 'ex', e0[0], 12, 0.6, dt);
      spring(h, 'ey', e0[1], 12, 0.6, dt);
      const m1 = [(sh[0] + h.ex) / 2, (sh[1] + h.ey) / 2],
        m2 = [(h.ex + h.x) / 2, (h.ey + h.y) / 2],
        mm = [(m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2],
        f = (v) => v.map((n) => n.toFixed(1)).join(' ');
      arms[i].setAttribute('d', 'M' + f(sh) + ' Q' + f(m1) + ' ' + f(mm) + ' Q' + f(m2) + ' ' + f([h.x, h.y]));
      fores[i].setAttribute('d', 'M' + f(mm) + ' Q' + f(m2) + ' ' + f([h.x, h.y]));
      const an = (Math.atan2(h.y - m2[1], h.x - m2[0]) * 180) / Math.PI;
      palms[i].setAttribute('transform', 'translate(' + f([h.x, h.y]) + ') rotate(' + an.toFixed(1) + ') scale(1 ' + (i ? -1 : 1) + ')');
    });
    eyes.forEach((e, i) => {
      const n = Math.max(0.02, i ? F.r : F.l);
      e.setAttribute('transform', 'translate(' + ((i ? 430 : 210) + F.px * 0.7).toFixed(1) + ' ' + (232 + F.py * 0.25).toFixed(1) + ')');
      lids[i].setAttribute('transform', 'scale(' + (1 + (1 - Math.min(1, n)) * 0.12).toFixed(3) + ' ' + n.toFixed(3) + ')');
      lids[i].style.opacity = F.h > 0.5 ? 0 : 1;
      loves[i].setAttribute('transform', 'scale(' + (Math.max(0, F.h) * (1 + Math.sin(now / 160) * 0.06 * F.h)).toFixed(3) + ')');
      pups[i].setAttribute('cx', (6 + F.px).toFixed(1));
      pups[i].setAttribute('cy', (-24 + F.py).toFixed(1));
    });
    const x = 320 + F.px * 0.9,
      y = 372 + F.py * 0.2 - F.o * 0.14;
    mouth.setAttribute(
      'd',
      'M' +
        (x - F.w).toFixed(1) +
        ' ' +
        y.toFixed(1) +
        ' Q' +
        x.toFixed(1) +
        ' ' +
        (y + F.c * 1.5).toFixed(1) +
        ' ' +
        (x + F.w).toFixed(1) +
        ' ' +
        y.toFixed(1) +
        ' Q' +
        x.toFixed(1) +
        ' ' +
        (y + F.c * 1.5 + Math.max(0, F.o) * 1.35).toFixed(1) +
        ' ' +
        (x - F.w).toFixed(1) +
        ' ' +
        y.toFixed(1) +
        ' Z',
    );
    cheeks.forEach((c, i) => {
      c.setAttribute('transform', 'translate(' + (i ? 522 : 118) + ' 340) scale(' + F.k.toFixed(3) + ') translate(' + (i ? -522 : -118) + ' -340)');
    });
    card.style.setProperty('--mc', m.bg);
  };

  return { enter, step };
};
