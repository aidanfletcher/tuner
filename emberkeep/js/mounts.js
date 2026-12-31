// mounts.js: horse, stag, gryphon and dragon. Each is drawn under and around the
// rider, and hands back where the saddle and the bit are.
'use strict';
const COAT={horse:['hairbrn','haircop','hairwht','hairblk','hairbld'],stag:['haircop','hairbrn','leather'],gryphon:['haircop','hairbld','leather'],dragon:['crimson','teal','navy','green','purple']};
const coatOf=(kind,look)=>look.void?'void':look.coat||COAT[kind][(look.seed||0)%COAT[kind].length];
// what the legs and body are doing: how far they swing, how the body tips, how high it hops
function gait(ph){const p=(ph?ph.p:0)*TAU,k=ph?ph.k:'idle',s=Math.sin(p);
 if(k==='walk')return{amp:17,bend:26,p,pitch:s*1.6,hop:Math.abs(s)*-1.2,k};if(k==='run')return{amp:36,bend:52,p,pitch:-Math.cos(p)*6,hop:-2-Math.max(0,s)*7,k};
 if(/^(wind|thrust0|draw0|cast0)$/.test(k))return{amp:0,bend:0,p,pitch:-13,hop:-3,rear:1,k};if(/^(strike|thrust|after|cast)$/.test(k))return{amp:0,bend:0,p,pitch:5,hop:0,lunge:1,k};
 if(k==='hit')return{amp:0,bend:0,p,pitch:-9,hop:0,k,shy:1};if(k==='fall'||k==='dead')return{amp:0,bend:0,p,pitch:k==='fall'?16:22,hop:k==='fall'?9:17,down:1,k};return{amp:0,bend:0,p,pitch:0,hop:s*.35,k}}
