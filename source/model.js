/* shared model: option tables (c = load seen upstream, d = delay to sinks) */
const OPTS={
 e0:{W:[14,20.0],X1:[4,19.4],X2:[6,18.0],INV:[5,19.9]},
 e1:{W:[12,29.0],X1:[4,17.5],X2:[6,15.9],INV:[5,19.0]},
 e2:{W:[10,25.5],X1:[4,16.0],X2:[6,14.2],INV:[5,17.2]}};
const ONAME={W:'wire-only',X1:'BUF_X1',X2:'BUF_X2',INV:'INV_X1'};
const OKEYS=['W','X1','X2','INV'];
const dominated=(k,e)=>OKEYS.some(j=>j!==k&&OPTS[e][j][0]<=OPTS[e][k][0]&&OPTS[e][j][1]<=OPTS[e][k][1]);
const frontOf=e=>OKEYS.filter(k=>!dominated(k,e));
const bestOf=e=>frontOf(e).reduce((a,k)=>OPTS[e][k][1]<OPTS[e][a][1]?k:a,frontOf(e)[0]);
const r1=x=>Math.round(x*10)/10;
const totalOf=ch=>{const d=e=>OPTS[e][(ch&&ch[e])||'W'][1];return r1(d('e0')+Math.max(d('e1'),d('e2')))};
const TREE={D:[.5,4.2],S0:[3.2,4.2],S1:[9.2,6.8],S2:[9.2,1.8]};
const ROUTE={e0:[[.5,4.2],[3.2,4.2]],e1:[[3.2,4.2],[3.2,6.8],[9.2,6.8]],e2:[[3.2,4.2],[3.2,1.8],[9.2,1.8]]};
const rlen=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.abs(p[i][0]-p[i-1][0])+Math.abs(p[i][1]-p[i-1][1]);return s};
function rcut(p,d){const o=[p[0]];let r=d;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1]);
  if(r>=L-1e-9){o.push(b);r-=L}else{const k=L?r/L:0;o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]);break}}return o}
const rmid=e=>{const p=ROUTE[e],c=rcut(p,rlen(p)/2);return c[c.length-1]};
