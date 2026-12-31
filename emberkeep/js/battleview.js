// battleview.js: the board, the duel close-ups, and the touch controls for a fight.
'use strict';
const TS=32;
const GROUND=[{g:'green',lv:2.6,p:'soil',c:'rock'},{g:'olive',lv:2.9,p:'leather',c:'copper'},{g:'frost',lv:4,p:'deep',c:'deep'},{g:'iron',lv:1.3,p:'copper',c:'black'},{g:'purple',lv:1.2,p:'void',c:'void'}];
function tileTex(reg,t,x,y){return once('tt'+reg+t+((x*7+y*13)%6),()=>{const c=cv(TS,TS),g=c.getContext('2d'),R=GROUND[reg],G0=RAMP[R.g],P=RAMP[R.p],s=(x*7+y*13)%6,r=rng(s*31+t.charCodeAt(0)+reg*7);
 const pth=t==='p';for(let j=0;j<TS;j++)for(let i=0;i<TS;i++){const n=fbm(i*.13+s*9,j*.15+s*5,reg);let l=(pth?2.6:R.lv)+(n-.5)*2.2;if(!pth&&hash(i,j,s)>.93)l+=1;if(pth&&hash(i,j,s)>.95)l-=1;g.fillStyle=(pth?P:G0)[clamp(Math.floor(l+bayer(i,j)*.5),0,5)];g.fillRect(i,j,1,1)}
 if(!pth){for(let k=0;k<7;k++){const a=r()*28+2|0,b=r()*26+4|0;g.fillStyle=G0[clamp(R.lv+1.6|0,0,5)];g.fillRect(a,b,1,2);g.fillRect(a+2,b+1,1,1);g.fillStyle=G0[clamp(R.lv-1.2|0,0,5)];g.fillRect(a+1,b+1,1,2)}if(r()<.4){const a=r()*24+4|0,b=r()*24+4|0;g.fillStyle=RAMP[['red','gold','frost','ember','voidlit'][reg]][4];g.fillRect(a,b,2,2);g.fillStyle='#fff6';g.fillRect(a,b,1,1)}}
 else for(let k=0;k<4;k++){const a=r()*24|0,b=r()*26|0;g.fillStyle=P[4];g.fillRect(a,b,4,2);g.fillStyle=P[1];g.fillRect(a,b+2,4,1)}
 if(t==='x'){for(let k=0;k<3;k++){let a=r()*30|0,b=r()*30|0;for(let q=0;q<16;q++){g.fillStyle=RAMP.ember[q%5?2:4];g.fillRect(a,b,2,1);g.fillStyle=RAMP.ember[1];g.fillRect(a,b+1,2,1);a=clamp(a+(r()*3|0)-1,0,30);b=clamp(b+(r()*3|0)-1,0,30)}}}
 return c})}
const propTex=(reg,t,s)=>once('pt'+reg+t+s,()=>{const b=new Buf(48,60),R=REG[reg],r=rng(s*19+3);b.ox=24;b.oy=50;
 if(t==='f'){for(let i=0;i<2;i++)(reg===2||reg===4?pine:tree)(b,-7+i*13+r()*3,i*5-3,.95+r()*.25,R.leaf[(s+i)&1],i*20,s+i*3)}
 else if(t==='w'){b.box(-15,-34,30,14,'stone',.72,1,{tex:(x,y)=>(fbm(x*.2,y*.2,s)-.5)*.3});b.box(-15,-20,30,20,'stone',.4,2,{tex:(x,y)=>((y|0)%7===0||((x+((y/7|0)&1)*6)|0)%12===0?-.18:0)+(fbm(x*.2,y*.2,s)-.5)*.2});for(let i=0;i<5;i++)b.px(-13+r()*26,-19+r()*4,R.leaf[0],3,9)}
 else if(t==='b'){b.box(-15,-33,30,14,'rock',.78,1,{tex:(x,y)=>(hash(x>>2,y>>2,s)-.5)*.25});b.box(-15,-19,30,19,'rock',.5,2,{tex:(x,y)=>(hash(x>>2,y>>2,s+4)-.5)*.35});for(let i=0;i<4;i++)b.box(-14+i*7.5,-20,3,2,'gold',.7,4)}
 else if(t==='r'){for(let i=0;i<7;i++)b.ball(-11+r()*23,-9+r()*8,2+r()*4,reg===3?'iron':'stone',i,{b:.05})}
 else if(t==='s'){b.box(-9,-4,18,5,'white',.5,1);b.box(-5,-24,10,20,'white',.55,2,{tex:(x,y)=>(y|0)%6===0?-.12:0});b.box(-7,-27,14,4,'gold',.6,3);b.ball(0,-33,4,'teal',5,{b:.2})}
 return b.out()});
function paintBoard(){const W=BW*TS+24,H=BH*TS+60,c=cv(W,H),g=c.getContext('2d'),R=GROUND[B.reg],C=RAMP[R.c];
 const solid=(x,y)=>tileAt(x,y)!=='v';
 for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){if(!solid(x,y))continue;const X=12+x*TS,Y=y*TS+8;
  if(!solid(x,y+1)){for(let i=0;i<TS;i++){const wx=x*TS+i,D=20+Math.floor((fbm(wx*.12,y*3,5)-.3)*34);for(let j=0;j<D;j++){const n=fbm(wx*.12,j*.2+y*7,2);let l=4.2-j/D*3.4+(n-.5)*2.4;if((j+(wx>>3)*3)%9===0)l-=1;g.fillStyle=C[clamp(l|0,0,5)];g.fillRect(X+i,Y+TS+j,1,1)}}}}
 for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const t=tileAt(x,y);if(t==='v')continue;const X=12+x*TS,Y=y*TS+8,h=t==='h';g.drawImage(tileTex(B.reg,h||t==='f'||t==='r'||t==='s'||t==='w'||t==='b'?'g':t,x,y),X,Y);
  g.fillStyle='rgba(10,8,30,.13)';g.fillRect(X,Y+TS-1,TS,1);g.fillRect(X+TS-1,Y,1,TS);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(X,Y,TS,1);g.fillRect(X,Y,1,TS);
  if(!solid(x-1,y)){g.fillStyle='rgba(255,255,230,.3)';g.fillRect(X,Y,1,TS)}if(!solid(x,y-1)){g.fillStyle='rgba(255,255,230,.38)';g.fillRect(X,Y,TS,1)}if(!solid(x+1,y)){g.fillStyle='rgba(10,5,30,.45)';g.fillRect(X+TS-2,Y,2,TS)}if(!solid(x,y+1)){g.fillStyle='rgba(255,255,230,.25)';g.fillRect(X,Y+TS-1,TS,1)}}
 // raised ground sits seven pixels proud
 for(let y=0;y<BH;y++)for(let x=0;x<BW;x++)if(tileAt(x,y)==='h'){const X=12+x*TS,Y=y*TS+8;g.drawImage(tileTex(B.reg,'g',x,y),X,Y-7);g.fillStyle='rgba(255,250,200,.24)';g.fillRect(X,Y-7,TS,TS);if(tileAt(x,y-1)!=='h'){g.fillStyle='rgba(255,255,230,.55)';g.fillRect(X,Y-7,TS,1)}if(tileAt(x-1,y)!=='h'){g.fillStyle='rgba(255,255,230,.35)';g.fillRect(X,Y-7,1,TS)}if(tileAt(x+1,y)!=='h'){g.fillStyle='rgba(10,5,30,.4)';g.fillRect(X+TS-1,Y-7,1,TS)}if(tileAt(x,y+1)!=='h')for(let i=0;i<TS;i++)for(let j=0;j<7;j++){g.fillStyle=C[clamp(3.6-j*.35+(fbm(i*.3+x*9,j*.4,3)-.5)*2|0,0,5)];g.fillRect(X+i,Y+TS-7+j,1,1)}}
 const o=cv(W,H),q=o.getContext('2d'),sh=tinted(c,'#0d0a1c',1);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])q.drawImage(sh,a,b);q.drawImage(c,0,0);return o}
