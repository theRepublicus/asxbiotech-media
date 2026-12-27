(()=>{
 const $=id=>document.getElementById(id),mobile=matchMedia('(max-width:850px)'),toc=$('chapters');
 const links=[...toc.querySelectorAll('a')],sections=links.map(l=>$(l.hash.slice(1)));
 function resize(){toc.open=!mobile.matches}
 resize();mobile.addEventListener('change',resize);
 for(const a of links)a.onclick=()=>{if(mobile.matches)toc.open=false};
 const line=document.querySelector('.readline');
 function progress(){
  const last=sections.filter(s=>s.getBoundingClientRect().top<185).pop()||sections[0];
  for(const a of links){if(a.hash==='#'+last.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
  line.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')'
 }
 addEventListener('scroll',progress,{passive:true});progress();
 const buttons=[...document.querySelectorAll('.eras button')],panels=[...document.querySelectorAll('.stages p')];
 function select(i){buttons.forEach((b,k)=>{b.setAttribute('aria-pressed',String(k===i));panels[k].hidden=k!==i})}
 buttons.forEach((b,i)=>b.onclick=()=>select(i));select(0);
 $('responders').oninput=e=>{const n=+e.target.value;$('result').textContent=n+' of 10 would mean a '+n*10+'% response rate.'};
 $('share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('share').textContent='Copied';setTimeout(()=>$('share').textContent='Copy link',2000)}catch{prompt('Copy this link',location.href)}};
 $('shade').onclick=()=>{$('shade').textContent=$('report').classList.toggle('night')?'Light mode':'Dark mode'};
 $('paper').onclick=()=>window.print();
})();