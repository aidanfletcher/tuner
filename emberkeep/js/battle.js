// battle.js: tile tactics. Rules first, then the enemy's thinking.
'use strict';
const BW=8,BH=12;let B=null;
const bk=(x,y)=>y*BW+x,tileAt=(x,y)=>x<0||y<0||x>=BW||y>=BH?'v':B.tl[bk(x,y)],unitAt=(x,y)=>B.u.find(u=>u.hp>0&&u.x===x&&u.y===y),near4=(x,y)=>[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>a>=0&&b>=0&&a<BW&&b<BH);
const md=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),crewOf=u=>u.c?crew(u.c)||(B.cast&&B.cast.id===u.c?B.cast:null)||B.gone[u.c]:null;
const alive=s=>B.u.filter(u=>u.side===s&&u.hp>0);
function unitFromCrew(c,x,y){return{i:B.n++,side:0,c:c.id,x,y,hp:Math.max(1,Math.round(c.hp)),mhp:maxHp(c)+best('hearth')*2+(CLASSES[c.cls].mount?best('stable')*2:0),sh:best('ward')?3+best('ward')*3+(staffed('ward')?3:0)+(has('sunlens')?4:0):0,cd:0,fc:1}}
function unitFromFoe(id,lv,x,y,o={}){const F=FOES[id],st={};lv=Math.max(0,lv);STATS.forEach((s,i)=>st[s]=Math.round(F.b[i]+F.g[i]*lv+(o.cap?[8+F.g[0]*lv*.3,2,2,1,2,1][i]:0)));return{i:B.n++,side:1,f:id,lv:Math.round(lv)+1,x,y,st,hp:st.hp,mhp:st.hp,sh:0,cd:0,fc:-1,ag:o.ag?1:0,cap:o.cap?1:0,...(F.mag&&lv>=2?{sp:foeBook(lv)}:{})}}
// the Hushed learn at random too: two spells, stronger the longer the voyage has gone on
function foeBook(lv){const top=clamp(1+Math.floor(lv/6),1,4),L=SPELLK.filter(k=>{const S=SPELLS[k];return S.s==='b'&&S.k==='foe'&&S.t<=top&&S.t>=top-1&&S.ail!=='stun'}).sort(()=>Math.random()-.5).slice(0,2);return L}
const movNow=(u,m)=>u.pin||u.stun?0:Math.max(1,m-(u.slow?2:0)+(u.haste?2:0));
function info(u){ // everything combat needs to know about a unit
 if(u.c){const c=crewOf(u),K=CLASSES[c.cls],f=FLAGOF(c),st={};for(const s of STATS)st[s]=statOf(c,s);st.hp=u.mhp;return{n:c.name,st,wep:K.wep,mt:K.wep==='light'?2+c.wt*2:WTIER[c.wt].m,smt:Math.floor(WTIER[c.wt].m*.45)+Math.floor(c.lv/6),rng:rngOf(c),mov:movNow(u,movOf(c)),fly:!!K.fly,mount:K.mount,f,tr:c.trait,arm:c.cls==='Warden',climb:c.charm==='hook'||f==='trap',look:c.look,lv:c.lv,cls:c.cls}}
 const F=u.boss?BOSSES[u.boss-1]:FOES[u.f];return{n:F.n,st:u.st,wep:F.wep,mt:u.boss?3:3+Math.floor(u.lv*.27),smt:0,rng:F.rng,mov:movNow(u,F.mov),fly:!!F.fly,mount:F.look.mount,f:F.f,arm:!!F.arm||u.boss===1,look:foeLook(u),lv:u.lv,human:!!F.human}}
