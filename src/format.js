function parseSVG(svg){
 if(svg.length>131072)throw Error('limit');
 // Read a single absolute M L ... Z outline as text. Never create DOM nodes.
 const m=svg.match(/^\s*<svg(?:\s+(?:xmlns|viewBox|height|width)="[^"<>]*")*\s*>\s*<path\s+d="([MLZ0-9.,+\s-]+)"\s*\/>\s*<\/svg>\s*$/)
 if(!m)throw Error('svg')
 const t=m[1].replace(/,/g,' ').replace(/([MLZ])/g,' $1 ').trim().split(/\s+/)
 if(t.shift()!=='M'||t.pop()!=='Z')throw Error('open')
 let q=[]
 for(let i=0;i<t.length;){
  if(q.length&&t[i++ ]!=='L')throw Error('svg');
  q.push([Number(t[i++]),-Number(t[i++])])
 }
 return validateTarget(q)
}
function model(p,q){
 if(!Array.isArray(p)||p.length!==7||!p.every(x=>Number.isFinite(x)&&Math.abs(x)<=500)||p.slice(0,4).some(x=>x<1)||Math.abs(p[6])!==1)throw Error('geometry')
 validateTarget(q);
 const a=audit(p,q);
 return {version:'M1',units:'mm',p,q,errors:a.fit?a.fit.errors:null,reason:a.reason}
}
function restore(text){
 if(text.length>524288)throw Error('limit')
 const match=text.match(/<metadata id="M1">([^<]+)<\/metadata>/)
 const d=JSON.parse(match?match[1]:text)
 if(d.version!=='M1'||d.units!=='mm')throw Error('version')
 const rebuilt=model(d.p,d.q)
 if(rebuilt.reason!==d.reason||!Array.isArray(d.errors)&&d.errors!==null||rebuilt.errors===null&&d.errors!==null||rebuilt.errors!==null&&(!d.errors||d.errors.length!==N||d.errors.some((e,i)=>!Number.isFinite(e)||Math.abs(e-rebuilt.errors[i])>1e-8)))throw Error('mismatch')
 return rebuilt
}
function dimensioned(d){
 const p=d.p,[g,r,b,c,u,v,s]=p,w=pose(p,0)||pose(p,Math.PI/2)
 const body=w?links.map(([j,k],i)=>'<line stroke="'+['#b83c23','#1d9572','#417ec3','#474655','#1d9572','#1d9572'][i]+'" stroke-width="3" x1="'+w[j][0]+'" y1="'+(-w[j][1])+'" x2="'+w[k][0]+'" y2="'+(-w[k][1])+'"/>').join(''):''
 const bnd=bounds(w||[[0,0],[100,0]]),width=Math.max(310,bnd.X-bnd.x+40),height=bnd.Y-bnd.y+65;
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'mm" height="'+height+'mm" viewBox="'+[bnd.x-20,-bnd.Y-20,width,height].join(' ')+'"><metadata id="M1">'+JSON.stringify(d)+'</metadata>'+body+'<text font-size="6" x="'+bnd.x+'" y="'+(15-bnd.y)+'">mm · ground '+g+' · crank '+r.toFixed(3)+' · coupler '+b.toFixed(3)+' · rocker '+c.toFixed(3)+'</text><text font-size="6" x="'+bnd.x+'" y="'+(26-bnd.y)+'">pen ('+u.toFixed(3)+', '+v.toFixed(3)+') · branch '+s+' · digital geometry only · '+(d.reason||'sampled')+'</text></svg>'
}
