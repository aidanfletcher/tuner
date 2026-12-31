// icons.js: 16x16 icons, drawn with the same renderer as everything else.
'use strict';
const ICON={
 coin:b=>{b.ell(8,8,7,7,'gold',1,{tex:()=>.1});b.ell(8,8,5.5,5.5,'gold',8,{tex:(x,y)=>.42-(x+y-16)*.012});b.poly([[8,3.6],[9.2,6.8],[12.4,8],[9.2,9.2],[8,12.4],[6.8,9.2],[3.6,8],[6.8,6.8]],'gold',.42,14)},
 food:b=>{b.ell(8,10,5.4,4.6,'red',1);b.cap(8,5.5,.8,9.5,2.5,.8,'wood',2);b.ell(11.5,3.6,2.4,1.4,'green',3)},
 stone:b=>{b.poly([[2,12],[4,5],[9,3],[14,8],[13,13],[4,14]],'stone',(x,y)=>.85-(x*.03+y*.035),1);b.poly([[4,5],[9,3],[10,8],[6,9]],'stone',.85,2)},
 ore:b=>{b.ball(6,10,4,'copper',1);b.ball(11,8,3.4,'copper',2);b.ball(8,5,2.8,'copper',3)},
 lumen:b=>{b.poly([[8,1],[12,7],[9,15],[5,15],[4,7]],'frost',(x)=>x<8?.85:.5,1);b.poly([[12,6],[15,10],[13,15],[10,15]],'frost',.6,2)},
 gloam:b=>{b.ball(8,9,5.4,'purple',1,{tex:(x,y)=>Math.sin(x*.9+y*.7)*.16});b.ball(6,6,1.6,'voidlit',3,{b:.2});b.ball(11,3,1.5,'purple',2)},
 insight:b=>{b.ball(8,6.4,4.6,'gold',1,{b:.12});b.box(6,11,4,3.6,'steel',.55,2)},
 power:b=>b.poly([[9,1],[3,9],[7,9],[6,15],[13,6],[9,6]],'ember',(x,y)=>.92-y*.025,1),
 ember:b=>{b.poly([[8,1],[12,6],[13,10],[11,14],[5,14],[3,10],[5,7],[6,9]],'ember',(x,y)=>.35+y*.03,1);b.poly([[8,7],[10,11],[9,14],[7,14],[6,11]],'ember',.95,2)},
 dig:b=>{b.cap(4,14,1.2,10.5,5,1.1,'wood',1);b.cap(3,5,1,9,2.4,1.7,'steel',2);b.cap(9,2.4,1.7,14,8,1,'steel',2)},
 build:b=>{b.cap(4,14,1.3,10,6,1.2,'wood',1);b.poly([[6,3],[10,1],[15,7],[12,9]],'steel',(x,y)=>.85-y*.05,2)},
 jobs:b=>{b.box(3,2,10,13,'cream',.7,1);b.box(6,1,4,3,'gold',.6,2);for(let i=0;i<3;i++){b.box(5,6+i*3,2,1.4,['red','purple','navy'][i],.6,2,{bev:0});b.box(8,6+i*3,4,1,'leather',.35,2,{bev:0})}},
 crew:b=>{b.ball(5,6,2.8,'skin2',1);b.ell(5,13,4,3.6,'blue',0);b.ball(11,5,3,'skin1',3);b.ell(11,13,4.2,4,'red',2);b.ell(11,3.4,3,1.9,'hairbrn',5)},
 research:b=>{b.poly([[1,4],[8,5.5],[8,14],[1,12.5]],'cream',(x,y)=>.75-(y%3<1?.2:0),1);b.poly([[8,5.5],[15,4],[15,12.5],[8,14]],'cream',(x,y)=>.6-(y%3<1?.2:0),1);b.ball(8,3,2.4,'ember',3,{b:.2})},
 craft:b=>{for(let i=0;i<9;i++)b.box(2+i%3*4.3,2+(i/3|0)*4.3,3.6,3.6,i===4?'frost':i%2?'copper':'leather',.55,1)},
 chart:b=>{b.ball(8,8,6.6,'gold',0);b.ball(8,8,5.2,'cream',2,{b:.05});b.poly([[8,3],[9.5,8],[6.5,8]],'red',.6,5);b.poly([[8,13],[9.5,8],[6.5,8]],'navy',.55,5)},
 menu:b=>{for(let i=0;i<8;i++){const a=i*TAU/8;b.cap(8+Math.cos(a)*4,8+Math.sin(a)*4,1.4,8+Math.cos(a)*6.2,8+Math.sin(a)*6.2,1.3,'steel',0)}b.ball(8,8,4.8,'steel',1);b.ball(8,8,2,'black',4)},
 heart:b=>{b.ball(5.4,6,3.4,'red',1);b.ball(10.6,6,3.4,'red',1,{same:1});b.poly([[2.4,7.4],[13.6,7.4],[8,14.4]],'red',(x,y)=>.6-(x-8)*.04,1,{same:1})},
 bond:b=>{ICON.heart(b);b.ball(5,5,1.2,'rose',5,{b:.2})},
 shield:b=>{b.poly([[2,3],[8,1.5],[14,3],[13,10],[8,15],[3,10]],'steel',(x)=>x<8?.8:.5,1);b.box(7,3,2,10,'gold',.6,2)},
 swift:b=>{b.cap(5,3,2.2,6,10,2.2,'leather',1);b.cap(6,12,2,12,12.6,1.8,'leather',2);for(let i=0;i<3;i++)b.cap(4,5+i*2,.9,-0+i,3+i*2.4,.8,'white',3)},
 will:b=>{b.ell(8,8,7,4.2,'white',1);b.ball(8,8,3,'teal',4);b.ball(8,8,1.3,'black',7)},
 skill:b=>{b.ball(8,8,6.6,'red',0);b.ball(8,8,4.6,'white',2);b.ball(8,8,2.6,'red',5)},
 war:b=>{weapon(b,'sword',4,13,140,.42,1);weapon(b,'sword',12,13,220,.42,1)},
 star:b=>{const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?2.9:7;p.push([8+Math.cos(a)*r,8.4+Math.sin(a)*r])}b.poly(p,'gold',(x,y)=>.92-(x+y)*.025,1)},
 sun:b=>{for(let i=0;i<8;i++){const a=i*TAU/8;b.cap(8,8,1,8+Math.cos(a)*7,8+Math.sin(a)*7,.8,'ember',0)}b.ball(8,8,4,'ember',2,{b:.25})},
 storm:b=>{b.ball(5,6,3,'cloud',1);b.ball(10,5,3.8,'cloud',1);b.poly([[9,8],[6,12],[8,12],[7,16],[12,10],[9.5,10]],'gold',.9,4)},
 mend:b=>{b.box(3,2,10,12,'white',.7,1);b.box(7,4,2,8,'red',.6,2);b.box(4,7,8,2,'red',.6,2.1)},
 bird:b=>b.poly([[1,8],[7,6],[14,2],[10,8],[12,13],[7,10]],'white',(x,y)=>.95-y*.04,1),bell:b=>{b.cap(8,4,2,8,10,4.4,'gold',1);b.ball(8,14,1.4,'copper',0)},person:b=>{b.ball(8,5,3.2,'skin1',2);b.ell(8,13,5,4,'teal',1)},cloud:b=>{b.ball(5,9,3.6,'cloud',1);b.ball(10,7,4.4,'cloud',1);b.ball(12,10,3,'cloud',1)},
 pause:b=>{b.box(4,3,3,10,'cream',.8,1);b.box(9,3,3,10,'cream',.8,1)},play:b=>b.poly([[5,2],[13,8],[5,14]],'cream',.85,1),undo:b=>{b.cap(5,6,1.3,11,6,1.3,'cream',1);b.cap(11,6,1.3,12,12,1.3,'cream',1);b.poly([[6,2],[6,10],[1,6]],'cream',.8,2)},
 ballista:b=>{b.cap(2,14,1.2,13,4,1.2,'wood',1);b.poly([[11,2],[15,1],[14,6]],'ember',.8,3);b.cap(5,4,1.1,13,12,1.1,'gold',2)},
 grow:b=>{b.cap(8,14,1,8,6,.9,'green',1);b.ell(5,7,3.4,2,'green',2);b.ell(11.5,5,3.4,2,'green',2);b.box(3,13,10,2,'soil',.5,3)},study:b=>ICON.research(b),run:b=>ICON.menu(b),watch:b=>ICON.star(b),train:b=>ICON.war(b),
 sword:b=>weapon(b,'sword',3,13,135,.46,1),lance:b=>weapon(b,'lance',6,10,135,.3,1),axe:b=>weapon(b,'axe',4,13,150,.46,1),bow:b=>weapon(b,'bow',7,8,90,.33,0,{bow:.3}),staff:b=>weapon(b,'staff',7,9,150,.3,0),hammer:b=>weapon(b,'hammer',4,13,145,.46,1),light:b=>weapon(b,'staff',7,9,150,.3,0,{orb:'frost'}),fang:b=>{b.poly([[4,2],[9,3],[6,14]],'bone',.8,1);b.poly([[9,3],[13,2],[11,12]],'bone',.6,1)},
 trait:b=>{b.cap(8,14,1,8,5,1,'gold',1);b.ball(8,5,3.6,'rose',2)},
 it_poultice:b=>{b.ell(8,10,5,4.6,'cream',1);b.box(6,3,4,3,'leather',.6,2);b.box(7,8,2,5,'green',.6,4);b.box(5.5,9.5,5,2,'green',.6,4)},
 it_flask:b=>{b.ball(8,10,4.8,'ember',1);b.box(6.5,2,3,5,'white',.7,0);b.box(6,1,4,2,'leather',.6,3)},it_smoke:b=>{b.ball(8,11,4,'iron',1);b.ball(6,5,2.8,'stone',2);b.ball(10,4,2.6,'stone',2)},it_oil:b=>{b.ell(8,10,4,5,'purple',1);b.box(6.8,2,2.6,4,'steel',.6,2)},it_bread:b=>b.ell(8,9,6.6,4.4,'copper',1,{b:.06,tex:x=>x%4<1?-.2:0}),
 it_band:b=>ring(b,'steel'),it_pendant:b=>{ring(b,'steel',6,3.6);b.poly([[8,8],[11,11],[8,15],[5,11]],'frost',.75,4)},it_loop:b=>{ring(b,'copper');b.cap(4,12,.9,2,15,.9,'white',4)},it_knot:b=>{ring(b,'teal',6,3.4);ring(b,'teal',10.4,3.4)},it_heart:b=>{ICON.heart(b);b.ball(8,8,2,'ember',6,{b:.2})},it_fang:b=>b.poly([[5,2],[11,2],[9,10],[7,15]],'voidlit',(x)=>.9-(x-5)*.08,1),it_boots:b=>ICON.swift(b),it_hook:b=>{b.cap(8,2,1,8,11,1,'steel',1);b.cap(8,11,1,12,12,1,'steel',1);b.cap(12,12,1,13,7,.8,'steel',1)},it_lamp:b=>{b.box(4,5,8,9,'gold',.55,1);b.box(6,7,4,5,'ember',.95,2);b.cap(6,3,.8,10,3,.8,'iron',2)},it_lens:b=>{b.cap(9,9,1.2,14,14,1.3,'wood',0);b.ball(6.5,6.5,4.8,'gold',1);b.ball(6.5,6.5,3.4,'blue',4,{b:.15})},it_mirror:b=>{b.ell(8,7,5.4,6,'gold',1);b.ell(8,7,3.8,4.4,'frost',4,{b:.15});b.box(7,12,2,3,'gold',.5,0)},it_crown:b=>{b.poly([[2,13],[1,4],[5,8],[8,2],[11,8],[15,4],[14,13]],'gold',(x,y)=>.9-y*.03,1);b.ball(8,10,1.6,'ember',3,{b:.2})},
};
function ring(b,m,cy=8,r=5){for(let i=0;i<16;i++){const a=i*TAU/16,c=(i+1)*TAU/16;b.cap(8+Math.cos(a)*r,cy+Math.sin(a)*r,1.2,8+Math.cos(c)*r,cy+Math.sin(c)*r,1.2,m,1,{same:i>0})}}
ICON.mount=b=>{b.blob([[4,15],[4.4,9],[6.6,4.6],[9.4,3.6],[13.6,8],[13.4,10],[11.4,10.4],[9.4,9],[9.6,12],[10.4,15]],'haircop',x=>.72-x*.02,1);b.poly([[7.4,4.6],[7.8,1.2],[9.8,3.8]],'haircop',.6,1.2);for(let i=0;i<6;i++)b.cap(6.6-i*.5,3.4+i*2,1.2,4.6-i*.4,5+i*2,.7,'hairblk',2,{same:i>0});b.dab(9.6,5.8,1,1,'black',.1,9);b.cap(9.2,9,.5,12.4,6.6,.5,'gold',4)};
// spells: the shape says what it does, the gold pips say which circle it belongs to
const GLYPH={
 fire:b=>{b.poly([[8,.6],[11.6,5],[12.4,8.6],[10.6,12],[5.4,12],[3.6,8.6],[5,6],[6.2,7.4]],'ember',(x,y)=>.36+y*.035,1);b.poly([[8,6],[10,9],[9,11.8],[7,11.8],[6,9.4]],'ember',.96,2)},
 frost:b=>{for(let i=0;i<3;i++){const a=i*Math.PI/3+.52,c=Math.cos(a),s=Math.sin(a);b.cap(8-c*5.6,6.6-s*5.6,.8,8+c*5.6,6.6+s*5.6,.8,'frost',1+i*.1);for(const k of[-1,1])for(const q of[-1,1])b.cap(8+c*3.6*k,6.6+s*3.6*k,.55,8+c*5*k-s*2*q,6.6+s*5*k+c*2*q,.45,'frost',1.4)}b.ball(8,6.6,1.5,'white',4)},
 storm:b=>b.poly([[10,.4],[4,7],[7.4,7],[5.6,12.6],[12.4,5.4],[8.6,5.4]],'storm',(x,y)=>.95-y*.03,1),
 dark:b=>{b.ball(8,6.6,5.6,'voidlit',1,{b:-.16});b.ball(10,5.4,4.2,'void',4);b.ball(4.4,9.4,.9,'voidlit',5,{b:.3});b.ball(11,11,.7,'voidlit',5,{b:.3})}};
