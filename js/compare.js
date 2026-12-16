const panel = document.querySelector('#pembanding');
const products = JSON.parse(panel.dataset.items);
const category = document.querySelector('#pilih-kategori');
const slots = Array.from(panel.querySelectorAll('[data-slot]'));
const status = document.querySelector('#status-banding');
const result = document.querySelector('#tabel-banding');
const params = new URLSearchParams(location.search);
if (Array.from(category.options).some((o) => o.value === params.get('kategori'))) category.value = params.get('kategori');
const models = () => products.filter((p) => p.category === category.value);
let choices = ['', '', ''];
const fromLink = params.getAll('model').filter((slug) => models().some((p) => p.slug === slug));
if (fromLink.length) [...new Set(fromLink)].slice(0,3).forEach((slug,i) => choices[i] = slug);
else if (!params.has('model')) setDefault();

function setDefault() {
  const list = models();
  choices = [list[0]?.slug || '', list.length>1 ? list.at(-1).slug : '', ''];
}

function cell(row, tag, label, scope) {
  const node = document.createElement(tag);
  node.textContent = label;
  if (scope) node.scope = scope;
  row.append(node);
  return node;
}

function renderTable(selected) {
  result.replaceChildren();
  if (selected.length < 2) return;
  const region = document.createElement('div');
  region.className = 'table-scroll';
  region.tabIndex = 0;
  region.setAttribute('role','region');
  region.setAttribute('aria-label','Tabel perbandingan spesifikasi');
  const table = document.createElement('table');
  table.createCaption().textContent = 'Spesifikasi ' + category.selectedOptions[0].textContent.toLowerCase();
  const header = table.createTHead().insertRow();
  cell(header,'th','Spesifikasi','col');
  for (const model of selected) {
    const link = document.createElement('a');
    link.textContent = model.model;
    link.href = '/MiyakoStoreKarimun/produk/' + model.slug + '/';
    cell(header,'th','','col').append(link);
  }
  const fields = [...new Set(selected.flatMap((p) => Object.keys(p.specs)))];
  const body = table.createTBody();
  for (const field of fields) {
    const row = body.insertRow();
    cell(row,'th',field,'row');
    for (const product of selected) cell(row,'td',product.specs[field] || 'Belum tercatat');
  }
  region.append(table);
  result.append(region);
}

function update(writeUrl = true) {
  const list = models();
  slots.forEach((slot,i) => {
    slot.hidden = i >= list.length;
    const select = slot.querySelector('select');
    select.replaceChildren(new Option('Pilih model',''));
    for (const product of list) {
      const option = new Option(product.model,product.slug);
      option.disabled = choices.includes(product.slug) && choices[i] !== product.slug;
      select.add(option);
    }
    select.value = choices[i];
    slot.querySelector('button').disabled = !choices[i];
  });
  const selected = choices.map((slug) => list.find((p) => p.slug === slug)).filter(Boolean);
  status.textContent = list.length < 2 ? 'Kategori ini memiliki satu model. Pilih kategori lain untuk membandingkan.' :
    selected.length === 0 ? 'Pilih dua model untuk memulai perbandingan.' : selected.length === 1 ?
    'Pilih satu model lagi untuk melihat perbandingan.' : selected.length + ' model dibandingkan';
  renderTable(selected);
  if (list.length===1) {
    const a = document.createElement('a');
    a.href = '/MiyakoStoreKarimun/produk/' + list[0].slug + '/';
    a.className='text-link'; a.textContent = 'Lihat detail ' + list[0].model;
    result.append(a);
  }
  if (writeUrl) {
    const url = new URL(location.href);
    url.searchParams.set('kategori',category.value);
    url.searchParams.delete('model');
    const chosen = choices.filter(Boolean);
    for (const slug of chosen.length ? chosen : ['']) url.searchParams.append('model',slug);
    history.replaceState(null,'',url);
  }
}

category.addEventListener('change',() => { setDefault(); update(); });
slots.forEach((slot,i) => {
  const select = slot.querySelector('select');
  select.addEventListener('change',() => { choices[i]=select.value; update(); });
  slot.querySelector('button').addEventListener('click',() => { choices[i]=''; update(); select.focus(); });
});
document.querySelector('#reset-pilihan').addEventListener('click',() => {
  choices=['','','']; update(); slots[0].querySelector('select').focus();
});
update(false);
document.querySelector('#banding-statis').hidden = true;
panel.hidden = false;
