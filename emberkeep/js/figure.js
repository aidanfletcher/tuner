// figure.js: jointed people. Every size is drawn from the same parts in the same
// units, so a small board figure carries the same clothes and gear as the tall
// one in the close-ups. Mounts are in mounts.js.
'use strict';
const PROP={ // lengths in units of the tall figure; f is the size those units are drawn at, mt the size of a mount
 big:{f:1,thigh:15.5,shin:15.5,torso:18.5,neck:3,head:6.7,arm:11,fore:10.5,sh:6.4,hipw:3.4,lr:3.9,ar:3,tr:6.3,wp:1,mt:1},
 map:{f:.69,thigh:6,shin:5.7,torso:10.8,neck:1.7,head:6.9,arm:6.3,fore:5.9,sh:4.8,hipw:2.8,lr:2.8,ar:2.4,tr:5.3,wp:.7,mt:.62},
 keep:{f:.56,thigh:5.4,shin:5.3,torso:10.4,neck:1.8,head:7,arm:6,fore:5.6,sh:4.7,hipw:2.6,lr:2.8,ar:2.4,tr:5.2,wp:.68,mt:0},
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
 sit:{lean:4,af:[40,84],ab:[36,80],lf:[84,4],lb:[80,0],w:0,dy:12,nw:1},
 read:{lean:14,af:[30,104],ab:[26,98],lf:[6,-2],lb:[-6,-8],w:0,dy:0,nw:1},
};
const mixPose=(a,b,t)=>{const o={};for(const k of['lean','w','dy','head','bow'])o[k]=lerp(a[k]||0,b[k]||0,t);for(const k of['af','ab','lf','lb'])o[k]=[lerp(a[k][0],b[k][0],t),lerp(a[k][1],b[k][1],t)];o.nw=t<.5?a.nw:b.nw;return o};


function weapon(b,kind,x,y,ang,s,tier=0,o={}){
 const c=Math.sin(ang*D2R),e=Math.cos(ang*D2R),u=(d,side=0)=>[x+c*d+e*side,y+e*d-c*side];
 const seg=(d0,d1,r0,r1,m,z,q,a=0,a1=a)=>{const p=u(d0*s,a*s),e=u(d1*s,a1*s);b.cap(p[0],p[1],r0*s,e[0],e[1],r1*s,m,z,q)};
 const pl=(list,m,sh,z,q)=>b.poly(list.map(p=>u(p[0]*s,p[1]*s)),m,sh,z,q),dot=(d,a,r,m,z,q)=>{const p=u(d*s,a*s);b.ball(p[0],p[1],r*s,m,z,q)};
 const metal=tier>2?'gold':tier>1?'frost':tier>0?'steel':'iron',Z=o.z??9,blade=o.void?'voidlit':metal,shaft=o.void?'void':tier>1?'purple':'wood',fit=o.void?'purple':tier>0?'gold':'copper';
 if(kind==='sword'){const L=30+tier*2.4,w=2.3+tier*.15;pl([[4,-w],[L-6,-w*.86],[L,0],[4,0]],blade,.93,Z);pl([[4,0],[L,0],[L-6,w*.86],[4,w]],blade,.52,Z,{same:1});pl([[5,-.5],[L-9,-.35],[L-9,.35],[5,.5]],blade,.3,Z+.2,{same:1});
  seg(-5.4,2.6,1.25,1.25,'leather',Z,{tex:(X,Y)=>Math.sin((X+Y)*4)*.2});seg(3.2,4.4,1.3,.9,fit,Z+1,0,0,-6);seg(3.2,4.4,1.3,.9,fit,Z+1,0,0,6);dot(3.4,0,1.9,tier>0?'red':fit,Z+2,{b:.1});dot(-6.4,0,1.9,fit,Z+1);if(tier>1)dot(L-3,0,2.4,blade,Z-1,{b:.3})}
 else if(kind==='lance'){const k=o.long?1.28:1;seg(-22*k,30*k,1.35,1.25,shaft,Z,{tex:(X,Y)=>Math.sin((X-Y)*1.2)*.05});pl([[29*k,-3.6],[33*k,-3.9],[47*k,0],[29*k,0]],blade,.95,Z+1);pl([[29*k,0],[47*k,0],[33*k,3.9],[29*k,3.6]],blade,.45,Z+1,{same:1});seg(26*k,29.5*k,2.1,2.5,fit,Z+2);seg(-23*k,-21*k,1.9,1.6,fit,Z+1);seg(-4,4,1.7,1.7,'leather',Z+.5,{tex:(X,Y)=>Math.sin((X+Y)*4)*.2});
  if(o.long){pl([[5,-1.4],[7,-4.6],[10,-3.6],[13,-1.2]],fit,.8,Z+1.5);pl([[5,1.4],[7,4.6],[10,3.6],[13,1.2]],fit,.45,Z+1.5)}
  if(tier>0||o.pennon){const m=o.pennon||'crimson';pl([[26*k,1.2],[25*k,9],[19*k,13],[20.5*k,8.5],[15*k,8],[18*k,4.5],[16*k,1.2]],m,(X,Y)=>.55+Math.sin(X*.8+Y*.6)*.16,Z-.5)}}
 else if(kind==='axe'){const L=27;seg(-9,L,1.45,1.35,shaft,Z);seg(-10,-8,2,1.7,fit,Z+1);seg(-3,3,1.8,1.8,'leather',Z+.4,{tex:(X,Y)=>Math.sin((X+Y)*4)*.2});
  pl([[L-10,1],[L-13,6],[L-16.5,11.5],[L-6,14.6],[L+4,11.5],[L,6],[L-1.5,1]],blade,.52,Z+1);pl([[L-16.5,11.5],[L-6,14.6],[L+4,11.5],[L+2,9.8],[L-6,12],[L-14.6,9.6]],blade,.97,Z+1.5);seg(L-9,L-2.6,.7,.7,fit,Z+2,0,4.2,4.2);
  if(tier>0)pl([[L-9,-1],[L-12,-6],[L-13,-9.6],[L-5.5,-11.4],[L+1.5,-9.6],[L-1,-5],[L-2,-1]],blade,.42,Z+1);else pl([[L-7.5,-1],[L-5.5,-7.5],[L-3.6,-1]],blade,.5,Z+1);seg(L-10,L-1,2.4,2.4,fit,Z+2);pl([[L,-1.3],[L+6,0],[L,1.3]],blade,.8,Z+1)}
 else if(kind==='hammer'){seg(-9,22,1.5,1.4,shaft,Z);seg(-10,-8.4,2,1.8,fit,Z+1);seg(-3,3,1.8,1.8,'leather',Z+.4,{tex:(X,Y)=>Math.sin((X+Y)*4)*.2});pl([[18,-8.5],[29,-8.5],[29,8.5],[18,8.5]],blade,(X,Y)=>.56,Z+1);pl([[27.4,-8.5],[29,-8.5],[29,8.5],[27.4,8.5]],blade,.9,Z+1.2,{same:1});pl([[17,-10],[30,-10],[30,-6.4],[17,-6.4]],fit,.78,Z+2);pl([[17,6.4],[30,6.4],[30,10],[17,10]],fit,.5,Z+2);dot(23.5,0,2.7,o.void?'voidlit':tier>0?'ember':'copper',Z+3,{b:.12});if(tier>0)for(const a of[-3.6,3.6])seg(20,27,.6,.6,fit,Z+2.4,0,a,a)}
 else if(kind==='pick'){seg(-9,22,1.5,1.35,'wood',Z);seg(20,17,1.9,.4,'steel',Z+1,0,0,12);seg(20,17,1.9,.6,'steel',Z+1,0,0,-11);seg(18.5,21.5,2.3,2.3,'iron',Z+2)}
 else if(kind==='staff'){seg(-24,25,1.25,1.35,shaft,Z,{tex:(X,Y)=>Math.sin((X-Y)*1.1)*.07});seg(-25,-22.6,1.9,1.6,fit,Z+1);seg(22,27,2.8,1.8,fit,Z+1);for(const k of[-1,1]){for(let i=0;i<6;i++){const a=(i/5*150-20)*D2R,n=((i+1)/5*150-20)*D2R;if(i<5)seg(32-Math.cos(a)*6.4,32-Math.cos(n)*6.4,1.05,.85,fit,Z+(k>0?.5:1.2),{same:i>0},k*Math.sin(a)*6.4,k*Math.sin(n)*6.4)}}dot(32,0,3.9,o.orb||'ember',Z+2,{b:.2});dot(33,-1.1,1.3,'white',Z+4,{b:.3});if(tier>1)for(const a of[-1,1])dot(26,a*7.4,1.3,o.orb||'ember',Z+2,{b:.25})}
 else if(kind==='bow'){const d=o.bow||0,n=14,H=25,pts=[];for(let i=0;i<=n;i++){const t=i/n*2-1,q=Math.abs(t);pts.push([-6.4*q*q*(1+d*.9)+3.4+(q>.86?(q-.86)*18:0),t*H*(1-d*.13)])}for(let i=0;i<n;i++){const th=2.05-Math.abs(i-n/2+.5)*.16;const p=u(pts[i][0]*s,pts[i][1]*s),q=u(pts[i+1][0]*s,pts[i+1][1]*s);b.cap(...p,th*s,...q,th*s,o.void?'voidlit':tier>2?'gold':tier>1?'frost':'wood',Z,{same:i>0})}
  for(const t of[3,n-3]){dot(pts[t][0],pts[t][1],2.1,fit,Z+1)}seg(3.4,3.4,2.4,2.4,'leather',Z+1,0,-3.4,3.4);
  const a=u(pts[0][0]*s,pts[0][1]*s),z=u(pts[n][0]*s,pts[n][1]*s),m=o.pull||u((pts[0][0]-d*12)*s,0);b.cap(...a,.42,...m,.42,'white',Z-1,{flat:0,b:.2});b.cap(...m,.42,...z,.42,'white',Z-1,{flat:0,b:.2,same:1});
  if(d>.15){const t=u(13*s),f=u(16.5*s);b.cap(...m,.62,...t,.62,'wood',Z+3);b.cap(...t,1.5*s,...f,.3,'steel',Z+4,{b:.2});const w=[m[0]+c*3*s,m[1]+e*3*s];b.cap(...m,1.3*s,...w,.9*s,'red',Z+4)}}
}
const WEP={Duelist:'sword',Warden:'lance',Reaver:'axe',Ranger:'bow',Emberseer:'staff',Mender:'staff',Tinker:'hammer',Skyrider:'lance',Lancer:'lance',Wildrider:'bow',Drakerider:'axe',Bearsworn:'hammer',Prowler:'sword',Fangrider:'axe',Mahout:'bow',Tuskguard:'lance',Sage:'staff',Spellblade:'sword',Templar:'hammer'};
// some classes share a cut of clothes with an older one, and add their own touches
const KIN={Bearsworn:'Reaver',Prowler:'Duelist',Fangrider:'Wildrider',Mahout:'Duelist',Tuskguard:'Warden',Sage:'Mender',Spellblade:'Duelist',Templar:'Lancer'};

