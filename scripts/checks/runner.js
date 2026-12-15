(function(){
 const query=new URLSearchParams(location.search),scenario=query.get('scene')||'hero';
 const errors=[];window.addEventListener('error',e=>errors.push(e.message));
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const finish=data=>{if(parent!==window){parent.postMessage({mobileTest:true,value:data},"*");return}document.body.innerHTML='';const p=document.createElement('pre');p.id='test-result';p.textContent=JSON.stringify(data);document.body.append(p)};
 (async()=>{
  if(query.has('convert')){
   const output={};for(let i=0;i<8;i++){const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=`mobile/media/image${i}_79_13.png`});const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;canvas.getContext('2d').drawImage(image,0,0);output[i]=canvas.toDataURL('image/webp',.94).split(',')[1]};finish(output);return;
  }
  for(let i=0;i<100&&!window.__blessMobile;i++)await wait(30);
  if(!window.__blessMobile){finish({errors:['Mobile startup failed',...errors]});return}
  await wait(1600);
  document.getAnimations().filter(a=>a.effect && a.effect.getTiming().iterations !== Infinity).forEach(a=>a.finish());
  const mobile=window.__blessMobile;
  if(scenario==='resize-form'){document.querySelector('.m-hero-pin').style.height=innerHeight+'px';parent.postMessage({mobileResize:{width:innerWidth,height:852}},'*');await wait(150);document.getElementById('form').scrollIntoView()}
  if(scenario.startsWith('color-')){
    const color=scenario.split('-')[1];
    document.querySelectorAll('.m-swatch')[['beige','blue','black'].indexOf(color)].click();
    for(let i=0;i<80&&mobile.color!==color;i++)await wait(25);
    if(scenario.endsWith('-open')){scrollTo(0,(document.querySelector('.m-hero-scroll').offsetHeight-innerHeight)*.99);mobile.update()}
    if(scenario.endsWith('-video')){scrollTo(0,(document.querySelector('.m-hero-scroll').offsetHeight-innerHeight)*.45);mobile.update()}
  }
  if(scenario==='video'||scenario==='open')scrollTo(0,(document.querySelector('.m-hero-scroll').offsetHeight-innerHeight)*(scenario==='video'?.45:.99));
  else if(['sizes','sizes-after','people','people-open','form','faq','faq-open','faq-all-open'].includes(scenario))document.getElementById(scenario.startsWith('sizes')?'sizes':scenario.startsWith('people')?'about':scenario.startsWith('faq')?'faq':'form').scrollIntoView();
  if(scenario.startsWith('seam-')){const next=document.getElementById(scenario.slice(5));scrollTo(0,next.getBoundingClientRect().top+scrollY-innerHeight/2)}
  if(scenario==='footer')document.getElementById('mobile-footer').scrollIntoView();
  if(scenario.startsWith('flight-')){const fraction=+scenario.split('-')[1]/100,section=document.getElementById('assemble');scrollTo(0,section.getBoundingClientRect().top+scrollY+section.getBoundingClientRect().height*fraction)}
  mobile.update();await wait(1100);mobile.update();
  document.getAnimations().filter(a=>a.effect && a.effect.getTiming().iterations !== Infinity).forEach(a=>a.finish());
  if(scenario==='menu'){document.querySelector('.m-fixed-header [aria-controls=mobile-menu]').click();await wait(700)}
  if(scenario==='sizes-after'){mobile.rotate(-1);await wait(1400)}
  if(scenario==='people-open'){document.querySelector('.m-person-front').click();await wait(800)}
  if(scenario==='faq-all-open'){document.querySelectorAll('.m-faq-question').forEach(button=>button.click());await wait(700)}
  if(scenario==='faq-open'){document.querySelector('.m-faq-question').click();await wait(700)}
  if(scenario.startsWith('faq')){document.getAnimations().filter(a=>a.effect && a.effect.getTiming().iterations !== Infinity).forEach(a=>a.finish());mobile.resizeContent();await wait(50)}
  if(query.has('report')){

   if(scenario==='open'){
     const first=document.querySelector('.m-pocket');first.click();var pocketOpened=first.classList.contains('is-open');first.click();var pocketClosed=!first.classList.contains('is-open');
   }
   const endRect=node=>{const r=node.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height}};
   const endScreens={form:endRect(document.getElementById('form')),faq:endRect(document.getElementById('faq')),formTop:endRect(document.querySelector('[data-end-top="form"]')),faqTop:endRect(document.querySelector('[data-end-top="faq"]')),button:endRect(document.querySelector('.m-form>button')),questions:endRect(document.querySelector('.m-faq')),footer:endRect(document.getElementById('mobile-footer'))};
   const flightRect=mobile.bags[1].image.getBoundingClientRect();const report={endScreens,openPose:mobile.layout.openBagPose,pocketOpened,pocketClosed,pockets:[...document.querySelectorAll(".m-pocket")].map(n=>{const r=n.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height}}),heroCTA:(()=>{const r=document.querySelector('.m-hero-cta').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})(),flight:{progress:mobile.flyProgress,centerY:flightRect.top+flightRect.height/2,centerX:flightRect.left+flightRect.width/2,sectionHeight:document.getElementById("assemble").getBoundingClientRect().height},swatches:[...document.querySelectorAll(".m-swatch")].map(n=>({width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height})),elements:[...document.querySelectorAll(".m-first-ui>.m-hero-piece,.m-open-ui>.m-hero-piece")].map(n=>({part:n.dataset.piece,x:Math.round(n.offsetLeft),y:Math.round(n.offsetTop),w:Math.round(n.offsetWidth),h:Math.round(n.offsetHeight)})),stageTransform:getComputedStyle(document.querySelector(".m-hero-stage")).transform,frameFit:getComputedStyle(document.querySelector(".m-hero-frame")).objectFit,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:innerHeight,hero:mobile.heroProgress,fly:mobile.flyProgress,scroll:scrollY,assemble:document.getElementById("assemble").getBoundingClientRect().top,sizeOpacity:document.querySelector("#sizes>.m-svg").style.opacity,labelOpacity:document.querySelector(".m-size-label").style.opacity,slots:mobile.bags.map(b=>b.slot),sequence:{loaded:mobile.frames.filter(Boolean).length,index:mobile.frameIndex,target:mobile.desiredFrame,videoElements:document.querySelectorAll("video").length,color:mobile.color,frameColor:mobile.frameColor,heroImage:document.querySelector(".m-hero-bag image").getAttribute("href"),openImage:document.querySelector(".m-open-bag image").getAttribute("href")},broken:[...document.images].filter(im=>im.complete&&!im.naturalWidth).map(im=>im.src),errors};
   if(scenario==='video'){
    report.forwardFrame=mobile.frameIndex;
    scrollTo(0,(document.querySelector('.m-hero-scroll').offsetHeight-innerHeight)*.22);mobile.update();await wait(350);mobile.update();
    report.reverseFrame=mobile.frameIndex;report.reverseTarget=mobile.desiredFrame;
    await mobile.selectColor('blue');report.colorApplied=document.querySelector('.m-hero-bag image').getAttribute('href').includes('-blue.webp');
   }
   mobile.rotate(-1);await wait(1300);report.carousel=mobile.bags.map(b=>b.slot);
   document.getElementById('form').scrollIntoView();const form=document.querySelector('.m-form');form.requestSubmit();report.invalid=form.querySelector('input').getAttribute('aria-invalid');
   const b=document.querySelector('.m-faq-question');b.click();await wait(450);report.faq=b.getAttribute('aria-expanded');report.pageHeight=document.documentElement.scrollHeight;const footer=document.getElementById("mobile-footer"),footerImage=footer.querySelector("img");report.footer={width:footer.getBoundingClientRect().width,height:footer.getBoundingClientRect().height,loaded:footerImage.complete&&footerImage.naturalWidth===393,afterContent:Math.round(footer.getBoundingClientRect().top-document.getElementById("app").getBoundingClientRect().bottom),socialLinks:[...footer.querySelectorAll(".footer-social")].map(a=>({label:a.getAttribute("aria-label"),href:a.getAttribute("href")}))};
   document.querySelector('.m-person-front').click();report.photo=document.querySelector('.m-person').classList.contains('is-open');
   const header=document.querySelector('.m-fixed-header');report.header={position:getComputedStyle(header).position,top:header.getBoundingClientRect().top,height:header.offsetHeight};
   header.querySelector('[aria-controls="mobile-menu"]').click();report.menuOpened=!document.getElementById('mobile-menu').hidden;
   document.querySelector('.m-menu-close').click();await wait(500);report.menuClosed=document.getElementById('mobile-menu').hidden;report.menu={labels:[...document.querySelectorAll(".m-menu-link")].map(n=>n.textContent),cta:document.querySelector(".m-menu-cta").textContent,overflow:document.body.style.overflow};
   if(scenario==='faq-all-open'){document.querySelectorAll('.m-faq-item.is-open .m-faq-question').forEach(button=>button.click());await wait(700);document.getAnimations().filter(a=>a.effect && a.effect.getTiming().iterations !== Infinity).forEach(a=>a.finish());mobile.resizeContent();report.collapsedFaqHeight=document.getElementById('faq').getBoundingClientRect().height}
   finish(report);
  }
 })().catch(error=>finish({errors:[error.stack,...errors]}));
})();