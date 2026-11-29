import Dexie from 'dexie';

// Database lokal (IndexedDB) — semua data tersimpan di perangkat pengguna.
// Transfer antar-dompet disimpan di tabel `transactions` dengan type 'transfer'
// supaya tidak terhitung sebagai pemasukan/pengeluaran.
export const db = new Dexie('rey-finance');

db.version(1).stores({
  transactions: 'id, type, date, category, wallet, to, createdAt',
  categories: 'id, type',
  wallets: 'id',
  budgets: 'category', // { category, amount } — batas bulanan per kategori
  savings_goals: 'id',
  savings_logs: 'id, goal, date', // amount positif = setor, negatif = ambil
  settings: 'key', // { key, value }
});

export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

export const TABLES = ['transactions', 'categories', 'wallets', 'budgets', 'savings_goals', 'savings_logs', 'settings'];

const DEFAULT_IN = ['Uang saku', 'Gaji', 'Penghasilan ojol', 'Bonus', 'Penjualan', 'Lainnya'];
const DEFAULT_OUT = [
  'Makanan & minuman', 'Transportasi & bensin', 'Kebutuhan kuliah', 'Belanja',
  'Hiburan', 'Kesehatan', 'Tagihan', 'Kebutuhan pribadi', 'Lainnya',
];

export function defaultData() {
  return {
    wallets: [{ id: uid(), name: 'Tunai', initial: 0 }],
    categories: [
      ...DEFAULT_IN.map((name) => ({ id: uid(), name, type: 'in' })),
      ...DEFAULT_OUT.map((name) => ({ id: uid(), name, type: 'out' })),
    ],
  };
}

// Isi data awal sekali saja, saat database masih kosong.
export async function seedIfEmpty() {
  await db.transaction('rw', db.wallets, db.categories, async () => {
    if ((await db.wallets.count()) === 0 && (await db.categories.count()) === 0) {
      const d = defaultData();
      await db.wallets.bulkAdd(d.wallets);
      await db.categories.bulkAdd(d.categories);
    }
  });
}

export const setSetting = (key, value) => db.settings.put({ key, value });

// Minta browser agar data tidak dihapus otomatis (kalau didukung).
export async function requestPersist() {
  try {
    if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist();
  } catch (e) { /* abaikan */ }
  return false;
}