// ---- view state
const V={sel:null,M:null,spots:null,mode:'idle',tgt:null,from:null,busy:0,fx:[],num:[],shake:0,duel:null,range:null,fast:0,ox:0,oy:0,key:'',art:null,item:null,lift:0,pan:0};
const wait=ms=>new Promise(r=>setTimeout(r,ms/(V.fast?3:1)));
const tw=(ms,f)=>new Promise(r=>{ms/=V.fast?3:1;const t0=performance.now();(function st(){const k=clamp((performance.now()-t0)/ms,0,1);f(k);k<1?requestAnimationFrame(st):r()})()});
const drift=(x,y,n,ramp,sp=1)=>{for(let i=0;i<n;i++)V.fx.push({x:x+rnd(-4,4),y:y+rnd(-4,4),vx:rnd(-30,30)*sp,vy:rnd(-55,5)*sp,l:rnd(.3,.8),t:0,ramp,s:Math.random()<.4?2:1})};
const pop=(u,s,col)=>V.num.push({u,s,col,t:0});
const uX=u=>V.ox+12+(u.px??u.x)*TS+TS/2,uY=u=>V.oy+8+(u.py??u.y)*TS+TS-6-(tileAt(u.x,u.y)==='h'&&!info(u).fly?7:0)-(info(u).fly?5+Math.sin(NOW*3+u.i)*1.6:0);
function drawBattle(g,W,H,t,dt){
 V.ox=Math.floor((W-BW*TS-24)/2);
 const low=V.sel?Math.max(V.sel.y,V.tgt?V.tgt.y:0,...(V.cells||[]).map(c=>c[1])):B.side===0&&!V.busy?Math.max(-1,...alive(0).filter(u=>!u.done).map(u=>u.y)):-1,base=Math.max(INSET.t-24,Math.floor((H-BH*TS-INSET.b)/2)-34),need=low<0?0:Math.max(0,base+8+(low+1)*TS+8-(H-UI.fh)),most=!V.sel&&V.range&&V.look?Math.max(0,base+8+V.look.y*TS-INSET.t+34):999; // a foe you are looking at stays in view too
 V.lift+=(Math.min(need,most)-V.lift)*Math.min(1,dt*9);V.oy=Math.round(base-V.lift+V.pan);
 const cols=skyCols(B.reg,B.tod);const key='bs'+B.reg+B.tod.toFixed(2)+W+'x'+H;if(V.skyK!==key){V.skyK=key;V.sky=cv(W,H);paintSky(V.sky,cols.map(c=>mixHex(c,'#101436',.18)),1)}g.drawImage(V.sky,0,0);
 for(let i=0;i<8;i++){const s=i%2?1:.6,x=((i*97+t*(3+s*4))%(W+170))-160,y=30+i*H/8;g.drawImage(cloudTint(i%5,i%2===0,cols[1],.22),Math.round(x),Math.round(y))}
 const sx=V.shake>0?Math.round(rnd(-2,2)):0;g.save();g.translate(sx,sx?Math.round(rnd(-1,1)):0);
 const k=B.tl.join('');if(V.key!==k+B.reg){V.key=k+B.reg;V.board=paintBoard()}g.drawImage(V.board,V.ox,V.oy);
 // highlights
 const pulse=.5+.5*Math.sin(t*4),cell=(x,y,c,a,edge)=>{const X=V.ox+12+x*TS,Y=V.oy+8+y*TS-(tileAt(x,y)==='h'?7:0);g.globalAlpha=a*.55;g.fillStyle=c;g.fillRect(X+1,Y+1,TS-2,TS-2);g.globalAlpha=a;g.fillRect(X+1,Y+1,TS-2,1);g.fillRect(X+1,Y+TS-2,TS-2,1);g.fillRect(X+1,Y+2,1,TS-4);g.fillRect(X+TS-2,Y+2,1,TS-4);if(edge){g.fillStyle='#fff';g.fillRect(X+1,Y+1,5,1);g.fillRect(X+1,Y+1,1,5);g.fillRect(X+TS-6,Y+TS-2,5,1);g.fillRect(X+TS-2,Y+TS-6,1,5)}g.globalAlpha=1};
 if(V.range)for(const k of V.range.atk)cell(k%BW,k/BW|0,'#e85a6a',.28);if(V.range)for(const k of V.range.mv)cell(k%BW,k/BW|0,'#c070ff',.22);
 if(V.sel&&V.mode==='move'){for(const[q,m]of V.M)if(m.stop)cell(q%BW,q/BW|0,'#5ab8ff',.5+pulse*.1)}
 if(V.mode==='move'||V.mode==='act'||V.mode==='art'||V.mode==='item'||V.mode==='shot')for(const q of V.cells||[])cell(q[0],q[1],q[2]||'#ff5a5a',.6+pulse*.25,1);
 if(V.sel)cell(V.sel.x,V.sel.y,'#ffe28a',.5+pulse*.3,1);
 // things with height, back to front
 for(let y=0;y<BH;y++){for(let x=0;x<BW;x++){const q=tileAt(x,y);if('fwbrs'.includes(q)){const s=(x*5+y*11)%5;g.drawImage(propTex(B.reg,q,s),V.ox+12+x*TS+TS/2-24,V.oy+8+y*TS+TS-3-50);if(q==='s')LIGHTS.push([V.ox+12+x*TS+16,V.oy+y*TS-1,20,'#7affd0',.5])}if(q==='x')LIGHTS.push([V.ox+28+x*TS,V.oy+24+y*TS,20,'#ff6a20',.3+.1*Math.sin(t*5+x)])}
  for(const u of B.u)if((u.hp>0||u.fade>0)&&Math.round(u.py??u.y)===y)drawUnit(g,u,t)}
 for(const f of V.fx){g.globalAlpha=1-f.t/f.l;g.fillStyle=RAMP[f.ramp][5-(f.t/f.l*3|0)];g.fillRect(Math.round(f.x),Math.round(f.y),f.s,f.s);g.globalAlpha=1}
 g.restore();for(const n of V.num)TXT.push({s:n.s,x:uX(n.u),y:uY(n.u)-34-n.t*16,sz:13,col:n.col,a:clamp(2.4-n.t*2,0,1),b:1});
 if(V.duel)drawDuel(g,W,H,t);
 V.fx=V.fx.filter(f=>{f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=70*dt;return f.t<f.l});V.num=V.num.filter(n=>(n.t+=dt)<1.2);V.shake=Math.max(0,V.shake-dt)}