const foeLook=u=>once('fl'+(u.boss?'b'+u.boss:u.f+(u.cap?'c':'')),()=>{const F=u.boss?BOSSES[u.boss-1]:FOES[u.f],l={...F.look,id:'foe'+(u.boss?'b'+u.boss:u.f+(u.cap?'c':''))};if(!l.hum&&!l.rig)l.void=1;if(u.cap&&!l.rig){l.cape='crimson';l.horns=l.hum?0:1;l.tier=l.hum?1:0}if(l.hum)l.g='m';return l});
const bondBonus=u=>{if(!u.c)return 0;let m=0;for(const v of B.u)if(v!==u&&v.side===0&&v.hp>0&&v.c&&md(u,v)<=2)m=Math.max(m,bondRank(bondPts(u.c,v.c)));return m};
const allyNear=u=>B.u.some(v=>v!==u&&v.side===u.side&&v.hp>0&&md(u,v)===1);
const triOf=(a,b)=>TRI[a]===b||a==='hammer'&&b==='lance'?1:TRI[b]===a||b==='hammer'&&a==='lance'?-1:a==='hammer'&&b==='sword'||a==='sword'&&b==='hammer'?(a==='sword'?1:-1):0;
const speared=I=>I.f!=='barded'&&(I.mount==='horse'||I.mount==='stag'||I.mount==='sabre'); // lances do double might
const MAGIC={ember:1,light:1,void:1};
const ELOF={ember:'fire',void:'dark',light:'light'}; // the element of a plain staff
const flagOf=u=>u.c?FLAGOF(crewOf(u)):u.boss?null:FOES[u.f].f;
const auraOf=(u,f,r)=>B.u.some(v=>v!==u&&v.side===u.side&&v.hp>0&&md(v,u)<=r&&flagOf(v)===f);
// odds for one blow of a on d. o.chg: a cavalry charge, o.rune: a runed edge, o.sp: a spell
function odds(a,d,first,o={}){const A=info(a),D=info(d),T=TILES[tileAt(a.x,a.y)],E=TILES[tileAt(d.x,d.y)],tri=triOf(A.wep,D.wep),ba=bondBonus(a),bd=bondBonus(d);
 const S=o.sp&&SPELLS[o.sp],magic=!!S||!!MAGIC[A.wep],el=S?S.el:ELOF[A.wep],tr=S?0:tri,might=S?a.c?A.smt+S.m:Math.round(S.m*.6):A.mt;
 let atk=A.st.pow+might+(A.fly?0:T.at||0)+tr*2+ba+(a.oil?6:0)+(a.focus?3:0);
 const eff=S||magic?!!el&&WEAKTO[D.mount]===el&&D.f!=='iron':(A.wep==='bow'&&D.fly&&D.f!=='skyw')||(A.wep==='hammer'&&D.arm)||(A.wep==='lance'&&speared(D));if(eff)atk+=S?S.m+2:A.mt;
 if(A.f==='vanguard'&&first)atk+=4;if(first&&a.steps&&!S)atk+=(A.f==='hussar'?Math.min(4,a.steps):A.f==='aval'?Math.min(8,a.steps*2):0)+(o.chg?Math.min(8,a.steps*2):0);if(A.f==='hunt'&&d.hp<d.mhp)atk+=5;if(A.f==='rage'&&a.hp<a.mhp/2)atk+=6;if(A.f==='trap'&&TILES[tileAt(a.x,a.y)].av)atk+=4;if(A.f==='dawn'&&!D.human)atk+=6;if(A.tr==='Grim'&&!allyNear(a))atk+=3;if(A.tr==='Loyal'&&ba)atk+=2;if(a.side===0&&has('dawn')&&!D.human)atk+=4;
 if(!first&&!S&&A.mount==='bear')atk+=3;if(A.f==='magus'&&S)atk+=4;if(A.f==='crus')atk+=3*B.u.filter(v=>v!==a&&v.side===a.side&&v.hp>0&&md(v,a)===1).length;if(auraOf(a,'pack',2))atk+=3;if(o.rune)atk+=3;
 // blades meet Defense, magic meets Resistance
 let gd=D.st.def-(d.rend?5:0)+(auraOf(d,'glac',1)?4:0),rs=D.st.res-(d.hexed?5:0)+(D.f==='runek'?4:0)+(d.side===0&&auraOf(d,'archive',1)?4:0);if(A.mount==='sabre'&&!magic)gd=Math.round(gd*(A.f==='bone'?.34:.67));
 let df=magic?rs:o.rune?Math.min(gd,rs):gd;if(!D.fly&&E.df)df+=E.df;if(d.wall)df+=6;if(d.skin)df+=4;if(D.f==='bulwark')df+=3;if(D.tr==='Stubborn'&&d.hp<d.mhp/2)df+=3;if(auraOf(d,'matron',2))df+=3;
 const av=(D.fly?0:E.av||0)+(d.smoke?40:0)+(D.tr==='Lucky'?12:0)+(D.f==='trap'&&E.av?20:0)+(D.mount==='stag'&&E.av?10:0)+(D.f==='ghost'?15:0)-(d.shaken?15:0)+(B.u.some(v=>v.side!==a.side&&v.hp>0&&md(v,a)===1&&flagOf(v)==='dread')?20:0)+bd*5;
 const hit=clamp(Math.round(86+A.st.skl*2+tr*12+ba*5+(a.side===0?best('star')*4+(staffed('star')?4:0)+(won('bell')?5:0):0)+(S?S.hit||0:0)+(a.focus?20:0)-(a.shaken?15:0)-D.st.spd*2-av),10,100),crit=clamp(Math.round(A.st.skl*.6+(A.f==='saint'?20:0)+(A.f==='night'&&!allyNear(d)?25:0)+(A.tr==='Keen Eye'?10:0)+(S?S.crit||0:0)-3),0,80);
 return{dmg:Math.max(0,Math.round(atk-df)),hit,crit,tri:tr,eff,twice:!S&&A.st.spd-D.st.spd>=4}}
