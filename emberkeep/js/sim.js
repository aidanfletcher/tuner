// sim.js: the saved state (G) and life inside the keep.
'use strict';
let G=null;
const DAY=24,WORK=.62,SLEEP=.78; // seconds per day at 1x; share of the day spent working; bedtime
const cap=s=>s[0].toUpperCase()+s.slice(1),rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.random()*a.length|0];
const has=t=>!!G.tech[t],won=w=>G.wonders.includes(w),crew=id=>G.crew.find(c=>c.id===id),avgLv=()=>Math.round(G.crew.reduce((s,c)=>s+c.lv,0)/Math.max(1,G.crew.length));
const HOOK={toast(){},stop(){},dirty(){},fx(){},levelup(){},newday(){},sfx(){}}; // the interface plugs itself in here
const CLASSK=Object.keys(CLASSES);
// ---- people
function newLook(c){const h=pick(['hairblk','hairbrn','hairred','hairbld','haircop','hairblk','hairbrn','hairwht','hairteal']);const styles=c.g==='f'?[0,1,2,4,5,6]:c.g==='m'?[0,0,3,5,7,1,2]:[0,2,3,5,6,7];
 return{skin:pick(['skin1','skin2','skin3','skin4']),hair:h,style:pick(styles),cloth:Math.random()<.65?CLASSES[c.cls].cloth:pick(['blue','teal','crimson','green','purple','navy','rose']),trim:'gold',beard:c.g==='m'&&Math.random()<.45,cape:Math.random()<.4?pick(['red','navy','green','purple','teal']):null,scarf:Math.random()<.25?pick(['red','gold','teal']):null,eye:pick(['navy','green','leather','teal']),freck:Math.random()<.2,scar:Math.random()<.14,mood:ri(0,2),seed:ri(1,9999),g:c.g,age:Math.random()<.18?'old':'young'}}
function newName(g){const used=new Set([...G.crew,...G.fallen].map(c=>c.name));let n,i=0;do{const[S,E]=pick(NAMES);n=pick(S)+pick(E[g])}while(i++<200&&(used.has(n)||n.length>10||/(..).*\1/i.test(n)));return n}
function newCrew(cls,lv=1){lv=Math.max(1,lv);const g=Math.random()<.46?'f':Math.random()<.86?'m':'n';
 if(!cls){const count=k=>G.crew.filter(c=>c.cls===k).length;cls=CLASSK.filter(k=>(CLASSES[k].from||0)<=G.region).sort((a,b)=>count(a)-count(b)+Math.random()*1.4-.7)[0]}
 const K=CLASSES[cls],c={id:'c'+(G.nid++),name:newName(g),g,cls,adv:null,lv:1,xp:0,wt:0,trait:pick(Object.keys(TRAITS)),past:pick(PAST),kills:0,charm:null,sk:{},pri:{},st:{},x:7,y:-1};
 STATS.forEach((s,i)=>c.st[s]=K.base[i]+ri(-1,1)*(s==='hp'?2:1));for(const k of['pow','def','res','spd','skl'])c.st[k]=Math.max(1,c.st[k]);
 const love=[...JOBK].filter(j=>j!=='train').sort(()=>Math.random()-.5);for(const j of JOBK)c.sk[j]={l:ri(1,3),x:0,p:0};c.sk[love[0]].p=2;c.sk[love[0]].l+=2;c.sk[love[1]].p=1;c.sk[love[1]].l+=1;
 for(const j of JOBK)c.pri[j]=j===love[0]?1:j===love[1]?2:j==='train'?0:3;if(cls==='Mender')c.pri.mend=1;
 gift(c);c.look=newLook(c);for(let i=1;i<lv;i++)levelStats(c);c.lv=lv;c.hp=maxHp(c);relook(c);return c}
