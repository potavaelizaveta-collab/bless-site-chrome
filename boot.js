(function () {
  const mobile = matchMedia('(max-width: 767px)').matches;
  const sources = mobile
    ? ['mobile/art.js', 'mobile/hero-bounds.js?v=elements4', 'mobile.js?v=mobile-footer1']
    : ['https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js', 'local-data.js', 'app.js?v=footer1'];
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