const inRng=(u,d,r=info(u).rng)=>{const k=md(u,d);return k>=r[0]&&k<=r[1]};
// play one exchange; returns the list of blows, already decided
function exchange(a,d,o={}){const L=[],hp={[a.i]:a.hp,[d.i]:d.hp},sh={[a.i]:a.sh,[d.i]:d.sh},O=odds(a,d,true,o),can=inRng(d,a)&&!o.nocounter&&!d.stun,P=can?odds(d,a):null;O.sp=o.sp;
 const blow=(x,y,q)=>{if(hp[x.i]<=0||hp[y.i]<=0)return;const hit=Math.random()*100<q.hit,crit=hit&&Math.random()*100<q.crit;let dmg=hit?Math.round(q.dmg*(crit?2.5:1)):0;const ab=Math.min(sh[y.i],dmg);sh[y.i]-=ab;const real=Math.min(hp[y.i],dmg-ab);hp[y.i]-=real;let dr=0;const suck=q.sp&&SPELLS[q.sp].drain?2:info(x).f==='drain'?3:0;if(suck&&real>0){dr=Math.min(x.mhp-hp[x.i],Math.ceil(real/suck));hp[x.i]+=dr}L.push({by:x.i,to:y.i,hit,crit,dmg,ab,hp:hp[y.i],sh:sh[y.i],dr,hpx:hp[x.i],eff:q.eff,sp:q.sp})};
 blow(a,d,O);if(o.extra)blow(a,d,O);if(P)blow(d,a,P);if(O.twice)blow(a,d,O);else if(P&&P.twice)blow(d,a,P);return L}
function forecast(a,d,o={}){const O=odds(a,d,true,o),can=inRng(d,a)&&!o.nocounter&&!d.stun,P=can?odds(d,a):null;return{a:O,d:P,na:(O.twice?2:1)+(o.extra?1:0),nd:P?(P.twice&&!O.twice?2:1):0}}
// what it costs to step onto a tile; 99 is never
function stepCost(I,t){const c=TILES[t].c;if(I.fly)return t==='w'||t==='b'?99:1;if(c>9)return 99;const g=(GAIT[I.mount]||{})[t]??c;return I.climb&&g<9?1:g}
// every step open from a tile: [x, y, cost]. A leopard can also leap a single wall or gap
function stepsFrom(I,x,y){const L=[];for(const[X,Y]of near4(x,y)){const t=tileAt(X,Y),c=stepCost(I,t);if(c<9)L.push([X,Y,c]);else if(I.mount==='leopard'&&'vwb'.includes(t)){const p=2*X-x,q=2*Y-y,k=stepCost(I,tileAt(p,q));if(p>=0&&q>=0&&p<BW&&q<BH&&k<9)L.push([p,q,k+1])}}return L}
// movement: returns a map of tile -> {d, from}
function reach(u,mov){const I=info(u),M=new Map(),q=[[u.x,u.y,0]];mov=mov??I.mov;M.set(bk(u.x,u.y),{d:0,from:null});
 while(q.length){q.sort((a,b)=>a[2]-b[2]);const[x,y,d]=q.shift();if(M.get(bk(x,y)).d<d)continue;for(const[X,Y,c]of stepsFrom(I,x,y)){const v=unitAt(X,Y);if(v&&v.side!==u.side)continue;const n=d+c;if(n>mov)continue;const k=bk(X,Y),o=M.get(k);if(!o||o.d>n){M.set(k,{d:n,from:bk(x,y)});q.push([X,Y,n])}}}
 for(const[k,v]of M){const x=k%BW,y=k/BW|0,o=unitAt(x,y);v.stop=(!o||o===u)&&tileAt(x,y)!=='v'}return M}
