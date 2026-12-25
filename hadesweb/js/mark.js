// 유리 H: 첫 화면에서 문의 버튼으로
(() => {
  'use strict';
  const hero = document.querySelector('.hero'), title = hero.querySelector('.hero__title'), silk = hero.querySelector('.hero__silk'), link = document.querySelector('.mark'), cv = document.querySelector('.mark__glass');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = cv.getContext('webgl2', { antialias: false });
  const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t;
  const fly = () => { const p = clamp(scrollY / (innerHeight * .6)); return p * p * (3 - 2 * p); };
  const HEAD = '#version 300 es\nprecision highp float;uniform vec2 R,M,V;uniform vec4 B;uniform float T,O,K,Q;uniform sampler2D S,W;out vec4 o;\n';
  // 천 (silk.js와 같은 식)
  const SILK = `float h(vec2 p){p+=.22*(p-M)*exp(-dot(p-M,p-M)*5.);p=mat2(.82,.57,-.57,.82)*p*1.15;for(float i=1.;i<5.;i++){p.x+=.52/i*cos(i*2.1*p.y+T+i);p.y+=.46/i*cos(i*1.6*p.x-T*.7);}return sin(p.x*2.2+p.y*1.4)*.5+.5;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float e=.003,a=h(p);vec3 n=normalize(vec3(a-h(p+vec2(e,0.)),a-h(p+vec2(0.,e)),e*2.4)),l=normalize(vec3(.5,.7,.6));
float d=max(dot(n,l),0.),s=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),18.),r=pow(1.-n.z,2.);
vec3 c=mix(vec3(.05,.012,.014),vec3(.62,.03,.03),d*.9*a+.08)+vec3(.9,.09,.07)*r*d*.5+vec3(1.,.78,.74)*s*.62;o=vec4(c*mix(.46,1.,smoothstep(0.,.62,gl_FragCoord.y/R.y)),1.);}`;
  // 유리
  const GLASS = `const float F=3.2,Z=6.5,D=1.15,E=.78;const mat2 LEAN=mat2(.9928,.1197,-.1197,.9928);
mat2 ro(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}mat2 X,Y;
float rect(vec2 p,vec2 b){p=abs(p)-b;return length(max(p,0.))+min(max(p.x,p.y),0.);}
float map(vec3 p){p.yz=X*p.yz;p.xz=Y*p.xz;float d=min(rect(vec2(abs(p.x)-.62,p.y),vec2(.2,.88)),rect(p.xy,vec2(.6,.16)));vec2 w=vec2(d,abs(p.z)-.32);return min(max(w.x,w.y),0.)+length(max(w,0.))-.075;}
vec3 nor(vec3 p){vec2 h=vec2(.0012,-.0012);return normalize(h.xyy*map(p+h.xyy)+h.yyx*map(p+h.yyx)+h.yxy*map(p+h.yxy)+h.xxx*map(p+h.xxx));}
vec2 at(vec2 v){vec2 q=B.xy+vec2(v.x,-v.y)*B.z*.5;return vec2(q.x,V.y-q.y)/V;}
vec3 scene(vec2 q){return mix(texture(S,abs(1.-abs(1.-q))).rgb*1.25,vec3(1.),texture(W,q).r*O);}
float env(vec3 d){float e=smoothstep(.09,.0,abs(d.x-.62+d.y*.18)-.07)*smoothstep(-.7,.1,d.y)*2.;e+=smoothstep(.05,.0,abs(d.x+.5-d.y*.3)-.03)*1.5;e+=smoothstep(.72,.98,d.y)*1.2;e+=smoothstep(.05,0.,abs(d.y+.35+d.x*.4)-.03)*.7;return e;}
vec3 look(vec3 q,vec3 d){q.xy=LEAN*q.xy;d.xy=LEAN*d.xy;vec3 c=vec3(.2,.008,.01)*(.35+.65*smoothstep(-.6,.8,d.y))+env(d)*.56*vec3(1.,.9,.87);if(d.z<-.12){vec3 h=q+d*((q.z+D)/-d.z);c+=scene(at(h.xy*F/(Z+D)/E));}return c;}
vec4 shot(vec2 px){vec2 v=px*2./R-1.;vec3 e=vec3(0,0,Z),r=normalize(vec3(v*E,-F));mat2 I=transpose(LEAN);r.xy=I*r.xy;
float b=dot(e,r),w=b*b-Z*Z+2.1;if(w<0.)return vec4(0);w=sqrt(w);float t=-b-w,end=-b+w;vec3 p;bool hit=false;
for(int i=0;i<72;i++){p=e+r*t;float d=map(p);if(d<.0009){hit=true;break;}t+=d;if(t>end)break;}if(!hit)return vec4(0);
vec3 n=nor(p);float f=.04+.96*pow(1.-max(dot(n,-r),0.),5.);vec3 g=refract(r,n,1./1.34),q=p-n*.012;for(int i=0;i<44;i++){float d=-map(q);if(d<.0009)break;q+=g*max(d,.003);}
vec3 m=-nor(q),g2=reflect(g,m),q2=q+m*.012,m2=m;if(dot(refract(g,m,1.42),vec3(1))==0.){for(int i=0;i<40;i++){float d=-map(q2);if(d<.0009)break;q2+=g2*max(d,.003);}m2=-nor(q2);}
vec3 c=vec3(0),s=vec3(0);for(int i=0;i<8;i++){float k=float(i)/7.;vec3 a=max(vec3(0),1.-abs(k-vec3(.08,.5,.92))*2.4),d=refract(g,m,1.22+k*.2),x;if(dot(d,d)>.01)x=look(q,d);else{d=refract(g2,m2,1.22+k*.2);if(dot(d,d)<.01)d=reflect(g2,m2);x=look(q2,d);}c+=a*x;s+=a;}
c/=s;c=mix(c,dot(c,vec3(.33))*vec3(1.08,.95,.93),.3);c=mix(c,min(c,vec3(c.r*1.02+.02)),.82);vec3 l=reflect(r,n);l.xy=LEAN*l.xy;
c=c*(1.-f)*.94+vec3(1.,.96,.95)*env(l)*(f+.05)+vec3(1.,.5,.46)*pow(1.-abs(dot(n,r)),3.)*.12;c=mix(c,c*.8+vec3(.2,.01,.012)*(.1+.9*max(dot(n,normalize(vec3(-.35,.6,.75))),0.))+vec3(1.,.62,.58)*smoothstep(.14,.6,1.-abs(dot(n,r)))*.62,B.w);return vec4(min(mix(c,vec3(1.),texture(W,at(v)).r*O*.42),vec3(1.)),1.);}
void main(){X=ro(.24);Y=ro(sin(K)*mix(.75,.3,B.w)+Q);o=(shot(gl_FragCoord.xy+vec2(.25,.2))+shot(gl_FragCoord.xy-vec2(.25,.2)))*.5;}`;
  const NAMES = ['R', 'M', 'V', 'B', 'T', 'O', 'K', 'Q', 'S', 'W'];
  function make(fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}'], [gl.FRAGMENT_SHADER, HEAD + fs]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p); const at = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(p, n)])); gl.uniform1i(at.S, 0); gl.uniform1i(at.W, 1); return { p, at };
  }
  const cloth = gl && make(SILK), glass = gl && make(GLASS);
  // 3D를 못 쓰면 글자 버튼만
  if (!cloth || !glass) { link.classList.add('is-plain'); const dock = () => link.classList.toggle('is-dock', fly() === 1); addEventListener('scroll', dock, { passive: true }); return dock(); }

  gl.bindVertexArray(gl.createVertexArray());
  const [sheet, word] = [0, 1].map((i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); return t; });
  const board = gl.createFramebuffer(), paper = document.createElement('canvas'), c = paper.getContext('2d');
  let W = 0, H = 0, big = 0, small = 0, edge = 0, cy = 0, cw = 0, ch = 0, px = 0, q = 1, raf = 0, ready = false, away = false, turn = .6, rise = 0, word1 = 0, last = 0, x = .5, tx = .5, near = 0, over = false, slow = 0, n = 0, sheetAt = -1;
  function size() {
    W = hero.clientWidth; H = hero.clientHeight; if (!W) return; const tall = W <= 768;
    big = tall ? Math.min(W * .84, H * .6) : Math.min(H * .72, W * (W > 1200 ? .42 : .52)); cy = H / 2;
    small = link.offsetHeight * .88; edge = parseFloat(getComputedStyle(link).right) + small * .068; px = 0;
    cv.style.width = cv.style.height = big + 'px';
    const s = Math.min(1, 800 / W); cw = Math.round(W * s); ch = Math.round(H * s); gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cw, ch, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, board); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sheet, 0); sheetAt = -1;
    // 제목 글자
    const k = Math.min(devicePixelRatio || 1, 1920 / W, 2), css = getComputedStyle(title), z = parseFloat(css.fontSize); paper.width = Math.round(W * k); paper.height = Math.round(H * k); c.fillStyle = '#000'; c.fillRect(0, 0, paper.width, paper.height); c.scale(k, k); c.fillStyle = '#fff'; c.font = `400 ${z}px Italiana`; 
    [...title.children].forEach((el) => { const text = el.textContent.toUpperCase(), m = c.measureText(text); c.fillText(text, title.offsetLeft + el.offsetLeft, title.offsetTop + el.offsetTop + (el.offsetHeight + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2); });
    gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    draw();
  }
  function draw() {
    if (!W || !ready || away) return;
    const e = fly(), up = 1 - (1 - rise) ** 4, S = big * (small / big) ** e * (1 + near * .16 * e), X = mix(W / 2, document.documentElement.clientWidth - edge - small / 2, e), Y = mix(cy, innerHeight - edge - small / 2, e) + (1 - up) * (1 - e) * H;
    link.classList.toggle('is-dock', e === 1);
    cv.style.transform = `translate(${X - big / 2}px, ${Y - big / 2}px) scale(${S / big})`;
    // 작아지면 해상도도 줄임
    const f = S / big, lev = e === 1 ? small * 2 : big * (f > .6 ? 1 : f > .3 ? .6 : .32) * Math.min(devicePixelRatio || 1, 1.25) * q, need = Math.round(lev);
    if (px !== need) { px = need; cv.width = cv.height = px; }
    const [time, mx, my] = silk.now || [2, .6, .5];
    if (time !== sheetAt) { sheetAt = time; gl.bindFramebuffer(gl.FRAMEBUFFER, board); gl.viewport(0, 0, cw, ch); gl.useProgram(cloth.p); gl.uniform2f(cloth.at.R, cw, ch); gl.uniform2f(cloth.at.M, (mx - .5) * cw / ch, .5 - my); gl.uniform1f(cloth.at.T, time); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, px, px); gl.useProgram(glass.p); const u = glass.at;
    gl.uniform2f(u.R, px, px); gl.uniform2f(u.V, W, H); gl.uniform4f(u.B, X, Y + Math.min(scrollY, H), S, clamp(e * 5 - 4)); gl.uniform1f(u.O, word1 * (1 - e)); gl.uniform1f(u.K, turn + (x - .5) * 1.2 * (1 - e)); gl.uniform1f(u.Q, e * Math.PI * 2 + (1 - up) * 2); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(t) {
    raf = 0; if (!ready || away || document.hidden) return;
    const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; turn += dt * .45; rise = Math.min(1, rise + dt / 1.8); word1 = Math.min(1, word1 + dt); x += (tx - x) * .05; near += ((over ? 1 : 0) - near) * .14;
    // 느리면 해상도 낮춤
    if (scrollY < 8) { slow += dt; if (++n === 40) { if (slow / n > .021 && q > .5) q -= .15; slow = n = 0; } }
    draw(); raf = requestAnimationFrame(frame);
  }
  const go = () => { if (still) return draw(); if (ready && !away && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const font = document.fonts.load('100px Italiana', 'HADESWEB').catch(() => {});
  addEventListener('hero-open', () => font.then(() => { ready = true; if (still || scrollY > innerHeight * .3) rise = word1 = 1; new ResizeObserver(size).observe(hero); size(); cv.classList.add('is-on'); go(); }), { once: true });
  addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth; }, { passive: true });
  // 올리면 조금 커짐
  [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]].forEach(([type, v]) => link.addEventListener(type, () => { over = v; }));
  document.addEventListener('visibilitychange', go);
  if (still) addEventListener('scroll', draw, { passive: true });
  // 문의 영역에서는 숨김
  new IntersectionObserver(([e]) => { away = e.isIntersecting; link.classList.toggle('is-away', away); cv.classList.toggle('is-away', away); go(); }, { rootMargin: '0px 0px -20% 0px' }).observe(document.querySelector('.contact'));
})();
