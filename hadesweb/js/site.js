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

  // 인트로: 글씨가 다 써지면 메뉴처럼 번지며 열림
  const hero = $('.hero'), load = $('.load'), LEAST = 3200, MOST = 9000, OPEN = 1500;
  function opened() { root.classList.add('is-shown'); hero.classList.add('is-open'); dispatchEvent(new Event('hero-open')); show([...hero.querySelectorAll('[data-line]')]); }
  function intro() {
    const draw = !matchMedia('(prefers-reduced-motion: reduce)').matches && scrollY <= innerHeight * .5 && makeLoad($('.load__ink')), pen = draw && makePen($('.load__pen')), bar = $('.load__bar i');
    if (!draw) { load.remove(); return opened(); }
    // 불러올 것: 글꼴, 이미지
    let done = 0, now = 0, t0 = 0, last = 0, t1 = 0, open = false;
    const jobs = [document.fonts.load('100px Italiana'), document.fonts.load('700 32px "Pretendard Variable"', '하데스웹'), ...$$('main img').map((el) => { el.loading = 'eager'; return el.decode(); })];
    jobs.forEach((job) => job.catch(() => {}).then(() => { done++; }));
    // 쓰는 동안 스크롤 막음
    const stop = (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, keys = (e) => { if (/^(Arrow|Page|Home|End| )/.test(e.key)) stop(e); };
    const hold = (on) => { const f = on ? 'addEventListener' : 'removeEventListener'; ['wheel', 'touchmove'].forEach((type) => window[f](type, stop, { capture: true, passive: false })); window[f]('keydown', keys, true); };
    hold(true);
    requestAnimationFrame(function step() {
      const t = performance.now(); if (!t0) t0 = last = t; const dt = Math.min(50, t - last); last = t;
      if (!t1) {
        const goal = t - t0 > MOST ? 1 : Math.min(done / jobs.length, (t - t0) / LEAST);
        now = Math.min(goal, now + (goal - now) * (1 - Math.exp(-dt / 120)) + dt / 8000);
        pen(now); bar.style.transform = `scaleX(${now})`;
        if (now === 1) { t1 = t + 800; draw(0); load.classList.add('is-done'); }
      } else {
        const p = clamp((t - t1) / OPEN); draw(p);
        // 거의 열리면 글자 등장
        if (p > .72 && !open) { open = true; hold(false); opened(); }
        if (p === 1) return load.remove();
      }
      requestAnimationFrame(step);
    });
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
