// 첫 화면과 소개 배경
(() => {
  'use strict';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 메인: 휘어진 유리 (D 노이즈 크기, G 노이즈 세기, mark.js도 같이 씀)
  window.PANE = `float r1(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float flow(vec2 p,float t){p.x+=.3*sin(p.y*1.7+t*.5);float a=sin(p.x*2.1+p.y*4.7+t*.6)+.7*sin(p.x*1.3-p.y*6.1-t*.45+1.)+.5*sin(p.x*3.7+p.y*1.2+t*.35+2.);return smoothstep(-.8,2.1,a);}
vec3 ink(float v){vec3 c=mix(vec3(.014,.004,.006),vec3(.3,.006,.012),smoothstep(0.,.35,v));c=mix(c,vec3(.86,.03,.04),smoothstep(.25,.72,v));return mix(c,vec3(1.,.6,.53),smoothstep(.8,1.05,v)*.7);}
vec3 pane(){float t=T*2.27,wide=step(R.y,R.x),C=mix(.24,.42,wide),px=1./R.y;vec2 p=(gl_FragCoord.xy-.5*R)/R.y,g=floor(gl_FragCoord.xy/D),n=(vec2(r1(g),r1(g+31.7))-.5)*G;
float w=p.y*2.7+t*.35,m=1./sqrt(1.+pow(.4*cos(w),2.));p.x+=.15*sin(w);float s=p.x/C+.5,i=floor(s),b=s-i-.5,e=abs(b)*2.,z=sign(b),d=(.5-abs(b))*C*m,k=smoothstep(.1,.02,d),h=(.04*e+.3*pow(e,6.))*z;
vec2 q=vec2(i*.42+b*1.05+z*pow(e,9.)*1.3,p.y+b*.3)+M*.12+n*.2*(1.-k);float u=flow(q+vec2(h,0),t),v=flow(q-vec2(h,0),t);
vec3 c=vec3(ink(u).r,ink(flow(q,t)).g*.35,ink(v).b*.35);c.gb+=vec2(.2,.02)*max(v-u,0.)*pow(e,3.);c*=1.+(r1(g+91.3)-.5)*.6*G*(1.-k*.8);
c*=mix(.25,1.,smoothstep(0.,.012,d))*(1.-.6*exp(-pow((d-.026)/.006,2.)));c+=vec3(1.,.5,.44)*exp(-pow((d-.015)/.0028,2.))*(z>0.?.75:.35)*(.25+.75*flow(vec2(i*.42+z,p.y*1.4),t));
vec2 o=(gl_FragCoord.xy/R-.5)*2.;c*=.34+.86*mix(.2+.9*smoothstep(-.5,.3,o.y),smoothstep(-.5,.55,o.x*o.y*1.7+.1*sin(t*.5)),wide);c*=smoothstep(0.,px*2.+.002,d);
float r=max(c.r-max(c.g,c.b),0.);return vec3(c.r-r+r*(.42+.1*r*r),c.g,mix(c.b,min(c.b,c.g),r));}\n`;
  // 소개: 경계가 또렷한 물결
  const RIPPLE = `
float band(float s){return .03+.97*pow(s,1.35);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float l=length(p);vec2 n=p/max(l,.001);
float a=l+.014*sin(p.x*5.+T)+.014*sin(p.y*6.-T*1.3),f=a*10.-T*1.3,s=fract(f),w=11./R.y;
float t=atan(n.y,n.x),g=.5+.5*sin(t*2.+1.1+floor(f)*.55+T*.6);g=.12+.88*g*g;
float v=mix(band(s),band(0.),smoothstep(1.-1.5*w,1.,s));
vec3 c=vec3(.016,.008,.009)+vec3(.94,.035,.04)*v*(.16+.84*g);
float r=max(c.r-max(c.g,c.b),0.);c=vec3(c.r-r+r*(.42+.1*r*r),c.g,min(c.b,c.g));
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/200.;gl_FragColor=vec4(c,1.);}`;
  const HEAD = 'precision highp float;uniform vec2 R,M;uniform float T;\n';
  const MAIN = 'uniform float D;const float G=1.;\n' + PANE + 'void main(){gl_FragColor=vec4(pane(),1.);}';

  document.querySelectorAll('[data-silk]').forEach((cv) => {
    const gl = cv.getContext('webgl', { antialias: false }); if (!gl) return;
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, HEAD + (cv.dataset.silk === 'ripple' ? RIPPLE : MAIN)]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const [R, M, T, D] = ['R', 'M', 'T', 'D'].map((n) => gl.getUniformLocation(p, n)), box = cv.parentElement;
    const wave = cv.dataset.silk === 'ripple', MAX = wave ? 2560 : 2200, DPR = Math.min(devicePixelRatio || 1, wave ? 2 : 1.5);
    let raf = 0, seen = false, time = 2, last = 0, x = .6, y = .5, tx = .6, ty = .5;
    function draw() { cv.now = [time, x, y]; gl.uniform2f(R, cv.width, cv.height); gl.uniform2f(M, (x - .5) * cv.width / cv.height, .5 - y); gl.uniform1f(T, time); if (D) gl.uniform1f(D, Math.max(1, cv.width / cv.clientWidth)); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function size() { const w = cv.clientWidth, k = Math.min(DPR, MAX / w), W = Math.round(w * k), H = Math.round(cv.clientHeight * k); if (!W || (cv.width === W && cv.height === H)) return; cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); draw(); }
    function frame(t) { raf = 0; if (!seen || document.hidden) return; time += Math.min(.05, Math.max(0, (t - last) / 1000)) * .22; last = t; x += (tx - x) * .05; y += (ty - y) * .05; draw(); raf = requestAnimationFrame(frame); }
    const go = () => { if (seen && !still && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(cv);
    document.addEventListener('visibilitychange', go);
    new ResizeObserver(size).observe(cv); size();
    addEventListener('pointermove', (e) => { if (!seen) return; const r = box.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; }, { passive: true });
  });
})();
