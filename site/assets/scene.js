// The DNA scene: palettes, the letters rwxce and the WebGL helix that runs through them.
import { mix, cl, hex, css, mixc } from './maths.js';

// One palette per screen: background, strand A, strand B, base A, base B, text.
const PAL = [
  ['#FF6A3D', '#2433F0', '#2A1450', '#FFD84D', '#FF9BB8', '#16181C'],
  ['#2433F0', '#FFE14A', '#FFFFFF', '#FF7A1A', '#7FB2FF', '#FFFFFF'],
  ['#FF8A73', '#0E7468', '#FFFFFF', '#3ED3BE', '#FFE14A', '#16181C'],
  ['#C8F53C', '#16181C', '#FFFFFF', '#5B45E0', '#1FA98F', '#16181C'],
  ['#4F3AD2', '#FF9BB8', '#FFD166', '#CDD2FF', '#FF6A3D', '#FFFFFF'],
  ['#9A9D9C', '#FF5A2E', '#FFFFFF', '#7B3FF2', '#FFE14A', '#16181C'],
  ['#ECEAF3', '#FFFFFF', '#C9C5DA', '#B7B2CC', '#FFFFFF', '#16181C'],
].map((p) => p.map(hex));
export const pal = (k) => PAL[Math.min(k, PAL.length - 1)];

export function glyph(l, W, H, o, m) {
  const f = (n) => Math.round(n * 10) / 10;
  const R = Math.min(W * 0.5, H * 0.22);
  const tx = mix(W * 0.5, Math.min(W * 0.33, H * 0.34), o);
  const ty = mix(H * 0.5, Math.min(H * 0.15, W * 0.36), o);
  const rx = Math.max(0, R - tx),
    ry = Math.max(0, R - ty);
  const my = H * mix(0.5, 0.36 + 0.28 * m, o);
  const P = (...a) => a.map((v) => (typeof v === 'number' ? f(v) : v)).join(' ');
  const A = (a, b, s, x, y) => P('A', a, b, 0, 0, s, x, y);
  if (l === '_') {
    const h = Math.min(H * 0.05, 34);
    return P('M', 0, H - h, 'H', W, 'V', H, 'H', 0, 'Z');
  }
  if (l === 'r') {
    const yt = Math.max(ty + ry, mix(H, H * (0.26 + 0.22 * m), o));
    return [P('M', 0, 0, 'H', W - R), A(R, R, 1, W, R), P('V', yt, 'H', W - tx, 'V', ty + ry), A(rx, ry, 0, W - tx - rx, ty), P('H', tx, 'V', H, 'H', 0, 'Z')].join(' ');
  }
  if (l === 'w') {
    const s = mix(W / 3, W * 0.235, o),
      g = Math.max(0, (W - 3 * s) / 2),
      hb = H - Math.min(H * 0.15, W * 0.3),
      r = Math.min(g / 2, R * 0.4),
      mt = H * m * 0.5 * o;
    return [
      P('M', 0, 0, 'H', s, 'V', hb - r),
      A(r, r, 0, s + r, hb),
      P('H', s + g - r),
      A(r, r, 0, s + g, hb - r),
      P('V', mt, 'H', 2 * s + g, 'V', hb - r),
      A(r, r, 0, 2 * s + g + r, hb),
      P('H', W - s - r),
      A(r, r, 0, W - s, hb - r),
      P('V', 0, 'H', W, 'V', H - R),
      A(R, R, 1, W - R, H),
      P('H', R),
      A(R, R, 1, 0, H - R),
      'Z',
    ].join(' ');
  }
  if (l === 'x') {
    const a = W * mix(0.5, 0.35, o),
      k = (2 * (W / 2 - a)) / (W - a),
      sx = ((W - a) / 2) * o;
    return P(
      'M',
      0,
      0,
      'L',
      a,
      0,
      'L',
      W / 2,
      my * k,
      'L',
      W - a,
      0,
      'L',
      W,
      0,
      'L',
      W - sx,
      my,
      'L',
      W,
      H,
      'L',
      W - a,
      H,
      'L',
      W / 2,
      H - (H - my) * k,
      'L',
      a,
      H,
      'L',
      0,
      H,
      'L',
      sx,
      my,
      'Z',
    );
  }
  const low = H - ty - ry;
  const shell = (y) => [P('M', W, y, 'V', R), A(R, R, 0, W - R, 0), P('H', R), A(R, R, 0, 0, R), P('V', H - R), A(R, R, 0, R, H), P('H', W - R), A(R, R, 0, W, H - R)].join(' ');
  const under = [A(rx, ry, 1, W - tx - rx, H - ty), P('H', tx + rx), A(rx, ry, 1, tx, low)].join(' ');
  const over = [A(rx, ry, 1, tx + rx, ty), P('H', W - tx - rx), A(rx, ry, 1, W - tx, ty + ry)].join(' ');
  if (l === 'c') {
    const ap = H * 0.1 * o;
    return [shell(my - ap), P('V', my + ap, 'H', W - tx, 'V', low), under, P('V', ty + ry), over, P('V', my - ap, 'Z')].join(' ');
  }
  const b = ty * 0.42,
    y1 = Math.max(my - b, ty + ry),
    y2 = Math.min(my + b, low),
    y3 = Math.min(y2 + H * 0.1 * o, low);
  return [shell(y2), P('V', y3, 'H', W - tx, 'V', low), under, P('V', y2, 'Z', 'M', tx, y1, 'V', ty + ry), over, P('V', y1, 'Z')].join(' ');
}

