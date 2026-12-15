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
  const mobile=window.__blessMobile;
  if(scenario.startsWith('color-')){
    const color=scenario.split('-')[1];
    document.querySelectorAll('.m-swatch')[['beige','blue','black'].indexOf(color)].click();
    for(let i=0;i<80&&mobile.color!==color;i++)await wait(25);
    if(scenario.endsWith('-video')){scrollTo(0,(document.querySelector('.m-hero-scroll').offsetHeight-innerHeight)*.45);mobile.update()}
  }
  if(scenario==='video'||scenario==='open')scrollTo(0,(document.querySelector('.m-hero-scroll').offsetHeight-innerHeight)*(scenario==='video'?.45:.99));
  else if(['sizes','sizes-after','people','people-open','form','faq','faq-open'].includes(scenario))document.getElementById(scenario.startsWith('sizes')?'sizes':scenario.startsWith('people')?'about':scenario.startsWith('faq')?'faq':'form').scrollIntoView();
  if(scenario==='footer')document.getElementById('mobile-footer').scrollIntoView();
  mobile.update();await wait(1100);mobile.update();
  if(scenario==='sizes-after'){mobile.rotate(-1);await wait(1400)}
  if(scenario==='people-open'){document.querySelector('.m-person-front').click();await wait(800)}
  if(scenario==='faq-open'){document.querySelector('.m-faq-question').click();await wait(700)}
  if(query.has('report')){

   const report={elements:[...document.querySelectorAll(".m-first-ui>.m-hero-piece,.m-open-ui>.m-hero-piece")].map(n=>({part:n.dataset.piece,x:Math.round(n.offsetLeft),y:Math.round(n.offsetTop),w:Math.round(n.offsetWidth),h:Math.round(n.offsetHeight)})),stageTransform:getComputedStyle(document.querySelector(".m-hero-stage")).transform,frameFit:getComputedStyle(document.querySelector(".m-hero-frame")).objectFit,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:innerHeight,hero:mobile.heroProgress,fly:mobile.flyProgress,scroll:scrollY,assemble:document.getElementById("assemble").getBoundingClientRect().top,sizeOpacity:document.querySelector("#sizes>.m-svg").style.opacity,labelOpacity:document.querySelector(".m-size-label").style.opacity,slots:mobile.bags.map(b=>b.slot),sequence:{loaded:mobile.frames.filter(Boolean).length,index:mobile.frameIndex,target:mobile.desiredFrame,videoElements:document.querySelectorAll("video").length,color:mobile.color,frameColor:mobile.frameColor,heroImage:document.querySelector(".m-hero-bag image").getAttribute("href"),openImage:document.querySelector(".m-open-bag image").getAttribute("href")},broken:[...document.images].filter(im=>im.complete&&!im.naturalWidth).map(im=>im.src),errors};
   if(scenario==='video'){
    report.forwardFrame=mobile.frameIndex;
    scrollTo(0,(document.querySelector('.m-hero-scroll').offsetHeight-innerHeight)*.22);mobile.update();await wait(350);mobile.update();
    report.reverseFrame=mobile.frameIndex;report.reverseTarget=mobile.desiredFrame;
    await mobile.selectColor('blue');report.colorApplied=document.querySelector('.m-hero-bag image').getAttribute('href').includes('-blue.webp');
   }
   mobile.rotate(-1);await wait(1300);report.carousel=mobile.bags.map(b=>b.slot);
   document.getElementById('form').scrollIntoView();const form=document.querySelector('.m-form');form.requestSubmit();report.invalid=form.querySelector('input').getAttribute('aria-invalid');
   const b=document.querySelector('.m-faq-question');b.click();await wait(450);report.faq=b.getAttribute('aria-expanded');report.pageHeight=document.documentElement.scrollHeight;const footer=document.getElementById("mobile-footer"),footerImage=footer.querySelector("img");report.footer={width:footer.getBoundingClientRect().width,height:footer.getBoundingClientRect().height,loaded:footerImage.complete&&footerImage.naturalWidth===393,afterContent:Math.round(footer.getBoundingClientRect().top-document.getElementById("app").getBoundingClientRect().bottom),socialLinks:footer.querySelectorAll("a[href^=https]").length};
   document.querySelector('.m-person-front').click();report.photo=document.querySelector('.m-person').classList.contains('is-open');
   finish(report);
  }
 })().catch(error=>finish({errors:[error.stack,...errors]}));
})();