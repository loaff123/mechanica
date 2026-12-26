'use strict';
const TAU=2*Math.PI, DEG=360/TAU, N=128;
const sq=x=>x*x, gap=(a,b)=>Math.sqrt(sq(a[0]-b[0])+sq(a[1]-b[1]));
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function pose([g,r,b,c,u,v,s],a){
 const x=r*Math.cos(a),y=r*Math.sin(a),d=Math.hypot(g-x,y);
 if(d<=Math.abs(b-c)||d>=b+c)return null;
 const m=(b*b+d*d-c*c)/(2*d),h=s*Math.sqrt(Math.max(0,b*b-m*m)),X=(g-x)/d,Y=-y/d;
 const i=(m*X-h*Y)/b,j=(m*Y+h*X)/b;
 return [[0,0],[x,y],[x+b*i,y+b*j],[g,0],[x+u*i-v*j,y+u*j+v*i]]
}
function full([g,r,b,c]){return Math.abs(g-r)>Math.abs(b-c)&&g+r<b+c}
function path(p,n){
 let a=[];
 for(let i=0;i<n;i++){let w=pose(p,TAU*i/n);if(!w)return null;a.push(w[4])}
 return a
}
const links=[[0,1],[1,2],[2,3],[0,3],[1,4],[2,4]];
function distSeg(q,a,b){
 let dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
 const t=l?Math.min(1,Math.max(0,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/l)):0;
 return Math.sqrt(sq(q[0]-a[0]-t*dx)+sq(q[1]-a[1]-t*dy))
}
function clearance(w){
 let best=Infinity;
 for(let i=0;i<4;i++){
  for(let j=0;j<i;j++)if(i!==2||j!==0)best=Math.min(best,gap(w[i],w[j])-6);
  for(let l=0;l<6;l++){
   const [j,k]=links[l],level=[1,2,3,0,2,2][l];
   if(i!==j&&i!==k&&level>=[0,1,2,0][i]&&level<=[1,2,3,3][i])best=Math.min(best,distSeg(w[i],w[j],w[k])-4.5)
  }
 }
 return best
}
function transmission([g,r,b,c],a){
 return Math.acos(Math.min(1,Math.abs((b*b+c*c-g*g-r*r+2*g*r*Math.cos(a))/(2*b*c))))*DEG
}
function bounds(q){
 let x=Infinity,y=x,X=-x,Y=X;
 for(const [a,b] of q){x=Math.min(x,a);y=Math.min(y,b);X=Math.max(X,a);Y=Math.max(Y,b)}
 return {x,y,X,Y,d:Math.hypot(X-x,Y-y)}
}
function validateTarget(q){
 if(!Array.isArray(q)||q.length<3||q.length>4096||!q.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e6))||bounds(q).d<1e-6)throw Error('path');
 return q
}
function resample(q,n){
 const cum=[0],m=q.length;
 for(let i=0;i<m;i++)cum.push(cum[i]+gap(q[i],q[(i+1)%m]));
 let j=0,out=[];
 for(let i=0;i<n;i++){
  const t=cum[m]*i/n;
  while(j<m-1&&cum[j+1]<=t)j++;
  let h=(t-cum[j])/(cum[j+1]-cum[j]||1),a=q[j],b=q[(j+1)%m];
  out.push([a[0]+h*(b[0]-a[0]),a[1]+h*(b[1]-a[1])])
 }
 return out
}
function centered(q,n){
 const a=resample(q,n),x=a.reduce((s,v)=>s+v[0],0)/n,y=a.reduce((s,v)=>s+v[1],0)/n;
 let norm=0;
 for(let p of a){p[0]-=x;p[1]-=y;norm+=sq(p[0])+sq(p[1])}
 return {a,x,y,norm,d:bounds(q).d}
}
// Least-squares complex similarity for every cyclic offset in both directions.
function match(q,target){
 const n=target.a.length,c=centered(q,n),a=c.a,b=target.a;
 let best=-1,R,I,offset,step;
 for(let dir of [1,-1])for(let k=0;k<n;k++){
  let re=0,im=0,j=k;
  for(let i=0;i<n;i++){
   const x=a[i],y=b[j];
   re+=x[0]*y[0]+x[1]*y[1];im+=x[0]*y[1]-x[1]*y[0];
   j+=dir;if(j<0)j=n-1;if(j===n)j=0
  }
  const z=re*re+im*im;
  if(z>best){best=z;R=re/c.norm;I=im/c.norm;offset=k;step=dir}
 }
 let errors=[],sum=0;
 for(let i=0;i<n;i++){
  const [x,y]=a[i],v=b[(offset+i*step+n)%n];
  const e=Math.sqrt(sq(R*x-I*y-v[0])+sq(I*x+R*y-v[1]))/target.d;
  errors.push(e);sum+=e*e
 }
 return {rms:Math.sqrt(sum/n),peak:Math.max(...errors),errors,offset,step,
         transform:[R,I,target.x-R*c.x+I*c.y,target.y-I*c.x-R*c.y]}
}
function project([x,y],[a,b,c,d]){return [a*x-b*y+c,b*x+a*y+d]}
const ranges=[[100,100],[12,56],[52,145],[50,140],[-65,165],[-108,108]];
function sample(rand){
 for(;;){
  const p=ranges.map(([l,h])=>l+rand()*(h-l));p.push(rand()<.5?1:-1)
  if(full(p))return p
 }
}
function search(q,budget,seed,method){
 const rand=random(seed),target=centered(validateTarget(q),32);
 let pool=[],closest=null,strong=null,chosen=null;
 for(let it=0;it<budget;it++){
  let p;
  if(method==='random'||it<budget*.28)p=sample(rand)
  else{
   const scale=Math.max(.001,.095*(1-it/budget)**2);
   const base=pool[Math.floor(rand()**2*pool.length)].p;
   p=base.slice();
   for(let j=1,k=1+Math.floor(5*rand());j<=5;j++)if(k===j||rand()<.3){
    const [l,h]=ranges[j];
    p[j]=Math.max(l,Math.min(h,p[j]+(rand()*2-1)*scale*(h-l)))
   }
   if(!full(p))p=sample(rand)
  }
  const pts=[],angle=Math.min(transmission(p,0),transmission(p,Math.PI));
  let margin=Infinity;
  for(let j=0;j<64;j++){
   let w=pose(p,TAU*j/64);
   pts.push(w[4]);margin=Math.min(margin,clearance(w))
  }
  const fit=match(pts,target),loss=fit.rms+.24*fit.peak+.000002*(p[1]+p[2]+p[3]+Math.hypot(p[4],p[5]));
  const risk=Math.max(0,18-angle)/240+Math.max(0,3-margin)/100;
  const ok=angle>=12&&margin>0;
  const item={p,score:loss+risk+(ok?0:.5),margin,angle,rms:fit.rms,peak:fit.peak};
  if(!closest||fit.rms<closest.rms)closest=item;
  if(ok&&(!strong||loss+2*risk<strong.safe))strong={...item,safe:loss+2*risk};
  if(!chosen||item.score<chosen.score)chosen=item;
  if(pool.length<12||item.score<pool[11].score){pool.push(item);pool.sort((a,b)=>a.score-b.score);pool.length=Math.min(12,pool.length)}
 }
 return {chosen,closest,strong,budget,seed,method}
}