function relook(c){c.look.cls=c.cls;c.look.tier=(c.adv?1:0)+(c.adv&&c.wt>2?1:0);c.look.wt=c.wt;c.look.id=c.id+'.'+c.look.tier+c.wt+c.cls+(G.run||0)}
function levelStats(c){const K=CLASSES[c.cls],up={};let n=0;STATS.forEach((s,i)=>{const g=K.gr[i]+(c.adv?8:0);let v=Math.floor(g/100+Math.random());if(v){up[s]=v;c.st[s]+=v;n++}});if(n<2){const s=K.gr.indexOf(Math.max(...K.gr.slice(1)));const k=STATS[s];up[k]=(up[k]||0)+1;c.st[k]++}return up}
const XPL=100;
function addXp(c,n,quiet){n*=has('ancestry')?1.3:1;c.xp+=Math.round(n);const ups=[];while(c.xp>=XPL&&c.lv<25){c.xp-=XPL;c.lv++;const u=levelStats(c);if(u.hp)c.hp+=u.hp;ups.push(u)}if(c.lv>=25)c.xp=Math.min(c.xp,XPL-1);
 if(ups.length&&!quiet)HOOK.levelup(c,ups);return ups}
const canPromote=c=>c.lv>=7&&!c.adv;
function promote(c,k){c.adv=k;for(const s of STATS){const v=s==='hp'?4:2;c.st[s]+=v}c.hp=maxHp(c);relook(c);HOOK.dirty()}
// ---- magic. A person is born with a passion (0 to 2) and, for each school, a list of [spell, level learned].
// Rule one: the list climbs, so a later spell is always stronger than an earlier one. Rule two: passion makes it longer, greater and sooner.
const CIRCLES=[[1,2,3],[1,1,2,3,4],[1,1,2,2,3,4,5]],EXTRA=[[.3,1,2],[.45,2,3],[.6,3,4]];
function newBook(s,p){const n=[0,0,0,0,0,0];for(const t of CIRCLES[p])n[t]++;if(Math.random()<EXTRA[p][0])n[pick(EXTRA[p].slice(1))]++;
 const L=[];let last=0;for(let t=1;t<6;t++){const own=SPELLK.filter(k=>SPELLS[k].s===s&&SPELLS[k].t===t),take=new Set([...own].sort(()=>Math.random()-.5).slice(0,n[t]));let i=0;for(const k of own)if(take.has(k)){const lv=L.length?Math.max(last+1,Math.round(1+(t-1)*[5.5,4.5,4.1][p]+i*2.2+rnd(-.8,.8))):1;L.push([k,lv]);last=lv;i++}}return L}
function gift(c){const born=!!CLASSES[c.cls].mag,r=Math.random();c.mg=born?r<.6?1:2:r<.52?0:r<.84?1:2;c.book={b:newBook('b',c.mg),w:newBook('w',c.mg)}}
const magOf=c=>{const K=CLASSES[c.cls];return{...K.mag,...(c.adv&&K.up[c.adv].mag)}}; // highest circle in each school
const spellsOf=(c,lv=c.lv)=>Object.entries(magOf(c)).flatMap(([s,t])=>c.book[s].filter(([k,l])=>l<=lv&&SPELLS[k].t<=t).map(q=>q[0]));
const castsOf=(c,k)=>SPELLS[k].c+(c.mg>1?1:0)+(best('sanctum')>2?1:0);
// learning a new way to fight: level and weapon grade stay, the stats shift by the difference between the classes, and a promotion is chosen again
const lessonCost=cls=>{const L=LESSON[cls],k=best(L.room)>2?.5:1;return Object.fromEntries(Object.entries(L.cost).map(([r,n])=>[r,Math.ceil(n*k)]))};
function retrained(c,cls){const A=CLASSES[c.cls],K=CLASSES[cls],st={};STATS.forEach((s,i)=>st[s]=Math.max(1,c.st[s]-(c.adv?s==='hp'?4:2:0)+Math.round(K.base[i]-A.base[i]+(K.gr[i]-A.gr[i])/100*(c.lv-1))));return st}
function retrain(c,cls){const k=c.hp/maxHp(c);c.st=retrained(c,cls);c.cls=cls;c.adv=null;c.look.cloth=CLASSES[cls].cloth;c.hp=Math.max(1,Math.round(maxHp(c)*k));relook(c);HOOK.dirty()}
function statOf(c,s){let v=c.st[s];const it=c.charm&&ITEMS[c.charm];if(it&&it.st&&it.st[s])v+=it.st[s];if(s==='pow'&&won('swords')||s==='def'&&won('giant')||s==='spd'&&won('storm')||s==='res'&&won('choir'))v++;if(s==='def')v+={skyw:3,barded:4,iron:3}[FLAGOF(c)]||0;return v}
const maxHp=c=>statOf(c,'hp');
const movOf=c=>CLASSES[c.cls].mov+(c.trait==='Swift'?1:0)+(FLAGOF(c)==='vanguard'?1:0)+(c.charm==='boots'?1:0);
const rngOf=c=>{const r=CLASSES[c.cls].rng,f=FLAGOF(c);return f==='far'?[2,3]:f==='gun'?[1,2]:f==='siege'?[2,4]:r};
// ---- bonds
const bkey=(a,b)=>a<b?a+'|'+b:b+'|'+a,bondPts=(a,b)=>G.bonds[bkey(a,b)]||0,BR=[15,45,90],bondRank=p=>p>=BR[2]?3:p>=BR[1]?2:p>=BR[0]?1:0;
function addBond(a,b,n){if(a===b)return;const A=crew(a),B=crew(b);if(!A||!B)return;for(const c of[A,B])n*=c.trait==='Warm'?1.5:1;if(has('commons'))n*=1.25;if(won('hearth'))n*=1.25;const k=bkey(a,b),o=G.bonds[k]||0;G.bonds[k]=Math.min(100,o+n);
 const r=bondRank(G.bonds[k]);if(r>bondRank(o))G.talks.push({a,b,r})}
