(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  let serial = 0;

  function pruneDefinitions(svg) {
    const body = svg.cloneNode(true);
    body.querySelectorAll('defs,mask,clipPath,pattern,symbol').forEach(node => node.remove());
    const definitions = new Map([...svg.querySelectorAll('[id]')].map(node => [node.id, node]));
    const required = new Set(), pending = [];
    const references = text => {
      for (const match of text.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g)) pending.push(match[1]);
    };
    references(body.outerHTML);
    while (pending.length) {
      const id = pending.pop();
      if (required.has(id)) continue;
      required.add(id);
      const node = definitions.get(id); if (node) references(node.outerHTML);
    }
    const needed = node => required.has(node.id) || [...node.querySelectorAll('[id]')].some(child => required.has(child.id));
    svg.querySelectorAll('defs').forEach(defs => [...defs.children].forEach(node => { if (node.id && !needed(node)) node.remove(); }));
    svg.querySelectorAll('mask,clipPath,pattern,symbol').forEach(node => { if (node.id && !needed(node)) node.remove(); });
  }

  // Keep the SVG letters, but give each line, caption and control its own box.
  function vectorParts(markup, name) {
    const probe = document.createElement('div');
    probe.className = 'desktop-svg-probe';
    probe.innerHTML = markup;
    document.body.append(probe);
    const svg = probe.querySelector('svg');
    const vb = svg.viewBox.baseVal;
    const origin = svg.getBoundingClientRect();
    const leaves = [...svg.querySelectorAll('path,rect,use,line,polyline,polygon,circle,ellipse,image,text')]
      .filter(n => !n.closest('defs,mask,clipPath,pattern,symbol'));
    const items = leaves.map((node, index) => {
      const r = node.getBoundingClientRect();
      const box = { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height };
      node.setAttribute('data-layout-leaf', index);
      return { node, index, box };
    }).filter(({ box: b }) => b.w > 0 && b.h > 0);
    const groups = [];
    let paintBand = 0;
    for (const item of items) {
      const b = item.box;
      const photo = (item.node.getAttribute('fill') || '').startsWith('url(');
      const logo = name === 'footer' && item.node.localName === 'path' && b.w > 1000 && b.h > 200;
      const background = !photo && !logo && b.w >= +svg.getAttribute('width') * .94 && b.h > 500;
      if (photo || background) paintBand++;
      let key = logo ? 'footer-logo' : photo ? 'photo-' + item.index : background ? 'background-' + item.index : '';
      if (name === 's1-nav') key = b.y > 700 ? 'bottom-cta' : b.x < 220 ? 'brand' : b.x > 1200 ? 'top-cta' : 'navigation';
      if (key) {
        let group = groups.find(g => g.key === key);
        if (!group) groups.push(group = { key, items: [], background, photo, logo });
        group.items.push(item);
      } else {
        let group = groups.find(g => !g.key && !g.background && g.band === paintBand && b.y < g.bottom + 5 && b.y + b.h > g.top - 5);
        if (!group) groups.push(group = { key: '', band: paintBand, items: [], top: b.y, bottom: b.y + b.h });
        group.items.push(item);
        group.top = Math.min(group.top, b.y); group.bottom = Math.max(group.bottom, b.y + b.h);
      }
    }
    const result = groups.map(group => {
      const x = Math.min(...group.items.map(i => i.box.x));
      const y = Math.min(...group.items.map(i => i.box.y));
      const w = Math.max(...group.items.map(i => i.box.x + i.box.w)) - x;
      const h = Math.max(...group.items.map(i => i.box.y + i.box.h)) - y;
      const copy = svg.cloneNode(true), included = new Set(group.items.map(i => i.index));
      copy.querySelectorAll('[data-layout-leaf]').forEach(node => {
        if (!included.has(+node.getAttribute('data-layout-leaf'))) node.remove();
        else node.removeAttribute('data-layout-leaf');
      });
      pruneDefinitions(copy);
      copy.setAttribute('viewBox', `${vb.x + x} ${vb.y + y} ${w} ${h}`);
      copy.setAttribute('width', w); copy.setAttribute('height', h);
      copy.setAttribute('aria-hidden', 'true');
      const prefix = 'desktop-part-' + serial++ + '-';
      const html = copy.outerHTML.replace(/id="([^"]+)"/g, (_, id) => `id="${prefix}${id}"`)
        .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}${id})`)
        .replace(/href="#([^"]+)"/g, (_, id) => `href="#${prefix}${id}"`);
      return { x, y, w, h, html, key: group.key, background: group.background, photo: group.photo, logo: group.logo, order: Math.min(...group.items.map(item => item.index)) };
    });
    probe.remove();
    return result;
  }

  window.mountBlessDesktopLayout = function (ctx) {
    const { scene, stage, pst, page, L, footer, faq, form, bags, carrier, ui, trg, Y0, getFlight } = ctx;
    const art = window.BLESS_DESKTOP_ART;
    const records = [], heroRecords = [], mirrorRecords = [];
    const sections = [
      ['story', 1620, 3348], ['assemble', 3348, 4187], ['sizes', 4187, 4997],
      ['colors', 4997, 5807], ['materials', 5807, 6617], ['about', 6617, 7491],
      ['form', 7491, 8301], ['faq', 8301, 9111]
    ].map(([id, start, end]) => ({ id, start: start - Y0, length: end - start, top: 0, height: 0 }));
    let width = innerWidth, height = scene.clientHeight, k = 1;
    const reveals = [];
    sections.forEach(section => {
      if (!document.getElementById(section.id)) {
        const anchor = document.createElement('div'); anchor.id = section.id; anchor.className = 'anchor'; pst.append(anchor);
      }
    });

    function box(parent, node) {
      const wrapper = document.createElement('div'); wrapper.className = 'desktop-component';
      wrapper.style.zIndex = node.style.zIndex || '1';
      parent.append(wrapper); wrapper.append(node);
      return wrapper;
    }
    function component(parent, part, source, mirrored = true) {
      const wrapper = document.createElement('div'); wrapper.className = 'desktop-component desktop-vector-part';
      wrapper.dataset.component = part.key || source.dataset.l || source.dataset.layoutName || 'line';
      wrapper.style.zIndex = source.style.zIndex || '1';
      const motion = document.createElement('div'); motion.className = 'desktop-component-motion';
      motion.innerHTML = part.html; wrapper.append(motion); parent.append(wrapper);
      if (mirrored) mirrorRecords.push({ source, motion });
      return wrapper;
    }
    function addVector(source, name, x, y, parent, hero) {
      const parts = vectorParts(art[(hero ? 'layers/' : 'a/') + name + '.svg'], name);
      source.classList.add('desktop-layout-source');
      parts.forEach(part => {
        if (!hero && (name === 'v31' || (name === 'v30' && y + part.y >= 7491 - Y0))) return;
        const mirrored = hero || ['v11', 'v17', 'v19'].includes(name);
        const wrapper = component(parent, part, source, mirrored);
        const record = { wrapper, motion: wrapper.firstElementChild, source, mirrored, ...part, x: x + part.x, y: y + part.y, name: hero && name === 's1-nav' ? part.key : name };
        (hero ? heroRecords : records).push(record);
      });
    }
    [...stage.querySelectorAll('img[data-l]')].forEach(source => addVector(source, source.dataset.l, 0, 0, stage, true));
    // Bitmaps and the frame canvas share one proportional transform throughout the video.
    stage.querySelectorAll('[data-r="bag1"],[data-r="bag2"],[data-r="objs"],[data-r="canvas"]').forEach(node => {
      heroRecords.push({ wrapper: box(stage, node), bitmap: true, x: 0, y: 0, w: 1440, h: 810 });
    });
    const marks = stage.querySelector('.marks');
    heroRecords.push({ wrapper: box(stage, marks), bitmap: true, x: 0, y: 0, w: 1440, h: 810 });
    stage.querySelectorAll('.hit').forEach(node => {
      const x = parseFloat(node.style.left), y = parseFloat(node.style.top);
      const w = parseFloat(node.style.width), h = parseFloat(node.style.height);
      const wrapper = box(stage, node); node.style.left = node.style.top = '0px';
      wrapper.style.zIndex = '12';
      heroRecords.push({ wrapper, hit: true, x, y, w, h, name: y > 700 ? 'bottom-cta' : x > 1200 ? 'top-cta' : 'navigation-hit' });
    });
    const swrap = stage.querySelector('.swrap');
    heroRecords.push({ wrapper: box(stage, swrap), pickerHit: true, x: 0, y: 0, w: 1440, h: 810 });
    swrap.parentElement.style.zIndex = '13';

    const sourceImages = [...pst.querySelectorAll(':scope > img')];
    const replacedStory = new Set(['v0', 'p1', 'p2', 'p3', 'p4', 'v5']);
    for (const source of sourceImages) {
      if (source.classList.contains('bag')) continue;
      const layer = L[+source.style.zIndex]; if (!layer) continue;
      if (replacedStory.has(layer.n) || ['p13', 'p14', 'p15', 'p24', 'p25', 'p26'].includes(layer.n)) { source.hidden = true; source.classList.add('desktop-layout-source'); continue; }
      source.dataset.layoutName = layer.n;
      if (layer.k === 'v') addVector(source, layer.n, layer.x, layer.y - Y0, pst, false);
      else {
        const wrapper = box(pst, source);
        records.push({ wrapper, image: source, x: layer.x, y: layer.y - Y0, w: layer.w, h: layer.h, name: layer.n });
        source.style.left = source.style.top = '0px';
      }
    }
    // One clipped artwork crosses both sections, so no separately scaled crop can form a seam.
    const joinedBags = document.createElement('div');
    joinedBags.className = 'desktop-component';
    joinedBags.style.zIndex = '16';
    joinedBags.innerHTML = window.BLESS_DESKTOP_BAGS_ART;
    joinedBags.firstElementChild.style.cssText = 'display:block;width:100%;height:100%';
    pst.append(joinedBags);
    // Responsive backgrounds cover the sections; their lettering remains separate vectors.
    const background = document.createElement('div'); background.className = 'desktop-dark-sections';
    pst.prepend(background);
    const storyBackground = document.createElement('div'); storyBackground.className = 'desktop-story-dark'; pst.prepend(storyBackground);
    storyBackground.style.clipPath = 'none';
    const storyScene = document.createElement('div'); storyScene.className = 'desktop-story-scene'; pst.append(storyScene);
    const storyParts = vectorParts(window.BLESS_DESKTOP_STORY_ART, 'story-reference');
    const storySource = document.createElement('span'); storySource.dataset.layoutName = 'story-reference';
    storyParts.forEach(part => {
      if (part.photo) return;
      if (part.background) {
        const layer = document.createElement('div'); layer.innerHTML = part.html;
        const svg = layer.firstElementChild;
        svg.setAttribute('viewBox', '0 0 1440 1728'); svg.setAttribute('preserveAspectRatio', 'none');
        svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
        storyBackground.append(svg);
      } else {
        const wrapper = component(storyScene, part, storySource, false);
        wrapper.style.zIndex = part.order + 1;
        wrapper.dataset.storyPhoto = String(!!part.photo);
        records.push({ wrapper, motion: wrapper.firstElementChild, ...part, name: part.photo ? 'story-photo' : 'story-copy', storyPart: true });
      }
    });
    // Original SVG stacking order and coordinates on the 1440 x 1728 artboard.
    const storyImage = document.createElement('div');
    storyImage.className = 'desktop-component';
    storyImage.style.zIndex = '2';
    storyImage.setAttribute('aria-hidden', 'true');
    const objects = [
      ['Layer-00', 695, 309, 264, 274],
      ['Layer-01', 0, 945, 254, 228],
      ['Layer-02', 501, 541, 251, 278],
      ['Layer-03', 1341, 335, 99, 144],
      ['Layer-04', 412, 429, 1028, 582],
      ['Layer-05', 931, 525, 286, 245],
      ['Layer-06', 1338, 618, 102, 122],
      ['Layer-07', 120, 857, 364, 256],
      ['Layer-08', 274, 900, 456, 272],
      ['Layer-09', 952, 327, 199, 203],
      ['Layer-10', 907, 234, 154, 198],
      ['Layer-11', 638, 440, 129, 116],
      ['Layer-12', 378, 694, 112, 87],
      ['Layer-13', 287, 739, 315, 292],
      ['Layer-14', 134, 840, 153, 93],
      ['Layer-15', 224, 745, 140, 123],
      ['Layer-16', 277, 884, 185, 121],
      ['Layer-17', 375, 970, 140, 88],
      ['Layer-18', 450, 1073, 85, 79],
      ['Layer-19', 592, 1104, 68, 60],
      ['Layer-20', 812, 900, 156, 117],
      ['Layer-21', 216, 938, 64, 47],
      ['Layer-22', 1067, 649, 171, 102],
      ['Layer-23', 1126, 203, 107, 103],
      ['Layer-24', 1259, 17, 79, 66],
      ['Layer-25', 1130, 152, 310, 397],
      ['Layer-26', 965, 0, 308, 229]
    ].map(([id, x, y, w, h], index) => {
      const image = document.createElement('img');
      image.src = 'a/story/' + id + '.png';
      image.alt = '';
      image.draggable = false;
      const slot = document.createElement('div');
      Object.assign(slot.style, {
        position: 'absolute', left: x / 14.4 + '%', top: y / 17.28 + '%',
        width: w / 14.4 + '%', height: h / 17.28 + '%',
        transition: 'transform 280ms ease-out'
      });
      image.style.cssText = 'display:block;width:100%;height:100%';
      slot.append(image);
      storyImage.append(slot);
      // Keep the SVG composition intact and the key ring inside the scene.
      const lowerRow = y + h / 2 >= 940;
      const travel = lowerRow ? 8 + index % 4
        : id === 'Layer-04' ? 38 : 60 + (index % 4) * 15;
      const push = lowerRow ? 10 : id === 'Layer-04' ? 16 : 32;
      return { image, slot, x, y, w, h, push, startY: Math.max(-travel, 4 - y), travel };
    });
    storyScene.append(storyImage);
    // Keep hit areas independent of the pointer offset so pieces don't jitter.
    let pointer = null, pointerFrame = 0;
    function repelObjects() {
      pointerFrame = 0;
      if (!pointer) return;
      const rect = storyImage.getBoundingClientRect();
      const px = (pointer.x - rect.left) / k;
      const py = (pointer.y - rect.top) / k;
      objects.forEach(({ image, slot, x, y, w, h, push }) => {
        const top = y + gsap.getProperty(image, 'y') / k;
        const dx = x + w / 2 - px, dy = top + h / 2 - py;
        const gap = Math.hypot(Math.max(0, Math.abs(dx) - w / 2),
          Math.max(0, Math.abs(dy) - h / 2));
        const distance = Math.hypot(dx, dy);
        const force = push * Math.max(0, 1 - gap / 65) / Math.max(1, distance);
        const shiftY = Math.max(4 - top, (distance < 1 ? -1 : dy) * force);
        slot.style.transform = force ? `translate3d(${dx * force * k}px,${shiftY * k}px,0)` : '';
      });
    }
    function queueRepulsion() {
      if (pointer && !pointerFrame) pointerFrame = requestAnimationFrame(repelObjects);
    }
    function resetPointer() {
      pointer = null;
      objects.forEach(({ slot }) => { slot.style.transform = ''; });
    }
    if (!ctx.reduce) {
      window.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        pointer = { x: event.clientX, y: event.clientY };
        queueRepulsion();
      }, { passive: true });
      window.addEventListener('scroll', queueRepulsion, { passive: true });
      document.documentElement.addEventListener('pointerleave', resetPointer);
      window.addEventListener('blur', resetPointer);
    }
    function animateObjects() {
      if (ctx.reduce) return;
      const fall = gsap.timeline({
        onUpdate: queueRepulsion,
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
          trigger: storyImage, start: 'top bottom', end: () => 'top+=' + 1200 * k + ' top',
          scrub: 0.24, invalidateOnRefresh: true
        }
      });
      objects.forEach(({ image, startY, travel }) => {
        fall.fromTo(image, { y: () => startY * k }, { y: () => travel * k }, 0);
      });
    }
    const formSource = document.createElement('span'); formSource.dataset.layoutName = 'form-reference'; formSource.style.zIndex = '32';
    vectorParts(window.BLESS_DESKTOP_FORM_ART, 'form-reference').filter(part => !part.background && part.y < 596).forEach(part => {
      const wrapper = component(pst, part, formSource, false);
      records.push({ wrapper, motion: wrapper.firstElementChild, ...part, name: 'form-copy', formCopy: true });
    });
    const oldBlack = [...pst.children].find(n => n !== background && n.style.background === 'rgb(0, 0, 0)');
    if (oldBlack) oldBlack.hidden = true;

    const carousel = document.createElement('div'); carousel.className = 'desktop-component desktop-carousel';
    const carouselClip = document.createElement('div'); carouselClip.className = 'desktop-carousel-clip';
    pst.append(carouselClip); carouselClip.append(carousel); carousel.style.zIndex = '10';
    bags.forEach(b => carousel.append(b.im)); carousel.append(ui);
    const carouselLayers = records.filter(r => r.name === 'v11');
    // Keep the corner marks attached to the same image geometry as the carousel.
    carouselLayers.forEach(r => { r.carousel = true; });
    const cardRecords = [...pst.querySelectorAll(':scope > .person-card')].map(node => {
      const r = { wrapper: box(pst, node), motion: node, x: parseFloat(node.style.left), y: parseFloat(node.style.top), w: 397, h: 546, card: true };
      node.style.left = node.style.top = '0px'; records.push(r); return r;
    });
    form.querySelector('label').classList.add('desktop-svg-label');
    form.querySelector('input').style.height = '55px';
    Object.assign(form.querySelector('button').style, { height: '55px', marginTop: '19px' });
    const formWrapper = box(pst, form), formY = parseFloat(form.style.top);
    form.style.left = form.style.top = '0px';
    records.push({ wrapper: formWrapper, x: 316, y: formY, w: 534, h: 260, form: true });

    const footerSource = footer.querySelector('img');
    const footerParts = vectorParts(art['a/footer.svg'], 'footer');
    footerSource.hidden = true;
    const footerRecords = footerParts.map(part => ({ ...part, wrapper: component(footer, part, footerSource) }));
    footer.querySelectorAll('a').forEach(link => link.classList.add('desktop-footer-responsive-link'));
    const socialMask = document.createElement('div'); socialMask.className = 'desktop-footer-social-mask'; footer.append(socialMask);
    const socialLabels = { instagram: 'Instagram ↗', vk: 'ВКонтакте ↗', dzen: 'Дзен ↗' };
    Object.entries(socialLabels).forEach(([key, label]) => {
      const link = footer.querySelector('.footer-social-' + key);
      if (link) link.textContent = label;
    });

    function sectionFor(y) {
      return sections.findLast(s => y >= s.start) || sections[0];
    }
    function mappedY(y) {
      const section = sectionFor(y);
      return section.top + (y - section.start) / section.length * section.height;
    }
    function position(r, x, y, scale) {
      Object.assign(r.wrapper.style, { left: x + 'px', top: y + 'px', width: r.w + 'px', height: r.h + 'px', transform: `scale(${scale})` });
    }
    function mirror() {
      const firstInteractive = stage.querySelector('[data-r="hits"]').style.pointerEvents !== 'none';
      heroRecords.forEach(record => {
        if (record.hit) record.wrapper.style.visibility = firstInteractive ? '' : 'hidden';
      });
      const flight = getFlight();
      const bounds = trg.getBoundingClientRect();
      const progress = ctx.reduce ? 1 : clamp(-bounds.top / bounds.height, 0, 1);
      if (flight && !ctx.reduce) flight.progress(progress);
      mirrorRecords.forEach(({ source, motion }) => {
        motion.style.opacity = source.style.opacity || '1';
        motion.style.visibility = source.style.visibility;
        motion.style.transform = source.style.transform;
        motion.style.filter = source.style.filter;
      });
      const sizeSection = sections[2];
      const endOffset = sizeSection.top + sizeSection.height / 2 - (sizeSection.start + 405) * k;
      const startOffset = mappedY(3348 - Y0) - (3348 - Y0) * k;
      const settle = clamp(progress / .86, 0, 1);
      const handleInset = 110 * k * (1 - settle * settle * (3 - 2 * settle));
      carousel.style.top = (mix(startOffset, endOffset, settle) + handleInset) + 'px';
      reveals.forEach(entry => {
        if (entry.done) return;
        const bounds = entry.wrapper.getBoundingClientRect();
        if (bounds.top < height * .88 && bounds.bottom > 0) {
          entry.done = true;
          gsap.to(entry.target, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', overwrite: true });
        }
      });
    }
    gsap.ticker.add(mirror);
    addEventListener('scroll', mirror, { passive: true });

    function animations() {
      const flight = getFlight();
      if (flight && flight.scrollTrigger) { flight.scrollTrigger.kill(false, true); flight.pause(); }
      // Rebuild triggers against the new component boxes, rather than the old canvas positions.
      ScrollTrigger.getAll().forEach(trigger => {
        if (trigger.trigger && pst.contains(trigger.trigger) && trigger.trigger !== trg) {
          const animation = trigger.animation;
          trigger.kill();
          if (animation) animation.kill();
        }
      });
      const noReveal = new Set(['v11', 'v17', 'v19', 'p13', 'p14', 'p15', 'v23', 'p24', 'p25', 'p26', 'p27', 'v28', 'v29', 'v30']);
      records.forEach(r => {
        if (r.background || r.mirrored || r.form) return;
        const target = r.motion || r.image;
        if (!target) return;
        gsap.set(target, { clearProps: 'opacity,transform,filter,visibility' });
        if (ctx.reduce || r.photo || noReveal.has(r.name)) return;
        if (r.image) {
          return;
        } else {
          gsap.set(target, { opacity: 0, y: 40 });
          reveals.push({ wrapper: r.wrapper, target, done: false });
        }
      });
      animateObjects();
      ScrollTrigger.refresh();
      mirror();
    }

    function hero() {
      width = scene.clientWidth; height = scene.clientHeight;
      Object.assign(stage.style, { width: width + 'px', height: height + 'px', transform: 'none' });
      const textScale = Math.min(width / 1440, 1.15);
      // Overscan the shared footage/stills so zooming never exposes a frame edge.
      const bagScale = Math.max(width / 1440, height / 810) * 1.08;
      const bagX = (width - 1440 * bagScale) / 2, bagY = (height - 810 * bagScale) / 2;
      heroRecords.forEach(r => {
        let scale = textScale, x = r.x * scale, y = r.y * scale;
        if (r.bitmap) { scale = bagScale; x = bagX; y = bagY; }
        else if (r.pickerHit) {
          x = width - 1440 * scale; y = height - 810 * scale;
        } else if (r.name === 's1-picker') {
          x = width - (1440 - r.x) * scale; y = height - (810 - r.y) * scale;
        } else if (r.name === 'bottom-cta' || r.name === 's1-cta') {
          x = width / 2 + (r.x - 720) * scale; y = height - (810 - r.y) * scale;
        } else if (r.name === 'top-cta') {
          x = width - (1440 - r.x) * scale; y = r.y * scale;
        } else if (r.name === 'brand') { x = r.x * scale; y = r.y * scale; }
        else if (r.name === 'navigation' || r.name === 'navigation-hit') {
          x = width / 2 + (r.x - 720) * scale; y = r.y * scale;
        } else if (r.name === 's1-script') {
          x = width / 2 + (r.x - 720) * scale; y = height * (r.y / 810);
        } else if (r.name === 's1-title') {
          x = width / 2 + (r.x - 720) * scale; y = height * (82 / 810) + (r.y - 82) * scale;
        } else {
          // Second-screen headings and captions pin to their nearest corner.
          x = r.x + r.w / 2 > 720 ? width - (1440 - r.x) * scale : r.x * scale;
          y = r.y + r.h / 2 > 405 ? height - (810 - r.y) * scale : r.y * scale;
        }
        position(r, x, y, scale);
        if (r.hit) r.wrapper.style.visibility = stage.querySelector('[data-r="hits"]').style.pointerEvents === 'none' ? 'hidden' : '';
      });
      mirror();
    }
    function layoutPage() {
      width = scene.clientWidth; height = scene.clientHeight;
      k = Math.min(width / 1440, 1.15);
      document.documentElement.style.setProperty('--k', k);
      const margin = clamp(width * .025, 24, 56);
      let top = 0;
      sections.forEach(section => {
        section.top = top;
        section.height = section.id === 'story' ? Math.max(1080, section.length * k)
          : section.id === 'about' ? Math.max(720, Math.min(1080, height), section.length * Math.min(k, 1))
          : Math.max(section.id === 'form' ? 700 : 640, Math.min(1080, height)) * section.length / 810;
        top += section.height;
      });
      Object.assign(pst.style, { width: width + 'px', transform: 'none' });
      pst.style.setProperty('--desktop-dark-start', (sections[1].top - 3) + 'px');
      pst.style.setProperty('--desktop-dark-end', sections[4].top + 'px');
      Object.assign(joinedBags.style, { left: ((width - 1440 * k) / 2) + 'px', top: (sections[4].top - 462 * k) + 'px', width: (1440 * k) + 'px', height: (595 * k) + 'px' });
      Object.assign(storyImage.style, { left: ((width - 1440 * k) / 2) + 'px', top: '0px', width: (1440 * k) + 'px', height: (1728 * k) + 'px' });
      const formSection = sections[6];
      const formBodyScale = clamp(k, .85, 1.05);
      const formHeadings = records.filter(part => part.formCopy && part.y < 320);
      const headingMin = Math.min(...formHeadings.map(part => part.y));
      const headingMax = Math.max(...formHeadings.map(part => part.y + part.h));
      const paragraphs = records.filter(part => part.formCopy && part.y >= 320 && part.y < 520);
      const paragraphMin = Math.min(...paragraphs.map(part => part.y));
      const paragraphHeight = Math.max(...paragraphs.map(part => part.y + part.h)) - paragraphMin;
      const labelMin = Math.min(...records.filter(part => part.formCopy && part.y >= 520).map(part => part.y));
      const labelTop = formSection.height - (810 - labelMin) * formBodyScale;
      const paragraphMaxTop = labelTop - (24 + paragraphHeight) * formBodyScale;
      const formHeadingTop = Math.min(headingMin * k, Math.max(48, paragraphMaxTop - 32 - (headingMax - headingMin) * k));
      const formHeadingScale = Math.min(k, (paragraphMaxTop - 32 - formHeadingTop) / (headingMax - headingMin));
      const paragraphTop = clamp(formSection.height - (810 - paragraphMin) * formBodyScale, formHeadingTop + (headingMax - headingMin) * formHeadingScale + 32, paragraphMaxTop);
      records.forEach(r => {
        if (r.background) { r.wrapper.hidden = true; return; }
        if (r.formCopy) {
          const heading = r.y < 320, scale = heading ? formHeadingScale : formBodyScale;
          const x = width / 2 + (r.x - 720) * scale;
          const y = formSection.top + (heading ? formHeadingTop + (r.y - headingMin) * scale : r.y < 520 ? paragraphTop + (r.y - paragraphMin) * scale : formSection.height - (810 - r.y) * scale);
          position(r, x, y, scale);
          return;
        }
        if (r.storyPart) {
          position(r, (width - 1440 * k) / 2 + r.x * k, r.y * k, k);
          return;
        }
        const section = sectionFor(r.y + (r.card ? 0 : r.h / 2));
        let scale = Math.min(k, (width - 2 * margin) / r.w);
        if (r.card) scale = Math.min(1.05, (width - 2 * margin - 48) / (3 * 397));
        if (r.form) scale = Math.min(1.1, (width - 2 * margin) / 534);
        const rel = r.y - section.start, remaining = section.length - rel - r.h;
        let y = rel < section.length * .3 ? section.top + rel * k
          : remaining < section.length * .22 ? section.top + section.height - (remaining + r.h) * k
          : section.top + section.height * ((rel + r.h / 2) / section.length) - r.h * scale / 2;
        let x = width * ((r.x + r.w / 2) / 1440) - r.w * scale / 2;
        if (r.card) {
          const index = cardRecords.indexOf(r), cardWidth = r.w * scale;
          x = margin + index * ((width - 2 * margin - cardWidth) / 2);
          y = sections[5].top + Math.min(294 * k, sections[5].height - r.h * scale - 48);
        }
        if (r.form) {
          scale = formBodyScale;
          x = (width - 534 * scale) / 2;
          y = formSection.top + formSection.height - (810 - 596) * scale;
        }
        if (['p1', 'p2', 'p3', 'p4'].includes(r.name)) {
          scale = k;
          x = (width - 1440 * k) / 2 + r.x * k;
          y = sections[0].top + r.y / sections[0].length * sections[0].height;
        }
        if (['p13', 'p14', 'p15', 'p24', 'p25', 'p26', 'p27'].includes(r.name)) {
          scale = k;
          x = (width - 1440 * k) / 2 + r.x * k;
          y = sections[4].top + (r.y - sections[4].start) * k;
        }
        if (r.carousel) {
          scale = k;
          x = (width - 1440 * k) / 2 + r.x * k;
          y = sections[2].top + sections[2].height / 2 + (r.y - sections[2].start - 405) * k;
        }
        position(r, x, y, scale);
      });
      Object.assign(carousel.style, { left: (width - 1440 * k) / 2 + 'px', width: '1440px', height: '0px', transform: `scale(${k})` });
      // The bag remains one element while it flies into the resize carousel.
      Object.assign(background.style, { top: (sections[1].top - 3) + 'px', height: (sections[4].top - sections[1].top + 3) + 'px' });
      Object.assign(storyScene.style, { top: sections[0].top + 'px', height: sections[0].height + 'px' });
      Object.assign(storyBackground.style, { top: sections[0].top + 'px', height: sections[0].height + 'px' });
      pst.querySelectorAll(':scope > .anchor').forEach(anchor => {
        const section = sections.find(s => s.id === anchor.id);
        if (section) anchor.style.top = section.top + 'px';
      });
      Object.assign(trg.style, { top: sections[1].top + 'px', height: sections[1].height + 'px' });
      Object.assign(faq.style, { left: margin + 'px', top: sections[7].top + Math.min(484 * k, sections[7].height * .58) + 'px', width: width - 2 * margin + 'px' });
      const total = Math.max(top, faq.offsetTop + faq.offsetHeight + 64);
      pst.style.height = page.style.height = total + 'px';
      Object.assign(carouselClip.style, { height: total + 'px', clipPath: `inset(${sections[1].top}px 0 0 0)` });
      const footerHeight = Math.max(600, Math.min(900, 759 * k));
      footer.style.height = footerHeight + 'px';
      footerRecords.forEach(r => {
        if (r.background) { r.wrapper.hidden = true; return; }
        const scale = r.logo ? width / 1440 : Math.min(k, (width - 2 * margin) / r.w);
        const x = r.logo ? r.x * scale : width * ((r.x + r.w / 2) / 1440) - r.w * scale / 2;
        const y = r.y + r.h / 2 > 500 ? footerHeight - (759 - r.y) * scale : r.y * scale;
        position(r, x, y, scale);
      });
      Object.assign(socialMask.style, { left: width * .3125 - 2 + 'px', top: 125 * k + 'px', width: 205 * k + 'px', height: 100 * k + 'px' });
      const footerLinks = [
        ['.footer-email', .0215, .172, .148, .035], ['.footer-about', .6035, .2055, .075, .036],
        ['.footer-social-instagram', .3125, .171, .15, .034], ['.footer-social-vk', .3125, .21, .15, .034],
        ['.footer-social-dzen', .3125, .244, .11, .034]
      ];
      footerLinks.forEach(([selector, x, y, w, h]) => {
        const link = footer.querySelector(selector); if (!link) return;
        Object.assign(link.style, { left: width * x + 'px', top: 759 * k * y + 'px', width: width * w + 'px', height: 759 * k * h + 'px', zIndex: '4' });
      });
      mirror();
    }
    document.documentElement.classList.add('desktop-responsive');
    return { hero, page: layoutPage, animations, update: mirror, sections, get records() { return records; } };
  };
})();
