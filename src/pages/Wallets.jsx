import { useState } from 'react';
import { useData } from '../hooks/useData';
import { walletBalance, totalBalance, sortTx } from '../services/financeService';
import { db, uid } from '../db/database';
import { rp, digits, formatInput } from '../utils/format';
import Modal from '../components/Modal';
import AmountInput from '../components/AmountInput';
import TransactionList from '../components/TransactionList';

export default function Wallets() {
  const { wallets, tx, openForm } = useData();
  const [edit, setEdit] = useState(null); // null | {} (baru) | wallet

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="flex-1 text-xl">Dompet · {rp(totalBalance(wallets, tx))}</h2>
        <button className="btn" onClick={() => (wallets.length < 2 ? alert('Butuh minimal dua dompet untuk transfer.') : openForm({ type: 'transfer' }))}>Transfer</button>
        <button className="btn-primary" onClick={() => setEdit({})}>+ Dompet</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {wallets.map((w) => {
          const list = tx.filter((t) => t.wallet === w.id || t.to === w.id);
          return (
            <div key={w.id} className="card">
              <div className="flex items-center gap-2">
                <h3 className="flex-1 truncate">{w.name}</h3>
                <button className="btn" onClick={() => setEdit(w)}>Ubah</button>
              </div>
              <div className="mt-2 font-display text-3xl font-bold">{rp(walletBalance(w, tx))}</div>
              <div className="mb-2 text-sm muted">Saldo awal {rp(w.initial)} · {list.length} transaksi</div>
              {list.length > 0 && <TransactionList items={sortTx(list).slice(0, 4)} />}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-sm muted">Transfer antar-dompet memindahkan saldo tanpa dihitung sebagai pemasukan atau pengeluaran.</p>
      {edit && <WalletForm wallet={edit.id ? edit : null} onClose={() => setEdit(null)} />}
    </div>
  );
}

function WalletForm({ wallet, onClose }) {
  const { wallets, tx } = useData();
  const [name, setName] = useState(wallet?.name || '');
  const [initial, setInitial] = useState(wallet ? formatInput(wallet.initial) : '');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await db.wallets.put({ id: wallet?.id || uid(), name: name.trim(), initial: digits(initial) });
    onClose();
  }
  async function remove() {
    if (tx.some((t) => t.wallet === wallet.id || t.to === wallet.id)) return setError('Dompet ini masih punya transaksi. Hapus atau pindahkan transaksinya dulu.');
    if (wallets.length < 2) return setError('Minimal harus ada satu dompet.');
    if (!window.confirm(`Hapus dompet "${wallet.name}"?`)) return;
    await db.wallets.delete(wallet.id);
    onClose();
  }

  return (
    <Modal title={wallet ? 'Ubah dompet' : 'Dompet baru'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-3">
        <label className="label">Nama
          <input className="field" autoFocus value={name} maxLength={40} placeholder="mis. BCA, DANA, GoPay" onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="label">Saldo awal (Rp)
          <AmountInput big value={initial} onChange={setInitial} />
        </label>
        {error && <p className="text-sm neg">{error}</p>}
        <div className="flex flex-wrap gap-2 pt-1">
          {wallet && <button type="button" className="btn-danger" onClick={remove}>Hapus</button>}
          <span className="flex-1" />
          <button type="button" className="btn" onClick={onClose}>Batal</button>
          <button className="btn-primary">Simpan</button>
        </div>
      </form>
    </Modal>
  );
}
