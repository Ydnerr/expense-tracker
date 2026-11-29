# Catatan Pengeluaran

Catatan Pengeluaran itu aplikasi kecil buat nyatet pengeluaran harian. Semua catatan disimpan di `localStorage` browser, jadi datanya nggak pernah dikirim ke server mana pun dan nggak ikut tersinkron antarperangkat. Tiap catatan isinya nominal, keterangan, kategori, dan tanggal. Di atas ada total pengeluaran buat bulan yang lagi dipilih, dan bagian riwayat nampilin semua catatan yang dikelompokin per bulan.

Kategori yang tersedia: jajan, makan, transportasi, kos, hiburan, lainnya. Catatan bisa diedit atau dihapus kapan aja. Kalau mau mindahin data atau simpan cadangan, tekan **Unduh cadangan** buat dapetin file JSON.

Aplikasi ini juga bisa dipasang di layar utama HP. Tinggal buka situsnya di browser HP, terus pilih **Tambahkan ke Layar Utama** dari menunya, dan aplikasi bakal kebuka kayak aplikasi biasa.

## Jalankan lokal

Buka `index.html` lewat server lokal, misalnya pakai Python:

```sh
python3 -m http.server 8000
```

Terus buka `http://localhost:8000` di browser.

## GitHub Pages

Push isi folder ini ke repository GitHub, terus masuk ke **Settings → Pages → Deploy from a branch**. Pilih branch `main` dan folder `/ (root)`. Setelah itu situsnya bakal ada di URL GitHub Pages repo kamu.