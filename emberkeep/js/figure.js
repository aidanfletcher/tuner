// figure.js: jointed people. One rig feeds the large duel sprites and the small
// board sprites; only the proportions differ.
'use strict';
const PROP={
 big:{w:150,h:118,fx:66,fy:104,thigh:15,shin:15,torso:18,neck:3.2,head:7.4,arm:11,fore:10.5,sh:6.4,hipw:3.4,lr:4,ar:3.2,tr:6.6,wp:1},
 map:{w:52,h:46,fx:24,fy:40,thigh:3.7,shin:3.7,torso:7.2,neck:1.6,head:5.1,arm:4,fore:3.8,sh:3.1,hipw:1.6,lr:1.9,ar:1.6,tr:3.5,wp:.46},

 keep:{w:42,h:38,fx:19,fy:33,thigh:2.9,shin:2.9,torso:5.8,neck:1.2,head:4.2,arm:3.3,fore:3.1,sh:2.6,hipw:1.3,lr:1.6,ar:1.35,tr:2.9,wp:.38},
};
const J=(x,y,a,l)=>[x+Math.sin(a*D2R)*l,y+Math.cos(a*D2R)*l]; // 0 = down, + = forward
// poses: torso lean, head tilt, arms [upper, fore], legs [thigh, shin], weapon angle
const POSE={
 idle:{lean:5,af:[18,62],ab:[-14,40],lf:[13,-7],lb:[-13,-20],w:140,dy:1.5},
 idle2:{lean:7,af:[15,58],ab:[-12,44],lf:[14,-9],lb:[-14,-23],w:143,dy:2.4},
 run1:{lean:20,af:[-30,40],ab:[42,95],lf:[48,8],lb:[-34,-78],w:200,dy:0},
 run2:{lean:20,af:[10,70],ab:[10,70],lf:[12,-22],lb:[4,-60],w:170,dy:-1},
 run3:{lean:20,af:[40,98],ab:[-32,30],lf:[-34,-78],lb:[48,8],w:140,dy:0},
 run4:{lean:20,af:[10,70],ab:[8,60],lf:[4,-60],lb:[12,-22],w:160,dy:-1},
 wind:{lean:-14,af:[-128,-160],ab:[40,72],lf:[24,-6],lb:[-20,-34],w:225,dy:2},
 strike:{lean:32,af:[78,84],ab:[-46,-20],lf:[52,2],lb:[-44,-52],w:84,dy:5},
 after:{lean:34,af:[44,30],ab:[-40,-10],lf:[50,4],lb:[-42,-54],w:38,dy:6},
 thrust0:{lean:-10,af:[-50,62],ab:[20,80],lf:[22,-6],lb:[-20,-30],w:92,dy:3},
 thrust:{lean:34,af:[84,88],ab:[50,86],lf:[54,2],lb:[-46,-54],w:90,dy:6},
 draw0:{lean:-3,af:[86,90],ab:[60,96],lf:[20,-2],lb:[-20,-22],w:90,dy:2,bow:.2},
 draw1:{lean:-7,af:[88,90],ab:[-92,86],lf:[22,-2],lb:[-22,-24],w:90,dy:2,bow:1},
 loose:{lean:-3,af:[88,91],ab:[-104,-60],lf:[22,-2],lb:[-22,-24],w:90,dy:2,bow:0},
 cast0:{lean:-6,af:[30,120],ab:[24,110],lf:[14,-6],lb:[-14,-18],w:176,dy:1},
 cast:{lean:12,af:[104,112],ab:[70,100],lf:[34,0],lb:[-28,-36],w:150,dy:3},
 hit:{lean:-28,af:[34,80],ab:[-50,-10],lf:[30,14],lb:[-8,-34],w:120,dy:3,head:-14},
 guard:{lean:-4,af:[40,130],ab:[36,120],lf:[24,-8],lb:[-24,-38],w:178,dy:5},
 fall:{lean:-62,af:[-20,20],ab:[-100,-80],lf:[60,20],lb:[24,-40],w:60,dy:20,head:-20},
 dead:{lean:-86,af:[-60,-90],ab:[-100,-90],lf:[86,84],lb:[78,60],w:90,dy:27,head:-10},
 cheer:{lean:-4,af:[150,172],ab:[-20,30],lf:[10,-3],lb:[-10,-12],w:178,dy:0},
 work1:{lean:18,af:[-100,-150],ab:[-80,-140],lf:[24,-4],lb:[-18,-26],w:200,dy:1},
 work2:{lean:36,af:[50,56],ab:[44,50],lf:[28,-4],lb:[-24,-34],w:80,dy:3},
 climb1:{lean:4,af:[150,170],ab:[70,150],lf:[40,-30],lb:[4,-16],w:0,dy:0,nw:1},
 climb2:{lean:4,af:[70,150],ab:[150,170],lf:[4,-16],lb:[40,-30],w:0,dy:-1,nw:1},
 sit:{lean:4,af:[40,84],ab:[36,80],lf:[84,4],lb:[80,0],w:0,dy:12,nw:1},
 read:{lean:14,af:[30,104],ab:[26,98],lf:[6,-2],lb:[-6,-8],w:0,dy:0,nw:1},
};
const mixPose=(a,b,t)=>{const o={};for(const k of['lean','w','dy','head','bow'])o[k]=lerp(a[k]||0,b[k]||0,t);for(const k of['af','ab','lf','lb'])o[k]=[lerp(a[k][0],b[k][0],t),lerp(a[k][1],b[k][1],t)];o.nw=t<.5?a.nw:b.nw;return o};