function drawUnit(g,u,t){const I=info(u),x=Math.round(uX(u)),y=Math.round(uY(u)),pose=u.pose||'idle',s=sprite(I.look,pose,'map',(t*(pose==='idle'?.55:2)+u.i*.17)%1);
 g.fillStyle='rgba(8,6,24,.35)';const w=I.fly?7:9;g.fillRect(x-w,V.oy+8+(u.py??u.y)*TS+TS-7-(tileAt(u.x,u.y)==='h'&&!I.fly?7:0),w*2,3);g.fillRect(x-w+2,V.oy+8+(u.py??u.y)*TS+TS-8-(tileAt(u.x,u.y)==='h'&&!I.fly?7:0),w*2-4,5);
 if(u.fade!==undefined)g.globalAlpha=u.fade;const sp=u.done&&u.side===0&&B.side===0?once('~dn'+I.look.id+(t*.55*8|0)%8,()=>tinted(s,'#2a3050',.5)):s,k=u.boss?1.35:1;
 g.save();g.translate(x,y);if(u.fc<0)g.scale(-1,1);g.drawImage(sp,0,0,52,46,-24*k,-40*k,52*k|0,46*k|0);g.restore();if(u.flash>0){g.globalCompositeOperation='lighter';g.globalAlpha=u.flash;g.drawImage(tinted0(s,'#ffffff',1),x-(u.fc<0?28:24),y-40);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 if(I.wep==='ember'||I.wep==='void'||I.wep==='light')LIGHTS.push([x+u.fc*9,y-18,13,{ember:'#ff9430',void:'#c050ff',light:'#a0f0ff'}[I.wep],.55]);
 if(u.hp>0&&!V.duel){const W=20,X=x-10,Y=y+3;g.fillStyle='#0d0a1c';g.fillRect(X-1,Y-1,W+2,4);const f=Math.max(1,Math.round(W*u.hp/u.mhp)),c=u.side?['#e85a6a','#a02848']:u.hp<u.mhp*.35?['#ffb050','#b05a20']:['#7ee08a','#2a8c5f'];g.fillStyle=c[1];g.fillRect(X,Y,f,2);g.fillStyle=c[0];g.fillRect(X,Y,f,1);if(u.sh>0){g.fillStyle='#b0a6f2';g.fillRect(X,Y-2,Math.min(W,u.sh*1.5),1)}
  let bx=X+W+2;const badge=(c,d)=>{g.fillStyle='#0d0a1c';g.fillRect(bx-1,Y-2,5,5);g.fillStyle=c;g.fillRect(bx,Y-1,3,3);bx+=5};if(u.wall)badge('#8194ab');if(u.pin)badge('#aab05e');if(u.oil)badge('#dc90f0');if(u.smoke)badge('#c8cfca');
  if(u.cap||u.boss){g.fillStyle='#0d0a1c';g.fillRect(x-1,y-47,2,8);g.fillStyle='#c23a40';g.fillRect(x+1,y-47,6,4);g.fillStyle='#ffa67c';g.fillRect(x+1,y-47,6,1)}if(u.cast){g.fillStyle='#ffcf58';const q=y-44+Math.round(Math.sin(t*4));g.fillRect(x-1,q,3,5);g.fillRect(x-1,q+6,3,2)}}
 g.globalAlpha=1}
// ---- the duel close-up
const DH=172;
function duelBack(W){const T=V.duel.tile;return once('~db'+B.reg+T+B.tod.toFixed(2)+W,()=>{const c=cv(W,DH),g=c.getContext('2d'),cols=skyCols(B.reg,B.tod),s=cv(W,DH);paintSky(s,cols,.75);g.drawImage(s,0,0);for(let i=0;i<4;i++)g.drawImage(cloudTint(i+1,i%2===0,cols[1],.25),i*90-50,8+i*17);for(let i=0;i<3;i++)g.drawImage(farIsle(i+3,B.reg,cols[1],.45),i*110-30,34+(i%2)*14);
  const y0=126,R=GROUND[B.reg],A=RAMP[R.g],b=new Buf(W,DH);for(let i=0;i<9;i++){const x=i*W/8+rng(i+B.reg)()*14-8;if(B.reg===2||B.reg===4)pine(b,x,y0+2,1.6+hash(i,2)*.8,REG[B.reg].leaf[i&1],0);else tree(b,x,y0+2,1.5+hash(i,2)*.8,REG[B.reg].leaf[i&1],0,i+2)}const back=b.out();g.drawImage(tinted(back,cols[1],.34),0,0);
  for(let y=y0;y<DH;y++)for(let x=0;x<W;x++){const d=(y-y0)/(DH-y0),n=fbm(x*.05/(d*.6+.5),y*.17,B.reg);let l=R.lv+.9-d*1.5+(n-.5)*2.6;if(y===y0)l+=1.5;g.fillStyle=(T==='p'||T==='x'?RAMP[R.p]:A)[clamp(l+bayer(x,y)*.7|0,0,5)];g.fillRect(x,y,1,1)}
  const q=rng(5);for(let i=0;i<46;i++){const x=q()*W|0,y=y0+4+q()*(DH-y0-6)|0,h=2+q()*4|0;g.fillStyle=A[clamp(R.lv+1.4|0,0,5)];g.fillRect(x,y-h,1,h);g.fillRect(x+2,y-h+1,1,h-1);g.fillStyle=A[clamp(R.lv-1|0,0,5)];g.fillRect(x+1,y-1,1,1)}return c})}
function drawDuel(g,W,H,t){const D=V.duel,k=smooth(D.open),h=Math.round(DH*k),cy=Math.round(H*.46);g.fillStyle=`rgba(6,4,20,${.62*k})`;g.fillRect(0,0,W,H);if(h<4)return;const y0=cy-(h>>1);LIGHTS.length=0;
 g.save();g.beginPath();g.rect(0,y0,W,h);g.clip();const sx=D.shake>0?rnd(-3,3)|0:0,Y=cy-DH/2+(sx?rnd(-2,2)|0:0);g.drawImage(duelBack(W+12),-6+sx+Math.round(D.pan||0),Y);
 for(const s of[D.r,D.l].sort((a,b)=>(a.z||0)-(b.z||0))){const x=Math.round((s===D.l?W*.27:W*.73)+(s.dx||0)+sx),fy=Y+146+(s.dy||0),im=sprite(s.I.look,s.pose||'idle','big',(t*.55+(s===D.l?0:.4))%1),kx=s.u.boss?1.18:1;
  g.fillStyle='rgba(8,6,24,.38)';for(let i=0;i<4;i++)g.fillRect(x-20+i*3,fy-1+i-(i>1?2*i-3:0),40-i*6,2);g.globalAlpha=s.al??1;g.save();g.translate(x,fy+1);if(s===D.r)g.scale(-1,1);const fly=s.I.fly&&s.I.look.rig!=='moth'?-6+Math.sin(t*3)*2:0;g.drawImage(im,0,0,150,118,-66*kx,-104*kx+fly,150*kx,118*kx);if(s.fl>0){g.globalAlpha=s.fl*(s.al??1);g.drawImage(tinted0(im,'#ffffff',1),0,0,150,118,-66*kx,-104*kx+fly,150*kx,118*kx)}g.restore();g.globalAlpha=1}
 // projectile, sparks, slashes
 g.globalCompositeOperation='lighter';for(const p of D.fx){const a=1-p.t/p.l;if(p.k==='orb'){g.globalAlpha=1;g.drawImage(glow(p.c,p.r),p.x-p.r,Y+p.y-p.r);g.drawImage(glow('#ffffff',p.r*.45),p.x-p.r*.45,Y+p.y-p.r*.45)}else if(p.k==='ring'){g.globalAlpha=a;g.drawImage(glow(p.c,p.r*(1.2-a*.7)),p.x-p.r*(1.2-a*.7),Y+p.y-p.r*(1.2-a*.7))}}g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(const p of D.fx){const a=1-p.t/p.l;if(p.k==='sp'){g.fillStyle=RAMP[p.c][clamp(5-(p.t/p.l*4|0),1,5)];g.fillRect(p.x|0,Y+p.y|0,p.s,p.s)}else if(p.k==='arrow'){g.fillStyle='#fff6bd';g.fillRect(p.x-9,Y+p.y|0,18,1);g.fillStyle='#a97a50';g.fillRect(p.x-9,(Y+p.y|0)+1,16,1)}else if(p.k==='slash'){g.globalAlpha=a;for(let i=0;i<30;i++){const q=(i/29-.5)*2.2*p.d,r=30-Math.abs(q)*3,w=(1-Math.abs(i/29-.5)*2)*7*a+1;g.fillStyle=i>9?'#fff':p.c;g.fillRect(p.x+Math.cos(q)*r*p.d-w/2|0,Y+p.y+Math.sin(q)*r*1.1|0,w|0||1,2)}g.globalAlpha=1}}
 g.restore();g.fillStyle='#e0a03a';g.fillRect(0,y0-1,W,1);g.fillRect(0,y0+h,W,1);g.fillStyle='#fff6bd';g.fillRect(W/2-20,y0-1,40,1);g.fillRect(W/2-20,y0+h,40,1);
 if(k>.95){for(const s of[D.l,D.r]){const L=s===D.l,X=L?8:W/2+4,w=W/2-12,by=cy+DH/2+6;g.fillStyle='rgba(13,14,40,.92)';g.fillRect(X-2,by,w+4,33);g.fillStyle=L?'#5a7eb4':'#a0283f';g.fillRect(X-2,by,w+4,1);const f=Math.round((w-8)*clamp(s.show/s.u.mhp,0,1)),c=L?['#7ee08a','#2a8c5f']:['#ff8a6a','#a02848'];g.fillStyle='#07060f';g.fillRect(X+3,by+23,w-6,6);g.fillStyle=c[1];g.fillRect(X+4,by+24,f,4);g.fillStyle=c[0];g.fillRect(X+4,by+24,f,2);if(s.sh>0){g.fillStyle='#b0a6f2';g.fillRect(X+4,by+21,Math.min(w-8,s.sh*3),1)}
   TXT.push({s:s.I.n,x:X+4,y:by+9,sz:10,col:'#f6f2f2',al:'left',mw:w-8});TXT.push({s:Math.ceil(s.show)+' / '+s.u.mhp,x:X+w-4,y:by+18,sz:8.5,col:'#c4c0d2',al:'right'});if(s.odds)TXT.push({s:`${s.odds.dmg} dmg  ${s.odds.hit}%`,x:X+4,y:by+18,sz:8.5,col:'#f8d368',al:'left'})}}
 for(const n of D.num)TXT.push({s:n.s,x:n.x,y:Y+n.y-n.t*20,sz:n.sz,col:n.col,a:clamp(2.6-n.t*2.4,0,1),b:1})}
function duelStep(dt){const D=V.duel;if(!D)return;D.fx=D.fx.filter(p=>{p.t+=dt;if(p.k==='sp'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=170*dt}return p.t<p.l});D.num=D.num.filter(n=>(n.t+=dt)<1.1);D.shake=Math.max(0,(D.shake||0)-dt);for(const s of[D.l,D.r])s.fl=Math.max(0,(s.fl||0)-dt*7)}
async function playDuel(a,d,blows,o={}){const L=a.side===0?a:d,R=L===a?d:a;if(a.side===d.side)return;const mk=(u,f)=>({u,I:info(u),show:u.hp,sh:u.sh,odds:f});const D=V.duel={open:0,tile:tileAt(d.x,d.y),fx:[],num:[],l:mk(L,L===a||inRng(L,R)?odds(L,R,L===a):null),r:mk(R,R===a||inRng(R,L)&&!o.nocounter?odds(R,L,R===a):null)};
 const W=ART.w,S=u=>u===L.i?D.l:D.r;await tw(190,k=>D.open=k);await wait(150);
 for(const b of blows){const A=S(b.by),T=S(b.to),dir=A===D.l?1:-1,home=A===D.l?W*.27:W*.73,tx=A===D.l?W*.73:W*.27,wep=A.I.wep,ranged=wep==='bow'||MAGIC[wep],gap=Math.abs(tx-home)-52;A.z=1;T.z=0;const cy=92;
  if(!ranged){const st=wep==='lance'?['thrust0','thrust']:['wind','strike'],rig=A.I.look.rig;if(gap>6){let n=0;await tw(190,k=>{A.dx=dir*gap*smooth(k);A.pose='run'+(1+((n++/3|0)%4))})}A.pose=st[0];SFX('swing');await wait(b.crit?230:120);if(b.crit){D.fx.push({k:'ring',x:home+A.dx+dir*4,y:cy-18,r:46,c:'#fff0a0',t:0,l:.25});SFX('crit');await wait(150)}A.pose=st[1];A.dx+=dir*7;if(!rig)D.fx.push({k:'slash',x:tx-dir*20,y:cy,d:dir,c:A.I.look.void?'#dc90f0':'#ffe28a',t:0,l:.2})}
  else if(wep==='bow'){A.pose='draw0';await wait(120);A.pose='draw1';SFX('draw');await wait(b.crit?380:230);if(b.crit)SFX('crit');A.pose='loose';const p={k:'arrow',x:home+dir*26,y:cy-22,t:0,l:9};D.fx.push(p);SFX('swing');await tw(150,k=>{p.x=lerp(home+dir*26,tx+(b.hit?0:dir*70),k);p.y=cy-22+k*8});p.t=99}
  else{const c={ember:'#ff8a30',void:'#c050ff',light:'#a0f4ff'}[wep],p={k:'orb',x:home+dir*24,y:cy-52,r:4,c,t:0,l:9};A.pose='cast0';D.fx.push(p);SFX('cast');await tw(b.crit?430:290,k=>{p.r=4+k*17;if(Math.random()<.5)D.fx.push({k:'sp',x:p.x+rnd(-20,20),y:p.y+rnd(-16,16),vx:0,vy:-20,s:1,c:wep==='ember'?'ember':wep==='void'?'voidlit':'frost',t:0,l:.4})});if(b.crit)SFX('crit');A.pose='cast';await tw(150,k=>{p.x=lerp(home+dir*24,tx+(b.hit?0:dir*60),k);p.y=lerp(cy-52,cy,k)});p.t=99;if(b.hit)D.fx.push({k:'ring',x:tx,y:cy,r:58,c,t:0,l:.4})}
  if(b.hit){const real=b.dmg-b.ab;T.pose='hit';T.fl=1;T.show=b.hp;T.sh=b.sh;D.shake=b.crit?.32:.16;const ramp=wep==='ember'?'ember':MAGIC[wep]?(wep==='void'?'voidlit':'frost'):T.I.look.void||T.I.look.rig?'voidlit':'gold';for(let i=0;i<(b.crit?34:16);i++)D.fx.push({k:'sp',x:tx,y:cy+rnd(-12,12),vx:dir*rnd(-30,170),vy:rnd(-130,40),s:Math.random()<.4?2:1,c:ramp,t:0,l:rnd(.3,.7)});D.num.push({s:real?String(real):b.ab?'Blocked':'0',x:tx,y:cy-46,sz:b.crit?26:19,col:b.crit?'#ffe06a':'#ffffff',t:0});if(b.crit)D.num.push({s:'Critical!',x:tx,y:cy-66,sz:12,col:'#ff9a50',t:0});if(b.eff)D.num.push({s:'Effective',x:tx,y:cy-(b.crit?78:64),sz:10,col:'#a6e6c0',t:0});SFX(b.crit?'heavy':MAGIC[wep]?'burst':'hit');await wait(80);await tw(90,k=>{T.dx=dir*8*k});
   if(b.dr){A.show=b.hpx;D.num.push({s:'+'+b.dr,x:home+A.dx,y:cy-46,sz:14,col:'#a6e6c0',t:0})}
   if(b.hp<=0){SFX('fall');T.pose='fall';await tw(170,k=>{T.dx=dir*(8+k*12);T.dy=-Math.sin(k*Math.PI)*8});if(!T.I.look.rig)T.pose='dead';await tw(420,k=>{T.al=1-k;for(let i=0;i<2;i++)D.fx.push({k:'sp',x:tx+rnd(-24,24),y:cy+30+rnd(-22,16),vx:rnd(-10,10),vy:rnd(-90,-30),s:1,c:T.I.look.void||T.I.look.rig?'voidlit':'gold',t:0,l:.7})})}else{await wait(110)}}
  else{D.num.push({s:'Miss',x:tx,y:cy-46,sz:15,col:'#b5c7d3',t:0});SFX('miss');await tw(110,k=>{T.dx=dir*14*Math.sin(k*Math.PI)});await wait(120)}
  if(!ranged){A.pose='after';await wait(70);const dx=A.dx;let n=0;await tw(170,k=>{A.dx=dx*(1-smooth(k));A.pose='run'+(1+((n++/3|0)%4))})}A.pose='idle';A.dx=0;if(b.hp>0){T.pose='idle';const x=T.dx||0;await tw(80,k=>T.dx=x*(1-k))}await wait(90)}
 await wait(230);await tw(150,k=>D.open=1-k);V.duel=null}
// quick version on the board itself, when close-ups are off
async function playQuick(a,d,blows){for(const b of blows){const A=B.u.find(u=>u.i===b.by),T=B.u.find(u=>u.i===b.to),dx=Math.sign(T.x-A.x),dy=Math.sign(T.y-A.y);A.pose='strike';if(dx)A.fc=dx;SFX('swing');await tw(100,k=>{A.px=A.x+dx*.3*k;A.py=A.y+dy*.3*k});if(b.hit){T.flash=1;T.hp=b.hp;pop(T,String(b.dmg-b.ab),b.crit?'#ffe06a':'#fff');drift(uX(T),uY(T)-14,10,T.side?'voidlit':'gold');SFX(b.crit?'heavy':'hit');V.shake=b.crit?.2:.08}else{pop(T,'Miss','#b5c7d3');SFX('miss')}await tw(150,k=>{A.px=A.x+dx*.3*(1-k);A.py=A.y+dy*.3*(1-k);T.flash=1-k});A.pose=null;A.px=A.py=undefined;await wait(110)}}
async function walk(u,p){const o={x:u.x,y:u.y};for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[x,y]=p[i];if(x!==a)u.fc=x>a?1:-1;let n=0;SFX('step');await tw(105,k=>{u.px=lerp(a,x,k);u.py=lerp(b,y,k);u.pose=info(u).look.rig?'run1':'walk'+(1+(Math.floor(k*2)+i*2)%4)})}u.x=p[p.length-1][0];u.y=p[p.length-1][1];u.px=u.py=undefined;u.pose=null;return o}
async function finishDeaths(us){for(const u of us){const k=onDeath(u);if(!k)continue;const n=info(u).n;drift(uX(u),uY(u)-12,26,u.side?'voidlit':'gold');u.fade=1;await tw(260,q=>u.fade=1-q);u.fade=0;if(k==='saved')UI.toast(`${n} is carried off the field, alive`,'mend');if(k==='lost'){SFX('lost');await UI.fallen(crewOf(u))}}}
async function fight(a,d,o={}){a.fc=d.x===a.x?a.fc:d.x>a.x?1:-1;d.fc=d.x===a.x?d.fc:d.x>a.x?-1:1;const L=exchange(a,d,o);await(SET.duel?playDuel:playQuick)(a,d,L,o);
 for(const l of L){const t=B.u.find(u=>u.i===l.to),x=B.u.find(u=>u.i===l.by);t.hp=l.hp;t.sh=l.sh;x.hp=l.hpx}
 const xs=[];for(const[x,y]of[[a,d],[d,a]])if(x.c&&x.hp>0&&(x===a||L.some(l=>l.by===x.i))){const c=crewOf(x),n=xpFor(x,y,y.hp<=0);if(y.hp<=0)c.kills++;xs.push([c,n,x])}
 await finishDeaths([d,a]);for(const[c,n,x]of xs)await gainXp(c,n,x)}
