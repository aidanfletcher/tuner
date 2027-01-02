// battleview.js: the board, the duel close-ups, and the touch controls for a fight.
'use strict';
const TS=32;
const GROUND=[{g:'green',lv:2.6,p:'soil',c:'rock'},{g:'olive',lv:2.9,p:'leather',c:'copper'},{g:'frost',lv:4,p:'deep',c:'deep'},{g:'iron',lv:1.3,p:'copper',c:'black'},{g:'purple',lv:1.2,p:'void',c:'void'}];
function tileTex(reg,t,x,y){const s=(x*7+y*13)%9;return once('tt'+reg+t+s,()=>{const c=cv(TS,TS),R=GROUND[reg],pth=t==='p',C=RAMPC[pth?R.p:R.g].f,r=rng(s*31+t.charCodeAt(0)+reg*7),lv=(pth?2.7:R.lv)/5,E=RAMPC.ember.f;
 const slab=(a,b)=>{const q=Math.floor(b/8),o=(q&1)*5+hash(q,s)*4,k=Math.floor((a+o)/11),fx=a+o-k*11,fy=b-q*8;return fx<.6||fy<.6?-.24:(hash(k,q,s)-.5)*.13+(fy<1.2?.12:fx<1.2?.06:fy>7.2?-.08:0)};
 pix(c,(a,b,i,j)=>{const n=fbm(a*.13+s*9,b*.15+s*5,reg);let v=lv+(n-.5)*.42+(hash(i,j,s)-.5)*.07;if(pth)v+=slab(a,b);else{const bl=hash(Math.floor(a*2),Math.floor(b*.7+hash(Math.floor(a*2),1)*3),s);if(bl>.8)v+=.1;else if(bl<.12)v-=.09}
  if(t==='x'){const h=Math.abs(fbm(a*.16+s*3,b*.16,reg+5)-.5);if(h<.016)return E[10];if(h<.034)return E[7];if(h<.055)return E[3];v-=.12}return C[clamp(Math.floor(v*FINE+bayer(i,j)*.6),0,FINE-1)]});
 const g=c.getContext('2d'),b=new Buf(TS,TS);if(!pth){const G0=R.g;for(let k=0;k<8;k++){const a=2+r()*28,d=5+r()*26;for(let q=-1;q<2;q++)b.poly([[a+q-.5,d],[a+q+.6,d],[a+q*2.1,d-2.6-r()*2]],G0,clamp((R.lv+1.7-Math.abs(q)*.8)/5,.1,.97),q)}
  if(t!=='x')for(let k=0;k<(r()<.45?3:0);k++){const a=4+r()*24,d=5+r()*24,m=['red','gold','frost','ember','voidlit'][reg];for(let q=0;q<5;q++)b.ball(a+Math.cos(q*TAU/5)*1.1,d+Math.sin(q*TAU/5)*1.1,.75,m,5,{same:q>0});b.ball(a,d,.6,'gold',8,{b:.2})}
  if(r()<.4){const a=4+r()*24,d=6+r()*22;for(let q=0;q<3;q++)b.ball(a+q*1.8,d+(q&1),1+r()*.7,'stone',3)}}
 dr(g,b.out({outline:false}),0,0);return c})}
const propTex=(reg,t,s)=>once('pt'+reg+t+s,()=>{const b=new Buf(48,60),R=REG[reg],r=rng(s*19+3);b.ox=24;b.oy=50;
 if(t==='f'){for(let i=0;i<2;i++)(reg===2||reg===4?pine:tree)(b,-7+i*13+r()*3,i*5-3,.95+r()*.25,R.leaf[(s+i)&1],i*20,s+i*3)}
 else if(t==='w'){b.box(-15,-34,30,14,'stone',.72,1,{tex:(x,y)=>(fbm(x*.2,y*.2,s)-.5)*.3});b.box(-15,-20,30,20,'stone',.4,2,{tex:(x,y)=>((y|0)%7===0||((x+((y/7|0)&1)*6)|0)%12===0?-.18:0)+(fbm(x*.2,y*.2,s)-.5)*.2});for(let i=0;i<5;i++)b.px(-13+r()*26,-19+r()*4,R.leaf[0],3,9)}
 else if(t==='b'){b.box(-15,-33,30,14,'rock',.78,1,{tex:(x,y)=>(hash(x>>2,y>>2,s)-.5)*.2+(hash(x*2,y*2,s)-.5)*.1});b.box(-15,-19,30,19,'rock',.5,2,{tex:(x,y)=>(hash(x>>2,y>>2,s+4)-.5)*.3+(hash(x*2,y*2,s)-.5)*.1});for(let i=0;i<4;i++)b.box(-14+i*7.5,-20,3,2,'gold',.7,4)}
 else if(t==='r'){for(let i=0;i<7;i++)b.ball(-11+r()*23,-9+r()*8,2+r()*4,reg===3?'iron':'stone',i,{b:.05})}
 else if(t==='s'){b.box(-9,-4,18,5,'white',.5,1);b.box(-5,-24,10,20,'white',.55,2,{tex:(x,y)=>(y|0)%6===0?-.12:0});b.box(-7,-27,14,4,'gold',.6,3);b.ball(0,-33,4,'teal',5,{b:.2})}
 return b.out()});
function paintBoard(){const W=BW*TS+24,H=BH*TS+60,c=cv(W,H),g=c.getContext('2d'),R=GROUND[B.reg];
 const solid=(x,y)=>tileAt(x,y)!=='v';
 for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){if(!solid(x,y))continue;const X=12+x*TS,Y=y*TS+8;
  if(!solid(x,y+1)){const F=RAMPC[R.c].f,cl=cv(TS,46);pix(cl,(i,j)=>{const wx=x*TS+i,D=20+(fbm(wx*.12,y*3,5)-.3)*34;if(j>D)return null;const q=Math.floor((j+Math.floor(wx/8)*3)/7),fy=(j+Math.floor(wx/8)*3)/7-q,v=.84-j/D*.7+(fbm(wx*.12,j*.2+y*7,2)-.5)*.42+(hash(Math.floor(wx/8),q,y)-.5)*.14-(fy<.1||wx%8<.5?.16:fy<.24?-.08:0);return F[clamp(Math.floor(v*FINE),0,FINE-1)]});dr(g,cl,X,Y+TS)}}
 for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const t=tileAt(x,y);if(t==='v')continue;const X=12+x*TS,Y=y*TS+8,h=t==='h';dr(g,tileTex(B.reg,h||t==='f'||t==='r'||t==='s'||t==='w'||t==='b'?'g':t,x,y),X,Y);
  g.fillStyle='rgba(10,8,30,.13)';g.fillRect(X,Y+TS-1,TS,1);g.fillRect(X+TS-1,Y,1,TS);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(X,Y,TS,1);g.fillRect(X,Y,1,TS);
  if(!solid(x-1,y)){g.fillStyle='rgba(255,255,230,.3)';g.fillRect(X,Y,1,TS)}if(!solid(x,y-1)){g.fillStyle='rgba(255,255,230,.38)';g.fillRect(X,Y,TS,1)}if(!solid(x+1,y)){g.fillStyle='rgba(10,5,30,.45)';g.fillRect(X+TS-2,Y,2,TS)}if(!solid(x,y+1)){g.fillStyle='rgba(255,255,230,.25)';g.fillRect(X,Y+TS-1,TS,1)}}
 // raised ground sits seven pixels proud
 for(let y=0;y<BH;y++)for(let x=0;x<BW;x++)if(tileAt(x,y)==='h'){const X=12+x*TS,Y=y*TS+8;dr(g,tileTex(B.reg,'g',x,y),X,Y-7);g.fillStyle='rgba(255,250,200,.24)';g.fillRect(X,Y-7,TS,TS);if(tileAt(x,y-1)!=='h'){g.fillStyle='rgba(255,255,230,.55)';g.fillRect(X,Y-7,TS,1)}if(tileAt(x-1,y)!=='h'){g.fillStyle='rgba(255,255,230,.35)';g.fillRect(X,Y-7,1,TS)}if(tileAt(x+1,y)!=='h'){g.fillStyle='rgba(10,5,30,.4)';g.fillRect(X+TS-1,Y-7,1,TS)}if(tileAt(x,y+1)!=='h'){const F=RAMPC[R.c].f,cl=cv(TS,7);pix(cl,(i,j)=>F[clamp(Math.floor((.74-j*.07+(fbm(i*.3+x*9,j*.4,3)-.5)*.4-(i%6<.5?.12:0))*FINE),0,FINE-1)]);dr(g,cl,X,Y+TS-7)}}
 const o=cv(W,H),q=o.getContext('2d'),sh=tinted(c,'#0d0a1c',1);for(const[a,b]of[[.5,0],[-.5,0],[0,1],[0,-.5]])dr(q,sh,a,b);dr(q,c,0,0);return o}
