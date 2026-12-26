const assert=require('node:assert/strict');
const {TAU,pose,gap,path,match,centered,inspectPose,audit,specimens,pattern,model,dimensioned,restore,parseSVG,search,clearance}=require('../src/load.cjs');
const p=[100,40,100,80,50,0,1];
let w=pose(p,0);
assert(gap(w[2],[100,80])<1e-9&&gap(w[4],[70,40])<1e-9);
assert.equal(pose([100,50,60,60,5,3,1],Math.PI),null);
for(const k of [p,...specimens]){
 for(let j=0;j<=1440;j++){
  const a=j*TAU/1440,u=pose(k,a),v=inspectPose(k,a)
  assert(gap(u[2],v.C)<1e-8&&gap(u[4],v.pen)<1e-8&&Math.abs(clearance(u)-v.margin)<1e-7)
 }
 assert(gap(pose(k,0)[2],pose(k,TAU)[2])<1e-9)
}
const q=pattern(0),bad=audit(specimens[0],q),ok=audit(specimens[1],q);
assert(bad.reason==='collision'&&bad.fit.rms<.0001&&!bad.ok&&ok.ok&&ok.fit.rms<.025);
for(let i=0;i<3;i++){
 const d=model(specimens[i],pattern(i>1?1:0));
 assert.deepEqual(restore(JSON.stringify(d)),d);
 assert.deepEqual(restore(dimensioned(d)),d);
 d.errors[7]+=.01;
 assert.throws(()=>restore(JSON.stringify(d)),/mismatch/)
}
for(const s of ['<svg><path d="M0 0 L2 2 L4 5"/></svg>','<svg><script/></svg>','<svg><path d="M0 0 C1 2 3 4 5 6 Z"/></svg>'])assert.throws(()=>parseSVG(s));
assert.equal(parseSVG('<svg><path d="M0 0 L2 2 L4 5 Z"/></svg>').length,3)
const target=path(specimens[2],720),out=search(target,1200,41,'local');
assert(audit(out.chosen.p,target).fit.rms<.025)
console.log('Analytic pose, 5764 pose and margin cross-checks, collision, six file round trips, tamper, SVG and recovery passed')
