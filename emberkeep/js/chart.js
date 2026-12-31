// chart.js: the fogged hex chart, what lives on it, and the Hush that eats it.
'use strict';
const MW=9,MH=15,HXW=28,HXH=24;
const hexNear=(x,y)=>{const o=y&1;return[[x-1,y],[x+1,y],[x-1+o,y-1],[x+o,y-1],[x-1+o,y+1],[x+o,y+1]].filter(([a,b])=>a>=0&&a<MW&&b>=0&&b<MH)};
const hexDist=(ax,ay,bx,by)=>{const q=(x,y)=>x-(y-(y&1))/2,dq=q(ax,ay)-q(bx,by),dr=ay-by;return(Math.abs(dq)+Math.abs(dr)+Math.abs(dq+dr))/2};
const mapCell=(x,y)=>G.map.c[y*MW+x],hushRow=()=>MH+2-G.hush;
function newMap(reg){const c=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const n=fbm(x*.42+reg*17+G.run%97,y*.42,reg+3),k=hash(x,y,reg+G.run%991);c.push({t:n>.6?'c':n<.33&&k<.6?'s':k>.93?'u':'o',v:0})}
 const M={c,x:4,y:MH-1,moves:0},at=(x,y)=>c[y*MW+x],put=(k,y0,y1,ex={},n=0)=>{for(let i=0;i<60;i++){const x=ri(0,MW-1),y=ri(y0,y1),q=at(x,y);if(q.s||hexDist(x,y,4,MH-1)<2||(i<40&&hexNear(x,y).some(([a,b])=>at(a,b).s)))continue;q.s={k,...ex};if(q.t==='s')q.t='o';return q}};
 at(4,MH-1).t='o';at(4,0).s={k:'gate'};at(4,0).t='o';for(const[x,y]of hexNear(4,MH-1))at(x,y).t='o';
 put('rescue',MH-4,MH-3);put('rock',MH-4,MH-3);put('fight',MH-4,MH-3);
 const W=WONDK.filter(w=>!G.wonders.includes(w)).sort(()=>Math.random()-.5);put('wonder',3,6,{w:W[0]});put('wonder',7,11,{w:W[1]});
 put('shop',9,12,{sh:pick(['smith','hire','odd'])});put('haven',7,10);put('shop',4,7,{sh:pick(['smith','hire','odd','bazaar'])});put('haven',2,5);put('rescue',3,8);put('nest',2,5);put('nest',6,9);for(let i=0;i<3;i++){put('ruin',1+i*4,4+i*4);put('rock',1+i*3,4+i*3)}for(let i=0;i<6;i++)put('fight',1+i*2,3+i*2);for(let i=0;i<6;i++)put('event',1+i*2,3+i*2);
 at(4,0).v=1;return M}
const sightRange=()=>1+best('star')+(staffed('star')?1:0);
const siteName=s=>s.k==='wonder'?WONDERS[s.w].n:s.sh?SHOPS[s.sh].n:SITES[s.k].n,siteText=s=>s.k==='wonder'?WONDERS[s.w].d:s.sh?`A trading ship, selling ${shopOf(s).c.map(c=>COUNTERS[c].d).join(', and ')}.`:SITES[s.k].d;
function reveal(){const M=G.map,r=sightRange(),fresh=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const d=hexDist(x,y,M.x,M.y);if(d>r)continue;if(d>1&&hexNear(x,y).filter(([a,b])=>hexDist(a,b,M.x,M.y)<d).every(([a,b])=>mapCell(a,b).t==='c'))continue;const c=mapCell(x,y);if(!c.v){c.v=1;fresh.push(c);G.stat.hexes++}}
 for(const c of fresh)if(c.s&&c.s.k==='wonder'){addInsight(8);HOOK.toast(`You have sighted ${WONDERS[c.s.w].n}. +8 insight`,'star')}}
