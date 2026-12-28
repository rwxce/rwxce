// 001 Zliding: the cards fill the calendar and the phone plays real posts.
import { cl, mix, ease, spring, calm } from '../maths.js';

const words = (s) =>
  s
    .split(' ')
    .map((w, i) => `<span class="wd"><span style="transition-delay:${(0.08 + i * 0.055).toFixed(3)}s">${w}</span></span>`)
    .join(' ');
const box = (s) => `<i data-shape style="${s}"></i>`;
// Background, text colour and moving shapes of each of the four posts.
const LOOK = [
  ['#FF7A1A', '#16181C', box('left:38px;top:74px;width:160px;height:160px;border-radius:50%;background:#FFB13D')],
  [
    '#FFFFFF',
    '#16181C',
    ['#2433F0', '#FF7A1A', '#16181C', '#FFE14A', '#FF9BB8', '#3ED3BE', '#5B45E0']
      .map((c, i) => box(`left:${24 + (i % 4) * 48}px;top:${i < 4 ? 84 : 146}px;width:40px;height:54px;border-radius:9px;background:${c}`))
      .join(''),
  ],
  [
    '#16181C',
    '#FFFFFF',
    ['#C8F53C', '#3ED3BE', '#7B8CFF'].map((c) => box(`left:68px;top:106px;width:100px;height:100px;box-sizing:border-box;border-radius:26px;border:9px solid ${c}`)).join(''),
  ],
  [
    '#FFE14A',
    '#16181C',
    ['#2433F0', '#FF7A1A', '#FFFFFF', '#FF9BB8', '#16181C'].map((c) => box(`left:74px;top:84px;width:88px;height:122px;border-radius:14px;background:${c}`)).join(''),
  ],
];
const HEART = 'M11 19S1 12.6 1 6.4A5 5 0 0 1 11 4a5 5 0 0 1 10 2.4C21 12.6 11 19 11 19Z';

export const html = (t) => `<div class="in">
<div class="z-deck" data-deck>
${t.posts.map((p, i) => `<button type="button" class="z-card" data-card style="background:${LOOK[i][0]};color:${LOOK[i][1]}"><span class="z-dom" data-dom>${t.site}</span><span class="z-hook">${p[0]}</span></button>`).join('')}
${t.days.map((d) => `<span class="z-day" data-day aria-hidden="true">${d}</span>`).join('')}
<div class="z-phone" data-phone role="group" tabindex="0" aria-label="${t.phone}"><div class="z-screen">
${t.posts.map((p, i) => `<div class="z-post" data-post data-ink="${LOOK[i][1]}" style="background:${LOOK[i][0]};color:${LOOK[i][1]};transform:translateY(${i ? 100 : 0}%)"><div aria-hidden="true">${LOOK[i][2]}</div><div data-track>${p.map((s, j) => `<p class="sl" data-sl style="transform:translateX(${j * 100}%)">${words(s)}</p>`).join('')}</div></div>`).join('')}
</div>
<div class="z-ui" data-ui>
<div class="z-segs">${'<span class="seg"><i data-seg></i></span>'.repeat(3)}</div>
<div class="z-tabs"><span>${t.following}</span><span>${t.forYou}</span></div>
<div class="z-rail">
<button class="z-like" data-like type="button" aria-label="${t.like}" aria-pressed="false"><svg viewBox="0 0 22 20" aria-hidden="true"><path data-lh d="${HEART}" fill="currentColor"/></svg>${`<svg data-lb viewBox="0 0 22 20" aria-hidden="true"><path d="${HEART}" fill="#FF3B5C"/></svg>`.repeat(7)}</button>
<svg viewBox="0 0 24 24" aria-hidden="true" width="27" height="27" fill="currentColor"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z"/></svg>
<svg viewBox="0 0 24 24" aria-hidden="true" width="27" height="27" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5l7 7-7 7M21 12H9a6 6 0 0 0-6 6"/></svg>
</div>
<div class="z-user">@<span data-dom>${t.site}</span></div>
</div></div></div>
<form class="z-form" data-zform>
<label>${t.url}<input data-zurl type="text" value="${t.site}" maxlength="22" autocomplete="off" autocapitalize="none" spellcheck="false"><i data-scan></i></label>
<button class="btn pill z-go" type="submit"><span data-zl="deck">${t.go}</span><span data-zl="read" hidden>${t.reading}</span><span data-zl="phone" hidden>${t.again}</span></button>
</form></div>`;

