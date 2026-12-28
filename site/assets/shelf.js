// The shelf: one screen per project, joined by the DNA scene. Wheel, drag, keys, the index and #project links
// all end in go(k). Without this file the page is a plain document with every project and its links.
import { mix, cl, ease, outX, hex, mixc, css, pad, calm } from './maths.js';
import { pal, glyph, makeGL, makeFlat } from './scene.js';
import * as zliding from './toys/zliding.js';
import * as mascot from './toys/mascot.js';
import * as repo from './toys/repo.js';
import * as memory from './toys/memory.js';
import * as graybox from './toys/graybox.js';

const TOYS = { 1: zliding, 2: mascot, 3: repo, 4: memory, 5: graybox };
const GAME = 5;
// Colour of the pair of bases that grows into each toy (the mascot grows by itself).
const SEED = { 1: '#FFE14A', 3: '#16181C', 4: '#CDD2FF', 5: '#E6E8E7', 6: '#FFFFFF' };

const root = document.querySelector('.stage');
const $ = (s) => root.querySelector(s);
const $$ = (s) => Array.from(root.querySelectorAll(s));
const texts = JSON.parse(document.getElementById('toy-texts').textContent);
const projects = $$('article[data-t]');
const N = projects.length;
const idx = $('[data-index]');
const theme = document.querySelector('meta[name="theme-color"]');
const on = (t, e, f, o) => t.addEventListener(e, f, o);

/* Toys: each one goes right after its project, so that the Tab key finds it there. */
const cards = projects.map((article, i) => {
  const k = i + 1, toy = TOYS[k], el = document.createElement('section');
  el.className = 'card' + (k === GAME ? ' game' : '');
  if (toy) {
    el.innerHTML = toy.html(texts.toys[k - 1]);
    el.setAttribute('aria-label', texts.toys[k - 1].label);
  } else {
    el.innerHTML = '<div class="in"><span class="free">' + pad(k) + '</span></div>';
    el.setAttribute('aria-hidden', 'true');
  }
  article.after(el);
  return { k, el, inn: el.querySelector('.in'), seen: false, toy };
});

/* The scene, or its flat version when the browser has no WebGL */
const cv = $('[data-gl]');
let scene = null, still = '';
const build = () => {
  st.word = still = '';
  try { scene = makeGL(cv); } catch (e) { scene = null; }
  if (scene) return;
  // A canvas that has given a WebGL context cannot give a 2D one: the flat scene has its own.
  const flat = $('[data-flat]');
  flat.hidden = false; cv.hidden = true;
  scene = makeFlat(flat);
};
on(cv, 'webglcontextlost', (e) => { e.preventDefault(); scene = null; });
on(cv, 'webglcontextrestored', () => build());

/* Where we are: s is the drawn position, to the wanted one, base the project we are leaving */
const keyOf = (k) => (k ? projects[k - 1].id : '');
const fromHash = () => {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === 'projects') return 1; // the section of the first shelf
  return projects.findIndex((p) => p.id === h) + 1;
};
const first = fromHash();
const start = performance.now();
const intro = first ? 10 : 0; // a link to a project skips the entrance
const st = { s: first, v: 0, f: first, to: first, base: first, wheel: -1e9, drag: null, px: 0, py: 0, word: '', q: 1 };
const ptr = { x: 0, y: 0, t: -1e9, in: false };
const go = (k) => { st.to = st.base = cl(k, 0, N); st.wheel = -1e9; };
const lim = (v) => cl(v, Math.max(0, st.base - 1), Math.min(N, st.base + 1));
const settle = () => { const d = st.to - st.base; go(Math.abs(d) > .08 ? st.base + Math.sign(d) : st.base); };