// ---- view state
const V={sel:null,M:null,spots:null,mode:'idle',tgt:null,from:null,busy:0,fx:[],num:[],shake:0,duel:null,range:null,fast:0,ox:0,oy:0,key:'',art:null,item:null,sp:null,run:[],lift:0,pan:0};
const wait=ms=>new Promise(r=>setTimeout(r,ms/(V.fast?3:1)));
const tw=(ms,f)=>new Promise(r=>{ms/=V.fast?3:1;const t0=performance.now();(function st(){const k=clamp((performance.now()-t0)/ms,0,1);f(k);k<1?requestAnimationFrame(st):r()})()});
const drift=(x,y,n,ramp,sp=1)=>{for(let i=0;i<n;i++)V.fx.push({x:x+rnd(-4,4),y:y+rnd(-4,4),vx:rnd(-30,30)*sp,vy:rnd(-55,5)*sp,l:rnd(.3,.8),t:0,ramp,s:Math.random()<.4?2:1})};
const pop=(u,s,col)=>V.num.push({u,s,col,t:0,up:V.num.filter(n=>n.u===u&&n.t<.5).length*14}); // a second word over one head goes above the first
const uX=u=>V.ox+12+(u.px??u.x)*TS+TS/2,uY=u=>V.oy+8+(u.py??u.y)*TS+TS-6-(tileAt(u.x,u.y)==='h'&&!info(u).fly?7:0)-(info(u).fly?5+Math.sin(NOW*3+u.i)*1.6:0);
function drawBattle(g,W,H,t,dt){if(WARM.length)WARM.shift()();
 V.ox=Math.floor((W-BW*TS-24)/2);
 const low=V.sel?Math.max(V.sel.y,V.tgt?V.tgt.y:0,...(V.cells||[]).map(c=>c[1])):B.side===0&&!V.busy?Math.max(-1,...alive(0).filter(u=>!u.done).map(u=>u.y)):-1,base=Math.max(INSET.t-24,Math.floor((H-BH*TS-INSET.b)/2)-34),need=low<0?0:Math.max(0,base+8+(low+1)*TS+8-(H-UI.fh)),most=!V.sel&&V.range&&V.look?Math.max(0,base+8+V.look.y*TS-INSET.t+34):999; // a foe you are looking at stays in view too
 V.lift+=(Math.min(need,most)-V.lift)*Math.min(1,dt*9);V.oy=Math.round(base-V.lift+V.pan);
 const cols=skyCols(B.reg,B.tod);const key='bs'+B.reg+B.tod.toFixed(2)+W+'x'+H;if(V.skyK!==key){V.skyK=key;V.sky=cv(W,H);paintSky(V.sky,cols.map(c=>mixHex(c,'#101436',.18)),1)}dr(g,V.sky,0,0);
 for(let i=0;i<8;i++){const s=i%2?1:.6,x=((i*97+t*(3+s*4))%(W+170))-160,y=30+i*H/8;dr(g,cloudTint(i%5,i%2===0,cols[1],.22),Math.round(x),Math.round(y))}
 const sx=V.shake>0?Math.round(rnd(-2,2)):0;g.save();g.translate(sx,sx?Math.round(rnd(-1,1)):0);
 const k=B.tl.join('');if(V.key!==k+B.reg){V.key=k+B.reg;V.board=paintBoard()}dr(g,V.board,V.ox,V.oy);
 // highlights
 const pulse=.5+.5*Math.sin(t*4),cell=(x,y,c,a,edge)=>{const X=V.ox+12+x*TS,Y=V.oy+8+y*TS-(tileAt(x,y)==='h'?7:0);g.globalAlpha=a*.55;g.fillStyle=c;g.fillRect(X+1,Y+1,TS-2,TS-2);g.globalAlpha=a;g.fillRect(X+1,Y+1,TS-2,1);g.fillRect(X+1,Y+TS-2,TS-2,1);g.fillRect(X+1,Y+2,1,TS-4);g.fillRect(X+TS-2,Y+2,1,TS-4);if(edge){g.fillStyle='#fff';g.fillRect(X+1,Y+1,5,1);g.fillRect(X+1,Y+1,1,5);g.fillRect(X+TS-6,Y+TS-2,5,1);g.fillRect(X+TS-2,Y+TS-6,1,5)}g.globalAlpha=1};
 if(V.range)for(const k of V.range.atk)cell(k%BW,k/BW|0,'#e85a6a',.28);if(V.range)for(const k of V.range.mv)cell(k%BW,k/BW|0,'#c070ff',.22);
 if(V.sel&&V.mode==='move'){for(const[q,m]of V.M)if(m.stop)cell(q%BW,q/BW|0,'#5ab8ff',.5+pulse*.1)}
 if(V.mode==='move'||V.mode==='act'||V.mode==='art'||V.mode==='spell'||V.mode==='item'||V.mode==='shot')for(const q of V.cells||[])cell(q[0],q[1],q[2]||'#ff5a5a',.6+pulse*.25,1);
 if(V.sel)cell(V.sel.x,V.sel.y,'#ffe28a',.5+pulse*.3,1);
 for(const r of V.run){const a=1-r.t/r.l,R=r.r*(.55+.45*Math.min(1,r.t*5));g.globalAlpha=Math.min(1,a*1.6);g.fillStyle=r.c;for(let i=0;i<56;i++){const q=i/56*TAU+t*.9;g.fillRect(snap(r.x+Math.cos(q)*R),snap(r.y+Math.sin(q)*R*.6),1,1);if(i%7===0)for(let k=0;k<5;k++)g.fillRect(snap(r.x+Math.cos(q-t*2)*R*(.45+k*.1)),snap(r.y+Math.sin(q-t*2)*R*.6*(.45+k*.1)),1,1)}g.globalAlpha=1;LIGHTS.push([r.x,r.y-4,R*1.5,r.c,.7*a])}V.run=V.run.filter(r=>(r.t+=dt)<r.l);
 // things with height, back to front
 for(let y=0;y<BH;y++){for(let x=0;x<BW;x++){const q=tileAt(x,y);if('fwbrs'.includes(q)){const s=(x*5+y*11)%5;dr(g,propTex(B.reg,q,s),V.ox+12+x*TS+TS/2-24,V.oy+8+y*TS+TS-3-50);if(q==='s')LIGHTS.push([V.ox+12+x*TS+16,V.oy+y*TS-1,20,'#7affd0',.5])}if(q==='x')LIGHTS.push([V.ox+28+x*TS,V.oy+24+y*TS,20,'#ff6a20',.3+.1*Math.sin(t*5+x)])}
  for(const u of B.u)if((u.hp>0||u.fade>0)&&Math.round(u.py??u.y)===y)drawUnit(g,u,t)}
 for(const f of V.fx){g.globalAlpha=1-f.t/f.l;g.fillStyle=RAMP[f.ramp][5-(f.t/f.l*3|0)];g.fillRect(snap(f.x),snap(f.y),f.s,f.s);g.globalAlpha=1}
 g.restore();for(const n of V.num)TXT.push({s:n.s,x:uX(n.u),y:uY(n.u)-34-n.up-n.t*16,sz:13,col:n.col,a:clamp(2.4-n.t*2,0,1),b:1});
 if(V.duel)drawDuel(g,W,H,t);
 V.fx=V.fx.filter(f=>{f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=70*dt;return f.t<f.l});V.num=V.num.filter(n=>(n.t+=dt)<1.2);V.shake=Math.max(0,V.shake-dt)}