export const mount = (card, { t, $, $$, on, at, burst }) => {
  const deck = $('[data-deck]'),
    url = $('[data-zurl]'),
    doms = $$('[data-dom]'),
    phoneEl = $('[data-phone]'),
    scan = $('[data-scan]'),
    like = $('[data-like]'),
    lh = $('[data-lh]'),
    ui = $('[data-ui]'),
    segs = $$('[data-seg]'),
    days = $$('[data-day]');
  const posts = $$('[data-post]').map((el, i) => ({
    el,
    i,
    ink: el.dataset.ink,
    track: el.querySelector('[data-track]'),
    slides: Array.from(el.querySelectorAll('[data-sl]')),
    shape: Array.from(el.querySelectorAll('[data-shape]')),
    x: 0,
    h: 0,
  }));
  const Z = { mode: 'deck', t: 0, n: 0, v: 0, h: 0, ht: 0, open: 0, liked: [], in: -1e9, drag: null, rx: 0, ry: 0, live: '' };
  const D1 = $$('[data-card]').map((el, i) => ({ el, i, x: 0, y: 500, r: 0, s: 0.8 }));
  const mod4 = (n) => ((n % 4) + 4) % 4;
  const zmode = (m) => {
    Z.mode = m;
    Z.t = performance.now();
    $$('[data-zl]').forEach((e) => {
      e.hidden = e.dataset.zl !== m;
    });
  };
  const paintLike = () => {
    const v = !!Z.liked[mod4(Z.n)];
    lh.style.fill = v ? '#FF3B5C' : '';
    like.setAttribute('aria-pressed', String(v));
  };
  const post = (n) => {
    Z.n = n;
    Z.h = 0;
    Z.ht = performance.now();
    posts[mod4(n)].h = 0;
    paintLike();
  };
  const slide = (h) => {
    if (h > 2) return post(Z.n + 1);
    if (h < 0) return post(Z.n - 1);
    Z.h = h;
    posts[mod4(Z.n)].h = h;
    Z.ht = performance.now();
  };
  const stamp = () => {
    const v = url.value.trim().replace(/^https?:\/\//, '') || t.site;
    doms.forEach((d) => {
      d.textContent = v;
    });
  };
  const openFeed = (i) => {
    zmode('phone');
    posts.forEach((p) => {
      p.x = p.h = 0;
    });
    Z.v = i;
    Z.vv = 0;
    post(i);
    Z.ht += 700;
  };
  on(url, 'input', stamp);
  on($('[data-zform]'), 'submit', (e) => {
    e.preventDefault();
    stamp();
    if (Z.mode === 'phone') zmode('deck');
    else if (Z.mode === 'deck') zmode('read');
  });
  D1.forEach((c) =>
    on(c.el, 'click', () => {
      if (Z.mode === 'phone') {
        const d = mod4(c.i - Z.n);
        if (d) post(Z.n + (d === 3 ? -1 : d));
        else slide(Z.h + 1);
      } else if (Z.mode === 'deck') {
        stamp();
        openFeed(c.i);
      }
    }),
  );
  on(like, 'click', () => {
    const j = mod4(Z.n);
    Z.liked[j] = !Z.liked[j];
    paintLike();
    if (Z.liked[j]) {
      burst($$('[data-lb]'), 74);
      if (!calm()) lh.parentNode.animate([{ scale: 1 }, { scale: 1.45 }, { scale: 1 }], { duration: 600, easing: 'cubic-bezier(.2,1.4,.4,1)' });
    }
  });
  on(phoneEl, 'keydown', (e) => {
    if (e.target !== phoneEl) return;
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], v = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!d && !v) return;
    e.preventDefault();
    if (d) slide(Z.h + d);
    else post(Z.n + v);
  });
  on(phoneEl, 'pointerdown', (e) => {
    if (e.target.closest('[data-like]')) return;
    Z.drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, ax: 0 };
    try {
      phoneEl.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  on(phoneEl, 'pointermove', (e) => {
    const d = Z.drag;
    if (!d) return;
    d.dx = e.clientX - d.x;
    d.dy = e.clientY - d.y;
    if (!d.ax && Math.hypot(d.dx, d.dy) > 8) d.ax = Math.abs(d.dx) > Math.abs(d.dy) ? 1 : 2;
  });
  const zup = () => {
    const d = Z.drag;
    if (!d) return;
    Z.drag = null;
    if (!d.ax) {
      slide(Z.h + 1);
      return;
    }
    if (d.ax === 1 && Math.abs(d.dx) > 30) slide(Z.h + (d.dx < 0 ? 1 : -1));
    else if (d.ax === 2 && Math.abs(d.dy) > 36) post(Z.n + (d.dy < 0 ? 1 : -1));
    Z.ht = performance.now();
  };
  on(phoneEl, 'pointerup', zup);
  on(phoneEl, 'pointercancel', zup);
  const enter = () => {
    zmode('deck');
    D1.forEach((c) => {
      c.x = 0;
      c.y = calm() ? 0 : 420 + c.i * 60;
      c.r = (c.i - 1.5) * 16;
      c.s = 0.7;
      c.vx = c.vy = c.vr = c.vs = 0;
    });
    Z.in = performance.now();
  };
  const step = (now, dt, inn, sc) => {
    const W = deck.clientWidth,
      H = deck.clientHeight,
      p = at(deck, sc),
      base = 334,
      small = W < 500,
      fit = Math.min(1, (H * 0.9) / base),
      sp = Math.min(200 * fit * 0.78, (W - 200 * fit * 1.15) / 3);
    if (Z.mode === 'read' && now - Z.t > (calm() ? 0 : 1300)) openFeed(0);
    const read = Z.mode === 'read' ? ease((now - Z.t) / 1200) : Z.mode === 'phone' ? 1 : 0;
    scan.style.transform = 'scaleX(' + read.toFixed(3) + ')';
    const feed = Z.mode === 'phone',
      ph = H * 0.985,
      ps = ph / 430,
      px = small ? -W * 0.24 : -W * 0.265;
    if (feed && !calm() && !Z.drag && now - Z.ht > 2300) slide(Z.h + 1);
    spring(Z, 'open', feed ? 1 : 0, 5.5, feed ? 0.8 : 1, dt);
    const o1 = cl(Z.open),
      d = Z.drag,
      dv = d && d.ax === 2 ? cl(-d.dy / sc / ph, -1, 1) : 0,
      dh = d && d.ax === 1 ? cl(-d.dx / sc / (236 * ps), -1, 1) : 0;
    spring(Z, 'v', Z.n + dv, d ? 26 : 7.4, 1, dt);
    const vel = cl((Z.vv || 0) * 0.9, -5, 5);
    spring(Z, 'rx', vel * 3.2, 9, 0.8, dt);
    spring(Z, 'ry', p.in ? cl((p.x - W / 2 - px) / W, -0.6, 0.6) * 16 : 0, 5, 1, dt);
    phoneEl.style.visibility = Z.open < 0.02 ? 'hidden' : 'visible';
    phoneEl.style.opacity = cl(o1 * 2.2 - 0.4).toFixed(3);
    phoneEl.style.pointerEvents = feed ? 'auto' : 'none';
    phoneEl.style.transform =
      'translate(' +
      (px * mix(0.5, 1, o1)).toFixed(1) +
      'px,' +
      ((1 - Z.open) * 150).toFixed(1) +
      'px) perspective(1100px) rotateX(' +
      Z.rx.toFixed(2) +
      'deg) rotateY(' +
      Z.ry.toFixed(2) +
      'deg) scale(' +
      (ps * mix(0.72, 1, Z.open)).toFixed(4) +
      ')';
    const j = mod4(Z.n);
    ui.style.color = posts[j].ink;
    segs.forEach((g, i) => {
      g.style.transform = 'scaleX(' + (i < Z.h ? 1 : i > Z.h ? 0 : calm() ? 1 : cl((now - Z.ht) / 2300)).toFixed(3) + ')';
    });
    posts.forEach((q) => {
      let off = mod4(q.i - Z.v + 2) - 2;
      if (off >= 2) off -= 4;
      const near = off > -0.985 && off < 0.998;
      q.el.style.visibility = near ? 'visible' : 'hidden';
      if (!near) {
        q.x = 0;
        q.vx = 0;
        return;
      }
      spring(q, 'x', q.h + (q.i === j ? dh : 0), d ? 26 : 7.4, 1, dt);
      const a = Math.abs(off),
        vx = cl(q.vx || 0, -4, 4);
      // The one that leaves sinks a little; the one that arrives comes in on top.
      q.el.style.transform = off < 0 ? 'translateY(' + (off * 34).toFixed(2) + '%) scale(' + (1 - a * 0.1).toFixed(4) + ')' : 'translateY(' + (off * 100).toFixed(2) + '%)';
      q.el.style.zIndex = off > 0.002 ? 3 : off > -0.002 ? 2 : 1;
      q.el.style.filter = off < 0 ? 'brightness(' + (1 - a * 0.35).toFixed(3) + ')' : '';
      q.el.style.borderRadius = (cl(a * 6) * 26).toFixed(1) + 'px';
      q.slides.forEach((s, i) => {
        const e = i - q.x;
        s.style.transform = 'translateX(' + (e * 100 + e * Math.abs(e) * 8).toFixed(2) + '%) translateY(' + (off * 46).toFixed(1) + 'px) skewX(' + (-vx * 1.6).toFixed(2) + 'deg)';
        s.toggleAttribute('data-live', feed && q.i === j && Math.round(q.x) === i && q.h === i && a < 0.3);
      });
      q.shape.forEach((s, i) => {
        const x = q.x,
          k = i - (q.shape.length - 1) / 2,
          sq = 1 + Math.abs(vx) * 0.05;
        let t = '';
        if (q.i === 0) t = 'translate(' + mix(0, -70, x / 2) + 'px,' + (x * 58 + off * 90) + 'px) scale(' + (1 + x * 0.55) * sq + ',' + (1 + x * 0.55) / sq + ')';
        if (q.i === 1) t = 'translateY(' + off * (50 + i * 22) + 'px) rotate(' + x * 30 * (i % 2 ? 1 : -1) + 'deg) scale(' + (1 + Math.max(0, 1 - Math.abs(x * 3 - i)) * 0.3) + ')';
        if (q.i === 2) t = 'translateY(' + off * 120 + 'px) rotate(' + (x * 90 + i * 24) + 'deg) scale(' + (1 + i * 0.34 - x * 0.16 * i) + ')';
        if (q.i === 3) t = 'translate(' + k * (16 + x * 13) + 'px,' + (Math.abs(k) * 6 * x + off * 80) + 'px) rotate(' + k * (5 + x * 9) + 'deg)';
        s.style.transform = t;
      });
    });
    const hov = p.in && Z.mode === 'deck' && now - Z.in > 900 ? 1 : 0,
      mx = p.x - W / 2,
      my = p.y - H / 2;
    let best = -1,
      bd = 1e9;
    if (hov)
      D1.forEach((c) => {
        const e = Math.abs(mx - (c.i - 1.5) * sp);
        if (e < bd) {
          bd = e;
          best = c.i;
        }
      });
    const cs = Math.min(0.53, (H * 0.385) / 334),
      gx = small ? [W * 0.11, W * 0.37] : [W * 0.11, W * 0.345];
    D1.forEach((c) => {
      const k = c.i - 1.5,
        late1 = now - Z.t < 160 + c.i * 130;
      let x = k * sp,
        y = k * k * 7 - 6,
        r = k * 5.5,
        s = fit,
        w = 6.2;
      if (hov) {
        const e = (mx - k * sp) / sp,
          n = Math.exp(-e * e * 1.3);
        x += Math.tanh((k * sp - mx) / (sp * 0.7)) * 22 * (1 - n * 0.6);
        y += -26 * n + my * 0.04 * n;
        r = r * (1 - n) + mx * 0.008 * n;
        s = fit * (1 + 0.08 * n);
        w = 9;
      }
      if (Z.mode === 'read' || (feed && late1)) {
        x = k * 10;
        y = Math.abs(k) * 4;
        r = k * 2 + (Z.mode === 'read' ? Math.sin(now / 130 + c.i) * 1.4 : 0);
        s = fit * 0.92;
      } else if (feed) {
        const act = c.i === j;
        x = gx[c.i % 2];
        y = (c.i < 2 ? -1 : 1) * H * 0.25 - 12 - (act ? 5 : 0);
        r = act ? 0 : c.i % 2 ? 2 : -2;
        s = cs * (act ? 1.1 : 0.94);
        w = 5.4;
      }
      spring(c, 'x', x, w, 1, dt);
      spring(c, 'y', y, w, now - Z.in < 1800 ? 0.78 : 1, dt);
      spring(c, 'r', r, w, 1, dt);
      spring(c, 's', s, w, 1, dt);
      c.el.style.transform = 'translate(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px) rotate(' + c.r.toFixed(2) + 'deg) scale(' + c.s.toFixed(4) + ')';
      c.el.style.zIndex = feed ? (c.i === j ? 6 : 5) : c.i === best ? 9 : c.i + 1;
      c.o = mix(c.o === undefined ? 1 : c.o, 1, calm() ? 1 : 1 - Math.exp(-dt * 5));
      c.el.style.opacity = c.o.toFixed(3);
      const dd = days[c.i];
      dd.style.transform = 'translate(' + gx[c.i % 2].toFixed(1) + 'px,' + ((c.i < 2 ? -1 : 1) * H * 0.25 + 167 * cs + 8).toFixed(1) + 'px) translate(-50%,-50%)';
      dd.style.opacity = (cl(o1 * 3 - 2) * (c.i === j ? 1 : 0.7)).toFixed(3);
      dd.style.fontWeight = c.i === j ? 700 : 500;
    });
  };

  return { enter, step };
};
