self.onmessage=e=>{
 try{
  const {q,seed,budget}=e.data;
  let r=search(q,budget,seed,'local')
  self.postMessage({r})
 }catch(ex){self.postMessage({error:ex.message})}
}
