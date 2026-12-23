(function(){
 'use strict';
 const key='bless_analytics_consent_v1';let started=false;
 function start(){
  if(started)return;started=true;
  window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};window.ym.l=Date.now();
  const script=document.createElement('script');script.async=true;script.src='https://mc.yandex.ru/metrika/tag.js?id=115276717';document.head.append(script);
  window.ym(115276717,'init',{ssr:true,webvisor:true,clickmap:true,ecommerce:'dataLayer',referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});
 }
 let choice;try{choice=localStorage.getItem(key)}catch(_){}
 if(choice==='accepted'){start();return;}if(choice==='declined')return;
 function show(){
  const style=document.createElement('link');style.rel='stylesheet';style.href='analytics-consent.css?v=1';document.head.append(style);
  const banner=document.createElement('aside');banner.className='analytics-notice';banner.setAttribute('role','region');banner.setAttribute('aria-label','Использование аналитики');
  banner.innerHTML='<p>Мы используем cookies и Яндекс Метрику для анализа посещений сайта. <a href="analytics.html" target="_blank" rel="noopener">Подробнее</a></p><div class="analytics-notice-actions"><button type="button" data-choice="accepted">Принять</button><button type="button" data-choice="declined">Без аналитики</button></div>';
  banner.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{const value=button.dataset.choice;try{localStorage.setItem(key,value)}catch(_){}if(value==='accepted')start();banner.remove();}));
  document.body.append(banner);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show,{once:true});else show();
})();