// 005 Graybox Factory: the whole screen is the game. The knight of the logo, three companions and monsters.
import { cl, mix, ease, outX, back, spring, calm } from '../maths.js';

export const html = (t) => `<button class="g-game" data-game type="button" aria-label="${t.game}"></button>
<canvas class="g-canvas" data-cv2 aria-hidden="true"></canvas>
<div class="g-hud" data-hud><p><span class="g-score" data-score>0</span><span data-bot2>${t.aiPlays}</span><span data-you hidden>${t.youPlay}</span></p>
<button class="btn pill g-art" data-art type="button"><span data-a0>${t.art}</span><span data-a1 hidden>${t.replay}</span></button>
<div role="group" aria-label="${t.choose}" class="cls g-cls">${t.heroes.map((h, i) => `<button data-cls="${i}" class="ck" type="button" aria-pressed="${!i}">${h}</button>`).join('')}</div></div>`;

export const mount = (card, { $, $$, on, st }) => {
  const c2 = $('[data-cv2]'),
    game = $('[data-game]'),
    art = $('[data-art]'),
    ctx = c2.getContext('2d'),
    bot2 = $('[data-bot2]'),
    you = $('[data-you]'),
    score = $('[data-score]'),
    hud = $('[data-hud]');
  const G = {
    mob: [],
    bits: [],
    shot: [],
    fx: [],
    d: 0,
    you: -1e9,
    hit: -1e9,
    art: false,
    wipe: 0,
    n: 0,
    next: 0,
    atk: -1e9,
    combo: 0,
    cls: 0,
    dash: 0,
    goal: 0,
    fired: true,
    gray: 0,
    cast: -1e9,
    picked: false,
    swap: -1e9,
    turn: 0,
  };
  const DUR = [380, 460, 560, 660],
    WAIT = [360, 430, 640, 740],
    FIRE = [110, 150, 230, 260],
    picks = $$('[data-cls]');
  const setArt = (v) => {
    G.art = v;
    if (v) {
      G.cast = performance.now();
      G.atk = G.cast;
      G.fired = true;
      G.combo = 2;
    }
    $('[data-a0]').hidden = v;
    $('[data-a1]').hidden = !v;
  };
  const count = (n) => {
    G.n = Math.max(0, n);
    score.textContent = String(G.n);
    if (n && !calm()) score.animate([{ scale: 1.25 }, { scale: 1 }], { duration: 450, easing: 'cubic-bezier(.2,1.4,.4,1)' });
  };
  const spark = (x, y, n, c, f = 1) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28,
        v = (90 + Math.random() * 260) * f;
      G.bits.push({ x, y, vx: Math.cos(a) * v + 60, vy: Math.sin(a) * v - 120 * f, l: 1, r: 4 + Math.random() * 8, c });
    }
  };
  const attack = (now) => {
    if (now - G.atk < WAIT[G.cls] || now - G.cast < 900) return;
    G.atk = now;
    G.fired = false;
    G.combo = (G.combo + 1) % 3;
  };
  const pick = (i) => {
    if (i !== G.cls) {
      G.cls = i;
      G.swap = performance.now();
      G.atk = -1e9;
      G.combo = 1;
      spark(0, 80, 18, ['#E5323E', '#17A3B0', '#FFC23D', '#7DF07A'][i], 0.9);
      G.fx.push({ k: 'ring', x: 0, y: 80, t: 0, c: '#FFFFFF', r: 130 });
    }
    picks.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  };
  const mine2 = () => {
    const n = performance.now();
    if (n - G.you > 7000) count(0);
    G.you = n;
    G.picked = true;
    return n;
  };
  on(game, 'click', () => attack(mine2()));
  picks.forEach((b, i) =>
    on(b, 'click', () => {
      const n = mine2();
      pick(i);
      attack(n);
    }),
  );
  on(art, 'click', () => {
    if (G.art) {
      setArt(false);
      G.gray = 0;
    } else setArt(true);
  });
  const enter = () => {
    G.mob = [];
    G.bits = [];
    G.shot = [];
    G.fx = [];
    G.wipe = calm() ? 1 : 0;
    setArt(calm());
    G.cast = -1e9;
    G.atk = -1e9;
    G.gray = performance.now() + 900;
    count(0);
    G.next = 0;
    G.picked = false;
    G.turn = performance.now();
    pick(0);
  };
  const Q = (x, y, w, h, r, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  const PG = (c, ...p) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.closePath();
    ctx.fill();
  };
  const turn = (x, y, a, f) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    f();
    ctx.restore();
  };
  const legs = (a, p, c, boot, y = -36, w = 15) =>
    [Math.PI, 0].forEach((o, i) => {
      const s = Math.sin(p + o),
        l = Math.max(0, Math.cos(p + o)) * 13;
      turn(i ? 5 : -5, y, -s * 0.85, () => {
        Q(-w / 2, 0, w, 24 - l * 0.4, 6, i ? c : a ? '#4A1E70' : '#5E5E5E');
        turn(0, 21 - l * 0.4, l * 0.06 + s * 0.25, () => {
          Q(-w / 2 - 1, 0, w + 3, 14, a ? 5 : 0, boot);
          Q(-w / 2 - 1, 8, w + 11, 8, a ? 4 : 0, boot);
        });
      });
    });
  // The hero comes from the logo: pixel plume, golden visor, gem and purple mechanical arm.
  const knight = (a, p, k, now) => {
    const g = (c, v) => (a ? c : v),
      b = Math.abs(Math.sin(p)) * 5,
      lean = 0.1 + (k < 1 ? 0.16 * Math.sin(k * Math.PI) : 0);
    ctx.save();
    ctx.translate(0, -b);
    legs(a, p, g('#7A3FA8', '#767676'), g('#8A4A22', '#4C4C4C'));
    ctx.rotate(lean);
    turn(12, -88, 0.9 - Math.sin(p) * 0.7, () => {
      Q(-7, 0, 14, 26, g(7, 0), g('#B9B3A8', '#8E8E8E'));
      Q(-9, 20, 18, 18, a ? 6 : 0, g('#8C8F98', '#7B7B7B'));
    });
    const sw = Math.sin(p * 2) * 4;
    PG(g('#5B2A8C', '#6B6B6B'), -21, -64, 21, -64, 30 + sw, -26, 8, -31, -10, -24, -33 - sw, -30);
    if (a) {
      ctx.strokeStyle = '#F2B544';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(29 + sw, -29);
      ctx.lineTo(8, -35);
      ctx.lineTo(-10, -28);
      ctx.lineTo(-32 - sw, -33);
      ctx.stroke();
      Q(-22, -69, 44, 9, 3, '#8A4A22');
      Q(-4, -70, 11, 11, 3, '#F2B544');
    }
    PG(g('#EAE5DB', '#DADADA'), -25, -98, 22, -102, 29, -82, 20, -64, -18, -64, -28, -80);
    PG(g('#BFB8AC', '#AFAFAF'), -25, -98, -6, -92, -10, -64, -18, -64, -28, -80);
    if (a) {
      PG('#0F6E66', 4, -90, 18, -92, 24, -82, 16, -73, 5, -75, 0, -83);
      PG('#2FE0C6', 7, -88, 16, -89, 20, -82, 14, -76, 7, -78, 4, -83);
    }
    const pw = g('#8C1420', '#8A8A8A'),
      pr = g('#E5323E', '#9C9C9C'),
      pl = g('#FF6A5E', '#ABABAB');
    for (let i = 0; i < 6; i++) {
      const w = Math.sin(now / 130 - i * 0.7) * (1 + i * 1.3),
        x = -4 - i * 10,
        y = -152 + i * i * 1.5 + w;
      Q(x, y, 13, 13, 0, i % 3 === 1 ? pl : pr);
      if (i > 0) Q(x + 2, y + 12, 12, 10, 0, pw);
      if (i > 1 && i < 5) Q(x - 1, y - 9, 11, 10, 0, pr);
    }
    Q(-21, -142, 45, 42, a ? 4 : 0, g('#8C8F98', '#A6A6A6'));
    Q(-21, -142, 13, 42, a ? 4 : 0, g('#666A75', '#8E8E8E'));
    Q(-8, -146, 28, 8, 0, g('#B5B8C0', '#BDBDBD'));
    Q(2, -134, 30, 31, a ? 3 : 0, g('#F4CE82', '#CFCFCF'));
    Q(2, -134, 30, 6, a ? 3 : 0, g('#FFE6AE', '#DCDCDC'));
    [8, 16.5, 25].forEach((x) => Q(x, -124, 4.5, 15, 1, g('#1B1420', '#5A5A5A')));
    const arm = k < 1 ? mix(-2.4, 0.75, ease(k * 1.5)) : -0.02 + Math.sin(p) * 0.18;
    turn(-6, -90, arm - lean, () => {
      if (a) {
        ctx.shadowColor = '#C46BFF';
        ctx.shadowBlur = 14;
      }
      Q(-3, -8, 34, 16, a ? 8 : 0, g('#7B3FF2', '#838383'));
      ctx.shadowBlur = 0;
      if (a) {
        Q(4, -3, 20, 5, 2, '#D9A6FF');
      }
      Q(26, -10, 20, 20, a ? 6 : 0, g('#5A21C9', '#6E6E6E'));
      turn(37, 0, k < 1 ? -1.25 + ease(k * 1.5) * 0.9 : -0.95, () => {
        Q(8, -13, 7, 26, 2, g('#F2B544', '#A9A9A9'));
        PG(g('#FFFFFF', '#EDEDED'), 14, -7, 78, -6, 90, 0, 78, 7, 14, 7);
        PG(g('#BFE9FF', '#C6C6C6'), 14, 0, 90, 0, 78, 7, 14, 7);
      });
    });
    ctx.restore();
    if (k < 0.75) {
      const f = cl(k / 0.75),
        q = Math.sin(f * Math.PI);
      ctx.save();
      ctx.translate(18, -84);
      ctx.rotate(mix(-1.4, 0.5, f));
      ctx.globalAlpha = q * 0.9;
      ctx.fillStyle = g('#FFFFFF', '#F5F5F5');
      ctx.beginPath();
      ctx.arc(0, 0, 108, -1.1, 1, false);
      ctx.quadraticCurveTo(96, 6, Math.cos(-1.1) * 108, Math.sin(-1.1) * 108);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  };
  const archer = (a, p, k) => {
    const g = (c, v) => (a ? c : v),
      b = Math.abs(Math.sin(p)) * 5;
    ctx.save();
    ctx.translate(0, -b);
    legs(a, p, g('#0E6E78', '#7A7A7A'), g('#5B3A22', '#505050'), -32, 12);
    ctx.rotate(0.1);
    PG(g('#0C5C66', '#8A8A8A'), -14, -78, -44 - Math.sin(p * 2) * 6, -44, -30, -32, -8, -46);
    PG(g('#17A3B0', '#C2C2C2'), -16, -80, 15, -80, 20, -32, -20, -32);
    Q(-18, -50, 37, 7, 2, g('#5B3A22', '#8C8C8C'));
    Q(-15, -112, 32, 32, a ? 13 : 0, g('#F3C39B', '#D2D2D2'));
    PG(g('#0E7C88', '#A2A2A2'), -20, -80, -21, -112, -2, -126, 20, -114, 13, -106, -4, -106, -6, -82);
    if (a) {
      Q(5, -100, 5, 9, 2, '#1B1420');
      Q(13, -100, 5, 9, 2, '#1B1420');
    }
    const pull = k < 1 ? 1 - k : 0;
    turn(12, -66, -0.05, () => {
      Q(-4, -5, 26, 10, a ? 5 : 0, g('#F3C39B', '#B5B5B5'));
      ctx.strokeStyle = g('#8A4A22', '#6E6E6E');
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(8, 0, 32, -1.15, 1.15);
      ctx.stroke();
      ctx.strokeStyle = g('#FFF3D6', '#EFEFEF');
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(21, -29);
      ctx.lineTo(21 - pull * 20, 0);
      ctx.lineTo(21, 29);
      ctx.stroke();
    });
    ctx.restore();
  };
  const mage = (a, p, k, now) => {
    const g = (c, v) => (a ? c : v),
      b = Math.abs(Math.sin(p)) * 5;
    ctx.save();
    ctx.translate(0, -b);
    legs(a, p, g('#B02A6B', '#7A7A7A'), g('#3A1D4F', '#505050'), -26, 12);
    ctx.rotate(0.08);
    PG(g('#E8478F', '#BDBDBD'), -13, -78, 13, -78, 25 + Math.sin(p * 2) * 3, -20, -27, -20);
    PG(g('#FFC23D', '#D5D5D5'), -4, -78, 4, -78, 7, -20, -7, -20);
    Q(-14, -108, 30, 32, a ? 13 : 0, g('#8C5A3C', '#D2D2D2'));
    if (a) {
      Q(5, -97, 5, 9, 2, '#1B1420');
      Q(12, -97, 5, 9, 2, '#1B1420');
    }
    PG(g('#C22F75', '#A2A2A2'), -20, -104, 23, -104, 8, -122, -24 + Math.sin(now / 190) * 5, -152);
    Q(-28, -108, 58, 9, a ? 5 : 0, g('#FFC23D', '#8F8F8F'));
    const c = k < 1 ? Math.sin(k * Math.PI) : 0;
    turn(20 + c * 8, -60, 0.16 + c * 0.35, () => {
      Q(-3, -48, 7, 92, 3, g('#5B3A22', '#7C7C7C'));
      if (a) {
        ctx.shadowColor = '#FFE14A';
        ctx.shadowBlur = 16 + c * 26;
      }
      ctx.fillStyle = g('#FFF1A8', '#EDEDED');
      ctx.beginPath();
      if (a) ctx.arc(0, -56, 11 + c * 5, 0, 7);
      else ctx.rect(-10, -66, 20, 20);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    ctx.restore();
  };
  const necro = (a, p, k, now) => {
    const g = (c, v) => (a ? c : v),
      b = Math.sin(now / 420) * 5 + 8,
      c = k < 1 ? Math.sin(k * Math.PI) : 0,
      sw = Math.sin(p * 2) * 5;
    ctx.save();
    ctx.translate(0, -b);
    ctx.rotate(0.07);
    PG(g('#2A1B4A', '#6E6E6E'), -17, -92, 16, -92, 27 + sw, -22, 18 + sw, -8, 10, -20, 2, -4, -8, -18, -18, -2 - sw, -26, -16, -46 - sw * 1.6, -10, -30, -48);
    PG(g('#45307A', '#8C8C8C'), -8, -92, 12, -92, 15, -24, 3, -10, -9, -22);
    Q(-15, -61, 30, 7, 2, g('#7DF07A', '#A8A8A8'));
    Q(-4, -64, 11, 12, 2, g('#D9FFD0', '#C4C4C4'));
    PG(g('#1B1233', '#7A7A7A'), -24, -88, -31, -122, -8, -148, 22, -134, 27, -106, 18, -88);
    Q(-7, -128, 31, 27, a ? 11 : 0, g('#F1EEE0', '#DADADA'));
    Q(0, -106, 20, 10, a ? 3 : 0, g('#F1EEE0', '#D0D0D0'));
    if (a) {
      ctx.shadowColor = '#7DF07A';
      ctx.shadowBlur = 10 + c * 14;
    }
    [1, 13].forEach((x) => Q(x, -120, 8, 10, a ? 4 : 0, g('#1B1233', '#5A5A5A')));
    if (a) {
      [3.5, 15.5].forEach((x) => Q(x, -117, 4, 5, 2, '#7DF07A'));
      ctx.shadowBlur = 0;
      Q(4, -101, 2, 5, 0, '#1B1233');
      Q(9, -101, 2, 5, 0, '#1B1233');
      Q(14, -101, 2, 5, 0, '#1B1233');
    }
    turn(12, -80, -0.5 - c * 1.2, () => {
      Q(-5, -6, 30, 13, a ? 6 : 0, g('#45307A', '#8C8C8C'));
      Q(20, -6, 13, 12, a ? 5 : 0, g('#F1EEE0', '#D0D0D0'));
    });
    turn(34 + c * 10, -74 - c * 26, 0.1 + c * 0.2, () => {
      Q(-4, -34, 7, 104, 3, g('#6B5A48', '#7C7C7C'));
      if (a) {
        ctx.shadowColor = '#7DF07A';
        ctx.shadowBlur = 16 + c * 34;
      }
      Q(-14, -62, 28, 24, a ? 10 : 0, g('#E4FFD9', '#E6E6E6'));
      Q(-8, -42, 16, 9, 2, g('#E4FFD9', '#DADADA'));
      ctx.shadowBlur = 0;
      [-9, 2].forEach((x) => Q(x, -55, 7, 8, a ? 3 : 0, g('#1E7A3C', '#6A6A6A')));
      PG(g('#6B5A48', '#7C7C7C'), -14, -56, -26, -72, -10, -62);
      PG(g('#6B5A48', '#7C7C7C'), 14, -56, 26, -72, 10, -62);
    });
    ctx.restore();
  };
  const HERO = [knight, archer, mage, necro],
    TALL = [1.42, 1.62, 1.55, 1.42];
  const beast = (a, m, now) => {
    const g = (c, v) => (a ? c : v),
      t = (now / 1000) * 6 + m.s,
      white = now - m.hitT < 110;
    const col = (c, v) => (white ? '#FFFFFF' : g(c, v));
    const eye = (x, y, r) => {
      if (!a) return;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#1B1420';
      ctx.beginPath();
      ctx.arc(x - r * 0.35, y + 1, r * 0.5, 0, 7);
      ctx.fill();
    };
    if (m.k === 0) {
      const s = Math.sin(t * 1.3),
        h = 52 + s * 9,
        w = 74 - s * 9,
        y = Math.max(0, s) * -14;
      if (a) {
        ctx.fillStyle = col('#8E3BD6');
        ctx.beginPath();
        ctx.moveTo(-w / 2, y);
        ctx.bezierCurveTo(-w / 2 - 6, y - h * 1.25, w / 2 + 6, y - h * 1.25, w / 2, y);
        ctx.closePath();
        ctx.fill();
        Q(-w * 0.24, y - h * 0.82, 16, 7, 4, 'rgba(255,255,255,.35)');
        eye(-14, y - h * 0.48, 10);
        eye(8, y - h * 0.48, 10);
        PG('#FFFFFF', -14, y - 14, -8, y - 6, -2, y - 14);
        PG('#FFFFFF', 2, y - 14, 8, y - 6, 14, y - 14);
      } else Q(-w / 2, y - h, w, h, 0, col('', '#D4D4D4'));
    }
    if (m.k === 1) {
      const f = Math.sin(t * 2.4),
        y = -112 + Math.sin(t * 0.6) * 10;
      [-1, 1].forEach((s) => PG(col('#4B1D6B', '#9A9A9A'), s * 10, y - 6, s * 56, y - 26 - f * 26, s * 44, y - 2 - f * 10, s * 28, y + 6 - f * 4, s * 10, y + 10));
      if (a) {
        ctx.fillStyle = col('#6E2F9C');
        ctx.beginPath();
        ctx.arc(0, y, 23, 0, 7);
        ctx.fill();
        PG(col('#6E2F9C'), -18, y - 12, -15, y - 36, -3, y - 20);
        PG(col('#6E2F9C'), 18, y - 12, 15, y - 36, 3, y - 20);
        eye(-9, y - 3, 8);
        eye(8, y - 3, 8);
      } else Q(-20, y - 20, 40, 40, 0, col('', '#C4C4C4'));
    }
    if (m.k === 2) {
      const s = Math.sin(t * 0.8),
        y = -Math.abs(s) * 5;
      [-24, 12].forEach((x, i) => Q(x, y - 28 + (i ? s : -s) * 4, 24, 30, a ? 6 : 0, col('#4C5468', '#8A8A8A')));
      Q(-46, y - 112, 90, 92, a ? 18 : 0, col('#6B7690', '#B8B8B8'));
      Q(-46, y - 112, 90, 26, a ? 16 : 0, col('#8693AF', '#CACACA'));
      turn(-44, y - 88, 0.3 + s * 0.35, () => Q(-14, 0, 26, 66, a ? 12 : 0, col('#5B6580', '#A2A2A2')));
      turn(42, y - 88, -0.2 - s * 0.35, () => Q(-12, 0, 26, 66, a ? 12 : 0, col('#5B6580', '#A2A2A2')));
      if (a) {
        eye(-14, y - 74, 15);
        PG(col('#A6E34C'), 14, y - 112, 26, y - 134, 34, y - 110);
        Q(-30, y - 48, 34, 9, 4, '#2B3042');
      }
    }
  };
  const world = (W, H, gy, a, now, K, px) => {
    if (a) {
      const g = ctx.createLinearGradient(0, 0, 0, gy);
      g.addColorStop(0, '#FFB938');
      g.addColorStop(0.75, '#FFE28A');
      g.addColorStop(1, '#FFEDB5');
      ctx.fillStyle = g;
    } else ctx.fillStyle = '#C2C4C3';
    ctx.fillRect(0, 0, W, gy + 4);
    if (a) {
      ctx.fillStyle = '#FF7F5C';
      ctx.beginPath();
      ctx.arc(W * 0.8, gy - 250 * K, 104 * K, 0, 7);
      ctx.fill();
    }
    [
      [0.05, 520, 200, '#F6C667', '#B9BBBA'],
      [0.13, 380, 128, '#8CCB7E', '#AEB0AF'],
      [0.32, 290, 66, '#3FA66B', '#A2A4A3'],
    ].forEach(([v, g0, hh, ca, cg], L) => {
      const gap = g0 * K,
        n = Math.ceil(W / gap) + 3,
        sp = n * gap;
      for (let i = 0; i < n; i++) {
        const x = ((((i * gap - G.d * v * K) % sp) + sp) % sp) - gap * 1.4,
          h = (hh + ((i * 53) % 60)) * K;
        ctx.fillStyle = a ? ca : cg;
        if (a) {
          ctx.beginPath();
          if (L === 0) {
            ctx.moveTo(x - gap * 0.2, gy);
            ctx.lineTo(x + gap * 0.5, gy - h);
            ctx.lineTo(x + gap * 1.2, gy);
          } else ctx.ellipse(x + gap / 2, gy, gap * 0.72, h, 0, Math.PI, 0);
          ctx.fill();
        } else ctx.fillRect(x, gy - h, gap * 0.72, h);
      }
    });
    for (let i = 0; i < 7; i++) {
      const sp = W + 400 * K,
        x = ((((i * 310 * K - G.d * 0.62 * K) % sp) + sp) % sp) - 200 * K,
        h = (74 + ((i * 37) % 50)) * K;
      ctx.globalAlpha = W > 760 || W > H ? cl((x - W * 0.33) / (W * 0.08)) : 1;
      if (!a) {
        Q(x, gy - h, 44 * K, h, 0, '#939594');
        continue;
      }
      Q(x + 16 * K, gy - h * 0.4, 12 * K, h * 0.4, 0, '#7A3E1D');
      for (let j = 0; j < 3; j++) {
        const w = (24 + j * 9) * K,
          y = gy - h - 16 * K + j * h * 0.27;
        PG('#14613F', x + 22 * K, y, x + 22 * K + w, y + h * 0.4, x + 22 * K - w, y + h * 0.4);
      }
    }
    ctx.globalAlpha = 1;
    const soil = ctx.createLinearGradient(0, gy, 0, H),
      c = a ? '77,181,122' : '154,157,156';
    soil.addColorStop(0, 'rgba(' + c + ',1)');
    soil.addColorStop(0.45, 'rgba(' + c + ',.9)');
    soil.addColorStop(1, 'rgba(' + c + ',0)');
    ctx.fillStyle = soil;
    ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = a ? '#2B8A58' : '#7F8281';
    ctx.fillRect(0, gy, W, 11 * K);
    const shade = (x, w) => {
      ctx.fillStyle = 'rgba(0,0,0,.16)';
      ctx.beginPath();
      ctx.ellipse(x, gy + 5 * K, w * K, 6 * K, 0, 0, 7);
      ctx.fill();
    };
    const hero = (x, s, f) => {
      shade(x, 34 * s);
      ctx.save();
      ctx.translate(x, gy + 5 * K);
      ctx.scale(K * s, K * s);
      f();
      ctx.restore();
    };
    const run = G.d * 0.027;
    G.mob.forEach((m) => {
      shade(px + m.x * K, m.k === 2 ? 48 : 34);
      ctx.save();
      ctx.globalAlpha = m.dead ? cl(1 - m.dead * 1.4) : 1;
      ctx.translate(px + m.x * K, gy + 5 * K - m.y * K);
      ctx.rotate(m.rot || 0);
      ctx.scale(K, K);
      beast(a, m, now);
      ctx.restore();
    });
    G.fx.forEach((f) => {
      if (f.k !== 'hand') return;
      const x = px + (f.m ? f.m.x : f.x) * K,
        u = f.t / 0.75,
        h = Math.sin(cl(u) * Math.PI);
      [-26, 0, 26].forEach((o, i) => {
        ctx.save();
        ctx.translate(x + o * K, gy + 6 * K);
        ctx.scale(K, K);
        ctx.rotate((i - 1) * 0.22);
        const y = -92 * h * (i === 1 ? 1.15 : 0.85);
        if (a) {
          ctx.shadowColor = '#7DF07A';
          ctx.shadowBlur = 16;
        }
        const c = a ? '#CFFFC4' : '#E2E2E2';
        Q(-6, y + 18, 12, -y, 4, c);
        Q(-12, y, 24, 22, a ? 7 : 0, c);
        [-11, -3, 5].forEach((v, n) => Q(v, y - 17 + Math.abs(n - 1) * 4, 6, 22, 3, c));
        ctx.restore();
      });
    });
    const hurt = now - G.hit < 500 && Math.floor(now / 70) % 2,
      pop2 = calm() ? 1 : back((now - G.swap) / 420);
    if (!hurt) hero(px + G.dash * K, TALL[G.cls] * Math.max(0.05, pop2), () => HERO[G.cls](a, run, (now - G.atk) / DUR[G.cls], now));
    else shade(px, 44);
    G.shot.forEach((s) => {
      if (s.wait > 0) return;
      const x = px + s.x * K,
        y = gy - s.y * K;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(K, K);
      if (s.k === 1) {
        ctx.rotate(-Math.atan2(s.vy || 0, 900));
        ctx.globalAlpha = 0.35;
        Q(-96, -2, 70, 4, 2, '#FFFFFF');
        ctx.globalAlpha = 1;
        Q(-34, -2.5, 58, 5, 0, a ? '#5B3A22' : '#6E6E6E');
        PG(a ? '#FFFFFF' : '#EDEDED', 20, -9, 42, 0, 20, 9);
        PG(a ? '#E5323E' : '#9A9A9A', -34, 0, -46, -9, -28, -2, -28, 2, -46, 9);
      }
      if (s.k === 2) {
        for (let i = 6; i >= 0; i--) {
          ctx.globalAlpha = 1 - i * 0.13;
          ctx.fillStyle = a ? (i > 3 ? '#FF6A3D' : i > 1 ? '#FFB13D' : '#FFF6C9') : i > 1 ? '#CFCFCF' : '#F2F2F2';
          ctx.beginPath();
          if (a) ctx.arc(-i * 15, Math.sin(now / 50 + i) * 5, 27 - i * 3, 0, 7);
          else ctx.rect(-i * 15 - 20 + i * 2, -20 + i * 2, 40 - i * 4, 40 - i * 4);
          ctx.fill();
        }
      }
      if (s.k === 3) {
        if (a) {
          ctx.shadowColor = '#7DF07A';
          ctx.shadowBlur = 18;
        }
        const c = a ? '#E4FFD9' : '#EDEDED';
        ctx.globalAlpha = 0.5;
        PG(a ? '#7DF07A' : '#C4C4C4', -8, -14, -62, Math.sin(now / 70 + s.x) * 9, -8, 14);
        ctx.globalAlpha = 1;
        Q(-17, -17, 34, 27, a ? 13 : 0, c);
        Q(-8, 5, 21, 11, 2, c);
        ctx.shadowBlur = 0;
        [-6, 6].forEach((v) => Q(v, -9, 8, 10, a ? 4 : 0, a ? '#1E7A3C' : '#6A6A6A'));
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    });
    G.fx.forEach((f) => {
      if (f.k !== 'ring') return;
      const u = f.t / 0.55;
      if (u > 1) return;
      ctx.globalAlpha = 1 - u;
      ctx.strokeStyle = a ? f.c : '#F2F2F2';
      ctx.lineWidth = (1 - u) * 22 * K;
      ctx.beginPath();
      ctx.ellipse(px + f.x * K, gy - f.y * K, f.r * outX(u) * K, f.r * outX(u) * K * (f.flat ? 0.22 : 1), 0, 0, 7);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
    G.bits.forEach((b) => {
      ctx.globalAlpha = cl(b.l);
      ctx.fillStyle = a ? b.c : '#F2F2F2';
      const r = b.r * b.l * K;
      ctx.fillRect(px + b.x * K - r, gy - b.y * K - r, r * 2, r * 2);
    });
    ctx.globalAlpha = 1;
  };
  const step = (now, dt, inn, sc, el, geo) => {
    const { W, H, gy, K, px } = geo,
      D = Math.min(2, devicePixelRatio || 1) * Math.max(0.7, st.q || 1),
      CH = gy + 30 * K;
    if (!W || !H) return;
    if (c2.width !== Math.round(W * D) || c2.height !== Math.round(CH * D)) {
      c2.width = Math.round(W * D);
      c2.height = Math.round(CH * D);
      c2.style.height = CH + 'px';
    }
    game.style.height = gy + 'px';
    // From grey to colour by itself: three and a half seconds of boxes, the hero charges and the art bursts out.
    if (!G.art && G.wipe <= 0) {
      if (!G.gray) G.gray = now;
      if (now - G.gray > 3600 && !calm()) setArt(true);
    }
    const casting = G.art && G.wipe < 1,
      slow = casting && !calm() ? (now - G.cast < 620 ? 0.22 : 0.5) : 1;
    if (!G.picked && !calm() && now - G.turn > 6500 && !casting && G.wipe >= 1) {
      G.turn = now;
      pick((G.cls + 1) % 4);
    }
    const mine = now - G.you < 7000,
      sp = (calm() ? 0 : 265 * (now - G.hit < 500 ? 0.2 : 1)) * slow;
    if (bot2.hidden !== mine) {
      bot2.hidden = mine;
      you.hidden = !mine;
    }
    const real = dt;
    dt *= slow;
    G.d += sp * dt;
    spring(G, 'dash', now - G.atk < 260 && G.cls === 0 ? G.goal : 0, now - G.atk < 260 ? 22 : 8, 1, real);
    if (calm()) {
      if (!G.mob.length)
        G.mob = [
          { k: 0, x: 190, y: 0, hp: 1, hitT: -1e9, s: 0 },
          { k: 2, x: 330, y: 0, hp: 3, hitT: -1e9, s: 1 },
        ];
    } else {
      G.next -= dt;
      if (G.next <= 0) {
        const r = Math.random(),
          k = r < 0.5 ? 0 : r < 0.8 ? 1 : 2;
        G.mob.push({ k, x: (W - px) / K + 90, y: 0, hp: k === 2 ? 3 : 1, hitT: -1e9, s: Math.random() * 9, kb: 0 });
        G.next = 1.05 + Math.random() * 1.15 + (k === 2 ? 0.7 : 0);
      }
    }
    const strike = (m, dmg) => {
      if (m.dead) return;
      m.hp -= dmg;
      m.hitT = now;
      m.kb = m.k === 2 ? 300 : 380;
      const c = ['#B565FF', '#8E4BC4', '#8693AF'][m.k];
      spark(m.x, m.k === 1 ? 112 : 46, m.hp <= 0 ? 16 : 7, c);
      spark(m.x, m.k === 1 ? 112 : 46, 4, '#FFFFFF', 0.7);
      if (m.hp <= 0) {
        m.dead = 0.001;
        m.vy = 430;
        m.vx = 330 + Math.random() * 160;
        count(G.n + 1);
      }
    };
    const alive = G.mob.filter((m) => !m.dead);
    const near = alive.filter((m) => m.x > 20).sort((p, q) => p.x - q.x),
      aim = (m) => (m.k === 1 ? 112 : m.k === 2 ? 74 : 40);
    if (!calm() && !mine && near[0] && near[0].x < [230, 620, 600, 580][G.cls] && now - G.atk > [430, 1150, 1300, 1400][G.cls]) attack(now);
    if (!G.fired && now - G.atk > FIRE[G.cls]) {
      G.fired = true;
      const big = G.combo === 0;
      if (G.cls === 0) {
        const t = near[0];
        G.goal = t && t.x < 420 ? Math.max(30, t.x - 86) : 90;
        const hitx = G.goal + (big ? 330 : 178);
        if (big) {
          G.fx.push({ k: 'ring', x: G.goal + 80, y: 4, t: 0, c: '#FFFFFF', r: 300, flat: true });
          spark(G.goal + 90, 10, 14, '#D8F0C8', 1.1);
        }
        near.filter((m) => m.x < hitx).forEach((m) => strike(m, big ? 3 : 2));
      }
      if (G.cls === 1)
        (big ? [0, 1, 2, 3, 4] : [0, 1, 2]).forEach((i) =>
          G.shot.push({ k: 1, x: 46, y: 104, vy: (big ? i - 2 : i - 1) * 210, wait: big ? i * 0.05 : 0, m: near[i % Math.max(1, near.length)], t: 0 }),
        );
      if (G.cls === 2) G.shot.push({ k: 2, x: 56, y: big ? 520 : 142, m: near[0], big, t: 0, vy: 0, wait: 0 });
      if (G.cls === 3) {
        near.slice(0, big ? 3 : 1).forEach((m) => {
          G.fx.push({ k: 'hand', m, t: 0, x: m.x });
          m.held = 0.75;
        });
        if (!near.length) G.fx.push({ k: 'hand', x: 260, t: 0 });
        [0, 1, 2].forEach((i) => G.shot.push({ k: 3, x: 52, y: 150 + i * 26, vy: 140 + i * 90, m: near[i % Math.max(1, near.length)], wait: 0.12 + i * 0.11, t: 0 }));
      }
    }
    G.shot.forEach((s) => {
      if (s.wait > 0) {
        s.wait -= dt;
        return;
      }
      s.t += dt;
      if (s.m && s.m.dead) s.m = near.find((m) => !m.dead && m.x > s.x);
      const v = [0, 1050, 640, 520][s.k];
      s.x += v * dt;
      const y0 = s.y;
      if (s.m) s.y += (aim(s.m) - s.y) * (1 - Math.exp(-dt * (2 + s.t * [0, 26, 11, 15][s.k]))) + (s.vy || 0) * dt * Math.exp(-s.t * 5);
      else s.y += (s.vy || 0) * dt * 0.5;
      if (s.k === 3) s.y += Math.sin(s.t * 14) * 60 * dt;
      s.vy = s.t > 0.04 ? mix(s.vy, (s.y - y0) / Math.max(dt, 0.001), 0.25) : s.vy;
      const m = alive.find((e) => !e.dead && e.x - s.x < 34 && e.x - s.x > -70 && Math.abs(aim(e) - s.y) < 74);
      if (!m) return;
      s.gone = true;
      if (s.k === 2) {
        const R2 = s.big ? 230 : 150;
        G.fx.push({ k: 'ring', x: m.x, y: aim(m), t: 0, c: '#FFF6C9', r: R2 }, { k: 'ring', x: m.x, y: aim(m), t: -0.08, c: '#FF6A3D', r: R2 * 1.25 });
        spark(m.x, aim(m), s.big ? 34 : 20, '#FFB13D', 1.5);
        alive.filter((e) => Math.abs(e.x - m.x) < R2).forEach((e) => strike(e, s.big ? 3 : 2));
      } else strike(m, 1);
    });
    G.shot = G.shot.filter((s) => !s.gone && s.x < (W - px) / K + 80 && s.t < 4);
    G.fx.forEach((f) => {
      f.t += dt;
      if (f.k === 'hand' && f.m && !f.did && f.t > 0.22) {
        f.did = true;
        if (!f.m.dead) strike(f.m, 1);
        spark(f.m.x, 20, 8, '#7DF07A', 0.8);
      }
    });
    G.fx = G.fx.filter((f) => f.t < 0.8);
    G.mob.forEach((m) => {
      if (m.dead) {
        m.dead += dt;
        m.x += m.vx * dt;
        m.vy -= 1300 * dt;
        m.y += m.vy * dt;
        m.rot = (m.rot || 0) + dt * 9;
        return;
      }
      if (m.held > 0) {
        m.held -= dt;
        m.x -= sp * dt * 0.1;
      } else if (!calm()) m.x -= (sp * 0.62 + [70, 120, 34][m.k]) * dt;
      if (m.kb) {
        m.x += m.kb * dt;
        m.kb *= Math.exp(-dt * 6);
      }
      if (m.x < 62 && G.dash < 16 && now - G.hit > 1200) {
        G.hit = now;
        m.kb = 620;
        spark(20, 80, 8, '#FFFFFF');
        if (mine) count(G.n - 1);
      }
      if (m.x < 40) m.x = 40;
    });
    G.mob = G.mob.filter((m) => !(m.dead > 0.8));
    G.bits.forEach((b) => {
      b.vy += 700 * dt;
      b.x += b.vx * dt;
      b.y -= b.vy * dt;
      if (b.y < 3) {
        b.y = 3;
        b.vy *= -0.4;
      }
      b.l -= dt * 1.5;
    });
    G.bits = G.bits.filter((b) => b.l > 0).slice(-90);
    if (G.art) {
      if (now - G.cast > 620 || calm()) G.wipe = calm() ? 1 : cl(G.wipe + real / 3.1);
    } else {
      G.wipe = cl(G.wipe - real / 0.9);
      if (G.wipe <= 0 && !G.gray) G.gray = now;
    }
    const C = 46 * K,
      hx = px,
      hy = gy - 100 * K,
      far = Math.hypot(Math.max(hx, W - hx), gy),
      e = G.art ? G.wipe * G.wipe * (3 - 2 * G.wipe) * 0.75 + G.wipe * 0.25 : ease(G.wipe),
      rad = e * (far + C * 7);
    ctx.setTransform(D, 0, 0, D, 0, 0);
    ctx.clearRect(0, 0, W, CH);
    const ch = casting && !calm() ? cl((now - G.cast) / 620) : 0,
      thud = casting && G.wipe > 0 && G.wipe < 0.3 ? Math.sin(now / 22) * 7 * K * (1 - G.wipe / 0.3) : 0;
    ctx.translate(0, thud);
    if (G.wipe < 1) world(W, CH, gy, false, now, K, px);
    if (G.wipe >= 1) world(W, CH, gy, true, now, K, px);
    else if (G.wipe > 0) {
      // The front is made of blocks: each box turns from grey to colour when the wave reaches it.
      const hot = [];
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x * C < W + C; x++)
        for (let y = 0; y * C < CH + C; y++) {
          const cxx = (x + 0.5) * C,
            cyy = (y + 0.5) * C,
            n = Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5) % 1,
            u = cl((rad - Math.hypot(cxx - hx, cyy - hy) - n * C * 1.5) / (C * 4.2));
          if (u <= 0) continue;
          const z = u >= 1 ? C + 1 : C * Math.min(1.02, back(u));
          if (z > 0) ctx.rect(cxx - z / 2, cyy - z / 2, z, z);
          if (u < 0.8) hot.push([cxx, cyy, z, u, n]);
        }
      ctx.clip();
      world(W, CH, gy, true, now, K, px);
      ctx.restore();
      const HOT = ['#FFFFFF', '#FFF3C4', '#FFE14A', '#FFB13D', '#FF7F5C'];
      hot.forEach((h) => {
        const q = 1 - h[3] / 0.8,
          l = q * q * 40 * K;
        ctx.globalAlpha = Math.min(1, q * 1.7);
        ctx.fillStyle = HOT[Math.floor(h[4] * 5)];
        ctx.fillRect(h[0] - h[2] / 2, h[1] - h[2] / 2 - l, h[2], h[2]);
        ctx.globalAlpha = q * 0.5;
        ctx.fillStyle = '#16181C';
        ctx.fillRect(h[0] - h[2] / 2, h[1] + h[2] / 2 - l, h[2], l * 0.5);
      });
      ctx.globalAlpha = 1;
      if (G.art)
        G.mob.forEach((m) => {
          if (!m.dead && !m.wave && rad > m.x * K + C) {
            m.wave = true;
            m.kb = 420;
            spark(m.x, 50, 8, '#FFFFFF');
          }
        });
    }
    if (ch > 0 && ch < 1) {
      const q = ch * ch;
      for (let i = 0; i < 18; i++) {
        const an = i * 2.399,
          l = (1 - ((ch * 1.6 + i * 0.055) % 1)) * 230 * K;
        ctx.globalAlpha = q;
        ctx.fillStyle = ['#FFFFFF', '#FFE14A', '#FFB13D', '#FF7F5C'][i % 4];
        ctx.fillRect(hx + Math.cos(an) * l - 6 * K, hy + Math.sin(an) * l * 0.8 - 6 * K, 13 * K, 13 * K);
      }
      ctx.globalAlpha = q * 0.9;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6 * K;
      ctx.beginPath();
      ctx.arc(hx, hy, (1 - ch) * 190 * K + 20 * K, 0, 7);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  };

  return { enter, step, hud, wipe: () => G.wipe, reset: () => { G.wipe = 0; } };
};
