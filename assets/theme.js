// Resolve the palette before first paint. A blocked storage API only limits persistence.
(() => {
  const key = 'asxb:theme'
  const system = matchMedia('(prefers-color-scheme: dark)')
  const root = document.documentElement
  let preference
  function render() {
    const dark = preference ? preference === 'dark' : system.matches
    root.dataset.theme = dark ? 'dark' : 'light'
    const toggle = document.getElementById('theme-toggle')
    if (!toggle) return
    toggle.setAttribute('aria-pressed', String(dark))
    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
    document.getElementById('theme-reset').hidden = !preference
  }
  function read() {
    try {
      const value = localStorage.getItem(key)
      preference = ['light', 'dark'].includes(value) ? value : null
    } catch {}
    render()
  }
  function set(value) {
    preference = value
    try {
      if (value) localStorage.setItem(key, value)
      else localStorage.removeItem(key)
    } catch {}
    render()
  }
  read()
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme-toggle')
    button.hidden = false
    button.onclick = () => set(root.dataset.theme === 'dark' ? 'light' : 'dark')
    document.getElementById('theme-reset').onclick = () => set(null)
    render()
  })
  system.addEventListener('change', render)
  window.addEventListener('storage', e => { if (!e.key || e.key === key) read() })
  window.addEventListener('pageshow', e => { if (e.persisted) read() })
})()