const pathTo=(M,k)=>{const p=[];while(k!==null&&k!==undefined){p.unshift([k%BW,k/BW|0]);k=M.get(k).from}return p};
// try something as if u had already ridden to a spot
function asIf(u,M,s,f){const o=[u.x,u.y,u.steps];if(s){if(s.k!==bk(u.x,u.y))u.steps=(u.steps||0)+pathTo(M,s.k).length-1;u.x=s.x;u.y=s.y}const r=f();[u.x,u.y,u.steps]=o;return r}
// every (tile, foe) pair u could attack from here
function attackSpots(u,M,foes,r=info(u).rng){const o=[];for(const[k,v]of M){if(!v.stop)continue;const x=k%BW,y=k/BW|0;for(const f of foes){const d=Math.abs(f.x-x)+Math.abs(f.y-y);if(d>=r[0]&&d<=r[1])o.push({k,x,y,f,d:v.d})}}return o}
// ---- battlefield
function makeField(reg,kind){const T=Array(BW*BH).fill('g'),S=(x,y,t)=>{if(x>=0&&y>=0&&x<BW&&y<BH)T[bk(x,y)]=t},G0=(x,y)=>T[bk(x,y)],blob=(t,n,y0,y1)=>{let x=ri(0,BW-1),y=ri(y0,y1);for(let i=0;i<n;i++){if(x>=0&&y>=0&&x<BW&&y<BH&&G0(x,y)==='g')S(x,y,t);x+=ri(-1,1);y+=ri(-1,1)}};
 for(let i=0;i<7;i++){const y=ri(0,BH-1);S(Math.random()<.5?0:BW-1,y,'v')}for(let i=0;i<3;i++)S(ri(0,BW-1),0,'v');if(Math.random()<.55){const x=ri(2,5),y=ri(4,7);S(x,y,'v');S(x+1,y,'v');if(Math.random()<.5)S(x,y+1,'v')}
 blob('f',5,3,8);blob('f',5,1,9);blob('h',4,3,7);blob('r',4,2,9);if(reg===3){blob('x',5,2,8);blob('x',4,3,9)}
 const n=kind==='gate'?6:ri(2,5);for(let i=0;i<n;i++){const x=ri(0,BW-1),y=ri(2,8);if(G0(x,y)==='g')S(x,y,'w')}if(Math.random()<.65)S(ri(1,BW-2),ri(4,8),'s');
 if(Math.random()<.6||kind==='gate'){let x=ri(2,5);for(let y=BH-1;y>=0;y--){if('gfr'.includes(G0(x,y)))S(x,y,'p');if(Math.random()<.35){x=clamp(x+ri(-1,1),1,BW-2);if('gfr'.includes(G0(x,y)))S(x,y,'p')}}}
 for(let y=BH-3;y<BH;y++)for(let x=1;x<BW-1;x++)if('vwx'.includes(G0(x,y))||y>BH-3&&'fr'.includes(G0(x,y)))S(x,y,'g');if(kind==='gate')for(let y=0;y<3;y++)for(let x=2;x<6;x++)S(x,y,'p');return T}
