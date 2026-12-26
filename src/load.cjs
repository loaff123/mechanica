const fs=require('node:fs');
const files=['core','verify','examples','format'];
const source=files.map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
module.exports=Function(source+'\nreturn {TAU,DEG,N,gap,pose,path,match,centered,sample,random,search,inspectPose,audit,stress,specimens,challenge,pattern,model,dimensioned,restore,parseSVG,full,clearance}')()
