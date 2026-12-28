// 003 Agentic Repo Kit: the repo shrinks into the centre and the specialists come out.
import { cl, mix, ease, spring, calm } from '../maths.js';

const FILES = ['package.json', 'src/api', 'convex/', 'CLAUDE.md', 'README', 'components', '.infisical.json', 'tests', 'auth.ts', 'wrangler.toml'];
const PROVIDERS = ['Convex', 'Infisical', 'Cloudflare', 'Stripe', 'Supabase'];
const BOTS = [
  [
    'plan-reviewer',
    '#8C6BFF',
    '<g transform="translate(94 78) rotate(8)"><rect x="-17" y="-20" width="34" height="42" rx="5" fill="#FFFFFF"/><path d="M-9 -9H9M-9 0H9M-9 9H3" stroke="#16181C" stroke-width="4" stroke-linecap="round"/></g>',
  ],
  [
    'implementer',
    '#FF9A2E',
    '<g transform="translate(97 80) rotate(38)"><rect x="-5" y="-4" width="10" height="36" rx="5" fill="#FFFFFF"/><rect x="-17" y="-20" width="34" height="18" rx="6" fill="#FF6A3D"/></g>',
  ],
  [
    'diff-reviewer',
    '#FF7FA6',
    '<g transform="translate(94 78)"><path d="M10 10L24 24" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/><circle r="16" fill="#CDEBFF" stroke="#FFFFFF" stroke-width="7"/></g>',
  ],
  ['ui-router', '#35A8F0', '<g transform="translate(96 80)"><path d="M-14 -18L18 2L3 6L-3 21Z" fill="#FFFFFF" stroke="#16181C" stroke-width="4" stroke-linejoin="round"/></g>'],
  [
    'specialist',
    '#16B79A',
    '<g transform="translate(94 78)"><path d="M0 -21L18 -12V4C18 15 9 21 0 25C-9 21 -18 15 -18 4V-12Z" fill="#FFFFFF"/><path d="M-8 1L-2 8L9 -6" fill="none" stroke="#16181C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>',
  ],
];
const robot = (c, tool) =>
  `<svg class="r-bot" viewBox="0 0 120 112" aria-hidden="true"><path d="M60 22V8" stroke="${c}" stroke-width="6" stroke-linecap="round"/><circle data-led cx="60" cy="7" r="7" fill="#FFFFFF"/><g fill="${c}"><rect x="2" y="46" width="12" height="26" rx="6"/><rect x="106" y="46" width="12" height="26" rx="6"/><rect x="12" y="20" width="96" height="78" rx="26"/></g><rect x="24" y="36" width="72" height="42" rx="21" fill="#16181C"/><g data-be fill="${c}"><rect x="42" y="47" width="11" height="20" rx="5.5"/><rect x="67" y="47" width="11" height="20" rx="5.5"/></g>${tool}</svg>`;

export const html = (t) => `<div class="in">
<svg class="r-wires" aria-hidden="true">${'<path data-wire fill="none" stroke="#16181C" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/>'.repeat(5)}</svg>
${FILES.map((f) => `<span class="r-chip" data-chip aria-hidden="true">${f}</span>`).join('')}
${BOTS.map(([n, c, tool], i) => `<button class="r-agent" data-bot="${i}" type="button">${i === 4 ? `<svg class="ghosts" viewBox="0 0 120 112" aria-hidden="true" fill="${c}"><rect x="40" y="4" width="96" height="78" rx="26" opacity=".3"/><rect x="26" y="12" width="96" height="78" rx="26" opacity=".5"/></svg>` : ''}${robot(c, tool)}<span class="r-name">${n}</span>${i === 4 ? `<span class="r-prov" aria-hidden="true">${PROVIDERS.map((p, j) => `<span class="pv" data-prov style="transform:translateY(${j ? 110 : 0}%)">${p}</span>`).join('')}</span>` : ''}</button>`).join('')}
<button class="r-hold" data-hold type="button"><svg viewBox="0 0 176 176" aria-hidden="true"><circle data-ring cx="88" cy="88" r="83" fill="none" stroke="#5B45E0" stroke-width="9" stroke-linecap="round" stroke-dasharray="521.5" stroke-dashoffset="521.5"/></svg><span data-hl="0">${t.hold}</span><span data-hl="1" hidden>${t.again}</span></button>
<p class="r-say" role="status">${Object.entries(t.say)
  .map(([k, s]) => `<span data-say="${k}"${k === 'idle' ? '' : ' hidden'}>${s}</span>`)
  .join('')}</p></div>`;

