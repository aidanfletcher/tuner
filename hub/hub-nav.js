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
  /* the back-to-Hub button stays hidden, and appears only while you scroll up (or swipe down on a page too short to scroll).
     It lingers for 2 seconds after you stop, long enough to tap, then fades away again. */
  const btn=document.getElementById('hubBtn');
  if(btn){
    btn.style.transition='opacity .22s ease,transform .22s ease';
    let shown=true,hideT=0;
    const set=v=>{if(v===shown)return;shown=v;btn.style.opacity=v?'':'0';btn.style.transform=v?'':'translateY(24px) scale(.85)';btn.style.pointerEvents=v?'':'none';v?btn.removeAttribute('tabindex'):btn.setAttribute('tabindex','-1')};
    const hide=()=>{clearTimeout(hideT);set(false)};
    const up=()=>{set(true);clearTimeout(hideT);hideT=setTimeout(()=>set(false),2000)};
    set(false);
    const last=new WeakMap();
    const isDoc=t=>t===document||t===document.documentElement||t===document.body;
    document.addEventListener('scroll',e=>{
      const t=e.target,k=isDoc(t)?document:t,y=isDoc(t)?(scrollY||document.documentElement.scrollTop):t.scrollTop,prev=last.has(k)?last.get(k):0;last.set(k,y);
      const dy=y-prev;if(dy>2)hide();else if(dy<-2)up();
    },{capture:true,passive:true});
    /* finger dragging down = scrolling up, also where nothing can scroll */
    let ty=null;
    addEventListener('touchstart',e=>{ty=e.touches.length===1?e.touches[0].clientY:null},{passive:true});
    addEventListener('touchmove',e=>{if(ty==null)return;const d=e.touches[0].clientY-ty;if(d>24){up();ty=e.touches[0].clientY}else if(d<-24){hide();ty=e.touches[0].clientY}},{passive:true});
    addEventListener('touchend',()=>{ty=null},{passive:true});
    addEventListener('wheel',e=>{if(e.deltaY<-2)up()},{passive:true});
    btn.addEventListener('focus',()=>{set(true);clearTimeout(hideT)});
    btn.addEventListener('blur',()=>{hideT=setTimeout(()=>set(false),1200)});
  }
})();
