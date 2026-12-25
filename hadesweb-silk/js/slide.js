// 스크롤로 움직이는 슬라이드
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], root = document.documentElement;
  if (!window.Swiper || !window.gsap || !window.ScrollTrigger) { $$('.swiper').forEach((el) => { el.style.overflowX = 'auto'; }); return; }
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => mix(t, t * t * (3 - 2 * t), .6), back = (e) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (ease(m) < e) a = m; else b = m; } return a; };

  function slide(run, el, o) {
    const sw = new Swiper(el, { slidesPerView: 'auto', centeredSlides: true, spaceBetween: o.space(), freeMode: { enabled: true, momentum: false }, resistanceRatio: 0, a11y: { enabled: false } });
    const pos = { p: 0 }; let drag = false;
    const spot = (p) => { const f = clamp(p) * (sw.slidesGrid.length - 1), i = Math.min(sw.slidesGrid.length - 2, Math.floor(f)); return [i, ease(f - i)]; };
    const show = (p) => { const [i, e] = spot(p); o.move(i + e); };
    const put = (p) => { const [i, e] = spot(p); sw.setTranslate(-mix(sw.slidesGrid[i], sw.slidesGrid[i + 1], e)); show(p); };
    const find = () => { const g = sw.slidesGrid, x = -sw.translate; let i = 0; while (i < g.length - 2 && x > g[i + 1]) i++; return clamp((i + back(clamp((x - g[i]) / (g[i + 1] - g[i])))) / (g.length - 1)); };
    const fit = () => { sw.params.spaceBetween = o.space(); sw.update(); o.size(); };
    fit(); ScrollTrigger.addEventListener('refreshInit', fit); ScrollTrigger.addEventListener('refresh', () => put(pos.p));
    const tween = gsap.to(pos, { p: 1, ease: 'none', onUpdate: () => { if (!drag) put(pos.p); }, scrollTrigger: { trigger: run, start: 'top top', end: 'bottom bottom', scrub: still ? true : .9 } }), st = tween.scrollTrigger;
    // 끌면 스크롤 위치도 맞춤
    sw.on('sliderMove', () => { drag = true; });
    sw.on('setTranslate', () => { if (!drag) return; const p = find(); show(p); scrollTo({ top: mix(st.start, st.end, p), behavior: 'instant' }); });
    sw.on('touchEnd', () => { if (!drag) return; st.update(); st.getTween()?.progress(1); drag = false; });
    put(0);
  }
  // 다가오면 이미지 미리 준비
  const intro = $('.intro__run'), stop = $('.intro__stop'), track = $('.intro__track'), serv = $('.services'); intro.classList.add('is-run');
  const io = new IntersectionObserver((list) => list.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); (e.target === stop ? serv : e.target.querySelector('.intro__frame')).querySelectorAll('img').forEach((img) => { img.loading = 'eager'; img.decode().catch(() => {}); }); }), { rootMargin: '150% 0px' });

  // 서비스
  const names = $('.services__names'), name = [...names.children], info = $$('.services__info li'), pics = $$('.services__card img'); let mid = [], now = -1; io.observe(stop);
  slide(track, '.services__slider', {
    space: () => (innerWidth <= 768 ? 24 : 80), size: () => { mid = name.map((el) => el.offsetLeft + el.offsetWidth / 2); },
    move(f) {
      const i = Math.min(name.length - 2, Math.floor(f)), on = Math.round(f);
      names.style.transform = `translate3d(${innerWidth / 2 - mix(mid[i], mid[i + 1], f - i)}px,0,0)`;
      name.forEach((el, k) => { el.style.opacity = clamp(1.15 - Math.abs(k - f) * 1.7).toFixed(3); }); pics.forEach((el, k) => { el.style.transform = `translate3d(${(Math.max(-1, Math.min(1, k - f)) * 7 - 7).toFixed(2)}%,0,0)`; });
      if (on !== now) { now = on; info.forEach((el, k) => el.classList.toggle('is-on', k === on)); }
    },
  });
  // 하나로 합쳐진 뒤 화면을 꽉 채움
  io.observe(intro);
  const range = { trigger: intro, start: 'top 60%', endTrigger: track, end: 'top top', scrub: still ? true : .9, invalidateOnRefresh: true };
  // 서비스가 덮고, 슬라이드가 제목 위를 덮음
  const cover = (tl) => tl.fromTo(serv, { xPercent: 100, x: 0 }, { xPercent: 0, duration: 1.3, ease: 'power1.inOut' }, 3.9)
    .fromTo('.services__pin', { xPercent: 100, x: 0 }, { xPercent: 0, duration: 1.3, ease: 'none' }, 5.5).fromTo('.services__title', { autoAlpha: 1 }, { autoAlpha: 0, duration: .02, ease: 'none' }, 6.78);
  if (still) cover(gsap.timeline({ scrollTrigger: range }));
  else {
    const fit = () => 1 - 2 * parseFloat(getComputedStyle(root).getPropertyValue('--side')) / innerWidth;
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: range });
    tl.fromTo(intro, { '--j': 0 }, { '--j': 1, duration: 1.4 }, .4).fromTo('.intro__frame', { scale: fit }, { scale: () => fit() * .76, duration: 1.4 }, .4)
      .to('.intro__part p', { opacity: 0, duration: .4 }, .8).fromTo('.intro__word', { opacity: 0, yPercent: 24 }, { opacity: 1, yPercent: 0, duration: .5, ease: 'power2.out' }, 1.6)
      .fromTo(intro, { '--f': 0 }, { '--f': 1, duration: 1.4, immediateRender: false }, 2).to('.intro__frame', { scale: 1, duration: 1.4 }, 2);
    cover(tl);
  }
  addEventListener('load', () => ScrollTrigger.refresh()); document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
