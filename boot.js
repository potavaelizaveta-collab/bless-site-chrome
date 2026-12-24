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
  window.mountBlessFabricFilters = function(stage) {
    // Map dark fabric tones in the compositor. Keep pale backgrounds and warm hardware intact.
    const palettes = {
      white: [[48,42,34],[150,139,121],[196,185,164],[222,212,193],[236,228,208],[243,235,218]],
      blue:  [[3,6,14],[14,29,54],[33,54,88],[54,78,113],[84,107,139],[124,144,171]],
    }
    const colors=Object.keys(palettes)
    function fabricFilter(color){
      const table=palettes[color].concat([[191,191,191],[223,223,223],[255,255,255]])
      const curves=['R','G','B'].map((channel,i)=>
        '<feFunc'+channel+' type="table" tableValues="'+table.map(rgb=>(rgb[i]/255).toFixed(5)).join(' ')+'"/>'
      ).join('')
      return '<filter id="fabric-'+color+'" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">'+
        '<feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -6 0 6 1.45 0" result="fabric"/>'+
        '<feComponentTransfer in="SourceGraphic">'+curves+'</feComponentTransfer>'+
        '<feComposite in2="fabric" operator="in"/><feComposite in2="SourceGraphic" operator="over"/></filter>'
    }
    stage.insertAdjacentHTML('afterbegin','<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>'+colors.map(fabricFilter).join('')+'</defs></svg>')
    return index => index === 2 ? "none" : "url(#fabric-" + colors[index] + ")"
  };
  const mobile = matchMedia('(max-width: 767px)').matches;
  const sources = mobile
    ? ['mobile/art.js?v=story-clean-1', 'mobile/hero-bounds.js?v=fast-inline-v1', 'mobile/open-art.js?v=fast-inline-v1', 'mobile/end-art.js?v=fast-inline-v1', 'mobile.js?v=palette-1']
    : ['vendor/gsap.min.js', 'vendor/ScrollTrigger.min.js', 'local-data.js', 'desktop-art.js?v=fast-inline-v1', 'desktop-story-art.js?v=fast-inline-v1', 'desktop-form-art.js?v=fast-inline-v1', 'desktop-bags-art.js?v=seam-1', 'desktop-responsive.js?v=story-layers-5', 'app.js?v=palette-1'];
  sources.unshift('consent.js?v=fast-inline-v1', 'waitlist-config.js?v=fast-inline-v1', 'waitlist.js?v=fast-inline-v1');
  if(!document.querySelector('link[href*="consent.css"]')){const link=document.createElement('link');link.rel='stylesheet';link.href='consent.css?v=fast-inline-v1';document.head.append(link);}
  // Загружаем файлы параллельно; async=false сохраняет порядок выполнения.
  for(const source of sources){
    const script=document.createElement('script');script.async=false;script.src=source;
    script.onerror=()=>{const notice=document.createElement('p');notice.style.cssText='padding:24px;font:16px Arial';notice.textContent='Не удалось загрузить сайт. Обновите страницу.';document.getElementById('app').append(notice);};
    document.body.append(script);
  }
  matchMedia('(max-width: 767px)').addEventListener('change', () => location.reload());
})();
