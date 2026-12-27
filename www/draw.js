/* Draws a snake scale by scale from its real markings. drawSnake = whole animal, drawSkin = close-up. */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixc=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),fr=x=>x-Math.floor(x);
const cache={},H=h=>cache[h]||(cache[h]=hex(h)),rgb=(c,k=1)=>`rgb(${c.map(x=>Math.max(0,Math.min(255,x*k))|0).join()})`;
const rnd=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const rn2=(a,b)=>fr(Math.sin(a*127.1+b*311.7)*43758.5453);
/* Each pattern: (s = distance from neck in half-widths, v = -1..1 across the back, u = 0..1 along body, i,j = scale) -> colour */
const PAT={
plain:o=>(s,v)=>mixc(H(o.c),H(o.side||o.c),Math.pow(Math.abs(v),2.4)),
fleck:o=>(s,v,u,i,j)=>rn2(i,j)<(o.f||.28)?H(o.c2):mixc(H(o.c),H(o.side),Math.pow(Math.abs(v),2)),
bands:o=>{const T=o.b.reduce((a,b)=>a+b[1],0);return(s,v,u,i,j)=>{if(o.first&&s<o.first[1])return H(o.first[0]);let x=s+(o.ragged?Math.sin(v*5+Math.floor(s/T)*2)*o.ragged:0);x=fr(x/T)*T;for(const[c,w]of o.b){if(x<w)return H(c);x-=w}return H(o.b[0][0])}},
chev:o=>(s,v)=>{const x=fr((s-Math.abs(v)*o.k)/o.p);return x<o.w?H(o.c):o.rim&&x<o.w+.17?H(o.rim):H(o.bg)},
blotch:o=>(s,v)=>{const a=Math.abs(v),x=(fr(s/o.p)-.5)*o.p,d=Math.hypot(x/o.r,v/o.h);if(d<(o.edge?.72:1))return H(o.fill);if(o.edge&&d<1)return H(o.edge);if(o.rim&&d<1.24)return H(o.rim);
 if(o.side){const y=(fr(s/o.p+.5)-.5)*o.p,e=Math.hypot(y/(o.r*.75),(a-.86)/.24);if(e<1)return H(e<.72||!o.edge?o.fill:o.edge)}
 if(o.wave&&Math.abs(a-.72-.13*Math.cos(s/o.p*6.283))<.09)return H(o.wave);return H(o.bg)},
diamond:o=>(s,v)=>{const x=Math.abs(fr(s/o.p)-.5)*2,a=Math.abs(v),d=x+a/o.r;if(d<.78)return H(o.in&&d<.4?o.in:o.fill);if(o.notch&&d<.95&&a>.4)return H(o.fill);if(d<1.06)return H(o.rim);const e=Math.hypot((1-x)*1.6,(a-.95)/.16);return e<1?H(o.fill):H(o.bg)},
zig:o=>(s,v)=>{const t=Math.abs(fr(s/o.p)-.5)*4-1;if(Math.abs(v-t*o.a)<o.w)return H(o.c);if(o.dots&&Math.hypot((fr(s/o.p+(v>0?.0:.5))-.5)*2.4,(Math.abs(v)-.88)/.14)<1)return H(o.c);return H(o.bg)},
stripes:o=>(s,v,u,i,j)=>{const a=Math.abs(v);if(o.tail&&u>.9)return fr(s/1.1+(a>.4?.5:0))<.45?H('#15151c'):H(o.bg);if(o.spine&&(a<.07||rn2(i,j)<.03))return H(o.spine);for(const[l,h,c]of o.st)if(a>=l&&a<h+.07*Math.sin(s*1.3))return H(c);return o.side?mixc(H(o.bg),H(o.side),a*a*a):H(o.bg)},
tri:o=>(s,v)=>{const a=Math.abs(v),x=Math.abs(fr(s/o.p+(v>0?.12:0))-.5)*2,e=1-a*.95;const h=.16+a*.68;return Math.abs(x-h)<.1?H(o.rim):x<h?H(o.fill):H(o.bg)},
hour:o=>(s,v)=>{const a=Math.abs(v),x=Math.abs(fr(s/o.p)-.5),h=o.lo+(o.hi-o.lo)*Math.pow(a,1.2);return x<h?(o.rim&&x>h-.055?H(o.rim):H(o.c)):H(o.bg)},
ladder:o=>(s,v)=>{const a=Math.abs(v);return Math.abs(a-.42)<.09||(a<.42&&fr(s/o.p)<.2)?H(o.c):H(o.bg)},
spots:o=>(s,v)=>{if(s<.9)return H(o.first[0]);if(s<1.9)return H(o.first[1]);const a=Math.abs(v),x=(fr(s/o.p)-.5)*o.p,y=(fr(s/o.p+.5)-.5)*o.p;return Math.hypot(x/.3,(a-.35)/.16)<1||Math.hypot(y/.28,(a-.85)/.2)<1?H(o.c):H(o.bg)},
gaboon:()=>(s,v)=>{const p=3.6,x=(fr(s/p)-.5)*p,a=Math.abs(v),y=(fr(s/p+.5)-.5)*p;
 if(a<.24&&Math.abs(x)<.72)return H('#ecdcae');if(a<.34&&Math.abs(x)<.95)return H('#2b1a16');
 if(a<.3+.0*x&&Math.abs(y)<.85)return H('#7a4a34');
 const t=1.5-Math.abs(x)*1.0;const e=.36+Math.abs(x)*.42;if(a>e&&a<e+.09)return H('#e8cf98');if(a>e)return Math.hypot(x/.5,(a-.8)/.17)<1?H('#c79a6b'):H('#5a2f28');return H('#b98d63')},
rhino:()=>(s,v)=>{const p=3.2,x=(fr(s/p)-.5)*p,a=Math.abs(v);if(a<.3&&Math.abs(x)<1.05)return a<.07?H('#f0d84a'):Math.abs(x)>.88||a>.24?H('#e6d95a'):H('#2f7f95');
 if(a<.5&&Math.abs(x)>.55+a)return H('#15131a');const y=Math.abs((fr(s/p+.5)-.5)*p);if(a>.42&&y<(a-.35)*1.7)return y<(a-.35)*1.7-.25?H('#a8322a'):H('#4fa39a');if(Math.abs(x)<.5&&a>.5)return H('#3c7f7a');return H('#574a33')},
anaconda:()=>(s,v)=>{const a=Math.abs(v),p=2.2,x=(fr(s/p+(v>0?.0:.42))-.5)*p,y=(fr(s/p+(v>0?.5:.92))-.5)*p;if(Math.hypot(x/.62,(a-.32)/.27)<1)return H('#17190f');const e=Math.hypot(y/.42,(a-.87)/.19);return e<.55?H('#d6b53d'):e<1.05?H('#17190f'):H('#6b7638')},
net:()=>(s,v)=>{const p=3.4,x=Math.abs(fr(s/p)-.5)*2,a=Math.abs(v),d=x+a/.78;if(d<.66)return H('#a08a62');if(d<.86)return H('#17130f');if(d<1.02)return H('#dcae36');if(d<1.2)return H('#17130f');return Math.hypot((1-x)*1.7,(a-.86)/.13)<1?H('#f4efdc'):H('#6f6a58')},
giraffe:o=>(s,v,u)=>{const a=Math.abs(v),k=Math.floor(s/o.p),x=Math.abs(fr(s/o.p)-.5)*2,h=.72+.13*Math.sin(k*2.3+v*4);const dx=x/h,dy=a/.56,d=Math.max(dx,dy);if(d<.8)return H(o.fill);if(d<1)return H(o.edge);const y=Math.abs(fr(s/o.p+.5)-.5)*2;const e=Math.max(y/.62,Math.abs(a-.88)/.19);return e<.75?H(o.fill):e<1?H(o.edge):H(o.bg)},
boa:()=>(s,v,u)=>{const p=3.2,a=Math.abs(v),x=Math.abs(fr(s/p)-.5)*2,h=.34+.4*Math.pow(Math.max(0,a-.1),1.6)*-1+.12*(a>.5?1:0),r=Math.max(0,Math.min(1,(u-.62)*4));const f=mixc(H('#4b3122'),H('#a5321f'),r);if(x<h+.16*(1-a))return f;if(x<h+.16*(1-a)+.1)return H('#1f1510');const y=(fr(s/p+.5)-.5)*p;return Math.hypot(y/.45,(a-.86)/.17)<1?H('#4b3122'):mixc(H('#c7ab84'),H('#e6d3b0'),r)},
ball:()=>(s,v)=>{const p=3,a=Math.abs(v),x=(fr(s/p+(v>0?.0:.35))-.5)*p,d=Math.hypot(x/1.02,(a-.68)/.36);if(d<1){return Math.hypot(x/.24,(a-.72)/.11)<1?H('#3a291a'):H(d>.8?'#e6cf96':'#c49a55')}return a<.09&&fr(s/5)<.5?H('#a98247'):H('#2a1d14')}
};
const GROUND={clay:['#c98f5a','#a86f40'],sand:['#e7c98f','#cfa865'],soil:['#8c5f3f','#6d4529'],leaf:['#5d3b24','#a8642e'],grass:['#6f8f3a','#4f7029'],rock:['#a7a39a','#85817a'],water:['#1f7f8f','#5cb8bd'],tree:['#1f5b3c','#2f7d4d']};
function ground(g,W,HH,bg,R){if(bg=='none')return;const[a,b]=GROUND[bg];g.fillStyle=a;g.fillRect(0,0,W,HH);g.fillStyle=b;g.strokeStyle=b;g.lineCap='round';
 const leaf=(x,y,l,t,c)=>{g.save();g.translate(x,y);g.rotate(t);g.fillStyle=c;g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,-l*.62,l,0);g.quadraticCurveTo(0,l*.62,-l,0);g.fill();g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=1.5;g.beginPath();g.moveTo(-l,0);g.lineTo(l,0);g.stroke();g.restore()};
 const n=bg=='leaf'?110:bg=='tree'?46:bg=='grass'?240:bg=='water'?34:70;
 for(let i=0;i<n;i++){const x=R()*W,y=R()*HH,r=R();
  if(bg=='leaf')leaf(x,y,20+r*30,R()*6.3,['#7d4a26','#94602f','#6b3d22','#a8642e','#4c3220'][R()*5|0]);
  else if(bg=='tree')leaf(x,y,45+r*50,R()*1.6-.8,['#27693f','#2f7d4d','#194f33','#3a8c52'][R()*4|0]);
  else if(bg=='grass'){g.strokeStyle=R()<.5?b:'#8fae4c';g.lineWidth=3+r*3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+R()*14-7,y-22,x+R()*40-20,y-34-r*30);g.stroke()}
  else if(bg=='water'){g.globalAlpha=.5;g.lineWidth=3;g.beginPath();g.ellipse(x,y,40+r*70,8+r*8,0,.2,2.6);g.stroke();g.globalAlpha=1}
  else{g.globalAlpha=.55;g.beginPath();bg=='sand'?g.ellipse(x,y,1.5+r*2.5,1.5+r*2,0,0,7):g.ellipse(x,y,5+r*(bg=='rock'?60:14),3+r*(bg=='rock'?34:9),R()*3,0,7);g.fill();g.globalAlpha=1}}
 if(bg=='sand'){g.globalAlpha=.45;g.lineWidth=5;for(let y=30;y<HH;y+=62){g.beginPath();for(let x=-20;x<=W+20;x+=20)g.lineTo(x,y+Math.sin(x/90+y)*11);g.stroke()}g.globalAlpha=1}
 if(bg=='tree'){for(const[c,w,o]of[['rgba(0,0,0,.3)',50,16],['#5a3d28',50,0],['#7b5638',26,-9]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-30,HH*.62+o);g.bezierCurveTo(W*.3,HH*.45+o,W*.6,HH*.62+o,W+30,HH*.4+o);g.stroke()}}}
