// px.js: the little renderer behind all the art. Shapes are lit like solid
// forms, then snapped to hand-picked colour ramps and outlined, so everything
// in the game shares one light source and one palette.
'use strict';
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
const smooth=t=>t*t*(3-2*t), D2R=Math.PI/180;
function rng(seed){let s=seed>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y=0,z=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mixHex=(a,b,t)=>{const A=hex(a),B=hex(b);return'#'+[0,1,2].map(i=>Math.round(lerp(A[i],B[i],t)).toString(16).padStart(2,'0')).join('')};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};

// Ramps run dark to light and drift in hue: cool shadows, warm lights.
const RAMP={
 skin1:['#5b2a35','#8a4540','#b86a50','#dc9670','#f3bd92','#ffe0bd'],
 skin2:['#43202c','#6f3532','#985238','#bd774c','#d99c6a','#f2c592'],
 skin3:['#2c1624','#4a2429','#6d382f','#8f5238','#b07249','#d09765'],
 skin4:['#1e1020','#331a26','#4d2a2c','#6b3f34','#8c5a44','#b07d5e'],
 steel:['#1c2136','#333c58','#54627f','#8194ab','#b5c7d3','#eef8f8'],
 iron:['#17182a','#292c42','#42465c','#62687c','#8b929f','#bfc6c9'],
 gold:['#40202c','#74392b','#b0662a','#e0a03a','#f8d368','#fff6bd'],
 leather:['#23131f','#40222a','#653a31','#8c5a3d','#b38152','#d9ad75'],
 wood:['#24141f','#3f2429','#5f3a30','#83563c','#a97a50','#d0a672'],
 red:['#2b0f28','#561633','#8c2239','#c23a40','#e86a52','#ffa67c'],
 crimson:['#210d22','#430f2c','#701735','#a0283f','#cc4a4e','#f0806c'],
 blue:['#141437','#1f2a5e','#2b4c8c','#3b7ab8','#62ade0','#a9e2f6'],
 navy:['#0e1029','#181f47','#253468','#38528c','#5a7eb4','#93b6da'],
 teal:['#0c1c33','#123a4c','#1a6064','#2a8c7f','#58ba9c','#a6e6c0'],
 green:['#10202c','#1c3f3a','#2f6440','#4f8f48','#86ba58','#cbe486'],
 olive:['#1b1c26','#33392f','#525b37','#7c8544','#aab05e','#dcd98c'],
 purple:['#1c1038','#361c5a','#583083','#8450ab','#b680d0','#e6b9ea'],
 rose:['#321231','#5f1f45','#953758','#c65a70','#ea8f92','#ffc9bb'],
 white:['#3a3554','#625f82','#948fae','#c4c0d2','#e6e4ea','#ffffff'],
 cream:['#4a3040','#7a5450','#ab8268','#d5b18a','#f0d8b0','#fff5da'],
 black:['#0b0a18','#151427','#232238','#36364e','#525469','#7b7f90'],
 void:['#07060f','#0f0c1d','#1a1430','#2a1f4a','#44336b','#6d5698'],
 voidlit:['#2a0f4a','#4c1a78','#7a30a8','#ad56d2','#dc90f0','#fbd9ff'],
 ember:['#5a1226','#a02a24','#e05a22','#ff9430','#ffcf58','#fffbd0'],
 frost:['#1c2a5a','#2c558c','#4a90bf','#80c4dd','#bce8ee','#f6ffff'],
 storm:['#2a1c5c','#4b3a96','#7a6cd0','#b0a6f2','#dcd8ff','#ffffff'],
 bone:['#332a3c','#5c4d58','#8b7a78','#b8a898','#dccfb6','#f8f0da'],
 hairblk:['#0d0b1a','#1a1729','#2a273f','#40405c','#62688a','#93a0b8'],
 hairbrn:['#1d0f1c','#372028','#563431','#7b4d3b','#a5714c','#cf9e68'],
 hairred:['#2e0f20','#5c1d28','#93342b','#c75a32','#ea8b48','#ffc27c'],
 hairbld:['#4a2a2e','#7f5034','#b58241','#ddb25a','#f6dc88','#fff6c4'],
 hairwht:['#3d3b5a','#666a8c','#959cb8','#c2cad9','#e5ecf0','#ffffff'],
 haircop:['#2b1424','#532a2c','#844732','#b06d3e','#d59a58','#f3cb88'],
 hairteal:['#0d1c30','#143a48','#1f5f66','#34897f','#66b698','#b4e4c0'],
 stone:['#1d1c30','#33334a','#4e5066','#707585','#98a0a6','#c8cfca'],
 rock:['#1a1626','#2e2638','#483b4a','#66555c','#8a7772','#b5a291'],
 soil:['#1e1220','#351f29','#51312f','#724a3a','#956a4b','#bb9165'],
 deep:['#101022','#1c1c36','#2c2f4e','#434a6a','#626e8c','#8d9cb2'],
 copper:['#36182a','#64303a','#9c5038','#d0804a','#f0b070','#ffdfa8'],
 cloud:['#8a86b8','#aaa6cc','#cac6de','#e4e0ea','#f6f2f2','#ffffff'],
};
const RAMPC={};const RN=Object.keys(RAMP);RN.forEach((k,i)=>{RAMPC[k]={i,c:RAMP[k].map(hex)}});

