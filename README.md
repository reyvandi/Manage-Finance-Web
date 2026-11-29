# Rey Finance

Pencatatan keuangan pribadi. Tanpa server, tanpa login, tanpa install apa pun.
Data tersimpan di browser perangkat sendiri dan bisa dibuka offline.

## Struktur

```
rey-finance/
├── index.html     → kerangka halaman (bar atas, menu bawah)
├── themes.css     → SEMUA WARNA & tema (edit di sini untuk ganti warna)
├── style.css      → ukuran, jarak, bentuk tampilan
├── app.js         → fitur & logika (halaman, form, backup)
├── sw.js          → supaya bisa dibuka offline
├── manifest.json  → supaya bisa dipasang di layar utama HP
├── vercel.json    → pengaturan Vercel
└── icons/         → ikon aplikasi
```

## Cara edit

- **Ganti warna / tambah tema** → `themes.css`. Salin satu blok tema, ganti nama dan warnanya.
- **Ganti kategori bawaan** → `app.js`, cari `DEFAULT_IN` dan `DEFAULT_OUT` (berlaku untuk pengguna baru).
- **Ubah teks halaman** → `app.js`, cari nama halamannya: `pageHome`, `pageTransactions`, `pageWallets`, `pageMenu`, `pageBudgets`, `pageSavings`, `pageCategories`, `pageData`.
- Setelah mengubah file, naikkan versi `CACHE` di `sw.js` (misalnya `rey-finance-v3`) supaya HP mengambil versi baru.

## Cek di laptop

Buka `index.html` dengan Live Server (VS Code → klik kanan → Open with Live Server).

## Deploy ke Vercel

- Framework Preset: **Other**
- Build Command, Output Directory, Install Command: **kosongkan**
- Root Directory: folder tempat `index.html` berada

## Catatan data

- Data hanya ada di browser tempat kamu mencatat. Pindah HP/browser → Menu → Backup & data → Ekspor, lalu Impor di tempat baru.
- File backup versi lama (React) tetap bisa diimpor.
- Kalau dibuka di alamat web yang sama dengan versi lama, data lama otomatis dipindahkan saat pertama kali dibuka.
