// scenery.js: skies, clouds, the island you dig, its rooms and its rooftops.
'use strict';
Buf.prototype.box=function(x,y,w,h,mat,s=.5,z=1,o={}){ // bevelled block
 const b=o.bev??.16;this.poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],mat,(X,Y)=>{let q=s;if(Y<y+1)q+=b*1.4;else if(X<x+1)q+=b;else if(X>x+w-1)q-=b;else if(Y>y+h-1)q-=b*1.2;if(o.tex)q+=o.tex(X-x,Y-y);return q},z,o)};
const REG=[
 {name:'Verdant Shelf',sky:{dawn:['#3b3a78','#b56a8c','#ffc493'],day:['#2f6fb8','#6fb8de','#d8efdc'],dusk:['#2d2a66','#a84f78','#ffa866'],night:['#0b0e2c','#1c2756','#3c4c86']},top:'green',tuft:'green',rock:'rock',leaf:['green','olive'],line:'Green shelves of meadow, still warm.'},
 {name:'Amberfall',sky:{dawn:['#4a3070','#c86f72','#ffd58c'],day:['#4a7cae','#a9c4c0','#fbe3ae'],dusk:['#3d2558','#c2553f','#ffb050'],night:['#140f2e','#33264f','#6a4668']},top:'haircop',tuft:'gold',rock:'copper',leaf:['red','gold'],line:'Forests that never finished autumn.'},
 {name:'Frostmere',sky:{dawn:['#3a4a8a','#8f8fc8','#ffd9d0'],day:['#4f8ac0','#a4d2e6','#f2fbfa'],dusk:['#2e3470','#7f64a8','#f3aebc'],night:['#070f2e','#15305e','#2f6b8c']},top:'frost',tuft:'white',rock:'deep',leaf:['teal','frost'],line:'A sea of ice that kept its shape when the ground left.'},
 {name:'Cinder Straits',sky:{dawn:['#33182e','#8c3230','#f09048'],day:['#4a2a3c','#a0503c','#f2a85c'],dusk:['#260f26','#7e1f2c','#ff6e30'],night:['#0f0716','#3a1020','#8c2a20']},top:'black',tuft:'ember',rock:'iron',leaf:['black','ember'],line:'The islands here still burn underneath.'},
 {name:'The Hush',sky:{dawn:['#0d0820','#3a1c5c','#8e5aa0'],day:['#120b2b','#3c2368','#9a78b8'],dusk:['#0b0618','#301448','#7a3a78'],night:['#04030c','#140a2a','#3c2360']},top:'purple',tuft:'voidlit',rock:'void',leaf:['purple','voidlit'],line:'No wind. No birds. Something is listening.'},
];
const mix3=(a,b,t)=>a.map((c,i)=>mixHex(c,b[i],t));
function skyCols(reg,tod){const S=REG[reg].sky; // tod 0..1; 0 = dawn
 const K=[[0,'dawn'],[.1,'day'],[.55,'day'],[.68,'dusk'],[.8,'night'],[.95,'night'],[1,'dawn']];for(let i=0;i<K.length-1;i++)if(tod<=K[i+1][0])return mix3(S[K[i][1]],S[K[i+1][1]],clamp((tod-K[i][0])/(K[i+1][0]-K[i][0]),0,1));return S.dawn}
const nightness=tod=>tod<.1?1-tod/.1:tod<.58?0:tod<.8?(tod-.58)/.22:1;
function paintSky(c,cols,h0=1){const w=c.width,h=c.height,g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,A=cols.map(hex),N=26,ramp=[];for(let i=0;i<=N;i++){const t=i/N,a=t<.5?A[0]:A[1],b=t<.5?A[1]:A[2],u=smooth(t<.5?t*2:t*2-1);ramp.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)])}
 for(let y=0;y<h;y++){const v=Math.min(1,y/(h*h0))*N;for(let x=0;x<w;x++){const C=ramp[Math.min(N,Math.floor(v+bayer(x,y)))],k=(y*w+x)*4;d[k]=C[0];d[k+1]=C[1];d[k+2]=C[2];d[k+3]=255}}g.putImageData(im,0,0)}