async function gainXp(c,n,u){const m=maxHp(c),ups=addXp(c,n,1);pop(u,`+${Math.round(n*(has('ancestry')?1.3:1))} xp`,'#f8d368');if(ups.length){const g=maxHp(c)-m;u.mhp+=g;u.hp+=g;SFX('level');await UI.levelUp(c,ups)}}
// splash damage from bombs, ballista, firestorm and cleave
async function splash(a,list,dmgOf){const dead=[];for(const d of list){const n=hurt(d,dmgOf(d));pop(d,String(n),'#ffcf58');d.flash=1;drift(uX(d),uY(d)-12,14,'ember');dead.push(d)}SFX('burst');V.shake=.2;await tw(260,k=>list.forEach(d=>d.flash=1-k));const kills=dead.filter(d=>d.hp<=0);await finishDeaths(dead);if(a){let n=0;for(const k of kills){n+=xpFor(a,k,true);crewOf(a).kills++}if(n&&a.hp>0)await gainXp(crewOf(a),Math.min(95,n),a)}}
// ---- control flow
const clearSel=()=>{V.sel=null;V.M=null;V.cells=null;V.mode='idle';V.tgt=null;V.from=null;V.art=null;V.item=null;V.range=null;V.who=null;UI.battle()};
function selectUnit(u){SFX('tap');V.pan=0;V.range=null;V.sel=u;V.M=reach(u,u.noact?3:undefined);V.mode=u.moved?'act':'move';V.from=null;V.tgt=null;V.art=null;refreshTargets();UI.battle()}
function refreshTargets(){const u=V.sel;if(!u)return;const foes=alive(1);V.spots=attackSpots(u,V.mode==='move'?V.M:new Map([[bk(u.x,u.y),{stop:1,d:0}]]),foes);const seen=new Set();V.cells=[];for(const s of V.spots)if(!seen.has(s.f.i)){seen.add(s.f.i);V.cells.push([s.f.x,s.f.y])}
 if(info(u).wep==='light')for(const f of alive(0))if(f!==u&&f.hp<f.mhp&&healSpot(u,f))V.cells.push([f.x,f.y,'#6ae0a0'])}
