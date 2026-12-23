(() => {
  const past = document.getElementById('decisions')
  const future = document.getElementById('upcoming')
  const tools = past.querySelector('.decision-tools')
  const [search, select, reset, count] = tools.children
  const rows = [...past.querySelectorAll('tbody tr')]
  const text = rows.map(r => (r.dataset.company + ' ' + r.textContent).toLowerCase())
  const nav = [...document.querySelectorAll('.calendar-nav a')]
  tools.hidden = false
  const chart = future.querySelector('.dv')
  if (chart) {
    const mobile = matchMedia('(max-width:740px)')
    const fold = document.createElement('details')
    fold.className = 'quarterView'
    fold.innerHTML = '<summary>Quarterly chart</summary>'
    const resize = () => {
      if (mobile.matches && !fold.isConnected) {
        chart.before(fold)
        fold.append(chart)
      } else if (!mobile.matches && fold.isConnected) fold.replaceWith(chart)
    }
    mobile.addEventListener('change',resize)
    resize()
  }
  nav.forEach((a,i) => a.addEventListener('click', () => {
    a.href = location.pathname + location.search + (i ? '#decisions' : '#upcoming')
  }))
  let issuer = new URLSearchParams(location.search).get('issuer')
  function filter() {
    const term = search.value.trim().toLowerCase()
    let shown = 0
    rows.forEach((r,i) => {
      const match = issuer ? r.querySelector('a').textContent === issuer : text[i].includes(term)
      r.hidden = !match || !!select.value && select.value !== r.dataset.outcome
      if (!r.hidden) shown++
    })
    count.textContent = shown + ' of ' + rows.length
    past.querySelector('.decision-empty').hidden = shown > 0
  }
  function switchView() {
    const historyView = location.hash === '#decisions'
    future.hidden = historyView
    past.hidden = !historyView
    nav.forEach((a,i) => {
      a.setAttribute('aria-current', String(i === Number(historyView)))
      a.href = location.pathname + location.search + (i ? '#decisions' : '#upcoming')
    })
    if (historyView) filter()
  }
  function clearIssuer() {
    issuer = null
    const u = new URL(location.href)
    u.searchParams.delete('issuer')
    history.replaceState(null,'',u)
    switchView()
  }
  search.value = issuer || ''
  search.oninput = clearIssuer
  select.onchange = filter
  reset.onclick = () => {
    search.value = select.value = ''
    clearIssuer()
    search.focus()
  }
  window.addEventListener('hashchange', switchView)
  switchView()
})();

// Native disclosure remains operable on touch screens and without JavaScript.
(() => {
  let active
  function close() {
    if (active) active.open = false
    active = null
  }
  function show(box) {
    if (active !== box) close()
    active = box
    box.open = true
    const tip = box.querySelector('.price-note')
    const rect = box.getBoundingClientRect()
    tip.classList.toggle('above', innerHeight - rect.bottom < tip.offsetHeight + 10 && rect.top > tip.offsetHeight)
  }
  for (const box of document.querySelectorAll('.quote-info')) {
    const button = box.querySelector('summary')
    box.onpointerenter = e => { if (e.pointerType === 'mouse') show(box) }
    box.onpointerleave = e => {
      if (e.pointerType === 'mouse' && active === box && !box.contains(document.activeElement)) close()
    }
    button.onfocus = () => { if (button.matches(':focus-visible')) show(box) }
    box.onfocusout = e => { if (active === box && !box.contains(e.relatedTarget)) close() }
    box.ontoggle = () => { if (box.open) show(box) }
  }
  document.addEventListener('pointerdown', e => { if (active && !active.contains(e.target)) close() })
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && active) close() })
})()