function cloudSprite(seed,big){return once('cl'+seed+big,()=>{const r=rng(seed*91+3),w=big?150:80,h=big?62:34,b=new Buf(w,h),n=big?20:11;for(let i=0;i<n;i++){const t=i/(n-1),x=w*.13+t*w*.74,env=Math.sin(t*Math.PI),R=(big?7:4)+env*(big?11:6)*(.6+r()*.5);b.ball(x+(r()-.5)*8,h*.76-env*h*.28*r()-R*.25,R,'cloud',r()*3,{same:1,tex:(X,Y)=>(fbm(X*.12,Y*.16,seed)-.5)*.35})}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(y>h*.76+Math.sin(x*.2+seed)*1.5+(fbm(x*.1,1,seed)-.5)*5)b.m[y*w+x]=-1;return b.out({outline:false,ao:99})})}
const cloudTint=(seed,big,col,a)=>once('~ct'+seed+big+col+a,()=>tinted(cloudSprite(seed,big),col,a));
function farIsle(seed,reg,col,a){return once('~fi'+seed+reg+col+a,()=>{const r=rng(seed*37+1),w=70+r()*50|0,h=60,b=new Buf(w,h),R=REG[reg],y0=22;
 b.poly([[3,y0],[w-3,y0],...Array.from({length:12},(_,i)=>{const t=1-(i+.5)/12;return[3+t*(w-6),y0+4+Math.sin(t*Math.PI)*22+r()*8]})],R.rock,(x,y)=>.42-(y-y0)*.008+(fbm(x*.16,y*.1,seed)-.5)*.7,1);b.poly([[2,y0-2],[w-2,y0-2],[w-4,y0+3],[4,y0+3]],R.top,(x,y)=>.75+(hash(x|0,1)-.5)*.3-(y-y0)*.08,2);
 for(let i=0;i<4+r()*4;i++){const x=8+r()*(w-16),s=3+r()*4;b.cap(x,y0,1,x,y0-s,1,'wood',3);b.ball(x,y0-s-2,s*.8,R.leaf[i&1],4)}
 if(r()<.6){const x=w*.3+r()*w*.4;b.box(x,y0-14,6,13,'stone',.5,5);b.poly([[x-1,y0-14],[x+7,y0-14],[x+3,y0-20]],R.leaf[0],.6,6)}return tinted(b.out(),col,a)})}
// ---- ground materials
const MAT={ // hp: seconds of digging; y: what it yields
 soil:{ramp:'soil',hp:3,y:{stone:1},name:'Soil'},rock:{ramp:'stone',hp:5,y:{stone:2},name:'Rock'},deep:{ramp:'deep',hp:9,y:{stone:3},name:'Deepstone'},
 ore:{ramp:'stone',gem:'copper',hp:7,y:{ore:4},name:'Ore vein'},lumen:{ramp:'deep',gem:'frost',hp:7,y:{lumen:3},name:'Lumen crystal'},relic:{ramp:'deep',gem:'gold',hp:11,y:{relic:1},name:'Buried relic'}};
