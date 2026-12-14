/* Labs for the Van Ginneken lesson. Each lab: {at, title, intro, hint, build(kit)}.
   `at` = video second where the video pauses and the lab opens.
   The kit (see toolkit/templates/player.tpl.html) gives: kit.svg, kit.h, kit.text, kit.rect, kit.chip, kit.drag, kit.say, kit.done, kit.hit.
   model.js (OPTS, ONAME, dominated, bestOf, totalOf, ROUTE, TREE...) is available too. */
const FX=x=>30+48*x, FY=y=>370-40*y;
const OCOL={W:'#8FA3CC',X1:'#4A86F5',X2:'#1F5FE0',INV:'#0A2A66'};
function lineRoute(kit,e,col,w){const p=ROUTE[e];kit.h('polyline',{points:p.map(q=>FX(q[0])+','+FY(q[1])).join(' '),fill:'none',stroke:col||'#4A86F5','stroke-width':w||8,'stroke-linecap':'round','stroke-linejoin':'round'})}
function treeFig(kit,o={}){
 ['e0','e1','e2'].forEach(e=>lineRoute(kit,e,o.col&&o.col[e]));
 [['D',TREE.D,'#0A2A66'],['S0',TREE.S0,'#1F5FE0'],['S1',TREE.S1,'#1F5FE0'],['S2',TREE.S2,'#1F5FE0']].forEach(([n,p,c])=>{kit.h('circle',{cx:FX(p[0]),cy:FY(p[1]),r:n==='S0'?17:21,fill:c,stroke:'#fff','stroke-width':3});kit.text(FX(p[0]),FY(p[1])+6,n,{size:15,w:700,fill:'#fff',a:'middle'})});
 if(o.names!==false)['e0','e1','e2'].forEach(e=>{const m=rmid(e);kit.text(FX(m[0]),FY(m[1])+(e==='e2'?44:-26),e,{size:18,w:700,a:'middle'})})}
function mid(e){const m=rmid(e);return[FX(m[0]),FY(m[1])]}
function dist(a,b,c,d){return Math.hypot(a-c,b-d)}
function libChip(kit,k,w){return kit.chip(ONAME[k],w||128,{fill:'#FFC400',h:42,size:16})}

/* ---------- Lab 1: place the library buffers on e1 ---------- */
const LAB1={at:71.4,title:'Options',intro:'Drag each library cell onto the midpoint of e1. Each drop adds one (c, d) option to the table.',
 hint:'Drop the chip close to the yellow ring on wire e1. Do all three: BUF_X1, BUF_X2 and INV_X1.',
 build(kit){
  treeFig(kit,{col:{e0:'#B7C7EA',e2:'#B7C7EA',e1:'#4A86F5'}});
  const m=mid('e1');kit.h('circle',{cx:m[0],cy:m[1],r:30,fill:'none',stroke:'#FFC400','stroke-width':5,'stroke-dasharray':'8 6'});
  kit.text(m[0],m[1]-44,'drop here',{size:16,a:'middle',fill:'#5B6F9C'});
  kit.rect(560,60,400,330,{rx:18});kit.text(584,98,'Candidate options for e1',{size:20,w:700});kit.text(740,128,'c',{size:15,fill:'#5B6F9C',a:'end'});kit.text(850,128,'d',{size:15,fill:'#5B6F9C',a:'end'});
  const rowY={W:162,X1:222,X2:282,INV:342},rows={};
  function addRow(k){if(rows[k])return;const y=rowY[k],g=kit.h('g');kit.h('rect',{x:578,y:y-28,width:364,height:50,rx:12,fill:k==='W'?'#EAF2FF':'#FFF6D6',stroke:k==='W'?'#CFE0FF':'#FFC400','stroke-width':3},g);
   kit.h('circle',{cx:602,cy:y-3,r:10,fill:OCOL[k]},g);kit.text(622,y+3,ONAME[k],{size:17,w:700,p:g});kit.text(740,y+3,String(OPTS.e1[k][0]),{size:20,w:700,a:'end',p:g});kit.text(850,y+3,OPTS.e1[k][1].toFixed(1),{size:20,w:700,a:'end',p:g});rows[k]=g}
  addRow('W');kit.text(60,430,'Library',{size:16,fill:'#5B6F9C'});
  const used={},callout=kit.h('g');
  ['X1','X2','INV'].forEach((k,i)=>{const g=libChip(kit,k);kit.drag(g,{x:40+i*160,y:470,
   onDrop(x,y){const cx=x+64,cy=y;if(dist(cx,cy,m[0],m[1])<70){used[k]=1;addRow(k);callout.innerHTML='';const [c,d]=OPTS.e1[k];
      kit.h('rect',{x:m[0]-70,y:m[1]-84,width:140,height:40,rx:20,fill:'#fff',stroke:'#FFC400','stroke-width':3},callout);kit.text(m[0],m[1]-58,`${ONAME[k]} → (${c}, ${d.toFixed(1)})`,{size:14,w:700,a:'middle',p:callout});
      g.setAttribute('opacity',.4);kit.lock(g,true);const n=Object.keys(used).length;
      if(n===3){kit.say('All four options for e1 are on the table: wire-only plus three buffered ones. Next video step: prune them.','ok');kit.done()}else kit.say(`${ONAME[k]} gives c = ${c} and d = ${d.toFixed(1)}. ${3-n} more to go.`,'ok');
      return{snap:[g._home[0],g._home[1]]}}
     kit.say('Drop the cell on the dashed ring on wire e1 (the top branch).','bad');return false}})});
  kit.say('Try BUF_X1 first.')}};

