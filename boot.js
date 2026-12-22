(function () {
  window.mountBlessFooterSocials = (footer, mobile = false) => {
    const links = [
      ['instagram', 'Instagram', 'https://www.instagram.com/blesss.ru?fqnt=MWZmbW9ka3Njd21idA=='],
      ['vk', 'ВКонтакте', 'https://vk.ru/club243634298'],
      ['dzen', 'Дзен', 'https://dzen.ru/blesss']
    ];
    links.forEach(([key, title, href]) => {
      const link = document.createElement('a');
      link.className = 'footer-social footer-social-' + key + (mobile ? ' footer-social-mobile' : '');
      link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', title + ' BLESS');
      if (key === 'instagram') link.textContent = 'Instagram ↗';
      if (mobile) {
        link.style.background = '#000';
        link.style.gap = '.4em';
        link.textContent = title;
        const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        arrow.setAttribute('viewBox', '0 0 16 16');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.style.cssText = 'width:.7em;height:.7em;flex:none;overflow:visible';
        arrow.innerHTML = '<path d="M2 14L14 2M2 2H14V14" fill="none" stroke="currentColor" stroke-width="1.5"/>';
        link.append(arrow);
      }
      footer.append(link);
    });
  };
  const mobile = matchMedia('(max-width: 767px)').matches;
  const sources = mobile
    ? ['mobile/art.js?v=hero-menu3', 'mobile/hero-bounds.js?v=hero-menu3', 'mobile/open-art.js?v=open-svg12b', 'mobile/end-art.js?v=viewport-ends-v2', 'mobile.js?v=waitlist-email-v1']
    : ['vendor/gsap.min.js', 'vendor/ScrollTrigger.min.js', 'local-data.js', 'desktop-art.js?v=responsive-parts-v2', 'desktop-story-art.js?v=story138', 'desktop-form-art.js?v=form162-v2', 'desktop-bags-art.js?v=joined-bags-v2', 'desktop-responsive.js?v=story-new-image-v1', 'app.js?v=waitlist-email-v1'];
  sources.unshift('consent.js?v=consent-v1', 'waitlist-config.js?v=waitlist-email-v1', 'waitlist.js?v=waitlist-email-v1');
  if(!document.querySelector('link[href*="consent.css"]')){const link=document.createElement('link');link.rel='stylesheet';link.href='consent.css?v=consent-v1';document.head.append(link);}
  function load(index) {
    if (index >= sources.length) return;
    const script = document.createElement('script');
    script.src = sources[index]; script.onload = () => load(index + 1);
    script.onerror = () => {
      const notice = document.createElement('p');
      notice.style.cssText = 'padding:24px;font:16px/1.5 Arial,sans-serif';
      notice.textContent = 'Не удалось загрузить сайт. Проверь подключение и обнови страницу.';
      document.getElementById('app').append(notice);
    };
    document.body.append(script);
  }
  load(0);
  matchMedia('(max-width: 767px)').addEventListener('change', () => location.reload());
})();
