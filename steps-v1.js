/* Three arches in "Three small steps": each drifts vertically at its own speed while the section scrolls past.
   The drift is clamped so an arch never slides under the torn paper edges at the top and bottom of the section. */
(()=>{
  const sec=document.querySelector('.how-steps'),arches=[...document.querySelectorAll('.how-arch')];
  if(!sec||!arches.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const edge=sec.querySelector('.how-steps-edge'),narrow=matchMedia('(max-width:900px)');
  const paint=()=>{
    const r=sec.getBoundingClientRect(),vh=innerHeight;
    if(r.bottom<-200||r.top>vh+200)return;
    const p=(r.top+r.height/2)-vh/2; // px the section centre is below the screen centre
    const eh=(edge?edge.getBoundingClientRect().height:0)+8;
    arches.forEach(a=>{
      const cur=parseFloat(a.style.getPropertyValue('--py'))||0;
      const ar=a.getBoundingClientRect();
      const top=ar.top-cur-r.top,bottom=r.bottom-(ar.bottom-cur); // arch position without its own drift
      let y=p*parseFloat(a.dataset.speed||0);
      y=Math.max(eh-top,Math.min(y,bottom-eh));
      if(narrow.matches){ // single column: the pictures sit under the text, so keep them close to their own frame (20px of play)
        const wr=a.parentElement.getBoundingClientRect(),aTop=ar.top-cur,aBottom=ar.bottom-cur;
        y=Math.max(wr.top-20-aTop,Math.min(y*.5,wr.bottom+20-aBottom));
      }
      a.style.setProperty('--py',y.toFixed(1)+'px');
    });
  };
  addEventListener('scroll',paint,{passive:true});addEventListener('resize',paint);paint();
})();