const allMorale=n=>{for(let i=0;i<G.crew.length;i++)for(let j=i+1;j<G.crew.length;j++)addBond(G.crew[i].id,G.crew[j].id,n*.6)};
const healAll=n=>G.crew.forEach(c=>c.hp=Math.min(maxHp(c),c.hp+n));
// ---- stores
function give(o){for(const k in o){if(k==='insight'){addInsight(o[k]);continue}G.res[k]=Math.max(0,(G.res[k]||0)+o[k])}HOOK.dirty()}
const canPay=o=>Object.entries(o).every(([k,v])=>G.res[k]>=v),pay=o=>{for(const k in o)G.res[k]-=o[k];HOOK.dirty()};
function addInsight(n){if(!G.research){G.bank=(G.bank||0)+n;return}G.prog[G.research]=(G.prog[G.research]||0)+n+(G.bank||0);G.bank=0;const T=TECH[G.research];if(G.prog[T.id]>=T.c){G.bank=G.prog[T.id]-T.c;G.tech[T.id]=1;G.research=null;delete G.prog[T.id];const q=G.queue.shift();if(q)G.research=q;
  let age=0;while(age<3&&TECHS.filter(t=>t.a===age&&G.tech[t.id]).length>=4)age++;const up=age>G.age;if(up)G.age=age;HOOK.stop('tech',{t:T,age:up?age:null});HOOK.dirty()}}