function drawUnit(g,u,t){const I=info(u),x=Math.round(uX(u)),y=Math.round(uY(u)),pose=u.pose||'idle',k=u.boss?1.35:1,s=sprite(I.look,pose,'map',(t*(pose==='idle'?.55:2)+u.i*.17)%1,k,u.fv);
 g.fillStyle='rgba(8,6,24,.35)';const w=mountOf(I.look,'map')?13:I.fly?7:9;g.fillRect(x-w,V.oy+8+(u.py??u.y)*TS+TS-7-(tileAt(u.x,u.y)==='h'&&!I.fly?7:0),w*2,3);g.fillRect(x-w+2,V.oy+8+(u.py??u.y)*TS+TS-8-(tileAt(u.x,u.y)==='h'&&!I.fly?7:0),w*2-4,5);
 if(u.fade!==undefined)g.globalAlpha=u.fade;const sp=u.done&&u.side===0&&B.side===0?tinted0(s,'#2a3050',.5):s;
 g.save();g.translate(x,y);if(!u.fv&&u.fc<0)g.scale(-1,1);stand(g,sp,0,0);if(u.flash>0){g.globalCompositeOperation='lighter';g.globalAlpha=u.flash;stand(g,tinted0(s,'#ffffff',1),0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'}g.restore();
 if(I.wep==='ember'||I.wep==='void'||I.wep==='light')LIGHTS.push([x+(u.fv?-u.fv:u.fc)*9,y-18,13,{ember:'#ff9430',void:'#c050ff',light:'#a0f0ff'}[I.wep],.55]);
 if(u.hp>0&&!V.duel){const W=20,X=x-10,Y=y+3;g.fillStyle='#0d0a1c';g.fillRect(X-1,Y-1,W+2,4);const f=Math.max(1,Math.round(W*u.hp/u.mhp)),c=u.side?['#e85a6a','#a02848']:u.hp<u.mhp*.35?['#ffb050','#b05a20']:['#7ee08a','#2a8c5f'];g.fillStyle=c[1];g.fillRect(X,Y,f,2);g.fillStyle=c[0];g.fillRect(X,Y,f,1);if(u.sh>0){g.fillStyle='#b0a6f2';g.fillRect(X,Y-2,Math.min(W,u.sh*1.5),1)}
  let bx=X+W+2;const badge=(c,d)=>{g.fillStyle='#0d0a1c';g.fillRect(bx-1,Y-2,5,5);g.fillStyle=c;g.fillRect(bx,Y-1,3,3);bx+=5};if(u.wall)badge('#8194ab');if(u.pin)badge('#aab05e');if(u.oil)badge('#dc90f0');if(u.smoke)badge('#c8cfca');if(u.stun||u.slow)badge('#90e0ff');if(u.hexed||u.rend||u.shaken)badge('#e85a6a');if(u.skin)badge('#86ba58');if(u.focus||u.haste)badge('#fff6bd');if(u.regen)badge('#7ee08a');
  if(u.cap||u.boss){g.fillStyle='#0d0a1c';g.fillRect(x-1,y-47,2,8);g.fillStyle='#c23a40';g.fillRect(x+1,y-47,6,4);g.fillStyle='#ffa67c';g.fillRect(x+1,y-47,6,1)}if(u.cast){g.fillStyle='#ffcf58';const q=y-44+Math.round(Math.sin(t*4));g.fillRect(x-1,q,3,5);g.fillRect(x-1,q+6,3,2)}}
 g.globalAlpha=1}
// ---- the duel close-up
const DH=172;
function duelBack(W){const T=V.duel.tile;return once('~db'+B.reg+T+B.tod.toFixed(2)+W,()=>{const c=cv(W,DH),g=c.getContext('2d'),cols=skyCols(B.reg,B.tod),s=cv(W,DH);paintSky(s,cols,.75);dr(g,s,0,0);for(let i=0;i<4;i++)dr(g,cloudTint(i+1,i%2===0,cols[1],.25),i*90-50,8+i*17);for(let i=0;i<3;i++)dr(g,farIsle(i+3,B.reg,cols[1],.45),i*110-30,34+(i%2)*14);
  const y0=122,R=GROUND[B.reg],b=new Buf(W,DH);for(let i=0;i<9;i++){const x=i*W/8+rng(i+B.reg)()*14-8;if(B.reg===2||B.reg===4)pine(b,x,y0+2,1.6+hash(i,2)*.8,REG[B.reg].leaf[i&1],0);else tree(b,x,y0+2,1.5+hash(i,2)*.8,REG[B.reg].leaf[i&1],0,i+2)}const back=b.out();dr(g,tinted(back,cols[1],.34),0,0);
  const gr=cv(W,DH-y0),GF=RAMPC[T==='p'||T==='x'?R.p:R.g].f;pix(gr,(x,y,i,j)=>{const d=y/(DH-y0),n=fbm(x*.05/(d*.6+.5),(y+y0)*.17,B.reg);let v=(R.lv+.9-d*1.5)/5+(n-.5)*.5+(hash(i,j)-.5)*.06;if(y<.5)v+=.3;return GF[clamp(Math.floor(v*FINE+bayer(i,j)*.7),0,FINE-1)]});dr(g,gr,0,y0)
  const q=rng(5);const tf=new Buf(W,DH),lv=k=>clamp((R.lv+k)/5,.08,.97);for(let i=0;i<70;i++){const x=q()*W,y=y0+3+q()*(DH-y0-3),h=(2.4+q()*4)*(.6+(y-y0)/(DH-y0)*.8);for(let k=-2;k<3;k++)tf.poly([[x+k-.6,y],[x+k+.7,y],[x+k*2.1+q()-.5,y-h*(1-Math.abs(k)*.18)]],R.g,lv(1.6-Math.abs(k)*.6),y+k*.01)}for(let i=0;i<9;i++){const x=q()*W,y=y0+6+q()*(DH-y0-8);tf.ell(x,y,2+q()*3,1.4+q()*1.4,'stone',y)}dr(g,tf.out({outline:false}),0,0);return c})}
const bigK=(u,I)=>mountOf(I.look,'big')?.92:u.boss?1.24:1.08; // close-up size
// close-up poses are drawn ahead of time, one a frame, so the blows themselves never stutter
const WARM=[];function warm(a,d,sp){if(!SET.duel)return;WARM.length=0;for(const u of[a,d]){const I=info(u),k=bigK(u,I),add=(p,t=0)=>WARM.push(()=>sprite(I.look,p,'big',t,k)),w=I.wep;for(const p of u===a&&sp||MAGIC[w]?['cast0','cast']:w==='bow'?['draw0','draw1','loose']:[...w==='lance'?['thrust0','thrust']:['wind','strike'],'after','run1','run2','run3','run4'])add(p);add('hit');for(let i=0;i<8;i++)add('idle',i/8)}}
const duelX=(s,W)=>W*(s===V.duel.l?(s.I.mount?.23:.27):s.I.mount?.77:.73); // where each side stands
function drawDuel(g,W,H,t){const D=V.duel,k=smooth(D.open),h=Math.round(DH*k),cy=Math.round(H*.46);g.fillStyle=`rgba(6,4,20,${.62*k})`;g.fillRect(0,0,W,H);if(h<4)return;const y0=cy-(h>>1);LIGHTS.length=0;
 g.save();g.beginPath();g.rect(0,y0,W,h);g.clip();const sx=D.shake>0?rnd(-3,3)|0:0,Y=cy-DH/2+(sx?rnd(-2,2)|0:0);dr(g,duelBack(W+12),-6+sx+Math.round(D.pan||0),Y);
 for(const s of[D.r,D.l].sort((a,b)=>(a.z||0)-(b.z||0))){const x=snap(duelX(s,W)+(s.dx||0)+sx),fy=Y+146+(s.dy||0),mt=mountOf(s.I.look,'big'),im=sprite(s.I.look,s.pose||'idle','big',(t*.55+(s===D.l?0:.4))%1,bigK(s.u,s.I));
  g.fillStyle='rgba(8,6,24,.38)';for(let i=-3;i<=3;i+=.5){const w=(mt?34:21)*Math.sqrt(1-i*i/12.5);g.fillRect(snap(x-w),Y+145+i,snap(w*2),.5)}g.globalAlpha=s.al??1;g.save();g.translate(x,fy+1);if(s===D.r)g.scale(-1,1);stand(g,im,0,0);if(s.fl>0){g.globalAlpha=s.fl*(s.al??1);stand(g,tinted0(im,'#ffffff',1),0,0)}g.restore();g.globalAlpha=1}
 // projectile, sparks, slashes
 g.globalCompositeOperation='lighter';for(const p of D.fx){const a=1-p.t/p.l;if(p.k==='orb'){g.globalAlpha=1;dr(g,glow(p.c,p.r),p.x-p.r,Y+p.y-p.r);dr(g,glow('#ffffff',p.r*.45),p.x-p.r*.45,Y+p.y-p.r*.45)}else if(p.k==='ring'&&p.t>0){g.globalAlpha=a;dr(g,glow(p.c,p.r*(1.2-a*.7)),p.x-p.r*(1.2-a*.7),Y+p.y-p.r*(1.2-a*.7))}}if(D.fl>0){g.globalAlpha=D.fl*.5;g.fillStyle='#e8e0ff';g.fillRect(0,y0,W,h)}g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(const p of D.fx){const a=1-p.t/p.l;if(p.k==='sp'){g.fillStyle=RAMP[p.c][clamp(5-(p.t/p.l*4|0),1,5)];g.fillRect(snap(p.x),snap(Y+p.y),p.s,p.s)}else if(p.k==='arrow'){g.fillStyle='#fff6bd';g.fillRect(p.x-11,snap(Y+p.y),22,.5);g.fillStyle='#a97a50';g.fillRect(p.x-11,snap(Y+p.y)+.5,20,1);g.fillStyle='#eef8f8';g.fillRect(p.x+9,snap(Y+p.y)-.5,3,2);g.fillStyle='#e86a52';g.fillRect(p.x-12,snap(Y+p.y)-1,4,1);g.fillRect(p.x-12,snap(Y+p.y)+1.5,4,1)}else if(p.k==='shard'){const w=p.w,X=snap(p.x),Q=snap(Y+p.y);for(let i=0;i<w*2;i++){const q=i/(w*2),v=Math.max(.5,Math.sin(q*Math.PI)*w*.45);g.fillStyle=q>.6?'#ffffff':p.c;g.fillRect(X+p.d*(i-w)*1.5,snap(Q-v/2),2,snap(v)||.5)}}
  else if(p.k==='bolt'){g.globalAlpha=Math.min(1,a*1.6);let x=p.x+(hash(p.seed)-.5)*50;for(let y=-8;y<p.y;y+=1){const seg=y/13|0,f=(y/13)%1,x0=p.x+(hash(seg,p.seed)-.5)*26*(1-y/p.y),x1=p.x+(hash(seg+1,p.seed)-.5)*26*(1-y/p.y);x=lerp(x0,x1,f);g.fillStyle=p.c;g.fillRect(snap(x-p.w-1),snap(Y+y),p.w*2+2,1);g.fillStyle='#fff';g.fillRect(snap(x-p.w/2),snap(Y+y),p.w,1)}g.globalAlpha=1}
  else if(p.k==='slash'){g.globalAlpha=a;for(let i=0;i<80;i++){const k=i/79,q=(k-.5)*2.3*p.d,r=33-Math.abs(q)*3,w=(1-Math.abs(k-.5)*2)*9*a+.5,X=p.x+Math.cos(q)*r*p.d,Q=Y+p.y+Math.sin(q)*r*1.1;g.fillStyle=p.c;g.fillRect(snap(X-w/2),snap(Q),snap(w)||.5,1);g.fillStyle='#fff';g.fillRect(snap(X-w/2+w*.35),snap(Q),snap(w*.5)||.5,1)}g.globalAlpha=1}}
 g.restore();g.fillStyle='#e0a03a';g.fillRect(0,y0-1,W,1);g.fillRect(0,y0+h,W,1);g.fillStyle='#fff6bd';g.fillRect(W/2-20,y0-1,40,1);g.fillRect(W/2-20,y0+h,40,1);
 if(k>.95){for(const s of[D.l,D.r]){const L=s===D.l,X=L?8:W/2+4,w=W/2-12,by=cy+DH/2+6;g.fillStyle='rgba(13,14,40,.92)';g.fillRect(X-2,by,w+4,33);g.fillStyle=L?'#5a7eb4':'#a0283f';g.fillRect(X-2,by,w+4,1);const f=Math.round((w-8)*clamp(s.show/s.u.mhp,0,1)),c=L?['#7ee08a','#2a8c5f']:['#ff8a6a','#a02848'];g.fillStyle='#07060f';g.fillRect(X+3,by+23,w-6,6);g.fillStyle=c[1];g.fillRect(X+4,by+24,f,4);g.fillStyle=c[0];g.fillRect(X+4,by+24,f,2);if(s.sh>0){g.fillStyle='#b0a6f2';g.fillRect(X+4,by+21,Math.min(w-8,s.sh*3),1)}
   TXT.push({s:s.I.n,x:X+4,y:by+9,sz:10,col:'#f6f2f2',al:'left',mw:w-8});TXT.push({s:Math.ceil(s.show)+' / '+s.u.mhp,x:X+w-4,y:by+18,sz:8.5,col:'#c4c0d2',al:'right'});if(s.odds)TXT.push({s:`${s.odds.dmg} dmg  ${s.odds.hit}%`,x:X+4,y:by+18,sz:8.5,col:'#f8d368',al:'left'})}}
 for(const n of D.num)TXT.push({s:n.s,x:n.x,y:Y+n.y-n.t*20,sz:n.sz,col:n.col,a:clamp(2.6-n.t*2.4,0,1),b:1})}
function duelStep(dt){const D=V.duel;if(!D)return;D.fx=D.fx.filter(p=>{p.t+=dt;if(p.k==='sp'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=170*dt}return p.t<p.l});D.num=D.num.filter(n=>(n.t+=dt)<1.1);D.shake=Math.max(0,(D.shake||0)-dt);D.fl=Math.max(0,(D.fl||0)-dt*5);for(const s of[D.l,D.r])s.fl=Math.max(0,(s.fl||0)-dt*7)}
async function playDuel(a,d,blows,o={}){const L=a.side===0?a:d,R=L===a?d:a;if(a.side===d.side)return;const mk=(u,f)=>({u,I:info(u),show:u.hp,sh:u.sh,odds:f});const D=V.duel={open:0,tile:tileAt(d.x,d.y),fx:[],num:[],l:mk(L,L===a||inRng(L,R)&&!o.nocounter?odds(L,R,L===a,L===a?o:{}):null),r:mk(R,R===a||inRng(R,L)&&!o.nocounter?odds(R,L,R===a,R===a?o:{}):null)};
 const W=ART.w,who=i=>i===L.i?D.l:D.r;await tw(190,k=>D.open=k);await wait(150);
 for(const b of blows){const A=who(b.by),T=who(b.to),dir=A===D.l?1:-1,home=duelX(A,W),tx=duelX(T,W),wep=A.I.wep,S=b.sp&&SPELLS[b.sp],el=S?S.el:ELOF[wep],ranged=wep==='bow'||el,gap=Math.abs(tx-home)-52-(A.I.mount?13:0)-(T.I.mount?13:0);A.z=1;T.z=0;const cy=92;
  if(!ranged){const st=wep==='lance'?['thrust0','thrust']:['wind','strike'],rig=A.I.look.rig;if(gap>6){let n=0;await tw(190,k=>{A.dx=dir*gap*smooth(k);A.pose='run'+(1+((n++/3|0)%4))})}A.pose=st[0];SFX('swing');await wait(b.crit?230:120);if(b.crit){D.fx.push({k:'ring',x:home+A.dx+dir*4,y:cy-18,r:46,c:'#fff0a0',t:0,l:.25});SFX('crit');await wait(150)}A.pose=st[1];A.dx+=dir*7;if(!rig)D.fx.push({k:'slash',x:tx-dir*20,y:cy,d:dir,c:A.I.look.void?'#dc90f0':'#ffe28a',t:0,l:.2})}
  else if(!el){A.pose='draw0';await wait(120);A.pose='draw1';SFX('draw');await wait(b.crit?380:230);if(b.crit)SFX('crit');A.pose='loose';const p={k:'arrow',x:home+dir*26,y:cy-22,t:0,l:9};D.fx.push(p);SFX('swing');await tw(150,k=>{p.x=lerp(home+dir*26,tx+(b.hit?0:dir*70),k);p.y=cy-22+k*8});p.t=99}
  else{ // magic: gather it overhead, then let it go the way that element goes
   const{c,r}=EL[el],big=S?S.t:0,sx=home+dir*24,sy=cy-52,p={k:'orb',x:sx,y:sy,r:4,c,t:0,l:9},miss=b.hit?0:dir*60,go=(ms,f)=>tw(ms,k=>{f(k);if(Math.random()<.7)D.fx.push({k:'sp',x:p.x+rnd(-6,6),y:p.y+rnd(-6,6),vx:-dir*30,vy:rnd(-30,10),s:1,c:r,t:0,l:.35})});A.pose='cast0';D.fx.push(p);if(S)D.num.push({s:S.n,x:home,y:cy-70,sz:14,col:c,t:-.3});SFX('cast');
   await tw((b.crit?430:290)+big*45,k=>{p.r=4+k*(17+big*3);if(Math.random()<.5+big*.1)D.fx.push({k:'sp',x:p.x+rnd(-20,20),y:p.y+rnd(-16,16),vx:0,vy:-20,s:1,c:r,t:0,l:.4})});if(b.crit)SFX('crit');A.pose='cast';
   if(el==='storm'){p.t=99;for(let i=0;i<1+(big>2);i++){D.fx.push({k:'bolt',x:tx+miss+rnd(-6,6),y:cy+18,c,t:0,l:.26,seed:Math.random()*99|0,w:1+big*.5});D.fl=.8;SFX('crit');await wait(90)}}
   else if(el==='frost'){p.t=99;const n=3+big,L=Array.from({length:n},(_,i)=>({k:'shard',x:sx,y:sy,d:dir,c,t:0,l:9,q:i/n,w:4+big}));D.fx.push(...L);await go(230,k=>{for(const q of L){const z=clamp(k*1.5-q.q*.5,0,1);q.x=lerp(sx,tx+miss,z);q.y=lerp(sy-18+q.q*34,cy-10+q.q*26,z);p.x=q.x;p.y=q.y;if(z>=1)q.t=99}})}
   else if(big>4){p.t=99;const m={k:'orb',x:tx-dir*70,y:-40,r:34,c,t:0,l:9};D.fx.push(m);await tw(340,k=>{m.x=lerp(tx-dir*80,tx+miss,k*k);m.y=lerp(-50,cy+6,k*k);for(let i=0;i<3;i++)D.fx.push({k:'sp',x:m.x+rnd(-14,14),y:m.y+rnd(-20,8),vx:-dir*40,vy:-60,s:2,c:r,t:0,l:.5})});m.t=99;D.shake=.4}
   else{await go(150,k=>{p.x=lerp(sx,tx+miss,k);p.y=lerp(sy,cy,k)});p.t=99}
   if(b.hit)for(let i=0;i<1+(big>2);i++)D.fx.push({k:'ring',x:tx,y:cy,r:58+big*7+i*18,c,t:-i*.08,l:.4})}
  if(b.hit){const real=b.dmg-b.ab;T.pose='hit';T.fl=1;T.show=b.hp;T.sh=b.sh;D.shake=b.crit?.32:.16;const ramp=el?EL[el].r:T.I.look.void||T.I.look.rig?'voidlit':'gold';for(let i=0;i<(b.crit?34:16);i++)D.fx.push({k:'sp',x:tx,y:cy+rnd(-12,12),vx:dir*rnd(-30,170),vy:rnd(-130,40),s:Math.random()<.4?2:1,c:ramp,t:0,l:rnd(.3,.7)});D.num.push({s:real?String(real):b.ab?'Blocked':'0',x:tx,y:cy-46,sz:b.crit?26:19,col:b.crit?'#ffe06a':'#ffffff',t:0});if(b.crit)D.num.push({s:'Critical!',x:tx,y:cy-66,sz:12,col:'#ff9a50',t:0});if(b.eff)D.num.push({s:'Effective',x:tx,y:cy-(b.crit?78:64),sz:10,col:'#a6e6c0',t:0});SFX(b.crit?'heavy':el?'burst':'hit');await wait(80);await tw(90,k=>{T.dx=dir*8*k});
   if(b.dr){A.show=b.hpx;D.num.push({s:'+'+b.dr,x:home+A.dx,y:cy-46,sz:14,col:'#a6e6c0',t:0})}
   if(b.hp<=0){SFX('fall');T.pose='fall';await tw(170,k=>{T.dx=dir*(8+k*12);T.dy=-Math.sin(k*Math.PI)*8});if(!T.I.look.rig)T.pose='dead';await tw(420,k=>{T.al=1-k;for(let i=0;i<2;i++)D.fx.push({k:'sp',x:tx+rnd(-24,24),y:cy+30+rnd(-22,16),vx:rnd(-10,10),vy:rnd(-90,-30),s:1,c:T.I.look.void||T.I.look.rig?'voidlit':'gold',t:0,l:.7})})}else{await wait(110)}}
  else{D.num.push({s:'Miss',x:tx,y:cy-46,sz:15,col:'#b5c7d3',t:0});SFX('miss');await tw(110,k=>{T.dx=dir*14*Math.sin(k*Math.PI)});await wait(120)}
  if(!ranged){A.pose='after';await wait(70);const dx=A.dx;let n=0;await tw(170,k=>{A.dx=dx*(1-smooth(k));A.pose='run'+(1+((n++/3|0)%4))})}A.pose='idle';A.dx=0;if(b.hp>0){T.pose='idle';const x=T.dx||0;await tw(80,k=>T.dx=x*(1-k))}await wait(90)}
 await wait(230);await tw(150,k=>D.open=1-k);V.duel=null}
// quick version on the board itself, when close-ups are off
async function playQuick(a,d,blows){for(const b of blows){const A=B.u.find(u=>u.i===b.by),T=B.u.find(u=>u.i===b.to),dx=Math.sign(T.x-A.x),dy=Math.sign(T.y-A.y);A.pose=b.sp?'cast':'strike';if(b.sp){rune(A,SPELLS[b.sp].el);rune(T,SPELLS[b.sp].el)}SFX('swing');await tw(100,k=>{A.px=A.x+dx*.3*k;A.py=A.y+dy*.3*k});if(b.hit){T.flash=1;T.hp=b.hp;pop(T,String(b.dmg-b.ab),b.crit?'#ffe06a':'#fff');drift(uX(T),uY(T)-14,10,T.side?'voidlit':'gold');SFX(b.crit?'heavy':'hit');V.shake=b.crit?.2:.08}else{pop(T,'Miss','#b5c7d3');SFX('miss')}await tw(150,k=>{A.px=A.x+dx*.3*(1-k);A.py=A.y+dy*.3*(1-k);T.flash=1-k});A.pose=null;A.px=A.py=undefined;await wait(110)}}
// turn to look at a tile: fc 1 right, -1 left; fv 1 towards us, -1 away, 0 in profile
function turn(u,x,y,a=u.x,b=u.y){if(x===a&&y===b)return;if(Math.abs(x-a)>=Math.abs(y-b)){u.fc=x>a?1:-1;u.fv=0}else u.fv=y>b?1:-1}
async function walk(u,p){const o={x:u.x,y:u.y};for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[x,y]=p[i];turn(u,x,y,a,b);const hop=Math.abs(x-a)+Math.abs(y-b)>1;SFX('step');await tw(hop?190:105,k=>{u.px=lerp(a,x,k);u.py=lerp(b,y,k)-(hop?Math.sin(k*Math.PI)*.7:0);u.pose=info(u).look.rig?'run1':'walk'+(1+(Math.floor(k*2)+i*2)%4)})}for(const[x,y]of p.slice(1)){u.x=x;u.y=y;trample(u)}u.px=u.py=undefined;u.pose=null;u.steps=(u.steps||0)+p.length-1;return o}
const rune=(u,el,r=15,l=.9)=>V.run.push({x:uX(u),y:uY(u)-2,c:EL[el].c,r,l,t:0});
async function finishDeaths(us){for(const u of us){const k=onDeath(u);if(!k)continue;const n=info(u).n;drift(uX(u),uY(u)-12,26,u.side?'voidlit':'gold');u.fade=1;await tw(260,q=>u.fade=1-q);u.fade=0;if(k==='saved')UI.toast(`${n} is carried off the field, alive`,'mend');if(k==='lost'){SFX('lost');await UI.fallen(crewOf(u))}}}
// a line of sparks across the board
const streak=(a,x,y,ramp)=>{for(let i=0;i<22;i++)V.fx.push({x:lerp(uX(a),x,i/21)+rnd(-2,2),y:lerp(uY(a),y,i/21)-14+rnd(-3,3),vx:0,vy:rnd(-8,8),l:rnd(.25,.55),t:0,ramp,s:2})};
async function fight(a,d,o={}){turn(a,d.x,d.y);turn(d,a.x,a.y);const L=exchange(a,d,o);await(SET.duel?playDuel:playQuick)(a,d,L,o);
 for(const l of L){const t=B.u.find(u=>u.i===l.to),x=B.u.find(u=>u.i===l.by);t.hp=l.hp;t.sh=l.sh;x.hp=l.hpx}
 const xs=[];for(const[x,y]of[[a,d],[d,a]])if(x.c&&x.hp>0&&(x===a||L.some(l=>l.by===x.i))){const c=crewOf(x),n=xpFor(x,y,y.hp<=0);if(y.hp<=0)c.kills++;xs.push([c,n,x])}
 await finishDeaths([d,a]);for(const[c,n,x]of xs)await gainXp(c,n,x);return L}
async function gainXp(c,n,u){const m=maxHp(c),{lv,xp}=c,ups=addXp(c,n,1);await UI.xpGain(c,lv,xp,u.y<BH/2);if(ups.length){const g=maxHp(c)-m;u.mhp+=g;u.hp+=g;SFX('level');await UI.levelUp(c,ups)}}
// splash damage from bombs, ballista, firestorm and cleave
async function splash(a,list,dmgOf,ramp='ember'){const dead=[];for(const d of list){const n=hurt(d,dmgOf(d));pop(d,String(n),'#ffcf58');d.flash=1;drift(uX(d),uY(d)-12,14,ramp);dead.push(d)}SFX('burst');V.shake=.2;await tw(260,k=>list.forEach(d=>d.flash=1-k));const kills=dead.filter(d=>d.hp<=0);await finishDeaths(dead);if(a){let n=0;for(const k of kills){n+=xpFor(a,k,true);crewOf(a).kills++}if(n&&a.hp>0)await gainXp(crewOf(a),Math.min(95,n),a)}}
const ail=(f,a)=>{const s=afflict(f,a);if(s)pop(f,s,a==='hexed'||a==='rend'||a==='shaken'?'#ff9aa8':'#a0e4ff')};
const scorch=(x,y,r)=>{for(let a=x-r;a<=x+r;a++)for(let b=y-r;b<=y+r;b++)if('gpfr'.includes(tileAt(a,b)))B.tl[bk(a,b)]='x'};
// a spell aimed at one foe, and everything that follows from it. Both sides cast this way. Returns true if it landed
async function cast(u,d,k){const S=SPELLS[k],r=EL[S.el].r,O=caught(u,d,S),dm=new Map(O.map(f=>[f,spellDmg(u,f,k,S.sp)]));spend(u,k);if(!SET.duel)pop(u,S.n,EL[S.el].c);const L=await fight(u,d,{sp:k}),hit=L.some(l=>l.sp&&l.hit);
 if(hit)ail(d,S.ail);if(O.length){if(S.area)V.run.push({x:uX(d),y:uY(d)-4,c:EL[S.el].c,r:S.area>1?46:36,l:.9,t:0});if(S.jump)for(const f of O)streak(d,uX(f),uY(f),r);await splash(u.c&&u.hp>0?u:null,O,f=>dm.get(f),r);if(S.ail)for(const f of O)ail(f,S.ail)}
 if(S.burn)scorch(d.x,d.y,1);return hit}
// ---- control flow
const clearSel=()=>{V.sel=null;V.M=null;V.cells=null;V.mode='idle';V.tgt=null;V.from=null;V.art=null;V.item=null;V.sp=null;V.range=null;V.who=null;UI.battle()};
function selectUnit(u){SFX('tap');V.pan=0;V.range=null;V.sel=u;V.M=reach(u,u.noact?3:undefined);V.mode=u.moved?'act':'move';V.from=null;V.tgt=null;V.art=null;V.sp=null;refreshTargets();UI.battle()}
function refreshTargets(){const u=V.sel;if(!u)return;const foes=alive(1);V.spots=attackSpots(u,standM(u),foes,V.sp?SPELLS[V.sp].r:undefined);const seen=new Set();V.cells=[];for(const s of V.spots)if(!seen.has(s.f.i)){seen.add(s.f.i);V.cells.push([s.f.x,s.f.y])}
 if(info(u).wep==='light'&&!V.sp&&!V.art)for(const f of alive(0))if(f!==u&&f.hp<f.mhp&&allySpot(u,f))V.cells.push([f.x,f.y,'#6ae0a0'])}
// the tiles u could act from: everywhere in reach before moving, only here afterwards
const standM=u=>u.moved||u.noact||!V.M?new Map([[bk(u.x,u.y),{stop:1,d:0}]]):V.M;
// the nearest of those from which u can reach a friend
const allySpot=(u,f,r=[1,2])=>{if(f===u)return r[0]?null:{k:bk(u.x,u.y),d:0};let b=null;for(const[k,v]of standM(u)){if(!v.stop)continue;const d=Math.abs(k%BW-f.x)+Math.abs((k/BW|0)-f.y);if(d<Math.max(1,r[0])||d>r[1])continue;if(!b||v.d<b.d)b={k,d:v.d}}return b};
// how the chosen art or spell changes the blow
const blowOf=()=>({extra:V.art==='Flurry',chg:V.art==='Charge',nocounter:V.art==='Pounce',rune:V.art==='Runed Edge',sp:V.sp});
function bestSpot(u,f){const S=V.spots.filter(s=>s.f===f);if(!S.length)return null;let b=null,bv=-1e9;for(const s of S)asIf(u,V.M,s,()=>{const T=TILES[tileAt(s.x,s.y)],O=odds(u,f,true,blowOf()),c=inRng(f,u)&&V.art!=='Pounce'?odds(f,u):null,v=O.dmg*O.hit/50-(c?c.dmg*c.hit/60:0)+(T.df||0)+(T.av||0)*.06-(T.burn||0)*2-s.d*.1;if(v>bv){bv=v;b=s}});return b}
async function moveSel(k){const u=V.sel;V.from=[u.x,u.y];V.tl=[...B.tl];if(k!==bk(u.x,u.y)){V.busy=1;const p=pathTo(V.M,k),m=V.mode;V.mode='walk';await walk(u,p);V.mode=m;V.busy=0}u.moved=1;V.mode='act';refreshTargets();UI.battle()}
function undoMove(){const u=V.sel;if(!V.from)return clearSel();u.x=V.from[0];u.y=V.from[1];B.tl=V.tl;u.moved=0;u.steps=0;V.from=null;V.tgt=null;selectUnit(u)}
async function endUnit(u){u.done=1;const f=u.c&&FLAGOF(crewOf(u));V.busy=0;const j=judge();if(j)return finishBattle(j);
 if(u.hp>0&&(f==='canto'||u.fleet)&&!u.rode&&u.didHit){u.rode=1;u.done=0;u.moved=0;u.noact=1;selectUnit(u);V.cells=[];UI.battle();return}
 u.rode=0;u.noact=0;u.didHit=0;u.fleet=0;clearSel();saveNow();if(alive(0).every(q=>q.done))setTimeout(()=>{if(B&&!V.busy&&B.side===0&&alive(0).every(q=>q.done))endTurn()},350)}
async function attack(u,d,o={}){V.busy=1;const s=V.at;if(s&&s.k!==bk(u.x,u.y)){const p=pathTo(V.M,s.k);V.sel=null;await walk(u,p);u.moved=1}V.sel=null;V.cells=null;V.range=null;V.mode='idle';UI.battle();const kb=B.kills;V.landed=o.sp?await cast(u,d,o.sp):(await fight(u,d,o)).filter(l=>l.by===u.i&&l.hit).reduce((n,l)=>n+l.dmg,0);u.didHit=1;return kb<B.kills}
async function confirmAttack(){const u=V.sel,d=V.tgt,art=V.art,o=blowOf();V.tgt=null;V.sp=null;const killed=await(async()=>{if(!art)return attack(u,d,o);u.cd=artCd(u)+1;
  if(art==='Rend'){const k=await attack(u,d);if(V.landed)ail(d,'rend');return k}
  if(art==='Smite'){const k=await attack(u,d),n=Math.ceil(V.landed/2),f=alive(0).filter(f=>f.hp<f.mhp&&md(f,u)<=2).sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];if(n&&f&&u.hp>0){SFX('heal');rune(f,'light');mendUnit(f,n);await wait(320)}return k}
  if(art==='Fleet Shot'){u.fleet=1;return attack(u,d)}if(art==='Pinning Shot'){const k=await attack(u,d);if(d.hp>0){d.pin=1;pop(d,'Pinned','#dcd98c')}return k}
  if(art==='Cleave'){const k=await attack(u,d);if(u.hp>0){const o=alive(1).filter(f=>f!==d&&md(f,u)===1);if(o.length)await splash(u,o,f=>Math.round(odds(u,f).dmg*.8))}return k}
  if(art==='Firestorm'){const pyre=FLAGOF(crewOf(u))==='pyre',cx=d.x,cy=d.y;const k=await attack(u,d);if(u.hp>0){const o=alive(1).filter(f=>f!==d&&(pyre?Math.max(Math.abs(f.x-cx),Math.abs(f.y-cy))<=1:Math.abs(f.x-cx)+Math.abs(f.y-cy)===1));if(o.length)await splash(u,o,f=>Math.round(odds(u,f).dmg*.7))}return k}
  return attack(u,d,o)})();
 V.art=null;if(u.hp>0&&killed&&u.c&&FLAGOF(crewOf(u))==='dance'&&!u.again){u.again=1;u.moved=0;u.done=0;u.didHit=0;pop(u,'Again!','#a9e2f6');V.busy=0;const j=judge();if(j)return finishBattle(j);clearSel();selectUnit(u);return}await endUnit(u)}
