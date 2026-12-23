(()=>{
 const board=document.getElementById('leaders'), form=board.querySelector('form'), list=board.querySelector('#grades');
 const rows=[...list.children], {query,scope,order}=form.elements;
 function render(){
  const key=order.value, q=query.value.trim().toLowerCase();
  let count=0;
  const exact=rows.some(x=>x.dataset.ticker.toLowerCase()===q);
  rows.sort((a,b)=>Number(b.dataset[key])-Number(a.dataset[key])||(['e','f','r'].includes(key) ? b.dataset.group-a.dataset.group : 0)||a.dataset.ticker.localeCompare(b.dataset.ticker));
  for(const r of rows){
   const {e,f,r:resilience,scope:group}=r.dataset;
   const any=e>=0||f>=0||resilience>=0;
   const filters={all:true,any,missing:group==='in'&&!any,graded:e>=0,funded:f>=0,resilience:resilience>=0};
   const show=(group===scope.value||filters[scope.value])&&(!exact?r.textContent.toLowerCase().includes(q):r.dataset.ticker.toLowerCase()===q);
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
