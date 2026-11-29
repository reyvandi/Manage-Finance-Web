import { db, TABLES, setSetting, defaultData } from '../db/database';
import { today } from '../utils/format';

function download(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportJSON() {
  const data = {};
  for (const t of TABLES) data[t] = await db.table(t).toArray();
  const payload = { app: 'rey-finance', version: 1, exported: new Date().toISOString(), data };
  download(`rey-finance-backup-${today()}.json`, JSON.stringify(payload, null, 1), 'application/json');
  await setSetting('lastBackup', Date.now());
}

export async function exportCSV({ tx, wallets, categories }) {
  const wn = (id) => (wallets.find((w) => w.id === id) || {}).name || '';
  const cn = (id) => (categories.find((c) => c.id === id) || {}).name || '';
  const label = { in: 'Pemasukan', out: 'Pengeluaran', transfer: 'Transfer' };
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [
    ['Tanggal', 'Jenis', 'Nominal', 'Kategori', 'Dompet', 'Ke dompet', 'Keterangan'],
    ...[...tx]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((t) => [
        t.date, label[t.type], t.amount,
        t.type === 'transfer' ? '' : cn(t.category),
        wn(t.wallet), t.type === 'transfer' ? wn(t.to) : '', t.note,
      ]),
  ];
  // ; sebagai pemisah agar langsung rapi di Excel berbahasa Indonesia
  download(`rey-finance-transaksi-${today()}.csv`, '﻿' + rows.map((r) => r.map(q).join(';')).join('\r\n'), 'text/csv');
}

const isObj = (x) => x && typeof x === 'object' && typeof x.id === 'string';

// Validasi + bersihkan isi file backup
export async function readBackup(file) {
  const text = await file.text();
  let raw;
  try { raw = JSON.parse(text); } catch { throw new Error('File bukan JSON yang valid.'); }
  const d = raw && raw.data ? raw.data : raw;
  if (!d || !Array.isArray(d.transactions) || !Array.isArray(d.wallets)) {
    throw new Error('Ini bukan file backup Rey Finance.');
  }
  const okDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  return {
    transactions: d.transactions.filter(isObj).map((t) => ({
      id: t.id,
      type: ['in', 'out', 'transfer'].includes(t.type) ? t.type : 'out',
      amount: Math.abs(+t.amount || 0),
      date: okDate(t.date) ? t.date : today(),
      category: String(t.category || ''),
      wallet: String(t.wallet || ''),
      to: String(t.to || ''),
      note: String(t.note || ''),
      createdAt: +t.createdAt || Date.now(),
    })),
    wallets: d.wallets.filter(isObj).map((w) => ({ id: w.id, name: String(w.name || 'Dompet'), initial: +w.initial || 0 })),
    categories: (d.categories || []).filter(isObj).map((c) => ({ id: c.id, name: String(c.name || 'Kategori'), type: c.type === 'in' ? 'in' : 'out' })),
    budgets: (d.budgets || []).filter((b) => b && typeof b.category === 'string').map((b) => ({ category: b.category, amount: +b.amount || 0 })),
    savings_goals: (d.savings_goals || []).filter(isObj).map((g) => ({ id: g.id, name: String(g.name || 'Target'), target: +g.target || 0, deadline: okDate(g.deadline) ? g.deadline : '' })),
    savings_logs: (d.savings_logs || []).filter(isObj).map((l) => ({ id: l.id, goal: String(l.goal || ''), date: okDate(l.date) ? l.date : today(), amount: +l.amount || 0 })),
    settings: (d.settings || []).filter((s) => s && typeof s.key === 'string'),
  };
}

// mode: 'replace' (ganti semua) atau 'merge' (tambah yang belum ada, berdasarkan id)
export async function importBackup(data, mode) {
  let added = 0;
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of TABLES) {
      const table = db.table(t);
      if (mode === 'replace') {
        await table.clear();
        await table.bulkPut(data[t]);
      } else {
        for (const row of data[t]) {
          const key = row[table.schema.primKey.name];
          if (!(await table.get(key))) {
            await table.add(row);
            if (t === 'transactions') added++;
          }
        }
      }
    }
  });
  return added;
}

export async function resetAll() {
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of TABLES) await db.table(t).clear();
    const d = defaultData();
    await db.wallets.bulkAdd(d.wallets);
    await db.categories.bulkAdd(d.categories);
  });
}
