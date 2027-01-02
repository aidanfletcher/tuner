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
// Everything is laid out in world units and painted at DEN pixels per unit.
const DEN=2;
const raw=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
const cv=(w,h)=>{const c=raw((w|0)*DEN,(h|0)*DEN),g=c.getContext('2d');g.scale(DEN,DEN);g.imageSmoothingEnabled=false;return c};
const dr=(g,c,x,y)=>g.drawImage(c,x,y,c.width/DEN,c.height/DEN);                                  // draw at natural size
const stand=(g,c,x,y,k=1)=>g.drawImage(c,x-c.ax*k,y-c.ay*k,c.width/DEN*k,c.height/DEN*k);          // draw a sprite by its feet
const snap=v=>Math.round(v*DEN)/DEN;
function pix(c,f){const g=c.getContext('2d'),w=c.width,h=c.height,im=g.createImageData(w,h),d=im.data;for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){const C=f((x+.5)/DEN,(y+.5)/DEN,x,y);if(C){d[k]=C[0];d[k+1]=C[1];d[k+2]=C[2];d[k+3]=255}}g.putImageData(im,0,0);return c}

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
const RAMPC={};const RN=Object.keys(RAMP);// f is the same ramp with in-between tones, for smooth forms
const FINE=13;RN.forEach((k,i)=>{const c=RAMP[k].map(hex);RAMPC[k]={i,c,f:Array.from({length:FINE},(_,j)=>{const q=j/(FINE-1)*5,a=Math.min(4,q|0);return[0,1,2].map(n=>lerp(c[a][n],c[a+1][n],q-a))}),shine:{steel:1,iron:.8,gold:1.1,copper:.7}[k]||0}});