const CW=15,CELL=16;
function paintIsland(K){ // K.grid[y][x]: null (sky) | {m} solid | {o:1} dug out
 const R=K.grid.length,W=CW*CELL,H=R*CELL,pad=26,c=cv(W+pad*2,H+pad+34),g=c.getContext('2d'),im=g.createImageData(c.width,c.height),d=im.data,reg=K.biome||0,top=RAMPC[REG[reg].top].c;
 const at=(x,y)=>y<0||y>=R||x<0||x>=CW?null:K.grid[y][x],solid=(x,y)=>{const q=at(x,y);return q&&!q.o},open=(x,y)=>{const q=at(x,y);return q&&q.o},set=(X,Y,C)=>{const k=(Y*c.width+X)*4;d[k]=C[0];d[k+1]=C[1];d[k+2]=C[2];d[k+3]=255};
 const inside=(px,py)=>{ // ragged silhouette
  if(py<0)return false;const wob=(fbm(px*.09+3,py*.09,5)-.5)*11,wx=px+(px<W/2?-1:1)*wob,wy=py-(fbm(px*.12,2,9)-.35)*16;const cx=Math.floor(wx/CELL),cy=Math.floor(wy/CELL);return at(cx,cy)!==null&&at(cx,cy)!==undefined?true:at(Math.floor(px/CELL),Math.floor(py/CELL))!==null};
 for(let Y=0;Y<c.height;Y++)for(let X=0;X<c.width;X++){const px=X-pad,py=Y-10;if(!inside(px,py))continue;const cx=Math.floor(px/CELL),cy=Math.floor(py/CELL),q=at(cx,cy);
  if(q&&q.o){const fx=px-cx*CELL,fy=py-cy*CELL;let e=99;if(!open(cx-1,cy))e=Math.min(e,fx);if(!open(cx+1,cy))e=Math.min(e,15-fx);if(!open(cx,cy-1)&&cy>0)e=Math.min(e,fy);if(!open(cx,cy+1))e=Math.min(e,15-fy);
   const C=RAMPC[cy<5?'soil':'deep'].c,n=fbm(px*.14,py*.14,3);let l=n>.6?2:1;if(e<3+n*2)l=0;const s=e<2?.75:1;set(X,Y,C[l].map(v=>v*s));continue}
  const m=q?MAT[q.m]:MAT[cy<4?'soil':cy<8?'rock':'deep'],C=RAMPC[m.ramp].c;
  let n=fbm(px*.11,py*.13,cy>3?11:4),v=.12+n*.72;const fx=((px%CELL)+CELL)%CELL,fy=((py%CELL)+CELL)%CELL;
  // stones within the wall
  const gx=px/7+vnoise(px*.1,py*.1,2)*1.6,gy=py/5+vnoise(px*.1,py*.1,8)*1.6,sx=gx-Math.floor(gx+(Math.floor(gy)&1)*.5),sy=gy-Math.floor(gy);if(m.ramp!=='soil'){if(sy<.2)v-=.2;else if(sy<.42)v+=.09}else if(hash(px,py,3)>.965)v+=.25;
  if(q){let e=99;if(open(cx-1,cy))e=Math.min(e,fx);if(open(cx+1,cy))e=Math.min(e,15-fx);if(open(cx,cy-1))e=Math.min(e,fy);if(open(cx,cy+1))e=Math.min(e,15-fy);if(e===0)v=open(cx,cy-1)&&fy===0?.98:.05;else if(e<2)v+=open(cx,cy-1)&&fy<2?.32:.08;
   if((fx===0||fy===0)&&e>1)v-=.07}
  if(!inside(px-1,py)||!inside(px,py-1))v+=.26;if(!inside(px+1,py)||!inside(px,py+1))v-=.3;v-=clamp((py-H*.5)/H,0,.5)*.35;
  let col=C[clamp(Math.floor(v*6),0,5)];
  if(m.gem&&q){const G=RAMPC[m.gem].c,sd=cx*31+cy*17;for(let k=0;k<5;k++){const ax=3+hash(sd,k)*10,ay=3+hash(sd,k,2)*10,r=1.3+hash(sd,k,3)*1.6,dx=fx-ax,dy=fy-ay,dd=m.gem==='frost'?Math.abs(dx)*1.5+Math.abs(dy)*.7:Math.abs(dx)+Math.abs(dy);if(dd<r+.9){col=dd>r?C[0]:G[clamp(Math.round(4-(dx+dy)*.9),2,5)]}}}
  // turf
  if(cy===0||py<0){const hang=4+Math.floor(hash(px>>1,7)*4+Math.sin(px*.4)*1.4);if(py<hang&&!(q&&q.o))col=top[py<1?4:py<2?3:py<hang-1?2:1]}
  set(X,Y,col)}
 g.putImageData(im,0,0);
 // outline
 const o=cv(c.width,c.height),og=o.getContext('2d'),sh=tinted(c,'#120d1e',1);for(const[a,b]of[[1,0],[-1,0],[0,1]])og.drawImage(sh,a,b);og.drawImage(c,0,0);
 // hanging roots and moss under the edge
 const rr=rng(77);for(let i=0;i<16;i++){const x=pad+10+rr()*(W-20)|0;let y=c.height-1;const dt=d;while(y>0&&!dt[(y*c.width+x)*4+3])y--;const L=4+rr()*12;og.fillStyle=RAMP[i%3?'wood':REG[reg].leaf[0]][1];for(let k=0;k<L;k++)og.fillRect(x+Math.round(Math.sin(k*.5+i)*1.2),y+k,1,1)}
 // ladders in open shafts
 for(let y=0;y<R;y++)for(let x=0;x<CW;x++)if(open(x,y)&&!K.grid[y][x].r&&(open(x,y+1)||open(x,y-1)||y===0)&&(y===0||open(x,y-1)||open(x,y+1))){if(!(open(x,y+1)||y===0&&open(x,1)||open(x,y-1)&&!(solid(x,y+1)&&false)))continue;const X=pad+x*CELL,Y=10+y*CELL,w=RAMP.wood;og.fillStyle=w[1];og.fillRect(X+4,Y,2,16);og.fillRect(X+10,Y,2,16);og.fillStyle=w[4];og.fillRect(X+4,Y,1,16);og.fillRect(X+10,Y,1,16);for(let k=2;k<16;k+=4){og.fillStyle=w[4];og.fillRect(X+5,Y+k,6,1);og.fillStyle=w[1];og.fillRect(X+5,Y+k+1,6,1)}}
 o.pad=pad;o.top=10;return o}
// ---- rooftops, one skyline per age
function house(b,x,y,w,h,wall,roof,z,o={}){b.box(x,y-h,w,h,wall,.52,z,{tex:(X,Y)=>o.timber&&(X%7<1||Y%8<1)?-.3:(hash(X>>1,Y>>1,9)-.5)*.13});const rh=o.rh||w*.55;b.poly([[x-3,y-h+1],[x+w*.5,y-h-rh],[x+w+3,y-h+1]],roof,(X,Y)=>.62-(X-x-w*.5)/w*.5+((Y|0)%3===0?-.16:0)+(hash((X+(Y%3)*2)>>2,Y/3|0)-.5)*.16,z+2);if(o.door!==0){b.box(x+w*.5-2.5,y-8,5,8,'wood',.35,z+3);b.px(x+w*.5+1,y-4,'gold',4,z+9)}
 for(const q of o.win||[]){b.box(x+q[0],y-q[1],4,5,'ember',.8,z+3,{bev:.05})}}