const HELIX = `
precision highp float;
uniform vec2 uRes, uC; uniform float uAng, uR, uPitch, uOff, uPh, uGrow, uL, uT, uTube, uRung, uGap;
const float TAU = 6.2831853;
float phase(float t, float k){ return (t + uOff) * TAU / uPitch + uPh + k * 2.45; }
float sway(float t){ return uR * .16 * sin(t * .0036 + uT * .22); }
vec3 strand(float t, float k){
  float ph = phase(t, k), a = uR * cos(ph) + sway(t), s = sin(uAng), c = cos(uAng);
  return vec3(uC + vec2(s, c) * t + vec2(c, -s) * a, uR * sin(ph));
}
vec4 proj(vec3 p){ float w = 1. - p.z / 2400.; vec2 q = (p.xy - uC) / w + uC, n = q / uRes * 2. - 1.; return vec4(n.x, -n.y, -p.z / 1200., 1.); }
`;
const VS =
  HELIX +
  `
attribute vec4 aP; attribute float aK;
varying vec3 vN; varying float vK, vZ; varying vec2 vP;
void main(){
  vec3 P, T; float r; vK = aK; float lim = -uL + 2.05 * uL * uGrow;
  if (aK < 1.5) {
    float t = min(mix(-uL, uL, aP.x), lim);
    P = strand(t, aK); T = normalize(strand(t + 2., aK) - strand(t - 2., aK)); r = uTube * smoothstep(-2., uTube * 2.2, lim - t);
  } else {
    float f = mod(uOff, uGap), id = aP.x + floor(uOff / uGap), t = aP.x * uGap - f, side = aK - 2.;
    vec3 p = strand(t, side), q = strand(t, 1. - side), d = q - p; float len = length(d); T = d / len;
    float grown = smoothstep(0., uR * 1.6, lim - t);
    P = p + T * (len * .5 - uRung * .3) * aP.y * grown; r = uRung * grown;
    float h = fract(sin(id * 12.9898) * 43758.5453); if (h > .5) vK = 5. - aK;
  }
  vec3 A = normalize(cross(T, abs(T.z) > .95 ? vec3(1., 0., 0.) : vec3(0., 0., 1.))), B = cross(T, A);
  vec3 n = A * cos(aP.z) + B * sin(aP.z);
  vN = aP.w > .5 ? T : n; vZ = P.z / uR; vP = P.xy;
  gl_Position = proj(P + n * r * (aP.w > .5 ? aP.w - 1. : 1.));
}`;
const FS = `
precision highp float; varying vec3 vN; varying float vK, vZ; varying vec2 vP; uniform vec3 uCol[4]; uniform vec3 uBg;
uniform sampler2D uTex; uniform vec4 uL1, uL2; uniform float uTube, uLs;
float mask(vec2 p, vec4 b, float i){ vec2 u = (p - b.xy) / b.zw; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.; return texture2D(uTex, vec2((i + u.x) * .2, u.y)).a; }
float near(vec2 p){ float m = 0., w = 0.; for (int i = 0; i < 30; i++) { float k = (float(i) + .5) / 30., a = float(i) * 2.39996; vec2 q = p + vec2(cos(a), sin(a)) * sqrt(k) * uTube * 1.25 - vec2(uTube * .15, uTube * .5); float g = 1. - k * .7; m += (mask(q, uL1, 1.) + mask(q, uL2, 3.)) * g; w += g; } return min(m / w, 1.); }
void main(){
  vec3 n = normalize(vN); if (n.z < 0.) n = -n;
  vec3 c = vK < .5 ? uCol[0] : vK < 1.5 ? uCol[1] : vK < 2.5 ? uCol[2] : uCol[3];
  vec3 l = normalize(vec3(-.4, -.75, .62)); float d = dot(n, l);
  vec3 col = mix(c * .46 + uBg * .08, c, smoothstep(-.6, .6, d));
  col += pow(max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.), 40.) * .42 + pow(1. - n.z, 3.) * .14 * (uBg + .4);
  col = mix(col, uBg, clamp(-vZ, 0., 1.) * .3);
  if (uLs > .01) col *= 1. - .5 * uLs * near(vP);
  gl_FragColor = vec4(col, 1.);
}`;
const VQ = `attribute vec2 aQ; varying vec2 vQ; void main(){ vQ = aQ; gl_Position = vec4(aQ, .999, 1.); }`;
const FQ =
  HELIX +
  `
varying vec2 vQ; uniform vec3 uA, uB, uS; uniform float uW, uMax;
void main(){
  vec2 p = vec2(vQ.x * .5 + .5, .5 - vQ.y * .5) * uRes, e = p - uC;
  float s = sin(uAng), c = cos(uAng), t = dot(e, vec2(s, c)), l = abs(dot(e, vec2(c, -s)));
  float hump = sin(3.14159 * clamp(uW, 0., 1.));
  float wave = (uR * .5 * sin(t * .0052 + uT * .5) + uR * .22 * sin(t * .011 - uT * .4)) * hump;
  float e1 = uW * (uMax + uR * 4.) - uR + wave, e2 = e1 - uR * 1.5 * hump;
  vec3 col = mix(uA, uS, 1. - smoothstep(e1 - 1.2, e1 + 1.2, l));
  col = mix(col, uB, 1. - smoothstep(e2 - 1.2, e2 + 1.2, l));
  float g = length((p - uRes * vec2(.62, .4)) / uRes.y); col = mix(col, vec3(1.), .12 * exp(-g * g * 2.6)); col = mix(col, col * col, .26 * smoothstep(.4, 1.3, g));
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 90.;
  gl_FragColor = vec4(col, 1.);
}`;
const VL =
  HELIX +
  `attribute vec2 aQ; uniform vec4 uBox, uUv; varying vec2 vU, vP; void main(){ vU = uUv.xy + aQ * uUv.zw; vP = uBox.xy + aQ * uBox.zw; vec2 n = vP / uRes * 2. - 1.; gl_Position = vec4(n.x, -n.y, 0., 1.); }`;
