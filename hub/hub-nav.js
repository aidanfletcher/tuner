/* Hub navigation helper, shared by every page in the Hub:
   - a quick dark fade when you tap between apps, so the switch feels instant
   - quietly preloads the other apps once this page is idle, so the next one opens from cache */
(()=>{
  const PAGES=['index.html','habits.html','songbook.html','wardrobe.html','mall.html','books.html'];
  const here=location.pathname.split('/').pop()||'index.html';
  const veil=document.createElement('div');
  veil.setAttribute('aria-hidden','true');
  veil.style.cssText='position:fixed;inset:0;background:#120e24;z-index:2147483646;pointer-events:none;opacity:0;transition:opacity .11s ease-out';
  document.documentElement.appendChild(veil);
  document.addEventListener('click',e=>{
    const a=e.target.closest&&e.target.closest('a[href]');
    if(!a||a.target==='_blank'||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey)return;
    const h=a.getAttribute('href');if(!PAGES.includes(h)||h===here)return;
    e.preventDefault();veil.style.opacity='1';setTimeout(()=>{location.href=h},100);
  });
  addEventListener('pageshow',()=>{veil.style.opacity='0'});
  const warm=()=>PAGES.filter(p=>p!==here).forEach((p,i)=>setTimeout(()=>{
    const l=document.createElement('link');l.rel='prefetch';l.href=p;document.head.appendChild(l);
    fetch(p,{credentials:'same-origin'}).catch(()=>{});
  },i*250));
  /* the Hub's background, so coming back to the ring never shows a blank wall */
  if(here!=='index.html'){const im=new Image();im.decoding='async';setTimeout(()=>{im.src='bg.webp'},600)}
  (window.requestIdleCallback||(f=>setTimeout(f,1200)))(warm,{timeout:2500});
  /* the back-to-Hub button slides away while you scroll down and comes back when you scroll up.
     It also shows at the very top of a page, and on pages too short to scroll, so it can always be reached. */
  const btn=document.getElementById('hubBtn');
  if(btn){
    btn.style.transition='opacity .22s ease,transform .22s ease';
    let shown=true;
    const set=v=>{if(v===shown)return;shown=v;btn.style.opacity=v?'':'0';btn.style.transform=v?'':'translateY(24px) scale(.85)';btn.style.pointerEvents=v?'':'none';v?btn.removeAttribute('tabindex'):btn.setAttribute('tabindex','-1')};
    const last=new WeakMap();
    const top=t=>t===document||t===document.documentElement||t===document.body?(scrollY||document.documentElement.scrollTop):t.scrollTop;
    document.addEventListener('scroll',e=>{
      const t=e.target,y=top(t),k=t===document.body||t===document.documentElement?document:t,prev=last.has(k)?last.get(k):0;last.set(k,y);
      if(y<=8){set(true);return}
      const dy=y-prev;if(dy>4)set(false);else if(dy<-4)set(true);
    },{capture:true,passive:true});
    btn.addEventListener('focus',()=>set(true));
  }
})();