const healSpot=(u,f)=>{const M=V.mode==='move'?V.M:new Map([[bk(u.x,u.y),{stop:1,d:0}]]);let b=null;for(const[k,v]of M){if(!v.stop)continue;const d=Math.abs(k%BW-f.x)+Math.abs((k/BW|0)-f.y);if(d<1||d>2)continue;if(!b||v.d<b.d)b={k,d:v.d}}return b};
function bestSpot(u,f){const S=V.spots.filter(s=>s.f===f);if(!S.length)return null;const ox=u.x,oy=u.y;let b=null,bv=-1e9;for(const s of S){u.x=s.x;u.y=s.y;const T=TILES[tileAt(s.x,s.y)],O=odds(u,f,true),c=inRng(f,u)?odds(f,u):null,v=O.dmg*O.hit/50-(c?c.dmg*c.hit/60:0)+(T.df||0)+(T.av||0)*.06-(T.burn||0)*2-s.d*.1;if(v>bv){bv=v;b=s}}u.x=ox;u.y=oy;return b}
async function moveSel(k){const u=V.sel;V.from=[u.x,u.y];if(k!==bk(u.x,u.y)){V.busy=1;const p=pathTo(V.M,k),m=V.mode;V.mode='walk';await walk(u,p);V.mode=m;V.busy=0}u.moved=1;V.mode='act';refreshTargets();UI.battle()}
function undoMove(){const u=V.sel;if(!V.from)return clearSel();u.x=V.from[0];u.y=V.from[1];u.moved=0;V.from=null;V.tgt=null;selectUnit(u)}
async function endUnit(u){u.done=1;const f=u.c&&FLAGOF(crewOf(u));V.busy=0;const j=judge();if(j)return finishBattle(j);
 if(u.hp>0&&f==='canto'&&!u.rode&&u.didHit){u.rode=1;u.done=0;u.moved=0;u.noact=1;selectUnit(u);V.cells=[];UI.battle();return}
 u.rode=0;u.noact=0;u.didHit=0;clearSel();saveNow();if(alive(0).every(q=>q.done))setTimeout(()=>{if(B&&!V.busy&&B.side===0&&alive(0).every(q=>q.done))endTurn()},350)}
