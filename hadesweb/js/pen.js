// 인트로: 손글씨로 HadesWeb을 씀
window.makePen = (cv) => {
  'use strict';
  const c = cv.getContext('2d'), LEAN = .3, LIFT = 90, STEP = 2.5;
  // 획 순서대로
  const strokes = [
    'M30 132C38 106 64 92 64 122C64 172 62 236 54 278C48 304 28 308 20 290',
    'M160 96C152 160 148 224 144 268C142 292 150 304 166 296',
    'M22 214C50 192 84 208 112 204C140 200 158 196 184 186',
    'M262 218C250 194 214 194 202 228C190 264 200 300 224 300C246 300 258 262 264 212C258 254 254 300 278 300C300 300 316 262 336 232C352 208 372 202 384 216C368 194 336 202 328 240C320 278 332 300 350 300C374 300 390 236 400 96C394 180 382 300 410 300C432 300 446 284 458 266C480 252 500 228 494 208C486 190 460 202 456 244C452 284 468 300 486 300C510 300 534 264 556 202C556 228 582 244 578 272C574 300 542 306 530 286',
    'M598 128C606 100 632 94 630 130C626 186 612 300 640 300C672 300 698 214 710 132C702 196 696 300 726 300C764 300 796 196 794 112C802 136 820 138 838 126',
    'M814 266C842 254 866 228 858 208C850 190 822 202 818 244C814 284 830 300 848 300C882 300 918 214 928 140C934 92 912 88 906 134C900 186 890 300 920 300C952 300 966 264 958 232C952 208 932 206 926 222C936 240 972 236 1016 214',
  ];
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'), pts = [];
  let at = 0;
  strokes.forEach((d, n) => {
    path.setAttribute('d', d); const len = path.getTotalLength(), count = Math.ceil(len / STEP); let thick = .4;
    for (let i = 0; i <= count; i++) {
      const q = path.getPointAtLength(len * i / count), x = q.x + (300 - q.y) * LEAN, y = q.y, b = pts[pts.length - 1];
      // 내려 그을 때 굵고, 끝은 가늘게
      const down = i ? (y - b.y) / (Math.hypot(x - b.x, y - b.y) || 1) : 0, end = Math.min(1, i / 14, (count - i) / 20);
      thick += (.42 + .58 * Math.max(0, down) - thick) * .12;
      if (i) at += STEP * (1.15 - .35 * Math.max(0, down));
      pts.push({ x, y, w: thick * (.3 + .7 * end), at, first: !i });
    }
    if (n < strokes.length - 1) at += LIFT;
  });
  const xs = pts.map((q) => q.x), ys = pts.map((q) => q.y), L = Math.min(...xs), T = Math.min(...ys), w = Math.max(...xs) - L, h = Math.max(...ys) - T;
  let W = 0, H = 0, k = 1, s = 1, done = 0;
  function size() {
    W = innerWidth; H = innerHeight; k = Math.min(devicePixelRatio || 1, 2); done = 0;
    cv.width = Math.round(W * k); cv.height = Math.round(H * k); s = Math.min((W > 1200 ? 240 : W > 768 ? 224 : W > 480 ? 208 : 176), H * 2.4) / w;
    c.setTransform(k * s, 0, 0, k * s, k * (W - w * s) / 2 - L * k * s, k * (H - h * s) / 2 - T * k * s);
    cv.parentNode.style.setProperty('--pen', h * s / 2 + 'px'); // 선 자리
    c.strokeStyle = '#fff'; c.lineCap = 'round';
  }
  return (p) => {
    if (W !== innerWidth || H !== innerHeight) size();
    const to = at * p, fat = Math.max(9, 2.2 / s);
    for (; done < pts.length && pts[done].at <= to; done++) {
      const b = pts[done], a = pts[done - 1]; if (b.first) continue;
      c.lineWidth = fat * b.w; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
  };
};