const techOpen=t=>!G.tech[t.id]&&t.a<=G.age&&(t.r||[]).every(r=>G.tech[r]);
// ---- the island grid
const cellAt=(x,y)=>G.grid[y]&&G.grid[y][x]||null,isOpen=(x,y)=>{const c=cellAt(x,y);return!!(c&&c.o)};
const halfW=(y,R)=>y<R-4?7:[7,5.4,3.6,1.8][y-(R-4)];
function rockAt(y,depth,reg){const v=Math.random(),d=y/Math.max(8,depth);if(v<.085+reg*.008)return'ore';if(y>2&&v<.13+d*.045+reg*.008)return'lumen';if(y>4&&v<.195+d*.03&&v>.178)return'relic';return y<3?'soil':y<7?'rock':'deep'}
function newGrid(R){return Array.from({length:R},(_,y)=>Array.from({length:CW},(_,x)=>Math.abs(x-7)>halfW(y,R)?null:{m:rockAt(y,R,0)}))}
function graft(n){const R=G.grid.length+n;for(let y=0;y<R;y++){if(!G.grid[y])G.grid[y]=Array(CW).fill(null);for(let x=0;x<CW;x++)if(!G.grid[y][x]&&Math.abs(x-7)<=halfW(y,R))G.grid[y][x]={m:rockAt(y,R,G.region)}}gridChanged()}
let pathVer=0;const gridChanged=()=>{pathVer++;HOOK.dirty('island')};
const roomCells=r=>{const a=[];for(let j=0;j<2;j++)for(let i=0;i<3;i++)a.push([r.x+i,r.y+j]);return a};
const roomAt=(x,y)=>G.rooms.find(r=>x>=r.x&&x<r.x+3&&y>=r.y&&y<r.y+2);
function canPlace(x,y){if(x<0||x+2>=CW||y<1)return'Off the edge of the island.';for(let j=0;j<2;j++)for(let i=0;i<3;i++){if(!cellAt(x+i,y+j))return'Off the edge of the island.';if(x+i===7)return'Keep the main shaft clear.';if(roomAt(x+i,y+j))return'Another room is in the way.'}return null}
function placeRoom(id,x,y){const R=ROOMS[id];pay(R.cost);const r={id,x,y,l:1,p:0,w:10,pend:1,k:G.nid++};G.rooms.push(r);for(const[a,b]of roomCells(r)){const c=cellAt(a,b);if(!c.o)c.d=1;c.r=1}gridChanged();return r}
function removeRoom(r){for(const[a,b]of roomCells(r)){const c=cellAt(a,b);delete c.r;if(r.pend&&!c.o)delete c.d}G.rooms=G.rooms.filter(q=>q!==r);const back={};for(const k in ROOMS[r.id].cost)back[k]=r.pend?ROOMS[r.id].cost[k]:Math.floor(ROOMS[r.id].cost[k]/2);give(back);gridChanged()}
// ---- power, FTL style: every room holds pips up to its level
const powerMax=()=>{const h=G.rooms.find(r=>r.id==='heart');return[6,9,13][h.l-1]+(has('overburn')?4:0)+(crewAt(h)?1:0)},powerUsed=()=>G.rooms.reduce((s,r)=>s+r.p,0),powerFree=()=>powerMax()-powerUsed();
const lvl=r=>r.pend?0:ROOMS[r.id].power?r.p:r.l; // working level
const best=id=>G.rooms.reduce((m,r)=>r.id===id?Math.max(m,lvl(r)):m,0),crewAt=r=>G.crew.some(c=>c.job&&c.job.r===r.k),staffed=id=>G.rooms.some(r=>r.id===id&&lvl(r)&&crewAt(r)); // staffed: somebody has the post, awake or not
function trimPower(){let g=0;while(powerFree()<0&&g++<40){const r=[...G.rooms].filter(r=>r.p>0).sort((a,b)=>(a.id==='garden')-(b.id==='garden')||b.p-a.p)[0];if(!r)break;r.p--}}
const beds=()=>G.rooms.reduce((s,r)=>s+(r.id==='quarters'&&!r.pend?[3,4,6][r.l-1]:0),0);
const foodCap=()=>30+G.crew.length*7; // gardeners do other work once the larder is this full
const adjacent=(r,id)=>G.rooms.some(q=>q!==r&&!q.pend&&q.id===id&&((Math.abs(q.x-r.x)===3&&q.y===r.y)||(Math.abs(q.y-r.y)===2&&q.x===r.x)));
const adjMul=r=>ADJ[r.id]&&adjacent(r,ADJ[r.id])?1.2:1;
// ---- work
function workMul(c,job,room){const s=c.sk[job],t=TRAITS[c.trait],it=c.charm&&ITEMS[c.charm];let m=.7+s.l*.1;if(t.all)m*=t.all;if(room&&t[room])m*=t[room];if(job==='dig'&&t.dig)m*=t.dig;if(it&&it.work&&it.work[job])m*=it.work[job];return G.res.food<=0?m*.7:m}
function practise(c,job,dt){const s=c.sk[job];if(s.l>=10)return;s.x+=dt*(1+s.p*.6);const need=18+s.l*16;if(s.x>=need){s.x-=need;s.l++;HOOK.toast(`${c.name} is now ${JOBS[job].n.toLowerCase()} level ${s.l}`,'job')}}
const digMul=()=>(has('masonry')?1.25:1)*(has('deeproots')?1.5:1)*(won('stairs')?1.2:1);
// Dijkstra over open cells. Row -1 is the grass on top.
const pathCache=new Map();
function flow(tx,ty){const k=tx+','+ty;if(pathCache.v!==pathVer){pathCache.clear();pathCache.v=pathVer}let D=pathCache.get(k);if(D)return D;const H=G.grid.length;D=new Float32Array((H+1)*CW).fill(1e9);const at=(x,y)=>(y+1)*CW+x,ok=(x,y)=>x>=0&&x<CW&&y>=-1&&y<H&&(y===-1||isOpen(x,y));if(!ok(tx,ty))return D;const q=[[tx,ty]];D[at(tx,ty)]=0;
 while(q.length){let bi=0;for(let i=1;i<q.length;i++)if(D[at(...q[i])]<D[at(...q[bi])])bi=i;const[x,y]=q.splice(bi,1)[0],d=D[at(x,y)];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(!ok(X,Y))continue;const r=Y>=0&&roomAt(X,Y);let c=1;if(r){if(b)c=6;else if(Y===r.y)c=3}const n=d+c;if(n<D[at(X,Y)]-1e-4){D[at(X,Y)]=n;q.push([X,Y])}}}pathCache.set(k,D);return D}