function tower(b,x,y,w,h,wall,roof,z,o={}){b.box(x,y-h,w,h,wall,.5,z,{tex:(X,Y)=>((Y|0)%5===0||((X+((Y/5|0)&1)*4)|0)%8===0?-.13:0)-(X/w-.4)*.3});b.box(x-2,y-h-3,w+4,4,wall,.62,z+1);if(o.flat){for(let i=0;i<w+4;i+=5)b.box(x-2+i,y-h-7,3,5,wall,.62,z+1)}else b.poly([[x-4,y-h-2],[x+w*.5,y-h-(o.rh||w*1.5)],[x+w+4,y-h-2]],roof,(X,Y)=>.66-(X-x-w*.5)/w*.55+((Y|0)%4===0?-.14:0),z+2);
 for(let i=0;i<(o.n||2);i++)b.box(x+w*.5-1.5,y-h+7+i*12,3,6,'ember',.82,z+3,{bev:.04});if(o.flag){const X=x+w*.5,Y=y-h-(o.rh||w*1.5);b.cap(X,Y,.7,X,Y-9,.7,'gold',z+3)}}
function tree(b,x,y,s,leaf,z,seed=1){b.cap(x,y,1.5*s,x+1,y-9*s,1*s,'wood',z);const r=rng(seed*13+5);for(let i=0;i<9;i++)b.ball(x+(r()-.5)*13*s,y-(12+r()*9)*s,(3.2+r()*2.6)*s,leaf,z+1+r()*2,{same:i>0,tex:(X,Y)=>(hash(X|0,Y|0,seed)-.5)*.35})}
function pine(b,x,y,s,leaf,z){b.cap(x,y,1.2*s,x,y-6*s,1*s,'wood',z);for(let i=0;i<4;i++){const w=(9-i*2)*s,Y=y-(4+i*6)*s;b.poly([[x-w,Y],[x,Y-10*s],[x+w,Y]],leaf,(X)=>.58-(X-x)/w*.24,z+1+i*.2)}}
function paintSurface(age,reg){return once('sf'+age+reg,()=>{const W=CW*CELL,H=150,b=new Buf(W+40,H),R=REG[reg],y=H-4;b.ox=20;const T=reg===2||reg===4?pine:tree;
 T(b,10,y,1.1,R.leaf[0],-6,1);T(b,226,y,1.2,R.leaf[1],-6,2);T(b,30,y,.8,R.leaf[1],-7,3);
 if(age===0){ // camp
  b.poly([[44,y],[62,y-26],[80,y]],'cream',(X)=>.72-(X-62)*.022,0);b.poly([[62,y-26],[80,y],[70,y]],'cream',.34,1);b.poly([[58,y],[62,y-15],[66,y]],'soil',.12,2);b.cap(62,y-26,.8,62,y-33,.8,'wood',3);
  b.poly([[146,y],[161,y-21],[176,y]],'red',(X,Y)=>.6-(X-161)*.02+((X|0)%6<3?.2:0),0);b.poly([[158,y],[161,y-12],[164,y]],'soil',.1,2);for(const[x,s]of[[186,8],[195,6],[189,5]])b.box(x,y-s-(x===189?8:0),s,s,'wood',.55,2,{tex:(X,Y)=>X===Y?-.2:0});b.cap(92,y,1.3,92,y-24,1.1,'wood',0);b.cap(134,y,1.3,134,y-24,1.1,'wood',0);b.cap(90,y-24,1.4,136,y-24,1.4,'wood',1)}
 else{
  if(age===1){house(b,38,y,30,18,'cream','red',1,{timber:1,win:[[4,13],[22,13]]});house(b,72,y,18,14,'cream','haircop',0,{timber:1,win:[[2,11]],door:0});tower(b,150,y,16,36,'stone','blue',1,{flag:1});house(b,172,y,24,16,'cream','red',2,{timber:1,win:[[3,12],[17,12]]});}
  if(age===2){tower(b,34,y,18,48,'stone','blue',0,{flag:1,n:3});house(b,50,y,34,24,'stone','blue',2,{win:[[4,18],[13,18],[26,18],[4,9],[26,9]]});tower(b,82,y,12,34,'stone','blue',1);tower(b,142,y,14,40,'stone','blue',0,{n:2});house(b,154,y,36,22,'cream','blue',2,{timber:1,win:[[4,16],[14,16],[28,16]]});tower(b,186,y,18,58,'stone','blue',1,{flag:1,n:4})}
  if(age===3){tower(b,28,y,20,60,'white','blue',0,{flag:1,n:4});b.box(44,y-32,48,32,'white',.52,1,{tex:(X,Y)=>(X|0)%12===0?-.18:0});for(let i=0;i<4;i++)b.box(48+i*12,y-26,4,12,'ember',.82,3,{bev:.04});for(let i=0;i<8;i++)b.box(44+i*6.2,y-37,4,6,'white',.62,2);tower(b,62,y,16,78,'white','gold',-1,{flag:1,n:2});tower(b,88,y,13,44,'white','blue',2,{n:3});tower(b,138,y,13,46,'white','blue',2,{n:3});b.box(148,y-34,40,34,'white',.5,1,{tex:(X,Y)=>(X|0)%10===0?-.18:0});for(let i=0;i<3;i++)b.box(153+i*12,y-27,4,12,'ember',.82,3,{bev:.04});tower(b,160,y,18,92,'white','gold',-1,{flag:1,n:3});tower(b,190,y,20,64,'white','blue',1,{flag:1,n:4})}
 }
 // the shaft head: a winch over the mine
 const m=age===3?'white':age===2?'stone':'wood';if(age>0){b.box(97,y-26,5,26,m,.55,4);}
 b.box(100,y-27,4,27,m,.52,5);b.box(136,y-27,4,27,m,.46,5);b.poly([[94,y-26],[120,y-41],[146,y-26]],age>1?'blue':age?'red':'wood',(X,Y)=>.66-(X-120)*.013+((Y|0)%4===0?-.12:0),6);b.ball(120,y-31,3.4,'gold',9);
 for(const x of[98,142]){b.cap(x,y-14,.8,x,y-9,.8,'iron',10);b.box(x-1.5,y-12,3,4,'ember',.86,11,{bev:.04})}
 for(let i=0;i<30;i++){const x=hash(i,4)*W;if(x>98&&x<142)continue;const k=hash(i,5);if(k<.3)b.px(x,y-2-k*4,['red','gold','white','rose'][i&3],4,20);b.cap(x,y+1,.6,x+(k-.5)*3,y-2-k*2,.5,R.tuft,12)}
 const o=b.out();o.base=H-4;return o})}
