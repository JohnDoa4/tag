/*
  Photo hero shared by the home page and the calendar (styles: "photo hero" rules in styles-v4.css).
  - load intro: photo (fade + zoom-out) -> header -> text, once the pictures and fonts are ready
  - parallax and turning flare (CSS where the browser can, this script otherwise)
  - .hero-fold (calendar): full screen first, then it folds so the content below shows
  Motion is on by default; add ?motion=system to honour the OS "reduce motion" setting.
*/
(()=>{
  const hero=document.querySelector('.home-hero');if(!hero)return;
  const bg=hero.querySelector('.home-hero-bg'),flare=hero.querySelector('.home-hero-flare');
  // back button: return to the page the visitor came from; the link itself is the fallback
  const back=hero.querySelector('[data-back]');
  if(back)back.addEventListener('click',e=>{if(document.referrer.startsWith(location.origin+'/')&&history.length>1){e.preventDefault();history.back();}});
  const root=document.documentElement;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const forced=!/[?&]motion=system/.test(location.search);
  const still=()=>reduce.matches&&!forced;
  const markStill=()=>root.classList.toggle('motion-still',still());
  markStill();

  // Fold (only where the hero asks for it): after the intro, or at once if the visitor scrolls first.
  let folded=false,foldTimer=0;
  const fold=()=>{if(folded)return;folded=true;clearTimeout(foldTimer);if(hero.classList.contains('hero-fold'))hero.classList.add('is-compact');};
  const foldIn=ms=>{clearTimeout(foldTimer);if(!folded)foldTimer=setTimeout(fold,ms);};
  addEventListener('scroll',()=>{if(scrollY>40)fold();},{passive:true});

  // Load intro: wait for the hero pictures and fonts (2.5 s at most), then let CSS play it.
  if(root.classList.contains('intro')){
    foldIn(4800); // safety net
    // the pictures are CSS backgrounds, so load the same files here to know when they are ready
    const load=el=>{const url=(getComputedStyle(el).backgroundImage.match(/url\("(.+)"\)/)||[])[1];if(!url)return Promise.resolve();const img=new Image();img.src=url;return img.decode().catch(()=>{});};
    const ready=Promise.all([bg,flare].filter(Boolean).map(load).concat(document.fonts?document.fonts.ready:[]));
    Promise.race([ready,new Promise(done=>setTimeout(done,2500))]).then(()=>{
      if(!root.classList.contains('intro')){fold();return;}
      // a reload that restores a scrolled position shows the page at once
      if(window.scrollY>50){root.classList.remove('intro');fold();return;}
      root.classList.replace('intro','intro-run');
      foldIn(1850); // the text has arrived at 1.7 s
      setTimeout(()=>root.classList.remove('intro-run'),2000);
    });
  }else fold();

  // Where the browser can link animations to scrolling, CSS moves the layers and the code below stays out of the way.
  if(CSS.supports('view-timeline-name','--hero')&&CSS.supports('animation-range','exit-crossing 0% exit-crossing 100%')){
    reduce.addEventListener('change',markStill);return;
  }
  const LAG=.7,TURN=90; // keep in step with the home-hero keyframes in styles-v4.css
  let queued=false;
  const draw=()=>{
    queued=false;
    if(still()){bg.style.removeProperty('transform');if(flare)flare.style.removeProperty('transform');return;}
    const height=hero.offsetHeight,y=Math.max(0,Math.min(height,window.scrollY-hero.offsetTop));
    bg.style.transform=`translate3d(0,${y*LAG}px,0)`;
    if(flare)flare.style.transform=`translate(-50%,-50%) rotate(${height?TURN*y/height:0}deg)`;
  };
  const ask=()=>{if(!queued){queued=true;requestAnimationFrame(draw);}};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
  reduce.addEventListener('change',()=>{markStill();ask();});
  draw();
})();
