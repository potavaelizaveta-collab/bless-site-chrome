(function(){
const A=p=>(window.ASSETS&&window.ASSETS[p])||p, $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
const REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches
gsap.registerPlugin(ScrollTrigger)
const Y0=1620, PAGE_H=7491, root=document.getElementById('app')
let responsiveLayout=null

/* ═══ HERO: экраны 1→2, scrub по кадрам видео ═══ */
const N=100, S1=['s1-nav','s1-picker','s1-cta','s1-script','s1-title'], S2=['s2-plus','s2-h1','s2-h2','s2-sideL','s2-sideR']
const OUT={'s1-nav':[0,-14,0],'s1-picker':[34,0,0],'s1-cta':[0,12,0],'s1-script':[0,-70,6],'s1-title':[0,-46,10]}
const scene=$('section','scene'), stage=$('div','stage'); scene.id='top'; scene.append(stage)
const lay=(id,z)=>`<img class="layer" data-l="${id}" src="${A('layers/'+id+'.svg')}" alt="" draggable="false" style="z-index:${z}">`
const hits=[['Конструктор','assemble',448,28,136,30],['Магазин','colors',628,28,92,30],['О нас','about',764,28,64,30],['Материалы','materials',872,28,120,30],['Оставить заявку','form',1219,24,189,41],['Оставить заявку','form',626,746,188,40]]
const MARKS=[[987,403,'\u041e\u0442\u0441\u0435\u043a \u0434\u043b\u044f \u0431\u043b\u0435\u0441\u043a\u0430 \u0434\u043b\u044f \u0433\u0443\u0431'],[688.5,259.5,'Карман для телефона'],[870.5,338.5,'Карман для денег'],[796.5,226.5,'Карман для ключей']]
const SW=[['Белый',546],['Синий',624],['Чёрный',700]]
stage.innerHTML=`<img class="layer" data-r="bag1" src="${A('s1-bag.webp')}" alt="" style="z-index:1"><canvas class="layer" data-r="canvas" style="z-index:2;opacity:0"></canvas><img class="layer" data-r="bag2" src="${A('s2-bag.webp')}" alt="" style="z-index:3;opacity:0;clip-path:polygon(0 0,100% 0,100% 73%,81.5% 73%,81.5% 83%,100% 83%,100% 100%,0 100%)"><img class="layer" data-r="objs" hidden src="${A('s2-objs.webp')}" alt="" style="display:none!important;z-index:3;opacity:0">`+S1.map(i=>lay(i,4)).join('')+S2.map(i=>i==='s2-plus'?`<div class="layer marks" data-l="s2-plus" style="z-index:7">${MARKS.map(([x,y,t])=>`<button class="mk" style="left:${x-11.5}px;top:${y-11.5}px" aria-label="${t}"><i></i><i class="d"></i><b></b><span class="tip">${t}</span></button>`).join('')}</div>`:lay(i,5)).join('')+
 `<div class="hits" data-r="hits">`+hits.map(([t,id,x,y,w,h])=>`<a class="hit" href="#${id}" data-go="${id}" aria-label="${t}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></a>`).join('')+`<div class="swrap" data-r="swrap">`+SW.map(([t,y])=>`<button class="sw" aria-pressed="false" aria-label="Цвет: ${t}" style="top:${y}px"></button>`).join('')+`</div></div>`
const menuLinks=[...stage.querySelectorAll('.hit')].filter(link=>link.dataset.go!=='form');
menuLinks.forEach(link=>{
  link.classList.add('menu-link');
  const word=$('span','menu-word');word.setAttribute('aria-hidden','true');
  word.style.backgroundImage=`url("${A('layers/s1-nav.svg')}")`;
  word.style.backgroundPosition=`-${parseFloat(link.style.left)}px -${parseFloat(link.style.top)}px`;
  link.append(word);
});
const h1=$('h1','',''); h1.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)'; h1.textContent='BLESS — сумка, созданная под тебя'; scene.prepend(h1)
root.append(scene)
const fit=()=>{
  if(responsiveLayout){responsiveLayout.hero();return}
  const scale=Math.min(scene.clientWidth/1440,scene.clientHeight/810);
  stage.style.transform=`scale(${scale})`;
  document.documentElement.style.setProperty('--k',innerWidth/1440)
}
fit()
const VARS=['beige','blue','black'],sws=[...stage.querySelectorAll('.sw')]
sws.forEach((b,i)=>b.onclick=()=>{sws.forEach(x=>{x.setAttribute('aria-pressed',x===b);x.classList.toggle('dim',x!==b)});setVariant(VARS[i])})

const entrance={bag:REDUCE?1:0,scale:REDUCE?1:.92,y:REDUCE?0:42};
const pointer={x:0,y:0,rx:0,ry:0};
const firstReveal=Object.fromEntries(S1.map(id=>[id,REDUCE?1:0]));
const S={ck:1,sOp1:1,cvOp:0,f:0,sOp2:0}
S1.forEach(i=>Object.assign(S,{[i+'_o']:1,[i+'_x']:0,[i+'_y']:0,[i+'_b']:0}))
S2.forEach(i=>Object.assign(S,{[i+'_o']:0,[i+'_x']:0,[i+'_y']:40,[i+'_b']:12}))
const q=s=>stage.querySelector(s), canvas=q('[data-r=canvas]'), dpr=Math.min(devicePixelRatio||1,2)
canvas.width=1440*dpr;canvas.height=810*dpr
const R={bag1:q('[data-r=bag1]'),bag2:q('[data-r=bag2]'),objs:q('[data-r=objs]'),hits:q('[data-r=hits]'),swrap:q('[data-r=swrap]'),ctx:canvas.getContext('2d'),frames:[],layers:{}}
;[...S1,...S2].forEach(i=>R.layers[i]=q(`[data-l="${i}"]`))
R.bag1.style.transformOrigin=canvas.style.transformOrigin='720px 560px'

/* — цвет сумки на первом экране: перекраска нейтрально-серых пикселей, латунь и фон не трогаем — */
let V='black',vTok=0
const ocv=document.createElement('canvas');ocv.width=1280;ocv.height=720;const oc=ocv.getContext('2d',{willReadFrequently:true})
const RAMP={blue:{c:[[6,12,30],[40,70,118],[128,160,212]],g:.85},beige:{c:[[72,60,44],[198,182,150],[242,232,210]],g:.55}}
const sm=(e0,e1,x)=>{x=(x-e0)/(e1-e0);x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
function tint(d,v){const{c,g}=RAMP[v];for(let i=0;i<d.length;i+=4){const r=d[i],gr=d[i+1],b=d[i+2],mx=Math.max(r,gr,b),mn=Math.min(r,gr,b),L=.3*r+.59*gr+.11*b
  const w=(1-sm(30,80,mx-mn))*(1-sm(150,205,L));if(w<.01)continue
  const t=Math.pow(Math.min(1,Math.max(0,(L-6)/150)),g);let p,n,k;if(t<.5){k=t*2;p=c[0];n=c[1]}else{k=(t-.5)*2;p=c[1];n=c[2]}
  d[i]=r+(p[0]+(n[0]-p[0])*k-r)*w;d[i+1]=gr+(p[1]+(n[1]-p[1])*k-gr)*w;d[i+2]=b+(p[2]+(n[2]-p[2])*k-b)*w}}
const tcache={}
async function tinted(key,v){const k=key+v;if(tcache[k])return tcache[k];const im=new Image();im.src=A(key);await im.decode()
  const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0)
  const id=x.getImageData(0,0,c.width,c.height);tint(id.data,v);x.putImageData(id,0,0)
  const blob=await new Promise(r=>c.toBlob(r,'image/webp',.92));return tcache[k]=URL.createObjectURL(blob)}
async function setVariant(v){const tok=++vTok;const u1=v==='black'?A('s1-bag.webp'):await tinted('s1-bag.webp',v),u2=v==='black'?A('s2-bag.webp'):await tinted('s2-bag.webp',v)
  if(tok!==vTok)return;V=v;R.bag1.src=u1;R.bag2.src=u2;last=-1;render()}
let last=-1
function render(){
  const hoverWeight=Math.max(0,1-S.cvOp*4)*S['s1-nav_o'];
  R.bag1.style.opacity=S.sOp1*entrance.bag;
  R.bag1.style.transform=`perspective(1200px) translate3d(${pointer.x*hoverWeight}px,${entrance.y+pointer.y*hoverWeight}px,0) rotateX(${pointer.rx*hoverWeight}deg) rotateY(${pointer.ry*hoverWeight}deg) scale(${S.ck*entrance.scale})`;
  R.bag1.style.visibility=S.sOp1<.003?'hidden':'visible'
  R.bag2.style.opacity=S.sOp2;R.bag2.style.visibility=S.sOp2<.003?'hidden':'visible';R.objs.style.opacity=S.sOp2;R.objs.style.visibility=R.bag2.style.visibility
  canvas.style.opacity=S.cvOp;canvas.style.visibility=S.cvOp<.003?'hidden':'visible';canvas.style.transform=`scale(${S.ck})`
  if(S.cvOp>=.003){let i=Math.min(N-1,Math.max(0,Math.round(S.f)));while(i>0&&!(R.frames[i].complete&&R.frames[i].naturalWidth))i--
    const im=R.frames[i];if(i!==last&&im.naturalWidth){last=i;R.ctx.setTransform(dpr,0,0,dpr,0,0);R.ctx.clearRect(0,0,1440,810)
      if(V==='black')R.ctx.drawImage(im,0,0,1440,810);else{oc.drawImage(im,0,0);const id=oc.getImageData(0,0,1280,720);tint(id.data,V);oc.putImageData(id,0,0);R.ctx.drawImage(ocv,0,0,1440,810)}}}
  for(const id in R.layers){const el=R.layers[id],reveal=firstReveal[id]??1,o=S[id+'_o']*reveal;el.style.opacity=o;el.style.visibility=o<.003?'hidden':'visible'
    el.style.transform=`translate3d(${S[id+'_x']}px,${S[id+'_y']+(id==='s1-cta'?0:(1-reveal)*26)}px,0)`;el.style.filter=S[id+'_b']>.05?`blur(${S[id+'_b'].toFixed(2)}px)`:'none'}
  R.swrap.style.opacity=S['s1-picker_o']*firstReveal['s1-picker'];R.swrap.style.transform=`translate3d(${S['s1-picker_x']}px,0,0)`;R.swrap.style.visibility=S['s1-picker_o']<.003?'hidden':'visible'
  R.hits.style.pointerEvents=S['s1-nav_o']>.4?'auto':'none';menuLinks.forEach(link=>{link.style.opacity=S['s1-nav_o']*firstReveal['s1-nav'];link.style.transform=`translate(${S["s1-nav_x"]}px,${S["s1-nav_y"]+(1-firstReveal["s1-nav"])*26}px)`;link.style.visibility=S['s1-nav_o']<.003?'hidden':'visible'})
}
for(let i=0;i<N;i++){const im=new Image();im.decoding='async';im.src=A('frames/'+String(i).padStart(3,'0')+'.webp');R.frames.push(im);im.onload=()=>{last=-1;render()}}
render()
const tl=gsap.timeline({defaults:{ease:'none'},onUpdate:render,scrollTrigger:{trigger:scene,start:'top top',end:'+=630%',pin:true,scrub:true,anticipatePin:1,invalidateOnRefresh:true}})
tl.to({},{duration:1.4},0) // 1.0 = анимация, 1.0–1.4 = пауза на втором экране
const T=(p,a,b,e='power2.inOut')=>tl.to(S,{...p,duration:b-a,ease:e},a)
T({ck:1.045},0,.2,'sine.inOut')
const out=(id,a,b)=>{const[dx,dy,bl]=OUT[id];T({[id+'_o']:0,[id+'_x']:dx,[id+'_y']:dy,[id+'_b']:bl},a,b)}
out('s1-nav',.02,.2);out('s1-picker',.04,.22);out('s1-cta',.04,.2);out('s1-script',.08,.32);out('s1-title',.1,.36)
T({cvOp:1},.05,.11,'none');T({sOp1:0},.11,.112,'none')
T({f:N-1},.1,.78,'none');T({ck:1},.2,.5,'sine.inOut')
T({sOp2:1},.76,.82,'none');T({cvOp:0},.82,.83,'none')
const IN=(id,a,b)=>T({[id+'_o']:1,[id+'_y']:0,[id+'_b']:0},a,b,'power2.out')
IN('s2-h1',.86,.94);IN('s2-h2',.88,.96);IN('s2-plus',.91,.96);IN('s2-sideL',.94,1);IN('s2-sideR',.95,1)

/* ═══ СТРАНИЦА: экраны 3–10 ═══ */
const page=$('div','page'), pst=$('div','pst'); page.append(pst); root.append(page)
const L=window.LAYERS, idx=n=>L.findIndex(l=>l.n===n)
const skip=new Set(['v0','p1','p2','p3','p4','v5','p7','p8','p10','v9','p18','p20','p21']), noFx=new Set(['v11','v17','v19','p13','p14','p15','v23','p24','p25','p26','p27','v28','v29','v30'])
const place=(e,x,y,w,h)=>{e.style.left=x+'px';e.style.top=(y-Y0)+'px';if(w)e.style.width=w+'px';if(h)e.style.height=h+'px'}
L.forEach((l,i)=>{if(skip.has(l.n))return
  const im=new Image();im.alt='';im.draggable=false;im.src=A('a/'+l.n+(l.k==='p'?'.webp':'.svg'));place(im,l.x,l.y,l.w,l.h);im.style.zIndex=i;pst.append(im)
  if(REDUCE||l.bg||noFx.has(l.n))return
  if(l.k==='p'&&!l.cut)gsap.fromTo(im,{y:-26},{y:26,ease:'none',scrollTrigger:{trigger:im,start:'top bottom',end:'bottom top',scrub:true}})
  else if(l.h<900)gsap.from(im,{opacity:0,y:40,duration:1,ease:'power3.out',scrollTrigger:{trigger:im,start:'top 88%',once:true}})})
const blk=$('div');blk.style.cssText=`position:absolute;left:-2px;width:1444px;top:${3300-Y0}px;height:${5809-3300}px;background:#000;z-index:0`;pst.append(blk)
const anchor=(id,y)=>{const a=$('div','anchor');a.id=id;a.style.top=(y-Y0)+'px';pst.append(a)}
anchor('assemble',3348);anchor('materials',5807);anchor('colors',4997);anchor('about',6617);anchor('form',7491);anchor('faq',8301)
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();const t=document.getElementById(a.dataset.go);t&&t.scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'start'})})