// look: skin hair style cloth trim cls tier body void mount
function drawFigure(look,P,size,t=0,scale=1,mount=null,ph=null){
 const K=PROP[size],b=mount?new Buf(250,190,DEN*K.f*scale):new Buf(170,130,DEN*K.f*scale),own=look.cls,cls=KIN[own]||own,T=look.tier||0,V=look.void;b.ox=mount?122:76;b.oy=mount?178:112;
 const cloth=look.cloth||(V?'void':'blue'),trim=look.trim||(V?'voidlit':'gold'),skin=V?'void':look.skin,metal=look.metal||(T>1?'gold':T>0?'steel':'iron'),plate=V&&!look.metal?'black':T>1?'steel':metal;
 const heavy=cls==='Warden'||look.heavy,half=cls==='Lancer'||cls==='Drakerider',robe=cls==='Emberseer'||cls==='Mender',bulk=(look.bulk||1)*(cls==='Reaver'?1.12:heavy?1.14:half?1.05:look.g==='f'?.94:1),L=K.thigh+K.shin,W=K.tr*bulk,R=K.head,big=size==='big';
 const M=mount?drawMount(b,mount,look,K.mt,P,t,ph):null,ln=mount?P.lean*.55+M.pitch*.6:P.lean,sw=Math.sin(t*TAU);
 const hx=M?M.x:0,hy=M?M.y:-L*.985+(P.dy||0)*(big?1:.6),su=Math.sin(ln*D2R),cu=Math.cos(ln*D2R),cx=hx+su*K.torso,cy=hy-cu*K.torso;
 const Q=(a,s)=>[hx+su*K.torso*a+cu*W*s,hy-cu*K.torso*a+su*W*s]; // body frame: a up the spine, s across it
 const qp=(l,m,sh,z,o)=>b.poly(l.map(p=>Q(p[0],p[1])),m,sh,z,o),qb=(l,m,sh,z,o)=>b.blob(l.map(p=>Q(p[0],p[1])),m,sh,z,o),qc=(a,s,r,a1,s1,r1,m,z,o)=>{const p=Q(a,s),q=Q(a1,s1);b.cap(p[0],p[1],r,q[0],q[1],r1,m,z,o)},qd=(a,s,r,m,z,o)=>{const p=Q(a,s);b.ball(p[0],p[1],r,m,z,o)};
 const hd=ln*.35+(P.head||0),ch=Math.cos(hd*D2R),sh=Math.sin(hd*D2R),nx=cx+sh*(K.neck+R*.82)+R*.06,ny=cy-ch*(K.neck+R*.82);
 const H=(u,v)=>[nx+(u*ch-v*sh)*R,ny+(v*ch+u*sh)*R],hc=(u,v,r,u1,v1,r1,m,z,o)=>{const p=H(u,v),q=H(u1,v1);b.cap(p[0],p[1],r*R,q[0],q[1],r1*R,m,z,o)},he=(u,v,rx,ry,m,z,o={})=>{const p=H(u,v);b.ell(p[0],p[1],rx*R,ry*R,m,z,{a:hd,...o})},hp=(l,m,s,z,o)=>b.poly(l.map(p=>H(p[0],p[1])),m,s,z,o),mark=(u,v,w,h,m,l,z=90)=>{const p=H(u,v);b.dab(p[0],p[1],w*R,h*R,m,l,z)};
 const weave=(x,y)=>Math.sin(x*1.9+y*.4)*.035,folds=(x,y)=>.52-(x-hx)/W*.13+Math.sin((x-hx)*1.15/(W/6)+y*.12+sw*.5)*.13,fur=(x,y)=>(hash(x*2.2,y*1.3)-.5)*.34;
 const boots=look.boots||(V?'black':'leather'),pants=V?'void':look.pants||(heavy?plate:cls==='Reaver'||cls==='Wildrider'?'hairbrn':'black');
 // ---- legs
 const limbLeg=(a,z,side)=>{const x=hx+side*K.hipw*.5,k=J(x,hy,a[0],K.thigh),f=J(k[0],k[1],a[1],K.shin),lr=K.lr*bulk,on=(q,s=0)=>[lerp(k[0],f[0],q)+s,lerp(k[1],f[1],q)],leather=heavy?plate:boots;
  b.cap(x,hy,lr*1.02,k[0],k[1],lr*.8,pants,z,{tex:heavy?null:weave});b.cap(k[0],k[1],lr*.84,f[0],f[1]-lr*.5,lr*.64,leather,z+.3);
  const an=Math.atan2(f[0]-k[0],f[1]-k[1]);b.cap(f[0],f[1]-lr*.5,lr*.68,f[0]+Math.cos(an)*lr*1.25,f[1]-lr*.34-Math.sin(an)*lr*1.1,lr*.5,leather,z+.6);b.cap(f[0]-lr*.5,f[1]+lr*.05,lr*.2,f[0]+Math.cos(an)*lr*1.4,f[1]+lr*.05-Math.sin(an)*lr*1.1,lr*.2,'black',z+.9);
  if(heavy||half||T>0&&!robe){const g=heavy||half?plate:cls==='Ranger'||cls==='Wildrider'?'olive':plate;b.ell(k[0]+lr*.2,k[1],lr*.86,lr*.92,g,z+3,{b:.05});if(heavy||half){const p=on(.12,lr*.25),q=on(.8,lr*.3);b.cap(p[0],p[1],lr*.72,q[0],q[1],lr*.5,g,z+1.6,{b:.04});const c0=on(.16,lr*.8),c1=on(.74,lr*.72);b.cap(c0[0],c0[1],lr*.14,c1[0],c1[1],lr*.12,trim,z+4)}}
  if(!heavy){const c0=on(.24,-lr*.7),c1=on(.24,lr*.8);b.cap(c0[0],c0[1],lr*.34,c1[0],c1[1],lr*.34,trim==='gold'?boots:trim,z+2.2,{b:.12});const d0=on(.62,-lr*.45),d1=on(.62,lr*.62);b.cap(d0[0],d0[1],lr*.16,d1[0],d1[1],lr*.16,'gold',z+2.4)}
  if(heavy||half){const c0=[lerp(x,k[0],.42),lerp(hy,k[1],.42)];b.ell(c0[0]+lr*.1,c0[1],lr*1.08,lr*.95,plate,z+1.2,{b:.03})}};
 // ---- arms
 const sx=cx-su*K.sh*.35,sy=cy+cu*K.sh*.42,sleeve=heavy?plate:(cls==='Reaver'&&!V)?skin:cloth;
 const arm=(a,z,back)=>{const x=sx+(back?-1:1)*K.sh*.32,e=J(x,sy,a[0],K.arm),h=J(e[0],e[1],a[1],K.fore),ar=K.ar*bulk,on=q=>[lerp(e[0],h[0],q),lerp(e[1],h[1],q)];
  b.cap(x,sy,ar*1.18,e[0],e[1],ar*.98,sleeve,z,{tex:heavy?null:weave});const low=V?'void':heavy||half&&T>0?plate:robe?cloth:look.glove||'leather';b.cap(e[0],e[1],ar*.95,h[0],h[1],ar*.74,low,z+.4,robe?{b:-.05}:{});
  if(robe){const m=on(.35);b.cap(m[0],m[1],ar*1.05,h[0],h[1]+ar*.3,ar*1.6,cloth,z+.5,{b:-.03,tex:weave});const q=on(.92);b.cap(q[0]-ar*.9,q[1]+ar*.5,ar*.32,q[0]+ar*.9,q[1]+ar*.5,ar*.32,trim,z+2.4)}
  else{for(const q of[.18,.8]){const m=on(q);b.cap(m[0]-ar*.55,m[1],ar*.3,m[0]+ar*.55,m[1],ar*.3,q<.5?(T>0?trim:low):trim,z+1.8,{b:.06})}if(heavy||half)b.ell(e[0],e[1],ar*1.05,ar*.95,plate,z+1.6,{b:.06});if(cls==='Reaver')for(const q of[.36,.52,.66]){const m=on(q);b.cap(m[0]-ar*.6,m[1]-ar*.2,ar*.13,m[0]+ar*.6,m[1]+ar*.2,ar*.13,'cream',z+1.9)}}
  const hm=V?'voidlit':heavy||half?plate:skin;b.ball(h[0],h[1],ar*.92,hm,z+1.4);b.cap(h[0]+ar*.2,h[1]-ar*.5,ar*.34,h[0]+ar*.8,h[1]-ar*.1,ar*.3,hm,z+2.2);return[h,x,e]};
 const pauldron=(x,z,s=1)=>{const spike=cls==='Drakerider'||look.horns&&V,g=cls==='Wildrider'||cls==='Ranger'||cls==='Reaver'?'leather':plate,r=K.sh*.86*bulk*s;b.ell(x,sy+r*.55,r*.92,r*.62,g,z-.6,{b:-.05});b.ell(x,sy+r*.12,r*1.02,r*.7,g,z-.2);b.ell(x-r*.04,sy-r*.3,r*1.02,r*.82,g,z+.4,{b:.05});b.cap(x-r*.9,sy+r*.16,r*.13,x+r*.88,sy+r*.16,r*.13,trim,z+3);if(T>0)b.ball(x,sy-r*.3,r*.27,T>1?'ember':trim,z+4,{b:.1});if(spike)for(const k of[-.5,.35])b.poly([[x+k*r-r*.24,sy-r*.75],[x+k*r-r*.35,sy-r*1.75],[x+k*r+r*.26,sy-r*.72]],V?'voidlit':'bone',.72,z+1)};
 // ---- behind the body
 if(look.cape){const wv=sw*3,bk=-(8+ln*.38),k=K.torso/18.5,CL=M?K.torso*1.5:K.torso+L*.86,up=M?.55:1,A=[[cx-4*k,cy-1.5],[cx+4*k,cy-1],[hx+1*k,hy],[hx-2*k+bk*.3,hy+CL*.2],[hx+bk*1.3*k-2+wv*.7,cy+CL*up+2.4],[hx+bk*1.7*k-6*k+wv,cy+CL*up],[hx+bk*2.2*k-9*k+wv*1.4,cy+CL*up-3],[cx+bk*1.25*k-8*k,cy+CL*.42]],cs=(x,y)=>.5+Math.sin((x*.62+y*.13)/k+t*3)*.2-(y-cy)*.004;
  b.blob(A,look.cape,cs,-14);b.poly([A[4],A[5],A[6],[A[6][0]+.6,A[6][1]-3.2*k],[A[5][0]+.6,A[5][1]-3.4*k],[A[4][0]-.4,A[4][1]-3.6*k]],V?'voidlit':trim,(x,y)=>cs(x,y)+.06,-13.8);if(V)for(let i=0;i<7;i++)b.cap(hx+bk*2*k+i*3.4*k+wv,cy+CL*up-1,1.6*k,hx+bk*2*k+i*3.4*k+wv*1.6-2,cy+CL*up+(3+hash(i,2)*8)*k,.3,look.cape,-14)}
 if(cls==='Ranger'||own==='Wildrider'||own==='Mahout'){const k=K.torso/18.5;b.cap(cx-8*k,cy+1*k,3.1*k,cx-2*k,cy+17*k,2.5*k,'leather',-9,{tex:(x,y)=>Math.sin((x-y)*1.6)*.1});b.cap(cx-9.6*k,cy+2.6*k,.8*k,cx-6*k,cy+.4*k,.8*k,trim,-6);for(let i=0;i<4;i++){const X=cx-(8.2+i*1.15)*k,Y=cy-(1-i*.7)*k;b.cap(X,Y,.5*k,X-2*k,Y-6*k,.5*k,'wood',-10);b.cap(X-1.4*k,Y-4*k,1*k,X-2.6*k,Y-7.4*k,1.2*k,['red','white','red','cream'][i],-9.6)}}
 if(cls==='Tinker'){const k=K.torso/18.5;b.box(cx-14*k,cy+1*k,9*k,13*k,'leather',.5,-9);b.box(cx-14.6*k,cy,10*k,3*k,'copper',.6,-8);b.cap(cx-11*k,cy-7*k,1.2*k,cx-11*k,cy+1*k,1.4*k,'copper',-9.5);b.ball(cx-11*k,cy-7.6*k,2*k,'iron',-9)}
 if(cls==='Mender'){const p=Q(.02,-1.05);b.box(p[0]-3.4,p[1]+1,6,6.4,'leather',.56,9);b.box(p[0]-3.4,p[1]+1,6,2.4,'wood',.6,9.4);b.dab(p[0]-.4,p[1]+3.4,1,1,'gold',4,60)}
 // ---- lower body and torso
 if(M){limbLeg([64,-6],-16,-1)}else limbLeg(P.lb,-6,-1);
 const back=arm(P.ab,-7,true);if(heavy||half)pauldron(back[1]-.6,-4,.86);
 if(M)limbLeg([54,-10],5,1);else limbLeg(P.lf,1,1);
 const body=heavy?plate:cls==='Reaver'&&!V?skin:cloth;b.cap(hx,hy-1,W*.74,cx,cy+W*.52,W*.93,body,3,{tex:heavy?null:weave});
 const hem=(len,wd,m,z,tr=trim,open=0)=>{const kf=M?0:Math.sin(P.lf[0]*D2R)*K.thigh*.3,kb=M?0:Math.sin(P.lb[0]*D2R)*K.thigh*.3,y=hy+len,A=Q(.06,-1),B=Q(.06,1),lx=hx-W*wd+kb+sw*.4,rx=hx+W*wd+kf+sw*.4;
  if(open){b.poly([A,Q(.06,-.1),[hx-W*.1,y-len*.18],[hx-W*.35,y+1],[lx-1.5,y]],m,folds,z);b.poly([Q(.06,.25),B,[rx,y-1],[hx+W*.72+kf*.5,y+.6]],m,(x,y)=>folds(x,y)+.03,z+.2);b.poly([[hx-W*.1-.4,y-len*.18-1],[hx-W*.35,y+1],[lx-1.5,y],[lx-1.3,y-1.7],[hx-W*.4,y-.8]],tr,.62,z+.6)}
  else{b.poly([A,B,[rx,y],[hx+W*.25,y+1.8],[lx,y]],m,folds,z);b.poly([[lx,y],[hx+W*.25,y+1.8],[rx,y],[rx-.3,y-2.2],[hx+W*.25,y-.3],[lx+.3,y-2.2]],tr,(x,y)=>folds(x,y)+.08,z+.6)}return[lx,rx,y]};
 const stole=(m,z,s0,s1,len)=>{const A=Q(.92,s0),B=Q(.92,s1),y=hy+len;b.poly([A,B,Q(.05,(s0+s1)/2+.2),[hx+W*((s0+s1)/2+.42),y],[hx+W*((s0+s1)/2-.16),y+.6],Q(.05,(s0+s1)/2-.22)],m,(x,y)=>folds(x,y)+.14,z)};
 if(robe){const[lx,rx,y]=hem(M?L*.5:L*.83,1.62,cloth,7);qp([[.86,-.85],[.94,.85],[.5,.95],[.05,.9],[.05,-.9]],cloth,(x,y)=>.56-(x-hx)/W*.13+Math.sin(x*1.2)*.05,7);
  if(cls==='Mender'){const sg=own==='Sage';stole(sg?'navy':trim,9,.05,.72,L*.7);stole('white',8.6,-.5,.16,L*.66);const c0=[hx+W*.5,hy+L*.5];b.dab(c0[0],c0[1],.9,3.4,sg?'gold':'red',sg?4:3,60);b.dab(c0[0],c0[1]-.4,2.8,.9,sg?'gold':'red',sg?4:3,60);if(sg&&!V)for(let i=0;i<4;i++)b.dab(hx+W*(.42+(i&1)*.3),hy+L*(.12+i*.09),.8,.8,'frost',4,60)}else{qp([[.95,.12],[.95,.42],[.05,.62],[.05,.2]],trim,.68,9);b.poly([Q(.05,.12),Q(.05,.66),[hx+W*.95,y+.4],[hx+W*.25,y+1.4]],trim==='gold'?'crimson':trim,(x,y)=>folds(x,y)+.06,8.4);b.poly([[hx+W*.12,y-L*.24],[hx+W*.42,y-L*.24],[hx+W*.27,y-L*.24-3]],'gold',.8,20);for(const s of[-.95,-.35])b.poly([[hx+W*s*1.3,y-5],[hx+W*s*1.3+2,y-2.6],[hx+W*s*1.3-2,y-2.6]],trim,.74,20)}
  qb([[1.03,-1.02],[1.08,.2],[1,1.04],[.74,.78],[.6,.1],[.72,-.94]],cls==='Mender'?trim:cloth,(x,y)=>.66-(x-cx)/W*.12,10);qc(.72,-.86,.5,.61,.1,.5,trim,14);qc(.61,.1,.5,.76,.8,.5,trim,14);qd(.72,.18,1.5,cls==='Mender'?'frost':'ember',16,{b:.2})}
 else if(heavy){hem(L*.42,1.18,cloth,6);qb([[1,-.98],[1.04,.1],[.98,1.02],[.5,1.12],[.12,.8],[.12,-.8],[.5,-1.04]],plate,(x,y)=>.6-(x-cx)/W*.2+(y-cy)/K.torso*-.12,8);qc(.94,.3,.35,.2,.24,.35,trim,12);qb([[.62,-.98],[.54,.3],[.62,1.05],[.52,1.06],[.43,.3],[.52,-.98]],trim,.6,11);qc(1.02,-.7,1.2,1.03,.76,1.2,trim,13);for(const s of[-.62,.55]){const p=Q(-.02,s);b.poly([[p[0]-W*.52,p[1]-1],[p[0]+W*.5,p[1]-1],[p[0]+W*.44,p[1]+L*.24],[p[0],p[1]+L*.3],[p[0]-W*.5,p[1]+L*.24]],plate,(x,y)=>.58-(x-p[0])*.03+(((y-hy)/3|0)&1?-.1:0),9)}if(T>0)qd(.7,.24,1.9,'ember',16,{b:.12})}
 else if(half){const dk=cls==='Drakerider';hem(M?L*.42:L*.55,1.2,cloth,6,trim,1);qb([[1,-.96],[1.04,.1],[.98,1],[.5,1.06],[.16,.76],[.16,-.76],[.5,-1]],plate,dk?(x,y)=>.56-(x-cx)/W*.18+(((Math.floor(y/1.7)&1?x+1:x)%2.1+2.1)%2.1<.5||((y%1.7)+1.7)%1.7<.35?-.2:.05):(x,y)=>.62-(x-cx)/W*.2,8);qc(.96,.3,.35,.24,.24,.35,trim,12);qc(1.02,-.7,1.1,1.03,.76,1.1,dk?'crimson':trim,13);if(!dk)qp([[.86,-.8],[.95,-.3],[.12,.85],[.03,.45]],cloth==='white'?'blue':'white',(x,y)=>.6-(x-cx)/W*.12,12)}
 else if(cls==='Reaver'){hem(L*.44,1.2,cloth,6);qp([[.12,-.95],[.12,.95],[-.1,1.05],[-.1,-1.05]],'leather',.45,7);if(!V){for(const a of[.62,.42,.27])for(const s of[-.12,.5]){const p=Q(a,s);b.dab(p[0],p[1],W*.42,.7,skin,1,9)}qc(.78,.2,.4,.2,.2,.3,skin,9,{b:-.2})}qc(.98,-.72,1.5,.08,.78,1.5,'leather',10);qc(.95,.86,1.3,.1,-.7,1.3,'leather',9.6);qd(.52,.03,2.3,trim,14,{b:.08});for(let i=0;i<11;i++){const s=i/10*2-1;qd(1.02-Math.abs(s)*.06,s*1.02,W*.34+hash(i,3)*.8,V?'purple':i%3?'hairwht':'cream',13+hash(i),{tex:fur})}for(let i=0;i<3;i++){const p=Q(.76-i*.02,-.3+i*.32);b.poly([[p[0]-.8,p[1]],[p[0]+.8,p[1]],[p[0],p[1]+3.2]],'bone',.8,18)}}
 else if(cls==='Ranger'||cls==='Wildrider'){hem(L*.5,1.2,cloth,6,trim,1);qp([[.9,-.9],[.9,.92],[.08,.9],[.08,-.9]],'leather',(x,y)=>.5-(x-hx)/W*.16,7.4);for(let i=0;i<4;i++)qc(.72-i*.16,.12,.28,.66-i*.16,.42,.28,'cream',12);qc(.92,-.8,.95,.08,.8,.95,'wood',10);const g=trim==='gold'?'olive':trim;if(cls==='Wildrider')for(let i=0;i<10;i++){const s=i/9*2-1;qd(.98-Math.abs(s)*.05,s*1.02,W*.3+hash(i,5)*.7,i%3?'hairbrn':'haircop',12+hash(i),{tex:fur})}else{qb([[1.05,-1.08],[1.12,.1],[1.02,1.08],[.7,.9],[.52,.2],[.66,-1.02]],g,(x,y)=>.6-(x-cx)/W*.13+Math.sin(x*1.3)*.07,11);qd(.86,.3,1.7,trim,17,{b:.12})}if(T>0)for(let i=0;i<3;i++){const p=Q(.98,-.9+i*.25);b.ell(p[0]-1,p[1]+1,1,2.4,'green',18,{a:-30+i*25})}}
 else if(cls==='Tinker'){hem(L*.4,1.12,cloth,6);qp([[.9,-.32],[.92,.74],[.1,.96],[.1,-.5]],'leather',(x,y)=>.6-(x-cx)/W*.12,8);b.poly([Q(.1,-.5),Q(.1,.96),[hx+W*1.08,hy+L*.46],[hx-W*.42,hy+L*.5]],'leather',(x,y)=>folds(x,y)+.06,8.2);b.box(hx-W*.02,hy+L*.14,W*.72,L*.16,'wood',.55,9);for(let i=0;i<2;i++)b.cap(hx+W*(.16+i*.3),hy+L*.16,.6,hx+W*(.16+i*.3),hy+L*.03,.6,i?'steel':'copper',10);qc(.98,-.42,.8,.7,-.24,.8,'leather',11);qc(.98,.78,.8,.7,.7,.8,'leather',11);qd(.68,-.2,1,trim,14);qd(.68,.7,1,trim,14);qc(1,-.6,1.5,1,.7,1.5,'red',12)}
 else{const sky=cls==='Skyrider';hem(L*(M?.44:.62),1.2,cloth,6,trim,1);qp([[.96,-.92],[.98,.92],[.08,.86],[.08,-.86]],cloth,(x,y)=>.55-(x-hx)/W*.15,7);qp([[.98,-.05],[.98,.7],[.08,.6],[.08,.12]],V?'purple':trim==='gold'?'white':trim,(x,y)=>.7-(x-cx)/W*.1,8);for(let i=0;i<4;i++)qd(.76-i*.18,.36,.62,'gold',13,{b:.15});qp([[1,-.1],[.96,.08],[.42,-.02],[.62,-.34]],cloth,.74,9);qp([[1,.74],[.96,.62],[.46,.66],[.62,.98]],cloth,.42,9);
  if(sky){for(let i=0;i<11;i++){const s=i/10*2-1;const p=Q(1-Math.abs(s)*.05,s);b.cap(p[0],p[1],W*.26,p[0]+s*1.6,p[1]+W*.42,W*.12,'white',12+hash(i),{tex:fur})}}else{qp([[1.06,.05],[1.06,.72],[.7,.52],[.78,.24]],V?'voidlit':'white',.86,12);if(!V)qd(.92,.38,1,'red',16,{b:.1});const p=Q(0,-.8);b.cap(p[0],p[1]+1,1.3,p[0]-9*K.wp,p[1]+15*K.wp,.9,'leather',-5);b.cap(p[0]-8*K.wp,p[1]+13.4*K.wp,1.4,p[0]-9.4*K.wp,p[1]+15.6*K.wp,1.1,'gold',-4)}}
 // what the newer classes add to a shared cut
 const rosette=(x,y)=>{const q=W*.36,v=Math.floor(y/q),u=Math.floor(x/q+(v&1)*.5),d=Math.hypot(x/q+(v&1)*.5-u-.5,y/q-v-.5);return d<.14?0:d<.36?-.4:.05},ruff=(m,n=11)=>{for(let i=0;i<n;i++){const s=i/(n-1)*2-1;qd(1.02-Math.abs(s)*.06,s*1.04,W*.34+hash(i,3)*.8,V?'purple':m[i%m.length],17+hash(i),{tex:fur})}},teeth=n=>{for(let i=0;i<n;i++){const p=Q(.8-Math.sin(i/(n-1)*Math.PI)*.12,-.5+i/(n-1)*1.1);b.poly([[p[0]-.8,p[1]],[p[0]+.8,p[1]],[p[0]+.2,p[1]+W*.42]],V?'voidlit':'bone',.84,19)}};
 if(own==='Bearsworn')ruff(['hairbrn','hairbrn','haircop'],13);
 if(own==='Fangrider'){ruff(['hairwht','haircop','leather']);teeth(5)}
 if(own==='Tuskguard')ruff(['hairbrn','haircop','hairred'],13);
 if(own==='Prowler'){qb([[1.08,-1.1],[1.1,.3],[.86,1.1],[.5,.5],[.24,-.5],[.5,-1.12]],V?'purple':'hairbld',(x,y)=>.66-(x-cx)/W*.12+(V?0:rosette(x,y)),18);qd(.8,.5,1.6,'gold',22,{b:.1})}
 if(own==='Mahout'){qp([[1.02,-.95],[.92,-.35],[.1,.9],[-.04,.4]],V?'purple':'gold',(x,y)=>.66+Math.sin((x+y)*1.4)*.1,18);for(let i=0;i<3;i++)qd(.98-i*.06,.1+i*.16,1.1,i%2?'teal':'red',19,{b:.15})}
 if(own==='Spellblade'){for(const[a,s0,a1,s1]of[[.86,-.62,.62,-.3],[.62,-.3,.66,-.66],[.42,-.7,.2,-.36],[.2,-.36,.24,-.72]])qc(a,s0,.42,a1,s1,.42,'voidlit',18,{b:.3});qd(.9,.4,1.5,'voidlit',20,{b:.25})}
 if(own==='Templar'){const p=Q(.5,.18);b.dab(p[0]-.8*K.wp,p[1]-4*K.wp,1.7*K.wp,8.4*K.wp,V?'purple':'red',3,60);b.dab(p[0]-3*K.wp,p[1]-1.8*K.wp,6*K.wp,1.7*K.wp,V?'purple':'red',3,60)}
 qc(.045,-.88,1.55,.045,.88,1.55,cls==='Mender'?trim:'leather',16);{const p=Q(.045,.34);b.box(p[0]-1.9,p[1]-1.9,3.8,3.8,'gold',.66,17);b.dab(p[0],p[1],1.5,1.5,'leather',1,60)}
 // ---- head
 const hr=look.hair,st=look.style||0;b.cap(cx,cy+1,R*.42,nx-R*.05,ny+R*.3,R*.37,skin,3.5,{b:-.12});
 const strand=(x,y,...q)=>{const ux=q.length>1?q[q.length-2]:0,uy=q.length>1?q[q.length-1]:0;return Math.sin((x-nx)*2.1+(y-ny)*.7)*.075+(uy<-.18&&uy>-.52?.13:0)};
 if(V){const hood=look.hood||(cls==='Warden'?'black':'void'),arm_=cls==='Warden'||look.metal;he(.02,0,.94,1.04,'void',12,{b:-.1});if(arm_){he(-.1,-.24,1.12,1,look.metal||'black',15);hp([[-.1,.12],[1.02,.02],[1,.3],[-.05,.42]],'void',.03,18);hp([[.05,.5],[.98,.42],[.8,1.06],[.3,1.12]],look.metal||'black',.5,17);hc(-.2,-1.18,.12,.86,-.72,.1,'purple',19);for(let i=0;i<3;i++)mark(.34+i*.2,.76,.07,.22,'void',0,60)}else{hc(-.5,-.36,.74,.2,-.64,.64,hood,15,{tex:weave});hc(-.62,-.3,.62,-.36,.88,.46,hood,14);hc(.16,-1.1,.2,.96,-.32,.13,hood,18,{b:.14});hc(-.3,1,.34,.5,1.05,.3,hood,16)}
  const ez=.14;{const u=.6,w=.3;mark(u,ez,w+.12,.2,'voidlit',2);mark(u,ez,w,.14,'voidlit',4,91);mark(u+.03,ez,w*.45,.1,'voidlit',5,92)}
  if(look.horns)for(const k of[-1,1]){const u=k>0?.45:-.55,z=k>0?17:11;let p=[u,-.78];for(let i=0;i<4;i++){const q=[p[0]+k*[.42,.24,.02,-.2][i],p[1]-[.28,.42,.46,.42][i]];hc(...p,.24-i*.05,...q,.19-i*.05,'bone',z,{same:i>0,tex:(x,y)=>Math.sin(y*2.4)*.12});p=q}}
  if(look.crown){hc(-.88,-.72,.15,.9,-.82,.15,'gold',19);for(let i=0;i<5;i++){const u=-.86+i*.42;hp([[u-.16,-.78],[u+.2,-.8],[u+.02,-1.42-(i===2?.5:i%2?.2:0)]],'gold',.78-i*.07,18.5);const p=H(u+.02,-1-(i===2?.2:0));b.ball(p[0],p[1],R*.09,'voidlit',21,{b:.2})}}}
 else{
  // a true profile: brow, nose, lips and chin make the outline, and there is one eye
  const f=look.g==='f',ms=look.g==='m',nz=f?1.01:1.06,cn=ms?.9:.8,g2=(u,v,a,c,w,t)=>Math.exp(-(((u-a)/w)**2)-((v-c)/t)**2);
  b.blob([[-.5,-.7],[0,-1],[.5,-.88],[.79,-.52],[.85,-.24],[.79,-.06],[.93,.12],[nz,.27],[nz-.04,.38],[.88,.43],[.93,.54],[.85,.61],[.9,.7],[.79,.79],[cn,.94],[cn-.16,1.1],[.3,1.02],[-.14,.72],[-.5,.3]].map(p=>H(p[0],p[1])),skin,(x,y)=>{const X=(x-nx)/R,Y=(y-ny)/R,u=X*ch+Y*sh,v=Y*ch-X*sh;return clamp(.72-Math.max(0,u-.35)*.2-Math.max(0,v-.45)*.3+g2(u,v,.34,.3,.22,.2)*.07-g2(u,v,.58,.02,.2,.13)*.17-g2(u,v,.84,.44,.12,.07)*.14-g2(u,v,.2,.7,.3,.12)*.05,.12,.9)},12);
  const ec=look.eye||'navy',dk=skin==='skin4'||skin==='skin3';mark(.5,.06,.16,.15,'white',dk?2:3);mark(.65,.06,.15,.2,ec,1,91);mark(.57,-.06,.34,.08,f?'black':skin,0,95);mark(.6,-.24,.34,.09,hr,look.mood===1?0:1,96);
  mark(.78,.62,.2,.07,skin,dk?0:1);if(f)mark(.84,.7,.12,.07,'rose',dk?2:3);mark(.9,.4,.09,.06,skin,dk?0:1);
  if(look.scar){mark(.42,-.2,.07,.2,'rose',4,97);mark(.4,.34,.07,.26,'rose',4,97)}
  he(-.26,.14,.16,.25,skin,13.4,{b:.04});mark(-.25,.16,.09,.15,skin,1,60);
  const helm=(cls==='Warden'||look.helm)&&T>0,hood=cls==='Ranger'&&T>0,drk=cls==='Drakerider'&&T>0,coif=own==='Templar',z=15;
  if(cls==='Reaver'){mark(.42,.32,.5,.08,cloth,3,98);if(T>0)mark(.46,.46,.38,.07,cloth,3,98)}
  if(helm||drk){const m=drk?(T>1?'gold':'black'):plate;he(-.1,-.36,1.14,.92,m,z,{b:.05,clip:(x,y)=>{const X=(x-nx)/R,Y=(y-ny)/R;return Y*ch-X*sh<-.26||X*ch+Y*sh<.02}});hc(-.66,-.05,.52,-.48,.6,.4,m,z-.5);hc(-.88,-.3,.12,.96,-.24,.12,trim,z+3);hp([[-.3,-.1],[-.02,-.1],[.02,.55],[-.2,.72]],m,.6,z+2);hc(.86,-.26,.1,1.04,.2,.07,m,z+4);if(drk){for(const k of[0,1]){let p=[-.2-k*.5,-.95+k*.2];for(let i=0;i<3;i++){const q=[p[0]-[.34,.42,.3][i],p[1]-[.3,.12,-.02][i]*(1+k*.2)];hc(...p,.22-i*.06,...q,.17-i*.055,'bone',k?z-1:z+3,{same:i>0,tex:(x,y)=>Math.sin(x*2.4)*.12});p=q}}}else{for(let i=0;i<7;i++)hc(.1-i*.2,-1.2+Math.abs(i-2)*.07,.2,-.2-i*.24,-1.42+i*.14+sw*.04,.24,cloth,z+1+i*.1,{tex:strand});hc(.24,-1.16,.12,-.9,-1.0,.1,trim,z+2.4)}}
  else if(hood||coif){const hm=coif?plate:cloth,mail=coif?(x,y)=>((Math.floor(x*1.6)+Math.floor(y*1.6))&1?-.09:.05):weave;hc(-.52,-.4,.76,.2,-.64,.64,hm,z,{tex:mail});hc(-.64,-.2,.62,-.34,.84,.5,hm,z-.6,{tex:mail});if(coif&&T>0)for(let i=0;i<3;i++)hc(-.5-i*.1,-.8+i*.16,.17,-1.35+i*.1,-1.5+i*.4,.05,'white',z+4-i*.1);hc(-.02,-1.1,.12,.84,-.62,.1,trim,z+3);hc(-.02,-1.1,.1,-.2,.5,.1,trim,z+1);he(.05,-.6,.62,.32,hr,z-.2,{tex:strand});hc(.3,-.72,.2,.74,-.42,.08,hr,z+1.4)}
  else{
   const crown=(k,m,f)=>b.blob([[-.9,.3],[-1.14,-.3],[-.98,-.88],[-.5,-1.2],[.06,-1.24],[.56,-1.04],[.8,-.66],[.62,-.58],[.36,-.66],[.1,-.5],[-.06,-.2],[-.12,.06],[-.4,.3]].map(p=>H(p[0]*k,p[1]*k)),m,(x,y)=>clamp(.62-((x-nx)/R+.2)*.16-((y-ny)/R+.3)*.24+f(x,y),.1,.95),z);
   if(st!==7){crown(1,hr,(x,y)=>strand(x,y,0,(y-ny)/R+.3));hc(-.66,-.2,.44,-.62,.24,.34,hr,z-.6,{tex:strand})}
   const lock=(x0,y0,r0,x1,y1,r1,dz=1)=>hc(x0,y0,r0,x1,y1,r1,hr,z+dz,{tex:strand}),w=sw*.12;
   if(st===0){lock(-.1,-.92,.34,.78,-.62,.16);lock(.1,-.86,.28,.94,-.4,.07,1.4);lock(.3,-.7,.2,.5,-.3,.04,1.8);lock(-.5,-.9,.26,-1.1,-.62,.06,.6);lock(-.72,-.3,.26,-1.02,.1,.05,.5)}
   if(st===1){lock(-.8,0,.46,-1-w,1.5,.36,-4);lock(-.55,.2,.42,-.72-w,2.1,.2,-5);lock(-.95,.1,.3,-1.3-w*1.4,1.7,.08,-4.4);lock(0,-.88,.34,.86,-.4,.1);lock(-.1,-.7,.28,.42,-.28,.05,1.5);lock(-.42,-.1,.2,-.3,1,.06,2)}
   if(st===2){lock(-.9,-.5,.34,-1.6-w,.1,.34,-2);lock(-1.6-w,.1,.34,-1.5-w*2,1.5,.08,-2);lock(-1.5-w,0,.24,-1.9-w*2,1.1,.05,-2.2);{const p=H(-1,-.44);b.ball(p[0],p[1],R*.2,trim,z+1)}lock(0,-.86,.3,.84,-.46,.08);lock(.1,-.7,.22,.5,-.26,.04,1.5);lock(-.36,-.1,.16,-.22,.62,.04,2)}
   if(st===3){for(let i=0;i<8;i++){const a=(-196+i*24)*D2R;lock(Math.cos(a)*.6-.15,Math.sin(a)*.6-.2,.32,Math.cos(a)*(1.3+(i&1)*.16)-.25,Math.sin(a)*(1.34+(i&1)*.12)-.25,.04,1+(i&1)*.5)}lock(.2,-.8,.22,.66,-.24,.04,2);lock(-.1,-.8,.22,.24,-.22,.04,2.2)}
   if(st===4){lock(-.3,-1.15,.42,-.35,-1.32,.4,-1);hc(-.62,-1,.09,-.02,-1.08,.09,trim,z+2);lock(-.05,-.86,.3,.84,-.46,.08);lock(-.4,-.1,.15,-.26,.72,.04,2);lock(0,-.7,.22,.4,-.3,.04,1.4)}
   if(st===5){for(let i=0;i<11;i++){const a=(-205+i*18)*D2R,p=H(-.2+Math.cos(a)*.9,-.26+Math.sin(a)*.88);b.ball(p[0],p[1],R*(.3+hash(i,7)*.1),hr,z+hash(i)*1.4,{tex:(x,y)=>Math.sin(x*2+y*2)*.1})}for(let i=0;i<5;i++){const p=H(-.4+i*.27,-.62-Math.sin(i)*.1);b.ball(p[0],p[1],R*.24,hr,z+2)}}
   if(st===6){lock(-.72,0,.44,-.66,.9,.36,-1);lock(-.5,0,.3,-.36,.86,.2,1);lock(-.3,-.82,.4,.88,-.5,.18);lock(.1,-.7,.26,.6,-.3,.08,1.5);}
   if(st===7)crown(.84,skin,(x,y)=>-.13+(hash(x*2,y*2)-.5)*.08);
   if(look.beard){hc(-.2,.44,.2,.3,.86,.27,hr,13,{tex:strand});hc(.3,.86,.27,.68,.92,.22,hr,13.2,{tex:strand});hc(.56,.96,.24,.6,1.42,.07,hr,13.4,{tex:strand});hc(.56,.52,.08,.9,.52,.07,hr,14.4)}
   if(cls==='Tinker'){hc(-.84,-.5,.15,.84,-.62,.15,'leather',z+3);for(const[u,r]of[[.56,.31]]){const p=H(u,-.66);b.ball(p[0],p[1],R*r,'gold',z+4);b.ball(p[0],p[1],R*r*.66,'frost',z+6,{b:.15});b.dab(p[0]-R*.08,p[1]-R*.08,R*.1,R*.1,'white',5,99)}}
   if(cls==='Emberseer'){if(T>0){he(-.08,-.6,1.62,.34,cloth,z+2,{tex:weave});hc(-.05,-.8,.82,-.4,-1.7,.42,cloth,z+1.8,{tex:weave});hc(-.4,-1.7,.42,-1.1-w,-2.15,.1,cloth,z+1.7,{same:1});hc(-.88,-.86,.13,.7,-.9,.13,trim,z+4.4);const p=H(.3,-.92);b.ball(p[0],p[1],R*.2,'ember',z+6,{b:.2});hc(-1.55,-.52,.05,1.4,-.52,.05,trim,z+4)}else hc(-.8,-.5,.08,.86,-.62,.08,'ember',z+3,{b:.1})}
   if(own==='Mender'){hc(-.84,-.5,.09,.88,-.62,.09,'gold',z+3,{b:.1});const p=H(.5,-.62);b.ball(p[0],p[1],R*.15,'frost',z+5,{b:.2});if(T>0)for(let i=0;i<4;i++)hp([[-.75+i*.3,-1.02],[-.5+i*.3,-1.06],[-.68+i*.28,-1.6-(i===1?.2:0)]],'gold',.8-i*.06,z+2.6)}
   if(cls==='Skyrider'){hc(-.86,-.46,.11,.9,-.6,.11,'leather',z+3);const n=T>0?4:2;for(let i=0;i<n;i++)hc(-.7,-.5+i*.16,.14,-1.5-(i&1)*.2,-1.05+i*.34,.05,i%2?'frost':'white',z+3.2-i*.1);if(T>1){const p=H(.4,-.6);b.ball(p[0],p[1],R*.16,'ember',z+5)}}
   if(own==='Lancer'){hc(-.88,-.42,.12,.92,-.56,.12,T>1?'gold':'steel',z+3);if(T>0){hp([[.3,-.62],[.62,-.64],[.46,-1.14]],'gold',.85,z+4);for(let i=0;i<4;i++)hc(-.5-i*.12,-.95,.16,-1.4-i*.1,-.9+i*.3+w,.06,cloth,z+2-i*.1)}}
   if(own==='Wildrider'){hc(-.86,-.44,.1,.9,-.58,.1,'wood',z+3);for(let i=0;i<4;i++){const p=H(-.6+i*.4,-.56-i*.04);b.ell(p[0],p[1],R*.2,R*.1,i%2?'olive':'green',z+4,{a:-50+i*22})}if(T>0)for(const k of[0,1]){const u=.05-k*.6;hc(u,-.9,.09,u-.28,-1.6,.07,'bone',z+(k?-1:3));hc(u-.14,-1.24,.07,u+.22,-1.62,.04,'bone',z+(k?-1:3));hc(u-.28,-1.6,.07,u-.1,-2.02,.03,'bone',z+(k?-1:3))}}
   if(own==='Reaver'&&T>0){hc(-.86,-.4,.13,.9,-.54,.13,'red',z+3);hc(-.86,-.4,.13,-1.5-w,.1,.06,'red',z+2);hc(-.86,-.36,.11,-1.3-w,.4,.05,'red',z+1.8)}
   if(own==='Duelist'&&T>0){hc(-.84,-.44,.07,.9,-.58,.07,'gold',z+3,{b:.1});const p=H(-.78,-.66);b.cap(p[0],p[1],R*.12,p[0]-R*.7,p[1]-R*.9,R*.05,'red',z+3)}
  }
  // headgear of the newer classes
  if(own==='Bearsworn'){const m='hairbrn';he(-.24,-.56,1.06,.74,m,z+2,{tex:fur});hc(-.86,-.34,.42,-.82,.74,.3,m,z-1,{tex:fur});for(const[u,k]of[[-.8,-1],[.22,3]]){he(u,-1.16,.3,.3,m,z+k,{tex:fur});he(u+.04,-1.13,.16,.17,'rose',z+k+2,{b:-.14})}hc(.28,-.86,.36,.98,-.72,.24,'haircop',z+3,{tex:fur});he(1.14,-.8,.15,.13,'black',z+6,{b:.12});mark(.52,-1,.12,.12,'black',0,97);if(T>0)for(const u of[.5,.76,1])hp([[u-.07,-.58],[u+.08,-.58],[u+.02,-.34]],'bone',.88,z+7)}
  if(own==='Prowler'){hc(-.86,-.46,.13,.92,-.6,.13,'hairbld',z+3);for(let i=0;i<5;i++)mark(-.7+i*.36,-.49-i*.03,.1,.1,'black',1,97);for(const[u,k]of[[-.62,1],[.24,4]]){hp([[u-.26,-.86],[u+.2,-.98],[u-.12,-1.62]],'hairbld',.62,z+k);hp([[u-.14,-.92],[u+.08,-.98],[u-.08,-1.4]],'black',.4,z+k+.4)}if(T>0){mark(.36,.34,.3,.07,'black',1,98);mark(.4,.48,.24,.07,'black',1,98)}}
  if(own==='Fangrider'){if(T>0){he(-.12,-.74,1.02,.52,'bone',z+3,{tex:(x,y)=>(hash(x,y)-.5)*.08});hc(.2,-.76,.32,1.08,-.62,.2,'bone',z+3.4);mark(.42,-.78,.26,.2,'black',0,97);hc(1.12,-.68,.1,1.2,-.62,.08,'black',z+6);for(const u of[.66,1.02])hc(u,-.5,.12,u-.04,.16,.03,'bone',z+7,{b:.08})}else{hc(-.86,-.44,.12,.9,-.58,.12,'leather',z+3);for(const u of[.24,.62])hc(u,-.56,.1,u+.06,-1.06,.02,'bone',z+4,{b:.08})}}
  if(own==='Mahout'){he(-.12,-.72,1.08,.6,cloth==='white'?'crimson':'white',z+2,{tex:weave});for(let i=0;i<4;i++)hc(-1.08+i*.1,-.44-i*.2,.17,.92-i*.16,-.66-i*.2,.17,i%2?'cream':cloth==='white'?'crimson':'white',z+3+i*.2,{tex:weave});hc(-.92,-.3,.2,-1.1,.7,.08,'cream',z-1);const p=H(.6,-.72);b.ball(p[0],p[1],R*.17,T>1?'ember':'red',z+7,{b:.15});if(T>0)hc(.56,-.86,.11,.3,-1.86,.04,'teal',z+6,{b:.12})}
  if(own==='Tuskguard'&&!helm)he(-.16,-.62,1.04,.58,'hairbrn',z+2,{tex:fur});if(own==='Tuskguard')for(const k of[0,1]){let p=[-.3+k*.7,-.5+k*.12];for(const q of[[.46,.16],[.5,-.12],[.26,-.4]]){const n=[p[0]+q[0],p[1]+q[1]];hc(...p,.17-(p[0]>.6?.05:0),...n,q[1]<-.3?.04:.13,T>1?'gold':'bone',k?z+8:z+1,{same:q[1]>0?0:1});p=n}}
  if(own==='Sage'){if(T>0)for(let i=0;i<18;i++){const a=i*20*D2R,q=a+20*D2R;hc(-.1+Math.cos(a)*1.34,-.3+Math.sin(a)*1.34,.07,-.1+Math.cos(q)*1.34,-.3+Math.sin(q)*1.34,.07,i%9<5?'gold':'frost',2,{b:.16})}hc(-.86,-.48,.09,.9,-.62,.09,'gold',z+3,{b:.1});const p=H(.42,-.66);b.ball(p[0],p[1],R*.17,'frost',z+5,{b:.2});const q=H(.66,-.68);b.ball(q[0],q[1],R*.13,'voidlit',z+5,{b:.1})}
  if(own==='Spellblade'){hc(-.86,-.46,.08,.9,-.6,.08,T>0?'gold':'steel',z+3,{b:.1});const p=H(.54,-.62);b.ball(p[0],p[1],R*.16,'voidlit',z+5,{b:.2});if(T>0)for(const k of[0,1,2])hp([[.4-k*.42,-.86],[.62-k*.42,-.92],[.42-k*.44,-1.36+k*.08]],'purple',.72,z+4)}
  if(look.scarf||cls==='Skyrider'&&!look.cape){const m=look.scarf||'red',k=K.torso/18.5;b.cap(cx-4.4*k,cy,2.7*k,cx+4.4*k,cy+.6,2.7*k,m,13.4,{tex:(x,y)=>Math.sin(x*1.6+y)*.1});b.cap(cx-4*k,cy+.5,2.1*k,cx-(12+ln*.1)*k+sw,cy+(5+sw)*k,1.2*k,m,-3,{tex:(x,y)=>Math.sin(x*1.1)*.1})}
 }
 // ---- front arm, weapon, shield
 const front=arm(P.af,14.5,false),h=front[0];if(heavy||half||T>0&&!robe||cls==='Reaver'||cls==='Duelist')pauldron(front[1]+(heavy?.4:1),20,heavy?1:half?.86:.7);
 const wk=look.weapon||WEP[own],wa=wk==='bow'&&!P.bow?90+(P.w-90)*.2:P.w;
 if(!P.nw&&wk){weapon(b,wk,h[0],h[1],wa,K.wp,look.wt||T,{z:15,bow:P.bow,void:V,long:mount==='horse'||mount==='mammoth',pennon:cls==='Lancer'||own==='Tuskguard'?cloth:null,orb:look.orb||(own==='Sage'?'gold':cls==='Mender'?'frost':V?'voidlit':'ember'),pull:wk==='bow'&&P.bow>.5?back[0]:null});
  if(heavy){const S=K.torso/18.5,X=back[0][0]+7.4*S,Y=back[0][1]+1;const sh=[[-8,-11],[0,-13],[8,-11],[8.4,-1],[5,8],[0,13.4],[-5,8],[-8.4,-1]],sc=k=>sh.map(p=>[X+p[0]*S*k,Y+p[1]*S*k]);b.poly(sc(1),plate,(x,y)=>.72-(x-X)*.035/S,24);b.poly(sc(.82),V?'void':cloth,(x,y)=>.58-(x-X)*.035/S,24.6);b.poly([[X-1.3*S,Y-10*S],[X+1.3*S,Y-10*S],[X+1.1*S,Y+10*S],[X-1.1*S,Y+10*S]],trim,.72,25);b.poly([[X-6.4*S,Y-3.2*S],[X+6.4*S,Y-3.2*S],[X+6.2*S,Y-.8*S],[X-6.2*S,Y-.8*S]],trim,.66,25.2);b.ball(X,Y-2*S,2.9*S,V?'voidlit':T>0?'ember':trim,26,{b:.1})}}
 if(P.tool)weapon(b,P.tool==='pick'?'pick':'hammer',h[0],h[1],P.w,K.wp*.9,0,{z:16});
 if(P.book){b.poly([[h[0]-4.5,h[1]-6],[h[0]+.5,h[1]-4.6],[h[0]+.5,h[1]+2.6],[h[0]-4.5,h[1]+1]],'cream',(x,y)=>.8-(((y*1.4|0)&1)?.2:0),30);b.poly([[h[0]+.5,h[1]-4.6],[h[0]+5,h[1]-6.4],[h[0]+5,h[1]+.6],[h[0]+.5,h[1]+2.6]],'cream',(x,y)=>.62-(((y*1.4|0)&1)?.2:0),30);b.cap(h[0]-4.6,h[1]+1.6,.7,h[0]+.5,h[1]+3.2,.7,'red',31);b.cap(h[0]+.5,h[1]+3.2,.7,h[0]+5,h[1]+1.2,.7,'red',31)}
 if(M&&M.bit){const q=back[0];b.cap(M.bit[0],M.bit[1],.45,(M.bit[0]+q[0])/2,(M.bit[1]+q[1])/2+2.4,.45,'leather',6);b.cap((M.bit[0]+q[0])/2,(M.bit[1]+q[1])/2+2.4,.45,q[0],q[1],.45,'leather',6)}
 return b.out({crop:1,ao:1.3,rim:V?'#b070ff':'#ffc890'})}

