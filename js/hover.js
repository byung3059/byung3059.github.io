// 호버 효과
(() => {
  'use strict';

  const SWAP = '.header__logo, .projects__name, .footer a, .button';

  // 글자 교차

  for (const el of document.querySelectorAll(SWAP)) {
    const text = el.textContent.trim();
    const read = document.createElement('span'), box = document.createElement('span');
    read.className = 'sr-only';
    read.textContent = text;
    box.className = 'text-swap';
    box.setAttribute('aria-hidden', 'true');
    box.append(...[...text].map((c, i) => {
      const one = document.createElement('i');
      one.textContent = one.dataset.c = c;
      one.style.setProperty('--i', i);
      return one;
    }));
    el.replaceChildren(read, box);
  }

  // 버튼 빛

  for (const button of document.querySelectorAll('.button')) {
    const light = document.createElement('span');
    light.className = 'button__beam';
    light.setAttribute('aria-hidden', 'true');
    light.append(document.createElement('i'));
    button.prepend(light);
  }
})();