function connected(T){const s=bk(3,BH-2),seen=new Set([s]),q=[s];while(q.length){const k=q.pop();for(const[x,y]of near4(k%BW,k/BW|0)){const j=bk(x,y);if(!seen.has(j)&&!'vw'.includes(T[j])){seen.add(j);q.push(j)}}}let bad=0;T.forEach((t,i)=>{if(!'vw'.includes(t)&&!seen.has(i)){T[i]='v';bad++}});return bad<9}
const deployMax=()=>has('council')?6:5;
const canFight=c=>c.hp>=Math.max(1,maxHp(c)*.25);
function startBattle(kind,ids,o={}){const reg=G.region,th=o.threat??threat()+(kind==='raid'&&!o.human?(G.hits||0)*1.2:0);B={kind,reg,n:1,tl:[],u:[],turn:1,side:0,sup:{shot:best('ballista'),med:best('infirmary')},save:has('radiant')?1:0,blk:[],kills:0,dead:[],gone:{},o,tod:(G.time/DAY)%1};
 for(let i=0;i<30;i++){const T=makeField(reg,kind);if(connected(T)&&T.filter(t=>t!=='v').length>66){B.tl=T;break}B.tl=T}
 const freeIn=(y0,y1,x0=0,x1=BW-1)=>{const a=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(TILES[tileAt(x,y)].c<9&&!unitAt(x,y))a.push([x,y]);return pick(a)||[3,BH-2]};
 const spots=[[3,10],[4,10],[2,10],[5,10],[3,11],[4,11]];ids.forEach((id,i)=>{B.u.push(unitFromCrew(crew(id),...spots[i]))});
 const pool=o.human?['raider','raider','cutter',...reg?['rustler']:[]]:REGFOES[reg].filter(f=>!FOES[f].human||Math.random()<.4),n=clamp(ids.length+({fight:0,nest:1,rescue:-1,raid:1,gate:2}[kind]||0)+Math.floor(reg*.6)-(G.mode==='gentle'||!reg&&G.map.y>MH/2?1:0),2,10);
 const obj=kind==='gate'?{k:'boss'}:kind==='nest'?{k:'cap'}:kind==='rescue'?{k:'rescue'}:kind==='raid'?{k:'hold',n:5}:pick([{k:'rout'},{k:'rout'},{k:'hold',n:5},{k:'cap'}]);B.obj=obj;
 const lv=()=>Math.max(0,th+rnd(-1,.8));for(let i=0;i<(obj.k==='hold'?n-1:n);i++){const id=reg===0&&th<1.6&&i>1?pick(['husk','hound']):pick(pool),far=i<n/2;const[x,y]=freeIn(far?0:3,far?3:6);B.u.push(unitFromFoe(id,lv(),x,y,{ag:obj.k==='hold'||Math.random()<.45}))}
 if(obj.k==='cap'){const f=alive(1)[0];Object.assign(f,unitFromFoe(f.f,th+1.5,f.x,f.y,{cap:1}),{i:f.i})}
 if(kind==='gate'){const S=BOSSES[reg],st={};const f=1+(G.plus||0)*.35;STATS.forEach((s,i)=>st[s]=Math.round(S.b[i]*(G.mode==='gentle'&&i<2?.88:1)*f));const spot=[3,1];const w=unitAt(...spot);if(w){const q=freeIn(0,4);w.x=q[0];w.y=q[1]}B.u.push({i:B.n++,side:1,boss:reg+1,lv:6+reg*5,x:3,y:1,st,hp:st.hp,mhp:st.hp,sh:0,cd:0,fc:-1,ag:0,sp:S.spells})}
 if(kind==='rescue'){const c=o.cast||newCrew(null,Math.max(1,avgLv()));B.cast=c;const[x,y]=freeIn(4,6,1,6);const u=unitFromCrew(c,x,y);u.cast=1;B.u.push(u)}
 return B}
const objText=()=>({rout:'Defeat every foe',boss:`Defeat ${B.kind==='gate'?BOSSES[B.reg].n.replace(/^The /,'the '):'the captain'}`,cap:'Defeat the captain (red banner)',hold:`Hold out for ${B.obj.n} turns, or defeat every foe`,rescue:'Defeat every foe and keep the castaway alive'})[B.obj.k];
function judge(){ // 1 won, -1 lost, 0 still going
 if(!alive(0).length)return-1;const f=alive(1);if(!f.length)return 1;if(B.obj.k==='boss'&&!f.some(u=>u.boss))return 1;if(B.obj.k==='cap'&&!f.some(u=>u.cap))return 1;if(B.obj.k==='hold'&&B.turn>B.obj.n)return 1;return 0}
function hurt(u,n){const ab=Math.min(u.sh,n);u.sh-=ab;n-=ab;u.hp=Math.max(0,u.hp-n);return n}
function onDeath(u){ // fallen fighters: one may be saved per battle, gentle mode wounds instead of killing
 if(u.hp>0||u.gone)return null;u.gone=1;if(u.side===1){B.kills++;G.stat.kills++;return'foe'}const c=crewOf(u);if(!c)return null;const s=B.save>0||G.mode==='gentle';if(B.save>0)B.save--;B.dead.push({id:c.id,saved:s?1:0});return s?'saved':'lost'}
