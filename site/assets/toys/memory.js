// 004 Memory Archive: one person in the middle and their memories around them.
import { cl, mix, ease, back, spring, calm } from '../maths.js';

const E = '#23205C';
const face = (skin, behind, front, shirt, stroke = E) =>
  [
    behind,
    `<path d="M30 214C30 176 58 164 100 164S170 176 170 214Z" fill="${shirt}"/><rect x="84" y="138" width="32" height="38" rx="16" fill="${skin}"/><rect x="84" y="142" width="32" height="18" rx="9" opacity=".1"/><g fill="${skin}"><circle cx="55" cy="108" r="11"/><circle cx="145" cy="108" r="11"/><rect x="56" y="50" width="88" height="104" rx="42"/></g><g fill="#FF8A73" opacity=".6"><circle cx="72" cy="122" r="9"/><circle cx="128" cy="122" r="9"/></g><g data-pe fill="${E}"><circle cx="83" cy="104" r="5.6"/><circle cx="117" cy="104" r="5.6"/></g>`,
    front.replace(
      'MOUTH',
      `<path data-pm d="M88 130Q100 139 112 130Q100 139 88 130Z" fill="#B3344A" stroke="${stroke}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>`,
    ),
  ].join('');
const curls = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
const FACES = [
  [
    '#FFD166',
    face(
      '#F6C5A0',
      '<circle cx="100" cy="30" r="25" fill="#5B2F22"/><rect x="42" y="42" width="116" height="104" rx="52" fill="#5B2F22"/>',
      'MOUTH<path d="M54 104C50 62 72 44 100 44S150 62 146 104C140 82 126 70 112 66C98 80 72 82 54 104Z" fill="#6E3B2A"/><g fill="#FFFFFF"><circle cx="55" cy="125" r="5"/><circle cx="145" cy="125" r="5"/></g>',
      '#E0452B',
    ),
  ],
  [
    '#9FE3CF',
    face(
      '#EDB892',
      '<g fill="#F4F1EA"><circle cx="55" cy="92" r="17"/><circle cx="145" cy="92" r="17"/></g>',
      `MOUTH<path d="M44 72C44 44 72 32 104 34C140 36 160 52 156 70C154 76 146 76 140 74C112 66 82 66 58 76C50 79 44 78 44 72Z" fill="#3B3F4C"/><rect x="96" y="25" width="10" height="12" rx="5" fill="#3B3F4C"/><g fill="none" stroke="${E}" stroke-width="4"><circle cx="83" cy="104" r="15"/><circle cx="117" cy="104" r="15"/></g><path d="M100 120C92 116 74 120 71 131C82 134 94 132 100 127C106 132 118 134 129 131C126 120 108 116 100 120Z" fill="#F4F1EA"/>`,
      '#4F6B8F',
    ),
  ],
  [
    '#FF9BB8',
    face(
      '#F9D2B4',
      `<g fill="#D9541E">${curls([
        [60, 62, 27],
        [100, 44, 30],
        [140, 62, 27],
        [46, 98, 25],
        [154, 98, 25],
        [48, 134, 23],
        [152, 134, 23],
      ])}</g>`,
      `MOUTH<g fill="#F0702F">${curls([
        [70, 62, 17],
        [93, 54, 18],
        [117, 55, 17],
        [136, 67, 15],
      ])}</g><g fill="#D9541E" opacity=".55">${curls([
        [76, 115, 1.8],
        [82, 118, 1.8],
        [118, 118, 1.8],
        [124, 115, 1.8],
      ])}</g>`,
      '#2433F0',
    ),
  ],
  [
    '#8FD0FF',
    face(
      '#C98A62',
      '',
      '<path d="M55 112C56 146 74 162 100 162S144 146 145 112C140 124 130 122 122 120C112 114 88 114 78 120C70 122 60 124 55 112Z" fill="#2A1D1A"/><path d="M54 88C46 52 76 34 104 38C136 36 152 58 146 88C142 76 136 70 128 68C104 74 78 72 66 68C60 72 56 78 54 88Z" fill="#2A1D1A"/>MOUTH',
      '#FFB13D',
      '#F4C9A8',
    ),
  ],
];
const tomato = (x, y, r, d) =>
  `<g class="gr" style="transform-origin:${x}px ${y - r}px;transition-delay:${d}s"><circle cx="${x}" cy="${y}" r="${r}" fill="#E5323E"/><circle cx="${(x - r * 0.35).toFixed(1)}" cy="${(y - r * 0.35).toFixed(1)}" r="${(r * 0.24).toFixed(1)}" fill="#FFFFFF" opacity=".55"/><path d="M${x - 7} ${y - r + 1}L${x} ${y - r + 6}L${x + 7} ${y - r + 1}L${x} ${y - r - 4}Z" fill="#1F7A4D"/></g>`;
