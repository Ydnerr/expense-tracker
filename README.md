# Catatan Pengeluaran

Website statis untuk mencatat pengeluaran bulanan. Catatan disimpan di `localStorage` browser; tidak dikirim ke server dan tidak tersinkron antarperangkat. Gunakan **Unduh cadangan** untuk menyimpan salinan JSON.

## Jalankan lokal

Buka `index.html` lewat server lokal, misalnya:

```sh
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## GitHub Pages

Push isi folder ini ke repository GitHub, lalu pilih **Settings → Pages → Deploy from a branch**, pilih `main` dan folder `/ (root)`. Situs akan tersedia di URL GitHub Pages repo.