const FL =
  HELIX +
  `
varying vec2 vU, vP; uniform sampler2D uTex; uniform vec3 uInk, uShade; uniform float uUnder;
void main(){
  float a = texture2D(uTex, vU).a; if (a < .01) discard;
  float sd = 0.;
  if (uUnder > .5) {
    vec2 e = vP - vec2(uTube * .35, uTube * 1.15) - uC; float s = sin(uAng), c = cos(uAng), t = dot(e, vec2(s, c)), l = dot(e, vec2(c, -s));
    float lim = -uL + 2.05 * uL * uGrow, a0 = 0., a1 = 0.;
    for (int k = 0; k < 2; k++) {
      float ph = phase(t, float(k)), y = uR * cos(ph) + sway(t), m = uR * sin(ph) * TAU / uPitch, far = .5 + .5 * sin(ph);
      if (k == 0) a0 = y; else a1 = y;
      float dd = abs(l - y) / sqrt(1. + m * m);
      sd = max(sd, (1. - smoothstep(uTube * mix(.7, .3, far), uTube * mix(1.5, 2.5, far), dd)) * mix(.95, .62, far));
    }
    float f = mod(t + uOff, uGap); f = min(f, uGap - f);
    sd = max(sd, (1. - smoothstep(uRung * .6, uRung * 2.4, f)) * step(min(a0, a1), l) * step(l, max(a0, a1)) * .55);
    sd *= smoothstep(0., uTube * 3., lim - t);
  }
  gl_FragColor = vec4(mix(uInk, uShade, sd * .5) * a, a);
}`;

