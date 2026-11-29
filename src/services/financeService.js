import { monthKey } from '../utils/format';

// Saldo dompet = saldo awal + pemasukan − pengeluaran − transfer keluar + transfer masuk
export function walletBalance(wallet, tx) {
  let b = wallet.initial || 0;
  for (const t of tx) {
    if (t.type === 'in' && t.wallet === wallet.id) b += t.amount;
    else if (t.type === 'out' && t.wallet === wallet.id) b -= t.amount;
    else if (t.type === 'transfer') {
      if (t.wallet === wallet.id) b -= t.amount;
      if (t.to === wallet.id) b += t.amount;
    }
  }
  return b;
}

export const totalBalance = (wallets, tx) => wallets.reduce((a, w) => a + walletBalance(w, tx), 0);

export const inMonth = (tx, m) => tx.filter((t) => monthKey(t.date) === m);

export function sums(tx) {
  let income = 0, expense = 0;
  for (const t of tx) {
    if (t.type === 'in') income += t.amount;
    else if (t.type === 'out') expense += t.amount;
  }
  return { income, expense };
}

export function expenseByCategory(tx) {
  const r = {};
  for (const t of tx) if (t.type === 'out') r[t.category] = (r[t.category] || 0) + t.amount;
  return Object.entries(r).sort((a, b) => b[1] - a[1]);
}

export const sortTx = (tx, dir = 'new') => {
  const s = [...tx].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  return dir === 'old' ? s.reverse() : s;
};

export const savedAmount = (goalId, logs) =>
  logs.filter((l) => l.goal === goalId).reduce((a, l) => a + l.amount, 0);