async function attack(u,d,o={}){V.busy=1;const s=V.at;if(s&&s.k!==bk(u.x,u.y)){const p=pathTo(V.M,s.k);V.sel=null;await walk(u,p);u.moved=1}V.sel=null;V.cells=null;V.range=null;V.mode='idle';UI.battle();const kb=B.kills;await fight(u,d,o);u.didHit=1;return kb<B.kills}
async function confirmAttack(){const u=V.sel,d=V.tgt,art=V.art;V.tgt=null;const killed=await(async()=>{if(!art)return attack(u,d);u.cd=artCd(u)+1;
  if(art==='Flurry')return attack(u,d,{extra:1});if(art==='Pinning Shot'){const k=await attack(u,d);if(d.hp>0){d.pin=1;pop(d,'Pinned','#dcd98c')}return k}
  if(art==='Cleave'){const k=await attack(u,d);if(u.hp>0){const o=alive(1).filter(f=>f!==d&&md(f,u)===1);if(o.length)await splash(u,o,f=>Math.round(odds(u,f).dmg*.8))}return k}
  if(art==='Firestorm'){const pyre=FLAGOF(crewOf(u))==='pyre',cx=d.x,cy=d.y;const k=await attack(u,d);if(u.hp>0){const o=alive(1).filter(f=>f!==d&&(pyre?Math.max(Math.abs(f.x-cx),Math.abs(f.y-cy))<=1:Math.abs(f.x-cx)+Math.abs(f.y-cy)===1));if(o.length)await splash(u,o,f=>Math.round(odds(u,f).dmg*.7))}return k}
  return attack(u,d)})();
 V.art=null;if(u.hp>0&&killed&&u.c&&FLAGOF(crewOf(u))==='dance'&&!u.again){u.again=1;u.moved=0;u.done=0;u.didHit=0;pop(u,'Again!','#a9e2f6');V.busy=0;const j=judge();if(j)return finishBattle(j);clearSel();selectUnit(u);return}await endUnit(u)}