/* — карусель «Выбери свой размер» — */
const g=n=>L[idx(n)], zS=idx('p7'), zC=idx('p10')
const SLOT=[{...pick(g('p8')),b:.31,z:zS},{...pick(g('p10')),b:1,z:zC},{...pick(g('p7')),b:.31,z:zS}]
function pick(l){return{cx:l.x+l.w/2,cy:l.y+l.h/2-Y0,w:l.w}}
const bags=['p8','p10','p7'].map((n,i)=>{const im=new Image();im.className='bag';im.alt=['Сумка слева','Сумка в центре','Сумка справа'][i];im.src=A('a/'+n+'.webp');im.draggable=false;pst.append(im);return{im,slot:i,ratio:g(n).h/g(n).w,w:g(n).w,tf:{p8:.024,p10:.147,p7:.001}[n]}})
const SIZES=['30 × 18 × 10 см','24 × 14 × 8 см','36 × 22 × 12 см']
const labels=bags.map((b,i)=>{const d=$('div','dims',SIZES[i]);d.style.zIndex=idx('v11')+1;pst.append(d);b.lab=d;return d})
const arrow=d=>`<svg viewBox="0 0 78 8"><path d="M0 4h77M${d?'74 1l3 3-3 3':'4 1L1 4l3 3'}"/></svg>`
const mk=(cls,x,y,t,d)=>{const b=$('button','flip '+cls,`<span>${t}</span>${arrow(d)}`);b.style.cssText=`left:${x}px;top:${y-Y0}px;z-index:${idx('v11')+1}`;b.setAttribute('aria-label',d?'Следующая сумка':'Предыдущая сумка');pst.append(b);return b}
const bl=mk('l',59,4470,'листай',0), br=mk('r',1301,4470,'листай',1)
const SIZE_DURATION=1.2;
let sizeMoving=false;
function layout(animate){bags.forEach(b=>{
  const s=SLOT[b.slot],fromLeft=parseFloat(b.im.style.left)||0;
  const v={left:s.cx-b.w/2,top:s.cy-b.w*b.ratio/2,width:b.w,filter:`brightness(${s.b})`};
  if(animate&&!REDUCE){
    const direction=Math.sign(v.left-fromLeft),wrapping=Math.abs(v.left-fromLeft)>500;
    gsap.killTweensOf(b.im);
    gsap.timeline()
      .set(b.im,{zIndex:b.slot===1?zC+1:zS})
      .to(b.im,{...v,scale:b.slot===1?1:.94,duration:SIZE_DURATION,ease:'sine.inOut'},0)
      .to(b.im,{y:wrapping?40:-24,rotation:direction*(wrapping?3:-2),duration:SIZE_DURATION*.45,ease:'sine.out'},0)
      .to(b.im,{y:0,rotation:0,duration:SIZE_DURATION*.55,ease:'sine.inOut'},SIZE_DURATION*.45)
      .set(b.im,{zIndex:s.z});
  }else{
    b.im.style.zIndex=s.z;
    Object.assign(b.im.style,{left:v.left+'px',top:v.top+'px',width:v.width+'px',filter:v.filter});
    gsap.set(b.im,{scale:b.slot===1?1:.94,transformOrigin:'50% 50%'});
  }
});
  bags.forEach(b=>{
    const s=SLOT[b.slot],h=b.w*b.ratio;
    gsap.killTweensOf(b.lab);
    gsap.set(b.lab,{left:s.cx-76,top:s.cy-h/2+b.tf*h-55,opacity:0,visibility:'hidden'});
    if(b.slot===1){
      if(animate&&!REDUCE)gsap.to(b.lab,{opacity:1,visibility:'visible',delay:SIZE_DURATION,duration:.3,ease:'sine.out',overwrite:true});
      else gsap.set(b.lab,{opacity:1,visibility:'visible'});
    }
  })}