export const mount = (card, { $, $$, on, at }) => {
  const hold = $('[data-hold]'),
    ring = $('[data-ring]'),
    wires = $$('[data-wire]'),
    says = $$('[data-say]'),
    hl = $$('[data-hl]');
  const bots = $$('[data-bot]').map((el, i) => ({ el, i, p: 0, hop: 0, e: el.querySelector('[data-be]'), led: el.querySelector('[data-led]') })),
    chips = $$('[data-chip]').map((el, i) => ({ el, a: (i / 10) * Math.PI * 2, q: 0 }));
  const K = { p: 0, down: false, done: false, sel: -1, spin: 0, h: 0, say: 'idle' };
  const say = (s) => {
    if (K.say === s) return;
    K.say = s;
    says.forEach((e) => {
      e.hidden = e.dataset.say !== s;
      if (!e.hidden && !calm())
        e.animate(
          [
            { opacity: 0, translate: '0 10px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 550, easing: 'cubic-bezier(.2,.8,.2,1)' },
        );
    });
  };
  const press = (e) => {
    if (K.done) {
      K.done = false;
      K.sel = -1;
      K.p = 0;
    }
    K.down = true;
    if (e && e.pointerId !== undefined) {
      try {
        hold.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
  };
  const rel = () => {
    K.down = false;
  };
  on(hold, 'pointerdown', press);
  ['pointerup', 'pointercancel', 'blur', 'keyup'].forEach((n) => on(hold, n, rel));
  on(hold, 'keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      press();
    }
  });
  // A screen reader sends a click with nothing to hold: it does the whole thing by itself.
  on(hold, 'click', (e) => {
    if (e.detail === 0) press();
  });
  on(hold, 'contextmenu', (e) => e.preventDefault());
  bots.forEach((b) =>
    on(b.el, 'click', () => {
      if (!K.done) return;
      if (b.i === 4) prov(K.sel === 4 ? K.pv + 1 : K.pv);
      K.sel = b.i;
      b.vhop = -420;
      say(b.i === 4 ? '4' + K.pv : String(b.i));
    }),
  );
  // The specialist changes with what the repo has: one per provider.
  const provs = $$('[data-prov]');
  K.pv = 0;
  K.pt = 0;
  const prov = (n) => {
    K.pv = n % provs.length;
    K.pt = performance.now();
    provs.forEach((e, i) => {
      e.style.transform = 'translateY(' + (i === K.pv ? 0 : i === (K.pv + provs.length - 1) % provs.length ? -110 : 110) + '%)';
    });
  };
  const enter = () => {
    prov(0);
    K.p = 0;
    K.done = K.down = false;
    K.sel = -1;
    bots.forEach((b) => {
      b.p = 0;
      b.vp = 0;
    });
    chips.forEach((c) => {
      c.q = 0;
      c.vq = 0;
    });
    K.in = performance.now();
  };
  const step = (now, dt, inn, sc) => {
    const W = inn.clientWidth,
      H = inn.clientHeight,
      cx = W / 2,
      cy = H * 0.335,
      p = at(inn, sc),
      small = W < 500;
    if (!K.done) K.p = cl(K.p + (K.down ? dt / 3 : -dt / 1.1));
    if (K.p >= 1 && !K.done) {
      K.done = true;
      K.down = false;
    }
    if (K.sel < 0) say(K.done ? 'done' : K.p > 0.02 ? 'read' : 'idle');
    hl[0].hidden = K.done;
    hl[1].hidden = !K.done;
    ring.style.strokeDashoffset = (521.5 * (1 - K.p)).toFixed(1);
    ring.style.opacity = K.done ? 0.0 : 1;
    ring.style.transition = 'opacity .5s';
    spring(K, 'h', K.down ? 0.9 - 0.08 * K.p : K.done ? (small ? 0.62 : 0.72) : 1, 9, 0.6, dt);
    hold.style.transform = 'scale(' + (K.h || 1).toFixed(3) + ')';
    if (K.done && K.sel !== 4 && !calm() && now - K.pt > 2300) prov(K.pv + 1);
    K.spin += dt * (0.14 + (K.down ? 2.2 * K.p : 0));
    chips.forEach((c, i) => {
      spring(c, 'q', now - K.in > 150 + i * 70 || calm() ? 1 : 0, 5, 0.8, dt);
      const gone = K.done ? 1 : ease(cl(K.p * 1.9 - i * 0.09)),
        a = c.a + K.spin,
        rx = W * 0.4 * c.q * (1 - gone),
        ry = H * 0.31 * c.q * (1 - gone),
        z = c.q * (1 - gone * 0.9);
      c.el.style.transform =
        'translate(' + (cx + Math.cos(a) * rx).toFixed(1) + 'px,' + (cy + Math.sin(a) * ry).toFixed(1) + 'px) translate(-50%,-50%) scale(' + Math.max(0, z).toFixed(3) + ')';
      c.el.style.opacity = cl(1.2 - gone * 1.3);
    });
    bots.forEach((b, i) => {
      spring(b, 'p', K.done || K.p > 0.3 + i * 0.15 ? 1 : 0, 6.5, K.p > 0 || K.done ? 0.62 : 1, dt);
      spring(b, 'hop', 0, 11, 0.3, dt);
      const sxn = i % 2 ? 1 : -1,
        syn = i < 2 ? -1 : 1,
        tx = i === 4 ? cx : cx + sxn * W * 0.345,
        ty = i === 4 ? H * (small ? 0.62 : 0.665) : i < 2 ? H * (small ? 0.13 : 0.135) : H * (small ? 0.46 : 0.475),
        bob = calm() ? 0 : Math.sin(now / 900 + i * 1.6) * 5 * cl(b.p),
        dim = K.sel >= 0 && K.sel !== i;
      const x = mix(cx, tx, b.p),
        y = mix(cy, ty, b.p) + bob + cl(b.hop, -60, 60);
      b.d = mix(b.d === undefined ? 1 : b.d, dim ? 0.45 : 1, calm() ? 1 : 1 - Math.exp(-dt * 6));
      b.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + (Math.max(0.001, b.p) * (K.sel === i ? (small ? 1.04 : 1.1) : 1)).toFixed(3) + ')';
      b.el.style.opacity = (cl(b.p * 3) * b.d).toFixed(3);
      b.el.style.visibility = b.p < 0.02 ? 'hidden' : 'visible';
      const ex = calm() || !p.in ? 0 : cl((p.x - x) / 110, -1, 1) * 7,
        ey = calm() || !p.in ? 0 : cl((p.y - y) / 110, -1, 1) * 5;
      b.ex = mix(b.ex || 0, ex, 1 - Math.exp(-dt * 8));
      b.ey = mix(b.ey || 0, ey, 1 - Math.exp(-dt * 8));
      const blink = !calm() && (now + i * 730) % 3900 < 130 ? 0.1 : 1;
      b.e.setAttribute('transform', 'translate(' + b.ex.toFixed(2) + ' ' + (b.ey + 57 * (1 - blink)).toFixed(2) + ') scale(1 ' + blink + ')');
      b.led.setAttribute('opacity', K.sel === i ? 1 : (0.45 + 0.4 * Math.sin(now / 420 + i)).toFixed(2));
      const mx2 = (cx + x) / 2,
        my2 = (cy + y) / 2 - syn * 34 * b.p;
      wires[i].setAttribute('d', 'M' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' Q' + mx2.toFixed(1) + ' ' + my2.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1));
      wires[i].style.strokeDashoffset = calm() ? 0 : ((-now / 28) % 1400).toFixed(1);
      wires[i].style.opacity = (cl(b.p) * (dim ? 0.25 : 0.9)).toFixed(2);
    });
  };

  return { enter, step };
};
