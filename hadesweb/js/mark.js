// 유리 H: 첫 화면에서 위로 나갔다가 푸터로 들어옴
(() => {
  'use strict';
  const hero = document.querySelector('.hero'), title = hero.querySelector('.hero__title'), silk = hero.querySelector('.hero__silk'), foot = document.querySelector('.contact'), slot = foot.querySelector('.contact__mark'), head = document.querySelector('.intro__top'), cv = document.querySelector('.mark');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = cv.getContext('webgl2', { antialias: false });
  const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t;
  const HEAD = '#version 300 es\nprecision highp float;uniform vec2 R,M,V;uniform vec4 B;uniform float T,O,K,Q;uniform sampler2D S,W;out vec4 o;\n';
  // 뒤 배경 (silk.js와 같은 식, 노이즈 없음)
  const BACK = 'const float D=1.,G=0.;\n' + PANE + 'void main(){o=vec4(pane(),1.);}';
  // 유리
  const GLASS = `const float F=3.2,Z=6.5,D=1.15,E=.78;const mat2 LEAN=mat2(.9928,.1197,-.1197,.9928);
mat2 ro(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}mat2 X,Y;
float rect(vec2 p,vec2 b){p=abs(p)-b;return length(max(p,0.))+min(max(p.x,p.y),0.);}
vec3 into(vec3 p){p.yz=X*p.yz;p.xz=Y*p.xz;return p;}vec3 back(vec3 p){p.xz=p.xz*Y;p.yz=p.yz*X;return p;}
float map(vec3 p){float d=min(rect(vec2(abs(p.x)-.62,p.y),vec2(.2,.88)),rect(p.xy,vec2(.6,.16)));vec2 w=vec2(d,abs(p.z)-.32);return min(max(w.x,w.y),0.)+length(max(w,0.))-.075;}
vec3 nor(vec3 p){vec2 h=vec2(.0012,-.0012);return normalize(h.xyy*map(p+h.xyy)+h.yyx*map(p+h.yyx)+h.yxy*map(p+h.yxy)+h.xxx*map(p+h.xxx));}
vec2 at(vec2 v){vec2 q=B.xy+vec2(v.x,-v.y)*B.z*.5;return vec2(q.x,V.y-q.y)/V;}
vec3 scene(vec2 q){return mix(texture(S,abs(1.-abs(1.-q))).rgb*1.25,vec3(1.),texture(W,q).r*O);}
float env(vec3 d){float e=smoothstep(.09,.0,abs(d.x-.62+d.y*.18)-.07)*smoothstep(-.7,.1,d.y)*2.;e+=smoothstep(.05,.0,abs(d.x+.5-d.y*.3)-.03)*1.5;e+=smoothstep(.72,.98,d.y)*1.2;e+=smoothstep(.05,0.,abs(d.y+.35+d.x*.4)-.03)*.7;return e;}
vec3 look(vec3 q,vec3 d){q=back(q);d=back(d);q.xy=LEAN*q.xy;d.xy=LEAN*d.xy;vec3 c=vec3(.2,.008,.01)*(.35+.65*smoothstep(-.6,.8,d.y))+env(d)*.56*vec3(1.,.9,.87);if(d.z<-.12){vec3 h=q+d*((q.z+D)/-d.z);c+=scene(at(h.xy*F/(Z+D)/E));}return c;}
vec4 shot(vec2 px){vec2 v=px*2./R-1.;vec3 e=vec3(0,0,Z),r=normalize(vec3(v*E,-F));mat2 I=transpose(LEAN);r.xy=I*r.xy;e=into(e);r=into(r);
vec3 k=1./r,m0=-e*k,m1=abs(k)*vec3(.92,.98,.42);float t=max(max(m0.x-m1.x,m0.y-m1.y),m0.z-m1.z),end=min(min(m0.x+m1.x,m0.y+m1.y),m0.z+m1.z);if(t>end)return vec4(0);
vec3 p;float w=2.*Z/(F*R.x),low=9.,at0=t,cover=0.;for(int i=0;i<48;i++){float d=map(e+r*t);if(d<low){low=d;at0=t;}if(d<.001||t>end)break;t+=d;}
cover=1.-smoothstep(.001,w*1.2,low);if(cover<=0.)return vec4(0);p=e+r*at0;
vec3 n=nor(p);float f=.04+.96*pow(1.-max(dot(n,-r),0.),5.);vec3 g=refract(r,n,1./1.34),q=p-n*.012;for(int i=0;i<44;i++){float d=-map(q);if(d<.0009)break;q+=g*max(d,.003);}
vec3 m=-nor(q),g2=reflect(g,m),q2=q+m*.012,m2=m;if(dot(refract(g,m,1.42),vec3(1))==0.){for(int i=0;i<40;i++){float d=-map(q2);if(d<.0009)break;q2+=g2*max(d,.003);}m2=-nor(q2);}
vec3 c=vec3(0),s=vec3(0);for(int i=0;i<8;i++){float k=float(i)/7.;vec3 a=max(vec3(0),1.-abs(k-vec3(.08,.5,.92))*2.4),d=refract(g,m,1.22+k*.2),x;if(dot(d,d)>.01)x=look(q,d);else{d=refract(g2,m2,1.22+k*.2);if(dot(d,d)<.01)d=reflect(g2,m2);x=look(q2,d);}c+=a*x;s+=a;}
c/=s;c=mix(c,dot(c,vec3(.33))*vec3(1.08,.95,.93),.3);c=mix(c,min(c,vec3(c.r*1.02+.02)),.82);c.b=min(c.b,c.g*1.06);vec3 l=back(reflect(r,n));l.xy=LEAN*l.xy;
c=c*(1.-f)*.94*mix(vec3(1.),vec3(.66,.36,.36),B.w)+vec3(1.,.96,.95)*env(l)*(f+.05)+vec3(1.,.5,.46)*pow(1.-abs(dot(n,r)),3.)*.12;return cover*vec4(min(mix(c,vec3(1.),texture(W,at(v)).r*O*.6),vec3(1.)),1.);}
void main(){X=ro(.24);Y=ro(sin(K)*.75+Q);o=(shot(gl_FragCoord.xy+vec2(.25,.2))+shot(gl_FragCoord.xy-vec2(.25,.2)))*.5;}`;
  const NAMES = ['R', 'M', 'V', 'B', 'T', 'O', 'K', 'Q', 'S', 'W'];
  function make(fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}'], [gl.FRAGMENT_SHADER, HEAD + fs]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p); const at = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(p, n)])); gl.uniform1i(at.S, 0); gl.uniform1i(at.W, 1); return { p, at };
  }
  const cloth = gl && make(BACK), glass = gl && make(GLASS);
  if (!cloth || !glass) return;

  gl.bindVertexArray(gl.createVertexArray());
  const [sheet, word] = [0, 1].map((i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); return t; });
  const board = gl.createFramebuffer(), paper = document.createElement('canvas'), c = paper.getContext('2d');
  let W = 0, H = 0, big = 0, cw = 0, ch = 0, px = 0, q = 1, raf = 0, ready = false, turn = .6, rise = 0, word1 = 0, last = 0, x = .5, tx = .5, slow = 0, n = 0, sheetAt = -1, a = 0, b = 0, far = 0, hold = 1, all = 1;
  // 나갈 때, 들어올 때 스크롤 위치
  const out = () => clamp(scrollY / all);
  function back() {
    const h = innerHeight, y = scrollY, r = slot.getBoundingClientRect(), max = foot.getBoundingClientRect().bottom + y - h - 2;
    // 자리가 화면 가운데 올 때 도착, 못 오면 맨 아래에서
    const end = Math.min(max, r.top + y + r.height / 2 - h * (r.width > W * .5 ? .44 : .5)), top = Math.min(foot.getBoundingClientRect().top + y - h, end - h * .36);
    return clamp((y - top) / (end - top));
  }
  function size() {
    W = hero.clientWidth; H = hero.clientHeight; if (!W) return;
    big = W <= 768 ? Math.min(W * .84, H * .6) : Math.min(H * .72, W * (W > 1200 ? .42 : .52)); px = 0;
    // 다음 섹션 글이 닿기 전까지 가운데
    far = big * 1.5; hold = Math.max(H * .2, head.getBoundingClientRect().top + scrollY - 48 - H / 2 - far * .38); all = hold + (H / 2 + far * .42) / 1.15;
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
    if (!W || !ready) return;
    const h = innerHeight, up = 1 - (1 - rise) ** 4; let S, X, Y, spin;
    // 가운데서 돌며 커진 다음 위로
    if (a < 1) { const y = a * all, d = H * .12, u = y - hold + d / 2, g = clamp(y / hold); S = mix(big, far, g * g * (3 - 2 * g)); X = W / 2; Y = H / 2 - 1.15 * (u < 0 ? 0 : u < d ? u * u / (2 * d) : u - d / 2) + (1 - up) * H; spin = (1 - up) * 2 + y / hold * Math.PI; }
    // 푸터 안에서만 자리로 이동
    else { const r = slot.getBoundingClientRect(), e = b * b * (3 - 2 * b), top = foot.getBoundingClientRect().top, full = Math.min(r.width * 1.2, (W - r.left - r.width / 2) * 2 - 2); S = mix(full * .72, full, e); X = Math.max(r.left + S * .33, mix(W / 2, r.left + r.width / 2, e)); Y = mix(top + full * .4, r.top + r.height / 2, e); spin = (1 - e) * -1.5 * Math.PI; }
    const shown = (a < 1 || b > 0) && Y + S / 2 > 0 && Y - S / 2 < h; cv.style.visibility = shown ? 'visible' : 'hidden'; if (!shown) { cv.style.position = 'fixed'; return; }
    // 도착하면 푸터에 고정
    const dock = b === 1; cv.style.position = dock ? 'absolute' : 'fixed';
    cv.style.transform = `translate(${X - big / 2}px, ${Y - big / 2 + (dock ? scrollY : 0)}px) scale(${S / big})`;
    const f = S / big, need = Math.round(Math.min(1000, big * (f > 1.05 ? 1.25 : 1) * Math.min(devicePixelRatio || 1, 1.5)) * q);
    if (px !== need) { px = need; cv.width = cv.height = px; }
    const [time, mx, my] = silk.now || [2, .6, .5]; gl.disable(gl.SCISSOR_TEST);
    if (time !== sheetAt) { sheetAt = time; gl.bindFramebuffer(gl.FRAMEBUFFER, board); gl.viewport(0, 0, cw, ch); gl.useProgram(cloth.p); gl.uniform2f(cloth.at.R, cw, ch); gl.uniform2f(cloth.at.M, (mx - .5) * cw / ch, .5 - my); gl.uniform1f(cloth.at.T, time); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    // 화면에 보이는 부분만 그림
    const low = Math.floor(Math.max(0, (Y + S / 2 - h) / S) * px), high = Math.ceil((1 - Math.max(0, (S / 2 - Y) / S)) * px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, px, px); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, low, px, Math.max(1, high - low)); gl.useProgram(glass.p); const u = glass.at;
    gl.uniform2f(u.R, px, px); gl.uniform2f(u.V, W, H); gl.uniform4f(u.B, X, a < 1 ? Y + Math.min(scrollY, H) : H / 2, S, a < 1 ? 0 : b); gl.uniform1f(u.O, word1 * clamp(1 - a * 1.6)); gl.uniform1f(u.K, turn + (x - .5) * 1.2); gl.uniform1f(u.Q, spin); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const near = (v, to, k) => Math.abs(to - v) < .001 ? to : v + (to - v) * k;
  // 다 나간 뒤에 들어오고, 다 들어간 뒤에 돌아옴
  function step(k) { const p = out(), r = back(); if (b === 0) a = near(a, r > 0 ? 1 : p, Math.min(1, k * 3)); if (r === 0 && slot.getBoundingClientRect().top > innerHeight) b = 0; if (a === 1) b = near(b, r, k); return a < 1 || b > 0 || p < 1 || r > 0; }
  function frame(t) {
    raf = 0; if (!ready || document.hidden) return;
    const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; turn += dt * .45; rise = Math.min(1, rise + dt / 1.8); word1 = Math.min(1, word1 + dt); x += (tx - x) * .05;
    const on = step(1 - Math.exp(-dt * 9));
    // 느리면 해상도 낮춤
    slow += dt; if (++n === 40) { if (slow / n > .024 && q > .65) q -= .1; slow = n = 0; }
    draw(); if (on) raf = requestAnimationFrame(frame);
  }
  const go = () => { if (still) { step(1); return draw(); } if (ready && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const font = document.fonts.load('100px Italiana', 'HADESWEB').catch(() => {});
  addEventListener('hero-open', () => font.then(() => { ready = true; if (still || scrollY > innerHeight * .3) { rise = word1 = 1; step(1); } new ResizeObserver(size).observe(hero); size(); cv.classList.add('is-on'); go(); }), { once: true });
  addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth; }, { passive: true });
  addEventListener('scroll', go, { passive: true });
  document.addEventListener('visibilitychange', go);
})();
