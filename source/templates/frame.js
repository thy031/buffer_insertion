function frame(t){
  const i=sidx(t),l=t-SL[i].s;
  let s=DEFS+chrome(t,i);
  s+=`<g opacity="${clamp(l/.35)}">`+SC[i](t,l)+'</g>';
  const mood=(BUB.filter(b=>t>=b[0]).pop()||[0,0,'h'])[2];
  s+=bubble(t)+pip(t,mood,1740,985,.95)+(window.NOCAP?"":caption(t));
  document.getElementById('s').innerHTML=s;
}
</script></body></html>
