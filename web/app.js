const $=id=>document.getElementById(id),put=(id,v)=>$(id).textContent=v,stage=$('stage'),ctx=stage.getContext('2d')
let cn=false,p,q,auditResult,design,theta=0,playing=false,slow=false,layers=false,heat=false,drawMode=false,drag=false,stroke=[],worker=null,selection=0,variant=0,choices=null,screen,trace=[],overlay=[],message='',last=0
const L=(en,zh)=>cn?zh:en,percent=x=>(100*x).toFixed(3)+'%',press=(id,v)=>$(id).setAttribute('aria-pressed',v)
const colors=['#d45330','#007369','#355984','#6a7371','#007369','#007369']
function download(id,text,type,name){
 const el=$(id)
 if(el.href)URL.revokeObjectURL(el.href)
 el.href=URL.createObjectURL(new Blob([text],{type}));el.download=name
}
function stop(){if(worker)worker.terminate();worker=null;playing=false;drawMode=false;drag=false;stroke=[]}
function sampleCase(i){
 stop();selection=i<2?0:i-1;variant=i;choices=null;message=''
 p=specimens[Math.min(i,2)].slice();q=pattern(selection);theta=0;layers=false;heat=false
 measure();if(auditResult.first!==null)theta=auditResult.first/DEG
 render()
}
function measure(){
 auditResult=audit(p,q);const r=auditResult
 trace=path(p,720)||[];overlay=[]
 if(trace.length&&r.fit){
  const [R,I,x,y]=r.fit.transform,d=R*R+I*I
  overlay=q.map(([u,v])=>[((u-x)*R+(v-y)*I)/d,((v-y)*R-(u-x)*I)/d])
 }
 design={version:'M1',units:'mm',p,q,reason:r.reason,errors:r.fit?r.fit.errors:null}
 download('json',JSON.stringify(design),'application/json','mechanica.json')
 download('svg',dimensioned(design),'image/svg+xml','mechanica.svg')
 $('rod').max=Math.max(200,p[2]);$('rod').value=p[2]
}
function render(){
 const r=auditResult
 document.documentElement.lang=L('en','zh-CN');put('lang',L('简中','EN'))
 const labels={reset:L('Reset','重置'),title:L('Can it turn all the way?','曲柄能转完整圈吗？'),failed:L('Collision','碰撞件'),safe:L('Full turn','可转整圈'),play:playing?L('Pause','暂停'):L('Play','播放'),slow:L('Slow','慢放'),heat:L('Error','误差'),explode:L('Layers','拆层'),rodLabel:L('Coupler length','连杆长度'),draw:drawMode?L('Cancel drawing','取消绘制'):L('Draw path','手绘'),upload:L('Open SVG / JSON','导入 SVG / JSON'),search:worker?L('Cancel search','取消搜索'):L('Find a mechanism','搜索机构'),sample:L('Failure JSON','失败件 JSON'),jump:L('First issue','首处问题'),report:L('Geometry & measured trials','几何与实测实验')}
 for(let k in labels)put(k,labels[k])
 for(let [k,v] of Object.entries({angle:L('Crank angle','曲柄角度'),stage:L('Four-bar. Arrow keys move the crank.','四杆机构，方向键移动曲柄'),which:L('Pattern','图案'),pick:L('Design','候选'),file:L('File','文件')}))$(k).setAttribute('aria-label',v)
 press('failed',variant===0);press('safe',variant===1);press('slow',slow);press('heat',heat);press('explode',layers);press('draw',drawMode)
 $('which').innerHTML=L(['Orbit','Petal','Seven peaks','Custom'],['环轨','花瓣','七峰挑战','自定义']).map((v,i)=>'<option '+(i===3?'disabled':'')+' value="'+i+'">'+v+'</option>').join('')
 $('which').value=selection
 $('pick').hidden=!choices
 if(choices){
  const prev=$('pick').value
  $('pick').innerHTML=L(['Balanced','Closest sampled','Larger margin score'],['综合','粗筛最接近','偏重机械余量']).map((x,i)=>'<option value="'+i+'" '+(!choices[i]?'disabled':'')+'>'+x+'</option>').join('')
  $('pick').value=prev||'0'
 }
 put('mode',L('ROTATION · ','整周 · ')+(r.n+(r.extra||0))+L(' POSES',' 姿态'))
 $('jump').disabled=r.first===null
 put('instruction',drawMode?L('Draw a closed loop','画一条闭合曲线'):L('Drag the orange crank','拖动橙色曲柄'))
 put('legend',L('Dashed target  /  solid pen path  /  '+(heat?'red = higher ordered error':'red ring = interference'),'虚线目标  /  实线笔迹  /  '+(heat?'红色表示较大误差':'红环表示干涉')))
 put('result',r.ok?L('Full turn sampled','整圈采样通过'):L({angle:'Poor transmission',collision:'Pin collision',closure:'Cannot close'}[r.reason],{angle:'传动角过小',collision:'销轴碰撞',closure:'无法闭合'}[r.reason])+' · '+r.first.toFixed(2)+'°')
 $('result').className='alert'+(r.ok?' ok':'')
 let explanation=variant===0?L('The pen bracket crosses the right ground pin. Try Full turn.','笔架撞到右侧固定销。试试可转整圈版本。'):variant===1?L('The pen offset moves from 88 to 93 mm. Compare the small path error with the added clearance.','笔尖偏移从 88 改到 93 毫米。比较新增的间隙和轨迹误差。'):
 r.ok?(r.fit.rms<=.025&&r.fit.peak<=.075?L('Within both path thresholds.','两项误差均达标。'):L('Approximation only. Path threshold missed.','仅为近似，轨迹误差未达标。')):L('Mechanical screen failed. Adjust the coupler or search again.','机械检查失败。调整连杆或重新搜索。')
 put('why',explanation)
 let vals=[r.fit?percent(r.fit.rms):'—',r.fit?percent(r.fit.peak):'—',r.fit?r.margin.toFixed(2)+' mm':'—',r.fit?r.angle.toFixed(1)+'°':'—']
 $('stats').innerHTML=L(['Path RMS','Worst point','Min. clearance','Min. transmission'],['轨迹均方根','最大误差','最小间隙','最小传动角']).map((v,i)=>'<span>'+v+'<b>'+vals[i]+'</b></span>').join('')
 put('mm',p[2].toFixed(2)+' mm')
 const notes={open:L('Open stroke rejected. Meet the starting point.','拒绝开放曲线，请回到起点。'),bad:L('Invalid input. Use one M L … Z path or a verified M1 export.','输入无效，仅接受一条 M L … Z 路径或校验通过的 M1 文件。'),search:L('Searching 1,200 candidates…','正在搜索 1,200 个候选…'),done:L('1,200 trials · seed 41 · finite budget','1,200 次 · 种子 41 · 有限预算'),cancel:L('Search cancelled.','搜索已取消。'),error:L('Worker failed.','工作线程失败。')}
 put('status',notes[message]||L('Search uses the current target.','搜索基于当前目标。'))
 put('parameters','[g, r, b, c, u, v, ±] = '+p.map(x=>+x.toFixed(4)).join(', ')+' · mm')
 const scores=measured.summary.map(x=>x.passed+'/'+x.trials)
 put('exp',L('Offline trials · random then local, reachable / difficult. ','离线试验 · 随机和局部搜索，各为可达 / 困难。')+scores.join('  ·  ')+L('. Default collision and alternative survived 0 and 200 of 200 simulated ±0.25 mm perturbations.','。默认碰撞与替代方案各做 200 次 ±0.25 毫米模拟扰动，分别通过 0 和 200 次。'))
 put('limits',L('Fitted with translation, rotation, scale, phase and traversal reversal. Layer spacing 6 mm. Exploded offsets are illustrative. Open strokes need endpoint gap ≤ 4% of diagonal and snap explicitly within that tolerance. SVG subset uses uppercase M, repeated L and Z.','允许平移、旋转、缩放、相位及反向。层距 6 毫米，拆解偏移为示意。手绘端点在对角线 4% 内吸合，超出则拒绝。SVG 子集仅限大写 M、重复 L、Z。'))
 put('foot',L('M1  ·  Live geometry in mm. Arrow keys step. Space plays. A sampled turn leaves gaps between checks. Digital geometry only. Assembly, strength and safety unverified.','M1  ·  现场计算，单位毫米。方向键步进，空格播放。离散检查不覆盖采样间隙。仅数字几何，装配、强度与安全性均未验证。'))
 paint()
}
function paint(){
 const W=stage.clientWidth,H=stage.clientHeight,d=Math.min(2,window.devicePixelRatio||1)
 if(stage.width!==Math.floor(W*d)||stage.height!==Math.floor(H*d)){stage.width=W*d;stage.height=H*d}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H)
 ctx.fillStyle='#d0d0bc'
 for(let i=10;i<W;i+=19)for(let j=11;j<H;j+=19)ctx.fillRect(i,j,1.4,1.4)
 function line(pts,color,width,dash=[],closed=false){
  if(!pts.length)return;ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i])
  if(closed)ctx.closePath();ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke()
 }
 function circle(x,y,r,fill,stroke='#1d393a',width=1.5){
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=fill;ctx.fill();ctx.setLineDash([]);ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()
 }
 put('angleText',(theta*DEG).toFixed(1)+'°');$('angle').value=theta*DEG
 if(drawMode){line(stroke,colors[1],3);if(stroke.length)circle(...stroke[0],7,'#fff');return}
 const w=pose(p,theta),extent=trace.concat(overlay,[[0,0],[p[0],0],[-p[1],p[1]],[p[1],-p[1]]])
 for(let i=0;i<72;i++){
  const v=pose(p,i*TAU/72);if(v)extent.push(v[2],v[4])
 }
 const box=bounds(extent),scale=Math.min((W-70)/(box.X-box.x),(H-95)/(box.Y-box.y)),ox=W/2-scale*(box.x+box.X)/2,oy=H/2+10+scale*(box.y+box.Y)/2
 const px=([x,y])=>[ox+scale*x,oy-scale*y]
 screen={ox,oy,scale}
 if(!w){
  ctx.font='bold 16px sans-serif';ctx.fillStyle='#ad3d20';ctx.fillText(L('No assembly at this angle','此角度无法装配'),28,H/2);return
 }
 line(overlay.map(px),'#694c87',5,[4,7],true)
 line(trace.map(px),'#00a590',2.5,[],true)
 if(heat&&auditResult.fit){
  const e=auditResult.fit.errors,pts=resample(trace,N).map(px)
  for(let j=0;j<N;j++)line([pts[j],pts[(j+1)%N]],'hsl('+Math.round(150-150*e[j]/Math.max(...e,.00001))+',70%,40%)',4)
 }
 const pins=w.map(px),wide=Math.max(6,Math.min(15,scale*4))
 circle(ox,oy,scale*p[1],'transparent','#dca08b',1)
 for(let l of [3,2,4,5,1,0]){
  const [j,k]=links[l],off=layers?[0,-14,-28,14,-14,-14][l]:0
  const pts=[j,k].map(i=>[pins[i][0],pins[i][1]+off]);
  if(layers)for(let i=0;i<2;i++)line([pins[[j,k][i]],pts[i]],'#455553',1,[3,3])
  line(pts,'#fffdf6',wide+3);line(pts,colors[l],wide)
 }
 for(let i=0;i<5;i++){
  const [x,y]=pins[i];circle(x,y,i===1?12:8,i===1?'#ef6239':i===4?'#0e5551':'#fffdf6')
  circle(x,y,2,'#132e32')
  ctx.fillStyle='#102529';ctx.font='bold 13px monospace';ctx.fillText(['A','B','C','D','P'][i],x+10,y-12)
 }
 if(clearance(w)<=0){
  let best=Infinity,hit=0;
  for(let i=0;i<4;i++)for(let j of [[3,0],[0,1,4,5],[1,2,4,5],[0,1,2,3,4,5]][i]){
   const [a,b]=links[j];if(i===a||i===b)continue
   let g=distSeg(w[i],w[a],w[b]);if(g<best){best=g;hit=i}
  }
  circle(...pins[hit],20,'#ef492625','#c64320',3)
 }
}
function frame(now){
 if(playing){
  theta=(theta+Math.min(60,now-last)*(slow ? .00032 : .0013))%TAU
  paint()
 }
 last=now;requestAnimationFrame(frame)
}
function start(){
 if(worker){stop();message='cancel';render();return}
 stop();choices=null;message='search'
 const u=URL.createObjectURL(new Blob([workerText],{type:'text/javascript'}))
 worker=new Worker(u);URL.revokeObjectURL(u)
 worker.onerror=()=>{stop();message='error';render()}
 worker.onmessage=e=>{
  const r=e.data.r;stop()
  if(!r){message='error';render();return}
  choices=[r.chosen,r.closest,r.strong];$('pick').value='0'
  p=r.chosen.p;variant=-1;message='done';measure();render()
 }
 worker.postMessage({q,budget:1200,seed:41});render()
}
function target(qNew){
 stop();selection=3;variant=-1;choices=null;q=resample(validateTarget(qNew),512);measure();start()
}
async function loadFile(f){
 if(!f)return
 stop()
 try{
  if(f.size>524288)throw Error('limit')
  const text=await f.text()
  if(text.includes('<metadata id="M1">')||text.trim().startsWith('{')){
   const d=restore(text);p=d.p;q=d.q;selection=3;variant=-1;choices=null;message='';measure()
  }else return target(parseSVG(text))
 }catch(ex){message=ex.message==='open'?'open':'bad'}
 render()
}
$('file').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''}
$('upload').onclick=()=>$('file').click()
$('draw').onclick=()=>{const b=!drawMode;stop();drawMode=b;message='';render()}
$('lang').onclick=()=>{cn=!cn;render()}
$('which').onchange=e=>sampleCase([0,2,3][+e.target.value])
$('reset').onclick=()=>{slow=false;sampleCase(0)}
$('failed').onclick=()=>sampleCase(0);$('safe').onclick=()=>sampleCase(1)
$('search').onclick=start
$('pick').onchange=e=>{p=choices[+e.target.value].p;measure();render()}
$('play').onclick=()=>{playing=!playing;drawMode=false;render()}
$('slow').onclick=()=>{slow=!slow;render()}
$('heat').onclick=()=>{heat=!heat;render()}
$('explode').onclick=()=>{layers=!layers;render()}
$('angle').oninput=e=>{playing=false;theta=+e.target.value/DEG;render()}
$('jump').onclick=()=>{playing=false;theta=auditResult.first/DEG;render()}
$('rod').oninput=e=>{stop();variant=-1;message='';choices=null;p=p.slice();p[2]=+e.target.value;measure();render()}
function point(e){const b=stage.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
stage.onpointerdown=e=>{
 drag=true;playing=false
 if(e.isTrusted)stage.setPointerCapture(e.pointerId)
 if(drawMode)stroke=[]
 stage.onpointermove(e);render()
}
stage.onpointermove=e=>{
 if(!drag)return
 const [x,y]=point(e)
 if(drawMode){if(stroke.length<4096)stroke.push([x,y])}
 else theta=(Math.atan2(screen.oy-y,x-screen.ox)+TAU)%TAU
 paint()
}
stage.onpointercancel=()=>{drag=false;stroke=[];paint()}
stage.onpointerup=e=>{
 if(!drag)return
 stage.onpointermove(e);drag=false
 if(!drawMode)return
 if(stroke.length<5||bounds(stroke).d<16||gap(stroke[0],stroke[stroke.length-1])>.04*bounds(stroke).d){
  message='open';stroke=[];render();return
 }
 stroke.pop();target(stroke.map(([x,y])=>[x,-y]))
}
document.addEventListener('keydown',e=>{
 if(['SELECT','INPUT'].includes(e.target.tagName))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();playing=false;theta=(TAU+theta+(e.key==='ArrowLeft'?-1:1)/DEG)%TAU;render()}
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();$('play').click()}
})
window.addEventListener('resize',paint)
download('sample',JSON.stringify(model(specimens[0],pattern(0))),'application/json','collision.json')
sampleCase(0);requestAnimationFrame(frame)
