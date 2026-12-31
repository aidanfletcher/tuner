// keepview.js: draws the keep and turns touches into orders.
'use strict';
const KV={y:0,vy:0,mode:null,ghost:null,fx:[],isle:null,isleK:'',t:0,paint:null,msg:''};
const originX=W=>Math.floor((W-CW*CELL)/2),groundY=H=>Math.floor(INSET.t+Math.min(H*.4,235)-KV.y);
const panMax=H=>Math.max(0,G.grid.length*CELL+INSET.t+Math.min(H*.4,235)+INSET.b+90-H);
HOOK.fx=(k,x,y,m)=>{const n=k==='dig'?14:k==='dust'?3:2;for(let i=0;i<n;i++)KV.fx.push({x:x*16+rnd(2,14),y:y*16+rnd(2,14),vx:rnd(-26,26),vy:rnd(-50,0),t:0,l:rnd(.3,.8),r:k==='dust'?'cream':m.gem&&Math.random()<.5?m.gem:m.ramp,s:Math.random()<.4?2:1})};
function drawKeep(g,W,H,t,dt){const tod=(G.time/DAY)%1,cols=skyCols(G.region,tod),sk=G.region+'|'+(tod*80|0)+W+'x'+H;KV.y=clamp(KV.y+KV.vy*dt,0,panMax(H));KV.vy*=Math.pow(.02,dt);
 if(KV.skyK!==sk){KV.skyK=sk;KV.sky=KV.sky&&KV.sky.width===W&&KV.sky.height===H?KV.sky:cv(W,H);paintSky(KV.sky,cols,.95)}g.drawImage(KV.sky,0,0);
 const n=nightness(tod),ix=originX(W),iy=groundY(H);
 if(n>.3){for(let i=0;i<60;i++){const a=(n-.3)*1.3*(.5+.5*Math.sin(t*1.5+i*3));if(a<.2)continue;g.globalAlpha=clamp(a,0,1);g.fillStyle=i%5?'#dfe8ff':'#ffe8b0';g.fillRect(hash(i,1)*W|0,hash(i,2)*H*.55|0,1,1)}g.globalAlpha=1}
 // sun or moon
 const day=tod<.72,a=day?tod/.72:(tod-.72)/.28,sx=W*(.12+a*.76),sy=INSET.t+130-Math.sin(a*Math.PI)*70-KV.y*.2;g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.drawImage(glow(day?'#ffd890':'#90a8ff',70),sx-70,sy-70);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(once('orb'+day,()=>{const b=new Buf(26,26);b.ball(13,13,day?9:8,day?'ember':'white',0,{b:day?.45:.12,tex:day?null:(x,y)=>fbm(x*.3,y*.3,4)>.58?-.2:0});return b.out({outline:false})}),sx-13|0,sy-13|0);
 const tc=mixHex(cols[1],n>.5?'#1c2450':cols[1],n*.5),ta=+(0.12+n*.5).toFixed(1);
 for(let i=0;i<3;i++){const w=W+140,x=((i*131+t*1.6)%w)-120;g.drawImage(farIsle(i+1+G.region*3,G.region,tc,.5),x|0,INSET.t+80+i*78-KV.y*.25|0)}
 for(let i=0;i<9;i++){const near=i%3===0,sp=near?5:2.4,w=W+190,x=((i*97+t*sp+(KV.rush||0)*(near?3:1.5))%w)-170;g.drawImage(cloudTint(i%5,near,tc,ta),x|0,INSET.t+46+((i*83)%Math.max(200,H-120))-KV.y*(near?.6:.35)|0)}
 // island
 const ik=pathVer+'|'+G.region+'|'+G.grid.length;if(KV.isleK!==ik){KV.isleK=ik;KV.isle=paintIsland({grid:G.grid,biome:G.region})}
 const bob=Math.round(Math.sin(t*.7)*1.4),oy=iy+bob;KV.oy=oy;KV.ox=ix;const sf=paintSurface(G.age,G.region);
 // light from the heart leaks out below
 g.drawImage(KV.isle,ix-KV.isle.pad,oy-KV.isle.top);g.drawImage(sf,ix-20,oy-sf.base);
 for(const r of G.rooms){const X=ix+r.x*16,Y=oy+r.y*16,L=Math.max(1,r.l),on=r.id==='heart'||r.id==='quarters'||lvl(r)>0;
  if(r.pend){const ready=roomCells(r).every(([x,y])=>isOpen(x,y));g.globalAlpha=ready?.42:.2;g.drawImage(roomStatic(r.id,1),X,Y);g.globalAlpha=1;if(ready){g.fillStyle='#0d0a1c';g.fillRect(X+8,Y+14,32,4);g.fillStyle='#f8d368';g.fillRect(X+9,Y+15,30*clamp(1-r.w/10,0,1),2);for(const i of[4,24,42]){g.fillStyle='#83563c';g.fillRect(X+i,Y,1,28)}}g.strokeStyle='#ffe28a';g.setLineDash([3,2]);g.lineDashOffset=-t*6;g.strokeRect(X+.5,Y+.5,47,31);g.setLineDash([]);continue}
  g.drawImage(roomStatic(r.id,L),X,Y);roomLive(g,r.id,X,Y,L,t,on);if(!on){g.fillStyle='rgba(8,8,28,.6)';g.fillRect(X,Y,48,32);g.drawImage(icon('power'),X+16,Y+8)}else{const q=ROOMLIGHT[r.id];LIGHTS.push([X+24,Y+(r.id==='garden'?8:18),q[1]*(1+.05*Math.sin(t*6+r.x)),q[0],r.id==='heart'?.85:.55])}
  if(r.p||r.id==='heart')for(let i=0;i<r.l;i++){g.fillStyle='#0d0a1c';g.fillRect(X+3+i*4,Y+3,3,3);g.fillStyle=i<(r.id==='heart'?r.l:r.p)?'#ffcf58':'#46465c';g.fillRect(X+3+i*4,Y+3,2,2)}}
 // marks
 for(let y=0;y<G.grid.length;y++)for(let x=0;x<CW;x++){const c=G.grid[y][x];if(!c||c.o)continue;if(c.d){const X=ix+x*16,Y=oy+y*16;g.fillStyle='rgba(255,214,120,.2)';g.fillRect(X,Y,16,16);g.strokeStyle='rgba(255,226,138,.9)';g.setLineDash([2,2]);g.lineDashOffset=-t*5;g.strokeRect(X+.5,Y+.5,15,15);g.setLineDash([])}if(c.h!==undefined&&c.h<MAT[c.m].hp){const k=1-c.h/MAT[c.m].hp;g.fillStyle='rgba(10,8,24,.75)';for(let i=0;i<k*9;i++){const a=hash(x+i,y)*TAU,r=2+hash(y+i,x)*5;g.fillRect(ix+x*16+8+Math.cos(a)*r|0,oy+y*16+8+Math.sin(a)*r|0,2,1)}}if(c.m==='lumen'&&KV.near)LIGHTS.push([ix+x*16+8,oy+y*16+8,10,'#70d0ff',.4])}
 if(KV.mode==='dig'||KV.mode==='build'){g.fillStyle='rgba(255,240,200,.13)';for(let y=0;y<=G.grid.length;y++)g.fillRect(ix,oy+y*16,CW*16,1);for(let x=0;x<=CW;x++)g.fillRect(ix+x*16,oy,1,G.grid.length*16)}
 if(KV.mode==='build'&&KV.ghost){const{x,y}=KV.ghost,bad=canPlace(x,y);g.globalAlpha=.8;g.drawImage(roomStatic(KV.build,1),ix+x*16,oy+y*16);g.globalAlpha=1;g.fillStyle=bad?'rgba(230,60,70,.45)':'rgba(110,230,150,.2)';g.fillRect(ix+x*16,oy+y*16,48,32);g.strokeStyle=bad?'#ff6a6a':'#8ef0a8';g.strokeRect(ix+x*16+.5,oy+y*16+.5,47,31)}
 // people
 for(const c of[...G.crew].sort((a,b)=>a.y-b.y)){const x=Math.round(ix+c.x*16+8),y=Math.round(oy+(c.y+1)*16-(c.y<0?1:4*clamp(isRoomFloor(c),0,1)));let p='stand';const f=t*(1+Math.min(2,UI.speed()*.5));if(c.mv===2)p=(f*4|0)%2?'climb1':'climb2';else if(c.mv===1)p='walk'+(1+(f*8|0)%4);else if(c.pose==='mine')p=(f*2.6+c.x|0)%2?'mine1':'mine2';else if(c.pose==='build')p=(f*2.6|0)%2?'build1':'build2';else if(c.pose==='spar')p=(f*1.8+c.x|0)%2?'wind':'strike';else if(c.pose==='read')p='read';
  if(c.pose==='sleep'&&!c.mv){if(Math.sin(t*1.6+c.x*3)>.2){g.fillStyle='#dfe8ff';const zy=y-16-((t*6+c.x*5)%8)|0;g.fillRect(x+3,zy,3,1);g.fillRect(x+4,zy+1,1,1);g.fillRect(x+3,zy+2,3,1)}continue}
  const s=sprite(c.look,p,'keep',(t*.55+c.x)%1);g.save();g.translate(x,y);if((c.fc||1)<0)g.scale(-1,1);g.drawImage(s,-19,-33);g.restore();if(c.hp<maxHp(c)*.5){g.fillStyle='#0d0a1c';g.fillRect(x-6,y-27,12,3);g.fillStyle='#e85a6a';g.fillRect(x-5,y-26,10*c.hp/maxHp(c),1)}}
 for(const f of KV.fx){g.globalAlpha=1-f.t/f.l;g.fillStyle=RAMP[f.r][3];g.fillRect(ix+f.x|0,oy+f.y|0,f.s,f.s)}g.globalAlpha=1;KV.fx=KV.fx.filter(f=>{f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=120*dt;return f.t<f.l});
 // night and depth
 for(const x of[98,142])LIGHTS.push([ix+x,oy-14,26,'#ffb050',.6*n]);if(G.age>0&&n>.1)for(let i=0;i<4;i++)LIGHTS.push([ix+[48,80,160,196][i],oy-14-G.age*6,30,'#ffb860',.5*n]);
 const q=Math.round(n*12)/12;lightPass(g,W,H,null,[[KV.isle,ix-KV.isle.pad,oy-KV.isle.top,mixHex('#d6cfe2','#6a64a0',q*.75)],[sf,ix-20,oy-sf.base,mixHex('#ffffff','#5a5ca0',q*.9)]])}