// ---- room interiors, 48 x 32
const RW=48,RH=32;
function roomShell(wall,floor,g,seed){const A=RAMP[wall],F=RAMP[floor];for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){let l=1;if(wall==='wood'||wall==='leather')l=(x%6===0)?0:hash(x,y>>2,seed)>.75?2:1;else{const r=y>>2,o=(r&1)*4;l=(y%4===0||(x+o)%8===0)?0:hash((x+o)>>3,r,seed)>.62?2:1}const v=1-Math.abs(x-24)/24*.25-(y<4?.2:0);g.fillStyle=`rgb(${hex(A[l]).map(q=>q*v|0)})`;g.fillRect(x,y,1,1)}
 g.fillStyle=A[0];g.fillRect(0,0,RW,2);g.fillStyle=F[4];g.fillRect(0,28,RW,1);g.fillStyle=F[3];g.fillRect(0,29,RW,1);g.fillStyle=F[2];g.fillRect(0,30,RW,1);g.fillStyle=F[1];g.fillRect(0,31,RW,1);g.fillStyle=F[1];for(let x=(seed%5)+3;x<RW;x+=9)g.fillRect(x,29,1,2);
 for(const x of[0,RW-2]){g.fillStyle=RAMP.wood[2];g.fillRect(x,0,2,28);g.fillStyle=RAMP.wood[x?0:4];g.fillRect(x?x+1:0,0,1,28)}g.fillStyle=RAMP.wood[3];g.fillRect(0,0,RW,2);g.fillStyle=RAMP.wood[5];g.fillRect(0,0,RW,1);g.fillStyle='rgba(8,6,20,.45)';g.fillRect(2,2,RW-4,2)}