const rot=d=>{if(sizeMoving)return;sizeMoving=true;bags.forEach(b=>b.slot=(b.slot+d+3)%3);layout(true);gsap.delayedCall(REDUCE?0:SIZE_DURATION,()=>{sizeMoving=false})}
br.onclick=()=>rot(-1);bl.onclick=()=>rot(1)
bags[0].im.onclick=()=>rot(1);bags[2].im.onclick=()=>rot(-1)
layout(false)


/* — экран 4 → 5: бежевая сумка «переезжает» в центр, затем появляется остальное — */
const BT={"scale": 0.47832450078361427, "rot": -15.557126923479977, "tx": 171.5156751565454, "ty": 4268.223938966683}
// The flying image remains the central carousel item; no image crossfade.
const central=bags[1],centralLayer=g('p10');
const carrier=$('div','bag');
carrier.style.cssText=`position:absolute;left:${centralLayer.x}px;top:${centralLayer.y-Y0}px;width:${centralLayer.w}px;height:${centralLayer.h}px;z-index:${idx('bg4')+1}`;
central.im.remove();central.im=carrier;pst.append(carrier);
const bagEl=new Image();bagEl.alt='';bagEl.draggable=false;bagEl.src=A('a/bagfull.webp');
bagEl.style.cssText=`position:absolute;left:${-588-centralLayer.x}px;top:${2896-centralLayer.y}px;width:1961px;height:1766px;transform-origin:0 0;max-width:none;pointer-events:none`;
carrier.append(bagEl);
const ui=$('div');ui.style.cssText=`position:absolute;left:0;top:0;width:100%;height:0;z-index:${idx('v11')+1}`;pst.append(ui);ui.append(...labels,bl,br)
const el4=['v17','v19'].map(n=>[...pst.querySelectorAll('img')].find(e=>e.style.zIndex==idx(n))), el5=[...pst.querySelectorAll('img')].find(e=>e.style.zIndex==idx('v11'))
const trg=$('div');trg.style.cssText=`position:absolute;left:0;width:1px;top:${3348-Y0}px;height:${4187-3348}px;pointer-events:none`;pst.append(trg)
if(!REDUCE){

  const t2=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:trg,start:'top top',end:'bottom top',scrub:true,invalidateOnRefresh:true}})
  t2.to(bagEl,{x:BT.tx+588,y:BT.ty-2896,rotation:BT.rot,scale:BT.scale,duration:.86,ease:'power2.inOut'},0)
    .fromTo(el4,{opacity:1,y:0},{opacity:0,y:-36,duration:.3},.02)
    .fromTo(bags[0].im,{opacity:0,x:-140},{opacity:1,x:0,duration:.24,ease:'power2.out'},.72)
    .fromTo(bags[2].im,{opacity:0,x:140},{opacity:1,x:0,duration:.24,ease:'power2.out'},.72)
    .fromTo(el5,{opacity:0,y:34},{opacity:1,y:0,duration:.26,ease:'power2.out'},.76)
    .fromTo(ui,{opacity:0},{opacity:1,duration:.2},.82)
    .set(carrier,{zIndex:zC},.88)
  window.__bless2=t2
}else{gsap.set(bagEl,{x:BT.tx+588,y:BT.ty-2896,rotation:BT.rot,scale:BT.scale});carrier.style.zIndex=zC}