let lock = 0;
on(root, 'wheel', (e) => {
  if (e.ctrlKey) return; // zoom
  e.preventDefault();
  const n = performance.now();
  if (n < lock) { if (Math.abs(e.deltaY) > 3) lock = Math.max(lock, Math.min(n + 90, lock + 90)); return; }
  st.to = lim(st.to + cl(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * .0016); st.wheel = n;
  if (Math.abs(st.to - st.base) > .16) { settle(); lock = n + 1500; }
}, { passive: false });

/* Dragging the page. On a button it only starts after 10 px, so that a tap is still a tap. */
const OWN_DRAG = 'input,[data-phone],[data-face],[data-mem],[data-hold]';
const drop = () => {
  const d = st.drag; if (!d) return;
  st.drag = null; root.classList.remove('dragging');
  if (d.on) settle();
};
on(root, 'pointerdown', (e) => {
  if (e.button || !e.isPrimary || e.target.closest(OWN_DRAG)) return;
  st.drag = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, soft: !!e.target.closest('a,button,[data-spin]') };
});
on(root, 'pointermove', (e) => {
  const r = root.getBoundingClientRect();
  ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.t = performance.now(); ptr.in = true;
  const d = st.drag; if (!d || d.id !== e.pointerId) return;
  if (!d.on) {
    const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y);
    if (d.soft && dx > 10 && dx > dy) { st.drag = null; return; }
    if (dy < (d.soft ? 10 : 3)) return;
    d.on = true; d.y = e.clientY; root.classList.add('dragging');
    try { root.setPointerCapture(e.pointerId); } catch (_) { /* the pointer has already gone */ }
  }
  st.to = lim(st.base + (d.y - e.clientY) / 520);
});
on(root, 'pointerup', drop); on(root, 'pointercancel', drop);
on(root, 'pointerleave', () => { ptr.in = false; });
on(root, 'dragstart', (e) => e.preventDefault());

/* Links, keys and focus */
on(root, 'click', (e) => {
  const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.matches('[data-home]')) { e.preventDefault(); go(0); }
  if (a.matches('[data-go]')) {
    e.preventDefault(); const k = Number(a.dataset.go); go(k);
    if (e.detail === 0) projects[k - 1].querySelector('h2').focus({ preventScroll: true }); // from the keyboard: read it
  }
  if (a.matches('[data-lang]')) a.href = a.getAttribute('href').split('#')[0] + location.hash;
});
on(idx, 'keydown', (e) => {
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
  e.preventDefault(); go(Math.max(1, st.base + d)); $('[data-go="' + st.base + '"]').focus();
});
on(document, 'keydown', (e) => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input')) return;
  if (e.key === ' ' && e.target.closest('a,button')) return;
  const k = { ArrowDown: st.base + 1, PageDown: st.base + 1, ' ': st.base + (e.shiftKey ? -1 : 1), ArrowUp: st.base - 1, PageUp: st.base - 1, Home: 0, End: N }[e.key];
  if (k === undefined) return;
  e.preventDefault(); if (e.repeat) return; go(k);
});
// Every project stays readable for a screen reader; the scene follows the focus.
on(root, 'focusin', (e) => {
  const a = e.target.closest('article[data-t]'); if (a && Number(a.dataset.t) !== st.base) go(Number(a.dataset.t));
});
on(window, 'hashchange', () => { const k = fromHash(); if (k || !location.hash) go(k); });

