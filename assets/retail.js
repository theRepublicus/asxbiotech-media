(() => {
  const controls = document.querySelector('.rt-controls');
  const rows = Array.from(document.querySelectorAll('.rt-row[data-tagged]'));
  const search = controls.querySelector('[type=search]');
  const tagged = controls.querySelector('[type=checkbox]');
  function filter() {
    const term = search.value.trim().toLowerCase();
    let shown = 0;
    for (const row of rows) {
      row.hidden = (tagged.checked && row.dataset.tagged === '0') ||
        !row.firstElementChild.textContent.toLowerCase().includes(term);
      if (!row.hidden) shown++;
    }
    controls.querySelector('output').textContent = shown + ' of ' + rows.length;
  }
  controls.hidden = false;
  controls.addEventListener('input', filter);
  filter();
})();