function weapon(b,kind,x,y,ang,s,tier=0,o={}){
 const u=(d,side=0)=>{const a=ang*D2R,c=Math.sin(a),e=Math.cos(a);return[x+c*d+e*side,y+e*d-c*side]};
 const seg=(d0,d1,r0,r1,m,z,q)=>{const p=u(d0),e=u(d1);b.cap(p[0],p[1],r0,e[0],e[1],r1,m,z,q)};
 const pl=(list,m,sh,z)=>b.poly(list.map(p=>u(p[0]*s,p[1]*s)),m,sh,z);
 const metal=tier>2?'gold':tier>1?'frost':tier>0?'steel':'iron',Z=o.z??9,small=s<.7;
 const blade=o.void?'voidlit':metal,shaft=o.void?'void':'wood';
 if(kind==='sword'){const L=small?25:31+tier*2;pl([[4,-2],[L-5,-1.7],[L,0],[L-5,0],[4,0]],blade,.88,Z);pl([[4,0],[L-5,0],[L,0],[L-5,1.9],[4,2.1]],blade,.5,Z);seg(-5*s,3*s,1.1*s+.3,1.1*s+.3,'leather',Z);const p=u(3.4*s,-5*s),q=u(3.4*s,5*s);b.cap(...p,1.3*s+.2,...q,1.3*s+.2,'gold',Z+1);if(!small){const e=u(-6);b.ball(e[0],e[1],1.8,'gold',Z+1)}}
 else if(kind==='lance'){seg(-20*s,30*s,1.2*s+.25,1.2*s+.25,shaft,Z);pl([[28,-3.4],[45,0],[28,0]],blade,.9,Z+1);pl([[28,0],[45,0],[28,3.4]],blade,.45,Z+1);if(!small){seg(26,29,2.2,2.2,'gold',Z+2);if(tier>0)pl([[25,1],[24,8],[18,10],[20,5],[17,2]],'crimson',.55,Z)}}
 else if(kind==='axe'){const L=small?24:27;seg(-8*s,L*s,1.3*s+.25,1.3*s+.25,shaft,Z);pl([[L-9,1],[L-14,11],[L-6,13.5],[L+3,11],[L-1,1]],blade,(px,py)=>.62,Z+1);pl([[L-14,11],[L-6,13.5],[L+3,11],[L-5,15.5]],blade,.95,Z+1);if(tier>0||small)pl([[L-8,-1],[L-9,-7],[L-1,-6],[L-2,-1]],blade,.45,Z+1)}
 else if(kind==='hammer'){seg(-8*s,24*s,1.4*s+.25,1.4*s+.25,shaft,Z);pl([[19,-8],[29,-8],[29,8],[19,8]],blade,(px,py)=>.55,Z+1);pl([[19,-8],[29,-8],[29,-5],[19,-5]],'gold',.7,Z+2);pl([[19,5],[29,5],[29,8],[19,8]],'gold',.5,Z+2)}
 else if(kind==='staff'){seg(-22*s,26*s,1.2*s+.25,1.3*s+.25,shaft,Z);const e=u(30*s);if(!small){seg(24,28,2.6,2.2,'gold',Z+1);pl([[27,-5],[36,-4],[33,-2.5],[29,-2]],'gold',.7,Z+1);pl([[27,5],[36,4],[33,2.5],[29,2]],'gold',.4,Z+1)}b.ball(e[0],e[1],small?2.1:3.9,o.orb||'ember',Z+2,{b:.22})}
 else if(kind==='bow'){const d=o.bow||0,n=9,H=small?22:25,pts=[];for(let i=0;i<=n;i++){const t=i/n*2-1;pts.push([ -5*(t*t)*(1+d*.9)+3,t*H*(1-d*.12)])}for(let i=0;i<n;i++){const p=u(pts[i][0]*s,pts[i][1]*s),q=u(pts[i+1][0]*s,pts[i+1][1]*s);const th=(1.9-Math.abs(i-n/2+.5)*.18)*s+.3;b.cap(...p,th,...q,th,o.void?'voidlit':tier>1?'gold':'wood',Z,{same:i>0})}
  const a=u(pts[0][0]*s,pts[0][1]*s),c=u(pts[n][0]*s,pts[n][1]*s),m=o.pull||u(pts[0][0]*s-d*12*s,0);b.cap(...a,.5,...m,.5,'white',Z-1,{flat:0,b:.2});b.cap(...m,.5,...c,.5,'white',Z-1,{flat:0,b:.2,same:1});
  if(d>.15&&!small){const t=u(9);b.cap(...m,.7,...t,.7,'wood',Z+3);b.ball(t[0],t[1],1.6,'steel',Z+4,{b:.2})}}
 else if(kind==='claw'){for(const k of[-2.4,0,2.4])pl([[0,k-1],[11,k+2],[0,k+1]],'bone',.75,Z)}
}
const WEP={Duelist:'sword',Warden:'lance',Reaver:'axe',Ranger:'bow',Emberseer:'staff',Mender:'staff',Tinker:'hammer',Skyrider:'lance'};

