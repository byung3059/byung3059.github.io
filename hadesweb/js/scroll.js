// 부드러운 스크롤
(() => {
  'use strict';

  const STIFF = 11;              // 따라붙는 속도
  const WHEEL = 1;               // 휠 거리
  const LINE = 40;               // 한 줄 거리(px)
  const JUMP = [800, 1600];      // 링크 이동 시간(ms)

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const limit = () => Math.max(0, root.scrollHeight - innerHeight);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  let pos = 0, target = 0, speed = 0;
  let jump = null;
  let frame = 0, last = 0, wrote = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    speed = 0;
    jump = null;
  }

  function start() {
    if (frame) return;
    pos = target = wrote = scrollY;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function write(y) {
    scrollTo({ top: y, behavior: 'instant' });
    wrote = scrollY;
  }

  function tick(now) {
    // 직접 움직이면 멈춤
    if (Math.abs(scrollY - wrote) > 2) { stop(); return; }
    const dt = clamp((now - last) / 1000, 0, 0.1);
    last = now;

    if (jump) {
      const p = clamp((now - jump.t0) / jump.time, 0, 1);
      const e = p < 0.5 ? 8 * p ** 4 : 1 - (2 - 2 * p) ** 4 / 2;
      pos = target = jump.from + (jump.to - jump.from) * e;
      write(pos);
      if (p === 1) { const { done } = jump; stop(); done(); return; }
    } else {
      // 스프링
      const gap = pos - target;
      const pull = (speed + STIFF * gap) * dt;
      const fade = Math.exp(-STIFF * dt);
      pos = target + (gap + pull) * fade;
      speed = (speed - STIFF * pull) * fade;
      if (Math.abs(pos - target) < 0.5 && Math.abs(speed) < 8) { write(target); stop(); return; }
      write(pos);
    }
    frame = requestAnimationFrame(tick);
  }

  // 안쪽 스크롤은 제외
  function scrollsInside(e) {
    for (let el = e.target; el instanceof Element && el !== document.body && el !== root; el = el.parentElement) {
      const room = el.scrollHeight - el.clientHeight;
      if (room < 1 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
      if (e.deltaY < 0 ? el.scrollTop > 0 : el.scrollTop < room - 1) return true;
    }
    return false;
  }

  addEventListener('wheel', (e) => {
    if (reduced.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || scrollsInside(e)) return;
    e.preventDefault();
    if (jump) stop();
    start();
    const unit = e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? innerHeight : 1;
    target = clamp(target + e.deltaY * unit * WHEEL, 0, limit());
  }, { passive: false });

  // 직접 조작 시 멈춤
  addEventListener('pointerdown', stop);
  addEventListener('touchstart', stop, { passive: true });
  addEventListener('keydown', (e) => {
    if (/^(Arrow|Page|Home|End| |Tab)/.test(e.key)) stop();
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('a[href^="#"]');
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const to = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!to || reduced.matches) return;
    e.preventDefault();
    stop();
    start();
    const gap = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0)
      + (parseFloat(getComputedStyle(to).scrollMarginTop) || 0);
    const end = clamp(Math.ceil(to.getBoundingClientRect().top + scrollY - gap), 0, limit());
    jump = {
      from: scrollY,
      to: end,
      t0: performance.now(),
      time: clamp(600 + Math.abs(end - scrollY) * 0.1, ...JUMP),
      done() {
        // 초점 이동
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        if (!to.matches('a, button, input, [tabindex]')) to.tabIndex = -1;
        to.focus({ preventScroll: true });
      },
    };
  });
})();