function centre(a){const P=[];if(a.pose=='C'){const w=a.w,T=(a.turns||1.8)*2*Math.PI,r0=w*1.5,b=w*2.12/(2*Math.PI);for(let t=0;t<=T;t+=.02){const e=Math.max(0,t-T+1.5);const r=r0+b*t+w*1.15*e*e;P.push([Math.cos(t+2.6-T)*r,Math.sin(t+2.6-T)*r])}P.reverse()}
 else{const n=(a.waves||2.4)*.82;for(let i=0;i<=600;i++){const t=i/600,A=165*(.42+.58*Math.sin(Math.PI*Math.min(1,t*1.15+.05)))*(t<.1?t/.1*.75+.25:1);P.push([-t*620,Math.sin(t*n*2*Math.PI)*A])}}
 return P}
function resample(P,ds){let L=0;const D=[0];for(let i=1;i<P.length;i++)D.push(L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const o=[];let k=1;for(let d=0;d<=L;d+=ds){while(k<D.length-1&&D[k]<d)k++;const t=(d-D[k-1])/((D[k]-D[k-1])||1);o.push([P[k-1][0]+(P[k][0]-P[k-1][0])*t,P[k-1][1]+(P[k][1]-P[k-1][1])*t])}return[o,L]}
function scales(g,Q,wAt,sOf,uOf,col,o){const n=o.n,N=Q.length;for(let i=N-2;i>=1;i--){const A=Q[i-1],B=Q[i+1],tx=A[0]-B[0],ty=A[1]-B[1],l=Math.hypot(tx,ty)||1,fx=tx/l,fy=ty/l,nx=-fy,ny=fx,w=wAt(i),off=i%2?.5:0;if(w<.4)continue;
 for(let j=0;j<n+(off?0:1);j++){const v=((j+off)/n)*2-1;if(Math.abs(v)>1.001)continue;const th=v*1.5,sn=Math.sin(th),cs=Math.cos(th),x=Q[i][0]+nx*sn*w,y=Q[i][1]+ny*sn*w;
  let li=.5+.5*(cs*.86+(nx*sn*-.42+ny*sn*-.72)*.75);li=.34+li*.82;const spec=Math.pow(Math.max(0,cs*.8+(nx*sn*-.42+ny*sn*-.72)*.7),14)*(o.gloss?.42:.13);
  let c=col(sOf(i),v,uOf(i),i,j);const jit=.93+rn2(i*3,j)*.14;c=c.map(q=>q*li*jit+255*spec);
  const hl=o.ds*1.18,hw=Math.max(w*Math.cos(th*.93)*1.72/n*1.12,o.ds*.12);
  g.fillStyle=rgb(c);g.beginPath();g.moveTo(x+fx*hl,y+fy*hl);g.quadraticCurveTo(x+nx*hw*1.1,y+ny*hw*1.1,x-fx*hl,y-fy*hl);g.quadraticCurveTo(x-nx*hw*1.1,y-ny*hw*1.1,x+fx*hl,y+fy*hl);g.fill();
  if(o.line){g.strokeStyle=rgb(c,.62);g.lineWidth=o.line;g.stroke();if(o.keel){g.strokeStyle=rgb(c,1.28);g.beginPath();g.moveTo(x+fx*hl*.6,y+fy*hl*.6);g.lineTo(x-fx*hl*.7,y-fy*hl*.7);g.stroke()}}}}}
function head(g,a,p,dir,w){const h=a.head,t=h.t,V=t=='viper',B=t=='blind',W=w*(V?1.02:t=='python'?.86:B?.95:.78)*(h.wide||1),L=w*(V?2.35:t=='python'?2.5:B?1.5:2.1)*(h.long||1),c=H(h.c);
 g.save();g.translate(p[0],p[1]);g.rotate(dir);g.translate(-w*.25,0);
 if(!B){g.strokeStyle='#8e1f2b';g.lineWidth=Math.max(1.2,w*.09);g.lineCap='round';g.beginPath();g.moveTo(L*.95,0);g.lineTo(L*1.25,w*.06);g.lineTo(L*1.45,w*.3);g.moveTo(L*1.25,w*.06);g.lineTo(L*1.47,-w*.14);g.stroke()}
 const shape=()=>{g.beginPath();if(V){g.moveTo(-w*.1,-w*.42);g.bezierCurveTo(L*.02,-W*1.15,L*.3,-W*1.12,L*.55,-W*.72);g.bezierCurveTo(L*.75,-W*.5,L*.96,-W*.52,L,0);g.bezierCurveTo(L*.96,W*.52,L*.75,W*.5,L*.55,W*.72);g.bezierCurveTo(L*.3,W*1.12,L*.02,W*1.15,-w*.1,w*.42)}else{const k=t=='python'?1.08:1;g.moveTo(-w*.2,-w*.55);g.bezierCurveTo(L*.15,-W*k,L*.35,-W*1.05*k,L*.6,-W*.8);g.bezierCurveTo(L*.85,-W*.6,L,-W*.45,L,0);g.bezierCurveTo(L,W*.45,L*.85,W*.6,L*.6,W*.8);g.bezierCurveTo(L*.35,W*1.05*k,L*.15,W*k,-w*.2,w*.55)}g.closePath()};
 g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=w*.5;g.shadowOffsetY=w*.3;shape();g.fillStyle=h.c;g.fill();g.restore();
 g.save();shape();g.clip();const dk='rgba(20,12,8,.82)',pl='#f0e2bb';const poly=(c,...q)=>{g.fillStyle=c;for(const s of[1,-1]){g.beginPath();q.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*L,y*W*s));g.closePath();g.fill()}};
 switch(h.m){case'yband':g.fillStyle='#f2cf2a';if(a.paddle){g.fillRect(L*.72,-W*2,L,W*4);g.fillRect(-w,-W*2,L*.32,W*4)}else g.fillRect(-L*.02,-W*2,L*.4,W*4);break;
 case'V':poly(dk,[.62,.05],[.62,.25],[.0,.95],[-.1,.5]);break;case'cross':poly(pl,[.5,0],[.5,.14],[.32,.2],[.1,.7],[.0,.55],[.2,.14],[-.1,.12],[-.1,0]);break;
 case'bar':poly(dk,[.5,0],[.62,.0],[.62,1],[.42,1]);poly('#e5c56e',[.42,0],[.5,0],[.42,1],[.34,1]);poly(dk,[.3,0],[.3,.5],[-.1,.7],[-.1,0]);break;
 case'leaf':poly('#4a2620',[.62,.62],[.62,1.2],[-.1,1.4],[.05,.86]);g.fillStyle='#5a3426';g.fillRect(-w,-w*.045,L*1.3,w*.09);break;
 case'arrow':poly('#17120f',[.85,0],[.05,.72],[.12,.3],[-.1,.2],[-.1,0]);break;case'spear':poly('#2a1a0d',[.95,0],[.1,.78],[-.1,.7],[-.1,0]);poly('#d9bd84',[.98,.04],[.1,.92],[.1,.78],[.95,0]);break;
 case'eyebar':poly(dk,[.62,.62],[.6,.85],[.0,1.05],[.05,.72]);break;case'mask':poly(pl,[.66,.42],[.7,.56],[.1,1.1],[.1,.92]);poly(dk,[.6,.6],[.6,.8],[.12,1.12],[.12,1.0]);break;
 case'line':g.fillStyle=dk;g.fillRect(-w,-w*.05,L*1.1,w*.1);poly(dk,[.62,.72],[.62,.9],[0,1.1],[0,.88]);break;case'gold':poly('#c49a55',[.95,.42],[.6,.62],[0,.85],[0,.62],[.6,.45]);break;
 case'shoe':g.strokeStyle='#e8dba8';g.lineWidth=w*.14;g.beginPath();g.arc(L*.18,0,W*.55,1.9,-1.9,false);g.stroke();break}
 g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=Math.max(.7,w*.035);if(!V&&t!='python'&&!B){g.beginPath();for(const s of[1,-1]){g.moveTo(L*.95,0);g.lineTo(L*.1,0);g.moveTo(L*.72,0);g.lineTo(L*.66,W*.5*s);g.lineTo(L*.4,W*.45*s);g.lineTo(L*.36,0);g.moveTo(L*.4,W*.45*s);g.lineTo(L*.08,W*.6*s)}g.stroke()}
 else{for(let x=-.05;x<.95;x+=.062)for(let y=-1;y<=1;y+=.17){g.fillStyle=rn2(x*99,y*77)<.5?'rgba(255,255,255,.09)':'rgba(0,0,0,.1)';g.beginPath();g.ellipse(x*L,(y+(Math.round(x/.062)%2?.085:0))*W,L*.032,W*.07,0,0,7);g.fill()}}
 const G=g.createLinearGradient(0,-W,0,W),up=Math.cos(dir)>=0;G.addColorStop(up?0:1,'rgba(255,255,255,.2)');G.addColorStop(.5,'rgba(0,0,0,0)');G.addColorStop(up?1:0,'rgba(0,0,0,.48)');g.fillStyle=G;g.fillRect(-w*2,-W*2,L*2,W*4);g.restore();
 const ey=V?.66:t=='python'?.72:.6,es=w*.2*(h.big||1)*(B?.42:1);for(const s of[1,-1]){g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.ellipse(L*.6,W*ey*s,es*1.25,es*.92,0,0,7);g.fill();g.fillStyle=h.eye||(V?'#c9973a':'#8a5a24');g.beginPath();g.ellipse(L*.6,W*ey*s,es,es*.7,0,0,7);g.fill();g.fillStyle='#060505';g.beginPath();V||t=='python'?g.ellipse(L*.6,W*ey*s,es*.2,es*.62,0,0,7):g.arc(L*.6,W*ey*s,es*.42,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(L*.62,W*ey*s-es*.25,es*.17,0,7);g.fill();
  g.fillStyle='rgba(0,0,0,.7)';g.beginPath();g.arc(L*.9,W*.22*s,w*.05,0,7);g.fill();
  if(h.brow){g.fillStyle=rgb(c,.72);g.beginPath();g.moveTo(L*.5,W*(ey-.22)*s);g.lineTo(L*.7,W*(ey-.22)*s);g.lineTo(L*.56,W*(ey+.62)*s);g.fill()}
  for(let q=0;q<(h.horn||0);q++){g.fillStyle=rgb(c,.95-q*.2);g.strokeStyle='rgba(0,0,0,.4)';g.beginPath();g.moveTo(L*(.86-q*.05),W*(.08+q*.16)*s);g.lineTo(L*(.96-q*.05),W*(.18+q*.16)*s);g.lineTo(L*(1.1-q*.06),W*(.2+q*.3)*s);g.closePath();g.fill();g.stroke()}}
 g.restore()}