// restore health with a number and a shimmer; returns how much
function mendUnit(f,n){n=Math.min(f.mhp-f.hp,n);f.hp+=n;pop(f,'+'+n,'#a6e6c0');drift(uX(f),uY(f)-10,18,'teal',.6);return n}
async function healUnit(u,f){V.busy=1;const s=healSpot(u,f);if(s&&s.k!==bk(u.x,u.y)&&!u.moved){const p=pathTo(V.M,s.k);V.sel=null;await walk(u,p);u.moved=1}V.cells=null;V.sel=null;u.pose='cast';SFX('heal');await wait(200);mendUnit(f,healAmt(u));await wait(420);u.pose=null;await gainXp(crewOf(u),14,u);await endUnit(u)}
async function useArt(){const u=V.sel,a=CLASSES[crewOf(u).cls].art,k=ARTS[a].t;SFX('tap');if(V.art===a){V.art=null;V.mode=u.moved?'act':'move';refreshTargets();return UI.battle()}V.art=a;V.tgt=null;
 if(k==='self'){V.mode='art';V.cells=[[u.x,u.y,'#6ae0a0']];return UI.battle()}
 if(k==='foe'){refreshTargets();return UI.battle()}
 V.mode='art';V.cells=[];if(k==='tile'){for(const[x,y]of near4(u.x,u.y))if(!unitAt(x,y)&&'gpfrhx'.includes(tileAt(x,y)))V.cells.push([x,y,'#ffcf58'])}else for(const[x,y]of near4(u.x,u.y)){const f=unitAt(x,y);if(f&&f.side===1)V.cells.push([x,y])}UI.battle()}
async function castArt(x,y){const u=V.sel,a=V.art;u.cd=artCd(u)+1;V.busy=1;V.sel=null;V.cells=null;V.art=null;UI.battle();
 if(a==='Shield Wall'){SFX('guard');for(const f of alive(0))if(md(f,u)<=1){f.wall=1;pop(f,'+6 Guard','#b5c7d3');drift(uX(f),uY(f)-10,12,'steel',.5)}await wait(450);await gainXp(crewOf(u),10,u)}
 else if(a==='Radiance'){SFX('heal');u.pose='cheer';await wait(200);let n=0;for(const f of alive(0))if(md(f,u)<=2&&f.hp<f.mhp)n+=mendUnit(f,Math.round(healAmt(u)*.8));await wait(500);u.pose=null;await gainXp(crewOf(u),n?16:4,u)}
 else if(a==='Raise Block'){SFX('build');B.blk.push({x,y,t:FLAGOF(crewOf(u))==='arch'?6:3,o:tileAt(x,y)});B.tl[bk(x,y)]='b';drift(V.ox+28+x*TS,V.oy+24+y*TS,24,'rock');V.shake=.15;await wait(400);await gainXp(crewOf(u),10,u)}
 else if(a==='Gust'){const d=unitAt(x,y),e=gustEnd(u,d);u.fc=x>=u.x?1:-1;u.pose='thrust';SFX('gust');drift(uX(d),uY(d)-10,20,'white',1.4);const a0=d.x,b0=d.y;if(e.off){const n=info(d).n;await tw(320,k=>{d.px=lerp(a0,e.x,k);d.py=lerp(b0,e.y,k)});await tw(420,k=>{d.py=e.y+k*3;d.fade=1-k});d.hp=0;onDeath(d);d.fade=0;crewOf(u).kills++;UI.toast(`${n} goes over the edge`,'war');u.pose=null;await gainXp(crewOf(u),xpFor(u,d,true),u)}else{await tw(260,k=>{d.px=lerp(a0,e.x,k);d.py=lerp(b0,e.y,k)});d.x=e.x;d.y=e.y;d.px=d.py=undefined;u.pose=null;const n=hurt(d,Math.max(2,Math.round(statOf(crewOf(u),'pow')*.5)));pop(d,String(n),'#fff');await finishDeaths([d]);await gainXp(crewOf(u),12,u)}}
 await endUnit(u)}
