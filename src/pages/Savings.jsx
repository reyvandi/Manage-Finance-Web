import { useState } from 'react';
import { useData } from '../hooks/useData';
import { db, uid } from '../db/database';
import { savedAmount } from '../services/financeService';
import { rp, digits, formatInput, today, dateLabel } from '../utils/format';
import Modal from '../components/Modal';
import AmountInput from '../components/AmountInput';
import ProgressBar from '../components/ProgressBar';

export default function Savings() {
  const { goals, logs } = useData();
  const [edit, setEdit] = useState(null);
  const [log, setLog] = useState(null); // { goal, sign }
  const totalSaved = goals.reduce((a, g) => a + savedAmount(g.id, logs), 0);

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="flex-1 text-xl">Tabungan · {rp(totalSaved)}</h2>
        <button className="btn-primary" onClick={() => setEdit({})}>+ Target</button>
      </div>
      {goals.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {goals.map((g) => {
            const s = savedAmount(g.id, logs);
            const history = logs.filter((l) => l.goal === g.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
            return (
              <div key={g.id} className="card">
                <ProgressBar label={<>{g.name}{g.deadline && <span className="muted"> · s.d. {dateLabel(g.deadline)} {g.deadline.slice(0, 4)}</span>}</>} right={`${rp(s)} / ${rp(g.target)}`} value={s} max={g.target} color="bg-income" />
                <p className="my-2 text-sm muted">
                  {g.target > s ? `Kurang ${rp(g.target - s)}` : <b className="pos">Target tercapai</b>}
                  {g.target > 0 && ` · ${Math.round((s / g.target) * 100)}%`}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button className="btn" onClick={() => setLog({ goal: g, sign: 1 })}>+ Setor</button>
                  <button className="btn" onClick={() => setLog({ goal: g, sign: -1 })}>− Ambil</button>
                  <span className="flex-1" />
                  <button className="btn" onClick={() => setEdit(g)}>Ubah</button>
                </div>
                {history.length > 0 && (
                  <ul className="mt-3">
                    {history.map((l) => (
                      <li key={l.id} className="flex items-center gap-3 border-t border-[#c9d0d6] py-2 text-sm dark:border-[#343a40]">
                        <span className="w-14 muted">{dateLabel(l.date)}</span>
                        <span className="flex-1">{l.amount < 0 ? 'Pengambilan' : 'Setoran'}</span>
                        <span className={`font-semibold ${l.amount < 0 ? 'neg' : 'pos'}`}>{rp(l.amount)}</span>
                        <button className="h-8 w-8 rounded muted hover:bg-steel/50" aria-label="Hapus catatan" onClick={() => db.savings_logs.delete(l.id)}>×</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card py-10 text-center muted">Buat target pertama, misalnya "Laptop baru" atau "Dana darurat".</div>
      )}
      <p className="mt-4 text-sm muted">Tabungan dicatat terpisah dari saldo dompet. Kalau uangnya dipindah ke rekening khusus, catat juga sebagai transfer.</p>
      {edit && <GoalForm goal={edit.id ? edit : null} onClose={() => setEdit(null)} />}
      {log && <LogForm goal={log.goal} sign={log.sign} saved={savedAmount(log.goal.id, logs)} onClose={() => setLog(null)} />}
    </div>
  );
}

function GoalForm({ goal, onClose }) {
  const [name, setName] = useState(goal?.name || '');
  const [target, setTarget] = useState(goal ? formatInput(goal.target) : '');
  const [deadline, setDeadline] = useState(goal?.deadline || '');

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await db.savings_goals.put({ id: goal?.id || uid(), name: name.trim(), target: digits(target), deadline });
    onClose();
  }
  async function remove() {
    if (!window.confirm(`Hapus target "${goal.name}" beserta riwayatnya?`)) return;
    await db.transaction('rw', db.savings_goals, db.savings_logs, async () => {
      await db.savings_goals.delete(goal.id);
      await db.savings_logs.where('goal').equals(goal.id).delete();
    });
    onClose();
  }

  return (
    <Modal title={goal ? 'Ubah target' : 'Target tabungan baru'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-3">
        <label className="label">Nama target<input className="field" autoFocus value={name} maxLength={60} onChange={(e) => setName(e.target.value)} required /></label>
        <label className="label">Nominal target (Rp)<AmountInput big value={target} onChange={setTarget} /></label>
        <label className="label">Tenggat (opsional)<input type="date" className="field" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></label>
        <div className="flex flex-wrap gap-2 pt-1">
          {goal && <button type="button" className="btn-danger" onClick={remove}>Hapus</button>}
          <span className="flex-1" />
          <button type="button" className="btn" onClick={onClose}>Batal</button>
          <button className="btn-primary">Simpan</button>
        </div>
      </form>
    </Modal>
  );
}

function LogForm({ goal, sign, saved, onClose }) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const a = digits(amount);
    if (!a) return setError('Isi nominalnya dulu.');
    if (sign < 0 && a > saved) return setError(`Melebihi saldo tabungan (${rp(saved)}).`);
    await db.savings_logs.add({ id: uid(), goal: goal.id, date, amount: a * sign });
    onClose();
  }

  return (
    <Modal title={`${sign > 0 ? 'Setor ke' : 'Ambil dari'} ${goal.name}`} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-3">
        <label className="label">Nominal (Rp)<AmountInput big autoFocus value={amount} onChange={setAmount} /></label>
        <label className="label">Tanggal<input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        {error && <p className="text-sm neg">{error}</p>}
        <div className="flex gap-2 pt-1">
          <span className="flex-1" />
          <button type="button" className="btn" onClick={onClose}>Batal</button>
          <button className="btn-primary">Simpan</button>
        </div>
      </form>
    </Modal>
  );
}