// look: skin hair style cloth trim cls tier body void
function drawFigure(look,P,size,t=0){
 const K=PROP[size],big=size==='big',b=new Buf(K.w,K.h),s=big?1:size==='keep'?.36:.42,cls=look.cls,T=look.tier||0,V=look.void;
 const cloth=look.cloth||(V?'void':'blue'),trim=look.trim||(V?'voidlit':'gold'),skin=V?'void':look.skin,metal=look.metal||(T>1?'gold':T>0?'steel':'iron');
 const heavy=cls==='Warden'||look.heavy,robe=cls==='Emberseer'||cls==='Mender',bulk=(look.bulk||1)*(cls==='Reaver'?1.1:heavy?1.12:1);
 b.ox=K.fx;b.oy=K.fy;
 const leg=K.thigh+K.shin,hy=-leg*.985+(P.dy||0)*s,hx=0,ln=P.lean;
 const cx=hx+Math.sin(ln*D2R)*K.torso,cy=hy-Math.cos(ln*D2R)*K.torso;
 const hd=(ln*.35+(P.head||0)),nx=cx+Math.sin(hd*D2R)*(K.neck+K.head*.82)+.4*s,ny=cy-Math.cos(hd*D2R)*(K.neck+K.head*.82);
 const boots=look.boots||(V?'void':'leather'),pants=V?'void':look.pants||(heavy?metal:'black');
 const limbLeg=(a,z,side)=>{const x=hx+side*K.hipw*.5,k=J(x,hy,a[0],K.thigh),f=J(k[0],k[1],a[1],K.shin);
  b.cap(x,hy,K.lr*bulk,k[0],k[1],K.lr*.82*bulk,pants,z);b.cap(k[0],k[1],K.lr*.85*bulk,f[0],f[1]-K.lr*.5,K.lr*.66*bulk,heavy?metal:boots,z+.3);
  if(big&&(heavy||T>0))b.ell(k[0]+1,k[1],3.4,3.6,metal,z+3);
  b.cap(f[0],f[1]-K.lr*.55,K.lr*.72,f[0]+(big?4.4:1.5),f[1]-K.lr*.35,K.lr*.55,heavy?metal:boots,z+.6);if(big&&!heavy)b.cap(k[0]*.35+f[0]*.65-1,k[1]*.35+f[1]*.65,3.5,k[0]*.35+f[0]*.65+1.4,k[1]*.35+f[1]*.65,3.5,trim==='gold'?'leather':trim,z+1.2,{b:.1})};
 const sx=cx-Math.sin(ln*D2R)*K.sh*.35,sy=cy+Math.cos(ln*D2R)*K.sh*.42;
 const arm=(a,z,back)=>{const x=sx+(back?-1:1)*K.sh*.32*(big?1:.8),e=J(x,sy,a[0],K.arm),h=J(e[0],e[1],a[1],K.fore);
  const sl=heavy?metal:cls==='Reaver'&&!V?skin:cloth;b.cap(x,sy,K.ar*1.12*bulk,e[0],e[1],K.ar*bulk,sl,z);
  b.cap(e[0],e[1],K.ar*.95*bulk,h[0],h[1],K.ar*.8*bulk,V?'void':heavy?metal:robe?cloth:look.glove||'leather',z+.4,robe?{b:-.05}:{});
  if(robe&&big)b.cap(e[0]*.5+h[0]*.5,e[1]*.5+h[1]*.5,3.6,h[0],h[1]+1,4.6,cloth,z+.5,{b:-.04});
  b.ball(h[0],h[1],K.ar*(big?.86:.95),V?'voidlit':heavy?metal:skin,z+1.2);return[h,x,e]};
 // cape and wings go behind
 const cape=look.cape;
 if(cape){const sw=Math.sin(t*TAU)*3*s,bk=-(8+ln*.38)*s,L=(big?35:13);const pts=[[cx-4*s,cy+1*s],[cx+3*s,cy+1*s],[hx-1*s,hy],[hx-3*s+bk*.4,hy+L*.36],[hx+bk*1.5-4*s+sw,cy+L+6*s],[hx+bk*2.1-9*s+sw*1.4,cy+L+2*s],[cx+bk*1.1-7*s,cy+L*.4]];
  b.poly(pts,cape,(x,y)=>.5+Math.sin((x*.55+y*.12)/s+t*3)*.17-(y-cy)*.004/s,-14);if(V){for(let i=0;i<5;i++)b.ball(hx+bk*1.9+i*4*s+sw,cy+L+(3+hash(i,2)*5)*s,1.6*s+.3,cape,-14)}}
 if(cls==='Skyrider'){const fl=(P.wing??Math.sin(t*TAU))*8;for(const[k,z,m]of[[-1,-13,-.12],[1,-11,0]]){const X=cx-3*s,Y=cy+5*s,L=big?33:15,a=(k<0?-150:-126)+fl;for(let i=0;i<6;i++){const q=J(X,Y,a+i*13,L*(1-i*.105));b.cap(X,Y,2.4*s+.2,q[0],q[1],1.3*s+.25,i<2?'white':T>0?'gold':'frost',z-i*.4,{b:m-i*.02})}}}
 const quiver=cls==='Ranger';if(quiver&&big){b.cap(cx-8,cy+2,3,cx-3,cy+17,2.6,'leather',-9);for(let i=0;i<3;i++)b.cap(cx-9-i*1.4,cy-1+i,.8,cx-10.5-i*1.6,cy-5+i,1.4,['red','white','red'][i],-8)}
 limbLeg(P.lb,-6,-1);const back=arm(P.ab,-7,true);
 limbLeg(P.lf,1,1);
 // torso
 const M=heavy?metal:cloth;b.cap(hx,hy-1*s,K.tr*.72*bulk,cx,cy+K.tr*.55,K.tr*.93*bulk,M,3,{tex:big&&!heavy?(x,y)=>Math.sin(x*.9+y*.35)*.04:null});
 if(big){ // garment detail
  if(robe){b.poly([[hx-6.5,hy-3],[hx+6.5,hy-3],[hx+10+ln*.08,hy+22],[hx+2,hy+25],[hx-10-ln*.12,hy+21]],cloth,(x,y)=>.52-(x-hx)*.026+Math.sin(x*1.1+t*2)*.1,7);b.poly([[hx-1.5,hy-3],[hx+3,hy-3],[hx+5,hy+23],[hx,hy+24]],trim,(x)=>.66-(x-hx)*.05,8);b.poly([[hx-9.6,hy+18],[hx+9.6,hy+19],[hx+10,hy+22],[hx+2,hy+25],[hx-10,hy+21]],trim,.5,8.5)}
  else{b.poly([[hx-6.6*bulk,hy-3],[hx+6.6*bulk,hy-3],[hx+7.6*bulk,hy+8],[hx+1,hy+11],[hx-7.6*bulk,hy+8]],heavy?cloth:M,(x,y)=>.5-(x-hx)*.028+Math.sin(x*1.4)*.06,6);b.poly([[hx-7.4*bulk,hy+7],[hx+7.4*bulk,hy+7],[hx+7.6*bulk,hy+8.6],[hx+1,hy+11.6],[hx-7.6*bulk,hy+8.6]],trim,.58,6.6)}
  b.cap(hx-5.4*bulk,hy-3.4,1.7,hx+5.4*bulk,hy-3.4,1.7,'leather',8);b.ball(hx+2,hy-3.4,2.1,'gold',9,{b:.1});
  const mx=(cx+hx)/2,my=(cy+hy)/2;
  if(heavy){b.ell(mx+2,my-2,6.4*bulk,8,metal,8,{b:.07});b.cap(mx+3,my-8,.7,mx+2.4,my+5,.7,'gold',11)}
  else if(cls==='Duelist'||cls==='Skyrider'){b.poly([[cx-5,cy+4],[cx+5,cy+3],[hx+4,hy-6],[hx-1,hy-6]],trim==='gold'?'white':trim,(x,y)=>.68-(x-mx)*.05,8);for(let i=0;i<3;i++)b.px(lerp(cx,hx,.35+i*.2)+2.5,lerp(cy,hy,.35+i*.2),'gold',4,60)}
  else if(cls==='Reaver'){b.cap(cx-6,cy+4,1.7,hx+5,hy-5,1.7,'leather',10);b.ball(mx,my,2.4,'gold',11,{b:.1});b.ell(cx-2,cy+3.5,8,4,'haircop',9,{tex:(x,y)=>(hash(x|0,y|0)-.5)*.3})}
  else if(cls==='Ranger'){b.cap(cx-6,cy+4,1.2,hx+5,hy-5,1.2,'leather',10);b.poly([[cx-6.5,cy+1],[cx+6,cy+1],[cx+5,cy+6],[cx-1,cy+9],[cx-7,cy+6]],trim==='gold'?'olive':trim,(x,y)=>.6-(x-cx)*.03,10)}
  else if(cls==='Tinker'){b.poly([[cx-3,cy+5],[cx+5,cy+4],[hx+6,hy+7],[hx-3,hy+8]],'leather',(x)=>.6-(x-mx)*.04,8.2);b.px(mx+3,my,'gold',5,60);b.px(mx+3,my+5,'gold',4,60)}
  if(robe)b.poly([[cx-7,cy+2],[cx+6,cy+1],[cx+7,cy+5],[cx+2,cy+9],[cx-7,cy+6]],trim,(x,y)=>.62-(x-cx)*.03,10);
 }else{b.cap(hx-K.tr*.6,hy-.6,.8,hx+K.tr*.6,hy-.6,.8,trim==='gold'?'gold':trim,9);if(robe)b.poly([[hx-3.6,hy-1],[hx+3.6,hy-1],[hx+4.8,hy+6],[hx-4.8,hy+6]],cloth,(x)=>.52-(x-hx)*.05,8);if(heavy)b.ball((cx+hx)/2+.6,(cy+hy)/2,2.4,metal,7,{b:.12})}
 // head
 const R=K.head,hr=look.hair,st=look.style||0;b.cap(cx,cy+1*s,R*.4,nx,ny,R*.36,skin,3.5);
 if(V){b.ell(nx,ny,R*.95,R*1.06,'void',12);
  b.cap(nx-R*.55,ny-R*.35,R*.72,nx+R*.2,ny-R*.62,R*.62,look.hood||'void',15);b.cap(nx-R*.6,ny-R*.3,R*.62,nx-R*.3,ny+R*.9,R*.45,look.hood||'void',14);
  const ey=ny+R*.12,ex=nx+R*.28;if(big){for(const q of[0,4]){b.px(ex+q-1,ey-1,'voidlit',3,90);b.px(ex+q,ey-1,'voidlit',4,90);b.px(ex+q,ey,'voidlit',5,90);b.px(ex+q+1,ey,'voidlit',5,90);b.px(ex+q+1,ey+1,'voidlit',3,90)}}else{b.px(ex-.6,ey,'voidlit',5,90);b.px(ex+.4,ey,'voidlit',4,90);b.px(ex+2.4,ey,'voidlit',5,90)}
  if(look.horns){for(const k of[-1,1]){const X=nx+k*R*.7,Y=ny-R*.8;b.cap(X,Y,1.9*s+.4,X+k*5*s,Y-6*s,1.4*s+.3,'bone',k>0?16:10);b.cap(X+k*5*s,Y-6*s,1.4*s+.3,X+k*3*s,Y-13*s,.6*s+.3,'bone',k>0?16:10)}}
  if(look.crown)for(let i=0;i<5;i++)b.poly([[nx-R+i*R*.45,ny-R*.8],[nx-R+i*R*.45+R*.4,ny-R*.8],[nx-R+i*R*.45+R*.2,ny-R*1.8-(i===2?R*.6:0)]],'gold',.7-i*.08,18)}
 else{
  b.ell(nx,ny,R*.88,R,skin,12);b.ell(nx+R*.2,ny+R*.42,R*.62,R*.56,skin,12.1,{same:1});
  if(big){b.px(nx+R*.95,ny+1,skin,4,60);const ey=ny+.6;for(const e of[nx+1.6,nx+5.2]){b.px(e,ey-1,'black',0,90);b.px(e,ey,look.eye||'navy',2,90);b.px(e,ey+1,look.eye||'navy',3,90)}b.px(nx+.6,ey-1,'black',1,90);b.px(nx+2.6,ey,'white',5,90);b.px(nx+.8,ey-3,hr,1,90);b.px(nx+1.8,ey-3,hr,1,90);b.px(nx+5.2,ey-3,hr,1,90);b.px(nx+4,ny+4.4,skin,1,90);b.px(nx+3,ny+4.4,skin,1,90)}
  else{b.px(nx+1,ny+.4,'black',0,90);b.px(nx+1,ny+1.4,'black',1,90);b.px(nx+3.4,ny+.4,'black',0,90);b.px(nx+3.4,ny+1.4,'black',1,90)}
  const helm=(cls==='Warden'||look.helm)&&T>0,hood=cls==='Ranger'&&T>0,z=15;
  if(helm){b.ell(nx-R*.12,ny-R*.38,R*1.12,R*.86,metal,z,{b:.05});b.cap(nx-R*.7,ny,R*.5,nx-R*.5,ny+R*.55,R*.42,metal,z-.5);b.cap(nx-R*.9,ny-R*.3,.7*s+.3,nx+R*.95,ny-R*.18,.7*s+.3,'gold',z+3);if(big)b.cap(nx-R*.1,ny-R*1.2,1.7,nx-R*1.6,ny-R*.9,2.7,cloth,z+1);else b.cap(nx,ny-R*1.1,1,nx-R*1.1,ny-R*1.1,1.4,cloth,z+1)}
  else if(hood){b.cap(nx-R*.55,ny-R*.4,R*.74,nx+R*.18,ny-R*.62,R*.62,cloth,z);b.cap(nx-R*.65,ny-R*.2,R*.6,nx-R*.35,ny+R*.8,R*.5,cloth,z-.6)}
  else if(hr){ // hair: scalp cap plus style
   if(st!==7){b.ell(nx-R*.26,ny-R*.42,R*.96,R*.74,hr,z);b.cap(nx-R*.66,ny-R*.2,R*.42,nx-R*.62,ny+R*.2,R*.34,hr,z-.6)}
   const lock=(x0,y0,r0,x1,y1,r1,dz=1)=>b.cap(nx+x0*R,ny+y0*R,r0*R,nx+x1*R,ny+y1*R,r1*R,hr,z+dz);
   const sw=Math.sin(t*TAU)*.12;
   if(st===0){lock(-.1,-.9,.34,.75,-.62,.2);lock(.2,-.8,.3,.9,-.3,.12)}               // short, swept
   if(st===1){lock(-.8,0,.46,-1-sw,1.5,.36,-4);lock(-.5,.2,.4,-.75-sw,1.9,.28,-5);lock(0,-.85,.34,.82,-.42,.16)} // long
   if(st===2){lock(-.9,-.5,.34,-1.6-sw,.1,.34,-2);lock(-1.6-sw,.1,.34,-1.5-sw*2,1.4,.12,-2);lock(0,-.85,.3,.8,-.5,.14)} // ponytail
   if(st===3){for(let i=0;i<5;i++){const a=(-160+i*34)*D2R;lock(Math.cos(a)*.6-.15,Math.sin(a)*.6-.2,.34,Math.cos(a)*1.25-.25,Math.sin(a)*1.3-.25,.1)}}  // spiky
   if(st===4){lock(-.3,-1.15,.42,-.35,-1.3,.4,-1);lock(-.05,-.85,.3,.78,-.5,.14)}      // bun
   if(st===5){for(let i=0;i<7;i++){const a=(-190+i*31)*D2R;b.ball(nx-R*.2+Math.cos(a)*R*.88,ny-R*.25+Math.sin(a)*R*.85,R*.42,hr,z+hash(i)*1)}} // curls
   if(st===6){lock(-.72,0,.44,-.7,.85,.4,-1);lock(-.3,-.8,.4,.86,-.5,.24);lock(.72,-.4,.18,.8,.35,.14,0)} // bob
   if(st===7){b.ell(nx-R*.2,ny-R*.5,R*.9,R*.62,hr,z,{b:-.1})}                          // shaved
   if(look.beard){b.cap(nx-R*.35,ny+R*.55,R*.36,nx+R*.45,ny+R*.8,R*.36,hr,13);b.cap(nx+R*.15,ny+R*.9,R*.32,nx+R*.2,ny+R*1.3,R*.16,hr,13.3)}
   if(cls==='Tinker'){b.cap(nx-R*.8,ny-R*.55,R*.13+.2,nx+R*.8,ny-R*.62,R*.13+.2,'leather',z+3);b.ball(nx+R*.25,ny-R*.68,R*.3,'gold',z+4);b.ball(nx+R*.25,ny-R*.68,R*.18,'frost',z+6,{b:.2})}
   if(cls==='Emberseer'&&T>0){b.ell(nx-R*.1,ny-R*.62,R*1.5,R*.3,cloth,z+2);b.cap(nx-R*.1,ny-R*.8,R*.8,nx-R*.8-sw,ny-R*2.3,R*.14,cloth,z+1.8);b.cap(nx-R*.95,ny-R*.85,.9*s+.2,nx+R*.65,ny-R*.85,.9*s+.2,trim,z+4)}
   if(cls==='Mender'&&T>0)b.cap(nx-R*.8,ny-R*.6,.8*s+.25,nx+R*.8,ny-R*.66,.8*s+.25,'gold',z+3,{b:.15});
  }
  if(look.scarf)b.cap(cx-4*s,cy,2.6*s+.3,cx+4*s,cy+.5*s,2.6*s+.3,look.scarf,13)
 }
 // front arm and weapon
 const wk=look.weapon||WEP[cls];const front=arm(P.af,big?16:14,false),H=front[0];
 if(big&&(heavy||T>0||cls==='Reaver')){b.ell(front[1]+.6,sy-.8,5*bulk,4.4*bulk,heavy||T>0?metal:'leather',21,{b:.05});if(T>0)b.cap(front[1]-3.6,sy+2,.7,front[1]+4.4,sy+2,.7,'gold',24)}
 else if(!big&&(heavy||T>0))b.ball(front[1]+.2,sy-.2,2,metal,17,{b:.08});
 if(!P.nw&&wk){const wz=big?14.5:13;weapon(b,wk,H[0],H[1],P.w,K.wp,look.wt||T,{z:wz,bow:P.bow,void:V,orb:look.orb||(cls==='Mender'?'frost':V?'voidlit':'ember'),pull:wk==='bow'&&P.bow>.5?back[0]:null});
  if(heavy&&big&&!V){b.ell(back[0][0]+7,back[0][1]+1,7.5,11,cloth,19,{b:.02});b.ell(back[0][0]+7,back[0][1]+1,5,8,metal,21,{b:.08});b.ball(back[0][0]+7.4,back[0][1]+1,2,'gold',25)}}
 if(P.tool){const q=P.tool==='pick';weapon(b,q?'axe':'hammer',H[0],H[1],P.w,K.wp*.9,0,{z:16})}
 if(P.book)b.poly([[H[0]-2,H[1]-3],[H[0]+2,H[1]-2],[H[0]+1,H[1]+1],[H[0]-2,H[1]]],'red',.6,30);
 return b.out({rim:big?(V?'#b070ff':'#ffb070'):null});
}
// Hush creatures
function drawHound(size,t,pose='idle'){const S=size==='big'?1:.46,w=size==='big'?150:52,h=size==='big'?118:46,b=new Buf(w,h);b.ox=size==='big'?66:24;b.oy=size==='big'?104:40;
 const L=pose==='strike'?16:0,lift=pose==='strike'?10:0,sw=Math.sin(t*TAU),c=(x0,y0,r0,x1,y1,r1,m,z,o)=>b.cap(x0*S,y0*S,r0*S+.25,x1*S,y1*S,r1*S+.25,m,z,o);
 const run=pose==='run'||pose==='strike',a=run?14:4;for(const[k,z,q]of[[-1,-5,1],[1,2,-1]]){c(-17,-21,6,-20+q*sw*a,-10,4,'void',z);c(-20+q*sw*a,-10,3.4,-17+q*sw*a*1.4,0-lift*.3,2.6,'void',z);c(13+L*.4,-24-lift,5,14+q*-sw*a+L,-11-lift,3.4,'void',z);c(14+q*-sw*a+L,-11-lift,3,17-q*sw*a*1.4+L,0-lift,2.4,'void',z)}
 c(-17,-25,8.4,12+L*.5,-29-lift*.7,10,'void',1,{b:.05});for(let i=0;i<8;i++){const x=-20+i*5.4;c(x,-31-lift*.1*i,3.4,x-6,-41-hash(i)*7+sw*2,.6,i%2?'purple':'voidlit',2,{b:-.12})}
 c(-22,-27,4,-36,-32+sw*4,1,'purple',0);c(15+L*.6,-32-lift,7.4,23+L,-36-lift,7,'void',4,{b:.06});c(25+L,-35-lift,6,36+L,-32-lift,3.6,'void',5,{b:.1});c(25+L,-30-lift,4,34+L,pose==='strike'?-22-lift:-28-lift,2.4,'void',4);
 c(20+L,-41-lift,2.6,15+L,-51-lift,.8,'purple',3);c(24+L,-41-lift,2.6,21+L,-52-lift,.8,'purple',6);
 b.px((27+L)*S,(-37-lift)*S,'voidlit',5,90);b.px((28+L)*S,(-37-lift)*S,'voidlit',5,90);if(S===1){b.px(29,-38-lift+(-0),'voidlit',4,90);for(let i=0;i<4;i++)b.poly([[27+L+i*3,-30.5-lift],[29+L+i*3,-30.5-lift],[28+L+i*3,-27-lift]],'bone',.8,40)}
 return b.out({rim:S===1?'#b070ff':null})}