const dist=(x,y,tx,ty)=>flow(tx,ty)[(clamp(y,-1,G.grid.length-1)+1)*CW+clamp(x,0,CW-1)];
function stepTo(c,tx,ty,dt){ // returns true on arrival
 const cx=Math.round(c.x),cy=Math.round(c.y);if(Math.abs(c.x-tx)<.05&&Math.abs(c.y-ty)<.05){c.mv=0;return true}
 const D=flow(tx|0,ty|0),at=(x,y)=>(y+1)*CW+x;let nx=cx,ny=cy;const off=Math.abs(c.x-cx)+Math.abs(c.y-cy);
 if(cx===(tx|0)&&cy===(ty|0)){nx=tx;ny=ty}else if(off<.08||c.gx===undefined||!(Math.abs(c.gx-cx)+Math.abs(c.gy-cy)<=1)){let b=D[at(cx,cy)];if(b>=1e8){c.x=7;c.y=-1;c.gx=undefined;return false}for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=cx+a,Y=cy+e;if(X<0||X>=CW||Y<-1||Y>=G.grid.length)continue;const v=D[at(X,Y)];if(v<b){b=v;nx=X;ny=Y}}c.gx=nx;c.gy=ny}else{nx=c.gx;ny=c.gy}
 const dx=nx-c.x,dy=ny-c.y,sp=dt*(Math.abs(dy)>Math.abs(dx)?2:2.6);if(Math.abs(dy)>.02&&Math.abs(dx)>.02){c.x+=clamp(dx,-sp,sp)}else{c.x+=clamp(dx,-sp,sp);c.y+=clamp(dy,-sp,sp)}
 if(Math.abs(dx)<=sp&&Math.abs(dy)<=sp){c.x=nx;c.y=ny;c.gx=undefined}c.mv=Math.abs(dy)>Math.abs(dx)?2:1;if(Math.abs(dx)>.01)c.fc=dx>0?1:-1;return false}