const PHOTOS = {
  plants: `<rect width="160" height="150" fill="#BFE6FF"/><circle class="su" cx="126" cy="34" r="17" fill="#FFD166"/><path d="M0 118Q80 102 160 118V150H0Z" fill="#8A5A34"/><path d="M44 124V26M116 124V26" stroke="#C99A5B" stroke-width="5" stroke-linecap="round"/><path d="M44 118C36 92 54 82 44 58M116 118C126 92 106 78 116 50" stroke="#2F8F5B" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#3FA66B"><ellipse cx="30" cy="62" rx="16" ry="9"/><ellipse cx="60" cy="50" rx="16" ry="9"/><ellipse cx="100" cy="54" rx="16" ry="9"/><ellipse cx="132" cy="66" rx="16" ry="9"/><ellipse cx="58" cy="96" rx="14" ry="8"/></g>${tomato(32, 86, 13, 0.2)}${tomato(60, 76, 11, 0.35)}${tomato(102, 82, 14, 0.5)}${tomato(130, 96, 12, 0.65)}`,
  basket: `<rect width="160" height="150" fill="#FFE1A8"/><circle class="su" cx="30" cy="34" r="16" fill="#FF8A3D"/><path d="M0 92Q40 70 84 88T160 80V150H0Z" fill="#7DBE6A"/><path d="M34 104H126L114 144H46Z" fill="#B9783F"/><path d="M38 116H122M42 129H118" stroke="#8E5629" stroke-width="4"/><path d="M46 104Q80 34 114 104" fill="none" stroke="#8E5629" stroke-width="6"/>${[
    [54, 98, '#6B3FA0'],
    [67, 94, '#7E4FB8'],
    [60, 86, '#8B5CC7'],
    [82, 98, '#E5323E'],
    [96, 94, '#E5323E'],
    [108, 99, '#6FAF3E'],
    [88, 85, '#FFB13D'],
  ]
    .map(([x, y, c], i) => `<circle class="gr" style="transform-origin:${x}px ${y}px;transition-delay:${(0.15 + i * 0.07).toFixed(2)}s" cx="${x}" cy="${y}" r="9" fill="${c}"/>`)
    .join('')}`,
  coast: `<rect width="160" height="150" fill="#FFC2A1"/><circle class="su" cx="80" cy="70" r="24" fill="#FFF1C2"/><path d="M0 76H160V150H0Z" fill="#2E86C9"/><path class="wv" d="M-40 92Q-30 84 -20 92T0 92T20 92T40 92T60 92T80 92T100 92T120 92T140 92T160 92T180 92V104H-40Z" fill="#5BB0E8"/><path class="wv w2" d="M-40 110Q-30 102 -20 110T0 110T20 110T40 110T60 110T80 110T100 110T120 110T140 110T160 110T180 110V126H-40Z" fill="#8FD0FF"/><g class="bo"><path d="M58 88H104L95 102H68Z" fill="#FFFFFF"/><path d="M80 86V44L104 80H80Z" fill="#E5323E"/></g><path d="M0 128Q80 116 160 130V150H0Z" fill="#FFE1A8"/>`,
  hike: '<rect width="160" height="150" fill="#CFEAF7"/><circle class="su" cx="118" cy="40" r="17" fill="#FFD166"/><path d="M-10 112L44 40L92 112Z" fill="#6B7690"/><path d="M44 40L31 57L40 62L46 55L56 60L58 58Z" fill="#FFFFFF"/><path d="M54 118L112 54L176 118Z" fill="#8693AF"/><path d="M112 54L98 69L108 74L116 68L128 72Z" fill="#FFFFFF"/><path d="M0 106Q60 90 160 108V150H0Z" fill="#3FA66B"/><path d="M66 150C70 130 104 128 92 108" stroke="#FFE1A8" stroke-width="9" fill="none" stroke-linecap="round"/><g class="bo"><circle cx="52" cy="112" r="6" fill="#C98A62"/><rect x="46" y="118" width="12" height="16" rx="5" fill="#FF6A3D"/><circle cx="34" cy="116" r="6" fill="#F6C5A0"/><rect x="28" y="122" width="12" height="16" rx="5" fill="#2433F0"/></g>',
};
const WAVE = [10, 22, 15, 30, 12, 26, 36, 18, 28, 14, 24, 34, 16, 28, 20, 32, 12, 22]
  .map((h, i) => `<rect data-vb x="${(56 + i * 8.2).toFixed(1)}" y="${22 - h / 2}" width="4.6" height="${h}" rx="2.3"/>`)
  .join('');
