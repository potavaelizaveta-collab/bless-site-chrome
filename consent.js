(function(){
window.mountBlessConsent=function(form){
 const row=document.createElement('label');row.className='bless-consent';
 row.innerHTML='<input type="checkbox" name="personal_data_consent" required value="yes"><span>Я даю <a href="consent.html" target="_blank" rel="noopener">согласие на обработку персональных данных</a></span>';
 const status=form.querySelector('[role="status"]');form.insertBefore(row,status);
 const checkbox=row.querySelector('input');
 checkbox.addEventListener('change',()=>{checkbox.removeAttribute('aria-invalid');if(status)status.textContent='';});
 form.addEventListener('submit',event=>{if(!checkbox.checked){event.preventDefault();event.stopImmediatePropagation();checkbox.setAttribute('aria-invalid','true');if(status)status.textContent='Чтобы оставить заявку, подтвердите согласие на обработку персональных данных.';checkbox.focus();}},true);
};
})();