// digging: rock cells marked d, next to somewhere you can stand
function digTargets(){const a=[];for(let y=0;y<G.grid.length;y++)for(let x=0;x<CW;x++){const c=G.grid[y][x];if(c&&!c.o&&c.d){const st=[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([X,Y])=>Y===-1||isOpen(X,Y));if(st.length)a.push({x,y,st})}}return a}
function assign(){ // hand out jobs by priority, then skill
 const open=[],wounded=G.crew.some(c=>c.hp<maxHp(c));if(G.res.food>=foodCap())G.fed=1;else if(G.res.food<foodCap()*.6)G.fed=0;
 for(const r of G.rooms){const R=ROOMS[r.id];if(r.pend||!R.slots||!lvl(r))continue;if(r.id==='infirmary'&&!wounded||r.id==='garden'&&G.fed)continue;if(r.id==='forge'&&!G.bills.some(b=>b.k==='w'))continue;if(r.id==='workshop'&&!G.bills.some(b=>b.k==='i'))continue;for(let i=0;i<R.slots;i++)open.push({j:R.job,r:r.k,i})}
 const digs=digTargets(),builds=G.rooms.filter(r=>r.pend&&roomCells(r).every(([x,y])=>isOpen(x,y))&&dist(7,-1,r.x+1,r.y+1)<1e8);
 for(const b of builds)open.push({j:'dig',b:b.k});for(let i=0;i<Math.min(digs.length,G.crew.length);i++)open.push({j:'dig',dig:1});
 const free=new Set(G.crew),res=new Map();for(let p=1;p<=3;p++){const pairs=[];for(const c of free)for(const o of open)if(c.pri[o.j]===p)pairs.push([c,o,workMul(c,o.j,o.r&&G.rooms.find(r=>r.k===o.r).id)+(c.job&&c.job.j===o.j&&c.job.r===o.r&&c.job.b===o.b?.35:0)-(o.i||0)*.02+(o.b?.3:0)]);
  pairs.sort((a,b)=>b[2]-a[2]);const used=new Set();for(const[c,o]of pairs){if(!free.has(c)||used.has(o))continue;free.delete(c);used.add(o);open.splice(open.indexOf(o),1);res.set(c,o)}}
 for(const c of G.crew){const o=res.get(c)||null,same=o&&c.job&&o.j===c.job.j&&o.r===c.job.r&&o.b===c.job.b&&!!o.dig===!!c.job.dig;if(same)c.job.i=o.i;else{c.job=o&&{...o};c.dg=null}}}