const LX=-.52,LY=-.62,LZ=.59; // light from the upper left
class Buf{
 constructor(w,h){this.w=w;this.h=h;const n=w*h;this.z=new Float32Array(n).fill(-1e9);this.s=new Float32Array(n);this.m=new Int16Array(n).fill(-1);this.p=new Int16Array(n);this.part=1;this.ox=0;this.oy=0}
 put(x,y,z,m,s){if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;if(z<this.z[i])return;this.z[i]=z;this.s[i]=s;this.m[i]=m;this.p[i]=this.part}
 // tapered, lit capsule
 cap(x0,y0,r0,x1,y1,r1,mat,z=0,o={}){
  x0+=this.ox;x1+=this.ox;y0+=this.oy;y1+=this.oy;if(!o.same)this.part++;
  const m=RAMPC[mat].i,dx=x1-x0,dy=y1-y0,L=dx*dx+dy*dy||1e-6,R=Math.max(r0,r1)+1,b=o.b||0,fl=o.flat??1,tx=o.tex;
  for(let y=Math.floor(Math.min(y0,y1)-R);y<=Math.max(y0,y1)+R;y++)for(let x=Math.floor(Math.min(x0,x1)-R);x<=Math.max(x0,x1)+R;x++){
   const px=x+.5,py=y+.5,t=clamp(((px-x0)*dx+(py-y0)*dy)/L,0,1),r=lerp(r0,r1,t),ex=px-x0-dx*t,ey=py-y0-dy*t,d=ex*ex+ey*ey;
   if(d>r*r)continue;const nx=ex/r,ny=ey/r,nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));
   let s=(nx*LX+ny*LY+nz*LZ)*.68*fl+(fl?.15:.5)+b;if(tx)s+=tx(px-this.ox,py-this.oy,t);this.put(x,y,z+nz*r*.35,m,s)}
 }
 ball(x,y,r,mat,z=0,o){this.cap(x,y,r,x,y,r,mat,z,o)}
 ell(cx,cy,rx,ry,mat,z=0,o={}){cx+=this.ox;cy+=this.oy;if(!o.same)this.part++;const m=RAMPC[mat].i,b=o.b||0;
  for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry,d=nx*nx+ny*ny;if(d>1)continue;const nz=Math.sqrt(1-d);
   let s=(nx*LX+ny*LY+nz*LZ)*.68+.15+b;if(o.tex)s+=o.tex(x+.5-this.ox,y+.5-this.oy);this.put(x,y,z+nz*2,m,s)}}
 // flat polygon; shade is a number or f(x,y)
 poly(pts,mat,shade=.5,z=0,o={}){if(!o.same)this.part++;const m=RAMPC[mat].i,f=typeof shade==='function';let y0=1e9,y1=-1e9;for(const p of pts){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  for(let y=Math.floor(y0+this.oy);y<=Math.ceil(y1+this.oy);y++){const yy=y+.5-this.oy,xs=[];
   for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=yy)!==(b[1]<=yy))xs.push(a[0]+(yy-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
   xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.round(xs[k]+this.ox);x<Math.round(xs[k+1]+this.ox);x++)this.put(x,y,z,m,f?shade(x+.5-this.ox,yy):shade)}}
 px(x,y,mat,lvl,z=50){this.put(Math.floor(x+this.ox),Math.floor(y+this.oy),z,RAMPC[mat].i,(lvl+.5)/6)}
 // snap to ramps, add contour shading and a coloured outline
 out(o={}){const{w,h}=this,c=cv(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,ol=o.outline!==false,rim=o.rim?hex(o.rim):null,ao=o.ao??1.6;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,k=i*4,m=this.m[i];
   if(m<0){if(!ol)continue;let n=-1;for(const[a,b]of[[0,-1],[-1,0],[1,0],[0,1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const q=this.m[Y*w+X];if(q>=0){n=q;if(b===-1)break}}
    if(n>=0){const c0=o.line?hex(o.line):RAMPC[RN[n]].c[0];d[k]=c0[0]*.62;d[k+1]=c0[1]*.62;d[k+2]=c0[2]*.7;d[k+3]=255}continue}
   const R=RAMPC[RN[m]].c;let l=Math.floor(clamp(this.s[i],0,.999)*6);
   if(ao<90){let edge=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(this.m[j]>=0&&this.p[j]!==this.p[i]&&this.z[j]>this.z[i]+ao)edge=1}
    if(edge)l=Math.max(0,l-(l>2?2:1))}
   let C=R[l];
   if(rim){const X=x+1;if((X>=w||this.m[y*w+X]<0)&&this.s[i]<.62)C=[lerp(C[0],rim[0],.6),lerp(C[1],rim[1],.6),lerp(C[2],rim[2],.6)]}
   d[k]=C[0];d[k+1]=C[1];d[k+2]=C[2];d[k+3]=255}
  g.putImageData(im,0,0);return c}
}
// value noise
function vnoise(x,y,s=0){const X=Math.floor(x),Y=Math.floor(y),u=smooth(x-X),v=smooth(y-Y);return lerp(lerp(hash(X,Y,s),hash(X+1,Y,s),u),lerp(hash(X,Y+1,s),hash(X+1,Y+1,s),u),v)}
const fbm=(x,y,s=0)=>vnoise(x,y,s)*.55+vnoise(x*2.1,y*2.1,s+7)*.28+vnoise(x*4.3,y*4.3,s+13)*.17;
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const bayer=(x,y)=>BAYER[(y&3)*4+(x&3)];
const flipX=c=>{const o=cv(c.width,c.height),g=o.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return o};
const tinted=(c,col,a=1)=>{const o=cv(c.width,c.height),g=o.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,o.width,o.height);return o};
const memo=new Map();const once=(k,f)=>{let v=memo.get(k);if(v===undefined){if(memo.size>2600){let n=0;for(const q of memo.keys()){if(q[0]==='~'){memo.delete(q);if(++n>600)break}}}v=f();memo.set(k,v)}return v};
// soft round light sprite, cached by colour and radius
const glow=(col,r)=>once('g'+col+(r|0),()=>{r|=0;const c=cv(r*2,r*2),g=c.getContext('2d'),q=g.createRadialGradient(r,r,0,r,r,r),[a,b,d]=hex(col);q.addColorStop(0,`rgba(${a},${b},${d},1)`);q.addColorStop(.25,`rgba(${a},${b},${d},.55)`);q.addColorStop(.6,`rgba(${a},${b},${d},.15)`);q.addColorStop(1,`rgba(${a},${b},${d},0)`);g.fillStyle=q;g.fillRect(0,0,r*2,r*2);return c});
