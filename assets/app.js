{
const $=id=>document.getElementById(id);
const g=10, R=String.raw;
const fmt=(v,d=2)=>{if(v==null||!isFinite(v))return '—';const r=Math.round(v*10**d)/10**d;return String(Object.is(r,-0)?0:r).replace('.',',')};
const ft=(v,d=2)=>fmt(v,d).replace(',','{,}');
const tex=el=>{try{if(window.renderMathInElement)renderMathInElement(el,{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false})}catch(e){}};
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- colores ---------- */
const probe=document.createElement('i');probe.style.display='none';document.body.appendChild(probe);
const C=v=>{probe.style.color=`var(${v})`;return getComputedStyle(probe).color};
let pal={};const readPal=()=>{pal={ink:C('--ink'),mut:C('--mut'),line:C('--line'),pale:C('--pale'),pale2:C('--pale2'),co:C('--coi'),acc:C('--acci'),bg:C('--bg')}};readPal();

/* ---------- canvas ---------- */
const cv=id=>{const c=$(id);const h=+(c.dataset.h||(c.dataset.h=c.getAttribute('height')));const w=c.clientWidth||600;const r=Math.min(devicePixelRatio||1,2);c.width=Math.round(w*r);c.height=Math.round(h*r);c.style.height=h+'px';const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,h);return {c,x,w,h}};
const nice=(lo,hi,n=5)=>{const span=(hi-lo)||1,raw=span/n,p=10**Math.floor(Math.log10(raw)),m=raw/p,st=(m<1.5?1:m<3?2:m<7?5:10)*p,out=[];for(let v=Math.ceil(lo/st)*st;v<=hi+1e-9;v+=st)out.push(+v.toFixed(10));return out};
function plot(x,b,xr,yr,ser,o={}){
  if(yr[1]-yr[0]<1e-9){yr=[yr[0]-1,yr[1]+1]}
  const X=t=>b.x+(t-xr[0])/(xr[1]-xr[0])*b.w, Y=v=>b.y+b.h-(v-yr[0])/(yr[1]-yr[0])*b.h;
  x.save();x.lineWidth=1;x.font='12px Inter,sans-serif';
  for(const v of nice(yr[0],yr[1],4)){const yy=Y(v);x.strokeStyle=pal.line;x.beginPath();x.moveTo(b.x,yy);x.lineTo(b.x+b.w,yy);x.stroke();x.fillStyle=pal.mut;x.textAlign='right';x.textBaseline='middle';x.fillText(fmt(v,1),b.x-6,yy)}
  for(const v of nice(xr[0],xr[1],5)){const xx=X(v);x.strokeStyle=pal.line;x.beginPath();x.moveTo(xx,b.y);x.lineTo(xx,b.y+b.h);x.stroke();x.fillStyle=pal.mut;x.textAlign='center';x.textBaseline='top';x.fillText(fmt(v,1),xx,b.y+b.h+4)}
  if(yr[0]<0&&yr[1]>0){x.strokeStyle=pal.mut;x.beginPath();x.moveTo(b.x,Y(0));x.lineTo(b.x+b.w,Y(0));x.stroke()}
  x.fillStyle=pal.ink;x.textAlign='left';x.textBaseline='bottom';x.font='600 13px Inter,sans-serif';if(o.t)x.fillText(o.t,b.x,b.y-4);
  x.font='12px Inter,sans-serif';x.fillStyle=pal.mut;x.textAlign='right';x.textBaseline='top';if(o.xl)x.fillText(o.xl,b.x+b.w,b.y+b.h+18);
  for(const s of ser){if(!s.p.length)continue;x.strokeStyle=s.c;x.lineWidth=s.w||2.5;x.setLineDash(s.dash||[]);x.beginPath();s.p.forEach(([t,v],i)=>{i?x.lineTo(X(t),Y(v)):x.moveTo(X(t),Y(v))});x.stroke();x.setLineDash([])}
  x.restore();return {X,Y};
}
function arrow(x,x1,y1,x2,y2,c,lab,w=2.5){const L=Math.hypot(x2-x1,y2-y1);if(L<3)return;const a=Math.atan2(y2-y1,x2-x1);x.save();x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2-6*Math.cos(a),y2-6*Math.sin(a));x.stroke();x.beginPath();x.moveTo(x2,y2);x.lineTo(x2-10*Math.cos(a-.42),y2-10*Math.sin(a-.42));x.lineTo(x2-10*Math.cos(a+.42),y2-10*Math.sin(a+.42));x.closePath();x.fill();if(lab){x.font='600 13px Inter,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(lab,x2+14*Math.cos(a)+(Math.abs(Math.cos(a))<.3?16:0),y2+14*Math.sin(a))}x.restore()}
const dot=(x,px,py,r,c)=>{x.beginPath();x.arc(px,py,r,0,7);x.fillStyle=c;x.fill()};

/* ---------- figuras SVG ---------- */
const S={
 l:(x1,y1,x2,y2,c,w=2,da)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${c||'currentColor'}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''} stroke-linecap="round"/>`,
 r:(x,y,w,h,f,lab)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" style="fill:${f||'var(--pale)'};stroke:currentColor" stroke-width="2"/>`+(lab?S.t(x+w/2,y+h/2+5,lab):''),
 c:(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" style="fill:${f||'var(--bg)'};stroke:currentColor" stroke-width="2"/>`,
 t:(x,y,s,a='middle',c)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="13" font-family="Inter,sans-serif" style="fill:${c||'currentColor'}">${s}</text>`,
 a:(x1,y1,x2,y2,lab,c='var(--acci)',dx=0,dy=0)=>{const an=Math.atan2(y2-y1,x2-x1),h1=[x2-9*Math.cos(an-.45),y2-9*Math.sin(an-.45)].map(v=>v.toFixed(1)),h2=[x2-9*Math.cos(an+.45),y2-9*Math.sin(an+.45)].map(v=>v.toFixed(1));return `<line x1="${x1}" y1="${y1}" x2="${(x2-5*Math.cos(an)).toFixed(1)}" y2="${(y2-5*Math.sin(an)).toFixed(1)}" style="stroke:${c}" stroke-width="2.5"/><polygon points="${x2},${y2} ${h1} ${h2}" style="fill:${c}"/>`+(lab?S.t((x2+dx+12*Math.cos(an)).toFixed(1),(y2+dy+12*Math.sin(an)+4).toFixed(1),lab,'middle',c):'')},
 rb:(cx,cy,w,h,ang,lab,f)=>`<g transform="translate(${cx} ${cy}) rotate(${-ang})"><rect x="${-w/2}" y="${-h}" width="${w}" height="${h}" rx="2" style="fill:${f||'var(--pale)'};stroke:currentColor" stroke-width="2"/>${lab?`<text x="0" y="${-h/2+5}" text-anchor="middle" font-size="13" font-family="Inter,sans-serif" style="fill:currentColor">${lab}</text>`:''}</g>`,
 p:(pts,f)=>`<polygon points="${pts}" style="fill:${f||'var(--pale2)'};stroke:currentColor" stroke-width="2"/>`
};
const cut=(x,y)=>S.l(x-6,y-5,x+6,y+5,'var(--acci)',2)+S.l(x-6,y+5,x+6,y-5,'var(--acci)',2);
const FIG={
 edificio:()=>S.l(20,190,305,190)+S.r(165,40,85,150,'var(--pale)')+[60,90,120,150].map(y=>S.r(178,y,22,14,'var(--line)')+S.r(216,y,22,14,'var(--line)')).join('')+S.l(140,118,165,118,'currentColor',4)+S.c(150,108,7,'var(--coi)')+S.a(150,99,150,66,'v₀₁','var(--coi)',18,6)+S.c(208,30,7,'var(--acci)')+S.t(262,34,'se suelta','middle','var(--acci)')+S.a(45,190,45,18,'y','currentColor')+S.l(45,118,140,118,'var(--mut)',1,'4 3')+S.l(45,40,165,40,'var(--mut)',1,'4 3')+S.t(40,122,'y₀₁','end')+S.t(40,44,'y₀₂','end')+S.t(40,194,'0','end')+S.a(290,70,290,110,'g','var(--mut)',10,0),
 motoauto:()=>S.l(10,112,310,112)+S.r(30,90,34,12,'var(--coi)')+S.c(36,106,6)+S.c(60,106,6)+S.t(47,84,'moto')+S.a(72,70,118,70,'v₀ (frena)','var(--coi)',30,-14)+S.r(236,86,58,20,'var(--acci)')+S.c(248,108,6)+S.c(282,108,6)+S.t(265,80,'auto')+S.a(230,62,186,62,'acelera','var(--acci)',-10,-14)+S.l(47,132,265,132,'var(--mut)',1)+S.l(47,126,47,138,'var(--mut)',1)+S.l(265,126,265,138,'var(--mut)',1)+S.t(156,148,'distancia inicial = ?'),
 'montacargas-plano':()=>S.p('160,62 305,146 160,146')+S.l(150,146,310,146)+S.c(150,54,9)+S.l(157,48,213,80)+S.rb(220,99,34,24,-30,'m₁')+S.a(250,118,282,136,'F','var(--acci)',4,10)+S.l(141,54,141,104)+S.r(120,104,42,62,'var(--bg)')+S.r(126,158,30,6,'var(--mut)')+S.r(133,140,16,18,'var(--coi)')+S.t(98,150,'caja','end')+S.t(98,166,'balanza','end')+S.t(262,140,'30°')+S.a(110,110,110,80,'a','var(--mut)',-12,0),
 'plano-lazo':()=>S.p('20,175 260,175 260,36')+S.c(251,20,9)+S.rb(89.3,135,30,34,30,'M')+S.rb(167.2,90,24,20,30,'m')+S.l(88.3,103.3,246,12)+S.l(172.6,75.3,255,27.6)+S.a(67.8,127.8,33,148,'F','var(--acci)',-4,-6)+S.t(70,170,'30°'),
 'polea-techo':()=>S.r(95,8,130,8,'var(--mut)')+S.l(160,16,160,34)+S.c(160,50,16)+S.l(144,50,144,88)+S.l(176,50,176,88)+S.r(130,88,28,30,'var(--pale)','M')+S.r(162,88,28,30,'var(--pale)','M')+S.a(144,120,144,168,'F','var(--acci)',14,0)+S.l(176,118,176,150)+cut(176,134)+S.t(200,138,'corte','start','var(--acci)')+S.r(166,150,20,18,'var(--coi)')+S.t(198,166,'m','start'),
 'puente-camion':()=>S.l(10,150,310,150)+S.r(50,70,96,10,'var(--pale)')+S.r(58,80,10,70,'var(--pale)')+S.r(128,80,10,70,'var(--pale)')+S.c(98,62,6,'var(--coi)')+S.a(98,55,98,24,'v₀','var(--coi)',18,6)+S.l(32,80,32,150,'var(--mut)',1)+S.t(26,120,'H','end')+S.r(228,118,26,24,'var(--acci)')+S.r(254,110,52,32,'var(--pale)')+S.c(240,146,6)+S.c(292,146,6)+S.a(222,100,186,100,'a','var(--acci)',-8,-12)+S.l(98,162,228,162,'var(--mut)',1)+S.t(163,160,'D'),
 'plano-bola-bloque':()=>S.p('30,45 30,178 260,178')+S.c(47,46,8,'var(--coi)')+S.a(58,53,88,70,'v₀','var(--coi)',6,-12)+S.rb(225,157,26,20,-30,'')+S.a(267,170,243,156,'F','var(--acci)',-4,-14)+S.t(160,100,'L')+S.t(222,173,'30°')+S.t(47,30,'bola')+S.t(225,128,'bloque'),
 'tres-masas':()=>S.p('20,150 120,150 120,92')+S.p('120,92 300,92 300,150 120,150','var(--pale2)')+S.c(122,82,8)+S.rb(63.3,125,26,22,30,'m₁')+S.l(69.6,109.8,115,83.5)+S.l(122,74,170,74)+S.r(170,70,26,22,'var(--pale)','m₂')+S.l(196,74,292,74)+S.c(292,80,6)+S.r(236,78,20,14,'var(--pale)')+S.l(256,86,292,86)+S.t(246,110,'m₃')+S.t(60,146,'30°'),
 'cajas-soga':()=>S.c(120,40,10)+S.l(120,50,120,190,'var(--mut)',1)+S.l(120,30,238,30)+S.c(262,20,7)+S.l(258,28,270,66)+S.l(270,66,256,90)+S.l(270,66,284,90)+S.l(262,38,240,31)+S.l(150,90,310,90,'currentColor',3)+S.a(170,14,225,14,'F','var(--acci)',6,-2)+S.l(110,40,110,95)+S.r(92,95,36,30,'var(--pale)','4 kg')+S.l(110,125,110,140)+S.r(96,140,28,24,'var(--pale)','2 kg'),
 'montacargas-mesa':()=>S.l(20,70,200,70,'currentColor',3)+S.l(40,70,40,190)+S.l(185,70,185,190)+S.r(60,38,50,32,'var(--pale)','m₂')+S.c(206,64,8)+S.l(110,56,206,56)+S.l(214,64,214,100)+S.r(190,100,48,70,'var(--bg)')+S.r(198,160,32,6,'var(--mut)')+S.r(206,140,16,20,'var(--coi)')+S.t(250,152,'m₁','start')+S.t(250,168,'balanza','start')+S.a(270,110,270,140,'a','var(--mut)',10,0),
 'cajas-plano':()=>S.p('20,180 290,180 290,24')+S.rb(115.3,125,40,40,30,'10 kg')+S.rb(143.6,108.5,24,24,30,'4')+S.a(63,134,86,121,'F','var(--acci)',-6,-14)+S.t(70,176,'30°'),
 'montacargas-plano2':()=>S.p('20,180 220,180 220,64.5')+S.c(218,54,8)+S.rb(63.3,155,30,22,30,'3')+S.rb(123.9,120,30,22,30,'2')+S.l(70.8,138,105.4,118)+S.l(131.4,103,212,57)+S.l(226,54,226,100)+S.r(204,100,44,66,'var(--bg)')+S.r(212,156,28,5,'var(--mut)')+S.r(218,138,16,18,'var(--coi)')+S.t(262,150,'m₁','start')+S.t(64,176,'30°'),
 'mesa-colgante-F':()=>S.l(30,80,210,80,'currentColor',3)+S.l(50,80,50,190)+S.l(195,80,195,190)+S.r(110,52,36,28,'var(--pale)','M')+S.a(108,66,62,66,'F','var(--acci)',-8,0)+S.l(146,66,216,66)+S.c(216,74,8)+S.l(224,74,224,110)+S.r(208,110,32,28,'var(--pale)','M')+S.l(224,138,224,162)+cut(224,150)+S.r(214,162,20,18,'var(--coi)')+S.t(244,176,'m','start'),
 'plano-colgante-F':()=>S.p('20,180 200,180 200,76')+S.c(200,66,8)+S.rb(106.6,130,30,24,30,'m')+S.a(100,62,100,100,'F₁','var(--acci)',16,-14)+S.l(113.6,112,193,66)+S.l(208,66,208,100)+S.r(192,100,32,30,'var(--pale)','M')+S.a(208,132,208,172,'F₂','var(--acci)',18,-6)+S.t(64,176,'30°'),
 'mesa-colgante':()=>S.l(30,80,200,80,'currentColor',3)+S.l(50,80,50,190)+S.l(185,80,185,190)+S.r(80,52,40,28,'var(--pale)','M')+S.l(120,66,206,66)+S.c(206,74,8)+S.l(214,74,214,120)+S.r(200,120,28,24,'var(--pale)','m')+S.a(140,40,180,40,'a','var(--mut)',8,0)+S.a(250,110,250,150,'a','var(--mut)',10,0),
 'plano-dca':()=>S.p('20,180 280,180 280,30')+S.rb(149.9,105,44,30,30,'')+S.a(142.4,92,142.4,160,'P','currentColor',12,0)+S.a(142.4,92,113,109,'P∥','var(--acci)',-6,4)+S.a(142.4,92,172,143,'P⊥','var(--acci)',8,0)+S.a(142.4,92,113,41,'N','var(--coi)',-6,0)+S.t(70,176,'α')+S.l(142.4,160,172,143,'var(--mut)',1,'3 3'),
 ascensor:()=>S.l(160,6,160,30)+S.a(160,30,160,8,'','var(--coi)')+S.t(176,20,'T','start','var(--coi)')+S.r(105,30,110,150,'var(--bg)')+S.r(130,166,60,8,'var(--mut)')+S.r(145,126,30,40,'var(--pale)')+S.a(152,146,152,98,'N','var(--coi)',-14,0)+S.a(168,146,168,196,'P','currentColor',14,0)+S.t(60,176,'balanza','middle')+S.l(84,172,128,170,'var(--mut)',1)+S.a(260,120,260,80,'a','var(--mut)',12,0)
};
document.querySelectorAll('svg[data-fig]').forEach(s=>{const f=FIG[s.dataset.fig];if(f)s.innerHTML=f()});

/* ---------- vertical ---------- */
function vModel(y01,v01,y02,v02){
  const land=(y0,v0)=>(y0<=0&&v0<=0)?0:(v0+Math.sqrt(v0*v0+2*g*y0))/g;
  const o={y01,v01,y02,v02,l1:land(y01,v01),l2:land(y02,v02)};
  o.y1=t=>t>=o.l1?0:y01+v01*t-5*t*t;o.y2=t=>t>=o.l2?0:y02+v02*t-5*t*t;
  o.v1=t=>t>=o.l1?0:v01-g*t;o.v2=t=>t>=o.l2?0:v02-g*t;
  o.te=null;if(v01!==v02){const te=(y02-y01)/(v01-v02);if(te>1e-9&&te<=Math.min(o.l1,o.l2)+1e-9)o.te=te}
  o.T=Math.min(Math.max(o.l1,o.l2,.5),20);
  o.ymax=Math.max(y01+(v01>0?v01*v01/20:0),y02+(v02>0?v02*v02/20:0),y01,y02,1);
  return o}
function drawV(id,m,t){
  const {x,w,h}=cv(id);const sw=Math.max(120,Math.min(w*.36,240)),top=26,bot=h-34,Ym=m.ymax*1.12,Y=v=>bot-(v/Ym)*(bot-top);
  const bh=Math.max(m.y01,m.y02),bx=sw*.5,bw=sw*.4;
  x.font='11px Inter,sans-serif';x.textAlign='left';x.textBaseline='bottom';
  for(const v of nice(0,Ym,5)){const yy=Y(v);x.strokeStyle=pal.line;x.lineWidth=1;x.beginPath();x.moveTo(0,yy);x.lineTo(sw,yy);x.stroke();x.fillStyle=pal.mut;x.fillText(fmt(v,0)+' m',3,yy-2)}
  if(bh>0){x.fillStyle=pal.pale;x.fillRect(bx,Y(bh),bw,bot-Y(bh));x.strokeStyle=pal.mut;x.lineWidth=1.5;x.strokeRect(bx,Y(bh),bw,bot-Y(bh));x.fillStyle=pal.line;for(let yy=Y(bh)+10;yy<bot-16;yy+=24){x.fillRect(bx+7,yy,bw/2-11,10);x.fillRect(bx+bw/2+4,yy,bw/2-11,10)}}
  if(m.y01>0&&m.y01<bh){x.strokeStyle=pal.ink;x.lineWidth=4;x.beginPath();x.moveTo(bx-22,Y(m.y01));x.lineTo(bx,Y(m.y01));x.stroke()}
  x.strokeStyle=pal.ink;x.lineWidth=2;x.beginPath();x.moveTo(0,bot);x.lineTo(sw,bot);x.stroke();
  const p1=bx-26,p2=bx-12,yy1=Y(m.y1(t)),yy2=Y(m.y2(t));
  dot(x,p1,yy1-7,7,pal.co);dot(x,p2,yy2-7,7,pal.acc);
  const sc=1.6;arrow(x,p1,yy1-7,p1,yy1-7-Math.max(-60,Math.min(60,m.v1(t)*sc)),pal.co);arrow(x,p2,yy2-7,p2,yy2-7-Math.max(-60,Math.min(60,m.v2(t)*sc)),pal.acc);
  const N=200,s1=[],s2=[];for(let i=0;i<=N;i++){const tt=m.T*i/N;if(tt<=m.l1+m.T/N)s1.push([tt,m.y1(tt)]);if(tt<=m.l2+m.T/N)s2.push([tt,m.y2(tt)])}
  const b={x:sw+46,y:top+6,w:w-sw-62,h:bot-top-6};
  const P=plot(x,b,[0,m.T],[0,Ym],[{p:s1,c:pal.co},{p:s2,c:pal.acc}],{t:b.w>320?'altura y (m) vs t (s)':'',xl:'t (s)'});
  x.strokeStyle=pal.mut;x.lineWidth=1;x.setLineDash([4,3]);x.beginPath();x.moveTo(P.X(t),b.y);x.lineTo(P.X(t),b.y+b.h);x.stroke();x.setLineDash([]);
  dot(x,P.X(t),P.Y(m.y1(t)),4.5,pal.co);dot(x,P.X(t),P.Y(m.y2(t)),4.5,pal.acc);
  if(m.te!=null){const ye=m.y1(m.te);x.beginPath();x.arc(P.X(m.te),P.Y(ye),8,0,7);x.strokeStyle=pal.ink;x.lineWidth=2;x.stroke();x.fillStyle=pal.ink;x.font='600 12px Inter,sans-serif';x.textAlign='left';x.fillText('cruce',P.X(m.te)+11,P.Y(ye)-4)}
  x.font='600 12px Inter,sans-serif';x.textAlign='right';x.textBaseline='bottom';x.fillStyle=pal.co;x.fillText('● piedra',b.x+b.w-64,b.y-4);x.fillStyle=pal.acc;x.fillText('● pelota',b.x+b.w,b.y-4);
}
const term=(v,s)=>v===0?'':(v>0?'+':'-')+fmt(Math.abs(v)).replace(',','{,}')+s;
const V={pre:[[16,20,36,0],[18,30,48,0],[0,30,30,0],[6,20,26,0],[20,15,0,35],[0,22.36,50,0]],t:0,play:false,m:null};
function vRead(){V.m=vModel(+$('vy1').value||0,+$('vv1').value||0,+$('vy2').value||0,+$('vv2').value||0);$('vt').max=V.m.T.toFixed(2);if(V.t>V.m.T)V.t=0;vOut();drawV('vC',V.m,V.t)}
function vLoad(i){const p=V.pre[i];['vy1','vv1','vy2','vv2'].forEach((k,j)=>$(k).value=p[j]);V.t=0;$('vt').value=0;vRead()}
function vOut(){const m=V.m,c=[];
  if(m.v01>0)c.push(['Piedra: altura máxima',fmt(m.y01+m.v01**2/20)+' m'],['Piedra: tiempo de subida',fmt(m.v01/g)+' s']);
  c.push(['Piedra llega al suelo',fmt(m.l1)+' s'],['Pelota llega al suelo',fmt(m.l2)+' s']);
  if(m.v02>0)c.push(['Pelota: altura máxima',fmt(m.y02+m.v02**2/20)+' m']);
  if(m.te!=null){c.push(['Tiempo del cruce',fmt(m.te)+' s'],['Altura del cruce',fmt(m.y1(m.te))+' m'],['v piedra en el cruce',fmt(m.v1(m.te))+' m/s '+(m.v1(m.te)>0?'(sube)':'(baja)')],['v pelota en el cruce',fmt(m.v2(m.te))+' m/s'])}else c.push(['Cruce','no se cruzan en el aire']);
  $('vout').innerHTML=c.map(([a,b])=>`<div>${a}<b>${b}</b></div>`).join('');
  let e=R`\[y_1(t)=${ft(m.y01)}${term(m.v01,'t')}-5t^2\qquad y_2(t)=${ft(m.y02)}${term(m.v02,'t')}-5t^2\]`;
  if(m.v01!==m.v02)e+=R`<p>Cruce: igualando, los \(-5t^2\) se cancelan.</p>\[${ft(m.y01)}${term(m.v01,'t')}=${ft(m.y02)}${term(m.v02,'t')}\ \Rightarrow\ t_e=\frac{${ft(m.y02)}-(${ft(m.y01)})}{${ft(m.v01)}-(${ft(m.v02)})}=${ft((m.y02-m.y01)/(m.v01-m.v02))}\ \text{s}\]`;
  if(m.te==null&&m.v01!==m.v02)e+='<p>Ese tiempo es negativo o posterior a que uno toque el suelo: no hay cruce en el aire.</p>';
  $('vexp').innerHTML=e;tex($('vexp'))}
if($('vC')){$('vpre').onchange=e=>vLoad(+e.target.value);['vy1','vv1','vy2','vv2'].forEach(k=>$(k).oninput=vRead);
$('vt').oninput=e=>{V.t=+e.target.value;drawV('vC',V.m,V.t)};
$('vplay').onclick=()=>{V.play=!V.play;$('vplay').textContent=V.play?'Pausa':'Reproducir';if(V.play){if(V.t>=V.m.T-1e-6)V.t=0;let last=performance.now();const step=now=>{if(!V.play||!$('sim-vertical').classList.contains('on')){V.play=false;$('vplay').textContent='Reproducir';return}V.t=Math.min(V.m.T,V.t+(now-last)/1000*Math.max(1,V.m.T/7));last=now;$('vt').value=V.t;drawV('vC',V.m,V.t);if(V.t>=V.m.T){V.play=false;$('vplay').textContent='Reproducir';return}requestAnimationFrame(step)};requestAnimationFrame(step)}};}

/* ---------- hero ---------- */
const heroM=vModel(16,20,36,0);let heroT=0,heroLast=0,heroRun=false;
function heroLoop(now){if(!$('inicio').classList.contains('on')){heroRun=false;return}const dt=heroLast?(now-heroLast)/1000:0;heroLast=now;heroT+=dt*.8;const cyc=heroM.T+1.2;if(heroT>cyc)heroT=0;drawV('heroC',heroM,Math.min(heroT,heroM.T));requestAnimationFrame(heroLoop)}
function heroStart(){if(reduce){drawV('heroC',heroM,1);return}if(!heroRun){heroRun=true;heroLast=0;requestAnimationFrame(heroLoop)}}

/* ---------- horizontal ---------- */
const Hp=[{n:['Moto','Auto'],A:[0,20,-2],B:[135,0,-4.8]},{n:['Moto','Auto'],A:[0,20,-2],B:[90,-10,-2]},{n:['Auto','Moto'],A:[0,30,-3],B:[250,0,-2]},{n:['Moto','Auto'],A:[0,0,3],B:[0,9,0]},{n:['Auto','Moto'],A:[0,10,2],B:[0,20,-2]}];
const HS={n:['A','B'],t:0,play:false,m:null};
const mv=(x0,v0,a,stop)=>{const ts=(stop&&a&&v0&&Math.sign(a)!==Math.sign(v0))?-v0/a:Infinity;return {ts,x0,v0,a,x:t=>{const tt=Math.min(t,ts);return x0+v0*tt+.5*a*tt*tt},v:t=>t>=ts?0:v0+a*t}};
function hRead(){const st=$('hstop').checked;const A=mv(+$('hxA').value||0,+$('hvA').value||0,+$('haA').value||0,st),B=mv(+$('hxB').value||0,+$('hvB').value||0,+$('haB').value||0,st);
  const f=t=>A.x(t)-B.x(t);let te=null,t0=0;const dt=.004;if(Math.abs(f(0))<1e-9){t0=dt;while(t0<60&&Math.abs(f(t0))<1e-9)t0+=dt}
  let prev=f(t0);for(let t=t0+dt;t<=60;t+=dt){const cur=f(t);if(cur===0){te=t;break}if(Math.sign(cur)!==Math.sign(prev)){let lo=t-dt,hi=t;for(let k=0;k<50;k++){const mid=(lo+hi)/2;Math.sign(f(mid))===Math.sign(f(lo))?lo=mid:hi=mid}te=(lo+hi)/2;break}prev=cur}
  const fin=[A.ts,B.ts].filter(isFinite);let T=te!=null?te*1.35:Math.max(10,...fin.map(v=>v*1.25));T=Math.min(Math.max(T,2),60);
  HS.m={A,B,te,T};$('ht').max=T.toFixed(2);if(HS.t>T)HS.t=0;hOut();drawH()}
function hLoad(i){const p=Hp[i];HS.n=p.n;[['hxA',p.A[0]],['hvA',p.A[1]],['haA',p.A[2]],['hxB',p.B[0]],['hvB',p.B[1]],['haB',p.B[2]]].forEach(([k,v])=>$(k).value=v);HS.t=0;$('ht').value=0;hRead()}
function drawH(){const {A,B,T,te}=HS.m,t=HS.t;const {x,w,h}=cv('hC');
  const N=240,sA=[],sB=[];let lo=Infinity,hi=-Infinity;for(let i=0;i<=N;i++){const tt=T*i/N,a=A.x(tt),b=B.x(tt);sA.push([tt,a]);sB.push([tt,b]);lo=Math.min(lo,a,b);hi=Math.max(hi,a,b)}
  const pad=(hi-lo)*.08||5;lo-=pad;hi+=pad;
  const rx=v=>40+(v-lo)/(hi-lo)*(w-80),ry=70;
  x.fillStyle=pal.pale;x.fillRect(0,ry-34,w,58);x.strokeStyle=pal.mut;x.setLineDash([10,8]);x.beginPath();x.moveTo(0,ry-5);x.lineTo(w,ry-5);x.stroke();x.setLineDash([]);
  x.font='11px Inter,sans-serif';x.fillStyle=pal.mut;x.textAlign='center';for(const v of nice(lo,hi,6)){x.fillText(fmt(v,0),rx(v),ry+38)}
  const car=(px,c,lab,up)=>{x.fillStyle=c;x.beginPath();x.roundRect?x.roundRect(px-18,up?ry-30:ry-2,36,18,5):x.rect(px-18,up?ry-30:ry-2,36,18);x.fill();x.fillStyle=pal.ink;x.font='600 12px Inter,sans-serif';x.fillText(lab,px,up?ry-36:ry+30)};
  car(rx(A.x(t)),pal.co,HS.n[0],true);car(rx(B.x(t)),pal.acc,HS.n[1],false);
  x.fillStyle=pal.mut;x.font='11px Inter,sans-serif';x.textAlign='left';x.fillText('x (m)',4,ry+38);
  const b={x:52,y:150,w:w-70,h:h-150-36};const P=plot(x,b,[0,T],[lo,hi],[{p:sA,c:pal.co},{p:sB,c:pal.acc}],{t:'posición x (m) vs t (s)',xl:'t (s)'});
  x.strokeStyle=pal.mut;x.lineWidth=1;x.setLineDash([4,3]);x.beginPath();x.moveTo(P.X(t),b.y);x.lineTo(P.X(t),b.y+b.h);x.stroke();x.setLineDash([]);
  if(te!=null){x.beginPath();x.arc(P.X(te),P.Y(A.x(te)),8,0,7);x.strokeStyle=pal.ink;x.lineWidth=2;x.stroke()}
  for(const [M,c] of [[A,pal.co],[B,pal.acc]])if(isFinite(M.ts)&&M.ts<T){x.fillStyle=c;x.font='11px Inter,sans-serif';x.textAlign='left';x.fillText('se detiene',P.X(M.ts)+4,P.Y(M.x(M.ts))-8);dot(x,P.X(M.ts),P.Y(M.x(M.ts)),3.5,c)}}
function hOut(){const {A,B,te}=HS.m,c=[];const n=HS.n;
  if(te!=null){c.push(['Tiempo del encuentro',fmt(te)+' s'],['Posición del encuentro',fmt(A.x(te))+' m'],[`${n[0]} recorrió`,fmt(Math.abs(A.x(te)-A.x0))+' m'],[`${n[1]} recorrió`,fmt(Math.abs(B.x(te)-B.x0))+' m'],[`v ${n[0]} en el encuentro`,fmt(A.v(te))+' m/s'],[`v ${n[1]} en el encuentro`,fmt(B.v(te))+' m/s'])}else c.push(['Encuentro','no se encuentran (en 60 s)']);
  for(const [M,k] of [[A,n[0]],[B,n[1]]])if(isFinite(M.ts))c.push([`${k} se detiene`,`a los ${fmt(M.ts)} s, tras ${fmt(Math.abs(M.x(M.ts)-M.x0))} m`]);
  $('hout').innerHTML=c.map(([a,b])=>`<div>${esc(a)}<b>${b}</b></div>`).join('')}
if($('hC')){$('hpre').onchange=e=>hLoad(+e.target.value);['hxA','hvA','haA','hxB','hvB','haB','hstop'].forEach(k=>$(k).oninput=hRead);
$('ht').oninput=e=>{HS.t=+e.target.value;drawH()};
$('hplay').onclick=()=>{HS.play=!HS.play;$('hplay').textContent=HS.play?'Pausa':'Reproducir';if(HS.play){if(HS.t>=HS.m.T-1e-6)HS.t=0;let last=performance.now();const step=now=>{if(!HS.play||!$('sim-horizontal').classList.contains('on')){HS.play=false;$('hplay').textContent='Reproducir';return}HS.t=Math.min(HS.m.T,HS.t+(now-last)/1000*Math.max(1,HS.m.T/8));last=now;$('ht').value=HS.t;drawH();if(HS.t>=HS.m.T){HS.play=false;$('hplay').textContent='Reproducir';return}requestAnimationFrame(step)};requestAnimationFrame(step)}};}

/* ---------- gráficos MRUV ---------- */
function drawG(){const x0=+$('gx0').value,v0=+$('gv0').value,a=+$('ga').value,t=+$('gt').value;
  $('gx0v').textContent=fmt(x0);$('gv0v').textContent=fmt(v0);$('gav').textContent=fmt(a);$('gtv').textContent=fmt(t,1);
  const {x,w,h}=cv('gC');const T=10,N=200,X=tt=>x0+v0*tt+.5*a*tt*tt,Vv=tt=>v0+a*tt;
  const px=[],pv=[];for(let i=0;i<=N;i++){const tt=T*i/N;px.push([tt,X(tt)]);pv.push([tt,Vv(tt)])}
  const xr=[Math.min(...px.map(p=>p[1]),0),Math.max(...px.map(p=>p[1]),0)],vr=[Math.min(...pv.map(p=>p[1]),0),Math.max(...pv.map(p=>p[1]),0)];
  const gh=(h-60)/3-20;const b1={x:56,y:22,w:w-72,h:gh*1.25},b2={x:56,y:22+gh*1.25+40,w:w-72,h:gh},b3={x:56,y:b2.y+gh+40,w:w-72,h:gh*.6};
  const P1=plot(x,b1,[0,T],xr,[{p:px,c:pal.co}],{t:'x (m)'});
  const sl=Vv(t),xt=X(t),dtt=1.5;x.strokeStyle=pal.acc;x.lineWidth=2;x.beginPath();x.moveTo(P1.X(Math.max(0,t-dtt)),P1.Y(xt-sl*(t-Math.max(0,t-dtt))));x.lineTo(P1.X(Math.min(T,t+dtt)),P1.Y(xt+sl*(Math.min(T,t+dtt)-t)));x.stroke();dot(x,P1.X(t),P1.Y(xt),5,pal.acc);
  const P2=plot(x,b2,[0,T],vr,[],{t:'v (m/s)'});
  x.fillStyle=pal.pale;x.globalAlpha=.9;x.beginPath();x.moveTo(P2.X(0),P2.Y(0));for(let i=0;i<=60;i++){const tt=t*i/60;x.lineTo(P2.X(tt),P2.Y(Vv(tt)))}x.lineTo(P2.X(t),P2.Y(0));x.closePath();x.fill();x.globalAlpha=1;
  plot(x,b2,[0,T],vr,[{p:pv,c:pal.co}],{});dot(x,P2.X(t),P2.Y(sl),5,pal.acc);
  plot(x,b3,[0,T],[Math.min(a,0)-1,Math.max(a,0)+1],[{p:[[0,a],[T,a]],c:pal.co}],{t:'a (m/s²)',xl:'t (s)'});
  const ts=a!==0?-v0/a:null;
  $('gout').innerHTML=[['x(t)',fmt(xt)+' m'],['v(t) = pendiente del x–t',fmt(sl)+' m/s'],['Área bajo v–t = Δx',fmt(xt-x0)+' m'],['Se frena y da la vuelta',ts!=null&&ts>0&&ts<=T?`en t = ${fmt(ts)} s`:'no (en 0–10 s)']].map(([p,q])=>`<div>${p}<b>${q}</b></div>`).join('')}
if($('gC'))['gx0','gv0','ga','gt'].forEach(k=>$(k).oninput=drawG);

/* ---------- sistemas de masas ---------- */
const Pp=[[8,2,0,0,4],[10,8,30,0,4],[0.15,0.2,90,0,1],[25,0,30,250,5],[10,2,30,0,4]];
const PS={t:0,play:false,m:null};
function pRead(){const m1=Math.max(0,+$('pm1').value||0),m2=Math.max(0,+$('pm2').value||0),al=Math.min(90,Math.max(0,+$('pal').value||0)),F=+$('pF').value||0,d=Math.max(0,+$('pd').value||0);
  const s=Math.sin(al*Math.PI/180),c=Math.cos(al*Math.PI/180),M=m1+m2;const a=M>0?(m2*g-m1*g*s+F)/M:0;const T=m2>0?m2*(g-a):0,N=m1*g*c;const tt=Math.abs(a)>1e-9?Math.sqrt(2*d/Math.abs(a)):Infinity;
  PS.m={m1,m2,al,F,d,s,c,a,T,N,tt,v:Math.abs(a)*tt};PS.t=0;pOut();drawP()}
function pLoad(i){const p=Pp[i];['pm1','pm2','pal','pF','pd'].forEach((k,j)=>$(k).value=p[j]);pRead()}
function drawP(){const m=PS.m;const {x,w,h}=cv('pC');const disp=Math.sign(m.a)*Math.min(m.d,.5*Math.abs(m.a)*PS.t*PS.t);
  const px=Math.min(w*.66,w-70),py=110,r=12,Ls=Math.min(px-30,300),al=m.al*Math.PI/180,ux=-Math.cos(al),uy=Math.sin(al),nx=-Math.sin(al),ny=-Math.cos(al);
  const Qx=px-r*.2,Qy=py+r;const k=Ls/(m.d*2.6||1);
  x.fillStyle=pal.pale;x.strokeStyle=pal.ink;x.lineWidth=2;x.beginPath();x.moveTo(Qx,Qy);x.lineTo(Qx+Ls*ux,Qy+Ls*uy);x.lineTo(Qx,Qy+Ls*uy);x.closePath();if(m.al>2&&m.al<88)x.fill();x.beginPath();x.moveTo(Qx,Qy);x.lineTo(Qx+Ls*ux,Qy+Ls*uy);x.stroke();
  if(m.al<=2){x.beginPath();x.moveTo(Qx-Ls+20,Qy);x.lineTo(Qx-Ls+20,h-10);x.moveTo(Qx-10,Qy);x.lineTo(Qx-10,h-10);x.strokeStyle=pal.mut;x.stroke()}
  x.beginPath();x.arc(px,py,r,0,7);x.strokeStyle=pal.ink;x.lineWidth=2;x.stroke();
  const bw=46,bh=30;let s0=Ls*.62+disp*k;s0=Math.max(bw/2+r,Math.min(Ls-bw/2,s0));
  const Bx=Qx+s0*ux,By=Qy+s0*uy,cx=Bx+nx*bh/2,cy=By+ny*bh/2;
  if(m.m1>0){x.save();x.translate(Bx,By);x.rotate(-al);x.fillStyle=pal.bg;x.strokeStyle=pal.ink;x.fillRect(-bw/2,-bh,bw,bh);x.strokeRect(-bw/2,-bh,bw,bh);x.fillStyle=pal.ink;x.font='600 13px Inter,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('m₁',0,-bh/2);x.restore()}
  if(m.m2>0){const ex=cx-ux*(bw/2),ey=cy-uy*(bw/2);x.strokeStyle=pal.mut;x.lineWidth=1.5;x.beginPath();x.moveTo(ex,ey);x.lineTo(px-r*Math.sin(al)*0,py-r);x.stroke();
    const hx=px+r,hy=Math.max(py+20,Math.min(h-40,py+110-disp*k));x.beginPath();x.moveTo(hx,py);x.lineTo(hx,hy);x.stroke();x.fillStyle=pal.bg;x.strokeStyle=pal.ink;x.lineWidth=2;x.fillRect(hx-18,hy,36,32);x.strokeRect(hx-18,hy,36,32);x.fillStyle=pal.ink;x.font='600 13px Inter,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('m₂',hx,hy+16);
    const fm=Math.max(m.m1*g,m.m2*g,Math.abs(m.F),m.T,1),sc=70/fm;arrow(x,hx+28,hy+16,hx+28,hy+16+m.m2*g*sc,pal.ink,'P₂');arrow(x,hx-28,hy+16,hx-28,hy+16-m.T*sc,pal.co,'T')}
  if(m.m1>0){const fm=Math.max(m.m1*g,m.m2*g,Math.abs(m.F),m.T,1),sc=70/fm;arrow(x,cx,cy,cx,cy+m.m1*g*sc,pal.ink,'P₁');if(m.al<89.5)arrow(x,cx,cy,cx+nx*m.N*sc,cy+ny*m.N*sc,pal.co,'N');if(m.m2>0)arrow(x,cx-ux*10,cy-uy*10,cx-ux*(10+m.T*sc),cy-uy*(10+m.T*sc),pal.co,'T');if(m.F)arrow(x,cx+ux*(bw/2+4)+nx*6,cy+uy*(bw/2+4)+ny*6,cx+ux*(bw/2+4)+nx*6-ux*m.F*sc,cy+uy*(bw/2+4)+ny*6-uy*m.F*sc,pal.acc,'F')}
  x.fillStyle=pal.mut;x.font='12px Inter,sans-serif';x.textAlign='left';x.textBaseline='top';x.fillText(`α = ${fmt(m.al,0)}°   t = ${fmt(Math.min(PS.t,m.tt),2)} s`,10,10)}
function pOut(){const m=PS.m,dir=m.a>1e-9?(m.m2>0?'m₂ baja':'m₁ sube hacia la polea'):m.a<-1e-9?(m.m2>0?'m₂ sube':'m₁ baja por el plano'):'equilibrio';
  $('pout').innerHTML=[['Aceleración',fmt(Math.abs(m.a))+' m/s²'],['Sentido',dir],['Tensión T',fmt(m.T)+' N'],['Normal sobre m₁',fmt(m.N)+' N'],[`Tiempo en recorrer ${fmt(m.d)} m`,isFinite(m.tt)?fmt(m.tt)+' s':'no se mueve'],['Velocidad al recorrer d',isFinite(m.tt)?fmt(m.v)+' m/s':'0']].map(([a,b])=>`<div>${a}<b>${b}</b></div>`).join('');
  const sa=ft(m.s,3);let e=R`<p>Sentido positivo: hacia donde \(m_2\) baja (\(m_1\) va hacia la polea).</p>\[\begin{aligned}(1):&\ T + F - m_1 g\sin\alpha = m_1 a\\ (2):&\ m_2 g - T = m_2 a\\ \text{sumando}:&\ a=\frac{m_2 g - m_1 g\sin\alpha + F}{m_1+m_2}=\frac{${ft(m.m2*g)}-${ft(m.m1*g)}\cdot ${sa}+${ft(m.F)}}{${ft(m.m1+m.m2)}}=${ft(m.a)}\ \tfrac{\text{m}}{\text{s}^2}\end{aligned}\]`;
  if(m.a<0)e+='<p>Dio negativa: el sistema se mueve al revés del sentido supuesto (partiendo del reposo y sin rozamiento, solo cambia el signo).</p>';
  e+=R`<p>Tensión desde (2): \(T=m_2(g-a)=${ft(m.T)}\) N. Velocidad tras \(d\): \(v=\sqrt{2|a|d}=${ft(m.v)}\) m/s.</p>`;$('peq').innerHTML=e;tex($('peq'))}
if($('pC')){$('ppre').onchange=e=>pLoad(+e.target.value);['pm1','pm2','pal','pF','pd'].forEach(k=>$(k).oninput=pRead);
$('pplay').onclick=()=>{if(PS.play)return;PS.t=0;PS.play=true;let last=performance.now();const step=now=>{if(!$('sim-plano').classList.contains('on')){PS.play=false;return}PS.t+=(now-last)/1000*Math.max(.5,Math.min(3,PS.m.tt/3||1));last=now;drawP();if(PS.t>=PS.m.tt||!isFinite(PS.m.tt)){PS.play=false;return}requestAnimationFrame(step)};requestAnimationFrame(step)};}

/* ---------- ascensor ---------- */
const AS={t:0,run:false};
function aCalc(){if($('amode').value==='0'){const m=+$('am').value||0,aa=Math.abs(+$('aa').value||0),cs=$('acaso').value;const ay={c:0,sa:aa,sf:-aa,ba:-aa,bf:aa,cc:-g}[cs];const vdir={c:1,sa:1,sf:1,ba:-1,bf:-1,cc:-1}[cs];return {mode:0,m,ay,vdir,N:Math.max(0,m*(g+ay)),cs}}
  const M=+$('aM').value||0,m1=+$('am1').value||0,m2=+$('am2').value||0,al=(+$('aal').value||0)*Math.PI/180,s=Math.sin(al);const tot=M+m1+m2;const a=tot?((M+m1)*g-m2*g*s)/tot:0;return {mode:1,M,m1,m2,al,s,a,N:Math.max(0,m1*(g-a)),T:m2*(a+g*s),ay:-a,vdir:a>=0?-1:1,m:m1}}
function drawA(){const q=aCalc();const {x,w,h}=cv('aC');const sh=q.mode?Math.min(w*.62,w-120):Math.min(w*.4,200),cabW=110,cabH=130;
  let cx,cyTop;
  if(q.mode===0){cx=sh/2+20;x.strokeStyle=pal.line;x.lineWidth=2;x.strokeRect(cx-cabW/2-10,8,cabW+20,h-16);const off=((AS.t*40*q.vdir)%120+120)%120;cyTop=(h-cabH)/2+(q.vdir>0?-1:1)*(off-60)*.6}
  else{const tx=sh*.15,ty=90,al=q.al,px=sh*.62,py=ty;x.strokeStyle=pal.ink;x.lineWidth=2;x.fillStyle=pal.pale;
    x.beginPath();x.moveTo(px,py);x.lineTo(px-150*Math.cos(al),py+150*Math.sin(al));x.lineTo(px,py+150*Math.sin(al));x.closePath();if(q.al>.03)x.fill();x.beginPath();x.moveTo(px,py);x.lineTo(px-150*Math.cos(al),py+150*Math.sin(al));x.stroke();
    if(q.al<=.03){x.beginPath();x.moveTo(px-150,py);x.lineTo(px-150,h-8);x.moveTo(px-6,py);x.lineTo(px-6,h-8);x.strokeStyle=pal.mut;x.stroke()}
    const bs=90;const bx=px-bs*Math.cos(al),by=py+bs*Math.sin(al);x.save();x.translate(bx,by);x.rotate(-al);x.fillStyle=pal.pale;x.strokeStyle=pal.ink;x.fillRect(-24,-32,48,32);x.strokeRect(-24,-32,48,32);x.fillStyle=pal.ink;x.font='600 13px Inter,sans-serif';x.textAlign='center';x.fillText('m₂',0,-12);x.restore();
    x.beginPath();x.arc(px+8,py-8,10,0,7);x.strokeStyle=pal.ink;x.stroke();x.strokeStyle=pal.mut;x.lineWidth=1.5;x.beginPath();x.moveTo(bx+24*Math.cos(al)-16*Math.sin(al),by-24*Math.sin(al)-16*Math.cos(al));x.lineTo(px+4,py-18);x.stroke();
    cx=px+18+cabW/2-8;cyTop=py+40;x.beginPath();x.moveTo(px+18,py-8);x.lineTo(px+18,cyTop);x.stroke();cx=px+18}
  x.fillStyle=pal.bg;x.strokeStyle=pal.ink;x.lineWidth=2;x.fillRect(cx-cabW/2,cyTop,cabW,cabH);x.strokeRect(cx-cabW/2,cyTop,cabW,cabH);
  if(q.mode===0){x.beginPath();x.moveTo(cx,0);x.lineTo(cx,cyTop);x.strokeStyle=q.cs==='cc'?pal.acc:pal.mut;x.setLineDash(q.cs==='cc'?[5,5]:[]);x.stroke();x.setLineDash([])}
  const sy=cyTop+cabH-14;x.fillStyle=pal.mut;x.fillRect(cx-30,sy,60,8);const bxh=36;x.fillStyle=pal.pale;x.strokeStyle=pal.ink;x.fillRect(cx-17,sy-bxh,34,bxh);x.strokeRect(cx-17,sy-bxh,34,bxh);
  const mg=q.m*g,fm=Math.max(mg,q.N,1),sc=55/fm;arrow(x,cx-26,sy-bxh/2,cx-26,sy-bxh/2-q.N*sc,pal.co,'N');arrow(x,cx+26,sy-bxh/2,cx+26,sy-bxh/2+mg*sc,pal.ink,'P');
  const ax=q.mode===0?cx+cabW/2+34:cx-cabW/2-26;if(Math.abs(q.ay)>1e-9)arrow(x,ax,cyTop+cabH/2,ax,cyTop+cabH/2-Math.sign(q.ay)*40,pal.acc,'a');
  const rx=q.mode===0?sh+60:cx+cabW/2+16;x.textAlign='left';x.textBaseline='top';x.fillStyle=pal.mut;x.font='13px Inter,sans-serif';
  if(rx<w-90){x.fillText('La balanza marca',rx,40);x.fillStyle=pal.ink;x.font='600 32px "Space Grotesk",sans-serif';x.fillText(fmt(q.N,1)+' N',rx,60);x.font='13px Inter,sans-serif';x.fillStyle=pal.mut;x.fillText(`≈ ${fmt(q.N/g,1)} kg "aparentes"`,rx,100);x.fillText(`peso real: ${fmt(mg,1)} N`,rx,120)}}
function aOut(){const q=aCalc();let c,e;
  if(q.mode===0){c=[['Balanza',fmt(q.N)+' N'],['Peso real',fmt(q.m*g)+' N'],['Aceleración',q.ay?fmt(Math.abs(q.ay))+' m/s² '+(q.ay>0?'hacia arriba':'hacia abajo'):'0']];
    e=R`\[N-mg=ma\ \Rightarrow\ N=m(g+a)=${ft(q.m)}\cdot(10${q.ay>=0?'+':'-'}${ft(Math.abs(q.ay))})=${ft(q.N)}\ \text{N}\]<p>${q.ay>0?'La aceleración apunta hacia arriba: la balanza marca más que el peso.':q.ay<0?'La aceleración apunta hacia abajo: la balanza marca menos que el peso.':'Sin aceleración: marca el peso.'}</p>`}
  else{c=[['Aceleración',fmt(Math.abs(q.a))+' m/s²'],['Montacargas',q.a>0?'baja':q.a<0?'sube':'quieto'],['Balanza',fmt(q.N)+' N'],['Tensión',fmt(q.T)+' N']];
    e=R`<p>Positivo: montacargas bajando.</p>\[a=\frac{(M+m_1)g-m_2 g\sin\alpha}{M+m_1+m_2}=\frac{${ft((q.M+q.m1)*g)}-${ft(q.m2*g*q.s)}}{${ft(q.M+q.m1+q.m2)}}=${ft(q.a)}\]\[\text{caja: } m_1 g-N=m_1 a\Rightarrow N=m_1(g-a)=${ft(q.N)}\ \text{N}\]`}
  $('aout').innerHTML=c.map(([a,b])=>`<div>${a}<b>${b}</b></div>`).join('');$('aexp').innerHTML=e;tex($('aexp'))}
function aUpd(){$('a0').hidden=$('amode').value!=='0';$('a1').hidden=$('amode').value!=='1';aOut();drawA();aAnim()}
function aAnim(){if(AS.run||reduce)return;AS.run=true;let last=performance.now();const step=now=>{if(!$('sim-ascensor').classList.contains('on')){AS.run=false;return}AS.t+=(now-last)/1000;last=now;drawA();requestAnimationFrame(step)};requestAnimationFrame(step)}
if($('aC'))['amode','am','aa','acaso','aM','am1','am2','aal'].forEach(k=>$(k).oninput=aUpd);

/* ---------- trabajo ---------- */
function tCalc(){const m=+$('tm').value||0,F=+$('tF').value||0,th=(+$('tth').value||0)*Math.PI/180,al=(+$('tal').value||0)*Math.PI/180,dir=+$('tdir').value,fr=Math.abs(+$('tfr').value||0),v0=Math.abs(+$('tv0').value||0),d=Math.max(0,+$('td').value||0);
  const WF=F*d*Math.cos(th),WP=-dir*m*g*d*Math.sin(al),Wfr=-fr*d,W=WF+WP+Wfr,Ec0=.5*m*v0*v0,Ecf=Ec0+W;return {m,F,th,al,dir,fr,v0,d,WF,WP,Wfr,W,Ec0,Ecf,vf:Ecf>=0&&m>0?Math.sqrt(2*Ecf/m):null}}
function drawT(){const q=tCalc();const {x,w,h}=cv('tC');const L=Math.min(w-60,420),ox=(w-L)/2,oy=h-34;const ca=Math.cos(q.al),sa=Math.sin(q.al);
  x.fillStyle=pal.pale;x.strokeStyle=pal.ink;x.lineWidth=2;x.beginPath();x.moveTo(ox,oy);x.lineTo(ox+L*ca,oy-L*sa);x.lineTo(ox+L*ca,oy);x.closePath();if(q.al>0.01)x.fill();x.beginPath();x.moveTo(ox,oy);x.lineTo(ox+L*ca,oy-L*sa);x.stroke();
  const s=L*.45,bx=ox+s*ca,by=oy-s*sa,bw=50,bh=32;x.save();x.translate(bx,by);x.rotate(-q.al);x.fillStyle=pal.bg;x.fillRect(-bw/2,-bh,bw,bh);x.strokeRect(-bw/2,-bh,bw,bh);x.restore();
  const nx=-sa,ny=-ca,cx=bx+nx*bh/2,cy=by+ny*bh/2,dx=q.dir*ca,dy=-q.dir*sa;const fm=Math.max(q.m*g,q.F,q.fr,1),k=80/fm;
  const Lf=f=>f?Math.max(22,f*k):0;arrow(x,cx,cy,cx,cy+Lf(q.m*g),pal.ink,'P');arrow(x,cx,cy,cx+nx*Lf(q.m*g*ca),cy+ny*Lf(q.m*g*ca),pal.co,'N');
  const fa=Math.atan2(dy,dx)-q.th;if(q.F)arrow(x,cx,cy,cx+Math.cos(fa)*Lf(q.F),cy+Math.sin(fa)*Lf(q.F),pal.acc,'F');if(q.fr)arrow(x,bx-dx*bw/2,by-dy*bw/2,bx-dx*(bw/2+Lf(q.fr)),by-dy*(bw/2+Lf(q.fr)),pal.mut,'f');
  arrow(x,bx-dx*30+nx*(-14),by-dy*30-ny*14,bx+dx*30+nx*(-14),by+dy*30-ny*14,pal.mut,'d');
  const rows=[['W de F',q.WF],['W del peso',q.WP],['W de la normal',0],['W del rozamiento',q.Wfr],['W total = ΔEc',q.W]];const mx=Math.max(...rows.map(r=>Math.abs(r[1])),1);
  $('tbars').innerHTML=rows.map(([l,v])=>`<div><span>${l}</span><i class="${v<0?'n':''}" style="width:${Math.max(.5,Math.abs(v)/mx*100)}%"></i><b>${fmt(v,1)} J</b></div>`).join('');
  $('tout').innerHTML=[['Ec inicial',fmt(q.Ec0,1)+' J'],['Ec final',q.Ecf>=0?fmt(q.Ecf,1)+' J':'—'],['Velocidad final',q.vf!=null?fmt(q.vf)+' m/s':'no llega: se detiene antes']].map(([a,b])=>`<div>${a}<b>${b}</b></div>`).join('')}
if($('tC'))['tm','tF','tth','tal','tdir','tfr','tv0','td'].forEach(k=>$(k).oninput=drawT);

/* ---------- autoevaluaciones ---------- */
const AUT={autoL:[
 ['Balcón a 20 m: piedra hacia arriba a 15 m/s; desde el suelo, al mismo tiempo, una pelota hacia arriba. Llegan juntas a la terraza de 30 m. a) Altura máxima de la piedra. b) Velocidad inicial de la pelota.','a) 31,25 m (a los 1,5 s). b) 35 m/s (llegan a los 1 s).'],
 ['Moto detenida; un auto se acerca a 30 m/s y frena a 3 m/s², y en ese instante la moto acelera a 2 m/s² hacia él. Se encuentran justo cuando el auto se detiene. Distancia recorrida por cada uno.','Moto 100 m; auto 150 m (el auto se detiene a los 10 s).'],
 ['M = 8 kg en una mesa lisa unido a m = 2 kg que cuelga. Sobre M, F = 50 N a 60° de la horizontal. a) Aceleración. b) Tensión.','a) 0,5 m/s² (solo cuenta F·cos60° = 25 N contra los 20 N del colgante). b) T = 21 N.'],
 ['Dos cuerpos de 3 kg, uno en un plano liso de 30° y otro en un plano horizontal, unidos por una soga. Al del plano se le aplica F = 10 N paralela. a) Trabajo de F cuando baja 4 m. b) ΔEc del cuerpo horizontal en esos 4 m.','a) 40 J. b) 50 J.'],
 ['Montacargas de 45 kg con una caja de 5 kg, unido a una masa de 150 kg que lo hace subir. a) Velocidad tras subir 40 m desde el reposo. b) Lectura de la balanza.','a) 20 m/s (a = 5 m/s², t = 4 s). b) 75 N.'],
 ['Polea del techo con dos masas de 10 kg; de una cuelga m, de la otra se tira con F = 50 N. Equilibrio. a) m. b) Se corta la soga de m: trabajo de F hasta 10 m/s.','a) 5 kg. b) 1000 J.'],
 ['Desde el suelo, piedra hacia arriba a 30 m/s; desde el techo (30 m) se suelta una pelota. a) Altura máxima. b) Altura del primer cruce.','a) 45 m. b) 25 m.'],
 ['Plano liso de 20 m a 30°. Desde arriba se arroja una bola con velocidad desconocida; desde la mitad del plano se suelta un bloque en el mismo instante. Llegan juntos abajo. a) Tiempo del bloque. b) Velocidad inicial de la bola.','a) 2 s (10 m con 5 m/s²). El PDF dice 5 s, pero con ese dato no sale la b). b) 5 m/s.'],
 ['Una persona empuja por un plano liso de 30° una caja de 10 kg que empuja a otra de 4 kg con 60 N. a) Fuerza de la persona. b) Aceleración.','a) 210 N. b) 10 m/s².'],
 ['Una persona levanta con una soga dos cajas de 6 kg y 3 kg aplicando 100 N hasta hacer 900 J. a) Altura. b) ΔEc de cada caja.','a) 9 m. b) 60 J y 30 J.'],
 ['Montacargas de 40 kg (con balanza) y caja m₁, unido a m₂ y m₃ de 75 kg en un plano liso de 30°. La balanza marca 112,5 N. a) m₁. b) Tensión entre m₂ y m₃.','a) 10 kg. b) 281,25 N.']],
autoD:[
 ['Tres masas de 2, 5 y 3 kg unidas por sogas sobre una superficie lisa, arrastradas por F = 20 N a 60°. a) Tensiones. b) Aceleración.','a) T₁ = 2 N; T₂ = 7 N. b) 1 m/s².'],
 ['Planos lisos de 30° y 60°, m₁ = 5 kg en el de 30° y m₂ = 10 kg en el de 60°, unidas por una soga sobre una polea. a) Aceleración. b) Tensión.','a) 4,11 m/s². b) 45,55 N.'],
 ['m = 10 kg y M = 30 kg en un plano de 30°, aceleradas hacia arriba con una fuerza horizontal sobre M. La soga entre ellas tiene 100 N. Aceleración, F y desplazamiento al llegar a 5 m/s.','a = 5 m/s²; F = 461,89 N; 2,5 m.'],
 ['Montacargas de 45 kg con caja de 5 kg, unido a 150 kg que lo hace subir. Velocidad tras 40 m y lectura de la balanza.','20 m/s (t = 4 s); 75 N.'],
 ['m = 10 kg en un plano liso de 30° unido a M = 40 kg en un plano horizontal, sobre el que actúa F = 300 N a 60°. Aceleración, tensión y desplazamiento al llegar a 8 m/s.','a = 2 m/s²; T = 70 N; 16 m.'],
 ['Montacargas de 84 kg (con balanza) con caja m, unido a un contrapeso de 84 kg en un plano liso de 30°. La balanza marca 252 N. a) m. b) Tensión.','Calculado acá (el campus no trae la respuesta): el montacargas baja con a = 4 m/s²; m = 42 kg; T = 756 N.']],
autoC:[
 ['Balcón a 5 m, piedra hacia arriba a 24 m/s. a) Altura máxima. b) Tiempo hasta el suelo.','a) 33,8 m (a los 2,4 s). b) 5 s.'],
 ['Un auto a 18 m/s frena a 2 m/s²; una moto que viene de frente a 10 m/s acelera a 4 m/s². Se encuentran cuando el auto se detiene. a) Dónde se detiene el auto. b) Posición inicial de la moto.','a) 81 m. b) 333 m.'],
 ['Piedra desde el suelo a 25 m/s; pelota soltada desde 25 m. a) Altura máxima. b) Altura del cruce.','a) 31,25 m (2,5 s). b) 20 m (1 s).'],
 ['Moto detenida, auto a 30 m/s que frena a 3 m/s², moto que acelera a 2 m/s²; se encuentran cuando el auto se detiene.','Moto 100 m; auto 150 m.'],
 ['Balcón a 15 m, piedra hacia arriba a 20 m/s. Cuando llega a la altura de la terraza, desde ahí se lanza hacia arriba una pelota a 10 m/s. Llegan juntas al suelo. a) Altura máxima. b) Altura del edificio.','a) 35 m. b) 30 m.'],
 ['Un auto a 10 m/s es pasado por una moto a 20 m/s. En ese instante el auto acelera a 2 m/s² y la moto frena a 2 m/s². a) Distancia de frenado de la moto. b) Distancia del auto hasta alcanzarla.','a) 100 m (10 s). b) 75 m (a los 5 s).']]};
if($('autoL'))for(const k in AUT)$(k).innerHTML=AUT[k].map(([q,a],i)=>`<details><summary>${i+1}. ${esc(q)}</summary><div><p class="res">${esc(a)}</p></div></details>`).join('');

/* ---------- generador ---------- */
const GEN=[
 ()=>{const y1=pick([5,6,8,10,12,15,16,18,20]),v1=pick([10,15,20,25,30]);const te=v1<=10?1:pick([1,1,2]);const H=y1+v1*te,ye=H-5*te*te,ym=y1+v1*v1/20;
  return {q:`Desde un balcón a ${y1} m del suelo se lanza hacia arriba una piedra a ${v1} m/s. En el mismo instante se suelta una pelota desde el techo, a ${H} m del suelo. Calculá a) la altura máxima de la piedra y b) la altura del cruce (ambas desde el suelo). g = 10 m/s².`,ans:[['a) Altura máxima (m)',ym],['b) Altura del cruce (m)',ye]],
  sol:R`<p>Eje y hacia arriba, origen en el suelo.</p>\[y_1=${y1}+${v1}t-5t^2\qquad y_2=${H}-5t^2\]<p>a) \(v_1=${v1}-10t=0\Rightarrow t=${ft(v1/10)}\) s; \(y_{max}=${y1}+\frac{${v1}^2}{20}=${ft(ym)}\) m.</p><p>b) \(${y1}+${v1}t=${H}\Rightarrow t=${te}\) s; \(y=${H}-5\cdot${te}^2=${ft(ye)}\) m.</p>`}},
 ()=>{let v,aM,ts;do{v=pick([20,24,30]);aM=pick([2,3,4]);ts=v/aM}while(ts<4);const t=pick([...Array(Math.ceil(ts)-2).keys()].map(i=>i+2).filter(t=>t<ts));const aA=pick([2,3,4,4.8,5,6]);const dM=v*t-aM*t*t/2,vA=aA*t,xA=aA*t*t/2,D=dM+xA,stop=v*v/(2*aM),t2=2*v/aM-t;
  return {q:`Una moto circula a ${v} m/s y frena a ${aM} m/s². En ese instante un auto detenido adelante arranca hacia la moto. Se encuentran cuando la moto recorrió ${fmt(dM)} m y el auto va a ${fmt(vA)} m/s. Calculá a) la distancia de frenado de la moto y b) la distancia inicial entre ellos.`,ans:[['a) Frenado (m)',stop],['b) Distancia inicial (m)',D]],
  sol:R`<p>a) \(d=\frac{v_0^2}{2a}=\frac{${v}^2}{2\cdot${aM}}=${ft(stop)}\) m (se detiene a los \(${ft(ts)}\) s).</p><p>b) \(${ft(dM)}=${v}t-${ft(aM/2)}t^2\Rightarrow t=${t}\) s o \(t=${ft(t2)}\) s; la segunda se descarta (es posterior a ${ft(ts)} s).</p><p>Auto: \(a_A=\frac{${ft(vA)}}{${t}}=${ft(aA)}\) m/s², recorre \(\tfrac12\cdot${ft(aA)}\cdot${t}^2=${ft(xA)}\) m. Distancia inicial \(=${ft(dM)}+${ft(xA)}=${ft(D)}\) m.</p>`}},
 ()=>{const m1=pick([40,50,60]),mM=pick([40,50]),a=pick([1,2,3,4,5,6]),mc=pick([3,4,5,6,8,9,10]);const N=mc*(g+a),F=(m1+mM)*a-m1*g*.5+mM*g+N;
  return {q:`Un montacargas de ${mM} kg (sin la caja) está unido por una soga, que pasa por una polea, a un bloque de ${m1} kg en un plano liso inclinado 30°. Sobre el bloque se aplica F = ${fmt(F)} N paralela al plano, hacia abajo, y el montacargas sube. La balanza bajo la caja marca ${fmt(N)} N. Calculá a) la aceleración y b) la masa de la caja.`,ans:[['a) Aceleración (m/s²)',a],['b) Masa de la caja (kg)',mc]],
  sol:R`\[\begin{aligned}(1):&\ F+m_1 g\sin30^\circ-T=m_1 a\\(M):&\ T-m_M g-N=m_M a\\(C):&\ N-m_C g=m_C a\end{aligned}\]<p>a) Sumando (1) y (M): \(a=\frac{${ft(F)}+${m1*5}-${mM*10}-${ft(N)}}{${m1+mM}}=${a}\) m/s².</p><p>b) \(m_C=\frac{N}{g+a}=\frac{${ft(N)}}{${10+a}}=${mc}\) kg.</p>`}},
 ()=>{const M=pick([6,8,10]),m=pick([2,3,4]),F=pick([20,30,40,50,60,70,80]),d=pick([5,8,10]);const a=(F+(M-m)*5)/(M+m),v=Math.sqrt(2*a*d);
  return {q:`Dos masas M = ${M} kg y m = ${m} kg están en un plano liso de 30°, unidas por una soga que pasa por una polea en lo alto del plano: si M baja, m sube. A M se le aplica F = ${F} N paralela al plano, hacia abajo. Calculá a) la aceleración y b) la velocidad luego de recorrer ${d} m desde el reposo.`,ans:[['a) Aceleración (m/s²)',a],['b) Velocidad (m/s)',v]],
  sol:R`\[F+(M-m)\,g\sin30^\circ=(M+m)\,a\Rightarrow a=\frac{${F}+${(M-m)*5}}{${M+m}}=${ft(a)}\ \tfrac{\text{m}}{\text{s}^2}\]\[v=\sqrt{2ad}=\sqrt{2\cdot${ft(a)}\cdot${d}}=${ft(v)}\ \tfrac{\text{m}}{\text{s}}\]`}},
 ()=>{const M=pick([10,20,25,40,50]),F=pick([20,30,40,50,60,80]),v=pick([6,8,10,12]);const m=F/g,W=M*v*v;
  return {q:`Dos masas iguales de ${M} kg cuelgan de una polea fija al techo. De una cuelga, con otra soga, una masa m; de la otra se tira hacia abajo con F = ${F} N. El conjunto está en equilibrio. a) Calculá m. b) Se corta la soga de m: calculá el trabajo de F hasta que las masas llegan a ${v} m/s.`,ans:[['a) m (kg)',m],['b) Trabajo de F (J)',W]],
  sol:R`<p>a) Equilibrio: \(Mg+F=Mg+mg\Rightarrow m=F/g=${ft(m)}\) kg.</p><p>b) Teorema en el sistema: tensiones y pesos se cancelan. \(W_F=\tfrac12(2M)v^2=${M}\cdot${v}^2=${W}\) J.</p>`}},
 ()=>{const m1=pick([4,5,6]),m2=pick([2,3]),F=(m1+m2)*g+pick([10,15,20,30,40]),W=pick([300,450,600,900,1200]);const h=W/F,dE=W-(m1+m2)*g*h,e1=dE*m1/(m1+m2),e2=dE*m2/(m1+m2);
  return {q:`Una persona levanta con una soga dos cajas atadas, de ${m1} kg y ${m2} kg, aplicando ${F} N hasta realizar un trabajo de ${W} J. Calculá a) la altura que suben y b) la variación de energía cinética de la caja de ${m1} kg.`,ans:[['a) Altura (m)',h],[`b) ΔEc caja de ${m1} kg (J)`,e1]],
  sol:R`<p>a) \(W_F=F\,h\Rightarrow h=\frac{${W}}{${F}}=${ft(h)}\) m.</p><p>b) \(\Delta E_c=W_F+W_P=${W}-${(m1+m2)*g}\cdot${ft(h)}=${ft(dE)}\) J. Misma velocidad: se reparte según la masa. Caja de ${m1} kg: \(${ft(e1)}\) J; caja de ${m2} kg: \(${ft(e2)}\) J.</p>`}}];
let streak=0;
function genNew(){const e=GEN[+$('xt').value]();const box=$('xbox');box.innerHTML=`<p>${esc(e.q)}</p><div class="ctl">${e.ans.map((a,i)=>`<label>${esc(a[0])}<input type="number" step="any" id="xa${i}"></label>`).join('')}<button class="btn" id="xchk">Verificar</button></div><div id="xres"></div><details><summary>Ver resolución</summary><div>${e.sol}</div></details>`;tex(box);
  $('xchk').onclick=()=>{let all=true;const out=e.ans.map((a,i)=>{const v=parseFloat(String($('xa'+i).value).replace(',','.'));const ok=isFinite(v)&&Math.abs(v-a[1])<=Math.max(.02*Math.abs(a[1]),.05);all=all&&ok;return `<span class="${ok?'ok':'bad'}">${ok?'✓':'✗'} ${esc(a[0])}${ok?'':`: era ${fmt(a[1])}`}</span>`});streak=all?streak+1:0;$('xstreak').textContent=streak;$('xres').innerHTML='<p>'+out.join('<br>')+'</p>'}}
if($('xnew')){$('xnew').onclick=genNew;$('xt').onchange=genNew;}

/* ---------- quiz ---------- */
const QZ=[
 ['Se lanzan dos objetos, uno hacia arriba y otro hacia abajo, con la misma rapidez. Sus aceleraciones:',['La del primero es mayor','La del segundo es mayor','Son opuestas','Son iguales'],3,'Los dos están solo bajo la gravedad: g = 10 m/s² hacia abajo en ambos casos.'],
 ['Un objeto lanzado hacia arriba vuelve al punto de partida a los 4 s. Su altura máxima fue:',['10 m','15 m','20 m','25 m'],2,'Sube durante 2 s, así que v₀ = 20 m/s y h = v₀²/2g = 20 m.'],
 ['Un proyectil lanzado verticalmente alcanzó 180 m de altura máxima. Su velocidad inicial fue:',['180 m/s','120 m/s','60 m/s','40 m/s'],2,'v₀ = √(2·g·h) = √3600 = 60 m/s.'],
 ['Un avión toca la pista a 70 m/s y se detiene en 612,5 m. Su aceleración fue:',['3,5 m/s²','4 m/s²','4,5 m/s²','5 m/s²'],1,'a = v₀²/(2d) = 4900/1225 = 4 m/s².'],
 ['En el punto más alto de un tiro vertical:',['v = 0 y a = 0','v = 0 y a = g hacia abajo','La velocidad es máxima','La aceleración cambia de sentido'],1,'La velocidad se anula un instante, pero la gravedad sigue actuando.'],
 ['Si la suma de fuerzas sobre un cuerpo es cero, el cuerpo:',['Está en reposo','Está en reposo o en MRU','Necesariamente se mueve','Frena'],1,'Primera ley: equilibrio significa reposo o velocidad constante.'],
 ['La aceleración de un cuerpo tiene siempre la dirección y sentido de:',['Su velocidad','La fuerza resultante','Su desplazamiento','Su peso'],1,'Segunda ley: ΣF = m·a. La velocidad puede apuntar a cualquier lado.'],
 ['Las fuerzas de acción y reacción no se anulan porque:',['Tienen distinto módulo','Actúan sobre cuerpos distintos','Una aparece después','Solo existen en reposo'],1,'Cada una actúa sobre un cuerpo diferente, así que nunca se suman en el mismo DCA.'],
 ['Un ascensor acelera hacia arriba a 2 m/s² y el piso empuja a una persona con 600 N. Su peso es:',['600 N','500 N','400 N','720 N'],1,'N = m(g + a) → m = 600/12 = 50 kg → P = 500 N.'],
 ['Un ascensor baja frenando. La balanza marca:',['Menos que el peso','Igual que el peso','Más que el peso','Cero'],2,'Bajar frenando significa aceleración hacia arriba: N = m(g + a).'],
 ['Un bloque se suelta en un plano liso de 30°. Su aceleración es:',['5 m/s², para cualquier masa','Depende de la masa','10 m/s²','8,66 m/s²'],0,'a = g·sen 30° = 5 m/s². La masa se cancela.'],
 ['Un cuerpo de 80 kg baja 4 m a lo largo de un plano de 30°. El trabajo del peso es:',['1600 J','3200 J','2771 J','−1600 J'],0,'W = m·g·d·cos 60° = 800·4·0,5 = 1600 J (positivo porque baja).'],
 ['La normal sobre un cuerpo en un plano inclinado liso, sin otras fuerzas, vale:',['m·g','m·g·sen α','m·g·cos α','0'],2,'Equilibra la componente perpendicular del peso.'],
 ['Si el trabajo total sobre un cuerpo es cero:',['Está en reposo','Su rapidez no cambia','No actúan fuerzas','Su energía potencial es cero'],1,'W total = ΔEc = 0: la energía cinética, y por lo tanto la rapidez, no cambia.'],
 ['La variación de energía potencial gravitatoria es:',['Igual al trabajo del peso','El trabajo del peso cambiado de signo','Siempre positiva','La energía cinética final'],1,'ΔEp = −W_P. Si sube, el peso hace trabajo negativo y Ep aumenta.'],
 ['Un auto va a +15 m/s con a = −3 m/s². En ese instante:',['Acelera','Frena','Está quieto','Va hacia atrás'],1,'v y a tienen signos opuestos: la rapidez disminuye.']];
let qs=store.get('fb-quiz',{});
function qRender(){$('qz').innerHTML=QZ.map(([q,o,k,why],i)=>{const sel=qs[i];return `<div class="card" style="margin:12px 0"><p><b>${i+1}.</b> ${esc(q)}</p><div class="ctl">${o.map((t,j)=>`<button class="btn ${sel===j?(j===k?'':''):'g'}" data-q="${i}" data-o="${j}" ${sel!=null?'disabled':''} style="${sel!=null&&j===k?'outline:3px solid var(--co)':''}${sel===j&&j!==k?';background:var(--acc);color:#fff':''}">${esc(t)}</button>`).join('')}</div>${sel!=null?`<p class="${sel===k?'ok':'bad'}">${sel===k?'Correcto.':'No.'} <span style="color:var(--ink);font-weight:400">${esc(why)}</span></p>`:''}</div>`}).join('');
  const n=Object.keys(qs).length,ok=Object.entries(qs).filter(([i,v])=>QZ[i][2]===v).length;$('qscore').textContent=n?`${ok} de ${n} bien`:'';
  $('qz').querySelectorAll('button[data-q]').forEach(b=>b.onclick=()=>{qs[b.dataset.q]=+b.dataset.o;store.set('fb-quiz',qs);qRender()})}
if($('qz')){$('qreset').onclick=()=>{qs={};store.set('fb-quiz',qs);qRender()};qRender();}

/* ---------- errores ---------- */
const ERR=[['Dos sistemas de referencia','Cada móvil con su propio origen hace imposible igualar posiciones. Uno solo para todos.'],['g con el signo mal','Con el eje hacia arriba, a = −10 m/s² siempre, suba o baje el cuerpo.'],['Seguir después de detenerse','Un vehículo que frena se queda quieto. Descartá tiempos posteriores a t = v₀/a.'],['Elegir mal la raíz','De la cuadrática quedate con el tiempo positivo y físicamente posible. Si hay dos, pensá cuál pide el enunciado ("cuando sube", "por primera vez").'],['Altura desde dónde','"Medida desde el suelo" no es lo mismo que desde el balcón. Con origen en el suelo te ahorrás la conversión.'],['N = mg siempre','Falso en planos (mg cos α), ascensores (m(g+a)) y con fuerzas inclinadas.'],['Acción y reacción en el mismo DCA','Cada una actúa sobre un cuerpo distinto. La balanza recibe N′ y la caja recibe N.'],['Seno y coseno cambiados','En el plano: P∥ = mg sen α (a lo largo), P⊥ = mg cos α (contra el plano). Probá con α = 90°.'],['Sentidos incoherentes','El sentido positivo tiene que seguir la soga: si un cuerpo sube, el otro baja.'],['Signo del trabajo','W = F·d·cos θ con θ entre la fuerza y el desplazamiento. La tensión hace trabajo negativo sobre el cuerpo al que frena.'],['Unidades','km/h a m/s (÷3,6), gramos a kg, kgf a N (×10).'],['Calculadora en RAD','sen 30° tiene que dar 0,5. Si da −0,988, está en radianes.'],['No responder lo que piden','Distancia recorrida no es posición. Si piden la energía "de cada caja", da dos números.']];
if($('errL'))$('errL').innerHTML=ERR.map(([t,d])=>`<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join('');

