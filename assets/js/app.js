// ===== Menu ya simu =====
const burger = document.getElementById('burger');
if (burger) burger.addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));

// ===== Modal: ongeza / hariri / funga / thibitisha =====
document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  if (add) {
    const m = document.getElementById(add.dataset.add), f = m.querySelector('form');
    f.reset(); if (f.elements['id']) f.elements['id'].value = '';
    m.querySelector('.m-title').textContent = add.dataset.title || 'Ongeza';
    m.classList.add('open');
    const fare = document.getElementById('trip-fare'), rt = document.getElementById('trip-route');
    if (fare && rt && m.id === 'm-trip') fare.value = rt.selectedOptions[0]?.dataset.fare || '';
    return;
  }
  const ed = e.target.closest('[data-edit]');
  if (ed) {
    const m = document.getElementById(ed.dataset.edit), f = m.querySelector('form');
    f.reset();
    const row = JSON.parse(ed.dataset.row);
    for (const k in row) {
      const el = f.elements[k];
      if (el && el.type !== 'file' && el.type !== 'password') el.value = row[k] ?? '';
    }
    m.querySelector('.m-title').textContent = ed.dataset.title || 'Hariri';
    m.classList.add('open');
    return;
  }
  const cl = e.target.closest('[data-close]');
  if (cl) { cl.closest('.modal').classList.remove('open'); return; }
  if (e.target.classList.contains('modal')) { e.target.classList.remove('open'); return; }
  const cf = e.target.closest('[data-confirm]');
  if (cf && !confirm(cf.dataset.confirm)) e.preventDefault();
});

// ===== Nauli ya safari ifuate njia =====
const tr = document.getElementById('trip-route');
if (tr) tr.addEventListener('change', () => {
  document.getElementById('trip-fare').value = tr.selectedOptions[0].dataset.fare || '';
});

// ===== Ramani ya viti (kata tiketi) =====
const sel = document.getElementById('trip-select');
if (sel) {
  const map = document.getElementById('seatmap'), seatIn = document.getElementById('seat-input');
  const btn = document.getElementById('sell-btn'), fareShow = document.getElementById('fare-show'), seatShow = document.getElementById('seat-show');
  const loadSeats = async () => {
    seatIn.value = ''; seatShow.textContent = '-'; btn.disabled = true;
    if (!sel.value) { map.innerHTML = '<p class="muted">Chagua safari kuona viti.</p>'; fareShow.textContent = '-'; return; }
    map.innerHTML = '<p class="muted">Inapakia viti...</p>';
    try {
      const d = await (await fetch('seats_api.php?trip_id=' + sel.value)).json();
      if (d.error) { map.innerHTML = '<p class="muted">' + d.error + '</p>'; return; }
      fareShow.textContent = 'TSh ' + Number(d.fare).toLocaleString();
      map.innerHTML = '';
      for (let i = 0; i < d.seats; i++) {
        if (i % 4 === 2) { const sp = document.createElement('span'); sp.className = 'aisle'; map.appendChild(sp); }
        const n = i + 1, b = document.createElement('button');
        b.type = 'button'; b.textContent = n; b.className = 'seat';
        if (d.taken.includes(n)) { b.classList.add('taken'); b.disabled = true; }
        b.addEventListener('click', () => {
          map.querySelectorAll('.seat.pick').forEach(x => x.classList.remove('pick'));
          b.classList.add('pick'); seatIn.value = n; seatShow.textContent = n; btn.disabled = false;
        });
        map.appendChild(b);
      }
    } catch (err) { map.innerHTML = '<p class="muted">Imeshindwa kupakia viti.</p>'; }
  };
  sel.addEventListener('change', loadSeats);
  if (sel.value) loadSeats();
}