// restore health with a number and a shimmer; returns how much
function mendUnit(f,n){n=Math.min(f.mhp-f.hp,n);f.hp+=n;pop(f,'+'+n,'#a6e6c0');drift(uX(f),uY(f)-10,18,'teal',.6);return n}
// step to where a friend can be reached
async function approach(u,s){if(s&&s.k!==bk(u.x,u.y)&&!u.moved){const p=pathTo(V.M,s.k);V.sel=null;await walk(u,p);u.moved=1}V.cells=null;V.sel=null}
async function healUnit(u,f){V.busy=1;await approach(u,allySpot(u,f));turn(u,f.x,f.y);u.pose='cast';SFX('heal');await wait(200);mendUnit(f,healAmt(u));await wait(420);u.pose=null;await gainXp(crewOf(u),14,u);await endUnit(u)}
async function useArt(){const u=V.sel,a=CLASSES[crewOf(u).cls].art,k=ARTS[a].t;SFX('tap');if(V.art===a){V.art=null;V.mode=u.moved?'act':'move';refreshTargets();return UI.battle()}V.art=a;V.tgt=null;V.sp=null;
 if(k==='self'){V.mode='art';V.cells=[[u.x,u.y,'#6ae0a0']];return UI.battle()}
 if(k==='foe'){V.mode=u.moved?'act':'move';refreshTargets();return UI.battle()}
 V.mode='art';V.cells=[];if(k==='line'){for(const[x,y]of near4(u.x,u.y))for(const c of(a==='Stampede'?stampede:fireLine)(u,x-u.x,y-u.y)){const f=unitAt(...c);if(f&&f.side===1)V.cells.push(c)}}else if(k==='tile'){for(const[x,y]of near4(u.x,u.y))if(!unitAt(x,y)&&'gpfrhx'.includes(tileAt(x,y)))V.cells.push([x,y,'#ffcf58'])}else for(const[x,y]of near4(u.x,u.y)){const f=unitAt(x,y);if(f&&f.side===1)V.cells.push([x,y])}UI.battle()}