/* — отзывы — */
const CARDS=[['Алина Морозова','Студентка дизайна','Хочу сумку, в которой будет<br>удобно носить всё для учёбы.<br>Особенно не хватает карманов<br>для телефона, ключей<br>и разных мелочей',36],
 ['София Белова','Графический дизайнер','Мне нравится стиль джинсовых<br>сумок, но почти всегда внутри<br>одно большое отделение.<br>Хочется самой решить,<br>сколько карманов будет',523],
 ['Полина Сергеева','Контент-креатор','Ищу сумку, которая будет<br>сочетаться с моими образами<br>и при этом вмещать всё<br>необходимое. Классно было<br>бы самой выбрать её цвет',1010]]
const PORTRAITS=['person-alina.png','person-sofia.png','person-polina.png']
CARDS.forEach(([n,r,t,x],i)=>{
  const wrap=$('div','person-card');
  wrap.style.cssText=`left:${x}px;top:${6911-Y0}px;z-index:${idx('v30')+1}`;
  const photo=new Image();photo.className='person-photo';photo.src=A('a/'+PORTRAITS[i]);photo.alt=n;photo.draggable=false;
  const c=$('article','card',`<header><h3>${n}</h3><small>${r}</small></header><p>${t}</p>`);
  c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label',`${n}: показать фотографию`);c.setAttribute('aria-expanded','false');
  const toggle=()=>{const open=!wrap.classList.contains('is-open');pst.querySelectorAll('.person-card.is-open').forEach(el=>{el.classList.remove('is-open');el.querySelector('.card').setAttribute('aria-expanded','false')});wrap.classList.toggle('is-open',open);c.setAttribute('aria-expanded',String(open))};
  c.addEventListener('click',toggle);
  c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}if(e.key==='Escape'){wrap.classList.remove('is-open');c.setAttribute('aria-expanded','false');c.blur()}});
  wrap.append(photo,c);pst.append(wrap);
  if(!REDUCE)gsap.from(wrap,{opacity:0,y:50,duration:.9,ease:'power3.out',scrollTrigger:{trigger:wrap,start:'top 90%',once:true}})
})
/* — форма заявки — */
const form=$('form','form',`<label for="email">Твоя почта</label><input id="email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="Твояпочта@mail.ru" required><button type="submit">Хочу свою сумку</button><p class="msg" role="status" aria-live="polite"></p>`)
form.noValidate=true;form.style.cssText=`top:${8042-Y0}px;z-index:${idx('v31')+1}`;pst.append(form)
form.onsubmit=e=>{e.preventDefault();const i=form.email,m=form.querySelector('.msg'),v=i.value.trim()
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){i.setAttribute('aria-invalid','true');m.className='msg err';m.textContent='Проверь адрес почты — похоже, в нём опечатка.';i.focus();return}
  i.removeAttribute('aria-invalid');try{localStorage.setItem('bless_waitlist_email',v)}catch(_){}
  m.className='msg';m.textContent='Готово! Мы напишем, как только можно будет создать свою сумку.';form.querySelector('button').textContent='Заявка отправлена';form.querySelector('button').disabled=true;i.disabled=true}
