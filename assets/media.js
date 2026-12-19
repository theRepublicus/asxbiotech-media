const query=new URLSearchParams(location.search), key='asxbiotech-media-saved'
let saved=[]
try {saved=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
const follow=document.querySelector('[data-follow]')
if(follow){
 const code=follow.dataset.follow
 function label(){
   follow.textContent=saved.includes(code)?'★ Watching '+code:'☆ Add to watchlist'
   follow.setAttribute('aria-pressed',saved.includes(code))
 }
 label()
 follow.onclick=()=>{
   saved=saved.includes(code)?saved.filter(x=>x!==code):[...saved,code]
   try{localStorage.setItem(key,JSON.stringify(saved));label()}catch{follow.textContent='Storage unavailable'}
 }
}
const input=document.querySelector('#filter')
if(input){
 const watching=query.has('saved')
 if(watching)document.querySelector('#directory').textContent='My watchlist'
 input.oninput=()=>{
  let count=0
  for(const a of document.querySelectorAll('[data-code]')){
   a.hidden=(watching&&!saved.includes(a.dataset.code))||!a.textContent.toLowerCase().includes(input.value.trim().toLowerCase())
   if(!a.hidden)count++
  }
  document.querySelector('#empty').hidden=count>0
 }
 input.oninput()
 if(query.has('search'))input.focus()
}
const burn=document.querySelector('#burn')
if(burn){
 burn.oninput=()=>{
  document.querySelector('#months').textContent=(Number(burn.dataset.months)*100/burn.value).toFixed(1)+' months'
  document.querySelector('#rate').textContent=burn.value+'% of '+(burn.dataset.period || 'quarterly')+' outflow'
 }
 document.querySelector('#reset').onclick=()=>{burn.value=100;burn.oninput()}
}
for(const btn of document.querySelectorAll('[data-length]')){
 btn.onclick=()=>{
  document.querySelectorAll('[data-days]').forEach(el=>el.hidden=el.dataset.days!==btn.dataset.length)
  document.querySelectorAll('[data-length]').forEach(el=>{el.classList.toggle('on',el===btn);el.setAttribute('aria-pressed',el===btn)})
 }
}

const runway = document.querySelector('#runway')
if (runway) {
  const controls = runway.querySelector('.rw-controls')
  const [search, group, order] = controls.querySelectorAll('input, select')
  const list = runway.querySelector('#rw-list')
  const rows = [...list.children].filter(row => row.dataset.code)
  const other = runway.querySelector('#other-bases')
  const extra = [...other.querySelectorAll('.basis-row')]
  const url = new URL(location.href)
  const fields = {q:search, screen:group, sort:order}
  for (const [key, field] of Object.entries(fields)) {
    if (url.searchParams.has(key)) field.value = url.searchParams.get(key)
    if (field.selectedIndex === -1) field.selectedIndex = 0
  }
  function update() {
    const term = search.value.trim().toLowerCase()
    const key = order.value
    rows.sort(({dataset:a}, {dataset:b}) => {
      if (key === 'code') return a.code.localeCompare(b.code)
      if (key === 'months') return a.months - b.months
      if (key === 'longest') return b.months - a.months
      return b[key] - a[key]
    })
    let count = 0
    for (const row of rows) {
      row.hidden = (group.value !== 'all' && row.dataset.group !== group.value)
        || !row.querySelector('.rw-grid div').textContent.toLowerCase().includes(term)
      list.append(row)
      if (!row.hidden) count++
    }
    list.hidden = count === 0
    runway.querySelector('.rw-head').hidden = list.hidden
    order.disabled = list.hidden
    let shown = 0
    for (const row of extra) {
      row.hidden = !['all','other'].includes(group.value) || !row.firstElementChild.textContent.toLowerCase().includes(term)
      if (!row.hidden) shown++
    }
    other.hidden = shown === 0
    controls.querySelector('output').textContent = count+shown ? (count+shown)+' of '+(rows.length+extra.length) : 'No matches'
    for (const [name, field] of Object.entries(fields)) {
      if (!field.value || field.selectedIndex === 0) url.searchParams.delete(name)
      else url.searchParams.set(name, field.value)
    }
    if (url.href !== location.href) history.replaceState(null, '', url)
  }
  controls.oninput = update
  controls.querySelector('button').onclick = () => {
    search.value = ''
    group.selectedIndex = order.selectedIndex = 0
    update()
  }
  controls.hidden = false
  update()
}

const research = document.querySelector('.research')
if (research) {
  const bar = research.querySelector('.rw-controls')
  const [search, kind, collection] = bar.querySelectorAll('input,select')
  const rows = [...research.querySelectorAll('article')]
  const storage = 'asxbiotech-media-records'
  let marks = new Set()
  try { marks = new Set(JSON.parse(localStorage.getItem(storage) || '[]')) } catch {}
  const terms = rows.map(row => [row.dataset.ticker, row.dataset.name, row.querySelector('h2').textContent,
    row.querySelector('p')?.textContent || ''].join(' ').toLowerCase())
  const more = document.createElement('button')
  more.className = 'more'
  more.textContent = 'Show more'
  research.append(more)
  let limit = 25
  more.onclick = () => { limit += 25; filterRecords() }
  function filterRecords() {
    const term = search.value.trim().toLowerCase()
    let count = 0
    rows.forEach((row,i) => {
      const {ticker, id, kind:category} = row.dataset
      row.hidden = !terms[i].includes(term) || (kind.value && kind.value !== category)
        || (collection.value === 'watch' && !saved.includes(ticker))
        || (collection.value === 'saved' && !marks.has(id))
      if (!row.hidden) {
        count++
        row.hidden = count > limit
      }
    })
    more.hidden = count <= limit
    bar.querySelector('output').textContent = count ? Math.min(count,limit)+' of '+count : 'No matches'
  }
  for (const row of rows) {
    const button = row.querySelector('button')
    const id = row.dataset.id
    function label() {
      button.hidden = false
      button.setAttribute('aria-pressed',marks.has(id))
      button.textContent = marks.has(id) ? '★ Saved' : '☆ Save'
    }
    button.onclick = () => {
      const next = new Set(marks)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      try { localStorage.setItem(storage,JSON.stringify([...next])) }
      catch { button.textContent = 'Storage unavailable'; return }
      marks = next
      label()
      filterRecords()
    }
    label()
  }
  bar.hidden = false
  bar.oninput = () => { limit = 25; filterRecords() }
  bar.querySelector('button').onclick = () => {
    limit = 25
    search.value = kind.value = collection.value = ''
    filterRecords()
  }
  filterRecords()
}

{
  const start = document.querySelector('#stake-start')
  const size = document.querySelector('#stake-size')
  if (start && size) {
    const rows = Array.from(document.querySelectorAll('.share-table tbody tr'))
    const counts = rows.map(row => Number(row.dataset.count))
    const closing = counts.at(-1)
    const percent = n => (100*n).toLocaleString('en-AU',{maximumFractionDigits:6})+'%'
    function showStake() {
      const first = Number(start.value)
      const opening = counts[first]
      const held = size.valueAsNumber
      const maximum = Math.min(...counts.slice(first))
      const valid = Number.isSafeInteger(held) && held>0 && held<=maximum
      size.setAttribute('aria-invalid',String(!valid))
      rows.forEach((row,i) => {
        row.hidden = i<first
        row.cells[2].textContent = valid ? percent(held/counts[i]) : '–'
      })
      const loss = 1-opening/closing
      const growth = closing/opening-1
      document.querySelector('#loss-label').textContent = loss<0 ? 'Ownership gain' : 'Ownership dilution'
      document.querySelector('#share-loss').textContent = (Math.abs(loss)*100).toFixed(2)+'%'
      document.querySelector('#share-growth').textContent = (growth>0?'+':'')+(100*growth).toFixed(2)+'%'
      document.querySelector('#stake-message').textContent = valid
        ? 'Holding '+held.toLocaleString('en-AU')+' shares throughout changes the stake from '+percent(held/opening)+' to '+percent(held/closing)+'.'
        : 'Enter a whole number of shares from 1 to '+maximum.toLocaleString('en-AU')+'.'
    }
    start.addEventListener('change',showStake)
    size.addEventListener('input',showStake)
    showStake()
  }
  const filter = document.querySelector('#investor-filter')
  if (filter) filter.addEventListener('input',()=>{
    let count=0
    document.querySelectorAll('[data-investor]').forEach(row=>{
      row.hidden=!row.dataset.investor.toLowerCase().includes(filter.value.trim().toLowerCase())
      if(!row.hidden) count++
    })
    document.querySelector('#no-holders').hidden=!!count
  })
}

{
  const period = document.querySelector('#rank-end')
  if (period) {
    const query = document.querySelector('#rank-find')
    const view = document.querySelector('#rank-view')
    function updateRanks() {
      for (const section of document.querySelectorAll('#inflation section[data-end]')) {
        section.hidden=section.dataset.end!==period.value
        if(section.hidden) continue
        let count=0
        for (const row of section.querySelectorAll('tbody tr')) {
          const value=Number(row.dataset.growth)
          const match={all:true,up:value>0,down:value<0,saved:saved.includes(row.dataset.t)}
          row.hidden=!match[view.value] || !row.cells[1].textContent.toLowerCase().includes(query.value.trim().toLowerCase())
          if(!row.hidden) count++
        }
        section.querySelector('output').textContent=count+(count===1?' company':' companies')
        section.querySelector('.rank-empty').hidden=count!==0
      }
    }
    const buttons=document.querySelectorAll('.horizons button')
    function horizon(years) {
      const date=period.value.slice(2)
      const options=Array.from(period.options)
      for (const option of options) option.hidden=option.dataset.years!==years
      const available=options.filter(o=>!o.hidden)
      period.value=(available.find(o=>o.value.slice(2)===date) || available.find(o=>o.dataset.default==='1') || available[0]).value
      for (const b of buttons) b.setAttribute('aria-pressed',String(b.dataset.years===years))
      const url=new URL(location.href)
      url.searchParams.set('years',years)
      history.replaceState(null,'',url)
      updateRanks()
    }
    for (const b of buttons) {
      b.disabled=!Array.from(period.options).some(o=>o.dataset.years===b.dataset.years)
      b.onclick=()=>horizon(b.dataset.years)
    }
    const requested=new URLSearchParams(location.search).get('years')
    if (Array.from(buttons).some(b=>!b.disabled&&b.dataset.years===requested)) horizon(requested)
    for(const el of [period,query,view]) el.addEventListener('input',updateRanks)
    updateRanks()
  }
}

const sectorSearch = document.getElementById('sector-search')
if (sectorSearch) {
  const records = [...document.querySelectorAll('.sector-event')]
  function filterDisclosures() {
    const term = sectorSearch.value.toLowerCase().trim()
    for (const row of records) row.hidden = !row.textContent.toLowerCase().includes(term)
    const annual = document.getElementById('annual-issuance')
    const events = records.filter(row => !annual?.contains(row))
    let message = events.filter(row => !row.hidden).length + ' of ' + events.length + ' disclosures'
    if (annual) {
      const matches = annual.querySelectorAll('.sector-event:not([hidden])').length
      annual.hidden = matches === 0
      message += ' · ' + matches + ' annual figures'
    }
    document.getElementById('sector-count').textContent = message
  }
  sectorSearch.addEventListener('input', filterDisclosures)
  filterDisclosures()
}
