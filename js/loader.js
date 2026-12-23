// 로딩 인트로
(() => {
  'use strict';

  const root = document.documentElement, loader = document.querySelector('.loader');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  // 최소, 최대 시간
  let again = false;
  try { again = !!sessionStorage.getItem('seen'); sessionStorage.setItem('seen', 1); } catch {}
  const MIN = reduced ? 0 : again ? 1000 : 2400, MAX = 7000;

  let opened;
  window.loader = { opened: new Promise((done) => { opened = done; }) };

  // 제목 채우기

  const title = loader.querySelector('.loader__title'), real = document.querySelector('.main_visual h1');

  // 글자 목록
  function walk(el) {
    const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), list = [];
    while (texts.nextNode()) [...texts.currentNode.data].forEach((c, i) => { if (c.trim()) list.push([texts.currentNode, i]); });
    return list;
  }

  const letters = [];
  for (const text of new Set(walk(title).map(([text]) => text))) {
    text.replaceWith(...[...text.data].map((c) => {
      if (!c.trim()) return c;
      const b = document.createElement('b');
      b.textContent = c;
      letters.push(b);
      return b;
    }));
  }

  // 글자 위치 맞춤
  function measure() {
    for (const b of letters) b.style.transform = '';
    const range = document.createRange(), left = (el) => el.querySelector('.title-line').getBoundingClientRect().left;
    const here = left(title), there = left(real), was = letters.map((b) => b.getBoundingClientRect().left - here);
    walk(real).forEach(([text, i], k) => {
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      letters[k].style.transform = `translateX(${range.getBoundingClientRect().left - there - was[k]}px)`;
    });
  }

  function fill() {
    letters.forEach((b, i) => { b.style.opacity = 0.12 + 0.88 * clamp((shown * (letters.length + 4) - i) / 4); });
  }

  // 기다릴 것
  const face = Promise.all(['400', 'italic 400'].map((w) => document.fonts.load(`${w} 160px "Playfair Display"`, 'Design')));
  const photos = [...document.querySelectorAll('.main_visual__slide li:nth-child(-n + 6) img')].slice(0, 6)
    .map((img) => img.complete ? 0 : new Promise((done) => { img.onload = img.onerror = done; }));
  const jobs = [face, ...photos, ...(window.scenes || [])];
  let done = 0, shown = 0, begun = 0;
  for (const job of jobs) Promise.resolve(job).catch(() => {}).then(() => { done += 1; });

  // 글꼴 준비 후 표시
  Promise.race([face, wait(2500)]).catch(() => {}).then(() => {
    begun = performance.now();
    measure();
    fill();
    addEventListener('resize', measure);
    loader.classList.add('is-on');
  });

  // 스크롤 막기
  const hold = (e) => {
    if (e.type === 'keydown' && !/^(Arrow|Page|Home|End| )/.test(e.key)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const held = ['wheel', 'touchmove', 'keydown'];
  held.forEach((type) => addEventListener(type, hold, { capture: true, passive: false }));

  const count = loader.querySelector('.loader__count');
  const start = performance.now();

  let before = start;
  function tick(now) {
    // 준비된 만큼 채움
    const late = now - start > MAX, goal = late ? 1 : begun ? Math.min(done / jobs.length, MIN ? (now - begun) / MIN : 1) : 0;
    shown = Math.max(shown, Math.min(goal, shown + (MIN && !late ? Math.min(now - before, 120) / MIN * 1.6 : 1)));
    before = now;
    count.textContent = Math.round(shown * 100);
    if (begun) fill();
    if (!root.classList.contains('is-loading')) end();
    else if (shown < 1) requestAnimationFrame(tick);
    else setTimeout(open, reduced ? 0 : 240);
  }

  function open() {
    held.forEach((type) => removeEventListener(type, hold, { capture: true }));
    root.classList.replace('is-loading', 'is-opening');
    opened();
    if (reduced) return end();
    // 중간에서 열린 경우
    if (scrollY > 8) { loader.classList.add('is-away'); return void setTimeout(end, 800); }
    const at = (el) => el.querySelector('.title-line').getBoundingClientRect();
    const from = at(title), to = at(real);
    title.animate({ transform: ['none', `translate(${to.left - from.left}px, ${to.top - from.top}px)`] },
      { duration: 1200, easing: 'cubic-bezier(0.65, 0, 0.15, 1)', fill: 'forwards' }).onfinish = end;
  }

  function end() {
    held.forEach((type) => removeEventListener(type, hold, { capture: true }));
    root.classList.remove('is-loading', 'is-opening');
    removeEventListener('resize', measure);
    loader.remove();
    opened();
  }

  requestAnimationFrame(tick);
})();
