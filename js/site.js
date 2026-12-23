// 스크롤 효과
(() => {
  'use strict';

  const one = (q, el = document) => el.querySelector(q);
  const all = (q, el = document) => [...el.querySelectorAll(q)];
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const box = (el) => el.getBoundingClientRect();
  const root = document.documentElement;

  // About 글자 나누기

  const desc = one('.main_about__desc'), read = document.createElement('span'), show = document.createElement('span');
  read.className = 'sr-only';
  read.textContent = desc.textContent;
  show.setAttribute('aria-hidden', 'true');
  show.append(...desc.childNodes);
  desc.append(read, show);
  const letters = all('.text-line', show).flatMap((line) => {
    const parts = [...line.textContent].map((c) => {
      if (c === ' ') return c;
      const b = document.createElement('b');
      b.textContent = c;
      return b;
    });
    line.replaceChildren(...parts);
    return parts.filter((b) => b !== ' ');
  });

  // 스크롤

  const sections = all('[data-section]'), nav = one('.nav'), navLinks = all('a', nav), bigName = one('.footer__name');
  const slider = one('.main_visual__slide'), tilt = one('.main_visual__tilt');
  const about = one('.main_about'), title = one('.main_about .section-title'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const header = one('.header'), lights = all('.section-light'), cards = all('.main_projects__list a');
  let queued = false, turn = 0;

  function update() {
    queued = false;
    const vh = innerHeight, y = Math.min(Math.max(scrollY, 0), root.scrollHeight - vh);

    // 위치 읽기
    const tops = sections.map((s) => box(s).top);
    const slideEnd = box(slider).bottom;
    const aboutBox = box(about), ended = box(bigName).top < vh;
    const sheets = lights.map(box), over = (list, y) => list.some((b) => b.top < y && b.bottom > y);
    const photos = cards.map(box), headerY = header.offsetHeight / 2, navY = vh - 44;
    const onLight = (y) => over(sheets, y) && !over(photos, y);
    const light = onLight(headerY), navLight = onLight(navY);

    // 화면 반영
    const at = (y) => tops.reduce((found, top, i) => top <= y ? i : found, 0);
    const now = at(vh * 0.5);
    navLinks.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));

    nav.classList.toggle('is-off', ended);
    nav.classList.toggle('on-light', navLight);

    // 헤더 숨김
    const up = header.classList.contains('is-up');
    if (y < 96) { header.classList.remove('is-up'); turn = y; }
    else if (up ? y > turn : y < turn) turn = y;
    else if (Math.abs(y - turn) > 8) { header.classList.toggle('is-up', y > turn); turn = y; }

    // 헤더 색
    header.classList.toggle('on-light', light);

    // About 진행
    const part = (from, to) => clamp((-aboutBox.top / (aboutBox.height - vh) - from) / (to - from));
    const gone = part(0.1, 0.24), come = part(0.22, 0.34), filled = part(0.36, 0.88) * (letters.length + 8);
    const slide = (el, seen, y) => { el.style.opacity = seen.toFixed(2); el.style.transform = still.matches || !y ? '' : `translateY(${y.toFixed(1)}px)`; };
    slide(title, 1 - gone, gone * -64);
    slide(desc, come, (1 - come) * 64);
    letters.forEach((b, i) => { b.style.opacity = (0.24 + 0.76 * clamp((filled - i) / 8)).toFixed(2); });

    slider.classList.toggle('is-off', slideEnd < 0);
    if (slideEnd > 0) tilt.style.setProperty('--go', (scrollY / vh).toFixed(3));
  }

  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });

  addEventListener('resize', ask);

  // 섹션 제목

  const STEP = 0.05, RISE = 1; // 글자 간격, 시간(초)

  function spell(title) {
    if (still.matches) return;
    const size = parseFloat(getComputedStyle(title).fontSize), range = document.createRange(), back = [];
    let order = 0;
    title.setAttribute('aria-label', all('.title-line', title).map((line) => line.textContent).join(' '));
    for (const line of all('.title-line > span', title)) {
      const texts = document.createTreeWalker(line, NodeFilter.SHOW_TEXT), nodes = [], want = [], letters = [];
      while (texts.nextNode()) nodes.push(texts.currentNode);
      for (const text of nodes) [...text.data].forEach((c, i) => {
        if (!c.trim()) return;
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        want.push(range.getBoundingClientRect().left);
      });
      for (const text of nodes) {
        const parts = [...text.data].map((c) => {
          if (!c.trim()) return c;
          const letter = document.createElement('span');
          letter.className = 'title-letter';
          letter.textContent = c;
          letter.style.animationDelay = `${(order++ * STEP).toFixed(2)}s`;
          letters.push(letter);
          return letter;
        });
        const holder = text.parentNode, old = [...holder.childNodes];
        text.replaceWith(...parts);
        back.push(() => holder.replaceChildren(...old));
      }
      // 글자 위치 맞춤
      const now = letters.map((letter) => box(letter).left);
      let moved = now[0] - want[0];
      letters.forEach((letter, i) => {
        const off = now[i] - want[i];
        letter.style.marginLeft = `${((moved - off) / size).toFixed(4)}em`;
        moved = off;
      });
    }
    title.classList.add('is-spelling');
    // 원래 글로 되돌림
    setTimeout(() => {
      back.reverse().forEach((undo) => undo());
      title.classList.remove('is-spelling');
      title.removeAttribute('aria-label');
    }, (order * STEP + RISE) * 1000 + 100);
  }

  const risen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      spell(e.target.matches('.section-title') ? e.target : one('.section-title', e.target));
      e.target.classList.add('is-in');
      risen.unobserve(e.target);
    }
  }, { threshold: 0.2 });

  // 스크롤 등장

  // 묶음, 대상, 모양
  const GROUPS = [
    ['.main_projects__list li', 'a', 'card'],
    ['.main_services__item', 'h3, .text-line, li, canvas'],
    ['.main_experience li', 'h3, p'],
    ['.main_experience__visual', 'canvas'],
    ['.main_approach__list', 'li', 'side'],
    ['.footer__contact div', 'dt, dd'],
    ['.footer__main', '.footer__glass'],
    ['.footer__bottom', 'p, a'],
  ];
  const parts = new Map();
  for (const [group, inside, kind] of GROUPS) for (const el of all(group)) {
    const list = all(inside, el);
    if (group === '.footer__bottom') list.push(bigName);
    list.forEach((part, i) => {
      part.classList.add('reveal');
      if (kind || part.matches('canvas')) part.classList.add('reveal--' + (kind || 'zoom'));
      part.wait = (i % 8) * 0.07;
    });
    el.classList.add('reveal-line');
    parts.set(el, list);
  }
  const shown = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach(({ target }, order) => {
      shown.unobserve(target);
      const first = Math.min(order, 4) * 0.12;
      const list = [target, ...parts.get(target)];
      for (const el of list) {
        el.style.setProperty('--wait', `${(first + (el.wait || 0)).toFixed(2)}s`);
        el.classList.add('is-in');
      }
      // 효과 정리
      setTimeout(() => { for (const el of list) { el.classList.remove('reveal', 'reveal--card', 'reveal--zoom', 'reveal--side', 'reveal-line', 'is-in'); el.style.removeProperty('--wait'); } }, 3000);
    });
  }, { rootMargin: '0px 0px -12% 0px' });

  // Approach 드래그

  const strip = one('.main_approach__list');
  let held = null, glide = 0;
  function slide(dx) {
    const flow = strip.getAnimations().find((a) => a.animationName === 'approach-slide');
    if (!flow) return;
    const loop = flow.effect.getComputedTiming().duration, t = flow.currentTime - dx / (strip.offsetWidth / 3) * loop;
    flow.currentTime = ((t % loop) + loop) % loop;
  }
  strip.addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary) return;
    cancelAnimationFrame(glide);
    held = { id: e.pointerId, x: e.clientX, trail: [[e.timeStamp, e.clientX]] };
    strip.setPointerCapture(e.pointerId);
    strip.classList.add('is-dragging');
  });
  strip.addEventListener('pointermove', (e) => {
    if (e.pointerId !== held?.id) return;
    slide(e.clientX - held.x);
    held.x = e.clientX;
    held.trail = [...held.trail.filter(([t]) => e.timeStamp - t < 100), [e.timeStamp, e.clientX]];
  });
  const release = (e) => {
    if (e.pointerId !== held?.id) return;
    // 놓는 속도
    const from = held.trail.find(([t]) => e.timeStamp - t < 100), far = from ? held.x - from[1] : 0;
    let speed = e.type === 'pointerup' ? Math.min(1.6, Math.max(-1.6, far / 100)) : 0, last = performance.now();
    held = null;
    // 미끄러짐
    const coast = (now) => {
      const dt = Math.min(50, Math.max(0, now - last));
      last = now;
      slide(speed * dt);
      speed *= Math.exp(-dt / 280);
      if (Math.abs(speed) > 0.02) glide = requestAnimationFrame(coast);
      else strip.classList.remove('is-dragging');
    };
    glide = requestAnimationFrame(coast);
  };
  strip.addEventListener('pointerup', release);
  strip.addEventListener('pointercancel', release);

  // 마우스 점

  const cursor = one('.cursor');
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0;
    const follow = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      cursor.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(follow) : 0;
    };
    const grow = (el) => cursor.classList.toggle('is-link', !!el?.closest?.('.main_projects__list a'));
    addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!cursor.classList.contains('is-on')) { x = tx; y = ty; cursor.classList.add('is-on'); }
      grow(e.target);
      if (!frame) frame = requestAnimationFrame(follow);
    }, { passive: true });
    // 스크롤 중 갱신
    addEventListener('scroll', () => { if (cursor.classList.contains('is-on')) grow(document.elementFromPoint(tx, ty)); }, { passive: true });
    root.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
  }

  // 푸터 이름

  function sign() {
    const base = one('text', bigName), word = base.textContent, spot = one('#name-light', bigName), [left, , width] = bigName.getAttribute('viewBox').split(' ').map(Number);
    const pen = document.createElement('canvas').getContext('2d'), family = getComputedStyle(base).fontFamily;
    const LIGHT = 400, REST = 700, HEAVY = 900;
    const wide = (s, w) => { pen.font = `${w} 1000px ${family}`; return pen.measureText(s).width; };
    const sizes = [...word].map((c, i) => ({
      c, light: wide(c, LIGHT), rest: wide(c, REST), heavy: wide(c, HEAVY),
      pull: i ? wide(word[i - 1] + c, REST) - wide(word[i - 1], REST) - wide(c, REST) : 0,
    }));
    const layer = (fill) => {
      const g = document.createElementNS(bigName.namespaceURI, 'g');
      if (fill) g.setAttribute('fill', fill);
      const letters = sizes.map(({ c }) => {
        const t = document.createElementNS(bigName.namespaceURI, 'text');
        t.textContent = c;
        t.setAttribute('y', 760);
        g.append(t);
        return t;
      });
      return { g, letters };
    };
    const under = layer(), over = layer('url(#name-light)');
    over.g.style.opacity = 0;
    const weights = sizes.map(() => REST);
    const total = sizes.reduce((n, s) => n + s.rest + s.pull, 0);
    let cx = 0, cy = 0, mx = 0, my = 0, frame = 0, on = false, mid = [], shown = sizes.map(() => 0);

    // 굵기 20 단위
    function place() {
      const now = weights.map((w) => Math.round(w / 20) * 20);
      if (now.every((w, i) => w === shown[i])) return mid;
      const old = shown;
      shown = now;
      const steps = sizes.map((s, i) => {
        const w = shown[i];
        return w < REST ? s.light + (s.rest - s.light) * (w - LIGHT) / (REST - LIGHT) : s.rest + (s.heavy - s.rest) * (w - REST) / (HEAVY - REST);
      });
      const spare = (total - steps.reduce((n, w, i) => n + w + sizes[i].pull, 0)) / (steps.length - 1);
      mid = [];
      let x = 0;
      steps.forEach((w, i) => {
        x += sizes[i].pull;
        for (const t of [under.letters[i], over.letters[i]]) { t.setAttribute('x', x.toFixed(1)); if (now[i] !== old[i]) t.style.fontWeight = now[i]; }
        mid.push(x + w / 2);
        x += w + spare;
      });
      return mid;
    }
    place();

    function move() {
      const b = box(bigName), k = width / b.width;
      // 위쪽 480px까지 반응
      const above = b.top - my, near = on && above < 480 && my < b.bottom + 40, power = near ? 1 - clamp((above - 160) / 320) : 0;
      const tx = left + (mx - b.left) * k, ty = 32 + Math.max(my - b.top, b.height * 0.3) * k;
      if (near && over.g.style.opacity === '0') { cx = tx; cy = ty; }
      if (near) { cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16; }
      over.g.style.opacity = +power.toFixed(2);
      spot.setAttribute('cx', cx.toFixed(0));
      spot.setAttribute('cy', cy.toFixed(0));
      let rest = near ? Math.abs(tx - cx) + Math.abs(ty - cy) : 0;
      weights.forEach((w, i) => {
        const goal = REST + (LIGHT + (HEAVY - LIGHT) * Math.exp(-(((mid[i] - cx) / 1100) ** 2)) - REST) * power;
        weights[i] += (goal - w) * 0.12;
        rest += Math.abs(goal - w);
      });
      place();
      // 먼 글자는 제외
      over.letters.forEach((t, i) => { const off = Math.abs(mid[i] - cx) > 1800; if (t.off !== off) t.style.display = (t.off = off) ? 'none' : ''; });
      frame = rest > 2 ? requestAnimationFrame(move) : 0;
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(move); };

    base.replaceWith(under.g, over.g);
    let seen = false;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(bigName);
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; on = true; if (seen) wake(); }, { passive: true });
    addEventListener('scroll', () => { if (seen && on) wake(); }, { passive: true });
    root.addEventListener('pointerleave', () => { on = false; if (seen) wake(); });
  }

  // 로고 클릭
  if (self !== top) one('.header__logo').setAttribute('href', '#top');

  // 시작

  ask();
  document.fonts.ready.then(() => {
    ask();
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.fonts.load('700 1000px "Playfair Display"', 'Byun').then(sign);
  });
  (window.loader?.opened ?? Promise.resolve()).then(() => {
    all('[data-reveal]').forEach((el) => risen.observe(el));
    for (const el of parts.keys()) shown.observe(el);
  });
})();