export function makeGL(cv) {
  const gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const prog = (v, f) => {
    const p = gl.createProgram();
    [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ].forEach(([k, src]) => {
      const s = gl.createShader(k);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    const u = {};
    const loc = (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)));
    return { p, loc, a: (n) => gl.getAttribLocation(p, n) };
  };
  const PH = prog(VS, FS),
    PQ = prog(VQ, FQ),
    PL = prog(VL, FL);
  const v = [],
    ix = [],
    SEG = 900,
    RAD = 18;
  for (let k = 0; k < 2; k++)
    for (let i = 0; i <= SEG; i++)
      for (let j = 0; j <= RAD; j++) {
        const o = v.length / 5;
        v.push(i / SEG, 0, (j / RAD) * Math.PI * 2, 0, k);
        if (i < SEG && j < RAD) ix.push(o, o + 1, o + RAD + 1, o + 1, o + RAD + 2, o + RAD + 1);
      }
  const RR = 12;
  for (let i = -46; i <= 46; i++)
    for (let s = 0; s < 2; s++) {
      for (let e = 0; e < 2; e++)
        for (let j = 0; j <= RR; j++) {
          const o = v.length / 5;
          v.push(i, e, (j / RR) * Math.PI * 2, 0, 2 + s);
          if (!e && j < RR) ix.push(o, o + 1, o + RR + 1, o + 1, o + RR + 2, o + RR + 1);
        }
      const c = v.length / 5;
      v.push(i, 1, 0, 1, 2 + s);
      for (let j = 0; j <= RR; j++) {
        v.push(i, 1, (j / RR) * Math.PI * 2, 2, 2 + s);
        if (j < RR) ix.push(c, c + 1 + j, c + 2 + j);
      }
    }
  const vb = gl.createBuffer(),
    ib = gl.createBuffer(),
    qb = gl.createBuffer(),
    lb = gl.createBuffer(),
    tex = gl.createTexture();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, lb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const set = (P, U) => {
    gl.useProgram(P.p);
    for (const n in U) {
      const x = U[n],
        l = P.loc(n);
      if (l === null) continue;
      if (typeof x === 'number') gl.uniform1f(l, x);
      else if (x.length === 2) gl.uniform2fv(l, x);
      else if (x.length === 3) gl.uniform3fv(l, x);
      else if (x.length === 4) gl.uniform4fv(l, x);
      else gl.uniform3fv(l, x);
    }
  };
  const att = (P, n, size, stride, off) => {
    const l = P.a(n);
    if (l < 0) return;
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride, off);
  };
  return {
    canvas: cv,
    word(c) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      ].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
    },
    draw(U, letters) {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const put = (under) => {
        const some = letters.filter((l) => l.under === under);
        if (!some.length) return;
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.bindBuffer(gl.ARRAY_BUFFER, lb);
        some.forEach((L) => {
          set(PL, Object.assign({}, U, { uBox: L.box, uUv: L.uv, uUnder: under ? 1 : 0 }));
          att(PL, 'aQ', 2, 0, 0);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        });
      };
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      set(PQ, U);
      gl.bindBuffer(gl.ARRAY_BUFFER, qb);
      att(PQ, 'aQ', 2, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      put(true);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      set(PH, U);
      gl.uniform3fv(PH.loc('uCol[0]'), U.cols);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      att(PH, 'aP', 4, 20, 0);
      att(PH, 'aK', 1, 20, 16);
      gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
      put(false);
    },
  };
}

