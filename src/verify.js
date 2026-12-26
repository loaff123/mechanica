// Independent angle solution, determinant distances and measured transmission.
function inspectPose(p,a){
 const [g,r,b,c,u,v,s]=p,A=[0,0],D=[g,0],B=[r*Math.cos(a),r*Math.sin(a)];
 const length=(a,b)=>Math.hypot(b[1]-a[1],b[0]-a[0]);
 const d=length(B,D),cos=(d*d+b*b-c*c)/(2*d*b);
 if(!Number.isFinite(cos)||Math.abs(cos)>=1)return {reason:'closure',a};
 const z=Math.atan2(-B[1],g-B[0])+s*Math.acos(cos);
 const C=[B[0]+b*Math.cos(z),B[1]+b*Math.sin(z)];
 const pen=[B[0]+u*Math.cos(z)-v*Math.sin(z),B[1]+u*Math.sin(z)+v*Math.cos(z)];
 const dots=[A,B,C,D],bars=[[A,D],[A,B],[B,C],[C,D],[B,pen],[C,pen]];
 function distance(P,L,H){
  const x=length(P,L),y=length(P,H),m=length(L,H);
  if(!m||x*x>=m*m+y*y||y*y>=m*m+x*x)return Math.min(x,y);
  return Math.abs((P[0]-L[0])*(H[1]-L[1])-(P[1]-L[1])*(H[0]-L[0]))/m
 }
 let margin=1e9,pair='';
 function keep(v,name){if(v<margin){margin=v;pair=name}}
 dots.forEach((P,i)=>{
  for(let j=0;j<i;j++)if(i!==2||j!==0)keep(length(P,dots[j])-6,'pin '+i+' / '+j);
  bars.forEach(([L,H],k)=>{if([[0,1],[1,2,4,5],[2,3,4,5],[0,1,2,3,4,5]][i].includes(k)&&P!==L&&P!==H)keep(distance(P,L,H)-4.5,'pin '+i+' / bar '+k)})
 })
 const angle=Math.asin(Math.min(1,Math.abs((B[0]-C[0])*(D[1]-C[1])-(D[0]-C[0])*(B[1]-C[1]))/(b*c)))*DEG;
 return {a,margin,angle,pair,pen,C,reason:margin<=0?'collision':angle<12?'angle':''}
}
function audit(p,q,n=1440){
 let rows=[],minGap,minAngle,first=null;
 function evaluate(a){
  const v=inspectPose(p,a);
  if(v.reason&&(!first||a<first.a))first=v;
  if(v.pen){
   if(!minGap||v.margin<minGap.margin)minGap=v;
   if(!minAngle||v.angle<minAngle.angle)minAngle=v
  }
  return v
 }
 for(let j=0;j<n;j++)rows.push(evaluate(TAU*j/n));
 const end=evaluate(TAU),loop=end.C&&rows[0].C&&gap(end.C,rows[0].C)<1e-8;
 const strict=Math.min(Math.abs(p[0]-p[1])-Math.abs(p[2]-p[3]),p[2]+p[3]-p[0]-p[1])>0;
 if(!loop||!strict||rows.some(x=>!x.pen))return {ok:false,reason:'closure',first:first?first.a*DEG:0,loop:!!loop,n};
 let target=centered(q,N),base=match(rows.map(x=>x.pen),target),peak=base.errors.indexOf(base.peak);
 let arc=[0];for(let j=1;j<=n;j++)arc.push(arc[j-1]+gap(rows[j-1].pen,rows[j%n].pen));
 let at=arc.findIndex(x=>x>=peak*arc[n]/N);
 // Bisect the identified risk regions, including the first sampled violation.
 const extra=new Map();
 for(let index of [Math.round(minGap.a*n/TAU),Math.round(minAngle.a*n/TAU),at,first?Math.round(first.a*n/TAU):at]){
  for(let h=-32;h<=32;h++){
   if(h%16===0)continue;
   let i=(index*16+h+n*16)%(n*16);
   if(!extra.has(i))extra.set(i,evaluate(TAU*i/(n*16)))
  }
 }
 const dense=rows.concat([...extra.values()]).sort((a,b)=>a.a-b.a);
 const fit=match(dense.map(x=>x.pen),target);
 return {n,extra:extra.size,ok:!first,loop,margin:minGap.margin,pair:minGap.pair,angle:minAngle.angle,
         first:first?first.a*DEG:null,reason:first?first.reason:'',fit}
}
function stress(p,q,count=200){
 const rand=random(8901),s={count,closure:0,collision:0,angle:0,valid:0,results:[]};
 for(let j=0;j<count;j++){
  let k=p.map((x,i)=>i===6?x:x+.5*(rand()-.5)),r=audit(k,q);
  s[r.reason||'valid']++;
  s.results.push([r.reason||'valid',r.first,r.fit?r.fit.rms:null,r.fit?r.fit.peak:null])
 }
 return s
}