// ---- creatures of the Hush, drawn on the same frame as people
const small={big:1,map:.46,keep:.4};
function drawHound(size,t,pose='idle',scale=1){const b=new Buf(150,118,DEN*small[size]*scale);b.ox=66;b.oy=104;const e=size==='big'?0:.5;
 const L=pose==='strike'?16:0,lift=pose==='strike'?10:0,sw=Math.sin(t*TAU),c=(x0,y0,r0,x1,y1,r1,m,z,o)=>b.cap(x0,y0,r0+e,x1,y1,r1+e*.6,m,z,o);
 const run=pose==='run'||pose==='strike',a=run?14:4,hide=(x,y)=>(hash(x*1.6,y*.8)-.5)*.2;
 for(const[z,q]of[[-5,1],[2,-1]]){c(-17,-22,6.4,-20+q*sw*a,-11,4,'void',z,{tex:hide});c(-20+q*sw*a,-11,3.2,-24+q*sw*a*1.2,-5-lift*.3,2.2,'void',z);c(-24+q*sw*a*1.2,-5-lift*.3,2.2,-19+q*sw*a*1.4,-1-lift*.3,2.4,'void',z);c(13+L*.4,-24-lift,5.2,14+q*-sw*a+L,-11-lift,3.2,'void',z,{tex:hide});c(14+q*-sw*a+L,-11-lift,2.8,17-q*sw*a*1.4+L,-1-lift,2.2,'void',z);
  for(let i=0;i<3;i++){c(-17+q*sw*a*1.4+i*1.6,-1-lift*.3,.8,-15+q*sw*a*1.4+i*1.8,.4-lift*.3,.2,'bone',z+2);c(18-q*sw*a*1.4+L+i*1.6,-1-lift,.8,20-q*sw*a*1.4+L+i*1.8,.4-lift,.2,'bone',z+2)}}
 c(-17,-25,8.4,-2+L*.25,-26-lift*.4,7.4,'void',1,{b:.05,tex:hide});c(-2+L*.25,-26-lift*.4,7.4,12+L*.5,-29-lift*.7,10.2,'void',1.2,{b:.05,tex:hide});for(let i=0;i<4;i++)c(-4+i*5+L*.4,-29-lift*.6,.8,-6+i*5+L*.4,-19-lift*.5,.6,'purple',8,{b:-.1});
 for(let i=0;i<13;i++){const x=-22+i*3.6;c(x,-31-lift*.07*i,2.6,x-6-hash(i,4)*3,-40-hash(i)*8+sw*2,.3,i%3===1?'voidlit':'purple',2+hash(i,6),{b:-.12})}
 c(-22,-27,4,-30,-33+sw*2,2.6,'void',0);c(-30,-33+sw*2,2.6,-42,-36+sw*5,.5,'purple',0);c(15+L*.6,-32-lift,7.6,23+L,-36-lift,7,'void',4,{b:.06,tex:hide});c(25+L,-36-lift,6,38+L,-32.5-lift,3.2,'void',5,{b:.1,tex:hide});const jaw=pose==='strike'?-21-lift:-27.5-lift;c(24+L,-30-lift,4,35+L,jaw,2,'void',4);c(26+L,-31-lift,2.6,35+L,(jaw-33-lift)/2+1,1.6,'crimson',4.5);
 for(const[x,z]of[[15,3],[20,6]]){c(x+4+L,-41-lift,2.8,x-1+L,-53-lift,.4,'void',z);c(x+3.4+L,-42-lift,1.2,x+L,-50-lift,.3,'purple',z+2)}
 for(let i=0;i<5;i++){b.poly([[27+L+i*2.3,-30.5-lift+i*.2],[29+L+i*2.3,-30.5-lift+i*.2],[28.2+L+i*2.3,-26.4-lift]],'bone',.85,40);b.poly([[27+L+i*2,jaw-1.5+(i<2?-1:0)],[28.8+L+i*2,jaw-1.5+(i<2?-1:0)],[28+L+i*2,jaw-4.4]],'bone',.65,39)}
 {const x=29.5,y=-37.4;b.dab(x+L,y-lift,3.2,1.7,'voidlit',3,90);b.dab(x+L+.4,y-lift,1.8,.9,'voidlit',5,91)}c(37.4+L,-34-lift,1.3,38+L,-33.6-lift,1.1,'black',9);
 return b.out({crop:1,rim:'#b070ff'})}