window.mountBlessConsent(form)
form.email.oninput=()=>form.email.removeAttribute('aria-invalid')

/* — FAQ — */
const QA=[['Можно будет настроить карманы?','Да. BLESS как раз про это: карманы и отделения внутри сумки ты выбираешь сама — под свои вещи.'],
 ['Когда запуск конструктора?','BLESS готовится к запуску. Оставь почту в форме выше — мы напишем, как только конструктор откроется.'],
 ['Можно будет выбрать материал сумки?','Да, материал и цвет сумки можно будет выбирать. Полный список появится вместе с конструктором.'],
 ['Смогу ли я увидеть, как будет выглядеть моя сумка до начала её изготовления?','Да, в конструкторе ты соберёшь сумку и увидишь результат ещё до оформления заявки.']]
const faq=$('div','faq');faq.style.cssText=`top:${8785-Y0}px;z-index:${idx('v32')+1}`
const chev='<svg viewBox="0 0 36 17"><path d="M1 1l17 15L35 1"/></svg>'
QA.forEach(([qq,aa],i)=>{const it=$('div','q',`<button aria-expanded="false" aria-controls="a${i}">${qq}${chev}</button><div class="a" id="a${i}" role="region"><p>${aa}</p></div>`);faq.append(it)
  const btn=it.firstChild,pan=it.querySelector('.a')
  btn.onclick=()=>{const open=!it.classList.contains('open');it.classList.toggle('open',open);btn.setAttribute('aria-expanded',open)
    gsap.to(pan,{height:open?'auto':0,duration:REDUCE?0:.45,ease:'power2.inOut',onUpdate:size,onComplete:()=>{size();ScrollTrigger.refresh()}})}})
