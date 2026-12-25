// 마우스 커서
(() => {
  'use strict';
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
  const dot = document.createElement('div'); dot.className = 'cursor'; dot.lang = 'en'; dot.ariaHidden = 'true'; dot.innerHTML = '<span class="--lh-1">Scroll</span>'; document.body.append(dot);
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0, last = 0;
  // 위치에 맞는 모양
  function look(el) {
    const on = (name, yes) => dot.classList.toggle(name, !!yes);
    on('is-drag', el.closest('[data-drag]')); on('is-dark', el.closest('.light, .dark')?.matches('.light')); on('is-link', el.closest('a, button, summary')); on('is-hide', el.closest('.oval, .nav__contact'));
  }
  function frame(t) {
    raf = 0; const k = still ? 1 : 1 - Math.exp(-14 * Math.min(.05, Math.max(0, (t - last) / 1000))); last = t;
    x += (tx - x) * k; y += (ty - y) * k; dot.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    if (Math.abs(tx - x) + Math.abs(ty - y) > .1) raf = requestAnimationFrame(frame);
  }
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY; if (!dot.classList.contains('is-on')) { x = tx; y = ty; }
    dot.classList.add('is-on'); look(e.target);
    if (!raf) { last = performance.now() - 16; raf = requestAnimationFrame(frame); }
  }, { passive: true });
  addEventListener('scroll', () => { const el = dot.classList.contains('is-on') && document.elementFromPoint(tx, ty); if (el) look(el); }, { passive: true });
  root.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
  addEventListener('pointerdown', () => dot.classList.add('is-down'));
  addEventListener('pointerup', () => dot.classList.remove('is-down'));
})();