const LX=-.52,LY=-.62,LZ=.59; // light from the upper left
class Buf{
 constructor(w,h,D=DEN){this.D=D;w=Math.ceil(w*D);h=Math.ceil(h*D);this.w=w;this.h=h;const n=w*h;this.z=new Float32Array(n).fill(-1e9);this.s=new Float32Array(n);this.m=new Int16Array(n).fill(-1);this.p=new Int16Array(n);this.part=1;this.rmin=0;this.ox=0;this.oy=0}
 put(x,y,z,m,s){if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;if(z<this.z[i])return;this.z[i]=z;this.s[i]=s;this.m[i]=m;this.p[i]=this.part}
 // tapered, lit capsule
 cap(x0,y0,r0,x1,y1,r1,mat,z=0,o={}){const D=this.D,ox=this.ox,oy=this.oy;
  x0=(x0+ox)*D;x1=(x1+ox)*D;y0=(y0+oy)*D;y1=(y1+oy)*D;r0=Math.max(r0*D,this.rmin);r1=Math.max(r1*D,this.rmin);if(!o.same)this.part++;
  const m=RAMPC[mat].i,dx=x1-x0,dy=y1-y0,L=dx*dx+dy*dy||1e-6,R=Math.max(r0,r1)+1,b=o.b||0,fl=o.flat??1,tx=o.tex,X1=Math.min(this.w-1,Math.max(x0,x1)+R),Y1=Math.min(this.h-1,Math.max(y0,y1)+R);
  for(let y=Math.max(0,Math.floor(Math.min(y0,y1)-R));y<=Y1;y++)for(let x=Math.max(0,Math.floor(Math.min(x0,x1)-R));x<=X1;x++){
   const px=x+.5,py=y+.5,t=clamp(((px-x0)*dx+(py-y0)*dy)/L,0,1),r=lerp(r0,r1,t),ex=px-x0-dx*t,ey=py-y0-dy*t,d=ex*ex+ey*ey;
   if(d>r*r)continue;const nx=ex/r,ny=ey/r,nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));
   let s=(nx*LX+ny*LY+nz*LZ)*.68*fl+(fl?.15:.5)+b;if(tx)s+=tx(px/D-ox,py/D-oy,t,nx,ny);this.put(x,y,z+nz*r*.35/D-(o.same&&(t===0||t===1)?.6:0),m,s)}
 }
 ball(x,y,r,mat,z=0,o){this.cap(x,y,r,x,y,r,mat,z,o)}
 // o.clip(x,y) keeps only part of it, such as a helmet's dome above the brow
 ell(cx,cy,rx,ry,mat,z=0,o={}){const D=this.D;cx=(cx+this.ox)*D;cy=(cy+this.oy)*D;rx*=D;ry*=D;if(!o.same)this.part++;const m=RAMPC[mat].i,b=o.b||0,a=(o.a||0)*D2R,ca=Math.cos(a),sa=Math.sin(a),R=a?Math.max(rx,ry):0,ex=R||rx,ey=R||ry;
  for(let y=Math.floor(cy-ey);y<=cy+ey;y++)for(let x=Math.floor(cx-ex);x<=cx+ex;x++){const qx=x+.5-cx,qy=y+.5-cy,ux=(qx*ca+qy*sa)/rx,uy=(qy*ca-qx*sa)/ry,d=ux*ux+uy*uy;if(d>1||o.clip&&!o.clip((x+.5)/D-this.ox,(y+.5)/D-this.oy))continue;const nx=ux*ca-uy*sa,ny=uy*ca+ux*sa,nz=Math.sqrt(1-d);
   let s=(nx*LX+ny*LY+nz*LZ)*.68+.15+b;if(o.tex)s+=o.tex((x+.5)/D-this.ox,(y+.5)/D-this.oy,ux,uy);this.put(x,y,z+nz*2,m,s)}}
 // flat polygon; shade is a number or f(x,y)
 poly(pts,mat,shade=.5,z=0,o={}){if(!o.same)this.part++;const D=this.D,ox=this.ox,oy=this.oy,m=RAMPC[mat].i,f=typeof shade==='function';let y0=1e9,y1=-1e9;for(const p of pts){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  for(let y=Math.floor((y0+oy)*D);y<=Math.ceil((y1+oy)*D);y++){const yy=(y+.5)/D-oy,xs=[];
   for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=yy)!==(b[1]<=yy))xs.push(a[0]+(yy-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
   xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.round((xs[k]+ox)*D);x<Math.round((xs[k+1]+ox)*D);x++)this.put(x,y,z,m,f?shade((x+.5)/D-ox,yy):shade)}}
 // smooth closed shape through the given points
 blob(pts,mat,shade,z,o){const q=[],n=pts.length;for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],c=pts[(i+1)%n],d=pts[(i+2)%n];for(let k=0;k<6;k++){const t=k/6,t2=t*t,t3=t2*t;q.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}this.poly(q,mat,shade,z,o)}
 // hand-placed marks: px fills one world unit, dab an exact little rectangle of at least one pixel
 px(x,y,mat,lvl,z=50){const D=this.D;x=Math.floor(x+this.ox)*D;y=Math.floor(y+this.oy)*D;for(let j=Math.floor(y);j<Math.floor(y+D);j++)for(let i=Math.floor(x);i<Math.floor(x+D);i++)this.put(i,j,z,RAMPC[mat].i,(lvl+.5)/6)}
 dab(x,y,w,h,mat,lvl,z=90){const D=this.D,W=Math.max(1,Math.round(w*D)),H=Math.max(1,Math.round(h*D)),X=Math.round((x+this.ox)*D-W/2),Y=Math.round((y+this.oy)*D-H/2);for(let j=0;j<H;j++)for(let i=0;i<W;i++)this.put(X+i,Y+j,z,RAMPC[mat].i,(lvl+.5)/6)}
 // draw another buffer of the same density into this one, shrunk by k
 lay(o,x,y,k){const D=this.D,w=o.w*k|0,h=o.h*k|0;this.part++;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=(j/k|0)*o.w+(i/k|0);if(o.m[q]>=0)this.put(i+Math.round(x*D),j+Math.round(y*D),o.z[q]+30,o.m[q],o.s[q])}}
 // snap to the fine ramps, polish metal, add contour shading and a coloured outline. o.crop trims the canvas and remembers where the origin was
 out(o={}){const{w,h}=this;let x0=0,y0=0,x1=w,y1=h;
  if(o.crop){x0=w;y0=h;x1=0;y1=0;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)if(this.m[i]>=0){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);x1=Math.min(w,x1+2);y1=Math.min(h,y1+2);if(x1<=x0){x0=y0=0;x1=y1=1}}
  const cw=x1-x0,ch=y1-y0,c=raw(cw,ch),g=c.getContext('2d'),im=g.createImageData(cw,ch),d=im.data,ol=o.outline!==false,rim=o.rim?hex(o.rim):null,ao=o.ao??1.6,M=this.m,N4=[-w,-1,1,w];
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*w+x,k=((y-y0)*cw+x-x0)*4,m=M[i];
   if(m<0){if(!ol)continue;let n=-1;if(y+1<h&&M[i+w]>=0)n=M[i+w];else if(y>0&&M[i-w]>=0)n=M[i-w];else if(x>0&&M[i-1]>=0)n=M[i-1];else if(x+1<w&&M[i+1]>=0)n=M[i+1];
    if(n>=0){const c0=o.line?hex(o.line):RAMPC[RN[n]].c[0];d[k]=c0[0]*.62;d[k+1]=c0[1]*.62;d[k+2]=c0[2]*.7;d[k+3]=255}continue}
   const R=RAMPC[RN[m]];let s=this.s[i];if(R.shine)s+=Math.sin((s-.2)*11.5)*.12*R.shine;let l=Math.floor(clamp(s,0,.999)*FINE);
   if(ao<90){let e=0;for(let q=0;q<4;q++){const st=N4[q],n1=i+st,n2=n1+st;if(q===1&&x<2||q===2&&x>w-3)continue;if(M[n1]>=0&&this.p[n1]!==this.p[i]&&this.z[n1]>this.z[i]+ao)e=Math.max(e,3);else if(M[n2]>=0&&this.p[n2]!==this.p[i]&&this.z[n2]>this.z[i]+ao)e=Math.max(e,1)}l=Math.max(0,l-e)}
   let C=R.f[l];if(rim&&this.s[i]<.62){const a=x+1>=w||M[i+1]<0?.62:x+2>=w||M[i+2]<0?.36:0;if(a)C=[lerp(C[0],rim[0],a),lerp(C[1],rim[1],a),lerp(C[2],rim[2],a)]}
   d[k]=C[0];d[k+1]=C[1];d[k+2]=C[2];d[k+3]=255}
  g.putImageData(im,0,0);const f=this.D;c.ax=(this.ox*f-x0)/DEN;c.ay=(this.oy*f-y0)/DEN;return c}
}
// value noise
function vnoise(x,y,s=0){const X=Math.floor(x),Y=Math.floor(y),u=smooth(x-X),v=smooth(y-Y);return lerp(lerp(hash(X,Y,s),hash(X+1,Y,s),u),lerp(hash(X,Y+1,s),hash(X+1,Y+1,s),u),v)}
const fbm=(x,y,s=0)=>vnoise(x,y,s)*.55+vnoise(x*2.1,y*2.1,s+7)*.28+vnoise(x*4.3,y*4.3,s+13)*.17;
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const bayer=(x,y)=>BAYER[(y&3)*4+(x&3)];
const tinted=(c,col,a=1)=>{const o=raw(c.width,c.height),g=o.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,o.width,o.height);o.ax=c.ax;o.ay=c.ay;return o};
// Everything drawn is kept. Keys starting with ~ are many and cheap to redraw, so the least recently used go first once they fill about 90 MB.
const memo=new Map();let memoPx=0;const once=(k,f)=>{const tmp=k[0]==='~';let v=memo.get(k);if(v!==undefined){if(tmp){memo.delete(k);memo.set(k,v)}return v}v=f();memo.set(k,v);if(tmp){memoPx+=v.width*v.height||0;if(memoPx>22e6)for(const[q,c]of memo)if(q[0]==='~'&&q!==k){memo.delete(q);memoPx-=c.width*c.height||0;if(memoPx<17e6)break}}return v};
// soft round light sprite, cached by colour and radius
const glow=(col,r)=>once('g'+col+(r|0),()=>{r|=0;const c=cv(r*2,r*2),g=c.getContext('2d'),q=g.createRadialGradient(r,r,0,r,r,r),[a,b,d]=hex(col);q.addColorStop(0,`rgba(${a},${b},${d},1)`);q.addColorStop(.25,`rgba(${a},${b},${d},.55)`);q.addColorStop(.6,`rgba(${a},${b},${d},.15)`);q.addColorStop(1,`rgba(${a},${b},${d},0)`);g.fillStyle=q;g.fillRect(0,0,r*2,r*2);return c});