pst.append(faq)
// Desktop footer: retain the supplied SVG lettering and composition.
const footer=$('footer','desktop-footer');footer.setAttribute('aria-label','Контакты BLESS');
footer.innerHTML=`<img class="desktop-footer-art" src="a/footer.svg" width="1440" height="759" alt="" aria-hidden="true" draggable="false">
  <div class="footer-accessible"><h2>Контакты</h2><p>+7 (900) 000-00-00</p><h2>Социальные сети</h2><h2>Информация</h2><p>Доставка и возврат</p><p>©BLESS, 2026</p></div>
  <a class="desktop-footer-link footer-email" href="mailto:hello@bless.studio" aria-label="Написать на hello@bless.studio"></a>
  <a class="desktop-footer-link footer-about" href="#about" data-go="about" aria-label="О бренде"></a>`;
window.mountBlessFooterSocials(footer);root.after(footer)
function size(){if(responsiveLayout){responsiveLayout.page();return}const h=Math.max(PAGE_H,faq.offsetTop+faq.offsetHeight+66);pst.style.height=h+'px';page.style.height=h*(innerWidth/1440)+'px'}
function relayout(){fit();size();ScrollTrigger.refresh()}
addEventListener('resize',relayout);size()
document.querySelectorAll('.mk').forEach(m=>m.addEventListener('click',()=>{const o=m.classList.contains('open');document.querySelectorAll('.mk.open').forEach(x=>x.classList.remove('open'));if(!o)m.classList.add('open')}))

