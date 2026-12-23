// Keep search, sorting and source links usable even without this enhancement.
(() => {
  const issuers = JSON.parse(document.getElementById('issuers').textContent)
  const view = document.currentScript.dataset.view
  const node = (tag, text) => {
    const el = document.createElement(tag)
    el.textContent = text
    return el
  }
  function logo(el, code) {
    if (!el || el.querySelector('img') || !issuers[code]?.[1]) return
    const img = new Image(24,24)
    img.className = 'symbol '+issuers[code][1]
    img.alt = ''
    img.loading = 'lazy'
    img.src = 'assets/logos/'+code+'.png'
    el.prepend(img)
    el.classList.add('with-mark')
  }
  document.querySelectorAll('main a[href^="companies/"]').forEach(a=>{
    const code = a.getAttribute('href').split('/')[1].toUpperCase()
    if (a.textContent.trim() === code) logo(a, code)
  })
  document.addEventListener('issuer-links',e=>{
    logo(e.target,e.target.textContent.split(" ")[0])
  })
  document.querySelectorAll('.rt-feature small').forEach(el=>logo(el,el.textContent.split(' ')[0]))
  const panel = node('aside','')
  panel.className = 'evidence-panel'
  panel.id = 'record-evidence'
  panel.hidden = true
  panel.setAttribute('aria-label','Data and sources')
  document.body.append(panel)
  let current, timer, pending, pinned, originY
  function hide() {
    clearTimeout(timer)
    clearTimeout(pending)
    current?.setAttribute('aria-expanded','false')
    current = null
    pinned = false
    panel.hidden = true
  }
  function leave() {
    clearTimeout(pending)
    if (!pinned) timer = setTimeout(hide,180)
  }
  panel.onpointerenter = () => clearTimeout(timer)
  panel.onpointerleave = leave
  document.addEventListener('keydown',e=>{
    if (!current) return
    if (e.key === 'Escape') {
      current.focus({preventScroll:true})
      hide()
    } else if (e.key === 'Tab' && !e.shiftKey && document.activeElement===current) {
      e.preventDefault()
      panel.querySelector('button').focus()
    }
  })
  for (const event of ['pointerdown','focusin']) document.addEventListener(event,e=>{
    if (current && !current.contains(e.target) && !panel.contains(e.target)) hide()
  })
  window.addEventListener('resize',hide)
  window.addEventListener('scroll',()=>{if(current && Math.abs(scrollY-originY)>6) hide()},{passive:true})
  function link(url,label) {
    if (!url) return
    const a = node('a',label+' ↗')
    a.href = url
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    panel.append(a)
  }
  function line(text) {
    if (text?.trim()) panel.append(node('p',text.trim()))
  }
  function copy(el) {
    if (!el) return
    if (el.matches("a")) return link(el.href,el.textContent)
    const clone = el.cloneNode(true)
    clone.querySelectorAll('button,svg,summary').forEach(n=>n.remove())
    clone.querySelectorAll('a').forEach(a=>{
      link(a.href,a.textContent.trim().replace(/\s*↗$/,''))
      a.replaceWith(' ')
    })
    clone.querySelectorAll('li,small,div,p,strong,span,br,h3,b').forEach(n=>n.after(' '))
    line(clone.textContent.replace(/\s+/g,' '))
  }
  function facts(r,code) {
    const d=r.dataset, cells=r.children
    const get=s=>r.querySelector(s)
    const text=el=>el?.textContent.trim() || ''
    if (r.matches('.basis-row')) {
      line(text(cells[1]))
      line(d.figures)
      link(d.source,'Cash flow')
      link(d.balance,'Balance sheet')
    } else if (r.matches('.pricegrid,.basket-line,.rt-row')) {
      line(d.history || 'No matched pair of closes')
      if (r.matches('.basket-line')) {
        line('Base '+text(cells[1])+' · '+text(cells[3])+' day move · '+text(cells[4])+' index points')
        link(cells[2].href,'Price history')
      } else link(d.source,'Price history')
      if (r.matches('.rt-row')) {
        line('Weekly posts '+cells[2].lastChild.textContent)
        line('Health · '+cells[4].lastChild.textContent)
        link('biotech-health/leaderboard/','Health grades')
        if (get('.post-context')) line('Expand Discussion and research for post dates, tags and sources.')
      }
    } else if (r.matches('[data-months]')) {
      line('Cash ÷ quarterly outflow × 3 · '+text(get('strong'))+' of cover')
      line('Outflow change '+text(get('[data-label="Change"]'))+' · Item 8.5 funding '+text(get('[data-label="Item 8.5"]')))
      copy(get('details p'))
      for (const li of r.querySelectorAll('details li')) copy(li)
    } else if (r.matches('[data-growth]')) {
      line(text(r.closest('section').querySelector('.rank-caption b')))
      line(text(cells[2])+' → '+text(cells[3])+' shares')
      line('Annualised '+text(cells[5])+' · Fixed holding dilution '+text(cells[6]))
      link(cells[7].querySelector('a')?.href,'Share count history')
    } else if (r.matches('.sector-event')) {
      line(text(get('small:nth-of-type(2)')))
      copy(cells[1])
      copy(cells[2])
      copy(get('div > a:last-of-type'))
    } else if (r.matches('.boardrow')) {
      r.querySelectorAll('.metric').forEach(m=>line([...m.children].map(text).join(' · ')))
      copy(get('.reason'))
      link(get('.metric a')?.href,'Cash cover')
      link('biotech-health/','Rating methodology')
    } else if (r.matches('.directory-row')) {
      line(d.area)
      link(get('.question')?.href,text(get('.question')))
    } else if (r.matches('[data-region]')) {
      copy(get('summary'))
      copy(get('.deal-detail'))
    } else {
      copy(get('.muted'))
      link(get('h2 a')?.href,text(get('h2')))
      copy(get('p'))
      copy(get('details'))
    }
    if (issuers[code]) link('companies/'+code.toLowerCase()+'/','Company profile')
  }
  function attach(row,host,code,targets) {
    if (!host) return
    const name = issuers[code]?.[0] || row.querySelector('summary b')?.textContent || code
    const button = node('button','')
    button.type = 'button'
    button.className = 'evidence-trigger'
    button.setAttribute('aria-label','Data and sources for '+name)
    button.setAttribute('aria-controls',panel.id)
    button.setAttribute('aria-expanded','false')
    const ticker = host.querySelector(':scope > a[href^="companies/"]')
    if (ticker && !row.matches('.directory-row')) ticker.after(button)
    else if (!row.matches('details')) host.append(button)
    row.classList.add('compact-record')
    function show(anchor) {
      clearTimeout(timer)
      if (current === button) return
      hide()
      originY = scrollY
      current = button
      const close = node('button','×')
      close.setAttribute('aria-label','Close data and sources')
      close.onclick = () => {button.focus({preventScroll:true});hide()}
      panel.replaceChildren(close,node('strong',name))
      facts(row,code)
      button.setAttribute('aria-expanded','true')
      panel.hidden = false
      panel.scrollTop = 0
      const rect = anchor.getBoundingClientRect()
      const top = rect.bottom + 4
      const y = top+panel.offsetHeight < innerHeight ? top : rect.top-panel.offsetHeight-4
      panel.style.top = Math.max(8,Math.min(y,innerHeight-panel.offsetHeight-8))+'px'
      panel.style.left = Math.max(8,Math.min(rect.left,innerWidth-panel.offsetWidth-8))+'px'
    }
    for (const el of [button,...row.querySelectorAll(targets)]) {
      el.onpointerenter = e=>{
        if (e.pointerType!=='mouse' || pinned) return
        clearTimeout(timer)
        clearTimeout(pending)
        pending = setTimeout(()=>show(el),240)
      }
      el.onpointerleave = leave
    }
    if (row.matches('details')) {
      const summary = row.querySelector('summary')
      summary.onfocus = () => {if (summary.matches(':focus-visible')) show(summary)}
      summary.onclick = hide
    }
    button.onfocus = ()=>{if(button.matches(':focus-visible')) show(button)}
    button.onclick = ()=>{
      if (current===button && pinned) return hide()
      show(button)
      pinned = true
    }
  }
  // Replace market row links with a company link before inserting a button.
  for (const a of document.querySelectorAll('a.pricegrid')) {
    const row = document.createElement('div')
    row.className = a.className
    Object.assign(row.dataset,a.dataset)
    const issuer = document.createElement('a')
    issuer.href = a.href
    issuer.append(a.firstElementChild)
    row.append(issuer,...a.childNodes)
    a.replaceWith(row)
  }
  const specs = [
    ['.pricegrid[data-code]',':scope > span',':scope > :is(span,b,svg)'],
    ['.rt-row[data-code]',':scope > div',':scope > div:nth-child(n+3)'],
    ['.basket-line[data-code],.sector-event',':scope > div',':scope > :not(:first-child)'],
    ['#rw-list article[data-months]','.rw-grid div','.rw-grid [data-label]'],
    ['.basis-row',':scope > span',':scope > b'],
    ['tr[data-growth]','td:nth-child(2)','td:nth-child(n+3)'],
    ['#grades .boardrow','.issuer','.metric'],
    ['.directory-row[data-code]',null,'.question'],
    ['.research article[data-id]','h2','.muted,h2'],
    ['details[data-region]',null,'.terms,.outcome']
  ]
  for (const [selector,host,targets] of specs) {
    for (const row of document.querySelectorAll(selector)) {
      const d=row.dataset
      const code=d.code||d.ticker||d.t||row.querySelector('a[href^="companies/"]')?.getAttribute('href').split('/')[1].toUpperCase()
      if (d.region) {
        const label=row.querySelector('summary small')
        const buyer=row.querySelector('.buyer')
        logo(buyer,buyer.textContent.match(/ASX:([A-Z0-9]+)/)?.[1])
        logo(label,label.textContent.match(/^ASX:([A-Z0-9]+)\b/)?.[1])
      }
      attach(row,host?row.querySelector(host):row,code,targets)
    }
  }
  document.body.classList.add('compact-'+view.split('/').pop())
})()