const xpFor=(a,d,kill)=>{const la=info(a).lv,ld=info(d).lv+(d.boss?4:0);return clamp(Math.round((kill?34:11)+(ld-la)*(kill?4:1.5)+(d.boss&&kill?40:0)+(d.cap&&kill?14:0)),2,95)};
function healAmt(u){const c=crewOf(u);return 9+Math.round(statOf(c,'pow')*.5)+c.wt*3+(FLAGOF(c)==='lumi'?6:0)}
// ---- casting
const castsLeft=(u,k)=>(u.c?castsOf(crewOf(u),k):SPELLS[k].t>3?1:2)-((u.cs||{})[k]||0),spend=(u,k)=>{u.cs=u.cs||{};u.cs[k]=(u.cs[k]||0)+1};
// who else is caught when a spell lands on d
function caught(u,d,S){const O=alive(1-u.side).filter(f=>f!==d);if(S.area)return O.filter(f=>S.area>1?Math.max(Math.abs(f.x-d.x),Math.abs(f.y-d.y))<=1:md(f,d)===1);if(S.jump)return O.filter(f=>md(f,d)<=2).sort((a,b)=>md(a,d)-md(b,d)).slice(0,S.jump);return[]}
const spellDmg=(u,f,k,part=1)=>Math.max(1,Math.round(odds(u,f,false,{sp:k}).dmg*part));
// what a spell leaves behind. Mammoths shrug off anything that would hold them, and bosses can only be slowed
function afflict(f,a){if(!a||f.hp<=0)return'';if(a!=='hexed'){if(info(f).mount==='mammoth')return'Unmoved';if(f.boss)a='slow'}f[a]=1;return TERMS[a][0]}
const healOf=(u,S)=>S.m>90?999:S.m+Math.round(statOf(crewOf(u),'pow')*.5+crewOf(u).lv*.3);
const shieldOf=(u,S)=>S.m+Math.floor(crewOf(u).lv/3);
const cure=f=>{f.pin=f.slow=f.stun=f.shaken=f.hexed=f.rend=0};
const BUFFT={haste:1,focus:2,skin:3,regen:3};
// ---- enemy thinking
function aiPlan(u){if(u.stun)return null;const M=reach(u),foes=alive(0);let bestS=null,bv=-1e9;
 if(FOES[u.f]?.heal){const hurt=alive(1).filter(f=>f!==u&&f.hp<f.mhp*.7).sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp);for(const f of hurt)for(const[k,v]of M)if(v.stop&&Math.abs(k%BW-f.x)+Math.abs((k/BW|0)-f.y)<=2)return{move:pathTo(M,k),mend:f}}
 for(const sp of[null,...(u.sp||[]).filter(k=>castsLeft(u,k)>0)])for(const s of attackSpots(u,M,foes,sp?SPELLS[sp].r:undefined))asIf(u,M,s,()=>{const O=odds(u,s.f,true,{sp}),Z=sp&&SPELLS[sp],exp=O.dmg*O.hit/100*(O.twice?2:1);const can=inRng(s.f,u),P=can?odds(s.f,u):null;const T=TILES[tileAt(s.x,s.y)];
  let v=exp*2+(exp>=s.f.hp+s.f.sh?26:0)+(O.dmg*(O.twice?2:1)>=s.f.hp+s.f.sh?10:0)-(P?P.dmg*P.hit/100*.6:0)+(T.df||0)+(T.av||0)*.06-(T.burn||0)-s.d*.05;if(Z)v+=caught(u,s.f,Z).reduce((n,f)=>n+spellDmg(u,f,sp,Z.sp)*1.6,0)+(Z.ail?3:0)-2;if(s.f.cast)v+=1;if(exp<=0)v-=8;v+=Math.random()*1.5;if(v>bv){bv=v;bestS={...s,sp}}});
 if(bestS)return{move:pathTo(M,bestS.k),hit:bestS.f,sp:bestS.sp};
 // nobody in reach: advance if aggressive or if someone has come close
 const nr=foes.reduce((m,f)=>md(f,u)<md(m,u)?f:m,foes[0]);if(!nr||!info(u).mov)return null;if(!u.ag&&u.hp>=u.mhp&&md(nr,u)>info(u).mov+3)return null;if(u.boss&&u.hp>=u.mhp)return null;
 let near=null,bd=1e9;for(const[k,v]of M){if(!v.stop)continue;const x=k%BW,y=k/BW|0;const d=fieldDist(u,x,y,nr)+(TILES[tileAt(x,y)].burn?1:0);if(d<bd){bd=d;near=k}}
 return near!==null&&near!==bk(u.x,u.y)?{move:pathTo(M,near)}:null}