async function castArt(x,y){const u=V.sel,a=V.art;u.cd=artCd(u)+1;V.busy=1;V.sel=null;V.cells=null;V.art=null;UI.battle();
 if(a==='Shield Wall'){SFX('guard');for(const f of alive(0))if(md(f,u)<=1){f.wall=1;pop(f,'+6 Defense','#b5c7d3');drift(uX(f),uY(f)-10,12,'steel',.5)}await wait(450);await gainXp(crewOf(u),10,u)}
 else if(a==='Radiance'){SFX('heal');u.pose='cheer';await wait(200);let n=0;for(const f of alive(0))if(md(f,u)<=2&&f.hp<f.mhp)n+=mendUnit(f,Math.round(healAmt(u)*.8));await wait(500);u.pose=null;await gainXp(crewOf(u),n?16:4,u)}
 else if(a==='Raise Block'){SFX('build');B.blk.push({x,y,t:FLAGOF(crewOf(u))==='arch'?6:3,o:tileAt(x,y)});B.tl[bk(x,y)]='b';drift(V.ox+28+x*TS,V.oy+24+y*TS,24,'rock');V.shake=.15;await wait(400);await gainXp(crewOf(u),10,u)}
 else if(a==='Roar'){SFX('heavy');u.pose='cheer';V.shake=.25;V.run.push({x:uX(u),y:uY(u),c:'#ff9a50',r:70,l:.7,t:0});for(const f of alive(1))if(md(f,u)<=2)ail(f,'shaken');await wait(520);u.pose=null;await gainXp(crewOf(u),10,u)}
 else if(a==='Earthshaker'){SFX('heavy');u.pose='strike';V.shake=.45;V.run.push({x:uX(u),y:uY(u),c:'#d0a672',r:72,l:.7,t:0});const L=alive(1).filter(f=>md(f,u)<=2),I=info(u);for(const f of L)drift(uX(f),uY(f),12,'rock');await splash(u,L,f=>Math.max(1,Math.round(I.st.pow+I.mt*.6-(info(f).fly?99:info(f).st.def))),'rock');for(const f of L)if(!info(f).fly)ail(f,'slow');u.pose=null}
 else if(a==='Wellspring'){SFX('heal');u.pose='cast';rune(u,'light',30);rune(u,'dark',22);for(const k in u.cs)u.cs[k]=Math.max(0,u.cs[k]-1);pop(u,'Spells renewed','#ffe9a0');await wait(560);u.pose=null;await gainXp(crewOf(u),8,u)}
 else if(a==='Stampede'){const dx=Math.sign(x-u.x),dy=Math.sign(y-u.y),L=stampede(u,dx,dy),F=alive(1).filter(f=>L.some(c=>c[0]===f.x&&c[1]===f.y)),I=info(u);let end=0;L.forEach((c,i)=>{if(!unitAt(...c))end=i+1});turn(u,x,y);SFX('heavy');V.shake=.3;if(end)await walk(u,[[u.x,u.y],...L.slice(0,end)]);await splash(u,F,f=>Math.max(1,Math.round(I.st.pow+I.mt-info(f).st.def)),'soil')}
 else if(a==='Dragonfire'){const L=fireLine(u,Math.sign(x-u.x),Math.sign(y-u.y));turn(u,x,y);u.pose='wind';SFX('cast');await wait(240);u.pose='strike';SFX('burst');for(const[a,b]of L){for(let i=0;i<3;i++)drift(V.ox+28+a*TS,V.oy+20+b*TS,12,i?'ember':'gold',.5+i*.3);await wait(80)}await splash(u,alive(1).filter(f=>L.some(c=>c[0]===f.x&&c[1]===f.y)),f=>fireDmg(u,f));u.pose=null}
 else if(a==='Gust'){const d=unitAt(x,y),e=gustEnd(u,d);turn(u,x,y);u.pose='thrust';SFX('gust');drift(uX(d),uY(d)-10,20,'white',1.4);const a0=d.x,b0=d.y;if(e.off){const n=info(d).n;await tw(320,k=>{d.px=lerp(a0,e.x,k);d.py=lerp(b0,e.y,k)});await tw(420,k=>{d.py=e.y+k*3;d.fade=1-k});d.hp=0;onDeath(d);d.fade=0;crewOf(u).kills++;UI.toast(`${n} goes over the edge`,'war');u.pose=null;await gainXp(crewOf(u),xpFor(u,d,true),u)}else{await tw(260,k=>{d.px=lerp(a0,e.x,k);d.py=lerp(b0,e.y,k)});d.x=e.x;d.y=e.y;d.px=d.py=undefined;u.pose=null;const n=hurt(d,Math.max(2,Math.round(statOf(crewOf(u),'pow')*.5)));pop(d,String(n),'#fff');await finishDeaths([d]);await gainXp(crewOf(u),12,u)}}
 await endUnit(u)}