// A memory in the texts is [kind, year, text, date and reply | photo | seconds].
const INSIDE = {
  msg: (t, m) => `<span class="b-text">${m[2]}</span><span class="b-date">${m[3]}</span><span class="more"><span><span class="b-reply">${m[4]}</span></span></span>`,
  photo: (t, m) => `<span class="b-pic"><svg viewBox="0 0 160 150" aria-hidden="true">${PHOTOS[m[3]]}</svg></span><span class="b-cap">${m[2]}</span>`,
  voice: (t, m) =>
    `<svg class="b-wave" viewBox="0 0 206 44" aria-hidden="true"><g fill="#16181C"><circle cx="22" cy="22" r="22"/>${WAVE}</g><path d="M17 13V31L32 22Z" fill="#3ED3BE"/></svg><span class="b-time" data-vt>0:${m[2]}</span>`,
  quote: (t, m) => `<span class="b-mark" aria-hidden="true">${t.quoteMark}</span><span class="b-quote">${m[2]}</span>`,
};
const YEARS = ['#B6A3FF', '#FFB199', '#8EDCC3', '#FFD166', '#8FD0FF', '#FF9BB8'];

export const html = (t) => `<div class="in">
<div class="b-spin" data-spin></div>
<div role="group" aria-label="${t.choose}" class="cls b-who">${t.people.map((p, i) => `<button data-who="${i}" class="ck" type="button" aria-pressed="${!i}">${p.name}</button>`).join('')}</div>
${t.people.map((p, i) => `<div class="b-face" data-por="${i}" role="img" aria-label="${p.name}"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="100" fill="${FACES[i][0]}"/><g style="clip-path:circle(100px at 100px 100px)">${FACES[i][1]}</g></svg></div>`).join('')}
${t.people.map((p, i) => p.memories.map((m) => `<button data-mem="${m[0]}" data-p="${i}" data-y="${m[1]}"${m[0] === 'voice' ? ` data-dur="${m[2]}"` : ''} type="button" class="mem b-${m[0]}" aria-label="${t.kinds[m[0]].replace('{y}', m[1])}${m[0] === 'voice' ? '' : ': ' + m[2]}">${INSIDE[m[0]](t, m)}</button>`).join('')).join('')}
<div class="b-zip" data-zip aria-hidden="true"><i></i>${t.zip}</div>
<div class="tl"><span class="b-year" data-year aria-hidden="true">2016</span><div class="b-years">${Array.from({ length: 13 }, (_, i) => `<i data-yb style="--c:${YEARS[i % 6]}"></i>`).join('')}<input data-range type="range" min="2012" max="2024" step="1" value="2016" aria-label="${t.year}"></div></div>
</div>`;

