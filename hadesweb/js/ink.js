// 전체메뉴: 군데군데에서 번짐
(() => {
  'use strict';
  const cv = document.querySelector('.nav__ink'), nav = document.querySelector('.nav');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = !still && cv.getContext('webgl', { antialias: false });
  // 번지는 식 (load.js도 같이 씀)
  window.INK = `precision highp float;uniform vec2 R;uniform float T,N;uniform vec3 S[8];
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float ink(){float u=sqrt(R.x*R.y);vec2 p=gl_FragCoord.xy/u,k=p+N;
float w=(n(k*5.)-.5)*.2+(n(k*13.)-.5)*.09+(n(k*34.)-.5)*.034+(n(k*80.)-.5)*.014,d=9.;
for(int i=0;i<8;i++){float t=clamp((T-S[i].z)/(1.-S[i].z),0.,1.),e=length(p-S[i].xy*R/u)-mix(-.18,.8,t*(1.6-.6*t)),m=max(.07-abs(d-e),0.)/.07;d=min(d,e)-m*m*.0175;}
return d+w;}\n`;
  const FS = INK + `uniform float I;void main(){float d=ink(),a=smoothstep(.012,-.002,d)*.8+smoothstep(-.002,-.03,d)*.2;gl_FragColor=vec4(0,0,0,mix(a,1.-a,I));}`;
  let p = null;
  if (gl) {
    p = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) p = null;
  }
  // 안 되면 서서히 어두워짐
  if (!p) { cv.classList.add('is-flat'); return; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['R', 'T', 'I', 'N', 'S'].map((n) => [n, gl.getUniformLocation(p, n)]));
  let raf = 0, t = 0, dir = 1, clear = 0, last = 0;

  // 번지기 시작하는 자리
  function seed() {
    const W = innerWidth, H = innerHeight, k = Math.min(devicePixelRatio || 1, 1920 / Math.max(W, H)), wide = W > H, s = [];
    cv.width = Math.round(W * k); cv.height = Math.round(H * k); gl.viewport(0, 0, cv.width, cv.height);
    const late = [0, .05, .1, .16, .22, .28, .34, .4].sort(() => Math.random() - .5);
    for (let i = 0; i < 8; i++) { const x = (i % 4 + .2 + Math.random() * .6) / 4, y = ((i >> 2) + .15 + Math.random() * .7) / 2; s.push(wide ? x : y, wide ? y : x, late[i]); }
    gl.uniform2f(at.R, cv.width, cv.height); gl.uniform3fv(at.S, s); gl.uniform1f(at.N, Math.random() * 40); gl.uniform1f(at.I, clear);
  }
  function draw() { gl.uniform1f(at.T, t); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function frame(now) {
    t = Math.min(1, Math.max(0, t + dir * Math.min(.05, (now - last) / 1000) / 1.5)); last = now; draw();
    if (dir > 0 ? t < 1 : t > 0) { raf = requestAnimationFrame(frame); return; }
    raf = 0; const full = (t === 1) !== !!clear; cv.style.background = full ? '#000' : ''; cv.style.visibility = full ? 'visible' : ''; nav.classList.remove('is-inking');
  }
  addEventListener('menu', (e) => {
    const on = e.detail;
    // 도중에 누르면 되돌아감
    if (raf) { dir = on === !clear ? 1 : -1; return; }
    clear = on ? 0 : 1; t = 0; dir = 1; seed(); draw(); cv.style.background = ''; cv.style.visibility = 'visible'; nav.classList.add('is-inking'); last = performance.now(); raf = requestAnimationFrame(frame);
  });
})();