// ---- spells
const ailing=f=>f.pin||f.slow||f.stun||f.shaken||f.hexed||f.rend;
const byU=u=>near4(u.x,u.y).filter(([x,y])=>TILES[tileAt(x,y)].c<9&&!unitAt(x,y));
function mayHelp(u,f,S){if(S.heal)return f.hp<f.mhp||S.cure&&ailing(f);if(S.again)return f!==u&&f.done;if(S.buff==='haste')return f!==u&&!f.done;return true}
function chooseSpell(k){const u=V.sel,S=SPELLS[k];if(!u||V.busy||castsLeft(u,k)<1)return;SFX('tap');V.art=V.item=V.tgt=null;V.sp=k;V.cells=[];const G='#6ae0a0',near=r=>{const L=[];for(let x=0;x<BW;x++)for(let y=0;y<BH;y++){const d=Math.abs(x-u.x)+Math.abs(y-u.y);if(d>=r[0]&&d<=r[1])L.push([x,y])}return L};
 if(S.k==='foe'){V.mode=u.moved?'act':'move';refreshTargets()}else{V.mode='spell';
  if(S.k==='line')for(const[x,y]of near4(u.x,u.y))for(const c of fireLine(u,x-u.x,y-u.y,S.r[1]))if(unitAt(...c)?.side===1)V.cells.push(c);
  if(S.k==='burst')V.cells=alive(1).filter(f=>md(f,u)<=S.rad).map(f=>[f.x,f.y]);
  if(S.k==='around'&&alive(0).some(f=>md(f,u)<=S.rad&&mayHelp(u,f,S)))V.cells=alive(0).filter(f=>md(f,u)<=S.rad).map(f=>[f.x,f.y,G]);
  if(S.k==='ally')V.cells=alive(0).filter(f=>mayHelp(u,f,S)&&(S.pull?f!==u&&md(f,u)>1&&md(f,u)<=S.r[1]&&byU(u).length:allySpot(u,f,S.r))).map(f=>[f.x,f.y,G]);
  if(S.k==='hop')V.cells=near(S.r).filter(([x,y])=>TILES[tileAt(x,y)].c<9&&!unitAt(x,y)).map(c=>[...c,G]);
  if(S.k==='tile')V.cells=near(S.r).filter(c=>'gpfrhx'.includes(tileAt(...c))).map(c=>[...c,G])}
 if(!V.cells.length){UI.toast(`${S.n}: nobody in reach`,S.s==='b'?'black':'white');return selectUnit(u)}UI.battle()}
