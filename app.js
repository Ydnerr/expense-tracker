const KEY = 'catatan-pengeluaran-v1';
const categories = { jajan: 'Jajan', makan: 'Makan', transportasi: 'Transportasi', kos: 'Kos', hiburan: 'Hiburan', lainnya: 'Lainnya' };
const $ = id => document.getElementById(id);
const form = $('expenseForm');
const monthPicker = $('monthPicker');
let entries = readEntries();
let editingId = null;

function readEntries() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(data) ? data.filter(x => x && typeof x.id === 'string' && Number.isSafeInteger(x.amount) && x.amount > 0 && typeof x.description === 'string' && categories[x.category] && /^\d{4}-\d{2}-\d{2}$/.test(x.date)) : [];
  } catch { return []; }
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(entries)); $('storageError').hidden = true; return true; }
  catch { $('storageError').hidden = false; return false; }
}
function money(amount) { return 'Rp' + new Intl.NumberFormat('id-ID').format(amount); }
function parseAmount(value) { return Number(value.replaceAll('.', '')); }
function currentMonth() { return monthPicker.value; }
function displayDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(y, m - 1, d));
}
function monthLabel(iso) {
  const [year, month] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1));
}
function buildItem(item) {
  const li = document.createElement('li'); li.className = 'expense-item';
  const info = document.createElement('div'); info.className = 'expense-info';
  const desc = document.createElement('strong'); desc.className = 'expense-description'; desc.textContent = item.description;
  const meta = document.createElement('span'); meta.className = 'expense-meta'; meta.textContent = `${categories[item.category]} · ${displayDate(item.date)}`;
  const amount = document.createElement('span'); amount.className = 'expense-amount'; amount.textContent = money(item.amount);
  const actions = document.createElement('div'); actions.className = 'expense-actions';
  for (const [label, action] of [['Edit', () => startEdit(item)], ['Hapus', () => removeEntry(item.id)]]) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'action-button'; button.textContent = label; button.setAttribute('aria-label', `${label} ${item.description}`); button.addEventListener('click', action); actions.append(button);
  }
  info.append(desc, meta); li.append(info, amount, actions); return li;
}
function render() {
  const sorted = entries.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const shown = sorted.filter(x => x.date.startsWith(currentMonth()));
  $('monthTotal').textContent = money(shown.reduce((sum, x) => sum + x.amount, 0));
  $('entryCount').textContent = `${shown.length} catatan`;

  const groups = new Map();
  for (const item of sorted) {
    const month = item.date.slice(0, 7);
    if (!groups.has(month)) groups.set(month, []);
    groups.get(month).push(item);
  }
  const list = $('expenseList');
  list.replaceChildren(...[...groups].map(([month, items]) => {
    const group = document.createElement('li'); group.className = 'month-group';
    const heading = document.createElement('h3'); heading.className = 'month-group-label'; heading.textContent = monthLabel(`${month}-01`);
    const monthList = document.createElement('ul'); monthList.className = 'expense-list';
    monthList.replaceChildren(...items.map(buildItem));
    group.append(heading, monthList); return group;
  }));
  $('emptyState').hidden = sorted.length > 0;
}
function resetForm() {
  editingId = null; form.reset(); $('date').value = localDate(); $('formMode').textContent = 'CATAT BARU'; $('saveButton').firstChild.textContent = 'Simpan catatan '; $('cancelEdit').hidden = true;
}
function localDate() {
  const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function startEdit(item) {
  editingId = item.id; $('amount').value = money(item.amount); $('description').value = item.description; $('category').value = item.category; $('date').value = item.date;
  $('formMode').textContent = 'EDIT CATATAN'; $('saveButton').firstChild.textContent = 'Simpan perubahan '; $('cancelEdit').hidden = false; $('amount').focus();
}
function removeEntry(id) {
  const item = entries.find(x => x.id === id);
  if (!item || !confirm(`Hapus catatan “${item.description}”?`)) return;
  const previous = entries; entries = entries.filter(x => x.id !== id);
  if (!persist()) entries = previous;
  render();
}
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const amount = parseAmount($('amount').value);
  const description = $('description').value.trim();
  if (!Number.isSafeInteger(amount) || amount < 1 || !description) return;
  const entry = { id: editingId || (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`), amount, description, category: $('category').value, date: $('date').value };
  const previous = entries;
  entries = editingId ? entries.map(x => x.id === editingId ? entry : x) : [...entries, entry];
  if (!persist()) { entries = previous; return; }
  resetForm(); render();
});
$('cancelEdit').addEventListener('click', resetForm);
$('amount').addEventListener('input', event => {
  const digits = event.target.value.replace(/\D/g, '');
  event.target.value = digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : '';
});
monthPicker.addEventListener('change', render);
$('exportButton').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `catatan-pengeluaran-${localDate()}.json`; link.click(); URL.revokeObjectURL(url);
});
monthPicker.value = localDate().slice(0, 7); $('date').value = localDate(); render();