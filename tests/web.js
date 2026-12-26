(async()=>{
 const checks=[],report={checks,width:innerWidth,ua:navigator.userAgent}
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms)),hit=id=>$(id).click()
 const shot=async k=>{await wait(240);document.title='shot-'+k;await wait(520)}
 function ok(x,k){if(!x)throw Error(k);checks.push(k)}
 const fits=()=>document.documentElement.scrollWidth<=innerWidth
 async function done(){for(let j=0;worker&&j<200;j++)await wait(50);ok(!worker&&message==='done','worker result')}
 try{
  ok(fits()&&document.documentElement.lang==='en','English fits')
  ok(auditResult.reason==='collision'&&clearance(pose(p,theta))<=0,'actual collision')
  const bad=await (await fetch($('sample').href)).text()
  ok(restore(bad).reason==='collision'&&$('sample').download==='collision.json','failure sample')
  await shot('collision')
  hit('safe');ok(auditResult.ok&&auditResult.fit.rms<.025,'alternative')
  hit('play');await wait(250);hit('play');ok(theta>0&&!playing,'play pause')
  hit('heat');hit('slow');hit('explode');ok(layers&&slow&&heat,'layers heat slow')
  const before=theta;document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft'}));ok(theta!==before,'keyboard')
  await shot('clearance')
  for(let id of ['json','svg']){
   const text=await (await fetch($(id).href)).text()
   await loadFile(new File([text],'design.'+id))
   ok(auditResult.ok&&p[5]===93&&selection===3&&message==='','round trip '+id)
  }
  $('rod').value=20;$('rod').dispatchEvent(new Event('input'));ok(auditResult.reason==='closure','impossible length')
  hit('reset');hit('search');hit('search');ok(message==='cancel'&&!worker,'cancel worker')
  $('which').value=2;$('which').dispatchEvent(new Event('change'));hit('search');await done()
  ok(auditResult.fit.rms>.025&&choices.length===3,'challenge miss retained')
  hit('draw')
  function mouse(type,x,y){
   const box=stage.getBoundingClientRect()
   stage.dispatchEvent(new PointerEvent('pointer'+type,{clientX:box.left+x,clientY:box.top+y}))
  }
  mouse('down',50,50);mouse('up',220,70);ok(drawMode&&message==='open','open stroke rejected')
  mouse('down',210,120)
  for(let i=1;i<60;i++)mouse('move',140+70*Math.cos(TAU*i/60),120+60*Math.sin(TAU*i/60))
  mouse('up',210,120);await done()
  ok(selection===3&&auditResult.fit.rms<.025,'hand sketch')
  hit('reset');hit('lang');ok(fits()&&$('result').textContent.includes('碰撞'),'Chinese fits')
  await shot('zh')
  ok([...document.querySelectorAll('button,input,a,select,canvas')].every(e=>e.textContent.trim()||e.getAttribute('aria-label')||e.labels&&e.labels.length),'named controls')
 }catch(e){report.error=e.message+' '+e.stack}
 await fetch('./result',{method:'POST',body:JSON.stringify(report)})
})()
