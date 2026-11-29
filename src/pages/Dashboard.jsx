import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useData } from '../hooks/useData';
import { walletBalance, totalBalance, inMonth, sums, expenseByCategory, sortTx, savedAmount } from '../services/financeService';
import { exportJSON } from '../services/backupService';
import { rp, monthLabel, monthShort, shiftMonth } from '../utils/format';
import ProgressBar from '../components/ProgressBar';
import TransactionList from '../components/TransactionList';
import BudgetBars from '../components/BudgetBars';

const compact = (v) => (v >= 1e6 ? `${(v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt` : v >= 1e3 ? `${Math.round(v / 1e3)} rb` : v);

export default function Dashboard() {
  const { tx, wallets, categories, goals, logs, settings, month } = useData();
  const monthTx = inMonth(tx, month);
  const { income, expense } = sums(monthTx);
  const total = totalBalance(wallets, tx);
  const byCat = expenseByCategory(monthTx);
  const cn = (id) => (categories.find((c) => c.id === id) || {}).name || 'Tanpa kategori';
  const chart = [...Array(6)].map((_, k) => {
    const m = shiftMonth(month, k - 5);
    const s = sums(inMonth(tx, m));
    return { name: monthShort(m), Pemasukan: s.income, Pengeluaran: s.expense };
  });
  const backupLate = tx.length > 0 && (!settings.lastBackup || Date.now() - settings.lastBackup > 14 * 864e5);
  const short = monthShort(month);

  return (
    <div className="grid gap-4">
      {backupLate && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-500/50 bg-amber-100/60 px-4 py-3 text-sm dark:bg-amber-900/20">
          <span className="flex-1">{settings.lastBackup ? 'Sudah lebih dari 2 minggu sejak backup terakhir.' : 'Kamu belum pernah backup data.'} Data hanya tersimpan di browser ini.</span>
          <button className="btn" onClick={exportJSON}>Backup sekarang</button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-[2fr_3fr]">
        <div className="rounded-xl bg-steel p-5 dark:bg-steel-dark">
          <div className="text-sm muted">Total saldo semua dompet</div>
          <div className={`my-2 truncate font-display text-4xl font-bold sm:text-5xl ${total < 0 ? 'neg' : ''}`}>{rp(total)}</div>
          <ul className="mt-4 text-[15px]">
            {wallets.map((w) => (
              <li key={w.id} className="flex justify-between gap-2 border-t border-[#c9d0d6] py-1.5 dark:border-[#343a40]">
                <span className="truncate">{w.name}</span><span className="whitespace-nowrap">{rp(walletBalance(w, tx))}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-2.5">
          <Strip label={`Pemasukan ${short}`} value={rp(income)} cls="pos" />
          <Strip label={`Pengeluaran ${short}`} value={rp(expense)} cls="neg" />
          <Strip label={`Selisih${income > 0 ? ` · ${Math.round(((income - expense) / income) * 100)}% tersisa` : ''}`} value={rp(income - expense)} cls={income - expense < 0 ? 'neg' : ''} />
          <Strip label="Jumlah transaksi" value={monthTx.length} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card">
          <h3 className="mb-3">Pengeluaran per kategori</h3>
          {byCat.length ? (
            <div className="grid gap-2.5">
              {byCat.slice(0, 7).map(([c, v]) => (
                <ProgressBar key={c} label={cn(c)} right={`${rp(v)} · ${Math.round((v / expense) * 100)}%`} value={v} max={byCat[0][1]} color="bg-alarm" />
              ))}
            </div>
          ) : <div className="py-8 text-center muted">Belum ada pengeluaran bulan ini.</div>}
        </div>
        <div className="card">
          <h3 className="mb-3">6 bulan terakhir</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={13} />
                <YAxis tickFormatter={compact} tickLine={false} axisLine={false} fontSize={12} width={60} />
                <Tooltip formatter={(v) => rp(v)} cursor={{ fill: 'rgba(128,128,128,.12)' }} />
                <Legend iconType="square" wrapperStyle={{ fontSize: 13 }} />
                <Bar dataKey="Pemasukan" fill="#0b6e45" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Pengeluaran" fill="#d81f15" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className={`grid gap-4 ${settings.budget || settings.savings ? 'md:grid-cols-2' : ''}`}>
        <div className="card">
          <div className="mb-2 flex items-center"><h3 className="flex-1">Transaksi terbaru</h3><a href="#transaksi" className="text-sm muted hover:underline">Lihat semua</a></div>
          <TransactionList items={sortTx(monthTx).slice(0, 6)} empty={`Belum ada transaksi di ${monthLabel(month)}. Tekan + Catat untuk mulai.`} />
        </div>
        {(settings.budget || settings.savings) && (
          <div className="grid content-start gap-4">
            {settings.budget && <div className="card"><h3 className="mb-3">Anggaran bulan ini</h3><BudgetBars limit={4} /></div>}
            {settings.savings && (
              <div className="card">
                <h3 className="mb-3">Target tabungan</h3>
                {goals.length ? (
                  <div className="grid gap-2.5">
                    {goals.slice(0, 4).map((g) => {
                      const s = savedAmount(g.id, logs);
                      return <ProgressBar key={g.id} label={g.name} right={`${rp(s)} / ${rp(g.target)}`} value={s} max={g.target} color="bg-income" />;
                    })}
                  </div>
                ) : <div className="py-6 text-center muted">Belum ada target.</div>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Strip({ label, value, cls = '' }) {
  return (
    <div className="flex items-baseline justify-between gap-3 rounded-xl border border-[#c9d0d6] bg-white px-4 py-3.5 dark:border-[#343a40] dark:bg-night-panel">
      <span>{label}</span>
      <b className={`whitespace-nowrap font-display text-xl sm:text-2xl ${cls}`}>{value}</b>
    </div>
  );
}