function chooseItem(id){const u=V.sel;V.item=id;V.art=null;V.tgt=null;V.mode='item';SFX('tap');V.cells=[];if(id==='poultice')for(const f of alive(0)){if(md(f,u)<=1&&f.hp<f.mhp)V.cells.push([f.x,f.y,'#6ae0a0'])}else if(id==='flask')for(const f of alive(1)){if(md(f,u)<=3)V.cells.push([f.x,f.y])}else V.cells=[[u.x,u.y,'#6ae0a0']];UI.battle()}
async function useItem(x,y){const u=V.sel,id=V.item;G.items[id]--;V.busy=1;V.sel=null;V.cells=null;V.item=null;UI.battle();
 if(id==='poultice'){SFX('heal');mendUnit(unitAt(x,y),14);await wait(450)}
 else if(id==='flask'){SFX('swing');await wait(150);await splash(u,alive(1).filter(f=>Math.abs(f.x-x)+Math.abs(f.y-y)<=1),()=>12)}
 else if(id==='smoke'){SFX('gust');for(const f of alive(0))if(md(f,u)<=1){f.smoke=1;pop(f,'Hidden','#c8cfca');drift(uX(f),uY(f)-10,20,'stone',.5)}await wait(420)}
 else if(id==='oil'){u.oil=3;pop(u,'+6 damage','#dc90f0');SFX('craft');await wait(420);V.busy=0;V.mode=u.moved?'act':'move';return selectUnit(u)}
 await endUnit(u)}
function chooseShot(){if(B.sup.shot<1)return;SFX('tap');if(V.mode==='shot'&&V.who!=='med')return clearSel();clearSel();V.mode='shot';V.cells=alive(1).map(f=>[f.x,f.y]);UI.battle()}
async function fireShot(x,y){const d=unitAt(x,y);if(!d)return;B.sup.shot--;clearSel();V.busy=1;const n=Math.round((8+best('ballista')*4+(staffed('ballista')||G.rooms.some(r=>r.id==='ballista'&&r.on)?4:0))*(has('sunlens')?1.5:1));SFX('draw');const X=uX(d),Y=uY(d)-14;await tw(340,k=>{for(let i=0;i<3;i++)V.fx.push({x:lerp(-20,X,k)+i*2,y:lerp(-40,Y,k)+i,vx:0,vy:0,l:.25,t:0,ramp:'ember',s:2})});await splash(null,[d],()=>n);V.busy=0;const j=judge();if(j)return finishBattle(j);saveSoon();UI.battle()}
function chooseMed(){if(B.sup.med<1)return;SFX('tap');if(V.who==='med')return clearSel();clearSel();V.cells=alive(0).filter(f=>f.hp<f.mhp).map(f=>[f.x,f.y,'#6ae0a0']);V.mode='shot';V.who='med';UI.battle()}
async function giveMed(x,y){const f=unitAt(x,y);if(!f)return;B.sup.med--;clearSel();SFX('heal');mendUnit(f,has('radiant')?f.mhp:15);saveSoon();UI.battle()}
// a tap on the board
async function tapBoard(px,py){if(V.duel){V.fast=1;return}if(V.busy||!B||B.side!==0||UI.open())return;const x=Math.floor((px-V.ox-12)/TS),y=Math.floor((py-V.oy-8)/TS);if(x<0||y<0||x>=BW||y>=BH)return V.from?undoMove():clearSel();const u=unitAt(x,y),hit=(V.cells||[]).find(c=>c[0]===x&&c[1]===y);
 if(V.mode==='shot'){const w=V.who;if(hit)return w==='med'?giveMed(x,y):fireShot(x,y);return clearSel()}
 if(V.mode==='item'){if(hit)return useItem(x,y);V.item=null;return selectUnit(V.sel)}
 if(V.mode==='art'){if(hit)return castArt(x,y);V.art=null;return selectUnit(V.sel)}
 const s=V.sel;if(s){if(u&&u.side===1&&hit&&!s.noact){V.at=bestSpot(s,u);V.tgt=u;SFX('tap');return UI.battle()}
  if(u&&u.side===0&&u!==s&&hit&&!V.art&&!s.noact)return healUnit(s,u);
  if(V.mode==='move'){const m=V.M.get(bk(x,y));if(m&&m.stop){V.tgt=null;if(s.noact){V.busy=1;await walk(s,pathTo(V.M,bk(x,y)));s.moved=1;V.busy=0;return endUnit(s)}return moveSel(bk(x,y))}if(s.noact)return}
  if(V.mode==='act'&&u===s)return;if(u&&u.side===0&&!u.done&&!s.moved)return selectUnit(u);if(s.moved&&V.from)return undoMove();if(s.moved)return;clearSel();if(!u)return}
 if(u&&u.side===0&&!u.done)return selectUnit(u);if(u){SFX('tap');V.range=u.side===1?foeRange([u]):null;V.look=u;return UI.unit(u)}UI.tile(x,y)}
function foeRange(us){const mv=new Set(),atk=new Set();for(const u of us){const M=reach(u),r=info(u).rng;for(const[k,v]of M){if(!v.stop)continue;mv.add(k);const x=k%BW,y=k/BW|0;for(let a=0;a<BW;a++)for(let b=0;b<BH;b++){const d=Math.abs(a-x)+Math.abs(b-y);if(d>=r[0]&&d<=r[1]&&tileAt(a,b)!=='v')atk.add(bk(a,b))}}}for(const k of mv)atk.delete(k);return{mv,atk}}
async function endTurn(){if(V.busy||!B||B.end||B.side!==0)return;clearSel();V.pan=0;V.busy=1;endSide(0);await UI.banner('Enemy turn','foe');const show=l=>l.forEach(([u,s,c])=>pop(u,s,c));show(startSide(1));
 for(const u of alive(1)){if(u.hp<=0||!B)continue;const p=aiPlan(u);if(!p)continue;if(p.move.length>1){await walk(u,p.move);await wait(60)}if(p.hit&&p.hit.hp>0){await wait(90);await fight(u,p.hit)}const j=judge();if(j){V.busy=0;return finishBattle(j)}}
 endSide(1);const j=judge();if(j){V.busy=0;return finishBattle(j)}V.fast=0;show(startSide(0));await UI.banner(`Turn ${B.turn}`,'you');V.busy=0;saveNow();UI.battle()}
async function finishBattle(j){if(B.end)return;V.busy=1;V.sel=null;V.cells=null;V.range=null;V.fast=0;V.mode='idle';UI.battle();await wait(350);SFX(j>0?'win':'lost');await UI.banner(j>0?'Victory':'Driven back',j>0?'you':'foe');const kind=B.kind,res=settle(j);await UI.results(res,kind);V.busy=0}
