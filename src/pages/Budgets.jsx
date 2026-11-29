import { useData } from '../hooks/useData';
import { db } from '../db/database';
import { digits, formatInput, monthLabel } from '../utils/format';
import BudgetBars from '../components/BudgetBars';

export default function Budgets() {
  const { categories, budgets, month } = useData();
  const outs = categories.filter((c) => c.type === 'out');
  const value = (id) => (budgets.find((b) => b.category === id) || {}).amount || 0;

  async function setBudget(category, text) {
    const amount = digits(text);
    if (amount) await db.budgets.put({ category, amount });
    else await db.budgets.delete(category);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="card">
        <h2 className="mb-3 text-xl">Realisasi {monthLabel(month)}</h2>
        <BudgetBars />
      </div>
      <div className="card">
        <h2 className="mb-1 text-xl">Batas bulanan per kategori</h2>
        <p className="mb-3 text-sm muted">Kosongkan untuk tanpa batas. Berlaku setiap bulan. Peringatan muncul di 80%.</p>
        <div className="grid gap-2">
          {outs.map((c) => (
            <label key={c.id} className="flex items-center gap-3">
              <span className="flex-1 truncate">{c.name}</span>
              <input
                inputMode="numeric"
                className="field max-w-[11rem] text-right"
                placeholder="Rp0"
                value={formatInput(value(c.id))}
                onChange={(e) => setBudget(c.id, e.target.value)}
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
