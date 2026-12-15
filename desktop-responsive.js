(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  let serial = 0;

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
    for (const item of items) {
      const b = item.box;
      const background = b.w >= +svg.getAttribute('width') * .94 && b.h > 500;
      let key = background ? 'background-' + item.index : '';
      if (name === 's1-nav') key = b.y > 700 ? 'bottom-cta' : b.x < 220 ? 'brand' : b.x > 1200 ? 'top-cta' : 'navigation';
      if (key) {
        let group = groups.find(g => g.key === key);
        if (!group) groups.push(group = { key, items: [], background });
        group.items.push(item);
      } else {
        let group = groups.find(g => !g.key && !g.background && b.y < g.bottom + 5 && b.y + b.h > g.top - 5);
        if (!group) groups.push(group = { key: '', items: [], top: b.y, bottom: b.y + b.h });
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
      copy.setAttribute('viewBox', `${vb.x + x} ${vb.y + y} ${w} ${h}`);
      copy.setAttribute('width', w); copy.setAttribute('height', h);
      copy.setAttribute('aria-hidden', 'true');
      const prefix = 'desktop-part-' + serial++ + '-';
      const html = copy.outerHTML.replace(/id="([^"]+)"/g, (_, id) => `id="${prefix}${id}"`)
        .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}${id})`)
        .replace(/href="#([^"]+)"/g, (_, id) => `href="#${prefix}${id}"`);
      return { x, y, w, h, html, key: group.key, background: group.background };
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
    const reveals = [], parallaxes = [];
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
    for (const source of sourceImages) {
      if (source.classList.contains('bag')) continue;
      const layer = L[+source.style.zIndex]; if (!layer) continue;
      source.dataset.layoutName = layer.n;
      if (layer.k === 'v') addVector(source, layer.n, layer.x, layer.y - Y0, pst, false);
      else {
        const wrapper = box(pst, source);
        records.push({ wrapper, image: source, x: layer.x, y: layer.y - Y0, w: layer.w, h: layer.h, name: layer.n });
        source.style.left = source.style.top = '0px';
      }
    }
    // Responsive backgrounds cover the sections; their lettering remains separate vectors.
    const background = document.createElement('div'); background.className = 'desktop-dark-sections';
    pst.prepend(background);
    const storyBackground = document.createElement('div'); storyBackground.className = 'desktop-story-dark'; pst.prepend(storyBackground);
    const oldBlack = [...pst.children].find(n => n !== background && n.style.background === 'rgb(0, 0, 0)');
    if (oldBlack) oldBlack.hidden = true;

    const carousel = document.createElement('div'); carousel.className = 'desktop-component desktop-carousel';
    carousel.style.zIndex = '10'; pst.append(carousel);
    bags.forEach(b => carousel.append(b.im)); carousel.append(ui);
    const carouselLayers = records.filter(r => r.name === 'v11');
    // Keep the corner marks attached to the same image geometry as the carousel.
    carouselLayers.forEach(r => { r.carousel = true; });
    const cardRecords = [...pst.querySelectorAll(':scope > .person-card')].map(node => {
      const r = { wrapper: box(pst, node), motion: node, x: parseFloat(node.style.left), y: parseFloat(node.style.top), w: 397, h: 546, card: true };
      node.style.left = node.style.top = '0px'; records.push(r); return r;
    });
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
      mirrorRecords.forEach(({ source, motion }) => {
        motion.style.opacity = source.style.opacity || '1';
        motion.style.visibility = source.style.visibility;
        motion.style.transform = source.style.transform;
        motion.style.filter = source.style.filter;
      });
      const flight = getFlight();
      const bounds = trg.getBoundingClientRect();
      const progress = ctx.reduce ? 1 : clamp(-bounds.top / bounds.height, 0, 1);
      if (flight && !ctx.reduce) flight.progress(progress);
      const sizeSection = sections[2];
      const endOffset = sizeSection.top + sizeSection.height / 2 - (sizeSection.start + 405) * k;
      const startOffset = mappedY(3348 - Y0) - (3348 - Y0) * k;
      carousel.style.top = mix(startOffset, endOffset, Math.min(1, progress / .86)) + 'px';
      reveals.forEach(entry => {
        if (entry.done) return;
        const bounds = entry.wrapper.getBoundingClientRect();
        if (bounds.top < height * .88 && bounds.bottom > 0) {
          entry.done = true;
          gsap.to(entry.target, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', overwrite: true });
        }
      });
      parallaxes.forEach(entry => {
        const bounds = entry.wrapper.getBoundingClientRect();
        const progress = clamp((height - bounds.top) / (height + bounds.height), 0, 1);
        entry.target.style.transform = `translateY(${mix(-26, 26, progress)}px)`;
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
        if (ctx.reduce || noReveal.has(r.name)) return;
        if (r.image) {
          if (!['p1', 'p3'].includes(r.name)) return;
          parallaxes.push({ wrapper: r.wrapper, target });
        } else {
          gsap.set(target, { opacity: 0, y: 40 });
          reveals.push({ wrapper: r.wrapper, target, done: false });
        }
      });
      ScrollTrigger.refresh();
      mirror();
    }

    function hero() {
      width = scene.clientWidth; height = scene.clientHeight;
      Object.assign(stage.style, { width: width + 'px', height: height + 'px', transform: 'none' });
      const textScale = Math.min(width / 1440, 1.15);
      const bagScale = Math.min(width / 1440, height / 810);
      const bagX = (width - 1440 * bagScale) / 2, bagY = height - 810 * bagScale;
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
      records.forEach(r => {
        if (r.background) { r.wrapper.hidden = true; return; }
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
          const caption = records.find(part => part.name === 'v31' && part.w < 500);
          if (caption) x = width * ((caption.x + caption.w / 2) / 1440) - caption.w * k / 2;
          scale = Math.min(1.1, (width - margin - x) / 534);
          y = sections[6].top + sections[6].height - 260 * scale - 56;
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
      Object.assign(background.style, { top: sections[1].top + 'px', height: sections[4].top - sections[1].top + 'px' });
      Object.assign(storyBackground.style, { top: sections[0].top + 756 / 1728 * sections[0].height + 'px', height: 972 / 1728 * sections[0].height + 'px' });
      pst.querySelectorAll(':scope > .anchor').forEach(anchor => {
        const section = sections.find(s => s.id === anchor.id);
        if (section) anchor.style.top = section.top + 'px';
      });
      Object.assign(trg.style, { top: sections[1].top + 'px', height: sections[1].height + 'px' });
      Object.assign(faq.style, { left: margin + 'px', top: sections[7].top + Math.min(484 * k, sections[7].height * .58) + 'px', width: width - 2 * margin + 'px' });
      const total = Math.max(top, faq.offsetTop + faq.offsetHeight + 64);
      pst.style.height = page.style.height = total + 'px';
      const footerHeight = Math.max(600, Math.min(900, 759 * k));
      footer.style.height = footerHeight + 'px';
      footerRecords.forEach(r => {
        if (r.background) { r.wrapper.hidden = true; return; }
        const scale = Math.min(k, (width - 2 * margin) / r.w);
        const x = width * ((r.x + r.w / 2) / 1440) - r.w * scale / 2;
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