const ROOMART={ // props(b, level): f = floor line
 heart:['stone','stone',(b,l)=>{b.cap(24,28,9,24,28,9,'iron',0);b.box(12,24,24,4,'iron',.5,2);b.box(15,21,18,4,'gold',.55,3);for(const x of[10,34]){b.box(x,8,4,20,'iron',.5,3);b.box(x-1,7,6,2,'gold',.7,4)}b.cap(12,6,1.3,36,6,1.3,'iron',2);for(let i=0;i<l;i++)b.ball(5+i*0,12+i*6,1.6,'ember',5,{b:.2})}],
 quarters:['wood','wood',(b,l)=>{for(const[x,y]of[[4,28],[4,17],[30,28],[30,17]].slice(0,l>1?4:3)){b.box(x,y-4,14,2,'wood',.5,2);b.box(x,y-6,14,3,['red','blue','teal'][l-1],.55,3);b.box(x+(x<20?0:10),y-7,4,3,'white',.75,4);b.box(x,y-9,1.4,9,'wood',.55,4);b.box(x+13,y-7,1.4,7,'wood',.45,4)}b.box(21,20,6,8,'wood',.52,2,{tex:(x,y)=>y>3&&y<5?-.25:0});b.ball(24,18,1.8,'ember',5,{b:.25});b.box(20,7,8,7,'navy',.4,1);b.px(23,9,'white',5);b.px(26,11,'white',5)}],
 garden:['stone','wood',(b,l)=>{for(let i=0;i<4;i++){const x=4+i*11;b.box(x,24,9,4,'wood',.5,2);b.box(x+1,23,7,2,'soil',.45,3)}b.box(4,5,40,2,'iron',.6,1);for(let i=0;i<5;i++)b.box(7+i*8,7,5,2,'frost',.9,2,{bev:0})}],
 library:['wood','wood',(b,l)=>{for(const x of l>1?[3,33]:[3]){b.box(x,5,12,23,'wood',.42,1);for(let s=0;s<4;s++)for(let i=0;i<5;i++)b.box(x+1+i*2,7+s*5.4,2,4,['red','blue','green','gold','purple','teal'][(i*3+s*5+x)%6],.55,2,{bev:.1})}b.box(18,20,13,2,'wood',.6,3);b.box(19,22,2,6,'wood',.45,2);b.box(28,22,2,6,'wood',.4,2);b.poly([[20,20],[24,18.4],[24,20]],'cream',.85,4);b.poly([[24,18.4],[28,20],[24,20]],'cream',.7,4);if(l>2){b.ball(24,10,4,'blue',3);b.cap(19,12,.6,29,8,.6,'gold',7)}else b.box(20,7,9,7,'cream',.72,1,{tex:(x,y)=>y%2===1&&x>1&&x<8?-.3:0});b.cap(30,19,.8,30,16,.8,'white',4)}],
 drill:['deep','stone',(b,l)=>{b.box(17,4,14,9,'iron',.52,3);b.box(15,6,3,5,'copper',.55,4);b.box(30,6,3,5,'copper',.5,4);b.ball(24,8.5,2.8,'gold',6);b.poly([[19,13],[29,13],[24,27]],'steel',(x,y)=>.6-(x-24)*.06+((y+x*.4)%4<1.4?-.28:0),4);b.poly([[12,28],[16,24],[32,24],[36,28]],'stone',.4,5);for(let i=0;i<4+l*2;i++)b.ball(37+hash(i)*8,26-hash(i,2)*3*l,2,i%3?'stone':'copper',6+i*.1);b.box(4,19,8,9,'wood',.5,2,{tex:(x,y)=>y%3<1?-.2:0})}],
 hearth:['stone','wood',(b,l)=>{b.box(17,10,14,18,'stone',.55,1,{tex:(x,y)=>((x+(y>>2&1)*3)%6<1||y%4<1)?-.18:0});b.box(15,8,18,3,'wood',.6,3);b.poly([[20,28],[20,18],[22,15],[26,15],[28,18],[28,28]],'black',.08,4);b.box(3,21,11,2,'wood',.6,3);b.box(4,23,2,5,'wood',.4,2);b.box(11,23,2,5,'wood',.4,2);b.box(35,21,10,2,'wood',.6,3);b.box(36,23,2,5,'wood',.4,2);b.box(42,23,2,5,'wood',.4,2);b.box(5,19,3,2,'gold',.7,4);b.box(37,18,3,3,'copper',.6,4);b.box(20,5,8,3,'red',.6,4);if(l>1){b.ball(6,9,3,'copper',2);b.ball(41,9,3,'copper',2)}}],
 infirmary:['white','wood',(b,l)=>{for(const x of l>1?[4,29]:[4]){b.box(x,22,15,3,'white',.7,3);b.box(x,25,15,1.6,'steel',.5,2);b.box(x,20,4,3,'cream',.8,4);b.box(x+5,22,10,3,'teal',.6,4);b.box(x+1,26,1.5,2,'steel',.4,2);b.box(x+12,26,1.5,2,'steel',.4,2)}b.box(20,6,9,12,'wood',.5,1);for(let s=0;s<2;s++)for(let i=0;i<3;i++)b.box(21+i*2.6,8+s*5,2,3,['red','green','frost'][(i+s)%3],.7,2,{bev:.1});b.box(37,7,6,2,'red',.6,2);b.box(39,5,2,6,'red',.6,2.1)}],
 barracks:['wood','stone',(b,l)=>{b.box(9,14,3,14,'wood',.5,2);b.ball(10.5,13,3.4,'leather',4);b.cap(5,18,1.3,16,18,1.3,'wood',3);b.ell(10.5,20,4,5,'red',4);b.box(29,8,16,2,'wood',.6,2);for(let i=0;i<4;i++){weapon(b,['sword','axe','lance','sword'][i],31+i*4,12,0,.4,l-1,{z:4})}b.box(28,20,17,8,'wood',.46,1,{tex:(x,y)=>x%5<1?-.2:0});b.box(19,6,7,9,'red',.55,1);b.poly([[19,15],[26,15],[22.5,18]],'red',.5,1);b.ball(22.5,10,1.8,'gold',3)}],
 forge:['stone','stone',(b,l)=>{b.box(3,9,15,19,'stone',.42,1,{tex:(x,y)=>((x+(y>>2&1)*3)%6<1||y%4<1)?-.18:0});b.poly([[5,25],[5,18],[8,15],[13,15],[16,18],[16,25]],'black',.08,3);b.box(7,2,7,8,'stone',.4,0);b.box(24,23,5,5,'wood',.4,2);b.poly([[20,18],[33,18],[31,21],[28,22],[28,24],[24,24],[24,22],[21,20.5]],'iron',(x,y)=>y<19?.95:.5,4);b.box(37,12,8,2,'wood',.55,2);for(let i=0;i<3;i++)weapon(b,['hammer','sword','axe'][i],38.5+i*3,15,0,.36,l-1,{z:4});b.box(37,22,8,6,'copper',.5,2,{tex:(x,y)=>y<1?.2:0});if(l>1)b.ball(41,21,2.2,'frost',4)}],
 ballista:['stone','wood',(b,l)=>{b.box(17,24,14,4,'wood',.5,2);b.cap(24,24,2,24,16,2,'wood',3);b.cap(14,20,2,35,11,2,'wood',5);for(const[a,c]of[[30,5],[36,19]])b.cap(32,12.5,1.7,a,c,1.1,'gold',6);b.cap(30,5,.5,20,17.5,.5,'white',4,{flat:0,b:.3});b.cap(36,19,.5,20,17.5,.5,'white',4,{flat:0,b:.3});b.cap(16,19,.9,38,9.5,.9,'steel',8);b.poly([[38,7],[43,7],[39,12]],'ember',.7,9);for(let i=0;i<l+2;i++)b.cap(5+i*2.3,27,.9,5+i*2.3,17,.9,i&1?'steel':'wood',2);b.box(3,24,12,4,'wood',.5,4)}],
 workshop:['wood','wood',(b,l)=>{b.box(5,19,22,3,'wood',.62,3);b.box(7,22,3,6,'wood',.42,2);b.box(22,22,3,6,'wood',.38,2);for(let i=0;i<9;i++)b.box(9+i%3*3,10+(i/3|0)*3,2.4,2.4,['copper','frost','stone'][(i*2+(i/3|0))%3],.6,2,{bev:.12});b.box(8,9,10,10,'leather',.3,1);b.box(20,16,4,3,'iron',.6,4);b.box(32,8,13,2,'wood',.6,3);b.box(32,16,13,2,'wood',.6,3);for(let i=0;i<4;i++){b.box(33+i*3,5,2,3,['red','frost','green','gold'][i],.65,3,{bev:.12});b.ball(34+i*3,15,1.4,['purple','copper','teal','rose'][i],3)}b.box(32,21,12,7,'wood',.48,2,{tex:(x,y)=>x%4<1?-.2:0});if(l>1)b.ball(38,20,2.6,'copper',4)}],
 ward:['navy','stone',(b,l)=>{b.box(12,24,24,4,'white',.5,2);for(const x of[11,34]){b.box(x,8,3,20,'white',.55,3);b.box(x-1,6,5,3,'gold',.65,4)}for(let i=0;i<5;i++)b.box(16+i*4,8,.9,16,'frost',.85,1,{bev:0});b.box(14,15,20,1,'storm',.8,4);b.ball(24,15,3+l*.6,'storm',6,{b:.1})}],
 star:['navy','wood',(b,l)=>{b.cap(24,28,1.4,24,19,1.4,'wood',2);b.cap(24,28,1.2,18,28,1.2,'wood',2);b.cap(24,28,1.2,30,28,1.2,'wood',2);b.cap(17,22,2.4,33,10,3.3,'gold',5);b.cap(33,10,3.5,34,9.2,3.5,'copper',7);b.box(4,18,10,2,'wood',.6,3);b.box(5,20,2,8,'wood',.4,2);b.box(11,20,2,8,'wood',.4,2);b.poly([[4,18],[7,15.6],[14,16.4],[13,18]],'cream',.8,4);b.ball(41,20,3.6,'blue',4);b.box(39,24,4,4,'wood',.5,3)}],
 engine:['iron','iron',(b,l)=>{b.ell(24,16,10,10,'copper',2);b.ell(24,16,7,7,'iron',5,{b:-.2});b.cap(3,20,2,15,20,2,'copper',1);b.cap(33,12,2,45,12,2,'copper',1);b.cap(40,12,2,40,28,2,'copper',1);b.box(3,23,10,5,'iron',.55,3);for(let i=0;i<l;i++)b.ball(5+i*3,25,1.2,'ember',6,{b:.2})}],
 still:['deep','stone',(b,l)=>{for(const x of l>1?[5,31]:[5]){b.box(x,24,12,4,'iron',.5,3);b.box(x+1,8,10,16,'frost',.3,1,{tex:(X,Y)=>X<2?.35:X>8?-.1:0});b.box(x,6,12,3,'copper',.6,3)}b.cap(17,9,1.4,31,9,1.4,'copper',2);b.cap(24,9,1.4,24,20,1.4,'copper',2);b.poly([[20,28],[21,22],[24,18],[27,22],[28,28]],'frost',(x)=>.8-(x-24)*.07,4)}]};
