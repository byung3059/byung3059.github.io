// 유리 도형
(() => {
  'use strict';
  const list = [...document.querySelectorAll('[data-glass]')]; if (!list.length) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KINDS = ['stack', 'ring', 'box', 'twist', 'cross', 'flower'];
  const SHAPE = `precision highp float;
    uniform vec2 size, mouse;
    uniform float time, kind;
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
      if (kind < 3.5) { // 기둥
        p.xz = turn(p.y * 1.5 + .5 * sin(time * .7)) * p.xz;
        return block(p, vec3(.42, .84, .42), .1) * .6;
      }
      if (kind < 4.5) { // 십자
        p.xy = turn(p.z * .5 * sin(time * .6)) * p.xy;
        vec3 q = vec3(abs(p.xy), p.z);
        float a = block(q, vec3(.8, .29, .27), .09), b = block(q, vec3(.29, .8, .27), .09), k = max(.1 - abs(a - b), 0.);
        return (min(a, b) - k * k * 2.5) * .8;
      }
      float a = atan(p.y, p.x) + p.z * .9 * sin(time * .6), l = length(p.xy); // 꽃
      vec2 q = vec2(l - .66 - .17 * cos(a * 5.), abs(p.z) - .24) + .09;
      float f = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .09;
      return max(f, .2 - l) * .52;
    }

    // 주변 빛
    vec3 room(vec3 m) {
      float key = dot(m, normalize(vec3(-.45, .85, .35))), low = dot(m, normalize(vec3(.7, -.5, .3)));
      float line = sin(m.y * 11. + m.x * 5. + sin(m.x * 4. + time * .4) * 1.2);
      vec3 c = vec3(.15, .012, .014) + smoothstep(.2, 1., low) * vec3(.62, .04, .04);
      c += smoothstep(.45, .92, key) * vec3(1., .74, .7);
      c += smoothstep(.55, .98, line) * smoothstep(-.3, .7, key) * vec3(.78, .1, .09);
      return c + smoothstep(.93, 1., dot(m, normalize(vec3(.75, .3, .5)))) * vec3(.9, .3, .24);
    }

    float glow(vec2 p) { float s = p.y * 2.2 - p.x * .7 + .3 * sin(p.x * 2. + time * .3); return .067 + .3 * pow(.5 + .5 * sin(s * 3.), 8.) + .16 * pow(.5 + .5 * sin(s * 7. + 1.), 6.); }

    void main() {
      for (int i = 0; i < 4; i++) lay[i] = turn((float(i) - 1.5) * (.34 + .16 * sin(time * .7)));
      vec2 uv = (gl_FragCoord.xy * 2. - size) / size.y;
      vec3 eye = vec3(0., 0., 4.2), ray = normalize(vec3(uv * 1.12, -4.2));
      // 회전
      float a = time * .5 + kind * .9, b = -.42 + mouse.y * .2;
      if ((kind > .5 && kind < 1.5) || kind > 3.5) { a = .5 * sin(time * .5); b = -.3 + mouse.y * .2; }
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
          if (side < 0.) { light += pass * t * vec3(.13, .006, .008); pass *= exp(-t * vec3(.22, 1.5, 1.5)); }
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

      // 뒤쪽 빛줄기 비침
      o.xz = o.xz * round; o.yz = o.yz * up;
      r.xz = r.xz * round; r.yz = r.yz * up;
      vec2 at = (o.xy + r.xy * (o.z + 1.6) / max(-r.z, .25)) / 1.55, far = at - uv;
      vec3 water = vec3(glow(uv + far * .94), glow(at), glow(uv + far * 1.06));
      gl_FragColor = vec4(min(light + pass * water * vec3(1.5, .5, .5), 1.) * vec3(.76, .8, .8), 1.);
    }`;


  const from = document.createElement('canvas'), gl = from.getContext('webgl', { antialias: false, powerPreference: 'high-performance' }); if (!gl) return;
  const seen = new Set(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let at, raf = 0, odd = 0, mx = 0, my = 0, x = 0, y = 0;

  // 셰이더 준비
  async function ready() {
    const side = gl.getExtension('KHR_parallel_shader_compile'), p = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, SHAPE]].forEach(([t, c]) => { const o = gl.createShader(t); gl.shaderSource(o, c); gl.compileShader(o); gl.attachShader(p, o); });
    gl.linkProgram(p);
    while (side && !gl.isContextLost() && !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR)) await wait(32);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl.getAttachedShaders(p).forEach((o) => console.error(gl.getShaderInfoLog(o))); return; }
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    at = ['size', 'time', 'mouse', 'kind'].map((n) => gl.getUniformLocation(p, n));
    const io = new IntersectionObserver((es) => { es.forEach((e) => seen[e.isIntersecting ? 'add' : 'delete'](e.target)); go(); }, { rootMargin: '80px' });
    list.forEach((cv) => io.observe(cv));
  }

  function draw(cv, t) {
    const w = Math.round(cv.clientWidth * Math.min(devicePixelRatio, 2)), big = Math.min(Math.round(w * 1.6), 640); if (!w) return;
    if (cv.width !== w) cv.width = cv.height = w;
    if (from.width !== big) { from.width = from.height = big; gl.viewport(0, 0, big, big); }
    gl.uniform2f(at[0], big, big); gl.uniform1f(at[1], still ? 2 : t / 1000); gl.uniform2f(at[2], x, y); gl.uniform1f(at[3], KINDS.indexOf(cv.dataset.glass));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const to = cv.getContext('2d'); to.imageSmoothingQuality = 'high'; to.clearRect(0, 0, w, w); to.drawImage(from, 0, 0, w, w);
  }
  // 절반씩 번갈아 그림
  function frame(t) {
    raf = 0; if (document.hidden) return;
    x += (mx - x) * .05; y += (my - y) * .05; odd ^= 1;
    list.forEach((cv, i) => { if (seen.has(cv) && (still || i % 2 === odd)) draw(cv, t); });
    if (!still) go();
  }
  function go() { if (seen.size && !raf && !document.hidden) raf = requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', go);
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });
  if (document.documentElement.classList.contains('is-ready')) ready(); else addEventListener('site-ready', ready, { once: true });
})();