// every spell that is not a duel
async function castSpell(x,y){const u=V.sel,k=V.sp,S=SPELLS[k],el=EL[S.el||'light'],f=unitAt(x,y),c=crewOf(u);V.busy=1;V.sp=null;UI.battle();
 if(S.k==='ally'&&f!==u&&!S.pull)await approach(u,allySpot(u,f,S.r));V.sel=null;V.cells=null;spend(u,k);turn(u,x,y);u.pose='cast0';rune(u,S.el||'light',18+S.t*2);pop(u,S.n,el.c);SFX(S.s==='b'?'cast':'heal');await wait(320);u.pose='cast';let xp=8+S.t*3;
 if(S.s==='b'){let L;if(S.k==='line'){const T=fireLine(u,Math.sign(x-u.x),Math.sign(y-u.y),S.r[1]);L=alive(1).filter(f=>T.some(q=>q[0]===f.x&&q[1]===f.y));SFX('burst');for(const[a,b]of T){for(let i=0;i<3;i++)drift(V.ox+28+a*TS,V.oy+20+b*TS,12,el.r,.5+i*.3);await wait(70)}}
  else{L=alive(1).filter(f=>md(f,u)<=S.rad);V.run.push({x:uX(u),y:uY(u),c:el.c,r:74,l:1,t:0});for(const f of L){streak(u,uX(f),uY(f),el.r);SFX('crit');await wait(90)}}
  await splash(u,L,f=>spellDmg(u,f,k,S.sp),el.r);xp=0}
 else if(S.k==='hop'){drift(uX(u),uY(u)-12,22,'frost');await tw(170,q=>u.fade=1-q);u.x=x;u.y=y;await tw(170,q=>u.fade=q);u.fade=undefined;drift(uX(u),uY(u)-12,22,'frost');SFX('gust')}
 else if(S.k==='tile'){B.tl[bk(x,y)]='s';drift(V.ox+28+x*TS,V.oy+20+y*TS,30,'teal');SFX('build');await wait(300)}
 else{const T=S.k==='around'?alive(0).filter(f=>md(f,u)<=S.rad):[f];if(S.save)B.save++;
  for(const f of T){rune(f,'light');if(S.cure)cure(f);if(S.heal&&f.hp<f.mhp)mendUnit(f,healOf(u,S));if(S.sh){f.sh+=shieldOf(u,S);pop(f,`+${shieldOf(u,S)} barrier`,'#dcd8ff')}if(S.buff){f[S.buff]=BUFFT[S.buff];if(!S.sh)pop(f,TERMS[S.buff][0],'#ffe9a0')}
   if(S.again){f.done=f.moved=f.steps=f.didHit=f.rode=0;pop(f,'Again!','#ffe9a0')}
   if(S.pull){const[X,Y]=byU(u).sort((a,b)=>Math.abs(a[0]-f.x)+Math.abs(a[1]-f.y)-Math.abs(b[0]-f.x)-Math.abs(b[1]-f.y))[0],a=f.x,b=f.y;SFX('gust');await tw(300,q=>{f.px=lerp(a,X,q);f.py=lerp(b,Y,q)-Math.sin(q*Math.PI)*.6});f.x=X;f.y=Y;f.px=f.py=undefined}drift(uX(f),uY(f)-10,12,'gold',.6)}
  await wait(420)}
 u.pose=null;if(xp)await gainXp(c,xp,u);u.moved=1;
 if(u.hp>0&&(S.k==='hop'||S.s==='w'&&FLAGOF(c)==='hiero'&&!u.free)){if(S.k!=='hop')u.free=1;V.busy=0;saveNow();return selectUnit(u)}await endUnit(u)}