/* ---------- Lab 2: bin the dominated points ---------- */
const LAB2={at:97.4,title:'Prune',intro:'Drag every dominated option into the bin. A point is dominated if another point is lower on c AND lower on d.',
 hint:'Drag a point and look at the yellow box: any other point inside it dominates the one you hold. Keep the points that have an empty box.',
 build(kit){
  const PX=c=>80+c*30,PY=d=>420-(d-10)*(300/21);
  kit.h('line',{x1:PX(0),y1:PY(10),x2:PX(14),y2:PY(10),stroke:'#0A2A66','stroke-width':3});kit.h('line',{x1:PX(0),y1:PY(10),x2:PX(0),y2:PY(31),stroke:'#0A2A66','stroke-width':3});
  kit.text(PX(14),PY(10)+34,'load c →',{size:16,fill:'#5B6F9C',a:'end'});kit.text(PX(0)+8,PY(31)-6,'delay d ↑',{size:16,fill:'#5B6F9C'});
  for(let c=2;c<=14;c+=4)kit.text(PX(c),PY(10)+22,String(c),{size:13,fill:'#5B6F9C',a:'middle'});for(let d=15;d<=30;d+=5)kit.text(PX(0)-8,PY(d)+5,String(d),{size:13,fill:'#5B6F9C',a:'end'});
  const quad=kit.h('rect',{x:0,y:0,width:0,height:0,fill:'#FFC400',opacity:.3,stroke:'#FFC400','stroke-width':3,'stroke-dasharray':'8 6'});
  const bin=kit.h('g');kit.h('rect',{x:640,y:90,width:300,height:260,rx:18,fill:'#fff',stroke:'#0A2A66','stroke-width':3,'stroke-dasharray':'10 8'},bin);kit.text(790,128,'🗑  Dominated bin',{size:20,w:700,a:'middle',p:bin});
  const list=kit.h('g');let binned=0;const pts={};
  const rect={x:640,y:90,w:300,h:260};
  OKEYS.forEach(k=>{const [c,d]=OPTS.e1[k];const g=kit.h('g');kit.h('circle',{r:17,fill:OCOL[k],stroke:'#fff','stroke-width':4},g);
   const lab=kit.text(26,-4,ONAME[k],{size:14,w:700,p:g}),sub=kit.text(26,14,`(${c}, ${d.toFixed(1)})`,{size:13,fill:'#5B6F9C',w:500,p:g});
   if(k==='X1'){lab.setAttribute('text-anchor','middle');lab.setAttribute('x',0);lab.setAttribute('y',44);sub.setAttribute('text-anchor','middle');sub.setAttribute('x',0);sub.setAttribute('y',62)}
   pts[k]=g;kit.drag(g,{x:PX(c),y:PY(d),
    onMove(x,y){quad.setAttribute('x',PX(0));quad.setAttribute('y',PY(d));quad.setAttribute('width',Math.max(0,PX(c)-PX(0)));quad.setAttribute('height',Math.max(0,PY(10)-PY(d)));
      // dominators of k light up
      OKEYS.forEach(j=>{if(j===k||!pts[j]||pts[j]._binned)return;const dom=OPTS.e1[j][0]<=c&&OPTS.e1[j][1]<=d;pts[j].firstChild.setAttribute('stroke',dom?'#FFC400':'#fff')})},
    onEnd(){quad.setAttribute('width',0);quad.setAttribute('height',0);OKEYS.forEach(j=>pts[j]&&pts[j].firstChild.setAttribute('stroke','#fff'))},
    onDrop(x,y){if(!(x>rect.x&&x<rect.x+rect.w&&y>rect.y&&y<rect.y+rect.h))return false;
     if(!dominated(k,'e1')){kit.say(`${ONAME[k]} is on the Pareto front: nothing else is both lower in c and lower in d. Keep it!`,'bad');return false}
     const by=OKEYS.find(j=>j!==k&&OPTS.e1[j][0]<=c&&OPTS.e1[j][1]<=d&&!pts[j]._binned);const g2=pts[k];g2._binned=true;kit.lock(g2,true);
     kit.text(660,170+binned*54,`${ONAME[k]}  ← beaten by ${ONAME[by]}`,{size:16,w:700,p:list});binned++;
     kit.say(`Correct: ${ONAME[k]} (${c}, ${d.toFixed(1)}) is dominated by ${ONAME[by]} (${OPTS.e1[by][0]}, ${OPTS.e1[by][1].toFixed(1)}).`,'ok');
     if(binned===2){kit.say('Both losers binned. BUF_X1 and BUF_X2 form the Pareto front. On to Step 3!','ok');kit.done()}
     setTimeout(()=>g2.setAttribute('opacity',0),350);return{snap:[790,300]}}})});
  kit.say('Pick up a point and look at the yellow box.')}};

