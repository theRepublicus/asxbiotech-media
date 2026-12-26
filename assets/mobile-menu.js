(() => {
  const menu = document.querySelector('header .mobile-menu');
  if (!menu) return;
  const header=menu.closest('header');
  let anchor=scrollY;
  addEventListener('scroll',()=>{
    const y=Math.max(0,scrollY);
    if(y<60 || menu.open || Math.abs(y-anchor)>12){
      header.classList.toggle('nav-away',y>60 && y>anchor && !menu.open);
      anchor=y;
    }
  },{passive:true});
  header.addEventListener('focusin',()=>header.classList.remove('nav-away'));
  const close = () => { menu.open = false; };
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) || e.target.closest('a')) close();
  });
  document.addEventListener('focusin', e => {
    if (!menu.contains(e.target)) close();
  });
  document.addEventListener('keydown', e => {
    if (menu.open && e.key === 'Escape') {
      close();
      menu.querySelector('summary').focus();
    }
  });
  window.addEventListener('pageshow', close);
  matchMedia('(max-width:1060px)').addEventListener('change', close);
})();

document.querySelectorAll('#chart [data-days] .plot svg').forEach(svg=>{
  const label=p=>p.getAttribute('aria-label')||p.querySelector('title')?.textContent;
  const pts=Array.from(svg.querySelectorAll('circle.point')).filter(label);
  if(!pts.length)return;
  const out=document.createElement('output');
  out.className='close-readout';
  svg.closest('.plot').after(out);
  let index=pts.length-1;
  svg.setAttribute('tabindex','0');
  svg.setAttribute('role','slider');
  svg.setAttribute('aria-valuemin','1');
  svg.setAttribute('aria-valuemax',String(pts.length));
  function show(i){
    pts[index].classList.remove('selected');
    index=Math.min(pts.length-1,Math.max(0,i));
    pts[index].classList.add('selected');
    const value=label(pts[index]);
    out.textContent=value;
    svg.setAttribute('aria-valuenow',String(index+1));
    svg.setAttribute('aria-valuetext',value);
  }
  function inspect(e){
    const matrix=svg.getScreenCTM();
    if(!matrix)return;
    const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()).x;
    const distance=p=>Math.abs(Number(p.getAttribute('cx'))-x);
    show(pts.reduce((best,p,i)=>distance(p)<distance(pts[best])?i:best,0));
  }
  svg.addEventListener('pointerdown',inspect);
  svg.addEventListener('pointermove',inspect);
  svg.addEventListener('keydown',e=>{
    const keys={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:pts.length-1};
    if(Object.hasOwn(keys,e.key)){e.preventDefault();show(keys[e.key]);}
  });
  show(index);
});
