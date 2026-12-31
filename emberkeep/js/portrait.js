// portrait.js: 64x64 busts, lit by the same renderer as the sprites.
'use strict';
const PBG={Duelist:['#1b2a55','#4a7ab0'],Warden:['#3a1330','#a8433f'],Reaver:['#142f33','#5b9650'],Ranger:['#22301f','#9aa050'],Emberseer:['#2a1548','#b0567a'],Mender:['#27406a','#c9b98a'],Tinker:['#0f2f3f','#d08a4a'],Skyrider:['#1a2f66','#8cc4dc']};
function portrait(look){return once('p'+look.id+look.cls+(look.tier||0),()=>{
 const b=new Buf(64,64),r=rng((look.seed||1)*977+5),cls=look.cls,T=look.tier||0,sk=look.skin,hr=look.hair,cloth=look.cloth||'blue',trim=look.trim||'gold',metal=T>1?'gold':T>0?'steel':'iron',fem=look.g==='f';
 const X=32,Y=29,jaw=fem?8.6:look.g==='m'?10.6:9.6,hw=11.8,m=(f)=>{f(-1);f(1)};
 const st=look.style||0,cap=(x0,y0,r0,x1,y1,r1,mt,z,o)=>b.cap(X+x0,Y+y0,r0,X+x1,Y+y1,r1,mt,z,o);
 // rear hair
 if(st===1){m(k=>cap(k*9,-4,7,k*13,24,5,hr,-12,{tex:(x,y)=>Math.sin(x*1.6+y*.12)*.14}));cap(0,6,10,0,22,11,hr,-14,{b:-.2})}
 if(st===2){cap(8,-10,6,19,-4,6,hr,-12);cap(19,-4,6,20,20,2.5,hr,-12,{tex:(x,y)=>Math.sin(x*1.5)*.14})}
 if(st===4)b.ball(X+2,Y-19,7.5,hr,-8,{tex:(x,y)=>Math.sin((x-y)*1.1)*.12});
 if(st===5)for(let i=0;i<15;i++){const a=(-205+i*17)*D2R;b.ball(X+Math.cos(a)*14,Y-3+Math.sin(a)*15,5.6,hr,-6+hash(i,3)*2,{tex:(x,y)=>(hash(x|0,y|0)-.5)*.18})}
 // shoulders
 const wide=cls==='Warden'||cls==='Reaver'?1.12:fem?.9:1;
 if(look.cape)m(k=>cap(k*10,26,8,k*25*wide,37,9,look.cape,-4,{tex:(x,y)=>Math.sin(x*.8)*.08}));
 const bare=cls==='Reaver';b.ell(X,Y+37,23*wide,16,cls==='Warden'?metal:cloth,0,{tex:(x,y)=>Math.sin(x*.5+y*.2)*.05});m(k=>b.ell(X+k*18*wide,Y+33,8.6,9.5,bare?sk:cls==='Warden'?metal:cloth,1));
 cap(0,6,5.6*(fem?.82:1.05),0,21,6.4*(fem?.82:1.05),sk,3,{b:-.14});
 // class dress
 if(cls==='Warden'){cap(-8,21,3,8,21,3,metal,8,{b:.1});cap(-6,18,2.4,6,18,2.4,'gold',7);m(k=>{b.ell(X+k*20,Y+28,9.5,7.6,metal,10,{b:.08});cap(k*12,31,1,k*28,31,1,'gold',16)});cap(0,25,.8,0,36,.8,'gold',12)}
 else if(cls==='Reaver'){for(let i=0;i<22;i++){const a=i/21*2-1;b.ball(X+a*21,Y+23+Math.abs(a)*4+hash(i)*3,4,'haircop',7+hash(i,1),{tex:(x,y)=>(hash(x|0,y|0,4)-.5)*.4})}cap(-12,24,1.8,12,37,1.8,'leather',12);b.ball(X,Y+31,3.2,'gold',14,{b:.1})}
 else if(cls==='Ranger'){m(k=>cap(k*2,24,5,k*14,21,5.5,trim==='gold'?'olive':trim,7,{tex:(x,y)=>Math.sin(x*.7)*.1}));b.ball(X,Y+25,3,'gold',14,{b:.1});cap(-20,18,2,-16,34,3,'leather',2);for(let i=0;i<3;i++)cap(-21-i*2.4,8+i,1.1,-22-i*2.6,14,1.6,['red','white','red'][i],3)}
 else if(cls==='Emberseer'){m(k=>b.poly([[X+k*3,Y+34],[X+k*8,Y+13],[X+k*15,Y+16],[X+k*19,Y+35]],cloth,(x)=>.5-k*(x-X)*.012*k,6));m(k=>cap(k*8,14,1,k*4,34,1,'gold',9));b.ball(X,Y+27,3,'ember',12,{b:.2})}
 else if(cls==='Mender'){m(k=>cap(k*1,24,3.6,k*15,22,5,trim==='gold'?'gold':trim,7));b.poly([[X-3,Y+24],[X+3,Y+24],[X+4,Y+36],[X-4,Y+36]],'gold',(x)=>.7-(x-X)*.05,10);b.ball(X,Y+24,2.4,'frost',14,{b:.2})}
 else if(cls==='Tinker'){m(k=>cap(k*8,20,2.6,k*11,36,3,'leather',8));m(k=>b.ball(X+k*9,Y+27,1.8,'gold',14,{b:.1}));cap(-6,21,2.6,6,21,2.6,'red',9)}
 else if(cls==='Skyrider'){m(k=>cap(k*3,24,4.4,k*15,18,5.4,'white',7,{tex:(x,y)=>(hash(x|0,y|0)-.5)*.3}));cap(-5,28,1,5,28,1,'gold',14);m(k=>{for(let i=0;i<4;i++)cap(k*(18+i*2),24-i*2,2.2,k*(28+i),13+i*5,1.3,'frost',2-i*.2)})}
 else{m(k=>b.poly([[X+k*1,Y+36],[X+k*5,Y+16],[X+k*13,Y+21],[X+k*9,Y+30]],trim==='gold'?'white':trim,.7,8));m(k=>b.ell(X+k*20,Y+29,7,4.6,T>0?metal:'leather',9));m(k=>cap(k*14,31,.8,k*26,31,.8,'gold',14))}
 if(look.scarf)cap(-9,20,4,9,20,4,look.scarf,15,{tex:(x,y)=>Math.sin(x*.9+y)*.1});
 // head
 m(k=>b.ell(X+k*(hw+.2),Y+1.5,2.6,3.8,sk,9,{b:-.08}));
 b.ell(X,Y-4,hw,12.5,sk,12);b.cap(X-3,Y+4,jaw*.86,X+3,Y+4,jaw*.86,sk,12.4,{same:1});b.cap(X-(jaw-8)*.8,Y+10.4,3.4,X+(jaw-8)*.8,Y+10.4,3.4,sk,13.3,{same:1,b:.03});
 // features, stamped by hand
 const P=(x,y,mt,l)=>b.px(X+x,Y+y,mt,l,95),ey=1,ec=look.eye||'navy',young=look.age!=='old',mood=look.mood||0;
 for(const k of[-1,1]){const e=k<0?-7:3; // 4 wide eyes
  for(let i=0;i<4;i++)P(e+i,ey-2,'black',i===(k<0?0:3)?1:0);if(fem)P(k<0?e-1:e+4,ey-2,'black',1);if(fem)P(k<0?e-1:e+4,ey-3,'black',2);
  for(let y=0;y<3;y++)for(let i=0;i<4;i++)P(e+i,ey-1+y,'white',y===0?3:4);
  const p=e+1;for(let y=0;y<3;y++){P(p,ey-1+y,ec,y===0?1:2);P(p+1,ey-1+y,ec,y===0?1:y===1?2:4)}P(p,ey-1,'black',0);P(p+1,ey,'black',0);P(p,ey,ec,3);P(p,ey-1,'white',5);
  P(e+(k<0?0:3),ey+1,sk,2);for(let i=0;i<4;i++)P(e+i,ey+2,sk,i&&i<3?1:2);for(let i=0;i<4;i++)P(e+i,ey-3,sk,2);
  const bw=k<0?[0,0,1,1,2]:[2,1,1,0,0],tilt=mood===1?1:mood===2?-1:0;for(let i=0;i<5;i++){const inner=k<0?i:4-i,d=tilt>0?(inner>2?1:0):tilt<0?(inner>2?-1:0):0;P((k<0?-8:3)+i,ey-6+d+(inner===0?1:0),hr,1);if(!fem&&inner>0&&inner<4)P((k<0?-8:3)+i,ey-5+d,hr,2)}
 }
 P(1,4,sk,2);P(1,5,sk,2);P(1,6,sk,1);P(0,6,sk,1);P(-1,6,sk,2);P(-1,3,sk,5);P(-1,4,sk,5);P(-1,5,sk,5);P(0,7,sk,2);
 const lip=fem?'rose':sk;for(let i=-3;i<=2;i++)P(i,9.5,sk==='skin4'?'black':sk,sk==='skin4'?1:1);for(let i=-2;i<=1;i++)P(i,10.5,lip,3);if(mood===0){P(-4,8.5,sk,1);P(3,8.5,sk,1)}else if(mood===1){P(-4,10,sk,1);P(3,10,sk,1)}else{P(3,8.5,sk,1)}
 if(sk==='skin1'||sk==='skin2')for(const x of[-9,-8,7,8])P(x,5,'rose',sk==='skin1'?4:3);
 if(!young){for(const x of[-9,8])P(x,3,sk,2);P(-5,6.5,sk,2);P(-6,7.5,sk,2);P(4,6.5,sk,2);P(5,7.5,sk,2)}
 if(look.scar){for(let i=0;i<7;i++)P(5+i*.3,-4+i*1.6,'rose',i%2?4:3)}
 if(look.freck)for(const[x,y]of[[-7,5],[-5,6],[-3,4],[5,5],[7,6],[3,4]])P(x,y,sk,2);
 if(look.beard){for(let i=0;i<13;i++){const a=i/12*Math.PI;b.cap(X+Math.cos(a)*10.4,Y+4.5+Math.sin(a)*5,2.7,X+Math.cos(a)*8.6,Y+8+Math.sin(a)*(9.5+hash(i)*2),1.8,hr,20,{tex:(x,y)=>Math.sin(x*1.9)*.13})}cap(-5,8,1.5,-.5,7.4,1.7,hr,24);cap(5,8,1.5,.5,7.4,1.7,hr,24)}
 // front hair
 const H=(x0,y0,r0,x1,y1,r1,z=22)=>cap(x0,y0,r0,x1,y1,r1,hr,z,{tex:(x,y)=>Math.sin(x*1.5-y*.5)*.1});
 const helm=cls==='Warden'&&T>0,hood=cls==='Ranger'&&T>0;
 if(hood){for(let i=0;i<15;i++){const a=(-215+i*17.8)*D2R;cap(Math.cos(a)*14,-4+Math.sin(a)*15,4.6,Math.cos(a)*15.5,-3+Math.sin(a)*16,5,cloth,26)}}
 if(st===7)b.ell(X,Y-9,hw+.3,8.6,hr,13.5,{b:-.12});
 else if(!helm){b.ell(X,Y-11,hw+1.4,8.4,hr,16,{tex:(x,y)=>Math.sin(x*1.3)*.09});m(k=>H(k*11.4,-9,3.4,k*12,st===6?11:st===1?13:-1,st===6?3.6:2.1,20));}
 if(!helm&&!hood||helm){if(!helm){
  if(st===0){H(6,-15,5,-10,-10,2.8);H(8,-14,4.6,11,-7,2.2);H(0,-17,4.6,-6,-15,3.6)}
  if(st===1||st===4){H(2,-16,4.6,-10,-6,2);H(2,-16,4.6,11,-6,2.2)}
  if(st===2){H(8,-15,5,-9,-9,2.4);H(7,-16,4,11,-8,2);}
  if(st===3)for(let i=0;i<9;i++){const a=(-196+i*25)*D2R;H(Math.cos(a)*8,-10+Math.sin(a)*7,4.6,Math.cos(a)*17,-10+Math.sin(a)*17,.7,18+i*.1)}
  if(st===3){H(-3,-14,3.4,-7,-6,.8);H(3,-14,3.4,3,-7,.8);H(8,-13,3,10,-5,.8)}
  if(st===5)for(let i=0;i<7;i++)b.ball(X-11+i*3.7,Y-11.5-Math.sin(i/6*Math.PI)*2.5,3.9,hr,20+hash(i),{tex:(x,y)=>(hash(x|0,y|0,2)-.5)*.2});
  if(st===6){for(let i=0;i<6;i++)H(-8+i*3.4,-15,3.6,-9.5+i*3.9,-6.4,1.9,21+i*.1)}}
 }
 if(helm){b.ell(X,Y-10,hw+3.4,11.5,metal,24,{b:.04});cap(-14,-5,1.7,14,-5,1.7,'gold',30);cap(0,-21,1.2,0,-7,1.2,'gold',31);m(k=>cap(k*13.2,-3,2.8,k*11.8,9,2.6,metal,23));for(let i=0;i<6;i++)cap(-1+i*2.2,-22-Math.sin(i/5*3)*3,3.4,2+i*2.8,-20,2,cloth,22-i*.1)}
 if(cls==='Tinker'){cap(-13,-10,1.4,13,-10,1.4,'leather',28);m(k=>{b.ball(X+k*5.4,Y-11.5,4.6,'gold',29);b.ball(X+k*5.4,Y-11.5,3.1,'frost',32,{b:.12})})}
 if(cls==='Emberseer'&&T>0){b.ell(X,Y-14,23,4.6,cloth,30);cap(0,-17,10,9,-31,3,cloth,29);cap(-10,-16.5,1.5,10,-16.5,1.5,'gold',36)}
 if(cls==='Mender'){cap(-11,-10,1,11,-10,1,'gold',30,{b:.1});b.ball(X,Y-10.6,2.1,'frost',33,{b:.2})}
 if(cls==='Skyrider'&&T>0)m(k=>{for(let i=0;i<3;i++)cap(k*12,-9+i*2,1.7,k*(21-i),-20+i*6,1,'white',27-i)});
 if(look.g==='f'&&r()<.6||look.earring)m(k=>b.ball(X+k*12.4,Y+7,1.2,'gold',26,{b:.2}));
 const fg=b.out({rim:'#ffbe80'}),c=cv(64,64),g=c.getContext('2d'),[c0,c1]=PBG[cls]||['#222','#666'];
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){const d=clamp(1-Math.hypot(x-20,y-16)/62,0,1)+Math.sin((x+y)*.28)*.018,q=clamp(Math.floor(d*7+bayer(x,y)*.9)/7,0,1);g.fillStyle=once('mx'+c0+c1+q.toFixed(2),()=>mixHex(c0,c1,q));g.fillRect(x,y,1,1)}
 g.drawImage(fg,0,0);return c})}
function hushPortrait(look){return once('hp'+look.id,()=>{const c=cv(64,64),g=c.getContext('2d');for(let y=0;y<64;y++)for(let x=0;x<64;x++){const d=clamp(1-Math.hypot(x-32,y-30)/46,0,1),q=Math.floor(d*6+bayer(x,y))/7;g.fillStyle=once('mh'+q.toFixed(2),()=>mixHex('#0a0716','#54307a',q));g.fillRect(x,y,1,1)}
 const s=sprite(look,'idle','big',0);if(look.rig)g.drawImage(s,look.rig==='moth'?66-40:66-22,look.rig==='moth'?18:52,64,64,0,0,64,64);else{ // frame the head: find the top of the figure, then centre on what is just below it
  const D=s.getContext('2d').getImageData(44,0,48,s.height).data;let top=0,sx=0,n=0;while(top<90&&![...Array(48).keys()].some(x=>D[(top*48+x)*4+3]>99))top++;for(let y=top;y<top+16;y++)for(let x=0;x<48;x++)if(D[(y*48+x)*4+3]>99){sx+=x;n++}g.drawImage(s,Math.round(44+sx/(n||1))-18,top-5,36,36,0,0,64,64)}return c})}