function drawSnake(cv,sn,px){const a=sn.art,W=800,HH=600,k=px/W;cv.width=px;cv.height=px*HH/W;const g=cv.getContext('2d');g.scale(k,k);const R=rnd(sn.n.length*977+sn.s.length*31);ground(g,W,HH,a.bg,R);
 let P=centre(a),bw=a.w*(a.pose=='C'?1:1.4);let xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);const m=bw*(a.pose=='C'?1.6:2.6)+24,x0=Math.min(...xs)-m-(a.pose=='C'?bw*1.9:0),x1=Math.max(...xs)+bw*3+m*.6,y0=Math.min(...ys)-m,y1=Math.max(...ys)+m,z=Math.min(W/(x1-x0),HH/(y1-y0));P=P.map(([x,y])=>[(x-(x0+x1)/2)*z+W/2,(y-(y0+y1)/2)*z+HH/2]);bw*=z;
 if(a.pose!='C')P=P.map(([x,y])=>{const t=-.16,X=x-W/2,Y=y-HH/2;return[X*Math.cos(t)-Y*Math.sin(t)+W/2,X*Math.sin(t)+Y*Math.cos(t)+HH/2]});
 const V=a.head.t=='viper',n=bw<18?13:V?19:17,ds=Math.max(bw*2/n*.92,1.7),[Q,L]=resample(P,ds),N=Q.length,neck=V?.5:.68;
 const wAt=i=>{const u=i/N,s=i*ds/bw;let w=neck+(1-neck)*Math.min(1,s/(V?3.2:6))**.8;const t0=V?.62:.55;if(u>t0)w*=a.paddle?Math.max(.42,1-(u-t0)*1.5)+(u>.92?.5*Math.sin((u-.92)/.08*2.6):0):Math.pow(1-(u-t0)/(1-t0),V?.62:.72)*(a.rattle?.86:1)+(a.rattle?.14:.03);if(a.hood)w+=(a.hood-.75)*Math.exp(-(((s-3.4)/1.75)**2));return w*bw};
 const col0=PAT[a.pat[0]](a.pat[1]),tl=a.tail&&H(a.tail);const col=(s,v,u,i,j)=>a.ring&&u>.93?H(fr((u-.93)/.028)<.5?'#f1ece0':'#1a1715'):tl&&u>.92?tl:col0(s,v,u,i,j);
 const line=(dx,dy,ex)=>{g.beginPath();for(let i=0;i<N;i++){const w=wAt(i)*ex;g.moveTo(Q[i][0]+dx+w,Q[i][1]+dy);g.arc(Q[i][0]+dx,Q[i][1]+dy,w,0,7)}g.fill()};
 g.fillStyle='rgba(0,0,0,.13)';line(bw*.22,bw*.5,1.12);g.fillStyle='rgba(0,0,0,.2)';line(bw*.12,bw*.3,1.03);
 g.fillStyle=rgb(H(a.head.c),.35);line(0,0,.97);
 scales(g,Q,wAt,i=>i*ds/bw,i=>i/N,col,{n,ds,gloss:a.gloss,keel:a.keel,line:px>500?.55:0});
 if(a.rattle){const A=Q[N-1],B=Q[N-5],d=Math.atan2(A[1]-B[1],A[0]-B[0]);g.save();g.translate(A[0],A[1]);g.rotate(d);for(let i=0;i<7;i++){const r=bw*(.34-i*.024);g.fillStyle=i%2?'#b99a63':'#d8bd84';g.strokeStyle='#6d5630';g.lineWidth=1.2;g.beginPath();g.ellipse(i*bw*.27,0,bw*.2,r,0,0,7);g.fill();g.stroke()}g.restore()}
 const e=Math.min(N-1,Math.round(bw*.8/ds)),dir=Math.atan2(Q[0][1]-Q[e][1],Q[0][0]-Q[e][0]);
 if(a.mark=='spec'){const i=Math.round(3.4*bw/ds),A=Q[i-2],B=Q[i+2];g.save();g.translate(...Q[i]);g.rotate(Math.atan2(A[1]-B[1],A[0]-B[0]));for(const[c,lw]of[['#1d140c',.42],['#f2e4bb',.24]]){g.strokeStyle=c;g.lineWidth=bw*lw;g.beginPath();g.moveTo(bw*.55,-bw*.62);g.bezierCurveTo(-bw*1.1,-bw*.7,-bw*1.1,bw*.7,bw*.55,bw*.62);g.stroke();for(const s of[1,-1]){g.beginPath();g.arc(bw*.55,s*bw*.72,bw*.3,0,7);g.stroke();g.fillStyle='#1d140c';g.beginPath();g.arc(bw*.55,s*bw*.72,bw*.2,0,7);g.fill()}}g.restore()}
 head(g,a,Q[0],dir,bw)}
