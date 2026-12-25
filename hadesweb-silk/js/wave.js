// PC에서만 ONE STUDIO 물결
(() => {
const pc = matchMedia('(min-width: 1025px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const W = 1920, H = 1080, STEPS = 48;
const run = document.querySelector('.intro__run'), box = run.querySelector('.intro__frame');
let THREE;

// 막대 기준선 (1920x1080 좌표)
const A = (...p) => p.map(([x, y]) => [x * .625, y * .625 + 380]);
const B = (...p) => p.map(([x, y]) => [x * .625 + 560, y * .625 + 380]);
const BACK = [
  A([-560, 450], [-660, 520], [-740, 600], [-960, 840]),
  A([-260, 392], [-360, 470], [-430, 590], [-640, 840]),
  A([0, 342], [-70, 420], [-125, 590], [-330, 840]),
  A([200, 310], [115, 385], [15, 592], [-190, 840]),
  A([420, 303], [310, 385], [190, 612], [-20, 830]),
  A([600, 262], [490, 370], [370, 622], [150, 820]),
  A([740, 202], [645, 330], [520, 612], [300, 800]),
  A([880, 118], [800, 280], [690, 584], [480, 770]),
  A([1000, 68], [945, 270], [840, 530], [610, 760]),
  A([1100, 58], [1075, 240], [975, 460], [740, 760]),
  B([304, 72], [280, 250], [190, 450], [20, 740]),
  B([400, 84], [383, 300], [335, 480], [268, 720]),
  B([520, 103], [511, 300], [497, 480], [478, 680]),
  B([640, 110], [639, 300], [637, 480], [635, 680]),
  B([750, 107], [754, 300], [760, 480], [767, 690]),
  B([880, 64], [888, 270], [896, 480], [908, 700]),
  [[1169, 383], [1183, 520], [1196, 680], [1210, 850]],
  [[1314, 304], [1328, 450], [1346, 640], [1368, 865]],
  [[1507, 254], [1522, 430], [1546, 640], [1576, 870]],
  [[1670, 280], [1695, 440], [1732, 650], [1772, 870]],
  [[1770, 324], [1803, 480], [1856, 670], [1922, 870]],
  [[1870, 377], [1914, 550], [1970, 720], [2030, 870]],
  [[1985, 450], [2040, 600], [2100, 740], [2160, 870]],
  [[2110, 540], [2170, 660], [2230, 770], [2290, 870]]
];
const SIDE = [
  [[1540, 890], [1600, 905], [1680, 930], [1760, 960]],
  [[1700, 866], [1790, 885], [1890, 920], [1980, 970]],
  [[1920, 858], [2020, 885], [2120, 925], [2200, 980]],
  [[2160, 862], [2260, 890], [2360, 930], [2440, 990]]
];
const FRONT = [
  [[-460, 900], [-620, 960], [-760, 1040], [-860, 1160]],
  [[-100, 872], [-220, 940], [-320, 1030], [-400, 1160]],
  [[250, 850], [120, 920], [20, 1020], [-40, 1160]],
  [[500, 818], [410, 890], [340, 1000], [300, 1160]],
  [[700, 787], [645, 860], [600, 980], [575, 1160]],
  [[800, 772], [762, 850], [730, 980], [715, 1160]],
  [[880, 767], [864, 860], [854, 990], [848, 1160]],
  [[960, 767], [961, 860], [962, 990], [962, 1160]],
  [[1040, 773], [1062, 860], [1076, 990], [1082, 1160]],
  [[1120, 787], [1172, 870], [1212, 990], [1235, 1160]],
  [[1260, 818], [1350, 900], [1425, 1010], [1470, 1160]],
  [[1450, 868], [1570, 940], [1670, 1040], [1730, 1160]],
  [[1700, 918], [1850, 980], [1960, 1060], [2040, 1160]],
  [[1940, 942], [2100, 1000], [2220, 1080], [2300, 1160]],
  [[2220, 960], [2380, 1020], [2500, 1100], [2580, 1170]]
];

const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const at = (list, t) => {
  const n = list.length - 1, i = Math.min(n - 1, Math.floor(t)), f = t - i, g = (k) => list[Math.max(0, Math.min(n, k))];
  return [0, 1].map((q) => cat(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], f));
};
// 선을 같은 간격으로 다시 나누기
const even = (guide) => {
  const raw = Array.from({ length: 161 }, (_, i) => at(guide, i / 160 * 3)), len = [0];
  for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  return Array.from({ length: STEPS + 1 }, (_, s) => {
    const l = len[160] * s / STEPS; let k = 1; while (k < 160 && len[k] < l) k++;
    const f = (l - len[k - 1]) / (len[k] - len[k - 1]); return [0, 1].map((q) => raw[k - 1][q] + (raw[k][q] - raw[k - 1][q]) * f);
  });
};
const mix = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.max(0, Math.min(1, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const makeRibs = (guides, space) => {
  const g = guides.map(even), cols = g[0].map((_, s) => g.map((r) => r[s])), ribs = [];
  let t = 0;
  while (t < g.length - 1) {
    const r = cols.map((c) => at(c, t)); ribs.push(r);
    const e = at(cols[0], Math.min(g.length - 1.001, t + .02)), pace = Math.max(1, e[0] - r[0][0]) / .02;
    t += space(r[0][0]) / pace;
  }
  return ribs;
};

const start = async () => {
THREE = await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js');
const uniforms = { uTime: { value: 0 }, uMove: { value: 1 }, uLight: { value: null }, uPoint: { value: new THREE.Vector2(-999, 0) }, uTouch: { value: 0 }, uSplit: { value: 1 }, uSize: { value: new THREE.Vector3(1, 1, 1) } };
const vertexShader = `
attribute vec4 aRest; attribute vec4 aRib; attribute float aLen;
uniform float uTime, uMove, uTouch, uSplit; uniform vec2 uPoint;
varying vec2 vRest; varying vec4 vRib; varying float vLen, vGlow;
void main() {
  vRest = aRest.xy; vRib = aRib; vLen = aLen;
  vec2 p = aRest.xy; float v = aRest.w, x = p.x, k = 1. - v;
  float amp = mix(34., 52., smoothstep(500., 1500., x)) * (aRib.w > .5 ? .35 : 1.);
  p.y += uMove * amp * k * (sin(x * .0042 - uTime * .7) + .5 * sin(x * .0098 + uTime * .5));
  p.x += uMove * 14. * sin(v * 3.1416) * sin(x * .005 + uTime * .6);
  float near = exp(-pow((x - uPoint.x) / 190., 2.)) * uTouch;
  p.y -= near * 34. * k * (aRib.w > .5 ? .3 : 1.);
  vGlow = near;
  float d = aRest.z;
  gl_Position = projectionMatrix * modelViewMatrix * vec4((p.x - 960.) * d / 1080., (540. - p.y) * d / 1080., -d, 1.);
  gl_Position.xy = gl_Position.xy * (1. + uSplit * .24) - vec2(0., uSplit * .16 * gl_Position.w);
}`;
// 세 장으로 나뉜 모양
const mask = `
precision highp float;
uniform float uSplit; uniform vec3 uSize;
float mask() {
  vec2 p = gl_FragCoord.xy / uSize.z; float w = uSize.x / 3., n = clamp(floor(p.x / w), 0., 2.);
  vec4 e = n < .5 ? vec4(0., 24., .26, .02) : n < 1.5 ? vec4(12., 12., .16, .12) : vec4(24., 0., .08, .2);
  vec2 a = vec2(n * w + e.x * uSplit - 1., uSize.y * e.w * uSplit), b = vec2((n + 1.) * w - e.y * uSplit + 1., uSize.y * (1. - e.z * uSplit));
  if (uSplit < .001) return 1.;
  float c = 16. * uSplit; vec2 q = abs(p - (a + b) * .5) - (b - a) * .5 + c;
  return clamp(.5 - (length(max(q, 0.)) + min(max(q.x, q.y), 0.) - c), 0., 1.);
}`;
const common = mask + `
uniform sampler2D uLight; uniform float uTime, uMove;
varying vec2 vRest; varying vec4 vRib; varying float vLen, vGlow;
vec3 light() {
  vec3 c = texture2D(uLight, clamp(vec2(vRest.x / 1920., 1. - vRest.y / 1080.), .003, .997)).rgb;
  float sweep = 1. + uMove * .4 * sin(vRest.x * .005 - uTime * .8 + vRest.y * .004);
  return c * sweep * (1. + vGlow * .7);
}
vec3 shade(float a) { vec3 c = light(); c *= mix(.45, 1.06, smoothstep(.1, .95, c.r)); return vec3(c.r * min(a, 1.3), c.gb * pow(min(a, 1.1), 2.4) * mix(.5, 1.05, smoothstep(.22, .5, c.b))); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`;
const ribShader = common + `
float line(float p, float c, float w) { float a = fwidth(p); w = max(w, a * 1.1); float q = (p - c) / w; return exp(-q * q); }
void main() {
  float p = vRib.x, w = vRib.y, seed = vRib.z, kind = vRib.w, tube = smoothstep(980., 1110., vRest.x) * (1. - step(.5, kind));
  float cap = max(0., w - vLen) / w, r = length(vec2(p, cap));
  if (r > 1.) discard;
  float sheet = .1 + .5 * smoothstep(-.75, .1, p) * smoothstep(.95, .45, p) + .55 * line(p, .3, .2);
  float glass = .05 + line(r * sign(p + .001), .78, .16) + .5 * line(r * sign(p + .001), -.78, .14) + .42 * line(p, .25, .12) + .2 * line(p, -.25, .1);
  float a = mix(sheet, glass, tube);
  if (kind > .5) {
    float g = hash(floor(vec2(p * 5. + seed * 40., vLen / 3.)));
    a = (.06 + .8 * smoothstep(-.8, .3, p) * smoothstep(1., .4, p)) * (.55 + .6 * g);
  }
  gl_FragColor = vec4(shade(a * mix(1.12, 2.7, tube) * (1. - vRib.z * step(kind, .5))), 1.) * mask();
}`;
const fillShader = common + `
void main() { gl_FragColor = vec4(shade(mix(.26, .14, smoothstep(950., 1150., vRest.x)) * (1. - step(.5, vRib.w) * .6)), 1.) * mask(); }`;

const geometry = (count) => ({ rest: new Float32Array(count * 4), rib: new Float32Array(count * 4), len: new Float32Array(count), index: [], n: 0 });
const push = (o, x, y, d, v, p, w, dim, kind, len) => { o.rest.set([x, y, d, v], o.n * 4); o.rib.set([p, w, dim, kind], o.n * 4); o.len[o.n] = len; return o.n++; };
const finish = (o) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(o.n * 3), 3));
  g.setAttribute('aRest', new THREE.BufferAttribute(o.rest, 4)); g.setAttribute('aRib', new THREE.BufferAttribute(o.rib, 4)); g.setAttribute('aLen', new THREE.BufferAttribute(o.len, 1));
  g.setIndex(o.index); return g;
};
const scene = new THREE.Scene();
const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: mask + 'void main() { gl_FragColor = vec4(0., 0., 0., mask()); }', depthTest: false, transparent: true, blending: THREE.NoBlending }));
back.frustumCulled = false; back.renderOrder = -1; scene.add(back);
const add = (geo, fragmentShader, order, max) => {
  const m = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  if (max) Object.assign(m, { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  else m.transparent = true, m.blending = THREE.NoBlending;
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.renderOrder = order; scene.add(mesh);
};

const layer = (guides, space, depth, kind, order) => {
  const ribs = makeRibs(guides, space), copies = kind ? [[0, 0, 0]] : [[14, 46, .86], [8, 22, .66], [0, 0, 0]];
  const fill = geometry(ribs.length * (STEPS + 1)), bars = geometry(ribs.length * (STEPS + 1) * 2 * copies.length);
  ribs.forEach((r, i) => r.forEach(([x, y], s) => {
    const v = s / STEPS, a = push(fill, x, y, depth(x, v), v, 0, 1, 0, kind, 0);
    if (i && s) fill.index.push(a, a - 1, a - STEPS - 1, a - 1, a - STEPS - 2, a - STEPS - 1);
  }));
  copies.forEach(([ox, oy, dim]) => ribs.forEach((r, i) => {
    if (dim && r[0][0] < 1090) return;
    const near = ribs[Math.min(ribs.length - 1, i + 1)], prev = ribs[Math.max(0, i - 1)]; let len = 0;
    r.forEach(([x, y], s) => {
      const v = s / STEPS, n = r[Math.min(STEPS, s + 1)], b = r[Math.max(0, s - 1)], tl = Math.hypot(n[0] - b[0], n[1] - b[1]) || 1, nx = -(n[1] - b[1]) / tl, ny = (n[0] - b[0]) / tl;
      const gap = Math.abs((near[s][0] - prev[s][0]) * nx + (near[s][1] - prev[s][1]) * ny) / 2;
      const w = kind ? Math.max(1, gap * .5) : Math.max(.8, mix(gap * .52, 4.4, smooth(980, 1110, r[0][0])));
      if (s) len += Math.hypot(x - b[0], y - b[1]);
      const d = depth(x, v) + dim * 1.5, y2 = y + oy * (1 - v), k = dim ? smooth(1090, 1180, r[0][0]) : 1;
      const l = push(bars, x + ox + nx * w, y2 + ny * w, d, v, 1, w, mix(1, dim, k), kind, len);
      push(bars, x + ox - nx * w, y2 - ny * w, d, v, -1, w, mix(1, dim, k), kind, len);
      if (s) bars.index.push(l, l - 2, l - 1, l, l - 1, l + 1);
    });
  }));
  add(finish(fill), fillShader, order, false); add(finish(bars), ribShader, order + 1, true);
};
layer(BACK, (x) => x < 700 ? 5.8 : x < 1000 ? mix(5.8, 9, (x - 700) / 300) : x < 1150 ? mix(9, 17, (x - 1000) / 150) : mix(17, 26, clamp((x - 1150) / 750)), (x, v) => 11 - 1.6 * v - 1.4 * x / W, 0, 0);
layer(SIDE, () => 10, (x, v) => 8.4 - v, 1, 2);
layer(FRONT, () => 23, (x, v) => 7.6 - 2.4 * v, 1, 4);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const cv = renderer.domElement, camera = new THREE.PerspectiveCamera(50, 1, .1, 50);
cv.className = 'intro__wave'; box.prepend(cv);
let ratio = 1.5, raf = 0, last = 0, until = 0, seen = false, off = false, sum = 0, count = 0;
const resize = () => {
  const w = box.clientWidth, h = box.clientHeight, aspect = w / h, dpr = Math.min(devicePixelRatio, ratio);
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); uniforms.uSize.value.set(w, h, dpr);
  camera.aspect = aspect; camera.fov = 2 * Math.atan(.5 * Math.min(1, (W / H) / aspect)) * 180 / Math.PI; camera.updateProjectionMatrix();
};
const target = { x: 0, y: 0, on: 0 }, now = { x: 0, y: 0 };
box.addEventListener('pointermove', (e) => {
  const b = box.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
  target.x = x * 2 - 1; target.y = y * 2 - 1; target.on = 1;
  go(); target.px = (x - .5) * box.clientWidth / Math.max(box.clientWidth / W, box.clientHeight / H) + W / 2;
});
box.addEventListener('pointerleave', () => { target.x = target.y = target.on = 0; go(); });
// 느리면 선명도를 낮추고, 그래도 느리면 이미지로
const check = (gap) => {
  if (gap > 250) return;
  sum += gap; if (++count < 60) return;
  const slow = sum / count > 26; sum = count = 0;
  if (slow && ratio > 1 && devicePixelRatio > 1) { ratio = 1; resize(); } else if (slow) quit();
};
const quit = () => { off = true; box.classList.remove('is-live'); };
// 스크롤한 만큼 물결
const flow = () => { const b = run.getBoundingClientRect(); return Math.min(3.6, (innerHeight - b.top) / innerHeight) * 5.6; }; // 서비스가 덮을 때는 멈춤
const draw = (ms) => {
  raf = 0; if (!seen || off || !pc.matches || document.hidden) return;
  const gap = ms - last, dt = Math.min(.05, gap / 1000), e = 1 - Math.exp(-dt * 4); last = ms; check(gap);
  uniforms.uTime.value += (flow() - uniforms.uTime.value) * e;
  now.x += (target.x - now.x) * e; now.y += (target.y - now.y) * e;
  uniforms.uTouch.value += (target.on - uniforms.uTouch.value) * e;
  if (target.px !== undefined) uniforms.uPoint.value.x += (target.px - uniforms.uPoint.value.x) * e;
  uniforms.uSplit.value = 1 - (parseFloat(run.style.getPropertyValue('--j')) || 0);
  camera.position.set(now.x * .5, now.y * -.18, 0); camera.lookAt(0, 0, -9.5);
  renderer.render(scene, camera); if (ms < until) raf = requestAnimationFrame(draw);
};
const go = () => { until = performance.now() + 1600; if (seen && !off && pc.matches && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } };
const light = await new THREE.TextureLoader().loadAsync('img/studio-light.webp');
light.colorSpace = THREE.NoColorSpace; light.minFilter = light.magFilter = THREE.LinearFilter; light.generateMipmaps = false; uniforms.uLight.value = light;
const live = () => { if (off) return; box.classList.toggle('is-live', pc.matches); if (pc.matches) { resize(); go(); } };
uniforms.uTime.value = flow(); resize(); await renderer.compileAsync(scene, camera); renderer.render(scene, camera); live();
addEventListener('scroll', () => { if (flow() < 20) go(); }, { passive: true }); addEventListener('resize', live); pc.addEventListener('change', live); document.addEventListener('visibilitychange', go);
cv.addEventListener('webglcontextlost', quit);
new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(box);
};

// 가까워지면 준비
const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting || !pc.matches) return; io.disconnect(); start().catch(() => box.classList.remove('is-live')); }, { rootMargin: '100% 0px' });
io.observe(run); pc.addEventListener('change', () => { io.unobserve(run); io.observe(run); });
})();
