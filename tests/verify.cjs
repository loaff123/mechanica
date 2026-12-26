const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const {hidden,rows,examples,report}=JSON.parse(fs.readFileSync('experiments/results.json'))
const {path,audit,challenge,pose,gap}=require('../src/load.cjs')
assert.equal(hidden.length,20);assert.equal(rows.length,150)
const seen=new Set()
for(const r of rows){
 const k=[r.i,r.seed,r.type].join('/')
 assert(!seen.has(k)&&[41,73,103].includes(r.seed)&&['random','local'].includes(r.type)&&r.fit.budget===1200)
 seen.add(k)
 const target=r.i<20?path(hidden[r.i],720):challenge(r.i-20)
 const a=audit(r.fit.chosen.p,target)
 assert(a.loop&&r.pass===(a.ok&&a.fit.rms<=.025&&a.fit.peak<=.075)&&a.fit.rms===r.rms&&a.fit.peak===r.peak)
}
for(const {p,a,stress} of examples){
 assert(a.n===1440&&a.extra>0&&a.loop&&gap(pose(p,0)[2],pose(p,2*Math.PI)[2])<1e-8)
 assert(stress.results.length===200&&stress.valid+stress.closure+stress.angle+stress.collision===200)
}
const stable=JSON.stringify({hidden,rows,examples,report},(k,v)=>['elapsed','meanMs'].includes(k)?undefined:v)
const digest=crypto.createHash('sha256').update(stable).digest('hex')
if(process.argv.includes('--fingerprint'))console.log(digest)
else{
 assert.equal(digest,fs.readFileSync('deps/trials.sha256','utf8').trim())
 console.log('150 paired-budget searches, 600 tolerance trials and nontiming digest verified')
}