function drawMoth(size,t,pose='idle',scale=1){const b=new Buf(150,118,DEN*small[size]*scale);b.ox=66;b.oy=104;const e=size==='big'?0:.4,fl=Math.sin(t*TAU),L=pose==='strike'?14:0,Y=-46+fl*3+(pose==='strike'?12:0);
 const P=l=>l.map(p=>[p[0]+L,p[1]+Y]),eye=(x,y,cx,cy,k)=>{const d=Math.hypot(x-L-cx,y-Y-cy);return d<2.4?.98:d<4.2?.12:d<5.4?.9:d<7?.25:k},vein=(x,y,a,b0)=>Math.abs(((Math.atan2(y-Y-b0,x-L-a)*9)%1+1)%1-.5)<.09?-.16:0;
 const f=fl*9;b.blob(P([[2,-4],[-12,-32-f],[-28,-42-f],[-41,-32-f*.8],[-40,-18-f*.5],[-28,-6],[-10,4]]),'purple',(x,y)=>eye(x,y,-26,-24-f*.7,.52+Math.sin((x-y)*.5)*.09+vein(x,y,2,-4)),-6);b.blob(P([[0,0],[-28,0],[-38,12+f*.4],[-30,28+f*.3],[-20,22+f*.3],[-8,12]]),'voidlit',(x,y)=>eye(x,y,-25,12+f*.3,.42+Math.sin(x*.8)*.08+vein(x,y,0,0)),-7);
 b.blob(P([[6,-4],[18,-32-f],[32,-41-f],[40,-30-f*.8],[36,-16-f*.5],[24,-3],[10,4]]),'purple',(x,y)=>eye(x,y,27,-24-f*.7,.4+Math.sin((x+y)*.5)*.09+vein(x,y,6,-4)),-5);
 const c=(x0,y0,r0,x1,y1,r1,m,z,o)=>b.cap(x0+L,y0+Y,r0+e,x1+L,y1+Y,r1+e*.6,m,z,o),fz=(x,y)=>(hash(x*2,y*2)-.5)*.34;
 c(2,0,6.5,-4,20,2.4,'void',2,{b:.1,tex:(x,y)=>Math.sin((y-Y)*1.3)*.16});for(let i=0;i<9;i++)c(-1+i*1.4,-4+hash(i)*3,3.2,-2+i*1.9,2+hash(i,2)*5,.6,'white',4+hash(i,3),{b:-.18,tex:fz});c(9,-11,5.6,10,-11,5.6,'void',6,{b:.08,tex:fz});
 for(const[x,z]of[[8,5],[10,7]]){c(x,-16,.9,x+4,-23,.7,'bone',z);c(x+4,-23,.7,x+(z>6?9:1),-29,.3,'bone',z);for(let i=0;i<3;i++)c(x+3+i*1.4,-21-i*2.6,.4,x+6.4+i*1.2,-21.6-i*2.8,.25,'bone',z)}
 for(let i=0;i<4;i++){c(6+i*2,3+i*2,1.2,13+i*2.4,8+i*2.4,.8,'void',3);c(13+i*2.4,8+i*2.4,.8,12+i*2.6,14+i*2.6,.2,'purple',3)}
 {const x=12.6,y=-11.8;b.ell(x+L,y+Y,1.9,1.5,'voidlit',50,{b:.3});b.dab(x+L-.4,y+Y-.5,.8,.6,'white',5,90)}return b.out({crop:1,rim:'#b070ff'})}