export const mount = (card, { $, $$, on, at }) => {
  const spin = $('[data-spin]'),
    zip = $('[data-zip]'),
    yearEl = $('[data-year]'),
    range = $('[data-range]'),
    yb = $$('[data-yb]'),
    who = $$('[data-who]');
  const FACES = $$('[data-por]').map((el, i) => ({
    el,
    i,
    x: 320,
    y: 640,
    s: 0.2,
    o: 0,
    eyes: el.querySelector('[data-pe]'),
    mouth: el.querySelector('[data-pm]'),
    blink: 900 * i,
  }));
  const MEM = $$('[data-mem]').map((el) => ({
    el,
    p: Number(el.dataset.p),
    i: 0,
    yr: Number(el.dataset.y),
    kind: el.dataset.mem,
    bars: Array.from(el.querySelectorAll('[data-vb]')).map((b) => ({ b, h: Number(b.getAttribute('height')) })),
    time: el.querySelector('[data-vt]'),
    dur: Number(el.dataset.dur || 0),
    x: 320,
    y: 640,
    s: 0.2,
    o: 0,
    r: 0,
    dx: 0,
    dy: 0,
    drag: null,
  }));
  [0, 1, 2, 3].forEach((p) =>
    MEM.filter((m) => m.p === p).forEach((m, i) => {
      m.i = i;
    }),
  );
  // Messages per year, like the app's timeline (2012 to 2024).
  const WEI = [
    [0, 0, 10, 22, 30, 44, 52, 48, 64, 74, 68, 92, 56],
    [0, 0, 0, 0, 24, 54, 64, 48, 70, 36, 0, 0, 0],
    [12, 0, 22, 0, 32, 0, 44, 54, 58, 64, 78, 88, 98],
    [0, 0, 0, 0, 0, 30, 58, 72, 44, 66, 82, 60, 0],
  ];
  const M4 = { p: 0, n: 1, rot: 0, t: 0, idle: 0, in: 0, front: null, ft: 0, dg: null, sw: 0 };
  const cur = () => MEM.filter((m) => m.p === M4.p),
    md = (n, k) => ((n % k) + k) % k;
  const turnTo = (n, hands) => {
    M4.n = n;
    M4.t = performance.now();
    if (hands) M4.idle = M4.t + 9000;
  };
  const person = (p, hands) => {
    M4.p = p;
    M4.sw = performance.now();
    who.forEach((b, i) => b.setAttribute('aria-pressed', String(i === p)));
    yb.forEach((b, i) => {
      b.style.transform = 'scaleY(' + Math.max(0.05, WEI[p][i] / 100) + ')';
    });
    M4.front = null;
    M4.rot = 0;
    M4.vrot = 0;
    turnTo(0, hands);
    M4.t += 700;
  };
  who.forEach((b, i) => on(b, 'click', () => person(i, true)));
  MEM.forEach((m) => {
    on(m.el, 'pointerdown', (e) => {
      try {
        m.el.setPointerCapture(e.pointerId);
      } catch (_) {}
      m.drag = { x: e.clientX, y: e.clientY, far: 0 };
    });
    on(m.el, 'pointermove', (e) => {
      const d = m.drag;
      if (!d) return;
      const x = (e.clientX - d.x) / M4.sc,
        y = (e.clientY - d.y) / M4.sc,
        l = Math.hypot(x, y);
      d.far = Math.max(d.far, l);
      const k = l > 1 ? (230 * Math.tanh(l / 260)) / l : 1;
      d.gx = x * k;
      d.gy = y * k;
    });
    const drop = () => {
      const d = m.drag;
      if (!d) return;
      m.drag = null;
      M4.idle = performance.now() + 9000;
      if (d.far < 7) pickMem(m);
    };
    on(m.el, 'pointerup', drop);
    on(m.el, 'pointercancel', drop);
    on(m.el, 'click', (e) => {
      if (e.detail === 0) pickMem(m);
    });
  });
  const pickMem = (m) => {
    const n = cur().length;
    let d = md(m.i - M4.n, n);
    if (d > n / 2) d -= n;
    turnTo(M4.n + (d || 0), true);
    if (!d) {
      M4.ft = performance.now();
      if (!calm()) m.vs = 2.6;
    }
  };
  on(spin, 'pointerdown', (e) => {
    try {
      spin.setPointerCapture(e.pointerId);
    } catch (_) {}
    M4.dg = { x: e.clientX, n: M4.n, d: 0 };
  });
  on(spin, 'pointermove', (e) => {
    if (M4.dg) M4.dg.d = -(e.clientX - M4.dg.x) / M4.sc / 170;
  });
  const spinUp = () => {
    const g = M4.dg;
    if (!g) return;
    M4.dg = null;
    turnTo(g.n + (Math.abs(g.d) > 0.18 ? Math.sign(g.d) * Math.max(1, Math.round(Math.abs(g.d))) : 0), true);
  };
  on(spin, 'pointerup', spinUp);
  on(spin, 'pointercancel', spinUp);
  on(range, 'input', () => {
    const y = Number(range.value),
      c = cur();
    let b = c[0];
    c.forEach((m) => {
      if (Math.abs(m.yr - y) < Math.abs(b.yr - y)) b = m;
    });
    const n = c.length;
    let d = md(b.i - M4.n, n);
    if (d > n / 2) d -= n;
    turnTo(M4.n + d, true);
  });
  const enter = () => {
    M4.in = performance.now();
    M4.idle = 0;
    person(0);
    M4.t = M4.in + 1500;
    [...MEM, ...FACES].forEach((m) => {
      m.x = 320;
      m.y = m.i === undefined ? 330 : 330;
      m.s = 0.05;
      m.o = 0;
      m.vx = m.vy = m.vs = 0;
    });
  };
  const step = (now, dt, inn, sc) => {
    M4.sc = sc;
    const W = inn.clientWidth,
      H = inn.clientHeight,
      small = W < 500,
      ux = W / 640,
      uy = H / 560,
      us = small ? 0.72 : 1,
      c = cur(),
      n = c.length,
      age = calm() ? 1e9 : now - M4.in;
    // The ZIP rises, shakes and opens: everything comes out of it.
    const z = cl(age / 420),
      out = cl((age - 1050) / 380),
      sh = age > 560 && age < 1050 ? Math.sin(now / 22) * 5 * cl((age - 560) / 300) : 0;
    zip.style.visibility = age < 1500 ? 'visible' : 'hidden';
    zip.style.opacity = (cl(z * 2) * (1 - out)).toFixed(3);
    zip.style.transform =
      'translate(' +
      (W / 2).toFixed(1) +
      'px,' +
      (300 * uy).toFixed(1) +
      'px) translate(-50%,-50%) rotate(' +
      sh.toFixed(2) +
      'deg) scale(' +
      (back(z) * (1 + out * 0.7)).toFixed(3) +
      ')';
    const ready = age > 1050;
    if (!calm() && ready && now > M4.idle && now - M4.t > 4300 && !M4.dg) turnTo(M4.n + 1);
    spring(M4, 'rot', M4.dg ? M4.dg.n + M4.dg.d : M4.n, M4.dg ? 18 : 4.6, 1, dt);
    const f = c[md(Math.round(M4.rot), n)],
      still = Math.abs(M4.rot - Math.round(M4.rot)) < 0.16 && ready && now - M4.sw > (calm() ? 0 : 700);
    const fr = still ? f : null;
    if (fr !== M4.front) {
      M4.front = fr;
      M4.ft = now;
      MEM.forEach((m) => m.el.toggleAttribute('data-front', m === fr));
      if (fr) {
        yearEl.textContent = String(fr.yr);
        if (document.activeElement !== range) range.value = String(fr.yr);
        yb.forEach((b, i) => b.toggleAttribute('data-on', i + 2012 === fr.yr));
      }
    }
    let talk = 0;
    MEM.forEach((m) => {
      const mine = m.p === M4.p && ready && now - M4.sw > (calm() ? 0 : 160 + m.i * 95),
        vis = m.o > 0.015 || mine;
      m.el.style.visibility = vis ? 'visible' : 'hidden';
      if (!vis) {
        m.x = 320;
        m.y = M4.sw && age > 2500 ? 640 : 330;
        m.vx = m.vy = 0;
        m.s = 0.05;
        return;
      }
      const a = ((m.i - M4.rot) / n) * Math.PI * 2 + Math.PI / 2,
        cz = Math.sin(a),
        q = (cz + 1) / 2,
        fz = Math.pow(cl(cz), 6),
        bob = calm() ? 0 : Math.sin(now / 1500 + m.i * 1.9) * 5 * (1 - fz);
      const tx = mine ? 320 - Math.cos(a) * 236 : 320,
        ty = mine ? (small ? 258 : 244) + cz * (cz > 0 ? 128 : 104) + bob : 650,
        ts = mine ? mix(0.6, 0.92, q) + fz * 0.24 : 0.1;
      const free = m.p === M4.p && now - M4.sw < 1300;
      spring(m, 'x', tx, free ? 6 : 13, free ? 0.72 : 1, dt);
      spring(m, 'y', ty, free ? 6 : 13, free ? 0.72 : 1, dt);
      spring(m, 's', ts, 9, 0.7, dt);
      spring(m, 'o', mine ? mix(0.88, 1, cl(q * 1.7)) : 0, 9, 1, dt);
      const d = m.drag;
      spring(m, 'dx', d && d.gx ? d.gx : 0, d ? 24 : 7.5, d ? 1 : 0.34, dt);
      spring(m, 'dy', d && d.gy ? d.gy : 0, d ? 24 : 7.5, d ? 1 : 0.34, dt);
      spring(m, 'r', (d ? cl(m.dx * 0.07, -14, 14) : m.dx * 0.06) + (1 - fz) * [-5, 4, -3, 6, -4][m.i], 8, 0.5, dt);
      m.el.style.zIndex = String(d ? 400 : Math.round(100 + cz * 90));
      m.el.style.opacity = cl(m.o).toFixed(3);
      m.el.style.transform =
        'translate(' +
        (m.x * ux + m.dx).toFixed(1) +
        'px,' +
        (m.y * uy + m.dy).toFixed(1) +
        'px) translate(-50%,-50%) rotate(' +
        m.r.toFixed(2) +
        'deg) scale(' +
        (Math.max(0.01, m.s) * us).toFixed(4) +
        ')';
      if (m.kind === 'voice') {
        const on5 = m === M4.front,
          sec = on5 ? (now - M4.ft) / 1000 : 0,
          k = cl(sec / 4.1);
        m.bars.forEach((b, i) => {
          const lit = on5 && k * m.bars.length > i,
            amp = on5 && !calm() ? 0.5 + 0.62 * Math.abs(Math.sin(now / 120 + i * 1.25) * Math.cos(now / 310 + i * 0.5)) : 1,
            h = b.h * amp;
          b.b.setAttribute('height', h.toFixed(1));
          b.b.setAttribute('y', (22 - h / 2).toFixed(1));
          b.b.setAttribute('opacity', !on5 || lit ? 1 : 0.35);
        });
        const left = Math.round(on5 ? m.dur * k : m.dur);
        m.time.textContent = '0:' + ('0' + left).slice(-2);
        if (on5 && k < 1) talk = 0.5 + 0.5 * Math.sin(now / 75) * Math.cos(now / 190);
      }
    });
    M4.talk = mix(M4.talk || 0, calm() ? 0 : talk, 1 - Math.exp(-dt * 18));
    const p = at(inn, sc),
      fx = M4.front ? cl(M4.front.dx / 130, -1, 1) : 0,
      gx = p.in ? cl((p.x - W / 2) / (W * 0.4), -1, 1) : fx,
      gy = p.in ? cl((p.y - 185 * uy) / (H * 0.5), -1, 1) : 0.5;
    FACES.forEach((h) => {
      const mine = h.i === M4.p && ready,
        vis = h.o > 0.015 || mine;
      h.el.style.visibility = vis ? 'visible' : 'hidden';
      if (!vis) {
        h.y = 640;
        h.s = 0.2;
        return;
      }
      spring(h, 'x', 320, 7, 1, dt);
      spring(h, 'y', mine ? 184 : 650, 7, mine ? 0.68 : 1, dt);
      spring(h, 's', mine ? 1 : 0.2, 7, 0.68, dt);
      spring(h, 'o', mine ? 1 : 0, 10, 1, dt);
      h.el.style.opacity = cl(h.o).toFixed(3);
      h.el.style.transform =
        'translate(' +
        (h.x * ux).toFixed(1) +
        'px,' +
        (h.y * uy + (calm() ? 0 : Math.sin(now / 1400) * 3)).toFixed(1) +
        'px) translate(-50%,-50%) scale(' +
        (h.s * (small ? 0.7 : 1) * (1 + M4.talk * 0.025)).toFixed(4) +
        ')';
      h.ex = mix(h.ex || 0, gx * 4.5, 1 - Math.exp(-dt * 6));
      h.ey = mix(h.ey || 0, gy * 3.6, 1 - Math.exp(-dt * 6));
      const bl = !calm() && (now + h.blink) % 3700 < 130 ? 0.1 : 1;
      h.eyes.setAttribute('transform', 'translate(' + h.ex.toFixed(2) + ' ' + (h.ey + 104 * (1 - bl)).toFixed(2) + ') scale(1 ' + bl + ')');
      const o = cl(M4.talk) * 17;
      h.mouth.setAttribute('d', 'M88 130 Q100 ' + (139 - o * 0.2).toFixed(1) + ' 112 130 Q100 ' + (139 + o * 1.7).toFixed(1) + ' 88 130 Z');
    });
  };

  return { enter, step };
};
