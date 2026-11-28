# Visual refresh + history bulanan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (native, inline). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Ganti font/warna ke Inter + IBM Plex Mono dengan palet lembut-tua, dan tambah history yang menampilkan semua bulan (grup per bulan, terbaru dulu).

**Architecture:** `app.js` mengelompokkan entri per bulan; `style.css` mengubah font + varian warna; `index.html` tidak banyak berubah (picker tetap untuk total bulan ini).

**Tech Stack:** HTML, CSS custom properties, vanilla JS + localStorage. Tidak ada dependency.

**Spec:** `docs/superpowers/specs/2026-11-28-refresh-visual-history-design.md`

## Global Constraints

- Font: `Inter` (body/UI), `IBM Plex Mono` (nominal/total/tanggal). Tidak pakai Bricolage/Google HarfBuzz default.
- Palet: bg `#1c1f26`, surface `#252a33`, surface-soft `#2c3340`, text `#e8e2d4`, muted `#a6a094`, border `#38404d`, primary/sand `#c6a982`, danger `#d97757`, focus `#d4b98f`.
- History: semua entri ditampilkan, dikelompokkan per `YYYY-MM`, urut terbaru dulu; picker tetap filter total "bulan ini".
- Data/struktur utama tidak diubah.

## Review Focus

- Picker tetap filter total bulan ini, sekaligus tetap ada tombol "Batal edit".
- History kosong hanya saat `entries` kosong (tidak "bulan ini").
- Angka nominal/total menggunakan font mono; label tetap sans.
- No cross-device sync; data tetap localStorage saja.

## Tasks

### Task 1: Ganti font + palet di CSS

**Files:**
- Modify: `style.css` (replaces Bricolage Google Fonts block with Inter + IBM Plex Mono import; updates all color/font-variable usages)

- [ ] **Step 1: Edit `style.css`**

Import baru:
```css
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;700&display=swap");
```
Variabel:
```css
:root {
  color-scheme: light;
  --bg: #1c1f26;
  --surface: #252a33;
  --surface-soft: #2c3340;
  --text: #e8e2d4;
  --muted: #a6a094;
  --border: #38404d;
  --primary: #c6a982;
  --primary-strong: #d4b98f;
  --primary-soft: #333b49;
  --danger: #d97757;
  --danger-soft: #3a2a20;
  --focus: #d4b98f;
  --radius: 14px;
  --tap: 44px;
  --shadow: 0 1px 2px rgba(23, 35, 30, .06), 0 8px 24px rgba(23, 35, 30, .06);
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", "JetBrains Mono", ui-monospace, monospace;
}
```
Ganti `var(--font-display)` → `var(--font-sans)` untuk `.brand`, `h1`, `h2`, `.total`, `.expense-amount`, `.entry-count`.
Hapus import Bricolage.

- [ ] **Step 2: Run verification**

Run: `cd /root/expense-tracker && node --check app.js && node /tmp/opencode/domtest/test.js 2>&1 | tail -2`
Expected: `10 passed, 0 failed`.

- [ ] **Step 3: Commit**

```bash
cd /root/expense-tracker && git add style.css && git commit -m "style: Inter + IBM Plex Mono, soft-dark palette"
```

### Task 2: History grup per bulan di JS

**Files:**
- Modify: `app.js` (add `monthLabel`/`buildItem`/`renderHistory`; update `render`)

- [ ] **Step 1: Tulis uji grouping** (opsional tapi disarankan)

Buat `tests/history-grouping.test.js` dengan Node `node:assert`:
- input entri 3 bulan berbeda; output `expenseList` berisi 3 `.month-group`, label bulan, dan item diurut untuk tiap bulan.
Run: `node tests/history-grouping.test.js`

- [ ] **Step 2: Implement `render()` baru**

Tambahkan `monthLabel(iso)`:
```js
function monthLabel(iso) {
  const [y, m] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date(y, m - 1));
}
```
Tambahkan `buildItem(item)` yang mengembalikan `<li>` elemen seperti yang sudah ada.

Ganti `render()` sehingga:
```js
function render() {
  const sorted = entries.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  renderMonthTotal(sorted);
  renderHistory(sorted);
}

function renderMonthTotal(sorted) {
  const shown = sorted.filter(x => x.date.startsWith(monthPicker.value));
  monthTotal.textContent = money(shown.reduce((s, x) => s + x.amount, 0));
  entryCount.textContent = `${shown.length} catatan`;
}

function renderHistory(sorted) {
  const groups = new Map();
  for (const x of sorted) {
    const k = x.date.slice(0, 7);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(x);
  }
  expenseList.replaceChildren();
  if (groups.size === 0) {
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;
  for (const k of [...groups.keys()].sort((a, b) => b.localeCompare(a))) {
    const li = document.createElement('li');
    li.className = 'month-group';
    const label = document.createElement('h3');
    label.className = 'month-group-label';
    label.textContent = monthLabel(k);
    const list = document.createElement('ul');
    list.className = 'expense-list';
    for (const item of groups.get(k)) list.append(buildItem(item));
    li.append(label, list);
    expenseList.append(li);
  }
}
```

- [ ] **Step 3: Run uji grouping + integration**

Run: `cd /root/expense-tracker && node --check app.js && node tests/history-grouping.test.js && node /tmp/opencode/domtest/test.js 2>&1 | tail -2`
Expected: uji grouping PASS, `10 passed, 0 failed`.

- [ ] **Step 4: Commit**

```bash
cd /root/expense-tracker && git add app.js tests/history-grouping.test.js && git commit -m "feat: history grup per bulan, semua bulan tampil"
```

### Task 3: Tambah style untuk grup bulan

**Files:**
- Modify: `style.css`

- [ ] **Step 1: Tambah selector**

```css
.month-group { margin-top: .85rem; padding-bottom: .75rem; border-bottom: 1px solid var(--border); }
.month-group:first-child { margin-top: 0; }
.month-group-label { font-size: 1rem; font-weight: 750; color: var(--text); margin-bottom: .3rem; font-family: var(--font-sans); }
```

- [ ] **Step 2: Run verifikasi**

Run: `cd /root/expense-tracker && node --check app.js && node /tmp/opencode/domtest/test.js 2>&1 | tail -2`
Expected: `10 passed, 0 failed`.

- [ ] **Step 3: Commit**

```bash
cd /root/expense-tracker && git add style.css && git commit -m "style: month-group history"
```

### Task 4: Sinkronkan file ke GitHub + verifikasi lengkap

- [ ] **Step 1: Push ke repo `Ydnerr/expense-tracker` (main)**

```bash
cd /root/expense-tracker && git push -u origin main
```

- [ ] **Step 2: Verifikasi semua**

Run:
```bash
cd /root/expense-tracker && node --check app.js && node /tmp/opencode/domtest/test.js 2>&1 | tail -2 && node tests/history-grouping.test.js 2>&1 | tail -2 && git log --oneline -4
```
Expected: `10 passed, 0 failed` (domtest), uji grouping PASS, 4 commits terlihat.

- [ ] **Step 3: Commit**

```bash
cd /root/expense-tracker && git push -u origin main
```

---