function drawSkin(cv,sn,px){const a=sn.art,W=600,HH=300;cv.width=px;cv.height=px/2;const g=cv.getContext('2d');g.scale(px/W,px/W);g.fillStyle=rgb(H(a.head.c),.3);g.fillRect(0,0,W,HH);
 const bw=118,n=a.w<18?13:17,ds=bw*2/n*.92,Q=[];for(let x=W+ds*2;x>-ds*3;x-=ds)Q.push([x,HH/2]);const G=g;G.save();G.translate(W/2,HH/2);G.scale(1.0,1.42);G.translate(-W/2,-HH/2);
 const col=PAT[a.pat[0]](a.pat[1]),s0=a.pat[0]=='bands'&&a.pat[1].first?8:12;scales(G,Q,()=>bw,i=>s0+i*ds/bw,()=>.35,col,{n,ds,gloss:a.gloss,keel:a.keel,line:1.3});G.restore()}
/* Builds a drawing for any species from its recorded family, colours, pattern and habitat.
   Schematic, not a portrait: it shows the colours and pattern science has recorded, nothing more. */
const COL={black:['#20201f','#3a3a38'],brown:['#7a5533','#a9skip'],gray:['#8e9089','#b9bbb2'],grey:['#8e9089','#b9bbb2'],green:['#3f8f36','#73c24a'],red:['#9c3322','#c4512f'],yellow:['#d9b22c','#f0d85e'],orange:['#c4762a','#e3a04a'],white:['#e8e5da','#f6f4ea'],cream:['#e0d2a8','#f0e6c6'],blue:['#2d6f9e','#4f9fc4'],pink:['#c47d86','#dda5a8'],purple:['#6a4a7a','#8d6d9c'],tan:['#bb9560','#d8b885'],olive:['#6f7442','#949a5c'],silver:['#9fa39c','#c3c6bd'],multi:['#8a6a3a','#c9a05a'],iridescent:['#4a4a58','#8a8aa0']};
COL.brown=['#7a5533','#a97d4a'];
const FAMART={Viperidae:{h:'viper',w:1.5,pose:'C',keel:1},Elapidae:{h:'elapid',w:.82},Pythonidae:{h:'python',w:1.6,pose:'C',gloss:1},Boidae:{h:'python',w:1.5,pose:'C'},Colubridae:{h:'colubrid',w:1},Typhlopidae:{h:'blind',w:.5,gloss:1},Leptotyphlopidae:{h:'blind',w:.38,gloss:1},Anomalepididae:{h:'blind',w:.45,gloss:1},Gerrhopilidae:{h:'blind',w:.5,gloss:1},Xenotyphlopidae:{h:'blind',w:.5,gloss:1},Uropeltidae:{h:'blind',w:.8,gloss:1},Cylindrophiidae:{h:'blind',w:.9,gloss:1},Anomochilidae:{h:'blind',w:.7,gloss:1},Aniliidae:{h:'blind',w:.9,gloss:1},Atractaspididae:{h:'colubrid',w:.75,gloss:1},Lamprophiidae:{h:'colubrid',w:1},Pseudoxyrhophiidae:{h:'colubrid',w:.95},Psammophiidae:{h:'colubrid',w:.8},Homalopsidae:{h:'colubrid',w:1.2,keel:1},Pareidae:{h:'colubrid',w:.8},Xenodermidae:{h:'colubrid',w:.9,keel:1},Tropidophiidae:{h:'python',w:1.2,pose:'C'},Acrochordidae:{h:'colubrid',w:1.8,keel:1},Xenopeltidae:{h:'python',w:1.1,gloss:1},Loxocemidae:{h:'python',w:1.2,gloss:1},Bolyeriidae:{h:'python',w:1},Prosymnidae:{h:'colubrid',w:.8},Cyclocoridae:{h:'colubrid',w:.9},Micrelapidae:{h:'colubrid',w:.6},Psammodynastidae:{h:'colubrid',w:.85},Pseudaspididae:{h:'colubrid',w:1.1},Xenophidiidae:{h:'colubrid',w:.8},Elapoidea:{h:'colubrid',w:.9}};
function autoArt(s,FAM){const f=FAM[s.f]||'Colubridae',A=FAMART[f]||FAMART.Colubridae,ls=s.ls||'',sea=ls.includes('m'),h=(s.h||[]).join(),b=s.b||'';
 const bg=sea||ls.includes('q')?'water':ls.includes('a')?'tree':ls.includes('s')?'water':/Desert|Xeric/.test(b)?'sand':ls.includes('f')?'soil':/Grassland|Savanna/.test(b)||/grassland|savanna/.test(h)?'grass':/Forest|forest/.test(b+h)?'leaf':ls.includes('r')?'rock':'soil';
 let cl=(s.cl||[]).filter(x=>COL[x]);if(!cl.length)cl=[{water:'gray',tree:'green',sand:'tan',leaf:'brown',grass:'olive',soil:'brown',rock:'gray'}[bg]];
 const base=COL[cl[0]],mark=COL[cl[1]]||[base[1],base[0]],p=s.p||'';
 const L=s.L||60,thin=A.w*(L>250?1.25:L<40?.8:1),w=Math.max(7,Math.min(34,(A.h=='blind'?8:12)*thin));
 let pat;
 if(p.includes('b'))pat=['bands',{b:[[base[0],2.4],[mark[0],1.2]]}];
 else if(p.includes('o'))pat=['blotch',{bg:base[1],fill:mark[0],rim:base[0]==mark[0]?null:base[1],p:2.6,r:.8,h:.55,side:1}];
 else if(p.includes('s'))pat=['stripes',{bg:base[0],st:[[0,.18,mark[1]],[.5,.72,mark[0]]],side:base[1]}];
 else if(p.includes('u')||!p)pat=['plain',{c:base[0],side:base[1]}];
 if(!p&&cl.length>1)pat=['fleck',{c:base[0],c2:mark[0],side:base[1],f:.22}];
 const head={t:A.h=='blind'?'blind':A.h,c:base[0]};if(s.pu=='v')head.eye='#c9973a';
 return{pose:A.pose&&L<160?'C':'S',turns:1.7,waves:A.h=='blind'?2.6:2.2,w,bg,keel:A.keel,gloss:A.gloss,paddle:sea?1:0,pat,head,auto:1}}
