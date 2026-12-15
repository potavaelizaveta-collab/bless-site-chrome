(function () {
  'use strict';
  const breakpoint = matchMedia('(max-width: 767px)');
  if (!breakpoint.matches) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art = window.BLESS_MOBILE_ART;
  const root = document.getElementById('app');
  const NS = 'http://www.w3.org/2000/svg';
  const XLINK = 'http://www.w3.org/1999/xlink';
  const cream = '#F1ECE2';
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const phase = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const el = (tag, cls, parent) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (parent) parent.append(node);
    return node;
  };
  const svgArt = (name, parent, cls = '') => {
    const node = el('div', 'm-svg ' + cls, parent);
    node.innerHTML = art[name];
    node.firstElementChild.setAttribute('aria-hidden', 'true');
    return node;
  };
  const hit = (parent, label, x, y, w, h, action, cls = '') => {
    const button = el('button', 'm-hit ' + cls, parent);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    Object.assign(button.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    button.addEventListener('click', action);
    return button;
  };
  document.documentElement.classList.add('mobile-site');
  root.className = 'm-app';
  const title = el('h1', 'm-sr-only', root);
  title.textContent = 'BLESS — сумка, созданная под тебя';

  // The hero uses a native sticky container, including on iOS Safari.
  const hero = el('section', 'm-hero-scroll', root);
  hero.id = 'top';
  const pin = el('div', 'm-hero-pin', hero);
  const stage = el('div', 'm-hero-stage', pin);
  const firstBag = svgArt('hero-bag', stage, 'm-hero-bag');
  const frame = el('canvas', 'm-hero-frame', stage);
  frame.width = 786; frame.height = 1704;
  const frameCtx = frame.getContext('2d', { willReadFrequently: true });
  const sprite = document.createElement('canvas'); sprite.width = 676; sprite.height = 1356;
  const spriteCtx = sprite.getContext('2d');
  const openBag = svgArt('open-bag', stage, 'm-open-bag');
  const firstUI = svgArt('hero-ui', stage, 'm-first-ui');
  const openUI = svgArt('open-ui', stage, 'm-open-ui');
  const heroControls = el('div', 'm-hero-controls', stage);
  const openControls = el('div', 'm-open-controls', stage);
  // Use pre-rendered images, exactly like the desktop scroll sequence.
  const FRAME_COUNT = 120, frameSets = { black: new Array(120), blue: new Array(120), beige: new Array(120) }, frameLoads = new Map();
  let frames = frameSets.black;
  let heroProgress = 0, chosenColor = 'black', desiredFrame = 0;
  let hasFrame = false, drawnFrame = -1, drawnColor = '';
  frame.width = 676; frame.height = 1356;
  let smallScale = 1, heroHeight = 852;
  let heroLayout = null, geometryVersion = 0, paintedGeometry = -1;

  // Reuse the artwork's exact glyphs, grouping only complete design elements.
  function groupHeroArtwork(layer, first) {
    const svg = layer.firstElementChild;
    const holder = svg;
    const bins = new Map();
    const entries = [...holder.children].filter(n => !['defs', 'mask', 'clipPath'].includes(n.localName));
    entries.forEach(node => {
      let box; try { box = node.getBBox(); } catch (_) { return; }
      if (!box.width && !box.height) return;
      const y = box.y - (first ? 0 : 852);
      const key = first ? (y < 100 ? 'nav' : y > 710 ? 'picker' : 'title')
        : (y < 150 ? 'side-top' : y < 300 ? 'heading' : y < 600 ? 'marks' : y < 735 ? 'bottom-heading' : 'side-bottom');
      if (!bins.has(key)) {
        const group = document.createElementNS(NS, 'g');
        group.dataset.part = key; holder.append(group); bins.set(key, group);
      }
      bins.get(key).append(node);
    });
    // Each caption, heading, navigation and color picker becomes a separate
    // vector component with its own viewBox and responsive position.
    const definitions = [...svg.children].filter(n => ['defs', 'mask', 'clipPath'].includes(n.localName));
    const pieces = new Map();
    bins.forEach((group, key) => {
      const b = group.getBBox();
      const component = svg.cloneNode(false);
      component.setAttribute('viewBox', `${b.x} ${b.y} ${b.width} ${b.height}`);
      component.setAttribute('width', b.width); component.setAttribute('height', b.height);
      definitions.forEach(n => component.append(n.cloneNode(true)));
      component.append(group.cloneNode(true));
      const prefix = `piece-${first ? 'first' : 'open'}-${key}-`;
      const markup = component.outerHTML.replace(/id="([^"]+)"/g, (_, id) => `id="${prefix}${id}"`)
        .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}${id})`)
        .replace(/href="#([^"]+)"/g, (_, id) => `href="#${prefix}${id}"`);
      const piece = el('div', 'm-hero-piece'); piece.dataset.piece = key;
      piece.innerHTML = markup;
      piece.artBounds = { x: b.x, y: b.y - (first ? 0 : 852), w: b.width, h: b.height };
      pieces.set(key, piece);
    });
    layer.replaceChildren(...pieces.values());
    return pieces;
  }
  const firstParts = groupHeroArtwork(firstUI, true);
  const openParts = groupHeroArtwork(openUI, false);

  const menu = el('nav', 'm-menu', root);
  menu.id = 'mobile-menu'; menu.setAttribute('aria-label', 'Разделы сайта'); menu.hidden = true;
  const menuTop = el('div', 'm-menu-top', menu);
  const menuBrand = el('span', '', menuTop); menuBrand.textContent = 'BLESS';
  const closeMenu = el('button', 'm-menu-close', menuTop);
  closeMenu.type = 'button'; closeMenu.textContent = '×'; closeMenu.setAttribute('aria-label', 'Закрыть меню');
  const menuButton = hit(heroControls, 'Открыть меню', 346, 25, 38, 42, () => setMenu(true));
  menuButton.setAttribute('aria-controls', menu.id); menuButton.setAttribute('aria-expanded', 'false');
  let previousOverflow = '';
  function setMenu(open) {
    menu.hidden = !open; menuButton.setAttribute('aria-expanded', String(open));
    if (open) { previousOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; closeMenu.focus(); }
    else { document.body.style.overflow = previousOverflow; menuButton.focus({ preventScroll: true }); }
  }
  closeMenu.onclick = () => setMenu(false);
  menu.addEventListener('keydown', e => {
    if (e.key === 'Escape') setMenu(false);
    if (e.key === 'Tab') {
      const focusable = [...menu.querySelectorAll('button,a')];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  [['Собери свою сумку', 'assemble'], ['Выбери размер', 'sizes'], ['Цвета', 'colors'], ['Материалы', 'materials'], ['О нас', 'about'], ['Хочу свою сумку', 'form']].forEach(([text, id]) => {
    const link = el('a', 'm-menu-link', menu); link.href = '#' + id; link.textContent = text;
    link.onclick = e => { e.preventDefault(); setMenu(false); go(id); };
  });
  const swatches = ['beige', 'blue', 'black'].map((color, i) => {
    const button = hit(heroControls, 'Цвет: ' + ['бежевый', 'синий', 'чёрный'][i], 101 + i * 43, 752, 38, 55, () => selectColor(color), 'm-swatch');
    button.setAttribute('aria-pressed', String(color === chosenColor));
    return button;
  });

  const pocketLabels = ['Карман для телефона', 'Карман для ключей', 'Карман для мелочей', 'Отсек для блеска для губ'];
  [[174, 371], [268, 407], [223, 344], [328, 448]].forEach(([x, y], i) => {
    const button = hit(openControls, pocketLabels[i], x - 8, y - 8, 39, 39, () => {
      const wasOpen = button.classList.contains('is-open');
      openControls.querySelectorAll('.is-open').forEach(n => { n.classList.remove('is-open'); n.setAttribute('aria-expanded', 'false'); });
      button.classList.toggle('is-open', !wasOpen); button.setAttribute('aria-expanded', String(!wasOpen));
    }, 'm-pocket');
    button.setAttribute('aria-expanded', 'false');
    const tip = el('span', 'm-pocket-tip', button); tip.textContent = pocketLabels[i];
    if (x > 220) button.classList.add('m-pocket-right');
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.m-pocket')) openControls.querySelectorAll('.is-open').forEach(n => { n.classList.remove('is-open'); n.setAttribute('aria-expanded', 'false'); });
  });

  const content = el('div', 'm-content', root);
  const board = el('div', 'm-content-board', content);
  const baseY = 1704;
  const panels = {};
  function panel(id, name, y, h, cls = '') {
    const p = el('section', 'm-panel ' + cls, board); p.id = id;
    p.style.top = (y - baseY) + 'px'; p.style.height = h + 'px';
    if (name) svgArt(name, p);
    panels[id] = p; return p;
  }
  panel('story', 'story', 1704, 1589);
  const assemble = panel('assemble', 'assemble', 3293, 852, 'm-dark');
  const sizes = panel('sizes', 'sizes', 4145, 851, 'm-dark');
  panel('colors', 'colors', 4996, 852, 'm-dark');
  panel('materials', 'materials', 5848, 852);
  const people = panel('about', null, 6700, 1862);
  const peopleTitle = svgArt('people-title', people); peopleTitle.style.height = '251px';
  const formPanel = panel('form', 'form-title', 8562, 852);
  const faqPanel = panel('faq', null, 9414, 852);
  const faqTitle = svgArt('faq-title', faqPanel); faqTitle.style.height = '540px';

  const reviews = [
    ['sofia', 'София Белова', 'a/person-sofia.png', 15, 251],
    ['alina', 'Алина Морозова', 'a/person-alina.png', 14, 793],
    ['polina', 'Полина Сергеева', 'a/person-polina.png', 14, 1335]
  ];
  reviews.forEach(([key, name, src, x, y]) => {
    const card = el('article', 'm-person', people);
    Object.assign(card.style, { left: x + 'px', top: y + 'px' });
    const photo = el('img', 'm-person-photo', card); photo.src = src; photo.alt = name; photo.loading = 'lazy';
    const front = el('button', 'm-person-front', card); front.type = 'button';
    front.setAttribute('aria-label', name + ': показать фотографию'); front.setAttribute('aria-expanded', 'false');
    svgArt('person-' + key, front);
    front.onclick = () => {
      const next = !card.classList.contains('is-open');
      people.querySelectorAll('.m-person').forEach(n => { n.classList.remove('is-open'); n.querySelector('button').setAttribute('aria-expanded', 'false'); });
      card.classList.toggle('is-open', next); front.setAttribute('aria-expanded', String(next));
    };
    photo.onclick = () => front.click();
  });

  const form = el('form', 'm-form', formPanel);
  form.noValidate = true;
  form.innerHTML = '<label for="mobile-email">Твоя почта</label><input id="mobile-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="Твояпочта@mail.ru" required><button type="submit">Хочу свою сумку</button><p class="m-form-status" role="status" aria-live="polite"></p>';
  const email = form.querySelector('input'), status = form.querySelector('.m-form-status');
  email.oninput = () => { email.removeAttribute('aria-invalid'); status.textContent = ''; };
  form.onsubmit = e => {
    e.preventDefault();
    const value = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      email.setAttribute('aria-invalid', 'true'); status.textContent = 'Проверь адрес почты'; email.focus(); return;
    }
    try { localStorage.setItem('bless_waitlist_email', value); status.textContent = 'Почта сохранена на этом устройстве.'; }
    catch (_) { status.textContent = 'Не удалось сохранить почту. Попробуй ещё раз.'; }
  };
  const faq = el('div', 'm-faq', faqPanel);
  const questions = [
    ['Можно будет настроить карманы?', 'Да. Карманы и отделения внутри сумки ты выбираешь сама — под свои вещи.'],
    ['Когда запуск конструктора?', 'BLESS готовится к запуску. Оставь почту в форме выше, чтобы первой узнать о старте.'],
    ['Можно будет выбрать материал сумки?', 'Да, материал и цвет сумки можно будет выбрать в конструкторе.'],
    ['Смогу ли я увидеть, как будет выглядеть моя сумка?', 'Да, в конструкторе можно будет увидеть собранную сумку до оформления заявки.']
  ];
  questions.forEach(([question, answer], i) => {
    const item = el('div', 'm-faq-item', faq);
    const button = el('button', 'm-faq-question', item); button.type = 'button';
    const text = el('span', '', button); text.textContent = question;
    const chevron = el('span', 'm-chevron', button); chevron.setAttribute('aria-hidden', 'true');
    const body = el('div', 'm-faq-answer', item); body.id = 'mobile-answer-' + i;
    body.setAttribute('role', 'region'); body.setAttribute('aria-labelledby', 'mobile-question-' + i); body.inert = true;
    const p = el('p', '', body); p.textContent = answer;
    button.id = 'mobile-question-' + i; button.setAttribute('aria-controls', body.id); button.setAttribute('aria-expanded', 'false');
    button.onclick = () => {
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open); button.setAttribute('aria-expanded', String(open)); body.inert = !open;
      body.style.height = open ? p.offsetHeight + 'px' : '0px';
      requestAnimationFrame(resizeContent);
    };
    body.addEventListener('transitionend', resizeContent);
  });

  // The mobile footer has its own supplied vector layout and follows the FAQ.
  const footer = el('footer', 'm-footer'); footer.id = 'mobile-footer';
  footer.setAttribute('aria-label', 'Контакты BLESS');
  footer.innerHTML = '<img class="m-footer-art" src="mobile/footer.svg" width="393" height="852" alt="" aria-hidden="true" draggable="false">'
    + '<div class="footer-accessible"><h2>Контакты</h2><p>+7 (900) 000-00-00</p><h2>Социальные сети</h2><ul><li>Telegram</li><li>ВКонтакте</li><li>Дзен</li></ul><h2>Информация</h2><p>Доставка и возврат</p><p>©BLESS, 2026</p></div>'
    + '<a class="m-footer-link m-footer-email" href="mailto:hello@bless.studio" aria-label="Написать на hello@bless.studio"></a>'
    + '<a class="m-footer-link m-footer-about" href="#about" aria-label="О бренде"></a>';
  footer.querySelector('.m-footer-about').onclick = e => { e.preventDefault(); go('about'); };
  root.after(footer);

  // The same image flies into the size carousel and remains its center item.
  const slot = [
    { x: -113.579, y: 4512.27 - baseY, w: 315.407, h: 261.58, brightness: .31, z: 2 },
    { x: 4.17578, y: 4486.27 - baseY, w: 398.205, h: 330.247, brightness: 1, z: 3 },
    { x: 168.052, y: 4486.27 - baseY, w: 336.413, h: 279.001, brightness: .31, z: 2 }
  ];
  const bags = [
    { src: 'mobile/media/image6_79_13.webp', w: 315.407, h: 261.58, size: '30 × 18 × 10 см', slot: 0 },
    { src: 'mobile/media/image4_79_13.webp', w: 398.205, h: 330.247, size: '24 × 14 × 8 см', slot: 1 },
    { src: 'mobile/media/image5_79_13.webp', w: 336.413, h: 279.001, size: '36 × 22 × 12 см', slot: 2 }
  ];
  bags.forEach((bag, i) => {
    bag.node = el('div', 'm-carousel-bag', board);
    const image = el('img', '', bag.node); image.src = bag.src; image.alt = 'Сумка ' + bag.size; image.draggable = false;
    bag.image = image; bag.index = i;
    if (i !== 1) {
      bag.node.tabIndex = 0; bag.node.setAttribute('role', 'button'); bag.node.setAttribute('aria-label', 'Выбрать размер ' + bag.size);
      bag.node.onclick = () => rotate(bag.slot === 0 ? 1 : -1);
      bag.node.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bag.node.click(); } };
    }
  });
  const dimension = el('p', 'm-size-label', sizes); dimension.textContent = bags[1].size; dimension.setAttribute('aria-live', 'polite');
  let moving = false, carouselChanged = false, carouselAnimations = [], sizeRevealTimer = 0;
  function layoutBags() {
    bags.forEach(bag => {
      const s = slot[bag.slot];
      bag.x = s.x + (s.w - bag.w) / 2; bag.y = s.y + (s.h - bag.h) / 2;
      Object.assign(bag.node.style, { left: bag.x + 'px', top: bag.y + 'px', width: bag.w + 'px', height: bag.h + 'px', zIndex: s.z, filter: 'brightness(' + s.brightness + ')' });
      if (bag.index !== 1) bag.node.style.transform = 'scale(' + (bag.slot === 1 ? 1 : .94) + ')';
    });
  }
  layoutBags();
  const leftArrow = hit(sizes, 'Предыдущий размер', 7, 660, 80, 55, () => rotate(1), 'm-carousel-arrow');
  const rightArrow = hit(sizes, 'Следующий размер', 312, 660, 73, 55, () => rotate(-1), 'm-carousel-arrow');
  function rotate(direction) {
    if (moving || flyProgress < .99) return;
    moving = true; carouselChanged = true; clearTimeout(sizeRevealTimer);
    dimension.style.opacity = '0';
    leftArrow.disabled = rightArrow.disabled = true;
    const before = bags.map(b => ({ x: b.x, y: b.y, brightness: slot[b.slot].brightness, scale: b.slot === 1 ? 1 : .94 }));
    bags.forEach(b => { b.slot = (b.slot + direction + 3) % 3; });
    const duration = reduced ? 0 : 1200;
    carouselAnimations.forEach(animation => animation.cancel()); carouselAnimations = [];
    bags.forEach((bag, i) => {
      const s = slot[bag.slot], from = before[i];
      const tx = s.x + (s.w - bag.w) / 2, ty = s.y + (s.h - bag.h) / 2;
      const dx = from.x - tx, dy = from.y - ty;
      const arc = Math.abs(dx) > 250 ? 18 : -13;
      const scale = bag.slot === 1 ? 1 : .94;
      bag.x = tx; bag.y = ty;
      Object.assign(bag.node.style, { left: tx + 'px', top: ty + 'px', zIndex: bag.slot === 1 ? '4' : '2', filter: `brightness(${s.brightness})`, transform: `scale(${scale})` });
      if (duration) carouselAnimations.push(bag.node.animate([
        { transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(${from.scale})`, filter: `brightness(${from.brightness})` },
        { transform: `translate(${dx * .5}px,${dy * .5 + arc}px) rotate(${direction * 1.5}deg) scale(${(from.scale + scale) / 2})`, filter: `brightness(${(from.brightness + s.brightness) / 2})`, offset: .5 },
        { transform: `translate(0px,0px) rotate(0deg) scale(${scale})`, filter: `brightness(${s.brightness})` }
      ], { duration, easing: 'cubic-bezier(.45,0,.2,1)' }));
    });
    sizeRevealTimer = setTimeout(() => {
      moving = false; leftArrow.disabled = rightArrow.disabled = false;
      const selected = bags.find(b => b.slot === 1); dimension.textContent = selected.size; dimension.style.opacity = '1';
    }, duration);
  }
  let touchStart = null;
  sizes.addEventListener('pointerdown', e => { if (!e.target.closest('button')) touchStart = { x: e.clientX, y: e.clientY }; }, { passive: true });
  sizes.addEventListener('pointerup', e => {
    if (!touchStart) return;
    const dx = e.clientX - touchStart.x, dy = e.clientY - touchStart.y; touchStart = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) rotate(dx < 0 ? -1 : 1);
  }, { passive: true });
  sizes.addEventListener('pointercancel', () => { touchStart = null; });

  let flyProgress = 0;
  function flyingBag(p) {
    if (p < .99 && carouselChanged) {
      carouselAnimations.forEach(animation => animation.cancel()); carouselAnimations = []; clearTimeout(sizeRevealTimer);
      bags.forEach((b, i) => { b.slot = i; b.node.style.transform = ''; });
      carouselChanged = false; moving = false; leftArrow.disabled = rightArrow.disabled = false;
      layoutBags(); dimension.textContent = bags[1].size;
    }
    flyProgress = p;
    const t = ease(phase(p, 0, .86));
    const scale = 2.4566 + (1 - 2.4566) * t;
    const x = 852.33922 + (398.205 - 852.33922) * t;
    const y = -911.08 * (1 - t);
    bags[1].image.style.transformOrigin = '0 0';
    bags[1].image.style.transform = `translate(${x}px,${y}px) rotate(${12.588 * (1 - t)}deg) scale(${-scale},${scale})`;
    if (!carouselChanged) bags[1].node.style.zIndex = p < .88 ? '6' : '3';
    bags[0].node.style.opacity = bags[2].node.style.opacity = phase(p, .68, .94);
    if (!moving) dimension.style.opacity = phase(p, .88, 1);
    sizes.querySelector('.m-svg').style.opacity = phase(p, .73, .98);
    leftArrow.style.visibility = rightArrow.style.visibility = p > .98 ? 'visible' : 'hidden';
  }

  // Pre-colored artwork also works on file:// and never reads canvas pixels.
  let colorToken = 0;
  const imagePromises = new Map();
  function readyImage(path) {
    if (!imagePromises.has(path)) imagePromises.set(path, new Promise((resolve, reject) => {
      const image = new Image(); image.onload = () => resolve(image); image.onerror = () => { imagePromises.delete(path); reject(new Error('Cannot load ' + path)); }; image.src = path;
    }));
    return imagePromises.get(path);
  }
  async function selectColor(color) {
    if (!Object.hasOwn(frameSets, color)) return false;
    const token = ++colorToken;
    const suffix = color === 'black' ? '' : '-' + color;
    const paths = [0, 1].map(i => `mobile/media/image${i}_79_13${suffix}.webp`);
    try {
      await Promise.all(paths.map(readyImage));
      if (token !== colorToken) return false;
      chosenColor = color; frames = frameSets[color];
      [firstBag, openBag].forEach((layer, i) => {
        layer.querySelectorAll('image').forEach(image => {
          image.setAttributeNS(XLINK, 'xlink:href', paths[i]); image.setAttribute('href', paths[i]);
        });
      });
      swatches.forEach((button, i) => button.setAttribute('aria-pressed', String(['beige', 'blue', 'black'][i] === color)));
      drawnFrame = -1; drawnColor = ''; drawFrame(); preloadFrames(color);
      return true;
    } catch (error) {
      console.error('BLESS: color artwork failed to load', error); return false;
    }
  }
  function loadFrame(index, priority = 'low', color = chosenColor) {
    index = clamp(index, 0, FRAME_COUNT - 1);
    const key = color + ':' + index;
    if (frameLoads.has(key)) return frameLoads.get(key);
    const pending = new Promise(resolve => {
      const image = new Image(); image.decoding = 'async'; image.fetchPriority = priority;
      image.onload = () => {
        frameSets[color][index] = image;
        if (chosenColor === color && (index === desiredFrame || !hasFrame)) drawFrame();
        resolve(image);
      };
      image.onerror = () => { frameLoads.delete(key); resolve(null); };
      image.src = `mobile/frames/${color === 'black' ? '' : color + '/'}${String(index).padStart(3, '0')}.webp`;
    });
    frameLoads.set(key, pending); return pending;
  }
  function drawFrame() {
    if (!heroLayout) return;
    if (!frames[desiredFrame]) loadFrame(desiredFrame, 'high');
    let index = desiredFrame;
    if (!frames[index]) {
      if (drawnFrame >= 0 && paintedGeometry === geometryVersion) return;
      index = frames.findIndex(image => image && image.naturalWidth);
      if (index < 0) return;
    }
    if (index === drawnFrame && chosenColor === drawnColor && paintedGeometry === geometryVersion) return;
    const image = frames[index], b = window.BLESS_HERO_BOUNDS[index];
    const t = ease(index / (FRAME_COUNT - 1));
    const region = {
      top: heroLayout.firstRegion.top + (heroLayout.openRegion.top - heroLayout.firstRegion.top) * t,
      bottom: heroLayout.firstRegion.bottom + (heroLayout.openRegion.bottom - heroLayout.firstRegion.bottom) * t
    };
    const fittedScale = Math.min(heroLayout.width / b[2], (region.bottom - region.top) / b[3]);
    const zoom = Math.pow(Math.max(0, Math.sin(Math.PI * index / (FRAME_COUNT - 1))), .35);
    const scale = fittedScale + (heroLayout.width / b[2] - fittedScale) * zoom;
    const width = b[2] * scale, height = b[3] * scale;
    const left = (heroLayout.width - width) / 2;
    const top = region.top + Math.max(0, region.bottom - region.top - height) * .08;
    // Fade only the outermost footage pixels so cropped straps do not form
    // straight seams when the bag is smaller on a short phone screen.
    spriteCtx.globalCompositeOperation = 'source-over'; spriteCtx.clearRect(0, 0, 676, 1356);
    spriteCtx.drawImage(image, 0, 0, 676, 1356);
    const edge = spriteCtx.createLinearGradient(0, 0, 676, 0);
    edge.addColorStop(0, 'transparent'); edge.addColorStop(.014, '#000');
    edge.addColorStop(.986, '#000'); edge.addColorStop(1, 'transparent');
    spriteCtx.globalCompositeOperation = 'destination-in'; spriteCtx.fillStyle = edge; spriteCtx.fillRect(0, 0, 676, 1356);
    frameCtx.setTransform(heroLayout.dpr, 0, 0, heroLayout.dpr, 0, 0);
    frameCtx.clearRect(0, 0, heroLayout.width, heroLayout.height);
    frameCtx.drawImage(sprite, left - b[0] * scale, top - b[1] * scale, 676 * scale, 1356 * scale);
    drawnFrame = index; drawnColor = chosenColor; hasFrame = true; paintedGeometry = geometryVersion;
    // Markers follow the exact final bag geometry, rather than a scaled screen.
    if (index === FRAME_COUNT - 1) positionPockets(left, top, width);
    renderHero();
  }
  function positionPockets(left, top, width) {
    const k = width / 393;
    const marks = openParts.get('marks'), b = marks.artBounds;
    placePiece(marks, left + b.x * k, top + (b.y - 200) * k, k);
    [...openControls.querySelectorAll('.m-pocket')].forEach((button, i) => {
      const [x, y] = [[174, 371], [268, 407], [223, 344], [328, 448]][i];
      const target = Math.max(39 * k, 40);
      Object.assign(button.style, { left: left + (x + 11.5) * k - target / 2 + 'px', top: top + (y + 11.5 - 200) * k - target / 2 + 'px', width: target + 'px', height: target + 'px' });
    });
  }
  async function preloadFrames(color = chosenColor) {
    await loadFrame(0, 'high', color);
    let cursor = 1;
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (cursor < FRAME_COUNT && color === chosenColor) { const index = cursor++; await loadFrame(index, 'low', color); }
    }));
  }
  if (!reduced) {
    const resetTilt = () => { firstBag.style.rotate = '0 1 0 0deg'; firstBag.style.translate = '0px 0px'; };
    pin.addEventListener('pointermove', e => {
      if (heroProgress > .01 || e.target.closest('button,a')) { resetTilt(); return; }
      const x = clamp(e.clientX / pin.clientWidth) - .5;
      firstBag.style.rotate = `0 1 0 ${x * 5}deg`; firstBag.style.translate = `${x * 8}px 0px`;
    }, { passive: true });
    pin.addEventListener('pointerup', resetTilt); pin.addEventListener('pointerleave', resetTilt);
    pin.addEventListener('pointercancel', resetTilt);
  }

  function renderHero() {
    const p = heroProgress * 1.4, outgoing = phase(p, .015, .18), incoming = phase(p, .74, .94);
    firstUI.style.opacity = 1 - outgoing; firstUI.style.transform = `translateY(${-outgoing * 16}px)`;
    heroControls.style.opacity = 1 - outgoing; heroControls.style.pointerEvents = outgoing < .6 ? 'auto' : 'none';
    heroControls.inert = outgoing >= .6;
    firstBag.style.opacity = 1 - phase(p, .07, .17);
    frame.style.opacity = hasFrame ? phase(p, .065, .14) * (1 - phase(p, .76, .84)) : 0;
    openBag.style.opacity = phase(p, .74, .84);
    openUI.style.opacity = incoming;
    openParts.forEach((group, key) => {
      const ranges = { heading: [.76, .86], 'bottom-heading': [.79, .89], marks: [.82, .92], 'side-top': [.85, .95], 'side-bottom': [.86, .96] };
      const [a, b] = ranges[key], v = phase(p, a, b);
      group.style.opacity = v; group.style.transform = `translateY(${(1 - v) * 18}px)`;
    });
    openControls.style.opacity = phase(p, .83, .95); openControls.style.pointerEvents = p > .91 ? 'auto' : 'none';
    openControls.inert = p <= .91;
  }

  // Keep the original desktop choice of static color and material panels.
  const reveals = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const node = entry.target; reveals.unobserve(node);
      if (!reduced) node.animate([{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 950, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    });
  }, { threshold: .12 });
  [assemble.querySelector('.m-svg'), peopleTitle, formPanel.querySelector('.m-svg'), faqTitle, ...people.querySelectorAll('.m-person')].forEach(node => reveals.observe(node));

  function go(id) {
    const target = document.getElementById(id); if (!target) return;
    const top = target.getBoundingClientRect().top + scrollY;
    scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
  }
  function resizeContent() {
    const extra = Math.max(0, faq.offsetTop + faq.offsetHeight + 50 - 852);
    board.style.height = (8562 + extra) + 'px'; content.style.height = (8562 + extra) * smallScale + 'px';
    faqPanel.style.height = (852 + extra) + 'px';
  }
  function placePiece(piece, x, y, scale) {
    if (!piece) return;
    const b = piece.artBounds;
    Object.assign(piece.style, { left: x + 'px', top: y + 'px', width: b.w * scale + 'px', height: b.h * scale + 'px' });
  }
  function layoutHero() {
    const width = pin.clientWidth, height = pin.clientHeight;
    const s = width / 393;
    const textScale = Math.min(s, height / 760);
    const captionScale = Math.min(s, 1.15);
    Object.assign(stage.style, { width: width + 'px', height: height + 'px', transform: 'none' });
    const nav = firstParts.get('nav'), title = firstParts.get('title'), picker = firstParts.get('picker');
    placePiece(nav, nav.artBounds.x * s, nav.artBounds.y * s, s);
    const titleTop = Math.min(162 * s, height * .19);
    placePiece(title, (width - 393 * textScale) / 2 + title.artBounds.x * textScale, titleTop, textScale);
    const titleBottom = titleTop + title.artBounds.h * textScale;
    const pickerTop = height - (852 - picker.artBounds.y) * captionScale;
    placePiece(picker, picker.artBounds.x * captionScale, pickerTop, captionScale);
    const menuWidth = Math.max(44, 38 * s), menuHeight = Math.max(44, 42 * s);
    Object.assign(menuButton.style, { left: width - 26 * s - menuWidth / 2 + 'px', top: 46 * s - menuHeight / 2 + 'px', width: menuWidth + 'px', height: menuHeight + 'px' });
    swatches.forEach((button, i) => Object.assign(button.style, { left: (101 + i * 43) * captionScale + 'px', top: pickerTop + (752 - picker.artBounds.y) * captionScale + 'px', width: 38 * captionScale + 'px', height: 55 * captionScale + 'px' }));
    const sideTop = openParts.get('side-top'), heading = openParts.get('heading'), bottomHeading = openParts.get('bottom-heading'), sideBottom = openParts.get('side-bottom');
    const sideTopY = Math.max(20 * captionScale, height * .032);
    placePiece(sideTop, width - 16 * s - sideTop.artBounds.w * captionScale, sideTopY, captionScale);
    const headingTop = Math.max(sideTopY + sideTop.artBounds.h * captionScale + 22 * captionScale, Math.min(160 * s, height * .19));
    placePiece(heading, 12 * s, headingTop, textScale);
    const sideBottomY = height - 23 * captionScale - sideBottom.artBounds.h * captionScale;
    placePiece(sideBottom, 15.66 * s, sideBottomY, captionScale);
    const bottomGap = clamp((height - 640) * .22 + 30, 25, 82) * captionScale;
    const bottomHeadingY = sideBottomY - bottomGap - bottomHeading.artBounds.h * textScale;
    placePiece(bottomHeading, width - 16 * s - bottomHeading.artBounds.w * textScale, bottomHeadingY, textScale);
    heroLayout = { width, height, dpr: Math.min(devicePixelRatio || 1, 2),
      firstRegion: { top: titleBottom + 8 * textScale, bottom: height - 39 * captionScale },
      openRegion: { top: headingTop + heading.artBounds.h * textScale - 10 * textScale, bottom: bottomHeadingY + 10 * textScale }
    };
    [firstBag, openBag].forEach((layer, i) => {
      const bounds = window.BLESS_HERO_STILL_BOUNDS[i];
      const region = i ? heroLayout.openRegion : heroLayout.firstRegion;
      const scale = Math.min(s, (region.bottom - region.top) / bounds[3]);
      Object.assign(layer.style, { left: (width - 393 * scale) / 2 + 'px', top: region.top - bounds[1] * scale + 'px', width: 393 * scale + 'px', height: 852 * scale + 'px', right: 'auto', bottom: 'auto' });
    });
    frame.width = Math.round(width * heroLayout.dpr); frame.height = Math.round(height * heroLayout.dpr);
    geometryVersion++;
    const b = window.BLESS_HERO_BOUNDS[119], r = heroLayout.openRegion;
    const k = Math.min(width / b[2], (r.bottom - r.top) / b[3]);
    positionPockets((width - b[2] * k) / 2, r.top + Math.max(0, r.bottom - r.top - b[3] * k) * .08, b[2] * k);
    drawFrame();
  }
  function fit() {
    smallScale = document.documentElement.clientWidth / 393;
    heroHeight = pin.clientHeight;
    layoutHero();
    board.style.transform = `scale(${smallScale})`;
    resizeContent(); scheduleUpdate();
  }
  let scheduled = false;
  function scheduleUpdate() { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }
  function update() {
    scheduled = false;
    const heroRect = hero.getBoundingClientRect();
    heroProgress = phase(-heroRect.top, 0, hero.offsetHeight - heroHeight);
    desiredFrame = Math.round(phase(heroProgress * 1.4, .09, .78) * (FRAME_COUNT - 1));
    renderHero(); drawFrame();
    const rect = assemble.getBoundingClientRect();
    const progress = reduced ? 1 : phase(-rect.top, 0, assemble.offsetHeight * smallScale);
    flyingBag(progress);
    if (!reduced && heroProgress < .005) {
      firstBag.style.translate = '0px 0px';
    }
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', fit, { passive: true });
  new ResizeObserver(resizeContent).observe(faq);
  fit(); renderHero(); flyingBag(reduced ? 1 : 0); preloadFrames();
  if (!reduced) {
    firstBag.animate([{ opacity: 0, scale: '.94', translate: '0px 32px' }, { opacity: 1, scale: '1', translate: '0px 0px' }], { duration: 1500, easing: 'cubic-bezier(.22,1,.36,1)' });
    firstParts.forEach((group, key) => group.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 1000, delay: key === 'nav' ? 100 : key === 'title' ? 280 : 700, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
  }
  breakpoint.addEventListener('change', () => location.reload());
  window.__blessMobile = { update, selectColor, rotate, bags, get layout() { return heroLayout; }, get frames() { return frames; }, get color() { return chosenColor; }, get frameColor() { return drawnColor; }, get frameIndex() { return drawnFrame; }, get desiredFrame() { return desiredFrame; }, get heroProgress() { return heroProgress; }, get flyProgress() { return flyProgress; } };
})();
