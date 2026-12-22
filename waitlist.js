(function () {
  window.mountBlessWaitlist = function(form) {
    const email = form.querySelector('input[type="email"]');
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[role="status"]');
    email.classList.add('ym-disable-keys');
    let busy = false;
    let requestId = '';
    let requestEmail = '';
    email.oninput = () => { email.removeAttribute('aria-invalid'); status.textContent = ''; };
    form.onsubmit = async event => {
      event.preventDefault();
      if (busy) return;
      const value = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) || value.length > 254) {
        email.setAttribute('aria-invalid','true'); status.textContent = 'Проверь адрес электронной почты.'; email.focus(); return;
      }
      if (!form.elements.personal_data_consent.checked) return;
      const endpoint = window.BLESS_WAITLIST_URL;
      if (endpoint !== 'https://formsubmit.co/ajax/liza.potava@yandex.kz') {
        status.textContent = 'Приём заявок скоро откроется. Попробуй позже.'; return;
      }
      if (requestEmail !== value || !requestId) { requestId = crypto.randomUUID(); requestEmail = value; }
      const previous = button.textContent;
      busy = true; button.disabled = true; button.textContent = 'Отправляем…'; status.textContent = '';
      const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 25000);
      try {
        const response = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/json', 'Accept':'application/json'}, body:JSON.stringify({email:value, _replyto:value, _subject:'Новая заявка BLESS', _template:'table', _captcha:'false', consent:'Согласие получено', consent_version:'2026-12-22', request_id:requestId}), signal:controller.signal, credentials:'omit', redirect:'follow'});
        if (!response.ok) throw Error('Request failed');
        const result = await response.json();
        if (result.success !== true && result.success !== 'true') throw Error('Not confirmed');
        status.textContent = 'Спасибо! Твоя заявка принята.';
        button.textContent = 'Заявка отправлена'; email.disabled = true;
        form.elements.personal_data_consent.disabled = true;
        try { if (typeof window.ym === 'function') window.ym(115276717, 'reachGoal', 'waitlist_submit'); } catch (_) {}
      } catch (_) {
        status.textContent = 'Не удалось подтвердить сохранение заявки. Проверь интернет и попробуй ещё раз.';
        button.disabled = false; button.textContent = previous; busy = false;
      } finally { clearTimeout(timer); }
    };
  };
})();
