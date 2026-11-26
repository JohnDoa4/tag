/* Read with us: pictures of any shape, and the soft re-appearance of the cards after a filter change. */
(()=>{
  // The frame is 4:5. A picture close to that shape fills it; any other shape (a square album cover, a wide video
  // still, a tall poster) is shown whole, over a blurred copy of itself. Nothing to set by hand in the admin panel.
  document.querySelectorAll('.shelf-photo img').forEach(img=>{
    const fit=()=>{
      if(!img.naturalWidth)return;
      const r=img.naturalWidth/img.naturalHeight,box=img.parentElement,other=r<.72||r>.9;
      box.classList.toggle('is-fit',other);
      if(other)box.style.setProperty('--photo',`url("${img.currentSrc||img.src}")`);else box.style.removeProperty('--photo');
    };
    img.addEventListener('load',fit);if(img.complete)fit();
  });
  const bar=document.querySelector('.filterbar'),list=document.querySelector('.shelf');if(!bar||!list)return;
  bar.addEventListener('click',e=>{
    if(!e.target.closest('button[data-k]'))return;
    list.classList.remove('is-switched');void list.offsetWidth;list.classList.add('is-switched');
    // filtering far down the list: come back to its beginning, so the result is in view
    const top=list.closest('section').getBoundingClientRect().top,under=bar.getBoundingClientRect().bottom;
    if(top<under-1)scrollBy({top:top-under,behavior:document.documentElement.classList.contains('motion-still')?'auto':'smooth'});
  });
})();