function revealSites(n){const a=G.map.c.filter((c,i)=>c.s&&!c.v&&(i/MW|0)<hushRow());for(let i=0;i<n&&a.length;i++)a.splice(Math.random()*a.length|0,1)[0].v=1}
const canMove=(x,y)=>hexNear(G.map.x,G.map.y).some(([a,b])=>a===x&&b===y)&&(y<hushRow()||y<=G.map.y); // you can always flee, only never backwards
const shakeOff=()=>{G.hits=(G.hits||0)+1;G.hush=Math.min(G.hush,MH-.6-G.map.y);G.cd=3}; // after a raid the Hush falls a couple of rows behind
const threat=()=>[0,5.2,10.1,14.6,18.4][G.region]+(1-G.map.y/(MH-1))*3.2+(G.mode==='gentle'&&!G.region?-.8:0)+(G.plus||0)*8;
// The move itself. Returns what happened so the screen can react.
function arrive(x,y){const M=G.map,c=mapCell(x,y);M.x=x;M.y=y;M.moves++;reveal();
 if(c.t==='s'&&!c.done){c.done=1;const q=pick(G.crew);q.hp=Math.max(1,q.hp-ri(4,7));give({lumen:3});HOOK.toast(`Lightning finds ${q.name}, and leaves 3 lumen behind`,'storm')}
 if(y>=hushRow()-.2&&!G.cd){G.cd=3;return{k:'raid'}}
 if(c.s&&!c.s.done)return{k:'site',s:c.s};
 if(!c.s&&!c.been&&Math.random()<.07){c.been=1;return{k:'site',s:{k:'event',roam:1}}}c.been=1;return null}
function takeEvent(){const left=EVENTS.filter(e=>!G.evs.includes(e.id));if(!left.length)G.evs=[];const e=pick(left.length?left:EVENTS);G.evs.push(e.id);return e}
// ---- shops: s.sh says which kind. Stock is rolled once, on the first visit
const shopOf=s=>SHOPS[s.sh||'haven'],worth=i=>{const m=itemCost(i);return Math.round(Object.keys(m).reduce((n,k)=>n+m[k]*WORTH[k],0)*1.5+ITEMS[i].w*.8)};
const price=o=>Math.max(1,Math.round(o.p*(has('commons')?.75:1))),sellFor=i=>Math.max(1,Math.floor(worth(i)*.4));
const LOTS={food:12,stone:12,ore:8,lumen:5,gloam:2},lotFor=k=>Math.floor(LOTS[k]*WORTH[k]*.45); // what they give you for a crate
function shopStock(s){if(s.stock)return s.stock;const k0=newCrew('Tinker',1);s.who={id:k0.id,look:k0.look};const r=G.region,C=shopOf(s).c,L=s.stock=[],rich=s.sh==='bazaar'||!s.sh?0:1,add=(c,k,p,n,x={})=>{if(C.includes(c))L.push({c,k,p:Math.round(p*rnd(.9,1.12)),n,...x})},some=(a,n)=>[...a].sort(()=>Math.random()-.5).slice(0,n),kind=k=>Object.keys(ITEMS).filter(i=>ITEMS[i].k===k);
 for(const[k,q]of[['food',14],['stone',16],['ore',10],['lumen',6]])add('supply','res',q*WORTH[k],3,{id:k,q});
 for(const i of some(kind('use'),C.includes('arms')?1:2))add('supply','item',worth(i)+2,2,{id:i});add('supply','heal',10+G.crew.length*1.5,1);add('supply','ember',38+r*8,1);
 for(const t of new Set([Math.max(1,Math.min(3,r)),Math.min(3,r+1)]))add('arms','wep',[0,28,60,104][t],1+rich,{t});for(const i of some(kind('charm'),2+rich*2))add('arms','item',worth(i)+4,1,{id:i});for(const i of some(kind('use'),1+rich))add('arms','item',worth(i)+2,2,{id:i});
 for(let i=0;i<2+rich*2;i++)if(C.includes('folk')){let c;do c=newCrew(null,avgLv()+ri(-1,2));while(L.some(o=>o.who?.name===c.name));if(canPromote(c)&&Math.random()<.35)promote(c,pick(Object.keys(CLASSES[c.cls].up)));c.wt=Math.min(3,Math.max(0,r-ri(0,2)));c.hp=maxHp(c);relook(c);add('folk','folk',14+c.lv*3+c.mg*5+c.wt*9+(c.adv?12:0),1,{who:c})}
 for(const i of some(Object.keys(ITEMS).filter(i=>!G.know[i]),1+rich))add('curio','rec',9+ITEMS[i].w*.6,1,{id:i});for(const t of some(STATS,1+rich))add('curio','tonic',34+r*3,1,{id:t});
 add('curio','map',13,1);add('curio','book',15+r*3,2,{q:18+r*7});add('curio','feast',14,1);add('curio','works',42+r*8,1);add('curio','lesson',32+r*3,1,{id:pick(Object.keys(LESSON))});
 return L}
