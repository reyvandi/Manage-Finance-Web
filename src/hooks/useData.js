import { createContext, useContext } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';

// Membaca semua tabel sekaligus; otomatis ter-update saat data berubah.
export function useLiveData() {
  return useLiveQuery(async () => {
    const [tx, categories, wallets, budgets, goals, logs, settings] = await Promise.all([
      db.transactions.toArray(),
      db.categories.toArray(),
      db.wallets.toArray(),
      db.budgets.toArray(),
      db.savings_goals.toArray(),
      db.savings_logs.toArray(),
      db.settings.toArray(),
    ]);
    const s = Object.fromEntries(settings.map((x) => [x.key, x.value]));
    return {
      tx, categories, wallets, budgets, goals, logs,
      settings: { budget: !!s.budget, savings: !!s.savings, lastBackup: s.lastBackup || null },
    };
  }, []);
}

export const DataContext = createContext(null);
export const useData = () => useContext(DataContext);
