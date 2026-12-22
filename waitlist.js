(function(){
window.mountBlessWaitlist=function(form){
 const email=form.querySelector('input[type="email"]'),button=form.querySelector('button[type="submit"]'),status=form.querySelector('[role="status"]');
 email.classList.add('ym-disable-keys');
 const iframe=document.createElement('iframe');iframe.hidden=true;iframe.name='bless-submit-'+email.id;iframe.title='Отправка заявки';form.after(iframe);
 form.method='POST';form.action='https://formsubmit.co/liza.potava@yandex.kz';form.target=iframe.name;
 function hidden(name,value){const input=document.createElement('input');input.type='hidden';input.name=name;input.value=value;form.append(input);return input;}
 hidden('_subject','Новая заявка BLESS');hidden('_template','table');hidden('_captcha','false');hidden('consent_version','2026-12-22');
 const next=hidden('_next','');let busy=false,request='',timer;const label=button.textContent;
 addEventListener('message',event=>{
  if(event.origin!==location.origin||event.source!==iframe.contentWindow||event.data?.type!=='bless-sent'||event.data.id!==request||!busy)return;
  clearTimeout(timer);busy=false;button.textContent=label;button.disabled=true;email.disabled=true;form.elements.personal_data_consent.disabled=true;
  status.textContent='Ваша почта отправлена. Мы вам напишем!';
  try{if(typeof window.ym==='function')window.ym(115276717,'reachGoal','waitlist_submit');}catch(_){}
 });
 email.oninput=()=>{email.removeAttribute('aria-invalid');status.textContent='';};
 form.onsubmit=event=>{
  const value=email.value.trim();
  if(busy){event.preventDefault();return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)||value.length>254){event.preventDefault();email.setAttribute('aria-invalid','true');status.textContent='Проверь адрес электронной почты.';email.focus();return;}
  if(!form.elements.personal_data_consent.checked){event.preventDefault();return;}
  request=crypto.randomUUID();next.value=new URL('form-result.html',location.href).href+'#'+request;email.value=value;
  busy=true;button.disabled=true;status.textContent='Отправляем вашу почту…';
  timer=setTimeout(()=>{busy=false;button.disabled=false;status.textContent='Подтверждение задерживается. Проверьте позже или повторите отправку.';},60000);
 };
};
})();