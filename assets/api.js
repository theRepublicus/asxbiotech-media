(() => {
  const select = document.getElementById('api-code')
  const link = document.getElementById('api-open')
  const update = () => {
    link.href = 'api/v1/companies/' + select.value + '.json'
    link.textContent = 'Open ' + select.value.toUpperCase() + ' JSON →'
  }
  select.value = 'rac'
  select.addEventListener('change', update)
  window.addEventListener('pageshow', update)
  update()
})()
