const fs=require('node:fs')
eval(['src/core.js','src/verify.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
let rand=random(871),fail=[],good=[]
for(let j=0;j<1500;j++){
 let p=sample(rand).map(Math.round);if(!full(p))continue
 let m=audit(p,path(p,360),180)
 if(m.reason==='collision'&&m.angle>20&&m.margin>-2&&m.margin<-.6&&m.first>30&&m.first<290){
  for(let i of [-5,5,-10,10]){
   let k=p.slice();k[5]+=i;let a=audit(k,path(p,360),180)
   if(a.ok&&a.margin>1&&a.fit.rms<.025){fail.push({p,k,m:m.margin,first:m.first,rms:a.fit.rms});break}
  }
 }
 if(m.ok&&m.margin>10&&Math.abs(p[5])>85)good.push(p)
 if(fail.length===4)break
}
console.log(fail,good.slice(0,4))
const q=path(good[0],360)
for(let type of ['random','local']){console.time(type);console.log(search(q,1200,41,type).chosen);console.timeEnd(type)}
`)
