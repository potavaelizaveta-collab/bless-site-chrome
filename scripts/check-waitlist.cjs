const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
async function check(kind){
 const input={value:'test@example.com',classList:{add(){}},removeAttribute(){},setAttribute(){},focus(){}};
 const button={textContent:'Отправить',disabled:false},status={textContent:''},consent={checked:true};
 const form={elements:{personal_data_consent:consent},querySelector:s=>s.includes('email')?input:s.includes('button')?button:status};
 let sent=0,goals=[];const context={window:{BLESS_WAITLIST_URL:kind==='unconfigured'?'':'https://formsubmit.co/ajax/liza.potava@yandex.kz',ym:(...a)=>goals.push(a)},crypto:{randomUUID:()=> 'test-request-1234567890123456'},AbortController,URLSearchParams,setTimeout,clearTimeout,fetch:async(u,o)=>{sent++;if(kind==='error')throw Error('offline');return {ok:true,json:async()=>({success:kind!=='rejected',request_id:JSON.parse(o.body).request_id})}}};
 vm.runInNewContext(fs.readFileSync('waitlist.js','utf8'),context);context.window.mountBlessWaitlist(form);
 if(kind==='invalid')input.value='bad';if(kind==='no-consent')consent.checked=false;
 await form.onsubmit({preventDefault(){}});
 if(kind==='success'){assert.equal(sent,1);assert.equal(goals.length,1);assert.equal(goals[0][2],'waitlist_submit');assert.equal(button.disabled,true);assert(!JSON.stringify(goals).includes(input.value));await form.onsubmit({preventDefault(){}});assert.equal(sent,1)}
 else{assert.equal(goals.length,0);assert(!input.disabled);if(['error','rejected'].includes(kind)){assert.equal(button.disabled,false);assert(status.textContent.includes('Не удалось'))}else assert.equal(sent,0)}
}
(async()=>{for(const kind of ['success','error','rejected','unconfigured','invalid','no-consent'])await check(kind);console.log('Passed 6 submission scenarios: confirmed save, failures, validation, consent, no PII in analytics.');})().catch(e=>{console.error(e);process.exit(1)});
