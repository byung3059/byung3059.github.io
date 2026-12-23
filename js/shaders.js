// 움직이는 배경
(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mx = 0, my = 0;
  const GAP = 12; // 최소 간격(ms)

  const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
  const HEAD = `#extension GL_OES_standard_derivatives : enable
    precision highp float;
    uniform vec2 size, mouse;
    uniform float time;

    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    float fbm(vec2 p) {
      float v = 0., a = .5;
      for (int i = 0; i < 3; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .42; }
      return v;
    }
    float surface(vec2 p) {
      vec2 q = vec2(fbm(p + time * .06), fbm(p + vec2(5.2, 1.3) - time * .05));
      return fbm(p * vec2(.8, 1.3) + q * 2.4 + mouse * .12);
    }
    vec3 normal(vec2 p) {
      float e = .012, h = surface(p);
      return normalize(vec3(h - surface(p + vec2(e, 0.)), h - surface(p + vec2(0., e)), e * .72));
    }
`;

  const SHADERS = {};

  // 검은 물결
  const FOCUS = `
    float focus(vec2 uv) {
      float y = uv.y - .1 - uv.x * .12 + .1 * sin(time * .13);
      return y < 0. ? smoothstep(.04, .52, -y) : smoothstep(.06, .5, y) * .42;
    }`;
  SHADERS.wave = { scale: 1, frag: FOCUS + `
    float water(vec2 p) {
      float tall = 1., f = 1., go = .7, sum = 0., all = 0.;
      for (int i = 0; i < 6; i++) {
        float turn = .2 + 1.3 * sin(float(i) * 2.4 + .6);
        vec2 d = vec2(sin(turn), cos(turn));
        float x = dot(d, p) * f + time * go, crest = exp(sin(x) - 1.);
        p -= d * crest * cos(x) * tall * .4;
        sum += crest * tall; all += tall;
        tall *= .74; f *= 1.42; go *= 1.12;
      }
      return sum / all;
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy - size * .5) / size.y;
      // 수면 원근
      float far = 1. / (1.15 - uv.y * 1.05), blur = focus(uv);
      vec2 p = vec2(uv.x * far, far * 1.5) + mouse * .02;
      vec2 bend = vec2(noise(p * 1.1 + time * .05), noise(p * 1.1 + 7. - time * .04)) - .5;

      // 큰 물결
      float swell = dot(p, vec2(.42, .9)) * 1.15 + bend.x * .9 - time * .05;
      float ridge = 1. - abs(fract(swell) - .5) * 2.;
      float lit = smoothstep(.55, .95, ridge) * smoothstep(.3, .6, noise(p * vec2(1.7, 2.2) + vec2(time * .09, 3.)));

      // 잔물결
      vec2 q = vec2(p.x * 10. + bend.y * 9., (p.y + p.x * .3 + bend.x * .7) * 21.);
      float e = .02, h = water(q);
      vec2 g = vec2(water(q + vec2(e, 0.)) - h, water(q + vec2(0., e)) - h) / e;
      // 반짝임
      float a = g.y + g.x * .5, b = -g.y + g.x * .6, from = mix(.62, .27, lit);
      float cover = length(fwidth(q)), fa = cover * 1.1, fb = fa;
      float glint = smoothstep(from - fa, from + .2 + .16 * blur + fa, a) + .7 * smoothstep(from + .04 - fb, from + .26 + .16 * blur + fb, b);
      // 가는 줄
      float line = .022 + .012 * noise(p * 5.);
      glint += .9 * exp(-pow((a - .17) / (line + fa * 1.6), 2.)) * line / (line + fa * 1.6) * smoothstep(.35, .9, noise(p * vec2(4., 9.) + 40.) + .15);
      // 촘촘한 곳 정리
      glint = mix(glint, .2, smoothstep(.1, .34, fa));

      // 호박빛
      float warm = smoothstep(.84, .9, noise(p * vec2(13., 24.) + 20.)) * .8;
      vec3 color = glint * smoothstep(0., .25, lit) * mix(vec3(.8, .97, 1.), vec3(.72, .4, .12), warm);
      // 물안개
      color += vec3(.03, .042, .046) * smoothstep(.35, 1., ridge) * noise(p * vec2(2., 5.) + bend * 4. + time * .06);
      gl_FragColor = vec4(min(color, 1.), 1.);
    }`, lens: FOCUS + `
    uniform sampler2D sharp;
    void main() {
      vec2 at = gl_FragCoord.xy / size;
      float r = focus((gl_FragCoord.xy - size * .5) / size.y) * .06 + 1.1 / size.y;
      vec3 sum = texture2D(sharp, at).rgb, one = sum;
      // 흐림
      float turn = hash(gl_FragCoord.xy * .37) * 6.283;
      for (int i = 1; i < 56; i++) {
        float a = float(i) * 2.39996 + turn, far = sqrt(float(i) / 56.) * r;
        sum += texture2D(sharp, at + vec2(cos(a) * size.y / size.x, sin(a)) * far).rgb;
      }
      // 밝기 보정
      gl_FragColor = vec4(1. - exp(-mix(one * 3., sum / 56. * 3.4, smoothstep(0., .004, r) * .9)), 1.);
    }` };

  // 흰 물결
  SHADERS.silk = { scale: 0.75, frag: `
    void main() {
      vec2 p = (gl_FragCoord.xy - size * .5) / size.y * 2.;
      vec3 n = normal(p);
      float lit = dot(n, normalize(vec3(-.5, .75, .55)));
      vec3 color = mix(vec3(.7, .715, .74), vec3(.97), smoothstep(-.95, .8, lit));
      color += pow(max(dot(reflect(vec3(0., 0., -1.), n), normalize(vec3(-.4, .8, .42))), 0.), 14.) * .12;
      gl_FragColor = vec4(min(color, 1.), 1.);
    }` };

  // 유리구
  SHADERS.orb = { scale: Math.min(Math.max(devicePixelRatio, 1.25), 1.5), frag: `
    vec3 axis(float a, float b) { return vec3(cos(a) * cos(b), sin(b), sin(a) * cos(b)); }
    float both(float a, float b, float k) {
      float h = clamp(.5 - .5 * (b - a) / k, 0., 1.);
      return mix(b, a, h) + k * h * (1. - h);
    }

    vec3 across, side, split;
    vec4 slabs[6];
    float sweep;
    uniform float quiet;

    float body(vec3 p) {
      // 구 가르기
      float q = length(p - split * 2.) - sweep;
      p -= split * .1 * step(q, 0.);
      // 조각
      float h = length(p + across * 1.7) - 1.7, d = 9.;
      for (int i = 0; i < 6; i++) {
        vec4 s = slabs[i];
        if (abs(s.x) - s.y > 1.2) continue;
        d = min(d, both(length(p - side * s.w) - s.z, abs(h - s.x) - s.y, .12));
      }
      return both(d, .025 - abs(q), .07);
    }
    vec3 facing(vec3 p) {
      vec2 e = vec2(.004, -.004);
      return normalize(e.xyy * body(p + e.xyy) + e.yyx * body(p + e.yyx) + e.yxy * body(p + e.yxy) + e.xxx * body(p + e.xxx));
    }

    // 유리 빛
    vec3 light(vec3 n) {
      float r = length(n.xy);
      vec2 u = n.xy / (r + .0001);
      float moon = length(n.xy - vec2(.16, -.24)) - 1.09;
      vec3 c = smoothstep(-.014, .014, moon + vec3(0., .02, .048));
      c.r += .42 * c.b * (1. - c.g);
      c *= 1. - .8 * smoothstep(vec3(.96, .945, .93), vec3(1.), vec3(r));
      // 빛줄기
      vec3 to = axis(time * .4, .5 + .3 * sin(time * .31));
      vec3 line = smoothstep(.02, .008, abs(dot(n, to) - .66 + vec3(0., .008, .018)));
      c += line * smoothstep(.1, .5, dot(u, vec2(-.6, .8)) + .3) * smoothstep(.95, .6, r) * .8;
      // 반사, 외곽선
      c += smoothstep(-.1, 1., dot(u, vec2(.3, -.95))) * smoothstep(.82, 1., r) * vec3(.17, .185, .19);
      return c + pow(r, 5.) * vec3(.08) + pow(r, 2.) * .05 * mix(vec3(1.1, .8, .5), vec3(.5, .7, 1.2), smoothstep(-.6, .6, n.y - n.x));
    }

    void main() {
      // 크기
      float unit = quiet > .5 ? min(size.y * .5, size.x * .72) : min(size.x, size.y) * .4;
      vec2 at = (gl_FragCoord.xy - size * .5) / unit;
      float far = dot(at, at);
      if (far > 1.5) { gl_FragColor = vec4(0., 0., 0., 1.); return; }

      across = axis(.12 + .34 * sin(time * .23) + mouse.x * .3, -.46 + .22 * sin(time * .31) + mouse.y * .2);
      side = normalize(cross(across, vec3(.2, .1, 1.)));
      split = axis(-.9 + time * .21, -.5 + .5 * sin(time * .27));
      sweep = .85 + 2.4 * fract(time / 7.3 + .2);

      // 조각 배치
      float go = time * .62 + .3 * sin(time * .8);
      slabs[0] = vec4(0., 1.34, 1., 0.);
      slabs[1] = vec4(1.66, .25, .95, .07);
      slabs[2] = vec4(2.12, .17, 1.03, -.06);
      slabs[3] = vec4(2.58, .24, .88, .05);
      slabs[4] = vec4(2.98, .12, 1.06, .07);
      slabs[5] = vec4(3.36, .21, .96, -.07);
      for (int i = 0; i < 6; i++) slabs[i].x = mod(slabs[i].x - go + 2.5, 5.) - 2.5;

      float z = -sqrt(max(0., 1.5 - far)), end = -z, through = 1., near = 9.;
      vec3 color = vec3(0.);
      float d = far < 1.5 ? body(vec3(at, -z)) : 9., before = d;
      for (int i = 0; i < 56; i++) {
        if (z >= end || through < .06) break;
        float next = min(z + max(abs(d) * .92, .016), end);
        before = d;
        d = body(vec3(at, -next));
        near = min(near, d);
        if (before * d < 0.) {
          float hit = mix(z, next, before / (before - d));
          hit += clamp(body(vec3(at, -hit)) * sign(before), -.012, .012);
          vec3 n = facing(vec3(at, -hit));
          bool front = before > 0.;
          color += through * light(front ? n : -n) * (front ? 1. : .5);
          through *= front ? .16 : .9;
        }
        z = next;
      }
      // 외곽선 부드럽게
      color += step(.99, through) * smoothstep(1.5 / unit, 0., near) * .16;

      // 글자 뒤 어둡게
      float calm = mix(1. - .74 * quiet, 1., smoothstep(.5, 1.02, length(at * vec2(.84, 1.3))));
      gl_FragColor = vec4((1. - exp(-color * 2.8)) * calm, 1.);
    }` };

  // 서비스 유리 도형
  const KINDS = ['stack', 'ring', 'box', 'twist'];
  const SHAPE = `
    uniform float kind;
    uniform sampler2D back;
    uniform vec4 place;
    mat2 lay[4];

    mat2 turn(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
    float block(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }

    float body(vec3 p) {
      if (kind < .5) { // 판
        float d = 9.;
        for (int i = 0; i < 4; i++) {
          float k = float(i) - 1.5;
          vec3 q = p - vec3(0., k * .4, 0.);
          q.xz = lay[i] * q.xz;
          d = min(d, block(q, vec3(.58, .18, .58), .07));
        }
        return d * .9;
      }
      if (kind < 1.5) { // 고리
        vec2 q = turn(atan(p.y, p.x) * .75 + time * .3) * vec2(length(p.xy) - .62, p.z);
        return block(vec3(q, 0.), vec3(.23, .23, 1.), .07) * .6;
      }
      if (kind < 2.5) { // 상자
        p.xz = turn(1.1 * sin(p.y * 2.) + .4 * sin(time * .7)) * p.xz;
        return block(p, vec3(.58, .66, .58), .1) * .5;
      }
      p.xz = turn(p.y * 1.5 + .5 * sin(time * .7)) * p.xz; // 기둥
      return block(p, vec3(.42, .84, .42), .1) * .6;
    }

    // 주변 빛
    vec3 room(vec3 m) {
      float key = dot(m, normalize(vec3(-.45, .85, .35))), low = dot(m, normalize(vec3(.7, -.5, .3)));
      float line = sin(m.y * 11. + m.x * 5. + sin(m.x * 4. + time * .4) * 1.2);
      vec3 c = vec3(.05, .07, .078) + smoothstep(.2, 1., low) * vec3(.29, .33, .345);
      c += smoothstep(.45, .92, key) * vec3(.92, .99, 1.);
      c += smoothstep(.55, .98, line) * smoothstep(-.3, .7, key) * vec3(.48, .54, .56);
      return c + smoothstep(.93, 1., dot(m, normalize(vec3(.75, .3, .5)))) * vec3(.62, .34, .12);
    }

    void main() {
      for (int i = 0; i < 4; i++) lay[i] = turn((float(i) - 1.5) * (.34 + .16 * sin(time * .7)));
      vec2 uv = (gl_FragCoord.xy * 2. - size) / size.y;
      vec3 eye = vec3(0., 0., 4.2), ray = normalize(vec3(uv * 1.12, -4.2));
      // 회전
      float a = time * .5 + kind * .9, b = -.42 + mouse.y * .2;
      if (kind > .5 && kind < 1.5) { a = .5 * sin(time * .5); b = -.3 + mouse.y * .2; }
      a += mouse.x * .4;
      mat2 up = turn(b), round = turn(a);
      vec3 o = eye, r = ray;
      o.yz = up * o.yz; r.yz = up * r.yz;
      o.xz = round * o.xz; r.xz = round * r.xz;

      // 바깥은 건너뜀
      float mid = -dot(o, r), gap = dot(o, o) - mid * mid;
      if (gap > 1.3) { gl_FragColor = vec4(0.); return; }
      float t = mid - sqrt(1.3 - gap), side = 1., hits = 0.;
      vec3 light = vec3(0.), pass = vec3(1.);
      vec2 e = vec2(.004, -.004), w = vec2(.05, -.05);
      // 유리 통과
      for (int i = 0; i < 110; i++) {
        vec3 p = o + r * t;
        float d = body(p) * side;
        if (d < .0015) {
          vec3 n = normalize(e.xyy * body(p + e.xyy) + e.yyx * body(p + e.yyx) + e.yxy * body(p + e.yxy) + e.xxx * body(p + e.xxx));
          // 모서리
          float edge = smoothstep(.1, .5, (body(p + w.xyy) + body(p + w.yyx) + body(p + w.yxy) + body(p + w.xxx) - 4. * d * side) / .05);
          // 유리 색
          if (side < 0.) { light += pass * t * vec3(.022, .027, .029); pass *= exp(-t * vec3(.4, .33, .31)); }
          n *= side;
          float face = pow(1. - clamp(-dot(n, r), 0., 1.), 3.);
          vec3 m = reflect(r, n);
          vec3 v = m;
          // 회전 되돌림
          v.xz = v.xz * round; v.yz = v.yz * up;
          light += pass * room(v) * (.05 + .75 * face + .5 * edge) * (hits < .5 ? 1. : .55);
          pass *= 1. - .7 * face;
          vec3 bent = refract(r, n, side > 0. ? 1. / 1.24 : 1.24);
          hits += 1.;
          if (dot(bent, bent) > .1) { r = bent; side = -side; } else r = m;
          o = p; t = .012;
          if (hits > 5.5) break;
          continue;
        }
        if (side > 0. && dot(p, p) > 1.34 && dot(p, r) > 0.) break;
        t += max(d, .002);
      }
      if (hits < .5) { gl_FragColor = vec4(0.); return; }

      // 뒤쪽 물결 비침
      o.xz = o.xz * round; o.yz = o.yz * up;
      r.xz = r.xz * round; r.yz = r.yz * up;
      vec2 at = (o.xy + r.xy * (o.z + 1.6) / max(-r.z, .25)) / (1.12 * 5.8 / 4.2);
      vec2 far = at - uv;
      vec3 water;
      water.r = texture2D(back, place.xy + (uv + far * .94) * .5 * place.zw + .5 * place.zw).r;
      water.g = texture2D(back, place.xy + (at * .5 + .5) * place.zw).g;
      water.b = texture2D(back, place.xy + (uv + far * 1.06) * .5 * place.zw + .5 * place.zw).b;
      gl_FragColor = vec4(min(light + pass * water * .9, 1.), 1.);
    }`;

  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });

  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  let line = Promise.resolve();

  // 셰이더 준비
  window.scenes = [...document.querySelectorAll('[data-shader]')].map(pour);
  window.scenes.push(shapes([...document.querySelectorAll('[data-shape]')]));

  // 셰이더 만들기
  async function ready(gl, frag, names) {
    const side = gl.getExtension('KHR_parallel_shader_compile');
    if (!side) await (line = line.then(() => pause(32)));
    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, HEAD + frag]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    while (side && !gl.isContextLost() && !gl.getProgramParameter(program, side.COMPLETION_STATUS_KHR)) await pause(16);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)));
      return null;
    }
    gl.useProgram(program);
    const p = gl.getAttribLocation(program, 'p');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    return Object.assign(names.map((name) => gl.getUniformLocation(program, name)), { program });
  }

  // 작은 도형 그리기
  async function shapes(list) {
    const from = document.createElement('canvas');
    const gl = list.length && from.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    const at = gl && await ready(gl, SHAPE, ['size', 'time', 'mouse', 'kind', 'place']);
    if (!at) return;
    const water = document.querySelector('[data-shader="wave"]');
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3));
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const seen = new Set();
    let frame = 0, x = 0, y = 0, last = 0;

    function draw(t) {
      if (t - last < GAP) { frame = requestAnimationFrame(draw); return; }
      last = t;
      x += (mx - x) * 0.04;
      y += (my - y) * 0.04;
      const sea = water.getBoundingClientRect();
      if (water.width && seen.size) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, water);
      for (const canvas of seen) {
        const w = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)), big = Math.min(Math.round(w * 1.75), 960);
        if (!w) continue;
        if (canvas.width !== w) canvas.width = canvas.height = w;
        if (from.width !== big) { from.width = from.height = big; gl.viewport(0, 0, big, big); }
        gl.uniform2f(at[0], big, big);
        gl.uniform1f(at[1], reduced ? 2 : t / 1000);
        gl.uniform2f(at[2], x, y);
        gl.uniform1f(at[3], KINDS.indexOf(canvas.dataset.shape));
        const box = canvas.getBoundingClientRect();
        gl.uniform4f(at[4], (box.left - sea.left) / sea.width, (sea.bottom - box.bottom) / sea.height, box.width / sea.width, box.height / sea.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const to = canvas.getContext('2d');
        to.imageSmoothingQuality = 'high';
        to.clearRect(0, 0, w, w);
        to.drawImage(from, 0, 0, w, w);
      }
      frame = seen.size && !reduced ? requestAnimationFrame(draw) : 0;
    }

    // 첫 그림
    list.forEach((canvas) => seen.add(canvas));
    draw(performance.now());
    cancelAnimationFrame(frame);
    frame = 0;
    seen.clear();

    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) seen[e.isIntersecting ? 'add' : 'delete'](e.target);
      if (seen.size && !frame) frame = requestAnimationFrame(draw);
    });
    for (const canvas of list) watch.observe(canvas);
  }

  async function pour(canvas) {
    let { scale, frag, lens } = SHADERS[canvas.dataset.shader];
    const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: !!lens });
    if (!gl) return;
    gl.getExtension('OES_standard_derivatives');
    const [at, after] = await Promise.all([ready(gl, frag, ['size', 'time', 'mouse', 'quiet']), lens && ready(gl, lens, ['size', 'time'])]);
    if (!at) return;
    const [size, time, mouse, quiet] = at;
    // 초점 흐림
    const sheet = after && gl.createTexture(), desk = after && gl.createFramebuffer();
    if (after) {
      gl.bindTexture(gl.TEXTURE_2D, sheet);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    gl.useProgram(at.program);
    gl.uniform1f(quiet, 'quiet' in canvas.dataset ? 1 : 0);
    let on = false, frame = 0, x = 0, y = 0, last = 0, slow = 0;

    function draw(t) {
      if (t - last < GAP) { frame = requestAnimationFrame(draw); return; }
      // 느리면 해상도 낮춤
      if (last) slow = t - last > 25 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 30 && scale > 0.4) { scale *= 0.7; slow = 0; }
      last = t;
      // 최대 크기
      const k = Math.min(scale, (after ? 720 : 960) / Math.min(canvas.clientWidth, canvas.clientHeight));
      const w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
        if (after) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, w, h, 0, gl.RGB, gl.UNSIGNED_BYTE, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, desk);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sheet, 0);
        }
      }
      x += (mx - x) * 0.04;
      y += (my - y) * 0.04;
      const now = reduced ? 20 : 20 + t / 1000;
      if (after) { gl.useProgram(at.program); gl.bindFramebuffer(gl.FRAMEBUFFER, desk); }
      gl.uniform2f(size, w, h);
      gl.uniform2f(mouse, x, y);
      gl.uniform1f(time, now);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (after) {
        gl.useProgram(after.program);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.uniform2f(after[0], w, h);
        gl.uniform1f(after[1], now);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      frame = on && !reduced ? requestAnimationFrame(draw) : 0;
    }

    draw(performance.now()); // 첫 그림
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on && !frame) { last = 0; frame = requestAnimationFrame(draw); }
    }).observe(canvas);
  }
})();
