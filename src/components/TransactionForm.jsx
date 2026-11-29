import { useState } from 'react';
import Modal from './Modal';
import AmountInput from './AmountInput';
import { useData } from '../hooks/useData';
import { db, uid } from '../db/database';
import { digits, formatInput, today } from '../utils/format';

const TYPES = [['out', 'Pengeluaran'], ['in', 'Pemasukan'], ['transfer', 'Transfer']];

export default function TransactionForm({ tx, initialType, onClose, onSaved }) {
  const { wallets, categories } = useData();
  const editing = !!tx;
  const [type, setType] = useState(tx?.type || initialType || 'out');
  const [amount, setAmount] = useState(tx ? formatInput(tx.amount) : '');
  const [date, setDate] = useState(tx?.date || today());
  const [category, setCategory] = useState(tx?.category || '');
  const [wallet, setWallet] = useState(tx?.wallet || wallets[0]?.id || '');
  const [to, setTo] = useState(tx?.to || wallets[1]?.id || '');
  const [note, setNote] = useState(tx?.note || '');
  const [error, setError] = useState('');

  const cats = categories.filter((c) => c.type === type);
  const cat = cats.some((c) => c.id === category) ? category : cats[0]?.id || '';

  async function submit(e) {
    e.preventDefault();
    const n = digits(amount);
    if (!n) return setError('Isi nominalnya dulu.');
    if (!wallet) return setError('Buat dompet dulu di tab Dompet.');
    if (type === 'transfer' && (!to || to === wallet)) return setError('Pilih dompet tujuan yang berbeda.');
    const row = {
      id: tx?.id || uid(),
      type,
      amount: n,
      date,
      category: type === 'transfer' ? '' : cat,
      wallet,
      to: type === 'transfer' ? to : '',
      note: note.trim(),
      createdAt: tx?.createdAt || Date.now(),
    };
    await db.transactions.put(row);
    onSaved?.(date);
    onClose();
  }

  async function remove() {
    if (!window.confirm('Hapus transaksi ini?')) return;
    await db.transactions.delete(tx.id);
    onClose();
  }

  const walletOptions = wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>);

  return (
    <Modal title={editing ? 'Ubah transaksi' : 'Catat transaksi'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-3">
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-steel p-1 dark:bg-steel-dark">
          {TYPES.map(([v, l]) => (
            <button
              key={v}
              type="button"
              onClick={() => setType(v)}
              className={`min-h-[40px] rounded-lg text-sm font-semibold ${type === v ? 'bg-white shadow dark:bg-night-panel' : ''}`}
            >
              {l}
            </button>
          ))}
        </div>

        <label className="label">Nominal (Rp)
          <AmountInput big autoFocus value={amount} onChange={setAmount} />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="label">Tanggal
            <input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          {type !== 'transfer' ? (
            <label className="label">Kategori
              <select className="field" value={cat} onChange={(e) => setCategory(e.target.value)}>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          ) : <div />}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="label">{type === 'transfer' ? 'Dari dompet' : 'Dompet'}
            <select className="field" value={wallet} onChange={(e) => setWallet(e.target.value)}>{walletOptions}</select>
          </label>
          {type === 'transfer' && (
            <label className="label">Ke dompet
              <select className="field" value={to} onChange={(e) => setTo(e.target.value)}>{walletOptions}</select>
            </label>
          )}
        </div>

        <label className="label">Keterangan
          <input className="field" value={note} maxLength={120} placeholder="mis. Nasi goreng, bensin, gaji" onChange={(e) => setNote(e.target.value)} />
        </label>

        {error && <p className="text-sm neg">{error}</p>}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {editing && <button type="button" className="btn-danger" onClick={remove}>Hapus</button>}
          <span className="flex-1" />
          <button type="button" className="btn" onClick={onClose}>Batal</button>
          <button className="btn-primary">Simpan</button>
        </div>
      </form>
    </Modal>
  );
}
