/* About photos: the fallback for browsers without scroll-driven animations (see "About photos" in styles-v4.css). */
(()=>{
  const box=document.querySelector('.about-photos');if(!box)return;
  if(CSS.supports('view-timeline-name','--a')&&CSS.supports('animation-range','entry 0% cover 50%'))return;
  const main=box.querySelector('.about-main'),snap=box.querySelector('.about-snap');
  const mainImg=main.querySelector('img'),snapImg=snap.querySelector('img');
  const clamp=v=>Math.max(0,Math.min(1,v));
  let queued=false;
  const draw=()=>{
    queued=false;
    if(document.documentElement.classList.contains('motion-still')){
      [mainImg,snapImg].forEach(e=>e.style.removeProperty('transform'));snap.style.removeProperty('translate');return;
    }
    const vh=innerHeight,boxTop=box.getBoundingClientRect().top;
    // positions come from layout (offsetTop), so the movement itself does not feed back into the sums
    const at=el=>({top:boxTop+el.offsetTop,h:el.offsetHeight});
    const m=at(main),s=at(snap);
    const cover=o=>clamp((vh-o.top)/(vh+o.h));
    mainImg.style.transform=`translate3d(0,${(cover(m)*2-1)*8.333}%,0) scale(${1.15-.15*cover(m)})`;
    snapImg.style.transform=`translate3d(0,${(cover(s)*2-1)*5.357}%,0)`;
    const rise=clamp((vh-s.top)/((vh+s.h)*.5)),ease=1-(1-rise)*(1-rise);
    const rem=parseFloat(getComputedStyle(document.documentElement).fontSize);
    snap.style.translate=`0 ${(1-ease)*5*rem}px`;
  };
  const ask=()=>{if(!queued){queued=true;requestAnimationFrame(draw);}};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
  draw();
})();
