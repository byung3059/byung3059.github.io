// 인트로: 검은 화면이 잉크처럼 걷힘
window.makeLoad = (cv) => {
  'use strict';
  const gl = cv.getContext('webgl', { antialias: false }); if (!gl || !window.INK) return null;
  const FS = INK + 'void main(){float d=ink();gl_FragColor=vec4(0.,0.,0.,1.-smoothstep(.012,-.002,d)*.8-smoothstep(-.002,-.03,d)*.2);}';
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); });
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['R', 'T', 'N', 'S'].map((n) => [n, gl.getUniformLocation(p, n)]));
  const late = [0, .05, .1, .16, .22, .28, .34, .4].sort(() => Math.random() - .5), spot = late.map((v, i) => [(i % 4 + .2 + Math.random() * .6) / 4, ((i >> 2) + .15 + Math.random() * .7) / 2, v]);
  let W = 0, H = 0;
  gl.uniform1f(at.N, Math.random() * 40);

  function size() {
    W = innerWidth; H = innerHeight; const k = Math.min(devicePixelRatio || 1, 1920 / Math.max(W, H)), wide = W > H;
    cv.width = Math.round(W * k); cv.height = Math.round(H * k); gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(at.R, cv.width, cv.height); gl.uniform3fv(at.S, spot.flatMap(([x, y, v]) => wide ? [x, y, v] : [y, x, v]));
  }
  return (time) => {
    if (W !== innerWidth || H !== innerHeight) size();
    gl.uniform1f(at.T, time); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
};
