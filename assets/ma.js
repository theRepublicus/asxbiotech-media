(() => {
  const root = document.querySelector('#ma-tracker')
  const [query, region, status, year] = ['query','region','status','year'].map(id => root.querySelector('#deal-'+id))
  const rows = Array.from(root.querySelectorAll('details[data-region]'))
  function filter() {
    let visible=0, completed=0
    const needle=query.value.trim().toLowerCase()
    for(const row of rows) {
      const d=row.dataset
      row.hidden=!!((region.value && region.value!==d.region) || (status.value && status.value!==d.status)
        || (year.value && year.value!==d.year) || !row.querySelector('summary').textContent.toLowerCase().includes(needle))
      if (!row.hidden) {
        visible++
        if (d.status==='completed') completed++
      }
    }
    root.querySelector('output').textContent=visible+' of '+rows.length+' deals · '+completed+' completed'
    root.querySelector('#deal-empty').hidden=visible!==0
  }
  for (const field of [query,region,status,year]) field.addEventListener('input',filter)
  root.querySelector('#deal-reset').onclick=()=>{
    query.value=status.value=year.value=''
    region.value='asx'
    filter()
  }
  filter()
})()
