// 흐르는 천 배경
(() => {
  'use strict';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 메인: 비단
  const SILK = `const float Z=2.4;const vec3 L=vec3(.5,.7,.6);const vec3 A=vec3(.05,.012,.014),B=vec3(.62,.03,.03);
float h(vec2 p){p+=.22*(p-M)*exp(-dot(p-M,p-M)*5.);p=mat2(.82,.57,-.57,.82)*p*1.15;for(float i=1.;i<5.;i++){p.x+=.52/i*cos(i*2.1*p.y+T+i);p.y+=.46/i*cos(i*1.6*p.x-T*.7);}return sin(p.x*2.2+p.y*1.4)*.5+.5;}
float shade(vec2 q){return mix(.46,1.,smoothstep(0.,.62,q.y));}`;
  // 소개: 경계가 또렷한 물결
  const RIPPLE = `
float band(float s){return .03+.97*pow(s,1.35);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float l=length(p);vec2 n=p/max(l,.001);
float a=l+.014*sin(p.x*5.+T)+.014*sin(p.y*6.-T*1.3),f=a*10.-T*1.3,s=fract(f),w=11./R.y;
float t=atan(n.y,n.x),g=.5+.5*sin(t*2.+1.1+floor(f)*.55+T*.6);g=.12+.88*g*g;
float v=mix(band(s),band(0.),smoothstep(1.-1.5*w,1.,s));
vec3 c=vec3(.016,.008,.009)+vec3(.94,.035,.04)*v*(.16+.84*g);
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/200.;gl_FragColor=vec4(c,1.);}`;
  const HEAD = 'precision highp float;uniform vec2 R,M;uniform float T;\n';
  const MAIN = `
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float e=.003,a=h(p);vec3 n=normalize(vec3(a-h(p+vec2(e,0.)),a-h(p+vec2(0.,e)),e*Z));
vec3 l=normalize(L);float d=max(dot(n,l),0.),s=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),18.),r=pow(1.-n.z,2.);
vec3 c=mix(A,B,d*.9*a+.08)+vec3(.9,.09,.07)*r*d*.5+vec3(1.,.78,.74)*s*.62;gl_FragColor=vec4(c*shade(gl_FragCoord.xy/R)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/160.,1.);}`;

  document.querySelectorAll('[data-silk]').forEach((cv) => {
    const gl = cv.getContext('webgl', { antialias: false }); if (!gl) return;
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, HEAD + (cv.dataset.silk === 'ripple' ? RIPPLE : SILK + MAIN)]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const [R, M, T] = ['R', 'M', 'T'].map((n) => gl.getUniformLocation(p, n)), box = cv.parentElement;
    const MAX = cv.dataset.silk === 'ripple' ? 2560 : 1100, DPR = cv.dataset.silk === 'ripple' ? Math.min(devicePixelRatio || 1, 2) : 1; // 물결은 화면 해상도 그대로
    let raf = 0, seen = false, time = 2, last = 0, x = .6, y = .5, tx = .6, ty = .5;
    function draw() { cv.now = [time, x, y]; gl.uniform2f(R, cv.width, cv.height); gl.uniform2f(M, (x - .5) * cv.width / cv.height, .5 - y); gl.uniform1f(T, time); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function size() { const w = cv.clientWidth, k = Math.min(DPR, MAX / w), W = Math.round(w * k), H = Math.round(cv.clientHeight * k); if (!W || (cv.width === W && cv.height === H)) return; cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); draw(); }
    function frame(t) { raf = 0; if (!seen || document.hidden) return; time += Math.min(.05, Math.max(0, (t - last) / 1000)) * .22; last = t; x += (tx - x) * .05; y += (ty - y) * .05; draw(); raf = requestAnimationFrame(frame); }
    const go = () => { if (seen && !still && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(cv);
    document.addEventListener('visibilitychange', go);
    new ResizeObserver(size).observe(cv); size();
    addEventListener('pointermove', (e) => { if (!seen) return; const r = box.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; }, { passive: true });
  });
})();
