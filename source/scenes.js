/* ============ Van Ginneken DP lite · scenes ============ */
let OXV=0;
const bx=x=>110+OXV+90*x, by=y=>790-72*y;
const WIRE='#4A86F5',OC={W:'#8FA3CC',X1:'#4A86F5',X2:'#1F5FE0',INV:'#0A2A66'};
const BCARD=()=>card(80+OXV,170,960,640,'#fff',22);
const rpoly=(p,col,w,ex='')=>`<polyline points="${p.map(q=>f1(bx(q[0]))+','+f1(by(q[1]))).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
function bufIcon(x,y,kind,col){const s=kind==='X1'?.8:(kind==='X2'?1.15:1),w=36*s,h=30*s;
  let g=`<polygon points="${f1(x-w/2)},${f1(y-h)} ${f1(x-w/2)},${f1(y+h)} ${f1(x+w/2)},${f1(y)}" fill="${col||YEL}" stroke="${NAVY}" stroke-width="${3.5*s}" stroke-linejoin="round"/>`;
  if(kind==='INV')g+=circ(x+w/2+8,y,8,'#fff',`stroke="${NAVY}" stroke-width="3.5"`);return g}
function snode(name,x,y,r,fill){return circ(bx(x),by(y),r,fill,'stroke="#fff" stroke-width="4"')+T(name,bx(x),by(y)+8,name.length>1?20:24,'#fff',{w:700,a:'middle',f:'P'})}
/* tree: o.k {e0,e1,e2} progress; o.hl []; o.fade []; o.badge {e}: text; o.buf {e}: option key; o.names true */
function drawNet(o={}){let s='';
  ['e0','e1','e2'].forEach(e=>{const k=o.k&&e in o.k?o.k[e]:1;if(k<=0)return;const p=ROUTE[e],hl=o.hl&&o.hl.includes(e),fd=o.fade&&o.fade.includes(e);
    s+=rpoly(rcut(p,rlen(p)*k),hl?YEL:WIRE,hl?12:9,fd?'opacity=".3"':'')});
  s+=snode('D',...TREE.D,26,NAVY)+snode('S0',...TREE.S0,22,BLUE)+snode('S1',...TREE.S1,26,BLUE)+snode('S2',...TREE.S2,26,BLUE);
  ['e0','e1','e2'].forEach(e=>{const m=rmid(e),fd=o.fade&&o.fade.includes(e),op=fd?' opacity=".35"':'';
    if(o.names!==false)s+=T(e,bx(m[0])+(e==='e0'?0:0),by(m[1])+(o.buf&&o.buf[e]?(e==='e2'?78:-50):(e==='e2'?58:-30)),26,NAVY,{w:700,a:'middle',f:'P',x:op});
    if(o.buf&&o.buf[e])s+=bufIcon(bx(m[0]),by(m[1]),o.buf[e],o.buf[e]==='W'?GREY:YEL);
    if(o.badge&&o.badge[e]){const w=Math.max(84,meas(o.badge[e],26,700,'P')+28),yy=o.buf&&o.buf[e]?by(m[1])+(e==='e2'?-58:58):by(m[1]);
      s+=rect(bx(m[0])-w/2,yy-20,w,40,20,YELBG,`stroke="${YEL}" stroke-width="3"`)+T(o.badge[e],bx(m[0]),yy+9,24,NAVY,{w:700,a:'middle',f:'P'})}});
  return s}
function runner(e0d,bd,tt,sink){ // position of a signal runner after tt ps
  const p0=ROUTE.e0,pb=sink==='S1'?ROUTE.e1:ROUTE.e2;let q;
  if(tt<=0)return null;
  if(tt<e0d)q=rcut(p0,rlen(p0)*tt/e0d);else q=rcut(pb,rlen(pb)*clamp((tt-e0d)/bd));
  return q[q.length-1]}
function ghost(x,y,down){return (down?circ(x,y,22,YEL,'opacity=".45"'):'')+`<g transform="translate(${f1(x)} ${f1(y)})"><polygon points="0,0 0,34 9,26 15,40 22,37 16,24 28,24" fill="#fff" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/></g>`}
const codeLine=(str,x,y,size=28)=>{let s='',cx=x;str.split(/(\b(?:for|in|lambda|assert|min|max|key)\b|<=)/).forEach(tk=>{if(!tk)return;const kw=/^(for|in|lambda|assert|min|max|key|<=)$/.test(tk);s+=T(tk,cx,y,size,kw?YEL:'#fff',{w:700,f:'M',x:'xml:space="preserve"'});cx+=meas(tk,size,700,'M')});return s};

const SC=[];
// 0 title
SC[0]=(t,l)=>{let s='';OXV=820;
  s+=FU(l,.1,rect(100,170,520,50,25,BLUE)+T('Buffering · Lesson 5 · lab-based',360,205,24,'#fff',{w:700,a:'middle',f:'P'}));
  s+=FU(l,.3,T('Van Ginneken',100,370,104,NAVY,{w:700,f:'P'}))+FU(l,.6,T('DP lite',100,510,140,BLUE,{w:700,f:'P'})+rect(104,532,480,12,6,YEL));
  s+=FU(l,1.2,note('Where should we put buffers on a slow wire?',100,610,700,34));
  s+=FU(l,1.5,pill('watch → drag → try it yourself',100,760,500,NAVY,'#fff',24));
  s+=FU(l,.5,BCARD());
  const tt=(l%6)*8,r1_=runner(20,29,tt,'S1'),r2_=runner(20,25.5,tt,'S2');
  s+=FU(l,.8,drawNet({names:false,buf:l>6?{e0:'X2',e1:'X2',e2:'X2'}:null}));
  [r1_,r2_].forEach(r=>{if(r&&l>2)s+=circ(bx(r[0]),by(r[1]),12,YEL,`stroke="${NAVY}" stroke-width="3"`)});
  OXV=0;return s};
// 1 problem
SC[1]=(t,l)=>{let s=BCARD();
  const d0=20,d1=29,d2=25.5,tt=Math.max(0,(l-12.8)*9.5),bad={};
  s+=drawNet({k:{e0:clamp(l/1.5),e1:clamp((l-1.2)/1.8),e2:clamp((l-1.2)/1.8)},badge:{e0:l>7.5?'20.0':null,e1:l>9.5?'29.0':null,e2:l>11.5?'25.5':null}});
  if(l>12.8){[['S1',d1],['S2',d2]].forEach(([k,d])=>{const r=runner(d0,d,tt,k);if(r)s+=circ(bx(r[0]),by(r[1]),13,YEL,`stroke="${NAVY}" stroke-width="3"`);
    if(tt>=d0+d)s+=circ(bx(TREE[k][0]),by(TREE[k][1]),40,'none',`stroke="${YEL}" stroke-width="7"`)})}
  s+=FU(l,12.8,rect(130,208,230,52,26,NAVY)+T('clock: '+Math.min(49,Math.round(tt))+' ps',245,244,26,'#fff',{w:700,a:'middle',f:'P'}));
  s+=FU(l,.5,card(1100,170,760,520,'#fff',22)+T('Wire-only delay (no buffers)',1140,232,32,NAVY,{w:700}));
  [['e0',d0,7.5],['e1',d1,9.5],['e2',d2,11.5]].forEach(([e,d,t0],i)=>{s+=FU(l,t0,rect(1140,270+i*84,680,66,14,i===1?YELBG:LB,i===1?`stroke="${YEL}" stroke-width="3"`:'')+T(e,1170,314+i*84,34,NAVY,{w:700,f:'P'})+T(d.toFixed(1)+' ps',1790,314+i*84,40,i===1?'#B88700':BLUE,{w:700,a:'end',f:'P'}))});
  s+=FU(l,13.2,rect(1140,540,680,128,18,YELBG,`stroke="${YEL}" stroke-width="4"`)+T('e0 + max(e1, e2)',1170,596,32,NAVY,{w:700})+T('= 20.0 + 29.0 = 49.0',1170,646,46,NAVY,{w:700,f:'P'}));
  s+=FU(l,14,note('The slowest sink decides the net delay.',1100,720,760,30,{bar:BLUE}));
  return s};
// 2 buffers and (c,d)
SC[2]=(t,l)=>{let s=card(80,170,960,330,'#fff',22)+T('One edge (e1), two ways',120,230,30,NAVY,{w:700});
  const U=26;
  s+=FU(l,.8,T('wire-only',120,300,24,GREY,{w:700})+rect(300,270,29*U*ez(l/2),50,10,'#8FA3CC')+(l>2.6?T('29.0',300+29*U+14,306,30,NAVY,{w:700,f:'P'}):''));
  s+=FU(l,3,T('with BUF_X2',120,400,24,GREY,{w:700}));
  if(l>3.2){const k=ez((l-3.2)/2),segs=[[5.2,WIRE,'wire 5.2'],[3.7,YEL,'buf 3.7'],[7.0,WIRE,'wire 7.0']];let x=300;
    segs.forEach(([v,c,lb])=>{const w=v*U*k;s+=rect(x,370,w,50,8,c,`stroke="${NAVY}" stroke-width="2"`)+(k>.98?T(lb,x+w/2,402,20,c===YEL?NAVY:'#fff',{w:700,a:'middle'}):'');x+=w});
    if(k>.98)s+=T('15.9',x+14,406,30,NAVY,{w:700,f:'P'})}
  if(l>6)s+=FU(l,6,rect(640,450,360,36,18,YEL)+T('saves 13.1 ps',820,476,24,NAVY,{w:700,a:'middle',f:'P'}));
  s+=FU(l,.3,T('Library',80,550,28,GREY,{w:700}));
  [['X1','BUF_X1','small buffer'],['X2','BUF_X2','strong buffer'],['INV','INV_X1','inverter']].forEach(([k,n,sub],i)=>{const x=80+i*330;
    s+=FU(l,7.3+i*.9,card(x,580,300,230,'#fff',20)+bufIcon(x+150,670,k,YEL)+T(n,x+150,745,30,NAVY,{w:700,a:'middle',f:'P'})+T(sub,x+150,780,22,GREY,{a:'middle'}))});
  s+=FU(l,12.5,card(1100,170,760,640,'#fff',22)+T('Every option = a pair (c, d)',1140,232,32,NAVY,{w:700}));
  s+=FU(l,13.3,circ(1180,330,20,BLUE)+T('c',1180,339,26,'#fff',{w:700,a:'middle',f:'P'})+T('load seen by the driver',1220,340,28,NAVY,{w:700})+T('(how hard it is to push)',1220,376,24,GREY));
  s+=FU(l,15.3,circ(1180,450,20,YEL,`stroke="${NAVY}" stroke-width="3"`)+T('d',1180,459,26,NAVY,{w:700,a:'middle',f:'P'})+T('delay to the sinks',1220,460,28,NAVY,{w:700})+T('(how long the signal takes)',1220,496,24,GREY));
  s+=FU(l,17.2,rect(1140,550,680,200,18,YELBG,`stroke="${YEL}" stroke-width="4"`)+T('Example: e1 wire-only',1170,606,28,NAVY,{w:700})+T('(c, d) = (12, 29.0)',1170,676,52,NAVY,{w:700,f:'P'})+T('12 load · 29.0 ps',1170,722,26,GREY));
  return s};
// 3 options for e1
SC[3]=(t,l)=>{const m=rmid('e1');let s=BCARD();
  const picks=[['X1',7.5],['X2',11.2],['INV',14.8]];let cur=null;picks.forEach(([k,t0])=>{if(l>=t0+2)cur=k});
  s+=drawNet({hl:['e1'],fade:['e0','e2'],buf:cur?{e1:cur}:null});
  s+=circ(bx(m[0]),by(m[1]),44+Math.sin(l*6)*3,'none',`stroke="${YEL}" stroke-width="5" stroke-dasharray="9 7"`);
  s+=T('midpoint',bx(m[0]),by(m[1])-60,22,GREY,{w:700,a:'middle'});
  picks.forEach(([k,t0],i)=>{const cx=bx(1.6+i*2.7),cy=by(.7);const used=l>=t0+2;
    s+=rect(cx-95,cy-26,190,52,26,used?'#F3F6FC':YEL,`stroke="${NAVY}" stroke-width="3" ${used?'opacity=".5"':''}`)+T(ONAME[k],cx,cy+9,24,NAVY,{w:700,a:'middle',f:'P'}).replace('<text','<text'+(used?' opacity=".5"':''))});
  // ghost drags
  picks.forEach(([k,t0],i)=>{if(l>=t0&&l<t0+2.2){const u=ez((l-t0)/2),sx=bx(1.6+i*2.7),sy=by(.7);s+=ghost(lerp(sx,bx(m[0]),u)+6,lerp(sy,by(m[1]),u)+6,true)}});
  if(l>=picks[0][1]+2&&cur){const [c,d]=OPTS.e1[cur];s+=FU(l,picks.find(p=>p[0]===cur)[1]+2,rect(bx(m[0])-100,by(m[1])-130,200,50,25,'#fff',`stroke="${NAVY}" stroke-width="3"`)+T(`(${c}, ${d.toFixed(1)})`,bx(m[0]),by(m[1])-96,28,NAVY,{w:700,a:'middle',f:'P'}))}
  s+=card(1100,170,760,560,'#fff',22)+T('Candidate options for e1',1140,232,32,NAVY,{w:700});
  s+=T('option',1150,290,22,GREY,{w:700})+T('c',1560,290,22,GREY,{w:700,a:'end'})+T('d',1800,290,22,GREY,{w:700,a:'end'});
  const rows=[['W',.8],['X1',9.5],['X2',13.2],['INV',16.8]];
  rows.forEach(([k,t0],i)=>{const y=340+i*92;s+=FU(l,t0,rect(1140,y-34,680,70,14,k==='W'?LB:YELBG,`stroke="${k==='W'?MB:YEL}" stroke-width="3"`)+circ(1176,y,14,OC[k])+T(ONAME[k],1206,y+9,28,NAVY,{w:700,f:'P'})+T(String(OPTS.e1[k][0]),1570,y+10,34,NAVY,{w:700,a:'end',f:'P'})+T(OPTS.e1[k][1].toFixed(1),1800,y+10,34,NAVY,{w:700,a:'end',f:'P'}))});
  s+=FU(l,17.5,pill('4 candidate points',1100,760,320,NAVY,'#fff',24));
  return s};
// 4 prune
const SPX=c=>170+c*58,SPY=d=>740-(d-10)*(500/22);
const LA={W:'end',X1:'middle',X2:'start',INV:'start'};
const LP=(k,x,y,j)=>k==='W'?[x-24,y-30+j*24]:k==='X1'?[x,y+44+j*24]:k==='X2'?[x+26,y+8+j*24]:[x+26,y-16+j*24];
SC[4]=(t,l)=>{let s=card(80,170,960,640,'#fff',22);
  s+=`<line x1="${SPX(0)}" y1="${SPY(10)}" x2="${SPX(14)}" y2="${SPY(10)}" stroke="${NAVY}" stroke-width="4"/><line x1="${SPX(0)}" y1="${SPY(10)}" x2="${SPX(0)}" y2="${SPY(32)}" stroke="${NAVY}" stroke-width="4"/>`;
  s+=T('load  c  →',SPX(14),SPY(10)+40,24,GREY,{w:700,a:'end'})+T('delay  d  ↑',SPX(0),SPY(32)-20,24,GREY,{w:700});
  for(let c=2;c<=14;c+=4)s+=T(String(c),SPX(c),SPY(10)+26,20,GREY,{a:'middle'});for(let d=15;d<=30;d+=5)s+=T(String(d),SPX(0)-12,SPY(d)+7,20,GREY,{a:'end'});
  const dead={W:l>10,INV:l>17};
  const pts=['W','X1','X2','INV'];
  // quadrants
  if(l>7.3&&l<12){const a=eo((l-7.3)/.6);s+=`<rect x="${SPX(0)}" y="${SPY(29)}" width="${SPX(12)-SPX(0)}" height="${SPY(10)-SPY(29)}" fill="${YEL}" opacity="${.28*a}"/>`+`<rect x="${SPX(0)}" y="${SPY(29)}" width="${SPX(12)-SPX(0)}" height="${SPY(10)-SPY(29)}" fill="none" stroke="${YEL}" stroke-width="4" stroke-dasharray="10 8" opacity="${a}"/>`}
  if(l>14.8&&l<19){const a=eo((l-14.8)/.6);s+=`<rect x="${SPX(0)}" y="${SPY(19)}" width="${SPX(5)-SPX(0)}" height="${SPY(10)-SPY(19)}" fill="${YEL}" opacity="${.28*a}"/>`+`<rect x="${SPX(0)}" y="${SPY(19)}" width="${SPX(5)-SPX(0)}" height="${SPY(10)-SPY(19)}" fill="none" stroke="${YEL}" stroke-width="4" stroke-dasharray="10 8" opacity="${a}"/>`}
  pts.forEach((k,i)=>{const t0=.8+i*.6;if(l<t0)return;const [c,d]=OPTS.e1[k],x=SPX(c),y=SPY(d),u=eo((l-t0)/.4),fade=dead[k]?.28:1;
    s+=`<g opacity="${fade}">`+circ(x,y,18*u,OC[k],`stroke="#fff" stroke-width="4"`)+T(ONAME[k],...LP(k,x,y,0),22,NAVY,{w:700,a:LA[k]})+T(`(${c}, ${d.toFixed(1)})`,...LP(k,x,y,1),20,GREY,{a:LA[k]})+'</g>';
    if(dead[k]){s+=T('✗',x,y+10,36,NAVY,{w:700,a:'middle'})}});
  if(l>9&&l<13)s+=arrow(SPX(12)-24,SPY(29)+16,SPX(6)+14,SPY(15.9)-14,NAVY,5,0)+rect(SPX(6)+40,SPY(24)-24,330,46,23,'#fff',`stroke="${NAVY}" stroke-width="3"`)+T('BUF_X2 beats it on both!',SPX(6)+205,SPY(24)+8,22,NAVY,{w:700,a:'middle'});
  if(l>16&&l<20)s+=arrow(SPX(5)-24,SPY(19)+10,SPX(4)+8,SPY(17.5)-14,NAVY,5,0);
  if(l>19){const a=eo((l-19)/.6);s+=`<g opacity="${a}">`+`<polyline points="${SPX(4)},${SPY(17.5)} ${SPX(6)},${SPY(17.5)} ${SPX(6)},${SPY(15.9)}" fill="none" stroke="${YEL}" stroke-width="8" stroke-linejoin="round"/>`+rect(SPX(7)+10,SPY(19)-12,260,46,23,YEL)+T('Pareto front',SPX(7)+140,SPY(19)+20,24,NAVY,{w:700,a:'middle',f:'P'})+'</g>'}
  s+=FU(l,1,card(1100,170,760,250,'#fff',22)+T('Prune rule',1140,232,32,NAVY,{w:700})+T('A pair is dominated if another pair',1140,282,26,NAVY)+T('is lower on c AND lower on d.',1140,318,26,NAVY)+rect(1130,346,700,58,12,NAVY)+codeLine('if c2>=c1 and d2>=d1: drop',1150,386,24));
  s+=FU(l,5,note('Like phones: cheaper AND faster beats the rest.',1100,450,760,30,{bar:BLUE}));
  s+=FU(l,19.5,card(1100,590,760,200,YELBG,22,`stroke="${YEL}" stroke-width="4"`)+T('Survivors on the front',1140,646,28,'#B88700',{w:700})+T('BUF_X1 (4, 17.5)',1140,696,32,NAVY,{w:700,f:'P'})+T('BUF_X2 (6, 15.9)',1140,746,32,NAVY,{w:700,f:'P'}));
  s+=FU(l,20.8,pill('Your turn: bin them',1100,830,330,NAVY,'#fff',24)).replace(/translate\(0 [^)]*\)/,'translate(0 0)');
  return s};
// 5 best edge
SC[5]=(t,l)=>{let s=BCARD();const t2=7.5,t3=10,t4=12.5;
  const done=e=>({e0:l>t2,e1:l>t3,e2:l>t4})[e];
  const bd={e0:done('e0')?'18.0':'20.0',e1:done('e1')?'15.9':'29.0',e2:done('e2')?'14.2':'25.5'};
  s+=drawNet({badge:bd,buf:{e0:done('e0')?'X2':null,e1:done('e1')?'X2':null,e2:done('e2')?'X2':null}});
  s+=card(1100,170,760,640,'#fff',22)+T('Each edge keeps its minimum d',1140,232,32,NAVY,{w:700});
  [['e0',[['X1',19.4],['X2',18.0]],20.0,18.0,t2],['e1',[['X1',17.5],['X2',15.9]],29.0,15.9,t3],['e2',[['X1',16.0],['X2',14.2]],25.5,14.2,t4]].forEach(([e,sv,w,b,tt],i)=>{
    const y=270+i*180;
    s+=FU(l,1+i*1.2,T(e,1140,y+30,34,NAVY,{w:700,f:'P'})+sv.map(([k,d],j)=>{const win=k==='X2'&&l>3+i*.8;return rect(1220+j*300,y,280,54,14,win?YELBG:LB,win?`stroke="${YEL}" stroke-width="4"`:`stroke="${MB}" stroke-width="3"`)+T(`${ONAME[k]}  d=${d.toFixed(1)}`,1240+j*300,y+36,24,NAVY,{w:700})+(win?T('★',1220+j*300+250,y+38,30,'#B88700',{w:700}):'')}).join(''));
    s+=FU(l,tt-.3,rect(1220,y+74,w*12,26,6,'#8FA3CC')+T(w.toFixed(1),1220+w*12+10,y+95,22,GREY,{w:700}));
    if(l>tt)s+=rect(1220,y+106,lerp(w,b,eo((l-tt)/.8))*12,26,6,BLUE)+T(lerp(w,b,eo((l-tt)/.8)).toFixed(1),1220+lerp(w,b,eo((l-tt)/.8))*12+10,y+127,22,NAVY,{w:700})});
  s+=FU(l,16.5,pill('min over survivors',1100,830,360,NAVY,'#fff',24));
  return s};
// 6 net delay
SC[6]=(t,l)=>{let s=BCARD();const tt=Math.max(0,(l-2)*3.0),e0d=18.0,d1=15.9,d2=14.2;
  s+=drawNet({buf:{e0:'X2',e1:'X2',e2:'X2'},badge:{e0:'18.0',e1:'15.9',e2:'14.2'}});
  [['S1',d1],['S2',d2]].forEach(([k,d])=>{const r=runner(e0d,d,tt,k);if(r)s+=circ(bx(r[0]),by(r[1]),14,YEL,`stroke="${NAVY}" stroke-width="3"`);
    if(tt>=e0d+d)s+=circ(bx(TREE[k][0]),by(TREE[k][1]),42,'none',`stroke="${YEL}" stroke-width="7"`)});
  s+=FU(l,2,rect(130,208,230,52,26,NAVY)+T('clock: '+Math.min(34,Math.floor(tt*10)/10).toFixed(1)+' ps',245,244,24,'#fff',{w:700,a:'middle',f:'P'}));
  s+=card(1100,170,760,420,'#fff',22)+T('Timeline (parallel branches)',1140,228,30,NAVY,{w:700});
  const G=16,gx0=1210;
  [['e0',0,18.0,260,BLUE],['e1',18.0,33.9,330,BLUE2],['e2',18.0,32.2,400,'#8FA3CC']].forEach(([e,a,b,y,c],i)=>{
    s+=T(e,1150,y+36,28,NAVY,{w:700,f:'P'})+rect(gx0,y,640,54,8,'#F3F6FC');
    const w=clamp((tt-a)/(b-a))*(b-a)*G;if(tt>a)s+=rect(gx0+a*G,y,w,54,8,c)+(w>80?T((b-a).toFixed(1),gx0+a*G+w/2,y+37,26,'#fff',{w:700,a:'middle',f:'P'}):'')});
  if(l>13.4){const a=eo((l-13.4)/.5);s+=`<g opacity="${a}"><line x1="${gx0+33.9*G}" y1="250" x2="${gx0+33.9*G}" y2="470" stroke="${NAVY}" stroke-width="4" stroke-dasharray="8 6"/>`+rect(gx0+33.9*G-60,478,120,40,20,YEL)+T('33.9',gx0+33.9*G,506,24,NAVY,{w:700,a:'middle',f:'P'})+`</g>`;
    s+=`<g opacity="${a}">`+T('slowest branch',gx0+33.9*G-10,322,22,'#B88700',{w:700,a:'end'})+`</g>`}
  s+=FU(l,9,card(1100,620,760,200,YELBG,22,`stroke="${YEL}" stroke-width="4"`)+T('total = e0 + max(e1, e2)',1140,676,32,NAVY,{w:700})+T('= 18.0 + 15.9 = 33.9',1140,740,52,NAVY,{w:700,f:'P'})+T('only the slower branch counts',1140,786,24,GREY));
  if(l>15.3)s+=FU(l,15.3,rect(80,830,960,44,22,'#fff',`stroke="${MB}" stroke-width="3"`)+T('✗ 18.0 + 15.9 + 14.2 = 48.1  (do not add both branches)',560,860,24,'#B88700',{w:700,a:'middle'}));
  return s};
// 7 improved
SC[7]=(t,l)=>{let s=card(80,170,960,640,'#fff',22)+T('Net delay (ps)',120,232,30,NAVY,{w:700});
  const U=16;
  s+=FU(l,.8,T('wire-only',120,330,26,GREY,{w:700})+rect(120,350,49*U*ez(l/1.8),70,12,'#8FA3CC')+(l>2.6?T('49.0',120+49*U+16,400,44,NAVY,{w:700,f:'P'}):''));
  s+=FU(l,3.5,T('Van Ginneken',120,500,26,GREY,{w:700}));
  if(l>3.8){const k=ez((l-3.8)/1.8);s+=rect(120,520,33.9*U*k,70,12,BLUE)+(k>.98?T('33.9',120+33.9*U+16,572,44,BLUE,{w:700,f:'P'}):'')}
  if(l>6.5){const a=eo((l-6.5)/.5);s+=`<g opacity="${a}">`+`<line x1="${120+33.9*U}" y1="624" x2="${120+49*U}" y2="624" stroke="${NAVY}" stroke-width="5"/><line x1="${120+33.9*U}" y1="612" x2="${120+33.9*U}" y2="636" stroke="${NAVY}" stroke-width="5"/><line x1="${120+49*U}" y1="612" x2="${120+49*U}" y2="636" stroke="${NAVY}" stroke-width="5"/>`+rect(120+33.9*U-30,650,420,60,30,YEL)+T('saves 15.1 ps  (−31%)',120+33.9*U+180,690,30,NAVY,{w:700,a:'middle',f:'P'})+`</g>`}
  s+=FU(l,7.5,card(1100,170,760,300,'#fff',22)+T('Why it never gets worse',1140,232,32,NAVY,{w:700})+T('wire-only stays in the candidate set,',1140,284,26,NAVY)+T('so the minimum can only match or beat it.',1140,322,26,NAVY)+rect(1130,356,700,62,12,NAVY)+codeLine('assert best_delay <= wire_delay',1150,398,26));
  s+=FU(l,11.5,card(1100,500,760,190,YELBG,22,`stroke="${YEL}" stroke-width="4"`)+T('Also in the lab',1140,554,26,'#B88700',{w:700})+T('Slew-driven  ·  Fanout buffer',1140,606,34,NAVY,{w:700,f:'P'})+T('slew limit 8',1140,650,24,GREY));
  s+=FU(l,14.3,pill('Your turn: beat the wire',1100,720,420,NAVY,'#fff',24));
  return s};
// 8 code
SC[8]=(t,l)=>{let s=rect(80,190,1000,500,22,NAVY)+rect(80,190,1000,60,22,'#16408F')+rect(80,226,1000,24,0,'#16408F');
  [0,1,2].forEach(i=>s+=circ(120+i*30,220,9,['#FF6B6B',YEL,'#4ADE80'][i]));s+=T('van_ginneken.py',1050,228,22,'#9DBBF5',{a:'end',w:700,f:'M'});
  const L=['opts  = [wire] + [mid_buf(b) for b in lib]','front = prune(opts)','best  = min(front, key=lambda o: o.delay)','total = best_e0 + max(best_e1, best_e2)','assert total <= wire_total'];
  const T0=[1.5,3,4.5,6,8],act=T0.filter(x=>l>=x).length-1;
  L.forEach((ln,i)=>{const y=330+i*70;if(i===act)s+=rect(100,y-40,960,58,12,'#fff','opacity=".14"')+rect(100,y-40,8,58,4,YEL);if(l>=T0[i]-.3)s+=`<g opacity="${eo((l-T0[i]+.3)/.4)}">`+codeLine(ln,130,y,27)+'</g>'});
  const X=[['1  Options','wire-only + one per library buffer'],['2  Prune','drop dominated (c, d) pairs'],['3  Best edge','keep the min-delay survivor'],['4  Net delay','e0 + max of the two branches'],['5  Check','never worse than wire-only']];
  X.forEach(([a,b],i)=>{const y=190+i*100,on=l>=T0[i];s+=`<g opacity="${on?1:.3}">`+card(1140,y,720,84,i===act?YELBG:'#fff',18,i===act?`stroke="${YEL}" stroke-width="4"`:`stroke="${MB}" stroke-width="3"`)+T(a,1170,y+38,28,NAVY,{w:700})+T(b,1170,y+68,22,GREY)+'</g>'});
  s+=FU(l,9,note('Same five steps as the video: options → prune → best → net delay → check.',80,730,1000,26,{bar:BLUE}));
  return s};
// 9 pitfalls
SC[9]=(t,l)=>{let s='';const W=560,Y=190,H=560;
  const fr=(x,n,ttl)=>card(x,Y,W,H,'#fff',22)+rect(x,Y,W,10,5,YEL)+T(n+'  '+ttl,x+30,Y+72,32,NAVY,{w:700});
  s+=FU(l,4.4,(()=>{const x=80;let g=fr(x,'1','Dominated options');
    const P=[[60,300],[110,280],[160,260],[90,360],[200,330],[250,300],[140,400],[300,380]],F=[[70,380],[130,330]];
    P.forEach(p=>g+=circ(x+p[0]+80,Y+p[1]+60,14,'#C9D6EE'));F.forEach(p=>g+=circ(x+p[0]+80,Y+p[1]+60,17,BLUE,`stroke="${YEL}" stroke-width="5"`));
    g+=T('Keep only the front',x+W/2,Y+500,28,NAVY,{w:700,a:'middle'})+T('(the rest just bloats the list)',x+W/2,Y+534,22,GREY,{a:'middle'});return g})());
  s+=FU(l,8.6,(()=>{const x=680;let g=fr(x,'2','Count loads once');
    g+=circ(x+W/2,Y+170,36,BLUE)+T('S0',x+W/2,Y+180,26,'#fff',{w:700,a:'middle',f:'P'});
    g+=`<line x1="${x+W/2}" y1="${Y+206}" x2="${x+150}" y2="${Y+290}" stroke="${WIRE}" stroke-width="8"/><line x1="${x+W/2}" y1="${Y+206}" x2="${x+410}" y2="${Y+290}" stroke="${WIRE}" stroke-width="8"/>`;
    g+=rect(x+80,Y+290,140,50,12,LB,`stroke="${MB}" stroke-width="3"`)+T('e1: c=6',x+150,Y+324,26,NAVY,{w:700,a:'middle'})+rect(x+340,Y+290,140,50,12,LB,`stroke="${MB}" stroke-width="3"`)+T('e2: c=6',x+410,Y+324,26,NAVY,{w:700,a:'middle'});
    g+=T('6 + 6 = 12  ✓',x+W/2,Y+420,40,NAVY,{w:700,a:'middle',f:'P'})+T('not 6 + 6 + 6 + 6 = 24',x+W/2,Y+470,26,'#B88700',{w:700,a:'middle'});return g})());
  s+=FU(l,12.6,(()=>{const x=1280;let g=fr(x,'3','Forget wire-only');
    [['wire-only  49.0',true],['BUF_X1 …  36.9',false],['BUF_X2 …  33.9',false]].forEach(([tx,w],i)=>{g+=rect(x+50,Y+130+i*86,460,64,14,w?YELBG:LB,w?`stroke="${YEL}" stroke-width="4"`:`stroke="${MB}" stroke-width="3"`)+T(tx,x+80,Y+172+i*86,28,NAVY,{w:700})});
    g+=T('Always include it:',x+W/2,Y+440,28,NAVY,{w:700,a:'middle'})+T('tiny nets may not need a buffer',x+W/2,Y+476,24,GREY,{a:'middle'});return g})());
  return s};
// 10 recap
SC[10]=(t,l)=>{let s='';
  const R=[['Options → Prune → Best → Net delay','Four steps, each with a (c, d) pair.'],['Net delay = e0 + max(e1, e2)','49.0 → 33.9 on our toy tree.'],['Wire-only stays a candidate','So best_delay ≤ wire_delay, always.']];
  R.forEach(([a,b],i)=>{s+=FU(l,.4+i*.7,card(100,190+i*140,1100,116,'#fff',22)+check(160,248+i*140,BLUE,26)+T(a,210,240+i*140,36,NAVY,{w:700})+T(b,210,282+i*140,27,GREY))});
  s+=FU(l,3.2,card(100,640,1100,150,YELBG,22,`stroke="${YEL}" stroke-width="4"`)+T('Up next',140,700,26,'#B88700',{w:700})+T('Slew-driven greedy insertion',140,752,42,NAVY,{w:700,f:'P'}));
  return s};