const isRoomFloor=c=>{const r=roomAt(Math.round(c.x),Math.round(c.y));return r&&!r.pend&&Math.abs(c.y-(r.y+1))<.3?1:0};
let LM=null;function lightPass(g,W,H,amb,sil){ // multiply by a light map, then add a soft bloom
 if(!LM||LM.width!==W||LM.height!==H)LM=cv(W,H);const q=LM.getContext('2d');q.globalCompositeOperation='source-over';q.globalAlpha=1;if(sil){q.fillStyle='#fff';q.fillRect(0,0,W,H);for(const[c,x,y,col]of sil)q.drawImage(tinted0(c,col,1),x,y)}else{q.fillStyle=amb;q.fillRect(0,0,W,H)}q.globalCompositeOperation='lighter';for(const[x,y,r,c,a]of LIGHTS){q.globalAlpha=clamp(a,0,1);q.drawImage(glow(c,r*1.5),x-r*1.5|0,y-r*1.5|0)}
 g.globalCompositeOperation='multiply';g.drawImage(LM,0,0);g.globalCompositeOperation='lighter';for(const[x,y,r,c,a]of LIGHTS){g.globalAlpha=clamp(a*.26,0,1);g.drawImage(glow(c,r),x-r|0,y-r|0)}g.globalAlpha=1;g.globalCompositeOperation='source-over';LIGHTS.length=0}
// ---- touches
const cellOf=(px,py)=>[Math.floor((px-KV.ox)/16),Math.floor((py-KV.oy)/16)];
function paintDig(px,py,first){const[x,y]=cellOf(px,py),c=cellAt(x,y);if(!c||c.o||c.r)return;if(first)KV.paint=c.d?0:1;if(!!c.d===!!KV.paint)return;if(KV.paint)c.d=1;else delete c.d;assignT=0;SFX('tap')}
function tapKeep(px,py){const[x,y]=cellOf(px,py);if(KV.mode==='build'){KV.ghost={x:clamp(x-1,0,CW-3),y:clamp(y,1,G.grid.length-2)};SFX('tap');return UI.keep()}
 let b=null,bd=13;for(const c of G.crew){if(c.pose==='sleep'&&!c.mv)continue;const d=Math.hypot(KV.ox+c.x*16+8-px,KV.oy+(c.y+1)*16-14-py);if(d<bd){bd=d;b=c}}const r=roomAt(x,y);if(b&&!(r&&bd>9)){SFX('tap');return UI.crewSheet(b.id)}
 if(r){SFX('tap');return UI.roomSheet(r.k)}const c=cellAt(x,y);if(c&&!c.o){SFX('tap');return UI.block(x,y)}}
