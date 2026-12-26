(()=>{
const $=id=>document.getElementById(id), data=JSON.parse($('pulse-data').textContent);
const day=86400000, now=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Australia/Sydney'}), date=i=>new Date(Date.parse(now())-day*i).toISOString().slice(0,10);
const el=(tag,txt,parent)=>{const x=document.createElement(tag);x.textContent=txt;parent.append(x);return x};
let n=30,limit=15;
const names=['Buy','Hold','Sell','Bullish','Bearish','Discussion'], counts=rows=>names.map(k=>rows.filter(r=>r[3]===k).length);
for(const i of [1,7,30,90,180,365]){
 const b=el('button',i===1?'Today':i===365?'1Y':i+'d',$('windows')); b.dataset.n=i;
 b.onclick=()=>{n=i;limit=15;render()};
}
function chart(t,rows,box){
 const bars=data.prices[t].filter(([d])=>d>=date(n-1)&&d<=date(0));
 if(bars.length<2){el('p','Too few closes to draw a price trend.',box);return}
 const prices=bars.map(r=>r[1]),lo=Math.min(...prices),hi=Math.max(...prices);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 620 152');svg.setAttribute('aria-hidden','true');
 const x=d=>65+530*(Date.parse(d)-Date.parse(date(n-1)))/day/(n-1);
 const y=p=>hi===lo?51:89-72*(p-lo)/(hi-lo);
 function draw(tag,a,txt=''){const z=document.createElementNS(svg.namespaceURI,tag);for(const k in a)z.setAttribute(k,a[k]);z.textContent=txt;svg.append(z)}
 draw('polyline',{points:bars.map(([d,p])=>x(d)+','+y(p)).join(' '),fill:'none',stroke:'#3878ed','stroke-width':3});
 for(const p of new Set([lo,hi]))draw('text',{x:0,y:y(p)+5,fill:'currentColor'},'$'+Number(p.toPrecision(4)));
 for(const d of new Set(rows.map(r=>r[2]))){
 const c=counts(rows.filter(r=>r[2]===d));let h=123;
 c.forEach((v,i)=>{if(v){const height=23*v/Math.max(1,...Array.from(new Set(rows.map(r=>r[2])),a=>rows.filter(r=>r[2]===a).length));h-=height;draw('rect',{x:x(d)-2,y:h,width:4,height,fill:['#06845b','#94702e','#c13d50','#06845b','#c13d50','#65728a'][i]})}})
 }
 draw('text',{x:65,y:147,fill:'currentColor'},date(n-1));draw('text',{x:595,y:147,'text-anchor':'end',fill:'currentColor'},date(0));
 el('p','ASX close · A$'+prices[0]+' ('+bars[0][0]+') to A$'+prices.at(-1)+' ('+bars.at(-1)[0]+'). Bars show daily posts below the price line.',box);box.append(svg)
}
function signals(rows,bars,n,cut,today){
 const rated=rows.filter(r=>r[3]!=='Discussion');
 const sources=new Set(rated.map(r=>r[5])).size;
 const age=rated.length?(Date.parse(today)-Date.parse(rated[0][2]))/86400000:Infinity;
 const quality=!rated.length?'Unrated':rated.length>=10&&sources>=3&&age<=7?'High':rated.length>=4&&sources>=2&&age<=30?'Moderate':'Low';
 const score=arr=>arr.length<2?null:100*arr.reduce((s,r)=>s+(['Buy','Bullish'].includes(r[3])?1:['Sell','Bearish'].includes(r[3])?-1:0),0)/arr.length;
 const first=score(rated.filter(r=>r[2]<cut)),last=score(rated.filter(r=>r[2]>=cut));
 const change=n<7||first===null||last===null?null:Math.round(last-first);
 const move=bars.length>=2&&bars[0][0]<cut&&bars.at(-1)[0]>=cut?100*(bars.at(-1)[1]/bars[0][1]-1):null;
 const divergence=change!==null&&move!==null&&Math.abs(change)>=20&&Math.abs(move)>=2&&change*move<0;
 return {quality,change,move,divergence,detail:rated.length+' classified · '+sources+' sources · Latest label '+(rated[0]?.[2]||'—')};
}
function dashboard(groups,a,z){
 const root=$('board');root.replaceChildren();
 if($('source').value==='Aussie Stock Forums'){
  el('p','Selected archive threads only. Rankings are disabled because coverage varies by ticker.',root);return
 }
 const active=groups.filter(g=>g.rows.length);
 for(const g of active)g.metric=signals(g.rows,data.prices[g.t].filter(r=>r[0]>=a&&r[0]<=z),n,date(Math.floor(n/2)-1),z);
 const signed=v=>(v>0?'+':'')+v;
 const momentum=g=>signed(g.metric.change)+' pp';
 const options=[
 ['Most discussed',active,g=>g.rows.length+(g.rows.length===1?' post':' posts'),'No sampled posts. Try a longer period.'],
 ['Unusual volume',active.filter(g=>n<=180&&g.prior>=1&&g.rows.length>=3&&g.rows.length>=2*g.prior).sort((a,b)=>b.delta-a.delta),g=>g.prior+' → '+g.rows.length+' posts',n>180?'A previous year is unavailable. Select 180 days or less.':'No company has three or more posts and twice its previous nonzero count.'],
 ['Improving',active.filter(g=>g.metric.change>0).sort((a,b)=>b.metric.change-a.metric.change),momentum,'No qualifying increase. Each half needs at least two classified posts.'],
 ['Deteriorating',active.filter(g=>g.metric.change<0).sort((a,b)=>a.metric.change-b.metric.change),momentum,'No qualifying decrease. Each half needs at least two classified posts.'],
 ['Divergence',active.filter(g=>g.metric.divergence).sort((a,b)=>Math.abs(b.metric.change)-Math.abs(a.metric.change)),g=>momentum(g)+' · price '+signed(+g.metric.move.toFixed(1))+'%','No qualifying divergence. See the signal thresholds below.']
 ];
 const nav=el('div','',root),list=el('div','',root);
 nav.className='rankNav';list.setAttribute('aria-live','polite');
 function show(i){
  rank=i;list.replaceChildren();
  Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  const [,items,value,empty]=options[i];
  if(!items.length)el('p',empty,list);
  for(const g of items.slice(0,5)){
   const b=el('button','',list);b.className='rankRow';
   el('b',g.t,b);el('span',data.names[g.t],b);el('strong',value(g)+' ›',b);
   b.onclick=()=>{$('lookup').value=g.t;render();const target=Array.from($('results').querySelectorAll('details')).find(d=>d.querySelector('b').textContent===g.t);target.open=true;target.querySelector('summary').focus();target.scrollIntoView({block:'center'})};
  }
 }
 options.forEach(([name],i)=>el('button',name,nav).onclick=()=>show(i));show(rank);
 const notes=data.notes.filter(([t,ids])=>ids.every(id=>active.find(g=>g.t===t)?.rows.some(r=>r[0]===id)));
 if(notes.length){
  const section=el('details','',root);el('summary','AI research notes · '+notes.length+' companies',section);
  for(const [t,ids,body] of notes){
   const p=el('p','',section);el('b',t+'  ',p);p.append(body+' ');
   for(const id of ids){
    const r=active.find(g=>g.t===t).rows.find(r=>r[0]===id);
    const link=el('a',r[5]+' · '+r[2]+' ↗',p);link.href=r[4];link.target='_blank';link.rel='noreferrer';
   }
  }
 }
}
let rank=0;
function render(){
 const all=[...data.tags.map(r=>[...r,'HotCopper']),...data.posts].filter(r=>data.names[r[1]]&&(!$('source').value?r[5]!=='Aussie Stock Forums':r[5]===$('source').value)).sort((a,b)=>b[2].localeCompare(a[2]));
 const sources=Object.entries(data.sources);
 $('health').textContent='Public feeds checked '+(data.scan?new Date(data.scan).toLocaleString('en-AU',{timeZone:'Australia/Sydney'})+' Sydney':'—')+' · Successful checks '+sources.map(([s,list])=>s+' '+list.length+'/'+Object.keys(data.names).length).join(' · ');
 const a=date(n-1),z=date(0),prev=date(2*n-1),cur=all.filter(r=>r[2]>=a&&r[2]<=z),old=all.filter(r=>r[2]>=prev&&r[2]<a);
 const groups=Object.keys(data.names).map(t=>{const rows=cur.filter(r=>r[1]===t),prior=old.filter(r=>r[1]===t).length;return {t,rows,prior,delta:rows.length-prior}}).sort((a,b)=>b.rows.length-a.rows.length||a.t.localeCompare(b.t));
 for(const b of $('windows').children)b.setAttribute('aria-pressed',String(Number(b.dataset.n)===n));
 const latest=all[0]?.[2];
 $('delay').textContent=(!data.checked||Date.now()-Date.parse(data.checked)>3*3600000||!data.scan||Date.now()-Date.parse(data.scan)>10800000?'Source check overdue. ':'')+(sources.some(([,list])=>list.length<Object.keys(data.names).length)?'Some checks failed. Retaining prior posts. ':'')+(!latest||latest<date(1)?'Recent coverage is incomplete. Newer posts may be missing.':'');
 $('brief').textContent=cur.length?cur.length+' sampled posts across '+new Set(cur.map(r=>r[1])).size+' companies · '+a+' to '+z:'No sampled posts in this window. Try a longer period.';
 $('totals').replaceChildren();counts(cur).forEach((v,i)=>el('strong',v+' '+names[i],$('totals')));
 dashboard(groups,a,z);
 const q=$('lookup').value.trim().toUpperCase(),out=$('results');out.replaceChildren();
 const matches=groups.filter(g=>(!$('only').checked||g.rows.length)&&(g.t+' '+data.names[g.t]).toUpperCase().includes(q));
 for(const {t,rows,prior} of matches.slice(0,limit)){
 const m=signals(rows,data.prices[t].filter(r=>r[0]>=a&&r[0]<=z),n,date(Math.floor(n/2)-1),z);
 const box=el('details','',out),head=el('summary','',box);
 el('b',t,head);el('span',data.names[t],head);
 el('small',rows.length?counts(rows).map((v,i)=>v?v+' '+names[i]:'').filter(Boolean).join(' · '):'No sample',head);
 if(rows.length){
 const label=el('span',m.quality==='Unrated'?'Discussion only':m.quality+' confidence'+(m.change===null?'':' · Momentum '+(m.change>0?'+':'')+m.change+' pp')+(m.divergence?' · Price divergence':''),head);
 label.style.gridColumn='2 / -1';
 }
 box.ontoggle=()=>{if(!box.open||box.children.length>1)return;
 el('p',m.detail,box);
 el('p',(m.change===null?'Insufficient labels to compare halves':'Sentiment change '+m.change+' percentage points')+' · '+(m.move===null?'Price comparison unavailable':'Price '+m.move.toFixed(1)+'%'),box);
 if(n<=180)el('p','Previous period · '+prior+' sampled posts. Current period · '+rows.length+'.',box);const missing=sources.filter(([,list])=>!list.includes(t)).map(([s])=>s);
 if(missing.length)el('p','Check unavailable · '+missing.join(', '),box);
 chart(t,rows,box);
 for(const r of rows){const l=el('a',r[2]+' · '+r[3]+' · '+r[5]+' ↗',box);l.href=r[4];l.rel='noreferrer';l.target='_blank'}
 }
 }
 if(!matches.length)el('p','No matches. Clear the search or change the period.',out);
 if(matches.length>limit)el('button','Show more companies',out).onclick=()=>{limit+=25;render()}
}
$('source').onchange=$('lookup').oninput=$('only').onchange=()=>{limit=15;render()};render();
})();