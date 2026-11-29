import { useState } from 'react';
import { useData } from '../hooks/useData';
import { inMonth, sortTx, sums } from '../services/financeService';
import { monthLabel, rp } from '../utils/format';
import TransactionList from '../components/TransactionList';

export default function Transactions() {
  const { tx, categories, month } = useData();
  const [q, setQ] = useState('');
  const [scope, setScope] = useState('month');
  const [type, setType] = useState('');
  const [cat, setCat] = useState('');
  const [sort, setSort] = useState('new');

  const cn = (id) => (categories.find((c) => c.id === id) || {}).name || '';
  let list = scope === 'month' ? inMonth(tx, month) : tx;
  if (type) list = list.filter((t) => t.type === type);
  if (cat) list = list.filter((t) => t.category === cat);
  if (q) {
    const s = q.toLowerCase();
    list = list.filter((t) => `${t.note} ${cn(t.category)}`.toLowerCase().includes(s));
  }
  list = sortTx(list, sort);
  const { income, expense } = sums(list);

  return (
    <div className="card">
      <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <input type="search" className="field" placeholder="Cari keterangan…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field" value={scope} onChange={(e) => setScope(e.target.value)}>
          <option value="month">{monthLabel(month)}</option>
          <option value="all">Semua waktu</option>
        </select>
        <select className="field" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Semua jenis</option>
          <option value="in">Pemasukan</option>
          <option value="out">Pengeluaran</option>
          <option value="transfer">Transfer</option>
        </select>
        <select className="field" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Semua kategori</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.type === 'in' ? 'masuk' : 'keluar'})</option>)}
        </select>
        <select className="field" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="new">Terbaru</option>
          <option value="old">Terlama</option>
        </select>
      </div>
      <div className="mb-1 flex flex-wrap gap-3 text-sm muted">
        <span className="flex-1">{list.length} transaksi</span>
        <span className="pos">+{rp(income)}</span>
        <span className="neg">−{rp(expense)}</span>
      </div>
      <TransactionList items={list} empty="Tidak ada transaksi yang cocok." />
    </div>
  );
}
