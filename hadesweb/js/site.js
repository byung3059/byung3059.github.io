// 메뉴, 인트로, 스크롤 장면
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], root = document.documentElement;
  const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, soft = (t) => t * t * (3 - 2 * t);

  // 메뉴
  const nav = $('.nav'), btn = $('.nav__toggle'), logo = $('.nav__logo'), panel = $('.nav__panel');
  const open = (on) => { nav.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', on); $('.nav__word').textContent = on ? 'Close' : 'Menu'; $$('main, .contact, .mark').forEach((el) => { el.inert = on; }); if (on) panel.scrollTop = 0; dispatchEvent(new CustomEvent('menu', { detail: on })); };
  btn.addEventListener('click', () => open(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a') && nav.classList.contains('is-open')) open(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { open(false); btn.focus(); } });
  $$('.nav__list li').forEach((li, i) => li.style.setProperty('--i', i));
  // 열려 있으면 뒤 화면은 멈춤
  const fits = () => panel.scrollHeight <= panel.clientHeight;
  nav.addEventListener('wheel', (e) => { if (!nav.classList.contains('is-open')) return; e.stopPropagation(); if (fits() || !panel.contains(e.target)) e.preventDefault(); }, { passive: false });
  nav.addEventListener('touchmove', (e) => { if (nav.classList.contains('is-open') && (fits() || !panel.contains(e.target))) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', (e) => { if (nav.classList.contains('is-open') && /^(Arrow|Page|Home|End)/.test(e.key)) e.preventDefault(); });

  // 등장
  const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-line]').forEach((el) => { const all = [...el.closest('section, footer').querySelectorAll('[data-line]')]; el.style.setProperty('--d', all.indexOf(el) % 3 * .12 + 's'); });
  const show = (list) => list.forEach((el) => io.observe(el));
  addEventListener('site-ready', () => show($$('[data-line]').filter((el) => !hero.contains(el))), { once: true });

  // 인트로: 세 조각이 붙어 첫 화면이 됨
  const hero = $('.hero'), silk = $('.hero__silk'), back = $('.hero__back'), RISE = 1200, STEP = 140, HOLD = 1600, JOIN = 1300, WAIT = 500;
  const CUT = [[.3, .08], [.2, .18], [.12, .26]];
  const inout = (t) => { t = clamp(t); return t < .5 ? 8 * t ** 4 : 1 - (2 - 2 * t) ** 4 / 2; };
  const box = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  function cut(t) {
    // 작고 흐린 데서 크고 또렷하게
    const clear = 1 - (1 - clamp(t / (RISE + STEP * 2))) ** 3;
    back.style.opacity = clamp(t / 500); back.style.filter = clear < 1 ? `blur(${(40 * (1 - clear)).toFixed(1)}px)` : '';
    const W = hero.clientWidth, H = hero.clientHeight, side = parseFloat(getComputedStyle(hero).paddingLeft), gap = W > 768 ? 24 : 8, w = (W - 2 * side - 2 * gap) / 3, j = inout((t - HOLD) / JOIN);
    silk.style.clipPath = `path("${CUT.map(([a, b], i) => {
      const g = 1 - (1 - clamp((t - i * STEP) / RISE)) ** 3, x = mix(side + i * (w + gap), i * W / 3 - 1, j), y = mix(a * H, 0, j), bw = mix(w, W / 3 + 2, j), bh = mix((1 - a - b) * H, H, j);
      return box(x + bw * (1 - g) / 2, y + bh * (1 - g) / 2, bw * g, bh * g, mix(16, 0, j) * g);
    }).join('')}")`;
  }
  function opened() { silk.style.clipPath = back.style.filter = back.style.opacity = ''; root.classList.add('is-shown'); hero.classList.add('is-open'); dispatchEvent(new Event('hero-open')); show([...hero.querySelectorAll('[data-line]')]); }
  function intro() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || scrollY > innerHeight * .5) return opened();
    let t0 = 0;
    cut(0);
    requestAnimationFrame(function step() { t0 = t0 || performance.now(); const t = performance.now() - t0 - WAIT; if (t >= HOLD + JOIN) return opened(); cut(t); requestAnimationFrame(step); });
  }

  // 맨 위로
  let rise = 0;
  const halt = () => { cancelAnimationFrame(rise); rise = 0; };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) => addEventListener(type, halt, { passive: true })); // 직접 움직이면 멈춤
  $('[data-top]').addEventListener('click', () => {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    const from = scrollY, time = Math.min(2400, 800 + from * .08); let t0 = 0;
    halt();
    rise = requestAnimationFrame(function step(t) {
      t0 = t0 || t; const p = clamp((t - t0) / time);
      scrollTo(0, from * (1 + Math.cos(Math.PI * p)) / 2);
      rise = p < 1 ? requestAnimationFrame(step) : 0;
    });
  });

  // 버튼이 채워지는 시작점
  $$('.oval').forEach((b) => ['pointerenter', 'pointerleave'].forEach((type) => b.addEventListener(type, (e) => {
    const fill = parseFloat(getComputedStyle(b).getPropertyValue('--fill')), r = b.getBoundingClientRect();
    if (fill > 0 && fill < 144) return; // 움직이는 중엔 그대로
    b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px');
  })));

  // 약관
  $$('[data-open]').forEach((b) => b.addEventListener('click', () => document.getElementById(b.dataset.open).showModal()));
  $$('.policy').forEach((p) => {
    p.addEventListener('click', (e) => { if (e.target === p || e.target.closest('[data-close]')) p.close(); });
    p.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  });

  // 스크롤 장면
  const about = $('.about'), image = $('.about__image'), words = $$('.about__word');
  let raf = 0, was = scrollY;
  // 헤더: 내리면 숨고 올리면 나옴
  function head() {
    const y = scrollY; if (y !== was && !nav.classList.contains('is-open')) nav.classList.toggle('is-up', y > was && y > 1); was = y;
    if (!nav.classList.contains('is-up')) ink();
  }
  // 뒤가 밝으면 어두운 글자
  function ink() {
    [logo, btn].forEach((el) => {
      const x = el.offsetLeft + el.offsetWidth / 2, on = document.elementsFromPoint(x, nav.clientHeight / 2).find((o) => !nav.contains(o));
      el.classList.toggle('is-ink', !!on && !on.matches('img, canvas') && !!on.closest('.light, .dark')?.matches('.light'));
    });
  }
  nav.addEventListener('focusin', () => { nav.classList.remove('is-up'); ink(); });
  function look() {
    raf = 0; head(); const vh = innerHeight, vw = innerWidth, small = vw <= 768;
    const a = about.getBoundingClientRect();
    if (a.top < vh && a.bottom > 0) {
      const p = clamp(-a.top / (a.height - vh)), e = soft(clamp(p / .62)), s = clamp((p - .56) / .2);
      image.style.clipPath = `circle(${mix(small ? vw * .36 : Math.min(vh * .24, vw * .2), Math.hypot(vw, vh) * .52, e).toFixed(1)}px at 50% 50%)`;
      words.forEach((el, i) => { el.style.transform = `translateX(${(i ? 1 : -1) * e * 40}vw)`; });
      about.style.setProperty('--s', s.toFixed(3));
    }
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(look); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', look); addEventListener('load', look); look();
  intro(); root.classList.add('is-ready'); dispatchEvent(new Event('site-ready'));
})();