const _fd=new Map();function fieldDist(u,x,y,t){ // walking distance to the target, ignoring units
 const I=info(u),k=B.turn+'|'+t.i+'|'+t.x+t.y+'|'+(I.fly?'fly':I.mount||'')+'|'+B.tl.join('');let D=_fd.get(k);if(!D){if(_fd.size>40)_fd.clear();D=new Float32Array(BW*BH).fill(999);const q=[[t.x,t.y]];D[bk(t.x,t.y)]=0;while(q.length){const[a,b]=q.shift(),d=D[bk(a,b)];for(const[X,Y,c]of stepsFrom(I,a,b)){if(d+c<D[bk(X,Y)]){D[bk(X,Y)]=d+c;q.push([X,Y])}}}_fd.set(k,D)}return D[bk(x,y)]}
// ---- turn bookkeeping
function startSide(s){B.side=s;const ev=[];if(s===1){const hurt=alive(1).filter(f=>f.hp<f.mhp);for(const u of alive(1))if(!u.boss&&hurt.some(f=>md(f,u)<=3))u.ag=1} // hurt one, and those nearby come running
 for(const u of alive(s)){u.done=0;u.moved=0;u.steps=0;u.again=0;u.free=0;u.wall=0;if(s===0){u.smoke=0;for(const k of['cd','oil','focus','skin'])if(u[k])u[k]--;if(u.stun){u.done=1;ev.push([u,'Frozen','#90e0ff'])}}const T=TILES[tileAt(u.x,u.y)],I=info(u);if(!I.fly&&T.heal&&u.hp<u.mhp){u.hp=Math.min(u.mhp,u.hp+T.heal);ev.push([u,'+'+T.heal,'#a6e6c0'])}const rg=(I.f==='grove'&&T.av?6:0)+(I.f==='winter'?5:0)+(u.regen?8:0);if(u.regen)u.regen--;if(rg&&u.hp<u.mhp){const n=Math.min(rg,u.mhp-u.hp);u.hp+=n;ev.push([u,'+'+n,'#a6e6c0'])}if(!I.fly&&T.burn&&u.hp>1){const n=Math.min(u.hp-1,T.burn);u.hp-=n;ev.push([u,'-'+n,'#ff9430'])}}
 return ev}
function endSide(s){for(const u of alive(s))u.pin=u.slow=u.stun=u.shaken=u.haste=0;if(s===0){const A=alive(0);for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)if(md(A[i],A[j])<=2&&crew(A[i].c)&&crew(A[j].c))addBond(A[i].c,A[j].c,md(A[i],A[j])===1?2:1)}
 if(s===1){B.turn++;for(const b of B.blk)b.t--;for(const b of B.blk.filter(b=>b.t<=0))B.tl[bk(b.x,b.y)]=b.o;B.blk=B.blk.filter(b=>b.t>0);
  if(B.obj.k==='hold'&&B.turn<=B.obj.n-1&&alive(1).length<8){const e=[];for(let x=0;x<BW;x++)for(const y of[0,1])if(TILES[tileAt(x,y)].c<9&&!unitAt(x,y))e.push([x,y]);const n=G.region>1?2:1;for(let i=0;i<n&&e.length;i++){const[x,y]=e.splice(Math.random()*e.length|0,1)[0];B.u.push(unitFromFoe(B.o.human?pick(['raider','cutter',...B.reg?['rustler']:[]]):pick(REGFOES[B.reg].filter(f=>!FOES[f].human)),(B.o.threat??threat())-.6,x,y,{ag:1}))}}}}
// ---- what the arts do, apart from the animation. t: target unit or tile
const ARTS={
 Flurry:{t:'foe'},'Pinning Shot':{t:'foe'},Cleave:{t:'foe'},Charge:{t:'foe'},'Fleet Shot':{t:'foe'},Dragonfire:{t:'line'},Stampede:{t:'line'},Pounce:{t:'foe'},Rend:{t:'foe'},'Runed Edge':{t:'foe'},Smite:{t:'foe'},Roar:{t:'self'},Earthshaker:{t:'self'},Wellspring:{t:'self'},Firestorm:{t:'foe'},Gust:{t:'adj'},'Shield Wall':{t:'self'},Radiance:{t:'self'},'Raise Block':{t:'tile'}};