/* ---------- Lab 3: pick the best survivor per edge ---------- */
const LAB3={at:119.4,title:'Best edge',intro:'Each edge keeps ONE survivor: the one with the smallest delay d. Drag the ★ of each edge onto its winner.',
 hint:'Compare the two numbers on the row. The smaller d wins, so the star goes on that card.',
 build(kit){
  const E=['e0','e1','e2'];let ok=0;const cards={};
  E.forEach((e,i)=>{const y=70+i*150;kit.text(120,y+52,e,{size:30,w:700,a:'middle'});
   const sv=frontOf(e);sv.forEach((k,j)=>{const x=300+j*300;kit.h('rect',{x,y:y+8,width:260,height:84,rx:16,fill:'#fff',stroke:'#CFE0FF','stroke-width':3});
     kit.text(x+130,y+44,ONAME[k],{size:20,w:700,a:'middle'});kit.text(x+130,y+76,`d = ${OPTS[e][k][1].toFixed(1)}`,{size:22,w:700,a:'middle',fill:'#1F5FE0'});cards[e+k]={x,y:y+8,w:260,h:84,e,k}});
   const star=kit.h('g');kit.h('circle',{r:26,fill:'#FFC400',stroke:'#0A2A66','stroke-width':3},star);kit.text(0,10,'★',{size:30,w:700,a:'middle',p:star});
   kit.drag(star,{x:200,y:y+50,onDrop(x,y2){const t=kit.hit(x,y2,Object.values(cards));if(!t){return false}
     if(t.e!==e){kit.say(`That card belongs to ${t.e}. This star is for ${e}.`,'bad');return false}
     if(t.k!==bestOf(e)){kit.say(`${ONAME[t.k]} has d = ${OPTS[e][t.k][1].toFixed(1)}, but the other survivor is faster. Keep the minimum d.`,'bad');return false}
     kit.lock(star,true);ok++;kit.say(`${e}: ${ONAME[t.k]} wins with d = ${OPTS[e][t.k][1].toFixed(1)}.`,'ok');if(ok===3){kit.say('All three edges have their best survivor: BUF_X2 on e0, e1 and e2. Now combine them!','ok');kit.done()}
     return{snap:[t.x+232,t.y+22]}}})});
  kit.say('Three stars, three winners.')}};

