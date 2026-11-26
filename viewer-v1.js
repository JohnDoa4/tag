/*
  Photo viewer, one for the site (<dialog id="lightbox">): home "Around the table" and the team on About (phones).
  Any button with data-view opens it. The picture is the one in the button's item (its parent); the caption is the
  item's <figcaption>, or else its name (h3) with the line under it (p). Arrows, keys and swipes step through all items.
  data-view="phone": the viewer belongs to phones only and closes if the screen grows wider.
*/
(()=>{
  const lb=document.querySelector('#lightbox'),btns=[...document.querySelectorAll('[data-view]')];
  if(!lb||!btns.length)return;
  const lbImg=lb.querySelector('.lightbox-figure img'),lbCap=lb.querySelector('figcaption');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width:700px)');
  const forced=!/[?&]motion=system/.test(location.search);
  const still=()=>reduce.matches&&!forced;
  let source=null,closing=false,index=0;
  const fitDelta=(from,to)=>({x:from.left+from.width/2-(to.left+to.width/2),y:from.top+from.height/2-(to.top+to.height/2),s:from.width/to.width});
  const caption=item=>{
    const fig=item.querySelector('figcaption');
    if(fig){lbCap.textContent=fig.textContent;return;}
    const name=item.querySelector('h3'),line=item.querySelector('p'),small=document.createElement('small');
    lbCap.textContent=name?name.textContent:'';
    if(line){small.textContent=line.textContent;lbCap.append(small);}
  };
  const set=i=>{
    const item=btns[i].parentElement,img=item.querySelector('img');index=i;source=img;
    lbImg.style.setProperty('--ratio',img.dataset.ratio||img.naturalWidth/img.naturalHeight||1.5);
    lbImg.src=img.currentSrc||img.src;lbImg.alt=img.alt;
    caption(item);
  };
  btns.forEach((btn,i)=>btn.addEventListener('click',()=>{
    if(btn.dataset.view==='phone'&&!phone.matches)return;
    set(i);lb.showModal();closing=false;
    if(still())return;
    const d=fitDelta(source.getBoundingClientRect(),lbImg.getBoundingClientRect());
    lb.animate([{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'});
    lbImg.animate([{transform:`translate(${d.x}px,${d.y}px) scale(${d.s})`},{transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.75,.2,1)'});
  }));
  // previous / next, looping through the whole set
  const step=dir=>{
    if(closing||!lb.open)return;
    set((index+dir+btns.length)%btns.length);
    if(!still())lbImg.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'});
  };
  lb.querySelector('.lightbox-prev').addEventListener('click',()=>step(-1));
  lb.querySelector('.lightbox-next').addEventListener('click',()=>step(1));
  lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}else if(e.key==='ArrowRight'){e.preventDefault();step(1);}});
  let swipeX=null;
  lb.addEventListener('touchstart',e=>{swipeX=e.touches.length===1?e.touches[0].clientX:null;},{passive:true});
  lb.addEventListener('touchend',e=>{if(swipeX===null)return;const dx=e.changedTouches[0].clientX-swipeX;swipeX=null;if(Math.abs(dx)>50)step(dx<0?1:-1);});
  const shut=()=>{lb.close();lb.getAnimations().forEach(a=>a.cancel());lbImg.getAnimations().forEach(a=>a.cancel());};
  function close(){
    if(closing||!lb.open)return;closing=true;
    if(still()||!source){lb.close();return;}
    const d=fitDelta(source.getBoundingClientRect(),lbImg.getBoundingClientRect());
    lb.animate([{opacity:1},{opacity:0}],{duration:220,easing:'ease-in',fill:'forwards'});
    lbImg.animate([{transform:'none'},{transform:`translate(${d.x}px,${d.y}px) scale(${d.s})`}],{duration:260,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).finished.then(shut).catch(()=>lb.close());
  }
  lb.querySelector('.lightbox-close').addEventListener('click',close);
  lb.addEventListener('cancel',e=>{e.preventDefault();close();});
  lb.addEventListener('click',e=>{if(e.target===lb||e.target.classList.contains('lightbox-figure'))close();});
  phone.addEventListener('change',()=>{if(!phone.matches&&lb.open&&btns[index].dataset.view==='phone')shut();});
})();