function finishDig(x,y,c){const q=cellAt(x,y),m=MAT[q.m];G.stat.dug++;for(const k in m.y)if(k==='relic'){const it=Object.keys(ITEMS).filter(i=>!G.know[i]);G.stat.relics++;let s=`${c.name} dug up ${pick(RELICS)}. +12 insight.`;addInsight(12);if(it.length&&Math.random()<.6){const i=pick(it);G.know[i]=1;s+=` There was a recipe with it: ${ITEMS[i].n}.`}HOOK.stop('relic',{s})}else give({[k]:m.y[k]});HOOK.fx('dig',x,y,m);const r=q.r;G.grid[y][x]={o:1};if(r)G.grid[y][x].r=1;gridChanged()}
let assignT=0;
function tick(dt){ // dt in game seconds
 G.time+=dt;const tod=(G.time/DAY)%1,day=Math.floor(G.time/DAY),phase=tod<WORK?0:tod<SLEEP?1:2,wdt=dt/(DAY*WORK),ddt=dt/DAY;
 if(day!==G.day){G.day=day;newDay()}
 assignT-=dt;if(assignT<=0||pathVer!==G._pv){G._pv=pathVer;assignT=1;assign()}
 for(const r of G.rooms)r.on=0;
 G.crew.forEach((c,i)=>{c.pose='idle';
  if(phase===0&&c.job&&c.hp>0){const j=c.job;
   if(j.r){const r=G.rooms.find(q=>q.k===j.r);if(!r)return void(c.job=null);const X=r.x+[.55,1.5][j.i||0]+(ROOMS[r.id].slots===1?.35:0),Y=r.y+1;if(stepTo(c,X,Y,dt)){r.on++;c.fc=j.i?1:-1;c.pose=r.id==='library'?'read':r.id==='forge'||r.id==='workshop'?'build':r.id==='barracks'?'spar':'stand';workRoom(c,r,wdt,dt);practise(c,j.j,dt)}}
   else if(j.b){const r=G.rooms.find(q=>q.k===j.b);if(!r||!r.pend)return void(c.job=null);if(stepTo(c,r.x+1,r.y+1,dt)){c.pose='build';r.w-=dt*workMul(c,'dig')*digMul();practise(c,'dig',dt);if(Math.random()<dt*2)HOOK.fx('dust',c.x,c.y);if(r.w<=0){delete r.pend;if(ROOMS[r.id].power&&powerFree()>0)r.p=1;c.job=null;assignT=0;gridChanged();HOOK.sfx('build');HOOK.toast(`${ROOMS[r.id].n} finished`,'build');if(ROOMS[r.id].power&&!r.p)HOOK.toast('It has no power yet. Tap it to share some.','power')}}}
   else{if(!c.dg||!cellAt(c.dg.x,c.dg.y)||cellAt(c.dg.x,c.dg.y).o||!cellAt(c.dg.x,c.dg.y).d){c.dg=null;let bd=1e8;const taken=new Set(G.crew.filter(q=>q!==c&&q.dg).map(q=>q.dg.x+','+q.dg.y)),cx=Math.round(c.x),cy=Math.round(c.y);for(const t of digTargets()){const pen=taken.has(t.x+','+t.y)?7:0;for(const[X,Y]of t.st){const d=dist(cx,cy,X,Y)+pen+(cellAt(t.x,t.y).r?-3:0);if(d<bd){bd=d;c.dg={x:t.x,y:t.y,sx:X,sy:Y}}}}}
    if(c.dg){if(stepTo(c,c.dg.sx,c.dg.sy,dt)){const q=cellAt(c.dg.x,c.dg.y);if(c.dg.x!==c.dg.sx)c.fc=c.dg.x>c.dg.sx?1:-1;c.pose='mine';q.h=(q.h??MAT[q.m].hp)-dt*workMul(c,'dig')*digMul();practise(c,'dig',dt);if(Math.random()<dt*3)HOOK.fx('chip',c.dg.x,c.dg.y,MAT[q.m]);if(q.h<=0){finishDig(c.dg.x,c.dg.y,c);c.dg=null}}}else c.job=null}
  }else idle(c,i,phase,dt)});
 // passive systems
 const inf=G.rooms.filter(r=>r.id==='infirmary'&&lvl(r));let heal=2;for(const r of inf)heal+=[5,8,12][lvl(r)-1]*(r.on?2:1)*adjMul(r)/Math.max(1,G.crew.filter(c=>c.hp<maxHp(c)).length)**.4;
 const eat=G.crew.length*.5*ddt;G.res.food=Math.max(0,G.res.food-eat+(won('falls')?2*ddt:0));if(won('moon'))G.res.lumen+=.6*ddt;
 if(G.res.food>0)for(const c of G.crew)c.hp=Math.min(maxHp(c),c.hp+heal*ddt);
 if(!G.over)G.hush+=ddt*hushRate();
 trimPower()}
const hushRate=()=>.5*(G.mode==='gentle'?.75:1)*(1-best('engine')*.12-(staffed('engine')?.08:0))*(has('charts')?.8:1);
// what a full day at a post brings in, by room level
const YIELD={garden:{food:[3,4.6,6.5]},library:{insight:[5,7.5,11]},drill:{stone:[3,5,8],ore:[1.5,2.6,4]},still:{lumen:[1.6,2.6,4]},barracks:{xp:[14,22,32]}};
const roomMul=(c,r)=>(r.id==='barracks'?1:workMul(c,ROOMS[r.id].job,r.id))*adjMul(r)*(r.id==='garden'&&has('everbloom')?1.5:1)*(r.id==='library'&&won('tree')?1.15:1);
const yieldOf=(c,r)=>{const m=roomMul(c,r);return Object.fromEntries(Object.entries(YIELD[r.id]||{}).map(([k,v])=>[k,v[lvl(r)-1]*m]))};
const billFor=r=>G.bills.find(b=>b.k===(r.id==='forge'?'w':'i')),billRate=(c,r)=>roomMul(c,r)*[1,1.6,2.4][lvl(r)-1]; // seconds of work a second
function workRoom(c,r,w,dt){for(const[k,n]of Object.entries(yieldOf(c,r)))if(k==='insight')addInsight(n*w);else if(k==='xp'){c.xf=(c.xf||0)+n*w;if(c.xf>=1){const x=c.xf|0;c.xf-=x;addXp(c,x)}}else G.res[k]+=n*w;
 if(r.id==='forge'||r.id==='workshop'){const b=billFor(r);if(b){b.w-=dt*billRate(c,r);if(b.w<=0)finishBill(b)}}}