/* ---------- Lab 4: compose the net delay (two stages) ---------- */
const LAB4={at:143.4,title:'Net delay',intro:'The signal crosses e0, then both branches run in parallel. Fill the two slots.',
 hint:'Stage 1: parallel branches → only the SLOWER one counts (max). Stage 2: add e0 once, plus that max.',
 build(kit){
  const D={e0:18.0,e1:15.9,e2:14.2};
  treeFig(kit,{names:false});
  [['e0',D.e0],['e1',D.e1],['e2',D.e2]].forEach(([e,d])=>{const m=mid(e);kit.h('rect',{x:m[0]-44,y:m[1]-(e==='e2'?-14:58),width:88,height:38,rx:19,fill:'#FFF6D6',stroke:'#FFC400','stroke-width':3});kit.text(m[0],m[1]-(e==='e2'?-40:32),`${e}: ${d.toFixed(1)}`,{size:16,w:700,a:'middle'})});
  const sl1=kit.h('rect',{x:600,y:90,width:330,height:70,rx:16,fill:'#fff',stroke:'#FFC400','stroke-width':4,'stroke-dasharray':'10 6'});kit.text(612,78,'Stage 1 · max(e1, e2) =',{size:18,w:700});
  const sl2=kit.h('rect',{x:600,y:230,width:330,height:70,rx:16,fill:'#fff',stroke:'#CFE0FF','stroke-width':4,'stroke-dasharray':'10 6'});kit.text(612,218,'Stage 2 · total = e0 + max =',{size:18,w:700});
  let stage=1;const chips1=[],chips2=[];
  function mkChip(v,x,y,tag,list,slot){const g=kit.chip(v,100,{h:46,size:22});kit.drag(g,{x,y,onDrop(px,py){const r=stage===tag?(px>slot.x-60&&px<slot.x+slot.w-40&&py>slot.y-20&&py<slot.y+slot.h+20):false;if(stage!==tag){kit.say(tag===2?'Finish stage 1 first.':'Stage 1 is done.','bad');return false}if(!r)return false;return check(v,g,slot,tag)}});g.style.display=tag===2?'none':'';list.push(g);return g}
  function check(v,g,slot,tag){
   if(tag===1){if(v==='15.9'){kit.say('Yes! Both branches run at the same time, so the slower one (15.9) sets the pace. max(15.9, 14.2) = 15.9.','ok');kit.lock(g,true);stage=2;sl1.setAttribute('stroke','#12A150');chips2.forEach(c=>c.style.display='');return{snap:[slot.x+110,slot.y+35]}}
    kit.say('14.2 is the FASTER branch. max() takes the slower one: the signal is not done until e1 arrives.','bad');return false}
   const why={'48.1':'48.1 adds both branches (18.0 + 15.9 + 14.2). They run in parallel, so only one counts.','32.2':'32.2 = 18.0 + 14.2 uses the faster branch. The net waits for the slower sink.','49.0':'49.0 is the wire-only delay (20.0 + 29.0). That is the number buffers are meant to beat.'};
   if(v==='33.9'){kit.say('Correct: 18.0 + 15.9 = 33.9. That beats 49.0 by 15.1 ps (about 31%).','ok');kit.lock(g,true);kit.done();sl2.setAttribute('stroke','#12A150');return{snap:[slot.x+110,slot.y+35]}}
   kit.say(why[v],'bad');return false}
  const s1={x:600,y:90,w:330,h:70},s2={x:600,y:230,w:330,h:70};
  kit.text(600,360,'Values',{size:16,fill:'#5B6F9C'});
  mkChip('15.9',610,420,1,chips1,s1);mkChip('14.2',730,420,1,chips1,s1);
  ['48.1','32.2','33.9','49.0'].forEach((v,i)=>mkChip(v,600+(i%2)*120,480+Math.floor(i/2)*0,2,chips2,s2));
  chips2.forEach((c,i)=>kit.setHome(c,600+i*88,490));chips2.forEach(c=>{c.querySelector('rect').setAttribute('width',80);c._t.setAttribute('x',40)});
  kit.say('Stage 1: drag the right value into max(e1, e2).')}};