function chooseItem(id){const u=V.sel;V.item=id;V.art=null;V.sp=null;V.tgt=null;V.mode='item';SFX('tap');V.cells=[];if(id==='poultice')for(const f of alive(0)){if(md(f,u)<=1&&f.hp<f.mhp)V.cells.push([f.x,f.y,'#6ae0a0'])}else if(id==='flask')for(const f of alive(1)){if(md(f,u)<=3)V.cells.push([f.x,f.y])}else V.cells=[[u.x,u.y,'#6ae0a0']];UI.battle()}
async function useItem(x,y){const u=V.sel,id=V.item;G.items[id]--;V.busy=1;V.sel=null;V.cells=null;V.item=null;UI.battle();
 if(id==='poultice'){SFX('heal');mendUnit(unitAt(x,y),14);await wait(450)}
 else if(id==='flask'){turn(u,x,y);SFX('swing');await wait(150);await splash(u,alive(1).filter(f=>Math.abs(f.x-x)+Math.abs(f.y-y)<=1),()=>12)}
 else if(id==='smoke'){SFX('gust');for(const f of alive(0))if(md(f,u)<=1){f.smoke=1;pop(f,'Hidden','#c8cfca');drift(uX(f),uY(f)-10,20,'stone',.5)}await wait(420)}
 else if(id==='oil'){u.oil=3;pop(u,'+6 damage','#dc90f0');SFX('craft');await wait(420);V.busy=0;V.mode=u.moved?'act':'move';return selectUnit(u)}
 await endUnit(u)}
function chooseShot(){if(B.sup.shot<1)return;SFX('tap');if(V.mode==='shot'&&V.who!=='med')return clearSel();clearSel();V.mode='shot';V.cells=alive(1).map(f=>[f.x,f.y]);UI.battle()}
async function fireShot(x,y){const d=unitAt(x,y);if(!d)return;B.sup.shot--;clearSel();V.busy=1;const n=Math.round((8+best('ballista')*4)*(has('sunlens')?1.5:1));SFX('draw');const X=uX(d),Y=uY(d)-14;await tw(340,k=>{for(let i=0;i<3;i++)V.fx.push({x:lerp(-20,X,k)+i*2,y:lerp(-40,Y,k)+i,vx:0,vy:0,l:.25,t:0,ramp:'ember',s:2})});await splash(null,[d],()=>n);V.busy=0;const j=judge();if(j)return finishBattle(j);saveSoon();UI.battle()}
function chooseMed(){if(B.sup.med<1)return;SFX('tap');if(V.who==='med')return clearSel();clearSel();V.cells=alive(0).filter(f=>f.hp<f.mhp).map(f=>[f.x,f.y,'#6ae0a0']);V.mode='shot';V.who='med';UI.battle()}
async function giveMed(x,y){const f=unitAt(x,y);if(!f)return;B.sup.med--;clearSel();SFX('heal');mendUnit(f,has('radiant')?f.mhp:15);saveSoon();UI.battle()}
// a tap on the board
async function tapBoard(px,py){if(V.duel){V.fast=1;return}if(V.busy||!B||B.side!==0||UI.open())return;const x=Math.floor((px-V.ox-12)/TS),y=Math.floor((py-V.oy-8)/TS);if(x<0||y<0||x>=BW||y>=BH)return V.from?undoMove():clearSel();const u=unitAt(x,y),hit=(V.cells||[]).find(c=>c[0]===x&&c[1]===y);
 if(V.mode==='shot'){const w=V.who;if(hit)return w==='med'?giveMed(x,y):fireShot(x,y);return clearSel()}
 if(V.mode==='item'){if(hit)return useItem(x,y);V.item=null;return selectUnit(V.sel)}
 if(V.mode==='art'){if(hit)return castArt(x,y);V.art=null;return selectUnit(V.sel)}
 if(V.mode==='spell'){if(hit)return castSpell(x,y);return selectUnit(V.sel)}
 const s=V.sel;if(s){if(u&&u.side===1&&hit&&!s.noact){V.at=bestSpot(s,u);V.tgt=u;warm(s,u,V.sp);SFX('tap');return UI.battle()}
  if(u&&u.side===0&&u!==s&&hit&&!V.art&&!V.sp&&!s.noact)return healUnit(s,u);
  if(V.mode==='move'){const m=V.M.get(bk(x,y));if(m&&m.stop){V.tgt=null;if(s.noact){V.busy=1;await walk(s,pathTo(V.M,bk(x,y)));s.moved=1;V.busy=0;return endUnit(s)}return moveSel(bk(x,y))}if(s.noact)return}
  if(V.mode==='act'&&u===s)return;if(u&&u.side===0&&!u.done&&!s.moved)return selectUnit(u);if(s.moved&&V.from)return undoMove();if(s.moved)return;clearSel();if(!u)return}
 if(u&&u.side===0&&!u.done)return selectUnit(u);if(u){SFX('tap');V.range=u.side===1?foeRange([u]):null;V.look=u;return UI.unit(u)}UI.tile(x,y)}
function foeRange(us){const mv=new Set(),atk=new Set();for(const u of us){const M=reach(u),r=info(u).rng;for(const[k,v]of M){if(!v.stop)continue;mv.add(k);const x=k%BW,y=k/BW|0;for(let a=0;a<BW;a++)for(let b=0;b<BH;b++){const d=Math.abs(a-x)+Math.abs(b-y);if(d>=r[0]&&d<=r[1]&&tileAt(a,b)!=='v')atk.add(bk(a,b))}}}for(const k of mv)atk.delete(k);return{mv,atk}}
async function endTurn(){if(V.busy||!B||B.end||B.side!==0)return;clearSel();V.pan=0;V.busy=1;endSide(0);await UI.banner('Enemy turn','foe');const show=l=>l.forEach(([u,s,c])=>pop(u,s,c));show(startSide(1));
 for(const u of alive(1)){if(u.hp<=0||!B)continue;const p=aiPlan(u);if(!p)continue;if(p.hit)warm(u,p.hit,p.sp);if(p.move.length>1){await walk(u,p.move);await wait(60)}if(p.mend){u.pose='cast';rune(u,'dark');rune(p.mend,'dark');SFX('heal');await wait(220);mendUnit(p.mend,7+u.lv);await wait(380);u.pose=null}if(p.hit&&p.hit.hp>0){await wait(90);await(p.sp?cast(u,p.hit,p.sp):fight(u,p.hit))}const j=judge();if(j){V.busy=0;return finishBattle(j)}}
 endSide(1);const j=judge();if(j){V.busy=0;return finishBattle(j)}V.fast=0;show(startSide(0));await UI.banner(`Turn ${B.turn}`,'you');V.busy=0;saveNow();UI.battle()}
async function finishBattle(j){if(B.end)return;V.busy=1;V.sel=null;V.cells=null;V.range=null;V.fast=0;V.mode='idle';UI.battle();await wait(350);SFX(j>0?'win':'lost');await UI.banner(j>0?'Victory':'Driven back',j>0?'you':'foe');const kind=B.kind,fought=B.u.filter(u=>u.x0).map(u=>[u.c,...u.x0]),res=settle(j);await UI.results(res,kind,fought);V.busy=0}