// Animate separate entrance and pointer states so scrolling keeps full control.
if(!REDUCE){
  const resetPointer=()=>gsap.to(pointer,{x:0,y:0,rx:0,ry:0,duration:.85,ease:'power3.out',overwrite:true,onUpdate:render});
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    scene.addEventListener('pointermove',e=>{
      if(S.cvOp>.01||S['s1-nav_o']<.95){resetPointer();return}
      const rect=stage.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
      const overBag=x>.23&&x<.83&&y>.16&&y<.93&&!e.target.closest('button,a');
      if(!overBag){resetPointer();return}
      const px=(x-.53)*2,py=(y-.55)*2;
      gsap.to(pointer,{x:px*18,y:0,rx:0,ry:px*4,duration:.8,ease:'power3.out',overwrite:true,onUpdate:render});
    },{passive:true});
    scene.addEventListener('pointerleave',resetPointer);
    window.addEventListener('blur',resetPointer);
  }
  const heroReady=[R.bag1,...S1.map(id=>R.layers[id])].map(im=>im.decode().catch(()=>{}));
  Promise.all(heroReady).then(()=>{
    const intro=gsap.timeline({onUpdate:render});
    intro.to(entrance,{bag:1,scale:1,y:0,duration:1.55,ease:'power3.out'},0)
      .to(firstReveal,{'s1-nav':1,duration:.7,ease:'sine.out'},.12)
      .to(firstReveal,{'s1-title':1,duration:1,ease:'power3.out'},.3)
      .to(firstReveal,{'s1-script':1,duration:1,ease:'power3.out'},.5)
      .to(firstReveal,{'s1-picker':1,'s1-cta':1,duration:.8,ease:'power2.out'},.75);
  });
}
responsiveLayout=window.mountBlessDesktopLayout({scene,stage,pst,page,L,footer,faq,form,bags,carrier,ui,trg,Y0,reduce:REDUCE,getFlight:()=>window.__bless2});
relayout();
responsiveLayout.animations();
window.__bless={S,render,tl,rot,layout:responsiveLayout,get tl2(){return window.__bless2}}
})()
