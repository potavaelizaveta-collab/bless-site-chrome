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
      footer.append(link);
    });
  };
  const mobile = matchMedia('(max-width: 767px)').matches;
  const sources = mobile
    ? ['mobile/art.js?v=hero-menu3', 'mobile/hero-bounds.js?v=hero-menu3', 'mobile.js?v=materials-bag-reveal']
    : ['https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js', 'local-data.js', 'app.js?v=svg-menu2'];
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