function drawMount(b,kind,look,S,P,t,ph){
 const G0=gait(ph),V=look.void,T=look.tier||0,coat=coatOf(kind,look),chibi=S<1,ls=chibi?.74:1,hs=chibi?1.22:1,cloth=look.cloth||(V?'void':'blue'),trim=look.trim||(V?'voidlit':'gold'),metal=V?'black':T>1?'gold':'steel',air=kind==='dragon'||kind==='gryphon',sw=Math.sin(t*TAU);
 const a=(air?G0.pitch*.7:G0.pitch)*D2R,ca=Math.cos(a),sa=Math.sin(a),lift=air?-(chibi?12:15)+sw*1.6+(G0.down?22:0):0,belly=-34*ls,X0=-14,Y0=belly;
 const tr=(x,y)=>{const dx=x-X0,dy=y-Y0;return[(X0+dx*ca-dy*sa)*S,(Y0+dx*sa+dy*ca+G0.hop+lift)*S]}; // x forward, y down from the ground line, before tipping
 const c=(x0,y0,r0,x1,y1,r1,m,z,o)=>{const p=tr(x0,y0),q=tr(x1,y1);b.cap(p[0],p[1],r0*S,q[0],q[1],r1*S,m,z,o)},ball=(x,y,r,m,z,o)=>c(x,y,r,x,y,r,m,z,o),poly=(l,m,s,z,o)=>b.poly(l.map(p=>tr(p[0],p[1])),m,s,z,o),blob=(l,m,s,z,o)=>b.blob(l.map(p=>tr(p[0],p[1])),m,s,z,o),dab=(x,y,w,h,m,l,z=70)=>{const p=tr(x,y);b.dab(p[0],p[1],w*S,h*S,m,l,z)};
 const chain=(pts,rs,m,z,o={})=>{for(let i=0;i<pts.length-1;i++)c(pts[i][0],pts[i][1],rs[i],pts[i+1][0],pts[i+1][1],rs[i+1],m,z,{...o,same:i>0})};
 const hair=(x,y)=>(hash(x*2/S,y*1.1/S,3)-.5)*.13,B=belly-5; // B: the line through the middle of the barrel
 // a running leg: two joints and a foot. foot(x,y,ang) draws what it stands on
 const leg=(x,y,off,front,z,m,m2,foot,th=1)=>{const near=z>-8,s=Math.sin(G0.p+off),bend=Math.max(0,Math.cos(G0.p+off))*G0.bend;let u=front?s*G0.amp+2:s*G0.amp+9,l=front?u-bend:u-24-bend*.7;
  if(air){u=front?34+sw*3:26+sw*3;l=front?-34:-58;if(G0.k==='run'||G0.k==='walk'){u=front?8:-24;l=front?-66:-74}}if(G0.rear){u=front?(near?74:58):-6;l=front?(near?-24:-34):-22}if(G0.lunge){u=front?(near?52:38):-32;l=front?(near?34:16):-54}if(G0.shy){u=front?26:20;l=front?-8:-12}if(G0.down){u=front?48:40;l=front?-62:-70}
  const q0=air?.82:1,h1=-y*.5*q0,h2=-y*.5*q0-foot.h;const p=tr(x,y),k=[p[0]+Math.sin(u*D2R)*h1*S,p[1]+Math.cos(u*D2R)*h1*S],f=[k[0]+Math.sin(l*D2R)*h2*S,k[1]+Math.cos(l*D2R)*h2*S],r=(front?5.2:6.6)*th*S;
  b.cap(p[0],p[1],r,k[0],k[1],r*.5,m,z,{b:near?0:-.13,tex:hair});b.ball(k[0],k[1],r*.52,m,z+.4,{b:near?0:-.13});b.cap(k[0],k[1],r*.46,f[0],f[1],r*.4,m2||m,z+.2,{b:near?0:-.13});foot(f[0],f[1],l*D2R,z,near);return[k,f]};
 const hoof=(x,y,l,z,near)=>{const d=near?0:-.12;b.cap(x-.4*S,y-1.2*S,2.6*S,x+.6*S,y+.4*S,2.5*S,kind==='horse'&&!V?'white':coat,z+.6,{b:d,tex:hair});b.poly([[x-2.1*S,y+.6*S],[x+2.6*S,y+.6*S],[x+3.6*S,y+3.6*S],[x-2.4*S,y+3.6*S]],V?'voidlit':'black',.5+d,z+1)};hoof.h=3.4;
 const claw=(x,y,l,z,near)=>{const m=kind==='gryphon'&&!V?'gold':coat;for(const k of[-1,0,1]){b.cap(x,y,1.7*S,x+(2.6+k*1.2)*S,y+(1.8+k*.9)*S,1.1*S,m,z+1+k*.2,{b:near?0:-.1});b.cap(x+(2.6+k*1.2)*S,y+(1.8+k*.9)*S,1*S,x+(4.8+k*1.3)*S,y+(3.6+k*.9)*S,.25*S,'bone',z+1.5,{b:near?.05:-.1})}};claw.h=3.6;
 let bit=null;const sadX=air?-3:-3,sadY=B-(kind==='dragon'?10.4:kind==='stag'?9:10.4);
 const saddle=(w=1)=>{blob([[sadX-11*w,sadY+1.5],[sadX,sadY+3],[sadX+11*w,sadY+1],[sadX+10*w,B+4],[sadX+1,B+7],[sadX-10*w,B+4.6]],cloth,(x,y)=>.56-(y/S-B)*.012+Math.sin(x*.9/S)*.06,-1.6);poly([[sadX+10*w,B+3.2],[sadX+1,B+6.4],[sadX-10*w,B+3.8],[sadX-10*w,B+5.6],[sadX+1,B+8.2],[sadX+10*w,B+5]],trim,.66,-1.4);c(sadX-7,sadY+.6,2.3,sadX+7,sadY+.3,2.2,'leather',-1);c(sadX-8.4,sadY-2,1.9,sadX-7.4,sadY+1,2,'leather',-.6,{b:.06});c(sadX+7.6,sadY-3,1.5,sadX+7,sadY+.6,1.7,'leather',-.4,{b:.06});ball(sadX+7.8,sadY-3.6,1.2,'gold',1);c(sadX+2,B+4,1,sadX+2.4,B+14,.8,'leather',-1.2)};
 if(kind==='horse'||kind==='stag'){const stag=kind==='stag',mane=V?'voidlit':stag?'cream':coat==='hairblk'?'hairblk':coat==='hairwht'?'white':coat==='hairbld'?'white':'hairblk',th=stag?.84:1,m2=stag||V?coat:coat==='hairwht'||coat==='haircop'?coat:'hairblk';
  // far legs, tail
  leg(12,B+4,2.4,1,-14,coat,m2,hoof,th);leg(-15,B+3,-.5,0,-13,coat,m2,hoof,th);
  if(stag){c(-24,B-5,3,-28,B-8,2,coat,-7);c(-26,B-4,2.4,-29,B-3,1,'white',-7.4)}else for(let i=0;i<7;i++){const k=i/6,w=sw*2+(G0.k==='run'?-9:0);chain([[-23,B-5],[-29-k*3+w*.4,B-1+k*2],[-31-k*4+w,B+11*ls],[-28-k*5+w*1.4,B+(19+k*4)*ls]],[2.6,2.5,1.8,.3],mane,-9+k,{tex:(x,y)=>Math.sin(x*2/S)*.1})}
  // barrel
  c(-14,B,(stag?9.4:11)*1,12,B,(stag?9.4:10.6),coat,-6,{tex:hair});ball(-15,B-.6,stag?10:11.8,coat,-5.6,{tex:hair});ball(13,B+.4,stag?10:11.2,coat,-5.7,{tex:hair});c(-8,B+6,4,9,B+6.6,4.4,V?'purple':stag?'cream':coat,-5.2,{b:-.1,tex:hair});
  if(stag&&!V)for(let i=0;i<9;i++)dab(-18+i*2.4,B-5+hash(i,3)*6,1.4,1.4,'cream',4,-3);
  // neck and head
  const nod=(G0.k==='walk'?Math.sin(G0.p)*1.6:0)+(G0.rear?-3:0)+(G0.lunge?4:0),hx=29+(G0.lunge?4:0),hy=B-24*(chibi?.86:1)+nod+sw*.4;
  c(15,B-3,stag?7.6:9.6,hx-3,hy+3,(stag?4.8:5.6)*hs,coat,-4,{tex:hair});if(stag)for(let i=0;i<9;i++){const k=i/8;c(lerp(20,hx+1,k),lerp(B+4,hy+8,k),3.4,lerp(22,hx+2,k),lerp(B+11,hy+14,k),.4,V?'purple':'cream',-3+hash(i),{tex:hair})}
  const h=(x,y)=>[hx+x*hs,hy+y*hs],hc=(x0,y0,r0,x1,y1,r1,m,z,o)=>c(...h(x0,y0),r0*hs,...h(x1,y1),r1*hs,m,z,o);
  hc(0,0,5.6,6,3.4,4.6,coat,-3,{tex:hair});hc(5,3,4.5,13.4,8.4,stag?2.7:3.3,coat,-2.8,{tex:hair});hc(1,3,4,5,6.4,3.2,coat,-2.9,{b:-.06});hc(12.6,8.6,2.8,14,9.4,2.6,V?'purple':stag?'black':'rose',-2.2,{b:stag?0:-.24});dab(...h(14.6,8.4),1.3,1.3,'black',1);dab(...h(11.4,11),4,.7,'black',1);
  if(!stag&&!V&&(look.seed||0)%2)hc(5,-1,1.1,11,3.6,.9,'white',1,{b:.05});
  for(const[x,z]of[[-1.6,-5],[1.4,-2]]){hc(x,-4,1.9,x-(stag?3.4:.6),-10.4,.4,coat,z);hc(x+.2,-4.6,.8,x-(stag?2.4:.3),-8.4,.2,V?'voidlit':'rose',z+1.6,{b:-.1})}
  if(V){dab(...h(5.4,.6),3.2,2,'voidlit',4,71);dab(...h(5.8,.6),1.8,1,'voidlit',5,72)}else{dab(...h(5.2,.5),2.8,2.4,'black',0,71);dab(...h(4.8,-.1),1,.9,'white',5,72);dab(...h(5,-1.3),3.4,.7,coat,1,71)}
  if(!stag)for(let i=0;i<10;i++){const k=i/9,x=lerp(hx+1,10,k),y=lerp(hy-5,B-9,k),w=(G0.k==='run'?-6:0)+sw;c(x,y,2.8,x-6+w*.6,y+4,2.1,mane,-2.6+hash(i,2),{tex:(X,Y)=>Math.sin(Y*2/S)*.1});c(x-6+w*.6,y+4,2.1,x-7.4+w,y+9+hash(i)*3,.3,mane,-2.7+hash(i,2))}
  if(!stag)hc(1,-6,2.2,6,-2.4,.5,mane,1.4);
  if(stag){const n=T>0?5:4;for(const[k,z]of[[-1,-7],[1,2]]){const o=k<0?-3.6:.6;const am=V?'voidlit':T>1?'gold':'bone';chain([h(o,-4),h(o-6,-11),h(o-11,-19),h(o-9,-28),h(o-3,-34)],[1.8,1.6,1.4,1.1,.3].map(q=>q*hs),am,z,{tex:(x,y)=>Math.sin(y*1.7/S)*.1});for(const[x,y,X,Y]of[[-2,-7,5,-12],[-8.6,-16,-1,-23],[-10.6,-22,-18,-29],[-9.6,-26,-14,-36]].slice(0,n-1))chain([h(o+x,y),h(o+(x*.35+X*.65),(y*.6+Y*.4)),h(o+X,Y)],[1.2,.9,.25].map(q=>q*hs),am,z+.2)}}
  bit=tr(...h(11.6,8.4));if(!V||T){hc(10.2,3.6,.75,8.6,10.4,.75,'leather',2);hc(1.6,-5,.75,2.4,6.4,.75,'leather',2);hc(2.2,-1,.6,10,5.8,.6,'leather',2);const p=h(9,10);ball(p[0],p[1],1.3,'gold',3)}
  if(T>0||V&&look.barded){hc(1,-5.4,1.5,12,3.4,1.3,metal,1.8,{b:.05});poly([h(1,-3),h(5,-1),h(4,-9)],T>1?'ember':'gold',.8,3);for(let i=0;i<4;i++){const k=.2+i*.2;c(lerp(hx-2,16,k)-1,lerp(hy+0,B-6,k),4.6+k*3,lerp(hx-2,16,k)+3.4,lerp(hy+3,B-1,k),3.6+k*3,metal,-2.4-i*.2,{b:.02})}
   blob([[8,B-9],[20,B-7],[24.6,B+2],[22,B+16*ls],[13,B+18*ls],[6,B+13*ls]],cloth,(x,y)=>.58-(y/S-B)*.008+Math.sin(x*1/S+t*3)*.09,-1.9);poly([[22.4,B+13*ls],[13,B+16*ls],[6,B+11*ls],[6,B+14*ls],[13,B+19*ls],[22,B+16*ls]],trim,.66,-1.7);
   blob([[-8,B-9],[-18,B-11],[-27,B-4],[-28,B+12*ls],[-18,B+17*ls],[-8,B+14*ls]],cloth,(x,y)=>.54-(y/S-B)*.008+Math.sin(x*1/S+t*3)*.09,-1.9);poly([[-28,B+10*ls],[-18,B+15*ls],[-8,B+12*ls],[-8,B+15*ls],[-18,B+18.6*ls],[-28,B+13.6*ls]],trim,.62,-1.7);ball(-18,B+2,3.6,trim,2,{b:.05});ball(-18,B+2,2,T>1?'ember':cloth,4,{b:.08})}
  saddle(stag?.85:1);leg(14,B+4,0,1,-4,coat,m2,hoof,th);leg(-16,B+3,-2.9,0,-4.4,coat,m2,hoof,th*1.05)}
 else if(kind==='gryphon'){const fe=V?'purple':'white',f2=V?'voidlit':'cream',fl=G0.k==='run'||G0.k==='walk'?Math.sin(G0.p)*26:sw*13+(G0.rear?20:G0.lunge?-24:0);
  const wing=(z,x,far)=>{const A=(far?-122:-140)-fl*(far?.9:1),d=far?-.13:0,L=chibi?30:38,e=J(x,B-9,A,L*.52),w=J(e[0],e[1],A+34,L*.5);for(let i=0;i<9;i++){const k=i/8,q=J(w[0],w[1],A+22-i*13,L*(.82-k*.26));c(w[0],w[1],2,q[0],q[1],1.4,i%2?(V?'void':'hairwht'):fe,z-2-i*.12,{b:d-k*.05});c(lerp(w[0],q[0],.62),lerp(w[1],q[1],.62),1.9,q[0],q[1],1.1,V?'voidlit':T>0?'gold':'haircop',z-1.9-i*.12,{b:d})}for(let i=0;i<8;i++){const k=i/7,p=[lerp(w[0],x,k),lerp(w[1],B-8,k)],q=J(p[0],p[1],A-70+k*12,L*(.44+k*.06));c(p[0],p[1],2.6,q[0],q[1],1.4,i%2?fe:f2,z-1.4+k*.4,{b:d})}for(let i=0;i<9;i++){const k=i/8,p=k<.5?[lerp(w[0],e[0],k*2),lerp(w[1],e[1],k*2)]:[lerp(e[0],x,k*2-1),lerp(e[1],B-8,k*2-1)],q=J(p[0],p[1],A-60,L*.2);c(p[0],p[1],3,q[0],q[1],1.7,V?'void':coat,z+k*.4,{b:d+.05})}chain([[x,B-9],e,w],[4,3.2,2.2],V?'void':coat,z+1,{b:d+.06})};
  wing(-22,1,true);leg(12,B+4,2,1,-14,V?coat:'gold',null,claw,.7);leg(-15,B+3,-.6,0,-13,coat,coat,claw,.95);
  chain([[-22,B-2],[-32,B+2+sw],[-40,B-4+sw*3],[-46,B-12+sw*4]],[2.6,2,1.6,1.4],coat,-9,{tex:hair});for(let i=0;i<5;i++)c(-46,B-12+sw*4,2,-50-i,B-20+i*3+sw*4,.3,V?'voidlit':'hairbrn',-8.6);
  c(-14,B,10.4,10,B-1,10.4,coat,-6,{tex:hair});ball(-15,B-.6,11,coat,-5.6,{tex:hair});ball(13,B-1,11.2,fe,-5,{b:-.06});
  const hx=26+(G0.lunge?5:0),hy=B-20*(chibi?.86:1)+(G0.lunge?6:0)+sw*.5;c(14,B-4,9.6,hx-1,hy+2,6*hs,fe,-4,{b:-.04});for(let r=0;r<4;r++)for(let i=0;i<5;i++){const k=(r+.4)/4,x=lerp(hx+2,17,k)+(i-2)*2.6,y=lerp(hy+4,B+2,k)+Math.abs(i-2)*.3;c(x,y,2.6,x+1.4,y+5.4,.7,(i+r)%2?fe:f2,-3+r*-.2+i*.05,{b:.02})}
  const h=(x,y)=>[hx+x*hs,hy+y*hs],hc=(x0,y0,r0,x1,y1,r1,m,z,o)=>c(...h(x0,y0),r0*hs,...h(x1,y1),r1*hs,m,z,o);hc(0,0,6.6,4,1,5.6,fe,-2.6);for(let i=0;i<5;i++)hc(-1-i*.6,-4+i*1.6,1.9,-8-i*.7,-8+i*3.4,.4,i%2?f2:fe,-2.4-i*.1);for(const[x,z]of[[-1,-4],[2,-1]])hc(x,-5,1.6,x-3.4,-12,.3,coat,z);
  const bk=V?'voidlit':'gold';hc(7,.4,3.4,12.6,1.8,2.3,bk,-1.8,{b:.04});hc(12.6,1.8,2.3,14,6.6,.4,bk,-1.8,{same:1,b:.04});hc(7,3.8,2.2,11,5.2,1,bk,-2,{b:-.14});hc(6.4,-1.2,1.4,8.4,.4,1.2,V?'purple':'cream',-1);dab(...h(9.4,.6),1,.7,'black',0);
  dab(...h(4.6,-.9),2.6,2.4,V?'voidlit':'gold',4,71);if(!V)dab(...h(5,-.9),1.3,1.6,'black',0,72);dab(...h(4.4,-2.4),3.8,.9,'black',1,73);bit=tr(...h(6.4,4.4));hc(6.6,-3.4,.7,6.2,5,.7,'leather',1);
  if(T>0){blob([[8,B-8],[19,B-9],[24,B-1],[20,B+9],[11,B+9]],metal,(x,y)=>.64-(x/S-14)*.02,-1.6);c(10,B+6,.8,21,B+5,.8,trim,1);ball(17,B-1,2.6,T>1?'ember':cloth,3,{b:.1})}
  saddle(.9);leg(14,B+4,0,1,-4,V?coat:'gold',null,claw,.7);leg(-16,B+3,-2.9,0,-4.4,coat,coat,claw,1);wing(-3,-6,false)}
 else{ // dragon
  const be=V?'voidlit':'cream',mem=V?'purple':coat==='crimson'?'ember':coat==='teal'?'green':coat==='navy'?'blue':coat==='green'?'olive':'rose',ho=V?'voidlit':T>1?'gold':'bone',scl=(x,y)=>{const q=Math.floor(y/(1.9*S)),u=((x/(2.3*S)+(q&1)*.5)%1+1)%1,v=((y/(1.9*S))%1+1)%1;return v>.72&&Math.abs(u-.5)<.34?-.16:v<.3?.05:0},fl=G0.k==='run'||G0.k==='walk'?Math.sin(G0.p)*30:sw*15+(G0.rear?24:G0.lunge?-28:0);
  const wing=(z,x,far)=>{const d=far?-.15:0,L=chibi?33:44,A=(far?-146:-160)-fl,r=[x,B-9],e=J(...r,A,L*.55),w=J(...e,A+44,L*.52),tips=[0,1,2,3].map(i=>J(...w,A+18-i*31,L*(1.02-i*.1))),root=[x-13,B-4];
   const pts=[w,tips[0]];for(let i=0;i<3;i++){const m=[(tips[i][0]+tips[i+1][0])/2,(tips[i][1]+tips[i+1][1])/2];pts.push([lerp(m[0],w[0],.2),lerp(m[1],w[1],.2)],tips[i+1])}const m=[(tips[3][0]+root[0])/2,(tips[3][1]+root[1])/2];pts.push([lerp(m[0],e[0],.24),lerp(m[1],e[1],.24)],root,r,e);
   const wp=tr(...w);poly(pts,mem,(X,Y)=>{const an=Math.atan2(Y-wp[1],X-wp[0]),ds=Math.hypot(X-wp[0],Y-wp[1])/S;return(far?.36:.5)+Math.sin(an*11)*.13-ds*.003+(hash(X*1.4,Y*1.4)-.5)*.05},z-1);
   tips.forEach((q,i)=>c(...w,1.6,...q,.4,coat,z+.2-i*.05,{b:d}));c(...e,1.5,...root,.6,coat,z-.4,{b:d});chain([r,e,w],[4.4,3.2,2.2],coat,z+1,{b:d+.05,tex:scl});const k=J(...w,A-10,6);c(...w,1.6,...k,.2,ho,z+2,{b:d})};
  wing(-24,2,true);leg(9,B+5,1.6,1,-14,coat,coat,claw,.7);leg(-13,B+4,-.4,0,-13,coat,coat,claw,1.05);
  const w=sw*3;chain([[-18,B],[-32,B+7+w*.3],[-45,B+9+w*.6],[-56,B+3+w],[-63,B-6+w*1.5]],[8.4,5.8,4,2.6,1.2],coat,-8,{tex:scl});blob([[-61,B-4+w*1.4],[-68,B-8+w*1.5],[-70,B-18+w*1.7],[-62,B-13+w*1.6],[-57,B-15+w*1.5]],ho,.6,-7.5);for(let i=0;i<8;i++){const k=i/7,x=lerp(-20,-58,k),y=B-8+k*13-Math.max(0,k-.7)*26+w*k;poly([[x-2.4,y+3],[x+2.6,y+2.4],[x-2.6,y-4.4+k*2]],ho,.66,-7)}
  c(-14,B,10.6,9,B-1,11,coat,-6,{tex:scl});ball(11,B-1,11.6,coat,-5.7,{tex:scl});ball(-14,B,10.8,coat,-5.6,{tex:scl});for(let i=0;i<7;i++)c(-9+i*3.6,B+7.4-Math.max(0,i-3)*.9,3.2,-7.4+i*3.6,B+9-Math.max(0,i-3)*1,2.4,be,-4.6+i*.1,{b:-.05});
  const lg=G0.lunge?7:0,nk=chibi?.84:1,hx=29+lg,hy=B-27*nk+(G0.lunge?9:0)+sw*.8,N=[[13,B-4],[23+lg*.3,B-9*nk],[26+lg*.7,B-18*nk+(G0.lunge?4:0)],[hx-1,hy]];chain(N,[9.6,7,5.8*hs,5.4*hs],coat,-4,{tex:scl});for(let i=0;i<8;i++){const k=i/8,j=Math.min(2,k*3|0),q=k*3-j,x=lerp(N[j][0],N[j+1][0],q),y=lerp(N[j][1],N[j+1][1],q);c(x+4.6-k*1.4,y+3.4-k*1.4,3-k*.8,x+6.6-k*1.6,y+4.6-k*1.6,2.2-k*.5,be,-3.4+i*.05,{b:-.04});poly([[x-5.4+k,y-4.4],[x-1.4+k*.6,y-6.4+k*1],[x-7+k,y-10.4+k*2]],ho,.68,-4.4)}
  const h=(x,y)=>[hx+x*hs,hy+y*hs],hc=(x0,y0,r0,x1,y1,r1,m,z,o)=>c(...h(x0,y0),r0*hs,...h(x1,y1),r1*hs,m,z,o),open=G0.lunge||G0.k==='hit'?4.6:0;
  hc(0,0,5.8,6,1,5,coat,-3,{tex:scl});hc(6,1,4.8,15,3.6,3,coat,-2.8,{tex:scl});hc(3,4.4,3.4,13.4,6.6+open,1.9,coat,-3.2,{b:-.08});hc(3.4,5.6,2.4,12.6,7.8+open,1.2,be,-3.1,{b:-.06});if(open)hc(5,4.6,2.6,13,6+open*.5,1.6,'ember',-3.05,{b:.2});
  for(let i=0;i<4;i++){const p=h(7+i*2.2,5.3);poly([[p[0]-.9,p[1]],[p[0]+.9,p[1]],[p[0],p[1]+2.6]],'white',.8,2)}dab(...h(15.6,1.8),1.4,1,'black',0);hc(12.6,.4,1.6,14.8,.8,1.3,coat,-1.6,{b:.06});
  for(const[k,z]of[[0,-6],[1,1]])chain([h(-1+k*2,-4),h(-8+k*1.6,-8.6),h(-15+k*1.4,-9.4),h(-20+k,-6)],[2.3,1.8,1.2,.3].map(q=>q*hs),ho,z,{tex:(x,y)=>Math.sin(x*2/S)*.13});for(let i=0;i<3;i++)hc(-2-i*.8,1+i*2.2,1.3,-8-i*.4,1.4+i*3.4,.2,ho,-1.5);hc(3.6,-4.2,1.5,9,-2.4,1.1,coat,-1,{b:.12});
  dab(...h(6.2,-.8),3,1.9,V?'voidlit':'gold',4,71);dab(...h(6.6,-.8),.9,2,'black',0,72);dab(...h(5.8,-2),3.8,.8,'black',1,73);bit=tr(...h(9,5));hc(8.4,-1.6,.8,8.6,6,.8,'leather',1.4);
  if(T>0){hc(2,-5.4,1.6,11,-1,1.2,metal,1.6,{b:.05});blob([[7,B-10],[18,B-10],[22,B-3],[19,B+6],[10,B+6]],metal,(x,y)=>.64-(x/S-14)*.02,-1.6);c(9,B+4,.8,20,B+3.4,.8,trim,1);ball(16,B-3,2.8,T>1?'ember':cloth,3,{b:.1})}
  saddle(.9);leg(11,B+5,0,1,-4,coat,coat,claw,.72);leg(-14,B+4,-2.7,0,-4.4,coat,coat,claw,1.1);wing(-3,-7,false)}
 const s=tr(sadX,sadY-1);return{x:s[0],y:s[1],pitch:G0.pitch,bit}}