// ---- the cached lookup everything else uses. pose is a POSE name, or one of the few built from them
const mountOf=(look,size)=>size==='keep'?null:look.mount||(CLASSES[look.cls]||{}).mount||null;
// way: 0 in profile, 1 coming towards us, -1 going away (the small sizes only)
function sprite(look,pose,size,t=0,scale=1,way=0){
 if(way){const q=!look.rig&&/\d$/.test(pose)?0:Math.round(t*8)%8/8;return once('~'+size+(look.id||JSON.stringify(look))+pose+q+'w'+way+(scale===1?'':scale),()=>look.rig==='hound'?houndFacing(q,pose,scale,way<0):look.rig==='moth'?mothFacing(q,pose,scale,way<0):drawFacing(look,size,pose,q,scale,mountOf(look,size),way<0))}
 const q=pose==='idle'?Math.round(t*8)%8/8:/\d$/.test(pose)?(pose.slice(-1)&3)/4:0,k='~'+size+(look.id||JSON.stringify(look))+pose+q+(scale===1?'':scale);
 return once(k,()=>{if(look.rig==='hound')return drawHound(size,q,/run|walk|strike|thrust|cast$/.test(pose)?(/run|walk/.test(pose)?'run':'strike'):'idle',scale);if(look.rig==='moth')return drawMoth(size,q,/strike|thrust|cast$/.test(pose)?'strike':'idle',scale);
  const P=pose==='idle'?mixPose(POSE.idle,POSE.idle2,.5+.5*Math.sin(q*TAU)):{...POSE[pose]},mt=mountOf(look,size);if(pose==='mine1'||pose==='mine2')Object.assign(P,POSE[pose==='mine1'?'work1':'work2'],{nw:1,tool:'pick'});if(pose==='build1'||pose==='build2')Object.assign(P,POSE[pose==='build1'?'work1':'work2'],{nw:1,tool:'hammer'});if(pose==='read')P.book=1;
  let ph=null;if(/^(walk|run)\d/.test(pose)){ph={k:pose[0]==='w'?'walk':'run',p:(pose.slice(-1)-1)/4};if(mt)Object.assign(P,mixPose(POSE.idle,POSE.idle2,(ph.p*2)%1),{lean:ph.k==='run'?16:8})}else ph={k:pose,p:q};
  if(pose.startsWith('walk')&&!mt){const m=mixPose(POSE['run'+pose[4]],POSE.idle,.5);Object.assign(P,m,{lean:7,nw:size==='keep'?1:0,dy:0})}if(pose==='stand')Object.assign(P,POSE.idle,{nw:1,af:[6,14],ab:[-8,4],lean:2,dy:.5});
  return drawFigure(look,P,size,q,scale,mt,ph)})}
