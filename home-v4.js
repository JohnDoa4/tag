(()=>{
  const toggle=document.querySelector('.menu-button'),nav=document.querySelector('#navigation');
  toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
  const more=document.querySelector('.header-more');
  // Smart header: hides while scrolling down, comes back on any upward scroll, stays while a menu is open or focused.
  const siteHeader=document.querySelector('.header');
  let lastScroll=window.scrollY;
  const holdHeader=()=>nav.classList.contains('open')||(more&&more.open)||!!siteHeader.querySelector(':focus-visible');
  function updateHeader(){
    const y=Math.max(0,window.scrollY),dy=y-lastScroll;
    if(y<=siteHeader.offsetHeight||holdHeader()){siteHeader.classList.remove('is-hidden');lastScroll=y;return;}
    if(Math.abs(dy)<5)return;
    siteHeader.classList.toggle('is-hidden',dy>0);
    lastScroll=y;
  }
  window.addEventListener('scroll',updateHeader,{passive:true});
  siteHeader.addEventListener('focusin',()=>siteHeader.classList.remove('is-hidden'));

  document.addEventListener('keydown',e=>{if(e.key==='Escape'){more.open=false;nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}});
  document.addEventListener('click',e=>{if(!more.contains(e.target))more.open=false;});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');more.open=false;toggle.setAttribute('aria-expanded','false');}));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  // Design preview: motion is ON by default, even if the OS asks for reduced motion. Add ?motion=system to honour the OS setting.
  const forced=!/[?&]motion=system/.test(location.search);
  const still=()=>reduce.matches&&!forced;
  const put=(el,prop,value)=>el.style.setProperty(prop,value,'important');
  const clamp=value=>Math.max(0,Math.min(1,value));
  const ease=value=>{const t=clamp(value);return t*t*(3-2*t);};
  let queued=false;
  // Seminar photos rise from below as they scroll into view, settle in their places, then scroll with the page.
  const flies=[...document.querySelectorAll('.moments figure')].map(el=>({el,ty:0}));
  function flyIn(){
    const vh=window.innerHeight;
    flies.forEach(f=>{
      if(still()){f.el.style.removeProperty('transform');f.ty=0;return;}
      const top=f.el.getBoundingClientRect().top-f.ty;
      // phones: a short rise (within the 40px below the group, so no photo is cut off by the next block) that ends sooner
      const phone=window.innerWidth<=700;
      const e=ease((vh*.98-top)/(vh*(phone?.25:.5)));
      const ty=(1-e)*(phone?40:vh*.3);
      f.ty=ty;
      f.el.style.transform=e>=1?'':`translate3d(0,${ty}px,0)`;
      if(e>=1)f.ty=0;
    });
  }
  function draw(){
    queued=false;
    flyIn();
  }
  function requestDraw(){if(!queued){queued=true;requestAnimationFrame(draw);}}
  window.addEventListener('scroll',requestDraw,{passive:true});
  window.addEventListener('resize',requestDraw);
  window.addEventListener('load',requestDraw,{once:true});
  reduce.addEventListener('change',requestDraw);
  if(document.fonts)document.fonts.ready.then(requestDraw);
  draw();
  // About: the photo changes every 3 seconds with a quick cross-fade (loops through the set).
  document.querySelectorAll('[data-slideshow]').forEach(box=>{
    const slides=[...box.querySelectorAll('img')];let index=0,timer=null;
    const show=next=>{
      slides[index].classList.remove('is-active');slides[index].setAttribute('aria-hidden','true');
      index=next;slides[index].classList.add('is-active');slides[index].removeAttribute('aria-hidden');
    };
    const step=()=>{
      const next=(index+1)%slides.length,img=slides[next];
      img.loading='eager';
      if(img.complete)show(next);else img.addEventListener('load',()=>show(next),{once:true});
    };
    const start=()=>{if(!timer&&!still())timer=setInterval(step,3000);};
    const stop=()=>{clearInterval(timer);timer=null;};
    if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?start():stop())).observe(box);else start();
    document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  });
  const details={
    'login-preview':['Log in','Sign in to see your bookings, upcoming gatherings and recommendations.'],
    'product-mug':['Akademi mug','An ivory ceramic mug with the Akademi mark.'],
    'product-tshirt':['Akademi T-shirt','An ivory cotton T-shirt with the Akademi mark.'],
    'product-calendar':['The Akademi calendar','An illustrated calendar created for the Akademi.'],
    'product-notebook':['Akademi notebook','A sage notebook for thoughts, sketches and reading notes.'],
    'product-tote':['Akademi tote bag','A natural cotton tote with the Akademi mark.'],
    lamp:['An evening in colour','Paint a fabric lampshade together. 7 November at 15:00, approximately three hours.'],
    reading:['One book, many stories','Read at home and meet to talk about the things a book leaves with us.'],
    training:['A closer look at human experience','An introduction to the traces of trauma.'],
    'book-course':['Reading slowly','Six evenings with short novels, joining the same group throughout.'],
    'clay-course':['Thinking with our hands','A four-meeting ceramics course: getting to know the material, shaping it and making together.'],
    therapy:['About psychotherapy','An informational introduction to psychotherapy. This page does not accept appointments or payments.'],
    recommendation:['The Stranger · Albert Camus','A book recommendation, opening up questions about belonging, alienation and the search for meaning.'],
    film:['Eternal Sunshine of the Spotless Mind · Michel Gondry','A film recommendation: a conversation about memory, relationships and the things we choose to keep.'],
    slow:['Making room for slow reading','Take time to reread a sentence, make a note and talk about what stayed with you, without needing to finish every book.']
  };
  const dialog=document.querySelector('#detail-dialog');document.querySelectorAll('[data-detail]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();if(button.dataset.href){location.href=button.dataset.href;return;}const item=details[button.dataset.detail];const tt=window.TGA_t||(s=>s);document.querySelector('#dialog-title').textContent=tt(item[0]);document.querySelector('#dialog-description').textContent=tt(item[1]);dialog.showModal();}));
  dialog.querySelectorAll('.dialog-close,.dialog-done').forEach(b=>b.addEventListener('click',()=>dialog.close()));dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  document.querySelector('#newsletter-form').addEventListener('submit',e=>{e.preventDefault();document.querySelector('#form-status').textContent=(window.TGA_t||(s=>s))('Thank you!');e.target.reset();});
})();