function finishBill(b){G.bills=G.bills.filter(q=>q!==b);HOOK.sfx('craft');if(b.k==='w'){const c=crew(b.c);if(!c)return;c.wt=b.t;relook(c);HOOK.toast(`${c.name}’s ${WTIER[b.t].n} ${WNAME[CLASSES[c.cls].wep]} is ready`,'forge')}
 else{const I=ITEMS[b.id];if(I.k==='keep'){healAll(6);allMorale(10);HOOK.toast('Hearth Bread for everyone. Bonds grow.','craft')}else{G.items[b.id]=(G.items[b.id]||0)+1;HOOK.toast(`${I.n} finished`,'craft')}}HOOK.dirty()}
function idle(c,i,phase,dt){ // evenings by the fire, nights in bunks, otherwise wander on top
 const q=G.rooms.filter(r=>r.id==='quarters'&&!r.pend),h=G.rooms.filter(r=>r.id==='hearth'&&lvl(r));
 if(phase===2&&q.length){let n=i;for(const r of q){const b=[3,4,6][r.l-1];if(n<b){if(stepTo(c,r.x+[.4,2.1,1.2][n%3],r.y+1,dt))c.pose='sleep';return}n-=b}}
 if(phase===1&&h.length){const r=h[i%h.length];if(stepTo(c,r.x+[.35,2.3,.8,2,1.2,1.7][(i/h.length|0)%6],r.y+1,dt)){c.pose='stand';c.fc=c.x<r.x+1.4?1:-1}return}
 c.wt0=(c.wt0||0)-dt;if(c.wt0<=0){c.wt0=rnd(3,9);c.wx=rnd(1,CW-2)|0}
 if(stepTo(c,c.wx??7,-1,dt))c.pose='stand'}
function newDay(){const hl=best('hearth');for(let i=0;i<G.crew.length;i++)for(let j=i+1;j<G.crew.length;j++){const a=G.crew[i],b=G.crew[j],same=a.job&&b.job&&a.job.r&&a.job.r===b.job.r;const n=(same?1.6:.25)*(1+hl*.5)+hl*.25;addBond(a.id,b.id,n)}
 if(G.res.food<=0)HOOK.toast('The larder is empty. Everyone works slower and nobody heals.','food');else if(G.res.food<G.crew.length)HOOK.toast('Food is running low','food');
 G.cd=Math.max(0,(G.cd||0)-1);HOOK.newday()}
// ---- a new voyage
function newGame(mode){G={v:1,named:1,run:Date.now()%1e6,mode,nid:1,time:DAY*.02,day:0,res:{food:16,stone:18,ore:8,lumen:12,gloam:0,coin:20},crew:[],fallen:[],rooms:[],grid:newGrid(9),bonds:{},talks:[],tech:{},prog:{},queue:[],research:'masonry',bank:0,age:0,region:0,hush:0,ember:5,items:{poultice:2},know:{},bills:[],wonders:[],seen:{},evs:[],stat:{dug:0,relics:0,wins:0,kills:0,hexes:0},cd:0,over:0};
 for(const k in ITEMS)if(ITEMS[k].know)G.know[k]=1;
 for(let y=0;y<6;y++)G.grid[y][7]={o:1};const put=(id,x,y,p)=>{const r={id,x,y,l:1,p,k:G.nid++};G.rooms.push(r);for(const[a,b]of roomCells(r))G.grid[b][a]={o:1,r:1}};
 put('quarters',4,1,0);put('garden',8,1,1);put('heart',4,4,0);put('library',8,4,1);put('quarters',1,1,0);
 for(const k of['Lancer','Warden','Emberseer','Mender'])G.crew.push(newCrew(k,1));
 const want=['dig','dig','study','grow'];G.crew.forEach((c,i)=>{c.pri[want[i]]=1;c.sk[want[i]].l=Math.max(3,c.sk[want[i]].l);c.x=5+i*1.3;c.y=-1});
 G.map=newMap(0);gridChanged()}