const roomStatic=(id,l)=>once('rm'+id+l,()=>{const c=cv(RW,RH),g=c.getContext('2d'),A=ROOMART[id];roomShell(A[0],A[1],g,id.length*7+id.charCodeAt(0));const b=new Buf(RW,RH);A[2](b,l);g.drawImage(b.out(),0,0);
 if(id==='garden'){const r=rng(5);for(let i=0;i<4;i++)for(let k=0;k<4;k++){const x=5+i*11+k*2,h=4+l*2+r()*3|0;for(let j=0;j<h;j++){g.fillStyle=RAMP.green[2+(j*3/h|0)];g.fillRect(x+Math.round(Math.sin(j*.6+k)*.7),22-j,1,1);if(j%2&&j<h-1){g.fillStyle=RAMP.green[4];g.fillRect(x+(j%4<2?-1:1),22-j,1,1)}}g.fillStyle=RAMP[['red','gold','rose','ember'][i]][3+(k&1)];g.fillRect(x,22-h,2,2)}}return c});
const flame=(g,x,y,s,t,ramp='ember')=>{const C=RAMP[ramp];for(let i=0;i<4;i++){const h=(s*(1-i*.23))*(1+.25*Math.sin(t*9+i*2)),w=(s*.62)*(1-i*.24);g.fillStyle=C[1+i+(i>2?1:0)];for(let j=0;j<h;j++){const q=w*(1-(j/h)**1.6),o=Math.sin(t*7+j*.8+x)*(j/h)*1.3;g.fillRect(Math.round(x-q+o),Math.round(y-j),Math.max(1,Math.round(q*2)),1)}}};
function roomLive(g,id,x,y,l,t,on){ // moving parts, drawn each frame
 if(!on&&id!=='heart')return;const C=(r,i)=>RAMP[r][i],px=(X,Y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x+X),Math.round(y+Y),w,h)};
 if(id==='heart'){const p=Math.sin(t*2)*.8;for(let i=0;i<4;i++){const r=6.2+l*.7-i*1.7+p*.4;g.fillStyle=C('ember',2+i);g.beginPath();for(let yy=-r;yy<=r;yy++){const w=Math.sqrt(r*r-yy*yy);g.fillRect(Math.round(x+24-w-(i?.6:0)),Math.round(y+14+yy-(i?.6:0)),Math.round(w*2),1)}}for(let i=0;i<5;i++){const a=t*1.4+i*TAU/5;px(24+Math.cos(a)*13,14+Math.sin(a)*4.5,2,1,C('ember',Math.sin(a)>0?4:2))}}
 else if(id==='hearth'){flame(g,x+24,y+27,8+l,t)}
 else if(id==='forge'){flame(g,x+10.5,y+24,6+l,t);if(Math.sin(t*3)>.6)for(let i=0;i<4;i++)px(26+Math.sin(t*20+i*2)*6,15-((t*20+i*5)%8),1,1,C('ember',5))}
 else if(id==='library')px(30,14+Math.sin(t*8)*.6,1,2,C('ember',4));
 else if(id==='drill'){for(let i=0;i<3;i++){const k=(t*6+i*4)%12;px(24-4+k*.33,14+k,Math.max(1,8-k*.6),1,C('steel',5))}for(let i=0;i<5;i++)px(16+hash(i,t*8|0)*16,25-hash(i,t*8|0,2)*5,1,1,C('stone',4))}
 else if(id==='ward'){for(let i=0;i<6;i++){const k=(t*8+i*5)%30;px(15+i*3.6,24-k*.55,1,2,C('storm',5))}}
 else if(id==='engine'){for(let i=0;i<6;i++){const a=t*4+i*TAU/6;for(let r=1;r<7;r++)px(24+Math.cos(a)*r-.5,16+Math.sin(a)*r-.5,1,1,C('gold',r>4?4:3))}px(23,15,3,3,C('ember',4))}
 else if(id==='still'){for(const X of l>1?[5,31]:[5])for(let i=0;i<5;i++)px(X+3+(i*3)%7,23-((t*7+i*3.3)%14),1,1,C('frost',5))}
 else if(id==='garden'){for(let i=0;i<3;i++)px(8+((t*3+i*13)%34),11+Math.sin(t*2+i*2)*3,1,1,C('ember',5))}
 else if(id==='star'){for(let i=0;i<7;i++)if(Math.sin(t*2+i*1.7)>0)px(6+i*6.1,4+(i*5)%9,1,1,C('white',5))}
}
const ROOMLIGHT={workshop:['#ffb868',24],heart:['#ff9440',46],quarters:['#ffb060',22],garden:['#a8f0e0',26],library:['#ffc070',24],drill:['#ffb060',16],hearth:['#ff8a3c',34],infirmary:['#d8fff0',22],barracks:['#ffb060',18],forge:['#ff7a30',34],ballista:['#ffb060',16],ward:['#b0a0ff',32],star:['#90b0ff',24],engine:['#ffae50',26],still:['#90e8ff',30]};
