# Desain: refresh visual + history bulanan

## Tujuan
- Ganti warna/font agar tidak terlihat AI-default; gunakan Inter + IBM Plex Mono, palet lembut-tua.
- History menampilkan semua bulan (grup per bulan, terbaru dulu), tanpa harus pilih bulan.

## Ruang lingkup
- `style.css`: font import, variabel warna, font-family, selector mono untuk angka.
- `app.js`: render history dikelompokkan per bulan; `monthPicker` tetap untuk filter total.
- `index.html`: tambah header grup bulan (opsional, bisa pure JS).

## Pendekatan
- Font: Inter 400/500/600/700 (body + UI), IBM Plex Mono 500/700 (angka nominal, total, tanggal).
- Palet lembut-tua: background `#1c1f26` (charcoal hangat), surface `#252a33`, text `#e6e1d8` (cream muted), accent `#c8a882` (sand) + `#8fa8c8` (slate-blue) untuk aksi.
- History: sort semua entri by date desc, grup by `YYYY-MM`, render `<li class="month-group">` header lalu item. Hapus `emptyState` filter "bulan ini"; ganti "Belum ada catatan".

## Non-goals
- Tidak sinkron antar perangkat.
- Tidak tambah budget/report.
- Tidak ganti struktur data.

## Persetujuan
Setujui? Lalu lanjut plan & implement.