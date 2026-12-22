(()=>{
 const board=document.getElementById('leaders'), form=board.querySelector('form'), list=board.querySelector('#grades');
 const rows=[...list.children], {query,scope,order}=form.elements;
 function render(){
  const key=order.value, q=query.value.trim().toLowerCase();
  let count=0;
  rows.sort((a,b)=>Number(b.dataset[key])-Number(a.dataset[key])||(['e','f','r'].includes(key) ? b.dataset.group-a.dataset.group : 0)||a.dataset.ticker.localeCompare(b.dataset.ticker));
  for(const r of rows){
   const show=(scope.value==='all'||r.dataset.scope===scope.value||scope.value==='graded'&&r.dataset.e>=0)&&r.textContent.toLowerCase().includes(q);
   r.hidden=!show;
   if(show)count++;
   list.append(r);
  }
  board.querySelector('output').textContent=count+' of '+rows.length+' companies shown';
 }
 form.addEventListener('input',render);
 form.addEventListener('submit',e=>e.preventDefault());
 form.addEventListener('reset',()=>setTimeout(render,0));
 render();
})();
