// Profile figures use the exact input series for each block, including dated snapshots.
(() => {
  const data = JSON.parse(document.getElementById('profile-data').textContent)
  const one = s => document.querySelector(s)
  const all = s => [...document.querySelectorAll(s)]
  const number = n => n.toLocaleString('en-AU',{maximumFractionDigits:8})
  const price = n => n==null ? 'Unavailable' : (n<0?'−A$':'A$') + number(Math.abs(n))
  const date = d => d ? new Date(d+'T00:00:00Z').toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}) : 'Date unavailable'
  const node = (tag,text) => Object.assign(document.createElement(tag),{textContent:text})
  const panel = node('aside','')
  panel.id = 'figure-detail'
  panel.className = 'evidence-panel'
  panel.hidden = true
  panel.setAttribute('aria-label','Data and sources')
  document.body.append(panel)
  let active, pending, leaving, pinned, origin
  function hide() {
    clearTimeout(pending)
    clearTimeout(leaving)
    active?.setAttribute('aria-expanded','false')
    active = null
    pinned = false
    panel.hidden = true
  }
  function show(el,read) {
    clearTimeout(leaving)
    if (active===el) return
    hide()
    const [title,lines,sources] = read()
    const close = node('button','×')
    close.setAttribute('aria-label','Close details')
    close.onclick = dismiss
    panel.replaceChildren(close,node('strong',title))
    for (const text of lines.filter(Boolean)) panel.append(node('p',text))
    for (const [label,href] of sources) {
      if (!href?.startsWith('https://')) continue
      const a = node('a',label+' ↗')
      Object.assign(a,{href,target:'_blank',rel:'noopener noreferrer'})
      panel.append(a)
    }
    active = el
    origin = scrollY
    el.setAttribute('aria-expanded','true')
    panel.hidden = false
    panel.scrollTop = 0
    const r = el.getBoundingClientRect()
    const y = r.bottom+panel.offsetHeight+8 < innerHeight ? r.bottom+4 : r.top-panel.offsetHeight-4
    panel.style.left = Math.max(8,Math.min(innerWidth-panel.offsetWidth-8,r.left))+'px'
    panel.style.top = Math.max(8,Math.min(innerHeight-panel.offsetHeight-8,y))+'px'
  }
  function dismiss() {
    active?.focus({preventScroll:true})
    hide()
  }
  function leave() {
    clearTimeout(pending)
    if (!pinned) leaving=setTimeout(hide,210)
  }
  function bind(el,read) {
    if (!el || ['—','–',''].includes(el.textContent.trim())) return
    el.classList.add('figure')
    el.tabIndex=0
    el.setAttribute('aria-controls',panel.id)
    el.setAttribute('aria-expanded','false')
    el.addEventListener('pointerenter',e=>{
      if (pinned || e.pointerType!=='mouse') return
      clearTimeout(pending)
      pending=setTimeout(()=>show(el,read),180)
    })
    el.addEventListener('pointerleave',leave)
    el.onfocus=()=>{if (el.matches(':focus-visible')) show(el,read)}
    el.onclick=e=>{
      if (el.matches('a')) e.preventDefault()
      if (active===el && pinned) return hide()
      show(el,read)
      pinned=true
    }
    el.onkeydown=e=>{
      if (['Enter',' '].includes(e.key)) {
        e.preventDefault()
        el.click()
      } else if (e.key==='Tab' && !e.shiftKey && active===el) {
        e.preventDefault()
        panel.querySelector('button').focus({preventScroll:true})
      }
    }
  }
  panel.onpointerenter=()=>clearTimeout(leaving)
  panel.onpointerleave=leave
  document.addEventListener('keydown',e=>{if(active && e.key==='Escape') dismiss()})
  for (const event of ['focusin','pointerdown']) document.addEventListener(event,e=>{
    if (active && !active.contains(e.target) && !panel.contains(e.target)) hide()
  })
  window.addEventListener('scroll',()=>{if(active && Math.abs(origin-scrollY)>6) hide()},{passive:true})
  window.addEventListener('resize',hide)
  document.addEventListener('input',hide)
  const q=data.quote
  const quoteDate=date(data.close||q.snapshot)
  const last=data.price??q.last
  const history=['Price history',data.priceSource]
  const quoteSources=q.source ? [['ASX snapshot',q.source]] : [history,['ASX company page',data.asx]]
  const pair=(a,b)=>[date(a[0])+' · '+price(a[1]),date(b[0])+' · '+price(b[1]),
    'Change '+price(b[1]-a[1])+(a[1]>0?' ('+((b[1]/a[1]-1)*100).toFixed(2)+'%)':'')]
  const [prev,end]=data.prices.slice(-2)
  for (const el of all('.quote-strip > div > :is(strong,b)')) bind(el,()=>[
    'Share price',prev && data.close===end[0] && last===end[1] && q.previous===prev[1] ?
      pair(prev,end) : [quoteDate+' · '+price(last),q.previous!=null?'Previous close '+price(q.previous):''], quoteSources])
  for (const dd of all('.profile dd')) {
    if (dd.querySelector('a')) continue
    const label=dd.previousElementSibling.textContent
    const shares=q.shares!=null ? number(Math.round(q.shares*1e6))+' shares' : ''
    const fields={
      'Market cap':[price((data.cap??q.cap)*1e6),shares && last!=null ? price(last)+' × '+shares+' ≈ '+price(last*q.shares*1e6):''],
      'Volume':[q.volume!=null?number(q.volume)+' shares traded':''],
      'Day range':['Low '+price(q.dayLow)+' · High '+price(q.dayHigh)],
      '52-week range':['Low '+price(q.low)+' · High '+price(q.high)],
      'Shares on issue':[shares],
      'Previous close':[q.previous!=null?price(q.previous):''],
      'Open':[q.open!=null?price(q.open):'']
    }
    bind(dd,()=>[label,[quoteDate,...(fields[label]||[dd.textContent])],quoteSources])
  }
  for (const plot of all('#chart [data-days]')) {
    const sample=data.prices.slice(-Number(plot.dataset.days))
    for(const el of plot.querySelectorAll('.period-result > *')) bind(el,()=>['Close change',pair(sample[0],sample.at(-1)),[history]])
    plot.querySelectorAll('circle.point').forEach((el,i)=>{
      el.querySelector('title')?.remove()
      el.setAttribute('aria-label',date(sample[i][0])+' '+price(sample[i][1]))
      bindPoint(el,i,sample)
    })
  }
  function bindPoint(el,i,sample) {
    // SVG points have no visible text. The title supplies the accessible value.
    el.appendChild(document.createElementNS('http://www.w3.org/2000/svg','desc')).textContent=el.getAttribute('aria-label')
    bind(el,()=>['Closing price',i?pair(sample[i-1],sample[i]):[el.getAttribute('aria-label')],[history]])
    el.tabIndex=-1
  }
  const b=data.cashBasis
  if (b) {
    const quarter=data.quarters[0]
    const value=n=>b.currency+' '+number(n)
    const cash=quarter?quarter.cashK*1000:b.cash
    const flow=quarter?-quarter.outflowK*1000:b.operating
    const months=quarter?3:b.months
    const sources=[[quarter?'Appendix 4C':'Cash flow',quarter?.url||b.source],['Balance sheet',b.balanceSource]]
    const inputs=[date(quarter?.period||b.end)+' · '+months+' months','Cash '+value(cash),'Net operating cash flow '+value(flow)]
    for (const el of all('#funds .metrics .stat')) bind(el,()=>['Cash position',inputs,sources])
    bind(one('#funds .cash .stat'),()=>{
      const spend=Number(one('#burn')?.value||100)
      return ['Cash runway',[...inputs,flow<0?'Outflow at '+spend+'% · '+value(-flow*spend/100):'No net operating outflow',
        flow<0?'Cash ÷ adjusted outflow × '+months+' = '+one('#months').textContent:''],sources]
    })
    all('#funds .bars b').forEach((el,i)=>{
      const r=data.quarters[i]
      bind(el,()=>['Quarter ended '+date(r.period),['Cash '+value(r.cashK*1000),'Operating outflow '+value(r.outflowK*1000),'Filed '+date(r.filed)],[['Appendix 4C',r.url]]])
    })
  }
  const counts=all('.share-table [data-count]')
  const shareSource=[['Share count history',data.shares]]
  const count=r=>Number(r.dataset.count)
  const balance=r=>r.cells[0].textContent+' · '+number(count(r))+' shares'
  for (const row of counts) for (const el of [row.cells[1],row.cells[2]]) bind(el,()=>[
    'Shares outstanding',[balance(row),one('#stake-size').getAttribute('aria-invalid')==='true'?'Enter a valid holding':
      number(Number(one('#stake-size').value))+' held ÷ '+number(count(row))+' = '+row.cells[2].textContent],shareSource])
  for(const el of all('.share-stats strong')) bind(el,()=>{
    const start=counts[Number(one('#stake-start').value)], finish=counts.at(-1)
    const growth=el.id==='share-growth'
    return [growth?'Share count change':one('#loss-label').textContent,[balance(start),balance(finish),
      (growth?'Closing ÷ opening − 1':count(start)>count(finish)?'Opening ÷ closing − 1':'1 − opening ÷ closing')+' = '+el.textContent],shareSource]
  })
  for (const row of all('.holder-change')) {
    const source=row.querySelector('a')
    const el=row.querySelector('.stake-change')
    bind(el,()=>[row.dataset.investor,[row.querySelector('small').firstChild.textContent.split(' ·')[0],el.textContent,'pp = percentage points'],[[source.textContent.replace(' ↗',''),source.href]]])
  }
  for (const a of all('.stake-row a')) bind(a,()=>[a.previousElementSibling.textContent,[a.closest('details').querySelector('summary').textContent,a.textContent.replace(' ↗','')],[['Register disclosure',a.href]]])
  all('#results tbody tr').forEach((row,i)=>{
    const r=data.years.at(-1-i)
    for (const [j,key] of ['revenue','profit'].entries()) bind(row.cells[j+1],()=>[
      r.y+' · '+(j?'Net result':'Revenue'),[data.currency+' '+number(r[key]*1e6),number(r[key])+' million'],[['Annual results',r.src]]])
  })
  one('.profile').classList.add('with-evidence')
})()