/** The same scene drawn with a 2D canvas, for browsers without WebGL: no relief, same shapes, places and colours. */
export function makeFlat(cv) {
  const c = cv.getContext('2d', { alpha: false }), TAU = Math.PI * 2;
  let word = null;
  return {
    canvas: cv,
    word(w) { word = w; },
    draw(U, letters) {
      const [W, H] = U.uRes, D = cv.width / W, R = U.uR, s = Math.sin(U.uAng), k = Math.cos(U.uAng), lim = -U.uL + 2.05 * U.uL * U.uGrow;
      const put = (under) => letters.filter((l) => l.under === under).forEach((l) => {
        const cell = word.width / 5, [x, y, w, h] = l.box, ink = document.createElement('canvas'); ink.width = cell; ink.height = word.height;
        const i = ink.getContext('2d'); i.drawImage(word, -l.i * cell, 0); i.globalCompositeOperation = 'source-in'; i.fillStyle = css(U.uInk); i.fillRect(0, 0, cell, word.height);
        c.drawImage(ink, x, y, w, h);
      });
      const point = (t, j) => {
        const ph = (t + U.uOff) * TAU / U.uPitch + U.uPh + j * 2.45, a = R * Math.cos(ph) + R * .16 * Math.sin(t * .0036 + U.uT * .22), z = R * Math.sin(ph), q = 1 / (1 - z / 2400);
        return [U.uC[0] + (s * t + k * a) * q, U.uC[1] + (k * t - s * a) * q, z];
      };
      const col = (j, z, dark) => css(mixc(U.cols.slice(j * 3, j * 3 + 3).map((v, i) => (dark ? v * .62 + U.uBg[i] * .06 : v)), U.uBg, cl(-z / R) * .3));
      const line = (a, b, w, color, cap = 'butt') => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = cap; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };

      c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = css(U.uA); c.fillRect(0, 0, W, H);
      if (U.uW > 0) {
        const e1 = U.uW * (U.uMax + R * 4) - R, e2 = e1 - R * 1.5 * Math.sin(Math.PI * U.uW);
        [[e1, U.uS], [e2, U.uB]].forEach(([e, color]) => { if (e > 0) line([U.uC[0] - s * U.uL * 2, U.uC[1] - k * U.uL * 2], [U.uC[0] + s * U.uL * 2, U.uC[1] + k * U.uL * 2], e * 2, css(color)); });
      }
      put(true);
      const parts = [], step = Math.max(4, R / 12);
      for (let j = 0; j < 2; j++) for (let t = -U.uL; t < lim; t += step) { const a = point(t, j), b = point(t + step * 1.35, j); parts.push([a[2], () => { line(a, b, U.uTube * 2, col(j, a[2], true)); }]); parts.push([a[2] + U.uTube, () => { line([a[0] - U.uTube * .12, a[1] - U.uTube * .22], [b[0] - U.uTube * .12, b[1] - U.uTube * .22], U.uTube * 1.25, col(j, a[2])); }]); }
      const f = U.uOff % U.uGap, n0 = Math.floor(U.uOff / U.uGap);
      for (let i = -46; i <= 46; i++) {
        const t = i * U.uGap - f; if (t < -U.uL || t > lim) continue;
        const p = point(t, 0), q = point(t, 1), half = p.map((v, x) => (v + q[x]) / 2), h = Math.sin((i + n0) * 12.9898) * 43758.5453, swap = h - Math.floor(h) > .5;
        [[p, 0], [q, 1]].forEach(([e, side]) => { const z = (e[2] + half[2]) / 2 - 1; parts.push([z, () => line(e, half, U.uRung * 2, col(2 + (swap ? 1 - side : side), z))]); });
      }
      parts.sort((a, b) => a[0] - b[0]).forEach((x) => x[1]());
      put(false);
    },
  };
}