/* What the toys need from the page */
const burst = (els, reach) => {
  if (calm()) return;
  els.forEach((el, i) => {
    const a = -Math.PI / 2 + (i / els.length - .5) * 2.6 + (Math.random() - .5) * .3, d = reach * (.7 + Math.random() * .5);
    el.animate([{ translate: '0 0', scale: '.3', opacity: 1 }, { translate: Math.cos(a) * d + 'px ' + Math.sin(a) * d + 'px', scale: 1, opacity: 1, offset: .55 }, { translate: Math.cos(a) * d * 1.15 + 'px ' + (Math.sin(a) * d + reach * .35) + 'px', scale: '.6', opacity: 0 }], { duration: 1300, delay: i * 30, easing: 'cubic-bezier(.15,.8,.3,1)' });
  });
};
// Pointer position inside a toy, in its own units.
const at = (inn, sc) => {
  const r = inn.getBoundingClientRect(), b = root.getBoundingClientRect(), x = ptr.x + b.left, y = ptr.y + b.top;
  return { x: (x - r.left) / sc, y: (y - r.top) / sc, in: ptr.in && x > r.left && x < r.right && y > r.top && y < r.bottom };
};
cards.forEach((c) => {
  if (c.toy) Object.assign(c, c.toy.mount(c.el, { t: texts.toys[c.k - 1], $: (s) => c.el.querySelector(s), $$: (s) => Array.from(c.el.querySelectorAll(s)), on, at, ptr, st, burst }));
  else c.enter = () => { if (!calm()) c.el.querySelector('.free').animate([{ translate: '0 160px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 1300, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'backwards' }); };
});

/* The giant word of the cover */
const LET = ['r', 'w', 'x', 'c', 'e'], wc = document.createElement('canvas');
const layout = (W, H, phone) => {
  const m = phone ? 16 : W * .042, gap = phone ? 7 : W * .012, top = phone ? 84 : 92, bot = H - (phone ? 330 : Math.min(H * .29, W * .1 + 92)), w = (W - 2 * m - gap * 4) / 5, h = Math.max(40, bot - top);
  return LET.map((l, i) => ({ l, x: m + i * (w + gap), y: top, w, h }));
};
const paint = (L, D) => {
  const key = [L[0].w, L[0].h, D].join(); if (key === st.word) return; st.word = key;
  const cw = Math.ceil(L[0].w * D) + 4, ch = Math.ceil(L[0].h * D) + 4; wc.width = cw * 5; wc.height = ch;
  const c = wc.getContext('2d');
  L.forEach((l, i) => { c.setTransform(D, 0, 0, D, i * cw + 2, 2); c.fillStyle = '#FFF'; c.fill(new Path2D(glyph(l.l, l.w, l.h, 1, .5)), 'evenodd'); });
  scene.word(wc); st.cell = [cw, ch];
};

let raf = 0, prev = start, shown = -1;
const late = $$('[data-late]'), panels = $$('[data-t]'), seed = $('[data-seed]'), spoken = $('[data-spoken]');
const setStyle = (() => { const old = {}; return (k, v) => { if (old[k] !== v) { old[k] = v; root.style.setProperty(k, v); } }; })();

/* Sizes of the screen: they only change with the window. On short screens the texts and the strand get closer
   and the toy smaller, so that nothing is cut or on top of something else. */
let G = null;
const measure = (W, H) => {
  const phone = W <= 760 && (H >= 480 || H >= W), low = !phone && H < 560, m = W * .042, short = phone ? 1 - cl((H - 600) / 210) : 0;
  root.classList.toggle('low', low);
  const ps = phone ? mix(16.5, 15, short) : low ? cl(H / 26, 13.5, 17) : cl(Math.min(W / 64, H / 39), 17, 32);
  setStyle('--ps', ps.toFixed(1) + 'px');
  const DW = phone ? 430 : 640, DH = phone ? 370 : 560, k = phone ? .5 : cl(Math.min(H / 900, W / 1300), .4, 1.7);
  const L = layout(W, H, phone), g = { W, H, phone, m, k, DW, DH, L, R0: phone ? mix(26, 20, short) : 84 * k, R1: phone ? Math.min(62, L[0].h * .16) : 150 * k };
  if (phone) {
    setStyle('--ts', Math.min((W - 40) / 3.7, H * mix(.068, .06, short)).toFixed(1) + 'px');
    const tall = Math.max(...projects.map((p) => p.offsetHeight)), top = Math.min(H * .6, H - 54 - tall), gap = mix(50, 35, short);
    setStyle('--top', top.toFixed(1) + 'px');
    g.sc = cl(Math.min((W - 32) / DW, (top - 78 - gap - g.R0 * 1.17 - 11) / DH), .3, 9);
    g.cw = DW * g.sc; g.ch = DH * g.sc; g.cx = W / 2; g.cy = 78 + g.ch / 2; g.ay = g.cy + g.ch / 2 + gap;
  } else {
    // The toy always ends above the strand: nothing steps on it.
    g.ay = H * .872; g.dna = 84 * k * 1.17 + 14 * k;
    g.sc = Math.min(W * .47 / DW, (g.ay - g.dna - 18 * k - (low ? 64 : 84)) / DH); g.cw = DW * g.sc; g.ch = DH * g.sc;
    g.cx = W - m - g.cw / 2; g.cy = g.ay - g.dna - 18 * k - g.ch / 2;
    const room = g.ay - g.dna - 10 - (low ? 68 : H * .12) - ps * (low ? 9.9 : 11.7);
    setStyle('--ts', Math.max(24, Math.min((W - g.cw - m * 2.7) / 3.62, H * .168, room / 1.72)).toFixed(1) + 'px');
  }
  return g;
};
if (document.fonts) document.fonts.ready.then(() => { G = null; });

const frame = (now) => {
  raf = requestAnimationFrame(frame);
  const raw = (now - prev) / 1000, dt = cl(raw, 0, .1); prev = now;
  const W = root.clientWidth, H = root.clientHeight; if (!W || !H) return;
  // Below about 45 frames per second, lower the resolution instead of moving in jumps.
  st.ms = mix(st.ms || .016, dt, .04);
  if (now - start > 2500 && now > (st.qt || 0) && st.ms > .023 && st.q > .7) { st.q *= .8; st.qt = now + 1200; }
  const D = Math.min(2, devicePixelRatio || 1) * st.q;
  if (st.wheel > 0 && now - st.wheel > 160) { st.wheel = -1e9; settle(); }
  // Smoothed twice: it starts slowly, stops slowly and never bounces.
  if (calm()) { st.s = st.f = Math.round(st.to); st.v = 0; } else {
    st.f += (st.to - st.f) * (1 - Math.exp(-dt * 2.7));
    const w = 3.1; for (let i = 0; i < 4; i++) { st.v += ((st.f - st.s) * w * w - 2 * w * st.v) * dt / 4; st.s += st.v * dt / 4; }
  }
  const s = cl(st.s, 0, N), t = calm() ? 1e9 : (now - start) / 1000 + intro, T = calm() ? 0 : (now - start) / 1000;
  const k0 = Math.round(s), a = Math.min(Math.floor(s), N - 1), f = s - a;
  const near = 1 - Math.abs(s - k0) * 2, o = k0 >= 1 ? cl(near * 1.06) : 0, cov = ease(1 - s * 1.1), mid = Math.sin(Math.PI * cl(f)) * (1 - cov);
  const slow = 1 - Math.exp(-dt * 1.6), look = ptr.in && !calm();
  st.px += ((look ? ptr.x / W - .5 : 0) - st.px) * slow; st.py += ((look ? ptr.y / H - .5 : 0) - st.py) * slow;

  if (!G || G.W !== W || G.H !== H) G = measure(W, H);
  const { phone, m, k, DW, DH, sc, cw, ch, cx, cy, ay, L } = G;
  const game = cards[GAME - 1], soil = mixc(hex('#9A9D9C'), hex('#4DB57A'), ease(game.wipe() * 1.25)), wet = (i) => (i === GAME ? [soil].concat(pal(i).slice(1)) : pal(i));
  if (k0 !== GAME && Math.abs(s - GAME) > .9) game.reset();
  const wave = ease((f - .1) / .8), A = wet(a), B = wet(a + 1), hue = ease((f - .36) / .28);
  const wcy = L[0].y + L[0].h * .5;
  const big = Math.max(cov, mid), R = mix(G.R0, G.R1, big), fat = phone ? G.R1 / 62 : 1, pitch = mix(phone ? 170 : 440 * k, phone ? 330 : 780 * k, big);
  const tilt = mix(mix(phone ? 0 : .035, a % 2 ? -.2 : .24, mid), phone ? Math.min(.5, Math.atan2(L[0].h * .62, W)) : Math.atan2(L[0].h * .42, W), cov), travel = 900 * k;
  const U = {
    uRes: [W, H], uC: [W / 2, mix(mix(ay, H * .56, mid), wcy, cov)], uAng: Math.PI / 2 + tilt,
    uR: R, uPitch: pitch, uOff: s * travel, uPh: T * .16 + st.px * .5 + .4,
    uGrow: ease((t - .9) / 3.4), uL: Math.hypot(W, H) * .6, uT: T,
    uTube: mix(phone ? 5 : 14 * k, phone ? 12 * fat : 27 * k, big), uRung: mix(phone ? 2.2 : 5 * k, phone ? 4.6 : 9 * k, big), uGap: pitch / 10.5,
    uA: A[0], uB: B[0], uS: mixc(A[1], B[1], hue), uW: wave, uMax: Math.hypot(W, H) * .78, uBg: wave > .5 ? B[0] : A[0], uInk: hex('#FFF3EA'), uShade: hex('#A8331A'),
    uL1: [0, 0, 1, 1], uL2: [0, 0, 1, 1], uLs: 0, cols: [1, 2, 3, 4].flatMap((i) => mixc(A[i], B[i], hue)),
  };
  setStyle('background-color', css(wet(k0)[0])); setStyle('color', css(pal(k0)[5]));
  if (scene) {
    const cv2 = scene.canvas;
    if (cv2.width !== Math.round(W * D) || cv2.height !== Math.round(H * D)) { cv2.width = Math.round(W * D); cv2.height = Math.round(H * D); still = ''; }
    paint(L, D);
    const lift = ease(s * 1.15), [bw, bh] = st.cell;
    const letters = s > .98 ? [] : L.map((l, i) => {
      const under = i % 2 === 0, z = under ? -1 : 1;
      return { under, i, uv: [i / 5, 0, .2, 1], box: [l.x - 2 / D + st.px * 12 * z, l.y - 2 / D + st.py * 8 * z + (1 - outX((t - .2 - i * .16) / 2.4)) * H * 1.08 - lift * (H * 1.02 + i * 70), bw / D, bh / D] };
    });
    if (letters.length) { U.uL1 = letters[1].box; U.uL2 = letters[3].box; U.uLs = 1; }
    // With reduced motion nothing moves by itself: draw again only when something has changed.
    const now2 = calm() ? [W, H, D, s, soil].join() : '';
    if (!now2 || now2 !== still) { still = now2; scene.draw(U, letters); }
  }

  // The seed: a pair of bases that rises from the strand and becomes the toy.
  const ox = (k0 - s) * travel * .55, q = cl((o - .1) / .9), rise = ease(q / .62), baseY = U.uC[1] - (cx - W / 2) * Math.tan(tilt);
  const show = o > .1 && !!SEED[k0] && q < .995, z = ease((q - .42) / .3);
  seed.style.visibility = show ? 'visible' : 'hidden';
  if (show) {
    const h = mix(R * 1.5, 150 * sc, ease(q / .5)), w = mix(12 * k, 150 * sc, ease((q - .16) / .36)), y = mix(baseY, k0 === GAME ? baseY - 60 * k : cy, rise);
    Object.assign(seed.style, { backgroundColor: SEED[k0], width: w + 'px', height: h + 'px', transform: 'translate(' + (cx + ox - w / 2).toFixed(1) + 'px,' + (y - h / 2).toFixed(1) + 'px) scale(' + (1 + z * .9).toFixed(3) + ')', opacity: (1 - z).toFixed(3) });
  }

  cards.forEach((c) => {
    const el = c.el; let geo;
    if (c.k !== k0 || o <= .1) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; c.seen = false; return; }
    el.style.visibility = 'visible';
    if (c.k === GAME) {
      const K = phone ? .46 * Math.min(1, sc / .8) : 1.12 * k, e = ease((q - .12) / .88);
      geo = { W, H, gy: phone ? 78 + ch - 4 : ay - G.dna - 26 * k, K, px: phone ? W * .26 : cx - cw / 2 + 96 * K };
      el.style.clipPath = e > .999 ? '' : 'circle(' + (e * Math.hypot(W, H) * 1.02).toFixed(1) + 'px at ' + (cx + ox).toFixed(1) + 'px ' + (baseY - 40 * k).toFixed(1) + 'px)';
      const z = cl(cw / (phone ? 340 : 450), .5, 1);
      Object.assign(c.hud.style, { left: cx - cw / 2 + 'px', width: cw / z + 'px', transform: z < 1 ? 'scale(' + z.toFixed(3) + ')' : '', top: (phone ? 78 : cy - ch / 2) + 'px', opacity: ease((q - .7) / .3) });
    } else {
      const grows = c.k === 2, e = grows ? ease(q / .8) : ease((q - .34) / .5);
      Object.assign(el.style, { width: cw + 'px', height: ch + 'px', left: cx + ox - cw / 2 + 'px', top: cy - ch / 2 + 'px', transform: grows ? 'scale(' + mix(.05, 1, ease((q - .15) / .7)).toFixed(4) + ',' + mix(.3, 1, e).toFixed(4) + ')' : 'translateY(' + ((1 - e) * 90 * sc).toFixed(1) + 'px)' });
      Object.assign(c.inn.style, { opacity: grows ? 1 : e.toFixed(3), width: DW + 'px', height: DH + 'px', transform: 'translate(-50%,-50%) scale(' + sc.toFixed(4) + ')' });
    }
    if ((q > .56 || (c.k === GAME && q > .02)) && !c.seen) { c.seen = true; if (c.enter) c.enter(now); }
    if (c.seen && c.step) c.step(now, dt, c.inn, sc, el, geo);
  });

  late.forEach((el, i) => { const e = ease((t - 2.9 - i * .15) / 1.4); el.style.opacity = e >= 1 || (el.dataset.t && !el.hasAttribute('data-on')) ? '' : e; });
  const io = idx.contains(document.activeElement) ? 1 : ease((t - 3.2) / 1.2) * (phone ? 1 : 1 - cov);
  idx.style.opacity = io; idx.style.pointerEvents = io < .3 ? 'none' : '';
  const goal = Math.round(st.to), ready = Math.abs(s - goal) < (goal ? .13 : .1) ? goal : -1;
  if (ready !== st.txt) { st.txt = ready; panels.forEach((el) => el.toggleAttribute('data-on', Number(el.dataset.t) === ready)); }
  if (goal !== shown) {
    const h = projects[goal - 1];
    if (shown >= 0) {
      const url = location.pathname + location.search + (goal ? '#' + keyOf(goal) : '');
      history.replaceState(null, '', url);
      if (!h || !h.contains(document.activeElement)) spoken.textContent = h ? h.dataset.name : '';
    }
    shown = goal; if (theme) theme.content = css(pal(goal)[0]);
    $$('[data-go]').forEach((b) => {
      if (Number(b.dataset.go) !== goal) { b.removeAttribute('aria-current'); return; }
      b.setAttribute('aria-current', 'true');
      if (idx.scrollWidth > idx.clientWidth) idx.scrollLeft = b.offsetLeft - idx.clientWidth / 2;
    });
  }
};

/* A hidden tab draws nothing */
const run = () => { cancelAnimationFrame(raf); if (!document.hidden) { prev = performance.now(); st.ms = .016; raf = requestAnimationFrame(frame); } };
on(document, 'visibilitychange', run);
build(); root.setAttribute('data-ready', ''); run();