function drawMoth(size,t,pose='idle'){const S=size==='big'?1:.46,w=size==='big'?150:52,h=size==='big'?118:46,b=new Buf(w,h);b.ox=size==='big'?66:24;b.oy=size==='big'?104:40;const fl=Math.sin(t*TAU),L=pose==='strike'?14:0,Y=-46+fl*3+(pose==='strike'?12:0);
 const P=l=>l.map(p=>[(p[0]+L)*S,(p[1]+Y)*S]),sh=(k)=>(x,y)=>{const u=x/S-L,v=y/S-Y,d=Math.hypot(u+18*k,v+12);return d<4?.95:d<6.5?.2:.5+Math.sin(u*.7+v*.5)*.13};
 const f=fl*9;b.poly(P([[2,-4],[-14,-34-f],[-34,-38-f],[-40,-22-f*.6],[-30,-6],[-10,4]]),'purple',sh(1),-6);b.poly(P([[0,0],[-28,0],[-36,14+f*.4],[-24,26+f*.3],[-8,12]]),'voidlit',(x,y)=>.42+Math.sin(x/S*.8)*.12,-7);
 b.poly(P([[6,-4],[18,-32-f],[34,-36-f],[36,-20-f*.6],[24,-4],[10,4]]),'purple',(x,y)=>{const u=x/S-L,v=y/S-Y,d=Math.hypot(u-24,v+20);return d<4?.95:d<6.5?.2:.4+Math.sin(u*.7+v*.5)*.12},-5);
 const c=(x0,y0,r0,x1,y1,r1,m,z,o)=>b.cap((x0+L)*S,(y0+Y)*S,r0*S+.25,(x1+L)*S,(y1+Y)*S,r1*S+.25,m,z,o);
 c(2,0,6.5,-4,18,3,'void',2,{b:.1,tex:(x,y)=>Math.sin(y/S*1.3)*.13});c(4,-3,7,5,-3,7,'white',4,{b:-.22,tex:(x,y)=>(hash(x|0,y|0)-.5)*.3});c(9,-11,5.6,10,-11,5.6,'void',6,{b:.08});c(10,-16,1,18,-27,.6,'bone',7);c(8,-16,1,8,-28,.6,'bone',5);for(let i=0;i<3;i++)c(6+i*2,4+i*2,1.1,14+i*3,12+i*2,.6,'void',3);
 b.px((12+L)*S,(-12+Y)*S,'voidlit',5,90);b.px((13+L)*S,(-11+Y)*S,'voidlit',5,90);if(S===1)b.px(14,-13+Y,'voidlit',4,90);return b.out({rim:S===1?'#b070ff':null})}