function takeWonder(w){G.wonders.push(w);G.crew.forEach(c=>c.hp=Math.min(maxHp(c),c.hp))}
function nextRegion(){G.region++;G.hush=G.hits=0;G.cd=0;G.map=newMap(G.region);G.ember=Math.min(5,G.ember+1);graft(2+(has('deeproots')?1:0));reveal()}
// ---- drawing
const hexXY=(x,y,ox,oy)=>[ox+x*HXW+(y&1?HXW/2:0)+HXW/2,oy+y*HXH+16];
function siteSprite(s,reg){const k=s.k+(s.w||'')+(s.sh||'')+reg+(s.done?'d':'');return once('ss'+k,()=>{const b=new Buf(30,32);b.ox=15;b.oy=22;const R=REG[reg],isl=(w,top)=>{b.poly([[-w,0],[w,0],[w*.6,4],[w*.2,8],[-w*.3,6.5],[-w*.7,3]],R.rock,(x,y)=>.5-y*.03+(hash(x*2,y*2)-.5)*.3,0);b.poly([[-w,-1.5],[w,-1.5],[w,1.2],[-w,1.2]],top||R.top,.68,1)};
 const K=s.k;
 if(K==='fight'){isl(9,'purple');b.poly([[-5,-1],[-3,-10],[0,-1]],'void',.4,3);b.poly([[0,-1],[4,-13],[6,-1]],'void',.5,2);b.px(3,-6,'voidlit',5);b.px(-3,-5,'voidlit',5)}
 if(K==='nest'){isl(11,'purple');for(const[x,h]of[[-7,9],[-2,17],[4,13],[8,7]])b.poly([[x-3,-1],[x,-h],[x+2.5,-1]],'void',(X)=>.62-(X-x)*.08,2);b.ball(0,-6,2.4,'voidlit',5,{b:.2})}
 if(K==='rescue'){isl(9);b.cap(-3,-1,1,2,-3,1,'wood',3);b.cap(3,-1,1,-2,-3,1,'wood',3);b.poly([[-3,-3],[0,-11],[3,-3]],'ember',(x,y)=>.95+(y+3)*.05,4);b.cap(0,-12,2,3,-18,1.2,'white',1)}
 if(K==='event'){isl(9);b.cap(-3,-11,1.4,0,-14,1.4,'gold',4,{b:.1});b.cap(0,-14,1.4,3,-11,1.4,'gold',4,{same:1,b:.1});b.cap(3,-11,1.4,0,-7,1.4,'gold',4,{same:1,b:.1});b.ball(0,-3.5,1.4,'gold',4,{b:.1})}
 if(K==='haven'){isl(12);house(b,-10,-1,8,6,'cream','red',2,{door:0,win:[[2,5]]});house(b,1,-1,8,7,'cream','blue',3,{door:0,win:[[2,5]]});tower(b,-3,-1,5,12,'stone','red',1,{n:0})}
 if(K==='shop'){const[p,q]=SHOPS[s.sh].a,big=s.sh==='bazaar'?1.25:1;for(const x of[-5,-2,2,5])b.cap(x*.8,1,.35,x*big,-8,.35,'wood',1);b.ell(0,-13,9*big,6.6,p,3,{tex:(x)=>Math.abs(Math.floor((x+30)/3.2))%2?.24:-.06});for(const x of[-6.4,0,6.4])b.cap(x*big*.55,-7.6,.9,x*big*.62,-18.6,.8,q,5,{b:-.05});b.poly([[-9,0],[9,0],[7,5],[4,7],[-4,7],[-7,5]],'wood',(x,y)=>.62-y*.04+((y|0)%2?-.1:0),4);b.box(-10,-1.4,20,2,'gold',.55,6);for(let i=0;i<5;i++)b.box(-7+i*2.8,-4.6,2.8,2.4,i%2?q:p,.62,7);b.ball(-8.6,2.4,1.3,'ember',9,{b:.3});b.ball(8.6,2.4,1.3,'ember',9,{b:.3})}
 if(K==='rock'){isl(12);b.ball(-3,-3,4,'stone',2);b.ball(4,-2,3,'stone',3);b.px(-3,-4,'copper',4);b.px(4,-3,'frost',5)}
 if(K==='ruin'){isl(11);for(const[x,h]of[[-7,8],[-2,13],[4,10],[8,5]])b.box(x-1.4,-1-h,3,h,'bone',.6,2);b.box(-4,-15,10,2,'bone',.7,3)}
 if(K==='gate'){isl(13);b.box(-9,-19,4,18,'stone',.55,2);b.box(5,-19,4,18,'stone',.5,2);b.box(-10,-21,20,3,'gold',.6,3);b.poly([[-5,-1],[-5,-18],[5,-18],[5,-1]],'storm',(x,y)=>.6+Math.sin(x+y*.7)*.2,1)}
 if(K==='wonder'){isl(11);const m={falls:'frost',stairs:'stone',swords:'steel',tree:'green',moon:'white',giant:'olive',storm:'storm',hearth:'ember',bell:'gold',choir:'frost'}[s.w]||'gold';if(s.w==='tree'){b.cap(0,-1,2,0,-9,1.6,'wood',2);for(let i=0;i<7;i++)b.ball(Math.cos(i)*5,-13+Math.sin(i*1.7)*3,4,m,3)}else if(s.w==='moon')b.ball(0,-9,7,m,3);else if(s.w==='stairs')for(let i=0;i<5;i++)b.box(-8+i*3,-3-i*3.4,16-i*3,3+i*3.4,m,.55,2+i*.1);else if(s.w==='bell'){b.cap(0,-14,2,0,-6,6,m,3);b.box(-8,-19,16,2,'wood',.6,2)}else if(s.w==='giant'){b.cap(0,-2,6,0,-9,5,m,2);b.ball(0,-16,4,m,3)}else for(let i=0;i<4;i++)b.poly([[-7+i*4,-1],[-6+i*4,-9-((i*7)%5)*2],[-4+i*4,-1]],m,.75-i*.08,2+i*.1)}
 const c=b.out();return s.done?tinted(c,'#38405c',.55):c})}
