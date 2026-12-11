const controls = document.querySelector('#alat-cari');
const list = document.querySelector('#hasil');
const cards = Array.from(list.querySelectorAll('[data-model]'));
const search = document.querySelector('#cari');
const category = document.querySelector('#kategori');
const sort = document.querySelector('#urutan');
const empty = document.querySelector('#hasil-kosong');
const count = document.querySelector('#jumlah-hasil');
const params = new URLSearchParams(location.search);
const collator = new Intl.Collator('id', { numeric: true, sensitivity: 'base' });
const normalize = (value) => value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');

function update(writeUrl = true) {
  const term = normalize(search.value);
  const words = search.value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const ordered = cards.slice();
  if (sort.value) {
    ordered.sort((a, b) => collator.compare(a.dataset.model, b.dataset.model) * (sort.value === 'za' ? -1 : 1));
  }
  let matches = 0;
  for (const card of ordered) {
    const searchable = normalize(card.dataset.search);
    const matchesSearch = searchable.includes(term) || words.every((word) => searchable.includes(word));
    card.hidden = !matchesSearch || Boolean(category.value && category.value !== card.dataset.category);
    if (!card.hidden) matches++;
    list.append(card);
  }
  count.textContent = matches + ' model' + (term || category.value ? ' ditemukan' : '');
  empty.hidden = matches > 0;
  if (writeUrl) {
    const url = new URL(location.href);
    for (const [key, value] of [['q', search.value], ['kategori', category.value], ['urut', sort.value]]) {
      if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    }
    history.replaceState(null, '', url);
  }
}

search.value = params.get('q') || '';
category.value = params.get('kategori') || '';
sort.value = params.get('urut') || '';
if (category.selectedIndex < 0) category.selectedIndex = 0;
if (sort.selectedIndex < 0) sort.selectedIndex = 0;
search.addEventListener('input', () => update());
category.addEventListener('change', () => update());
sort.addEventListener('change', () => update());
document.querySelectorAll('[data-reset]').forEach((button) => button.addEventListener('click', () => {
  search.value = ''; category.value = ''; sort.value = '';
  update();
  search.focus();
}));
controls.hidden = false;
update(false);