const FRAME=(b,m)=>{b.ball(8,7,7,m,-6,{b:m==='white'?.12:-.12,flat:.5});for(let i=0;i<24;i++){const a=i*15*D2R,q=a+15*D2R;b.cap(8+Math.cos(a)*7,7+Math.sin(a)*7,.55,8+Math.cos(q)*7,7+Math.sin(q)*7,.55,'gold',2,{same:i>0,b:-.04})}};
const spellArt=k=>b=>{const S=SPELLS[k],f=.62;FRAME(b,S.s==='b'?'navy':'white');if(S.s==='b'){const q=new Buf(16,16,3);GLYPH[S.el](q);b.lay(q,3,3.4,f)}else{const q=new Buf(16,16,3);ICON[S.i](q);b.lay(q,3,2.6,f)}for(let i=0;i<S.t;i++)b.ball(8+(i-(S.t-1)/2)*2.5,14.4,1.1,S.t>3?'ember':'gold',20,{b:.12})};
ICON.magic=b=>GLYPH.fire(b);ICON.black=b=>{FRAME(b,'navy');b.ball(8,7,3.8,'voidlit',3);b.ball(9.6,6,3,'void',7)};ICON.white=b=>{FRAME(b,'white');for(let i=0;i<8;i++){const a=i*TAU/8;b.cap(8,7,.6,8+Math.cos(a)*4.8,7+Math.sin(a)*4.8,.5,'gold',3)}b.ball(8,7,2.6,'gold',6,{b:.2})};
for(const k of SPELLK)ICON['sp_'+k]=spellArt(k);
const icon=n=>once('i:'+n,()=>{const b=new Buf(16,16,3);(ICON[n]||ICON.star)(b);return b.out({ao:1})});
const urlOf=(k,f)=>once('u:'+k,()=>f().toDataURL());
const ic=(n,st='')=>`<i class="ic" style="background-image:url(${urlOf('i'+n,()=>icon(n))});${st}"></i>`;
const face=(c,k='')=>`<i class="face ${k}" style="display:block;background-image:url(${urlOf('f'+c.look.id,()=>portrait(c.look))})"></i>`;
const foeFace=(u,k='')=>{const l=foeLook(u);return`<i class="face ${k}" style="display:block;background-image:url(${urlOf('ff'+l.id,()=>l.hum?portrait(l):hushPortrait(l))})"></i>`};
const roomArt=(id,l=1,w=96)=>`<img class="px" alt="" width="${w}" height="${w*2/3}" style="border-radius:10px" src="${urlOf('r'+id+l,()=>{const c=cv(RW,RH),g=c.getContext('2d');dr(g,roomStatic(id,l),0,0);roomLive(g,id,0,0,l,1.3,1);return c})}">`;
