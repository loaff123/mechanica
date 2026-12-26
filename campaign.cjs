const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {sample,random,search,path,audit,stress,challenge,pattern,specimens}=require('./src/load.cjs')
const key=crypto.createHash('sha256').update(['PROTOCOL.md','campaign.cjs','src/core.js','src/verify.js','src/examples.js'].map(f=>fs.readFileSync(f)).join('\n')).digest('hex');
const resume=process.argv.includes('--resume'),dir='experiments/shards/';
fs.mkdirSync(dir,{recursive:true});
function shard(name,fn){
 const f=dir+name+'.json'
 if(resume&&fs.existsSync(f)){
  const x=JSON.parse(fs.readFileSync(f));assert.equal(x.key,key);return x.data
 }
 const data=fn();fs.writeFileSync(f+'.tmp',JSON.stringify({key,data}));fs.renameSync(f+'.tmp',f);return data
}
const rand=random(3001),targets=[],hidden=[]
while(targets.length<20){
 const p=sample(rand),q=path(p,720);
 if(audit(p,q).ok){targets.push(q);hidden.push(p)}
}
for(let i=0;i<5;i++)targets.push(challenge(i))
const rows=[]
for(let i=0;i<targets.length;i++){
 const q=targets[i]
 rows.push(...shard('target-'+i,()=>{
  const result=[]
  for(const seed of [41,73,103])for(const type of ['random','local']){
   const start=performance.now();
   const fit=search(q,1200,seed,type),elapsed=performance.now()-start
   const a=audit(fit.chosen.p,q)
   result.push({i,seed,type,elapsed,fit,margin:a.margin,reason:a.reason,rms:a.fit.rms,peak:a.fit.peak,pass:a.ok&&a.fit.rms<=.025&&a.fit.peak<=.075})
  }
  return result
 }))
}
const summary=[]
for(const type of ['random','local'])for(let hard of [false,true]){
 const records=rows.filter(x=>x.type===type&&(x.i>=20)===hard),mean=k=>records.reduce((s,x)=>s+x[k],0)/records.length;
 summary.push({type,hard,trials:records.length,passed:records.filter(x=>x.pass).length,meanRms:mean('rms'),worstPeak:Math.max(...records.map(x=>x.peak)),meanMs:mean('elapsed')})
}
const examples=specimens.map((p,i)=>shard('stress-'+i,()=>{
 const q=pattern(i===2?1:0),a=audit(p,q)
 return {p,a,stress:stress(p,q)}
}))
const report={key,summary,examples:examples.map(({p,a,stress})=>({p,rms:a.fit.rms,peak:a.fit.peak,reason:a.reason,first:a.first,angle:a.angle,margin:a.margin,extra:a.extra,stress:{...stress,results:undefined}}))}
fs.writeFileSync('experiments/results.json',JSON.stringify({hidden,rows,examples,report}))
fs.writeFileSync('experiments/report.json',JSON.stringify(report,null,2)+'\n')
console.log(report)