/* ---------- material ---------- */
const CP='https://ingenieria.campus.mdp.edu.ar/',rs=id=>CP+'mod/resource/view.php?id='+id,yt=v=>'https://www.youtube.com/watch?v='+v;
const MAT=[['Archivos principales',[['Módulo de teoría (70 páginas)',rs(41021)],['Guía de ejercicios completa',rs(41630)],['Repaso 28/11/2026',rs(61169)],['Ejercicios de autoevaluación 21/11/2026',rs(61010)],['Repaso de cinemática',rs(58614)],['Repaso de dinámica',rs(59907)]]],
 ['Exámenes modelo',[['Carpeta de exámenes (2014 a 2026 y repaso)',CP+'mod/folder/view.php?id=41022'],['Ejercicios resueltos con explicaciones',CP+'mod/folder/view.php?id=55050']]],
 ['Cinemática',[['Tarea 1',rs(41538)],['Resolución tarea 1',rs(41539)],['Tarea 2',rs(41540)],['Resolución tarea 2',rs(41541)],['Ejercicios de repaso',rs(41542)],['Clase grabada 1',yt('8rCiu-Xt5l0')],['Clase grabada 2',yt('QwKEXzII4vs')],['Clase grabada 3',yt('yaBZjGU-Yoc')],['Clase grabada 4',yt('7OhBNoWxkXs')]]],
 ['Dinámica',[['Tarea 1',rs(41543)],['Resolución tarea 1',rs(41544)],['Tarea 2',rs(41545)],['Resolución tarea 2',rs(41546)],['Tarea 3',rs(41547)],['Resolución tarea 3',rs(41548)],['Ejercicios de repaso',rs(41549)],['Clase grabada 1',yt('8pF0odsesNY')],['Clase grabada 2',yt('zm_-8K_TVCs')],['Clase grabada 3',yt('W26_bYWub_E')]]],
 ['Trabajo y energía',[['Tarea 1',rs(41554)],['Resolución tarea 1',rs(41555)],['Clase grabada 2',yt('Y9QA17QcMxE')],['Clase grabada 3',yt('w2qqeVHOets')]]],
 ['Clases de consulta (jueves, ejercicios resueltos en PDF)',[['17/9 · Guía cinemática ej. 1 y 2, repaso MRU/MRUV',CP+'mod/folder/view.php?id=52753'],['24/9 · Cinemática ej. 5 y 7, repaso horizontal y vertical',CP+'mod/folder/view.php?id=58569'],['1/10 · Cinemática ej. 8 y 9',CP+'mod/folder/view.php?id=58746'],['8/10 · Repaso dinámica',CP+'mod/folder/view.php?id=59046'],['15/10 · Dinámica ej. 8 y fuerza inclinada',CP+'mod/folder/view.php?id=59439'],['22/10 · Dinámica ej. 15, 17, 18',CP+'mod/folder/view.php?id=59866'],['29/10 · Cinemática 18, dinámica 19',CP+'mod/folder/view.php?id=60125'],['5/11 · Dinámica 11, cinemática 15',CP+'mod/folder/view.php?id=60548'],['12/11 · Trabajo y energía ej. 3 y 7, repaso',CP+'mod/folder/view.php?id=60747'],['19/11 · Examen 15/12/2025 ej. 2, TE ej. 5, repaso general',CP+'mod/folder/view.php?id=60941'],['26/11 · Examen 19/12/2025 ej. 3 y 4',CP+'mod/folder/view.php?id=61152'],['3/12 · Examen 13/02/2026 ej. 1, 2 y 5',CP+'mod/folder/view.php?id=61265']]],
 ['Listas completas de clases',[['Ingreso 2026','https://www.youtube.com/playlist?list=PLEuI4QY_xaeZZ-14LDoVxOlHOBj3kyFhh'],['Ingreso 2025','https://youtube.com/playlist?list=PLEuI4QY_xaebXFAfKdXjd7ieS7Ros4m3c'],['Ingreso 2024','https://youtube.com/playlist?list=PLEuI4QY_xaeYpAIpRutihTgycsPYfhb12'],['Transmisiones en vivo del canal','https://www.youtube.com/@FacultadDeIngenieriaUNMdP/streams']]],
 ['Consultas',[['Foro de consultas sobre ejercicios',CP+'mod/forum/view.php?id=41035'],['Foro de avisos',CP+'mod/forum/view.php?id=41038'],['Página del curso',CP+'course/view.php?id=1406']]]];
