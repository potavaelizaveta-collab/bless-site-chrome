(function () {
  window.mountBlessWaitlist = function(form) {
    const email = form.querySelector('input[type="email"]');
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[role="status"]');
    email.classList.add('ym-disable-keys');
    form.method = 'POST';
    form.action = 'https://formsubmit.co/liza.potava@yandex.kz';
    const hidden = (name,value) => { const input=document.createElement('input');input.type='hidden';input.name=name;input.value=value;form.append(input); };
    hidden('_subject','Новая заявка BLESS');
    hidden('_template','table');
    hidden('_captcha','false');
    hidden('_next',new URL('thank-you.html',location.href).href);
    hidden('consent_version','2026-12-22');
    const previous = button.textContent;
    let busy = false;
    email.oninput = () => { email.removeAttribute('aria-invalid'); status.textContent = ''; };
    form.onsubmit = event => {
      if (busy) { event.preventDefault(); return; }
      const value = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) || value.length > 254) {
        event.preventDefault();email.setAttribute('aria-invalid','true');status.textContent='Проверь адрес электронной почты.';email.focus();return;
      }
      if (!form.elements.personal_data_consent.checked) { event.preventDefault();return; }
      email.value = value;
      try { sessionStorage.removeItem('bless-thanks-reported'); } catch (_) {}
      status.textContent = '';
      busy = true;button.disabled = true;button.textContent = 'Отправляем…';
      // Обычный POST: ответ обработает браузер, CORS и таймер ожидания не нужны.
    };
    addEventListener('pageshow',()=>{busy=false;button.disabled=false;button.textContent=previous;});
  };
})();