/* ---------- Lab 5: sandbox experiment ---------- */
const LAB5={at:163.4,title:'Experiment',intro:'Experiment: drag library cells onto the midpoints of e0, e1 and e2. Beat the wire-only delay of 49.0. Can you reach 33.9?',
 hint:'The best total uses BUF_X2 on every edge: 18.0 + max(15.9, 14.2) = 33.9. Click a midpoint to clear it.',
 build(kit){
  treeFig(kit,{});const choice={},mids={};let placed=0;
  const label={};
  ['e0','e1','e2'].forEach(e=>{const m=mid(e);mids[e]=m;kit.h('circle',{cx:m[0],cy:m[1],r:26,fill:'none',stroke:'#FFC400','stroke-width':4,'stroke-dasharray':'7 5'});
   label[e]=kit.text(m[0],m[1]+(e==='e2'?-36:50),'',{size:14,w:700,a:'middle',fill:'#0A2A66'});
   const hit=kit.h('circle',{cx:m[0],cy:m[1],r:26,fill:'transparent',style:'cursor:pointer'});hit.addEventListener('click',()=>{if(choice[e]){delete choice[e];refresh();kit.say(`${e} cleared.`)}})});
  kit.rect(560,50,400,330,{rx:18});kit.text(584,88,'Delay per edge',{size:20,w:700});
  const rowsG=kit.h('g');
  function refresh(){rowsG.innerHTML='';
   ['e0','e1','e2'].forEach((e,i)=>{const k=choice[e]||'W',y=130+i*50;label[e].textContent=choice[e]?ONAME[choice[e]]:'';
    kit.text(584,y,e,{size:20,w:700,p:rowsG});kit.text(650,y,ONAME[k],{size:16,fill:'#5B6F9C',p:rowsG});kit.text(930,y,OPTS[e][k][1].toFixed(1),{size:22,w:700,a:'end',p:rowsG,fill:choice[e]?'#1F5FE0':'#0A2A66'})});
   const tot=totalOf(choice);kit.h('line',{x1:584,y1:262,x2:936,y2:262,stroke:'#CFE0FF','stroke-width':3},rowsG);
   kit.text(584,300,'total = e0 + max(e1, e2)',{size:16,fill:'#5B6F9C',p:rowsG});kit.text(930,336,tot.toFixed(1),{size:40,w:700,a:'end',p:rowsG,fill:tot<=33.9?'#12A150':'#1F5FE0'});
   kit.text(584,336,'wire-only 49.0 · goal 33.9',{size:15,fill:'#5B6F9C',p:rowsG});
   if(placed>0&&tot<=33.9)kit.say('You matched Van Ginneken: total 33.9 ps! Finish the experiment when you are ready.','ok');return tot}
  refresh();kit.text(60,430,'Library (drag onto a midpoint)',{size:16,fill:'#5B6F9C'});
  ['X1','X2','INV'].forEach((k,i)=>{const g=libChip(kit,k);kit.drag(g,{x:40+i*160,y:480,onDrop(x,y){const cx=x+64;let best=null,bd=1e9;for(const e in mids){const d=dist(cx,y,mids[e][0],mids[e][1]);if(d<bd){bd=d;best=e}}
    if(bd>70){kit.say('Drop the cell on one of the dashed rings.','bad');return false}
    choice[best]=k;placed++;const tot=refresh();fin.style.display='inline-block';if(tot>33.9)kit.say(`${ONAME[k]} on ${best}: total ${tot.toFixed(1)} (wire-only 49.0). Try other cells on other edges.`,'ok');return false}})});
  const fin=document.createElement('button');fin.className='b labextra';fin.textContent='Finish experiment ✓';fin.style.cssText='display:none;background:#FFC400;color:#0A2A66;border:0;border-radius:999px;padding:10px 20px;font-weight:700;margin-top:10px;cursor:pointer';
  fin.onclick=()=>{kit.say(`Final: ${totalOf(choice).toFixed(1)} vs wire-only 49.0. Nice work!`,'ok');kit.done();fin.style.display='none'};document.getElementById('msg').after(fin);
  kit.say('Drag BUF_X2 onto e0, e1 and e2.')}};
const LABS=[LAB1,LAB2,LAB3,LAB4,LAB5];
