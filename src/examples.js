const specimens=[
 [100,23,121,63,133,88,-1],
 [100,23,121,63,133,93,-1],
 [100,47,61,109,5,106,1]
]
function challenge(k){
 return Array.from({length:512},(_,j)=>{
  let t=TAU*j/512,c=Math.cos(t),s=Math.sin(t),r=1+.42*Math.cos(7*t);
  return [[c*r,s*r],[c,Math.sin(3*t)],[c**3,s**3],[Math.sin(2*t),Math.cos(5*t)],[Math.sign(c)*Math.abs(c)**.25,Math.sign(s)*Math.abs(s)**.25]][k]
 })
}
function pattern(i){return i===2?challenge(0):path(specimens[i?2:0],720)}
