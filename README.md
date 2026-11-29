# Rey Finance

Aplikasi pencatatan keuangan pribadi. Gratis, tanpa backend, tanpa login. Semua data tersimpan di browser perangkat sendiri (IndexedDB via Dexie.js) dan bisa dipakai offline (PWA).

## Fitur

**Inti (selalu aktif)**
- Ringkasan: total saldo, pemasukan/pengeluaran bulan berjalan, selisih, grafik 6 bulan, pengeluaran per kategori, transaksi terbaru
- Transaksi: tambah, edit, hapus, cari, filter (bulan/semua, jenis, kategori), urut terbaru/terlama
- Dompet: banyak dompet + saldo awal, transfer antar-dompet (tidak dihitung pemasukan/pengeluaran)
- Kategori: bisa ditambah, diubah, dihapus (di Pengaturan)
- Backup JSON, impor JSON (gabung atau ganti), ekspor CSV untuk Excel, pengingat backup tiap 2 minggu

**Opsional (nyalakan di Pengaturan → Fitur tambahan)**
- Anggaran: batas bulanan per kategori, peringatan di 80% dan saat lewat batas
- Tabungan: target, tenggat, setor/ambil, progres

## Jalankan di komputer

```bash
npm install
npm run dev
```

Buka http://localhost:5173

## Deploy ke Vercel

1. Upload folder ini ke repo GitHub (folder `node_modules` dan `dist` tidak perlu).
2. Di Vercel: **Add New → Project** → pilih repo.
3. Framework Preset: **Vite** (terdeteksi otomatis). Build command `npm run build`, output `dist`.
4. Deploy.

Atau lewat CLI: `npm i -g vercel` lalu `vercel` di folder ini.

## Struktur

```
src/
├── App.jsx                 # routing (hash) + state bulan aktif
├── db/database.js          # skema Dexie / IndexedDB + data awal
├── hooks/useData.js        # baca semua tabel secara live
├── services/
│   ├── financeService.js   # hitung saldo, ringkasan, per kategori
│   └── backupService.js    # export/import JSON, export CSV, reset
├── components/             # Header, Modal, TransactionForm, dll
└── pages/                  # Dashboard, Transactions, Wallets, Budgets, Savings, Settings
```

## Catatan penting

- Data **hanya ada di browser tempat kamu mencatat**. Ganti HP/browser = impor file backup JSON.
- Menghapus data situs / cache browser akan menghapus data. Rutin backup.
- Transfer antar-dompet disimpan sebagai transaksi bertipe `transfer`, jadi saldo tidak dihitung ganda.