const fogPuff=k=>once('fp'+k,()=>{const b=new Buf(44,40),r=rng(k*7+2);for(let i=0;i<8;i++){const a=i/8*TAU;b.ball(22+Math.cos(a)*10,20+Math.sin(a)*8,8+r()*2.5,'cloud',r()*2,{same:1,tex:(x,y)=>(fbm(x*.16,y*.16,k)-.5)*.3})}b.ball(22,20,11,'cloud',1,{same:1});return b.out({outline:false,ao:99})});
const keepIcon=()=>once('ki'+G.age+G.region,()=>{const b=new Buf(30,34);b.ox=15;b.oy=20;b.poly([[-11,0],[11,0],[8,5],[3,10],[-2,11],[-8,5]],'stone',(x,y)=>.55-y*.03+(hash(x|0,y|0)-.5)*.3,1);b.poly([[-11,-2],[11,-2],[11,1],[-11,1]],REG[G.region].top,.7,2);const m=['cream','cream','stone','white'][G.age],r=['red','red','blue','blue'][G.age];house(b,-8,-2,7,5+G.age,m,r,3,{door:0});tower(b,1,-2,6,7+G.age*3,m,r,4,{n:0});b.ball(0,5,2.4,'ember',6,{b:.25});return b.out()});
const CH={px:0,py:0,sel:null,mv:null,lift:0,pan:0}; // chart view state: icon position and selection
function drawChart(g,W,H,t,oy,dt){const reg=G.region,M=G.map;
 if(!CH.mv)CH.lift+=(Math.max(0,oy+(M.y+1)*HXH+14-(H-UI.fh))-CH.lift)*Math.min(1,dt*8);oy=Math.round(oy-CH.lift+CH.pan);const ox=Math.floor((W-(MW*HXW+HXW/2))/2);
 const bg=once('~cb'+reg+W+'x'+H,()=>{const c=cv(W,H),S=REG[reg].sky.day.map(q=>mixHex(q,'#0c1236',.42));paintSky(c,[S[0],S[1],mixHex(S[2],S[1],.5)],1.2);const g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),d=im.data;for(let y=0,k=0;y<c.height;y++)for(let x=0;x<c.width;x++,k+=4){const n=fbm(x*.011,y*.025,reg+4);if(n>.56&&(n-.56)*9>bayer(x,y))for(let i=0;i<3;i++)d[k+i]+=(255-d[k+i])*.08}g.putImageData(im,0,0);return c});
 dr(g,bg,0,0);const hr=hushRow();
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=mapCell(x,y);if(!c.v)continue;const[X,Y]=hexXY(x,y,ox,oy),near=canMove(x,y)&&!CH.mv,sel=CH.sel&&CH.sel[0]===x&&CH.sel[1]===y;
  dr(g,once('hx'+(sel?2:near?1:0),()=>{const h=cv(HXW+1,33),q=h.getContext('2d'),a=sel?'rgba(255,220,130,.95)':near?'rgba(255,236,180,.62)':'rgba(255,255,255,.2)';for(let yy=0;yy<32;yy+=.5){const e=yy<8?14-yy*1.75:yy>=24?(yy-24)*1.75+.5:0,l=snap(e),r=HXW-l;q.fillStyle=sel?'rgba(255,220,130,.2)':near?'rgba(255,240,200,.1)':'rgba(255,255,255,.035)';q.fillRect(l,yy,r-l,.5);q.fillStyle=a;const w=yy<8||yy>=24?1:.5;q.fillRect(l,yy,w,.5);q.fillRect(r-w,yy,w,.5);if(sel||near){q.globalAlpha=.35;q.fillRect(l+w,yy,1,.5);q.fillRect(r-w-1,yy,1,.5);q.globalAlpha=1}}return h}),X-14,Y-16);
  if(c.t==='c')g.drawImage(tinted0(cloudSprite(x%4,false),'#b9c4e0',.35),X-20,Y-9,40,17);
  if(c.t==='s'){g.drawImage(tinted0(cloudSprite(y%4,false),'#2a2a55',.72),X-20,Y-11,40,17);if(!c.done&&Math.sin(t*3+x*5+y)>.86){g.fillStyle='#fff6bd';for(let i=0;i<8;i++)g.fillRect(X+(i%3)-1,Y+i,1,1)}}
  if(c.t==='u'){g.fillStyle='rgba(220,255,240,.8)';for(let i=0;i<3;i++){const q=(t*14+i*9)%24;g.fillRect(X-7+i*7,Y+10-q,1,4)}}
  if(c.s&&!(c.s.done&&c.s.k==='rock')){const bob=Math.round(Math.sin(t*1.3+x*2+y));if(!c.s.done){g.globalCompositeOperation='lighter';g.globalAlpha=.4;const G1=glow({fight:'#9040d0',nest:'#c040e0',rescue:'#ff8830',event:'#ffc040',haven:'#ffb060',shop:'#ffd070',wonder:'#ffe080',gate:'#90a0ff',ruin:'#d0c0a0',rock:'#8098b0'}[c.s.k],16);dr(g,G1,X-16,Y-20+bob);g.globalAlpha=1;g.globalCompositeOperation='source-over'}dr(g,siteSprite(c.s,reg),X-15,Y-18+bob)}}
 // fog over the unseen
 for(let y=0;y<MH;y++)for(let x=-1;x<=MW;x++){if(x>=0&&x<MW&&mapCell(x,y).v)continue;if((x<0||x>=MW)&&hexNear(x,y).some(([a,b])=>mapCell(a,b).v))continue;const[X,Y]=hexXY(x,y,ox,oy);dr(g,tinted0(fogPuff((x*3+y*5+9)%6),mixHex(REG[reg].sky.day[1],'#2c3a70',.35+.5*(1-y/MH)),[.3,.42,.54,.66][clamp(Math.floor(fbm(x*.34+3,y*.3,reg+7)*7-1.4),0,3)]),X-22+Math.round(Math.sin(t*.5+x+y*2)),Y-20)}
 // the Hush
 const hy=oy+hr*HXH+4;for(let i=0;i<W+20;i+=9){const w=Math.sin(t*.9+i*.31)*4+Math.sin(t*.5+i*.13)*5;for(let k=0;k<3;k++){g.globalAlpha=[.35,.6,1][k];const s=once('hu'+k+(i/9%3|0),()=>{const b=new Buf(36,36);b.ball(18,18,15,'void',0,{tex:(x,y)=>(fbm(x*.2,y*.2,k)-.5)*.5});return b.out({outline:false})});dr(g,s,i-20,Math.round(hy+w+k*9-10))}}g.globalAlpha=1;g.fillStyle='#0f0c1d';if(hy+26<H)g.fillRect(0,hy+26,W,H-hy);for(let i=0;i<9;i++){const X=(i*53+Math.sin(t*.4+i)*9)%W,Y=hy+24+(i*17)%40;if(Math.sin(t*1.3+i*2)>-.3){g.fillStyle='#dc90f0';g.fillRect(X|0,Y|0,2,1);g.fillRect((X|0)+4,Y|0,2,1)}}
 // the keep
 const[kx,ky]=CH.mv?[CH.px,CH.py]:hexXY(M.x,M.y,ox,oy);g.globalCompositeOperation='lighter';g.globalAlpha=.55;dr(g,glow('#ff9a40',26),kx-26,ky-26);g.globalAlpha=1;g.globalCompositeOperation='source-over';dr(g,keepIcon(),Math.round(kx)-15,Math.round(ky-17+Math.sin(t*2)*1.2));CH.ox=ox;CH.oy=oy}
let tid=0;const tinted0=(c,col,a)=>{c._k=c._k||'t'+(++tid);return once('~t0'+c._k+col+a,()=>tinted(c,col,a))};
function chartHit(px,py){let b=null,bd=17;for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const[X,Y]=hexXY(x,y,CH.ox,CH.oy),d=Math.hypot(px-X,py-Y);if(d<bd){bd=d;b=[x,y]}}return b}
