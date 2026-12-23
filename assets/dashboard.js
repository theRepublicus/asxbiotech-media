// The same rows feed charts and tables. Keep pagination separate from filtering.
(() => {
  const view = document.currentScript.dataset.view
  const one = s => document.querySelector(s)
  const all = s => Array.from(document.querySelectorAll(s))
  const market = one('[data-market]')?.dataset.market
  let dimension = view === 'biotech-health/leaderboard' ? 'grade' : ''
  const grades = {
    m:['Early or unclear','Human study','Late or regulatory','Commercial'],
    p:['No profitable years','One profitable year','Two profitable years'],
    b:['','One identified','Two or more']
  }
  const grade = d => dimension === 'grade' ? 'Grade '+d.grade
    : grades[dimension] ? d[dimension+'s']+'/5'+' · '+grades[dimension][d[dimension]]
    : d.scope === 'out' ? 'Outside model' : d.scope !== 'in' ? 'Scope pending'
    : dimension ? (d[dimension] < 0 ? 'Unrated' : dimension.toUpperCase()+d[dimension])
    : [d.e,d.f,d.r].some(v => Number(v) >= 0) ? 'At least one grade' : 'Awaiting evidence'
  const move = d => !Number.isFinite(Number(d.move)) || (market && market !== d.close)
    ? 'No matched move' : d.move > 0 ? 'Up' : d.move < 0 ? 'Down' : 'Unchanged'
  const quarter = d => d.kind.slice(0,4) + ' Q' + Math.ceil(Number(d.kind.slice(5,7))/3)
  const kind = d => d.kind
  const records = ['.no-records', '.research article[data-match]']
  const disclosures = ['#sector-count','.sector-event[data-code]']
  const charts = {
    'companies': ['.directory-row.labels','.directory-row[data-code]','Research areas','companies', d => d.area],
    'market-data': ['.pricegrid','.pricegrid[data-code]','Daily price moves · '+market,'companies',move],
    'biotech-index': ['.basket-scroll','.basket-line[data-code]','Direction of contribution','members',move],
    'cash-runway': ['.rw-head','#runway article[data-months]','Quarterly cash cover','companies',
      d => d.group === 'review' ? 'Review flagged' : d.months < 6 ? 'Under 6 months' :
        d.months < 12 ? '6 to <12 months' : d.months < 24 ? '12 to <24 months' : '24+ months'],
    'share-inflation': ['.rank-controls','section[data-end]:not([hidden]) [data-growth]','Change in shares outstanding','companies',
      d => d.growth < 0 ? 'Fell' : Number(d.growth) === 0 ? 'Unchanged' : d.growth < .25 ? 'Up under 25%' :
        d.growth < 1 ? 'Up 25 to <100%' : 'Doubled or more'],
    'clinical-calendar': [...records,'Target windows by closing quarter','events',quarter],
    'filings': [...records,'Filings by category','filings',kind],
    'guidance-tracker': [...records,'Guidance by method','records',kind],
    'investor-theses': [...records,'Thesis assessments','theses',kind],
    'capital-raises': [...disclosures,'Financing disclosures by type','disclosures',kind],
    'clinical-trial-results': [...disclosures,'Results by reporting year','disclosures',kind],
    'ma-tracker': ['.deal-list','details[data-region]','Reported deal outcomes','deals',d => d.status],
    'biotech-health/leaderboard': ['.boardrow.head','#grades .boardrow','Grades by measure','companies',grade],
    'retail-sentiment': ['.rt-head','.rt-row[data-tagged]','Selected forum tags','posts',d => d.tags.split(',').filter(Boolean)]
  }
  if (!charts[view]) return
  const [anchor, selector, title, unit, category] = charts[view]
  const target = one(anchor)
  if (!target) return
  const panel = document.createElement('div')
  panel.className = 'dv'
  panel.setAttribute('role','group')
  panel.setAttribute('aria-label',title)
  panel.innerHTML = `<div class="dv-heading"><strong></strong><button type="button" class="dv-switch" aria-pressed="false">Show %</button></div>
    <div class="dv-layout"><div class="dv-total"><svg aria-hidden="true" viewBox="0 0 120 120"></svg><div><b></b><span></span></div></div>
    <div class="dv-bars"></div></div><div class="dv-detail" hidden></div>
    <div class="dv-foot"><span></span><img alt="" width="86" height="21" src="assets/asxbiotech-wordmark-black.png"></div>`
  if (['share-inflation','capital-raises','clinical-trial-results'].includes(view)) target.after(panel)
  else target.before(panel)
  const find = s => panel.querySelector(s)
  find('.dv-heading strong').textContent = title
  const toggle = find('.dv-switch')
  const bars = find('.dv-bars')
  const detail = find('.dv-detail')
  const svg = find('svg')
  if (view === 'biotech-health/leaderboard') {
    const choices = document.createElement('div')
    choices.className = 'dv-modes'
    find('.dv-heading').after(choices)
    for (const [key, label] of Object.entries({grade:'Overall grade', m:'Milestone', p:'Profit history', b:'Breadth', e:'Clinical evidence', f:'Funding', r:'Resilience'})) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = label
      button.setAttribute('aria-pressed',String(key === dimension))
      button.onclick = () => {
        dimension = key
        for (const option of choices.children) option.setAttribute('aria-pressed',String(option === button))
        render()
      }
      choices.append(button)
    }
  }
  const palette = ['#225ce1','#098478','#754cc7','#c46512','#b23765','#60718e']
  const fixed = {completed:'#098478',failed:'#bd345a',pending:'#b55c0c',
    'at risk':'#b55c0c',intact:'#098478','played out':'#754cc7',
    'Unrated':'#b55c0c','No sample':'#64758a','Up':'#098478','Down':'#bd345a','Unchanged':'#64758a','No matched move':'#a3aec1',
    'Review flagged':'#754cc7','Under 6 months':'#bd345a','6 to <12 months':'#c46512',
    '12 to <24 months':'#225ce1','24+ months':'#098478','Buy':'#098478','Hold':'#225ce1','Sell':'#bd345a',
    'Outside model':'#64758a','Scope pending':'#754cc7','At least one grade':'#225ce1','Awaiting evidence':'#c46512'}
  const order = {
    'share-inflation':['Fell','Unchanged','Up under 25%','Up 25 to <100%','Doubled or more'],
    'cash-runway':['Under 6 months','6 to <12 months','12 to <24 months','24+ months','Review flagged'],
    'retail-sentiment':['Buy','Hold','Sell']
  }[view]
  const timeline = ['clinical-calendar','clinical-trial-results'].includes(view)
  if (timeline) panel.classList.add('dv-time')
  let percent = false
  const element = (name,text) => {
    const node = document.createElement(name)
    node.textContent = text
    return node
  }
  function expand(button, group, rows) {
    const opening = button.getAttribute('aria-expanded') !== 'true'
    for (const bar of bars.children) bar.setAttribute('aria-expanded',String(bar === button && opening))
    detail.hidden = !opening
    detail.replaceChildren()
    if (!opening) return
    const links = new Map()
    for (const row of rows) {
      const d = row.dataset
      const code = d.code || d.ticker || d.t
      const name = code || row.querySelector('summary b')?.textContent
      const href = code ? 'companies/'+code.toLowerCase()+'/' : location.pathname+'#'+row.id
      if (!links.has(href)) links.set(href, [name,0])
      links.get(href)[1]++
    }
    detail.append(element('strong',group+' · '+rows.length+' '+unit))
    for (const [href,[name,count]] of links) {
      const link = element('a', name+(count > 1 ? ' × '+count : ''))
      link.href = href
      if (!href.startsWith('companies/')) link.onclick = () => {document.getElementById(href.split('#')[1]).open = true}
      detail.append(link)
      link.dispatchEvent(new Event("issuer-links",{bubbles:true}))
    }
  }
  function render() {
    const groups = new Map()
    let total = 0
    for (const row of all(selector)) {
      if (row.hidden && !row.hasAttribute('data-match')) continue
      for (const key of [].concat(category(row.dataset))) {
        const label = key || 'Unclassified'
        if (!groups.has(label)) groups.set(label,[])
        groups.get(label).push(row)
        total++
      }
    }
    panel.hidden = !total
    if (view === 'retail-sentiment') {
      // Keep the static historical totals as a no-script fallback.
      const stats = one('.rt-stat')?.parentElement
      if (stats && !stats.hidden) stats.hidden = true
      if (!total && one('.rt-row[data-tagged]:not([hidden])')) {
        panel.hidden = false
        panel.classList.add('dv-empty')
        find('.dv-foot span').textContent = 'No tagged posts in this selection.'
        detail.hidden = true
        return
      }
      panel.classList.remove('dv-empty')
    }
    if (!total) return
    const entries = Array.from(groups)
    entries.sort(([a,x],[b,y]) => dimension==='grade' ? a.localeCompare(b) : grades[dimension] ? Number(b[0])-Number(a[0]) : order ? order.indexOf(a)-order.indexOf(b) : timeline ? a.localeCompare(b) : y.length-x.length)
    if (entries.length > 6) entries.push([timeline ? 'Later' : 'Remaining categories',entries.splice(5).flatMap(pair=>pair[1])])
    bars.replaceChildren()
    svg.replaceChildren()
    detail.hidden = true
    detail.replaceChildren()
    find('.dv-total b').textContent = total.toLocaleString('en-AU')
    find('.dv-total span').textContent = unit
    find('.dv-foot span').textContent = 'Select a bar to explore '+(view==='ma-tracker'?'deals':'companies')+'.'
    const max = Math.max(...entries.map(([,rows])=>rows.length))
    let offset = 0
    entries.forEach(([label,rows],i) => {
      const share = rows.length/total*100
      const color = dimension==='grade' ? ['#007550','#225ce1','#6941b8','#a45700','#ac3348']['ABCDE'.indexOf(label.slice(-1))] :
        grades[dimension] ? ['','#ac3348','#a45700','#6941b8','#225ce1','#007550'][Number(label[0])] :
        Object.hasOwn(fixed,label) ? fixed[label] : timeline ? '#225ce1' :
        dimension ? ['#225ce1','#098478','#9745b4','#ce4270'][Number(label[1])] || '#225ce1' :
        palette[order ? order.indexOf(label) : i]
      const circle = document.createElementNS(svg.namespaceURI,'circle')
      const gap = entries.length===1 ? 0 : Math.min(.6,share*.09)
      for (const [attr,value] of Object.entries({cx:60,cy:60,r:51,fill:'none',stroke:color,'stroke-width':13,
          pathLength:100,'stroke-dasharray':(share-gap)+' 100','stroke-dashoffset':-offset,transform:'rotate(-90 60 60)'})) circle.setAttribute(attr,value)
      svg.append(circle)
      offset += share
      const bar = element('button','')
      bar.type = 'button'
      bar.setAttribute('aria-expanded','false')
      bar.style.setProperty('--tone',color)
      const track = element('span','')
      track.className = 'dv-track'
      const fill = element('span','')
      if (timeline) {
        fill.style.height = rows.length/max*100+'%'
        if (rows.length === max) bar.style.setProperty('--tone','#087d72')
      } else fill.style.width = share+'%'
      track.append(fill)
      bar.append(element('span',label),track,element('b',percent ? (share<.05?'<0.1':share.toFixed(1))+'%' : rows.length.toLocaleString('en-AU')))
      bar.onclick = () => expand(bar,label,rows)
      bars.append(bar)
    })
  }
  toggle.onclick = () => {
    percent = !percent
    toggle.setAttribute('aria-pressed',String(percent))
    toggle.textContent = percent ? 'Show counts' : 'Show %'
    render()
  }
  // A single update after filtering, sorting or changing the active period.
  const observer = new MutationObserver(changes => {
    if (changes.some(c=>!panel.contains(c.target) && c.target.matches(
      '[data-code],[data-match],article[data-id],section[data-end],[data-growth],[data-region],.boardrow'
    ))) render()
  })
  observer.observe(one('main'), {subtree:true, attributes:true, attributeFilter:['hidden','data-match']})
  render()
})()