function sprite(look,pose,size,t=0){ // cached lookup; pose is a POSE name
 const q=Math.round(t*8)%8/8,k='~'+size+(look.id||JSON.stringify(look))+pose+q;
 return once(k,()=>{if(look.rig==='hound')return drawHound(size,q,/run|strike|thrust|cast$/.test(pose)?(pose.startsWith('run')?'run':'strike'):'idle');if(look.rig==='moth')return drawMoth(size,q,/strike|thrust|cast$/.test(pose)?'strike':'idle');
  const P=pose==='idle'?mixPose(POSE.idle,POSE.idle2,.5+.5*Math.sin(q*TAU)):{...POSE[pose]};if(pose==='mine1'||pose==='mine2'){Object.assign(P,POSE[pose==='mine1'?'work1':'work2'],{nw:1,tool:'pick'})}if(pose==='build1'||pose==='build2'){Object.assign(P,POSE[pose==='build1'?'work1':'work2'],{nw:1,tool:'hammer'})}if(pose==='read')P.book=1;if(pose.startsWith('walk')){const m=mixPose(POSE['run'+pose[4]],POSE.idle,.5);Object.assign(P,m,{lean:7,nw:1,dy:0})}if(pose==='stand')Object.assign(P,POSE.idle,{nw:1,af:[6,14],ab:[-8,4],lean:2,dy:.5});
  return drawFigure(look,P,size,q)})}