if($('matL'))$('matL').innerHTML=MAT.map(([t,l])=>`<h3>${esc(t)}</h3><div class="grid">${l.map(([n,u])=>`<a class="card" style="text-decoration:none;min-height:44px" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div>`).join('');

/* ---------- plan ---------- */
const pl=store.get('fb-plan',{});document.querySelectorAll('#planL input').forEach(i=>{i.checked=!!pl[i.id];i.onchange=()=>{pl[i.id]=i.checked;store.set('fb-plan',pl)}});

/* ---------- navegación ---------- */
const nav=$('nav');let seen=store.get('fb-visto',[]);const total=+nav.dataset.total||0;
function paintSeen(){document.querySelectorAll('.done').forEach(b=>{const y=seen.includes(b.dataset.id);b.classList.toggle('y',y);b.textContent=y?'✓ Lo entendí':'Marcar como entendido'});nav.querySelectorAll('a[data-id]').forEach(a=>a.querySelector('.ck').textContent=seen.includes(a.dataset.id)?'✓':'');$('prog').textContent=`${seen.length} de ${total} temas listos`}
document.addEventListener('click',e=>{const b=e.target.closest('.done');if(!b)return;const id=b.dataset.id;seen=seen.includes(id)?seen.filter(v=>v!==id):[...seen,id];store.set('fb-visto',seen);paintSeen()});
$('mb').onclick=()=>{const o=nav.classList.toggle('open');$('mb').setAttribute('aria-expanded',o)};
const act=nav.querySelector('a.on');if(act)nav.scrollTop=Math.max(0,act.offsetTop-nav.clientHeight/2);
const cur=(document.querySelector('.pg')||{}).id||'';
const HOOK={inicio:heroStart,'sim-vertical':()=>drawV('vC',V.m,V.t),'sim-horizontal':drawH,'sim-graficos':drawG,'sim-plano':drawP,'sim-ascensor':aUpd,'sim-trabajo':drawT,practica:()=>{if(!$('xbox').innerHTML)genNew()}};
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{HOOK[cur]&&HOOK[cur]()},120)});
const rePal=()=>{readPal();HOOK[cur]&&HOOK[cur]()};matchMedia('(prefers-color-scheme: dark)').addEventListener('change',rePal);

/* ---------- arranque ---------- */
if($('vC'))vLoad(0);if($('hC'))hLoad(0);if($('pC'))pLoad(0);
paintSeen();tex($('main'));HOOK[cur]&&HOOK[cur]();
}