const artCd=u=>{const c=crewOf(u);const f=FLAGOF(c);return f==='arch'?1:CLASSES[c.cls].cd-(f==='wyrm'?1:0)};
// the tiles in one direction, until a wall: dragonfire and flame waves cross open sky, an elephant needs ground
function fireLine(u,dx,dy,n=info(u).f==='wyrm'?5:3,stop='wb'){const L=[];for(let i=1;i<=n;i++){const x=u.x+dx*i,y=u.y+dy*i;if(x<0||y<0||x>=BW||y>=BH||stop.includes(tileAt(x,y)))break;L.push([x,y])}return L}
const stampede=(u,dx,dy)=>fireLine(u,dx,dy,3,'wbvh');
const trample=u=>{if(info(u).mount==='elephant'&&'fr'.includes(tileAt(u.x,u.y)))B.tl[bk(u.x,u.y)]='g'};
const fireDmg=(u,f)=>{const I=info(u);return Math.max(1,I.st.pow+I.mt-info(f).st.res)};
function gustEnd(u,d){const dx=Math.sign(d.x-u.x),dy=Math.sign(d.y-u.y);let x=d.x,y=d.y,off=false;for(let i=0;i<2;i++){const X=x+dx,Y=y+dy,out=X<0||Y<0||X>=BW||Y>=BH;if(out||tileAt(X,Y)==='v'){if(info(d).fly){if(out)break;x=X;y=Y;continue}if(d.boss)break;x=X;y=Y;off=true;break}if(TILES[tileAt(X,Y)].c>9||unitAt(X,Y))break;x=X;y=Y}return{x,y,off}}
// ---- rewards and consequences. Returns lines for the results panel
function settle(result){const r=G.region,out={won:result>0,gain:{},lost:[],saved:[]};B.end=1;
 for(const u of B.u)if(u.c&&u.hp>0){const c=crew(u.c);if(c)c.hp=Math.min(maxHp(c),Math.max(1,u.hp))}
 for(const d of B.dead){const c=crew(d.id);if(B.cast&&d.id===B.cast.id){B.castLost=1;continue}if(!c)continue;if(d.saved){c.hp=1;out.saved.push(c.name)}else{out.lost.push(c.name);G.fallen.push({name:c.name,cls:c.adv||c.cls,g:c.g,lv:c.lv,day:G.day,look:c.look,kills:c.kills,reg:r});B.gone[c.id]=c;G.crew=G.crew.filter(q=>q!==c);if(c.charm)G.items[c.charm]=(G.items[c.charm]||0)+1;for(const k in G.bonds)if(k.split('|').includes(c.id))delete G.bonds[k];G.bills=G.bills.filter(b=>b.c!==c.id)}}
 if(result>0){G.stat.wins++;const m={fight:1,rescue:.7,nest:1.8,raid:.8,gate:3}[B.kind]||1,k=1+r*.35;out.gain={coin:Math.round((9+ri(0,4))*m*k*(B.o.human?1.5:1)),ore:Math.round((5+ri(0,3))*m*k),lumen:Math.round((3+ri(0,2))*m*k),gloam:Math.max(1,Math.round(B.kills*.6)),insight:Math.round((7+r*5)*m*(B.u.some(u=>u.c&&u.hp>0&&info(u).f==='archive')?1.5:1))};give(out.gain);
  if(B.cast&&!B.castLost){if(G.crew.length<beds()){const c=B.cast;c.hp=Math.max(1,B.u.find(u=>u.cast).hp);c.x=7;c.y=-1;G.crew.push(c);out.join=c}else out.nobed=B.cast.name}
  if(B.kind==='nest'&&Math.random()<.7){const n=Object.keys(ITEMS).filter(i=>!G.know[i]);if(n.length){const i=pick(n);G.know[i]=1;out.recipe=i}}}
 else G.ember=Math.max(0,G.ember-1);
 if(B.kind==='raid'&&!B.o.human)shakeOff();
 G.talks=G.talks.filter(t=>crew(t.a)&&crew(t.b));if(!G.crew.length||G.ember<=0)G.over=-1;return out}
