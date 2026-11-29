import { useData } from '../hooks/useData';
import { inMonth, expenseByCategory } from '../services/financeService';
import { rp } from '../utils/format';
import ProgressBar from './ProgressBar';

export default function BudgetBars({ limit }) {
  const { tx, budgets, categories, month } = useData();
  const spent = Object.fromEntries(expenseByCategory(inMonth(tx, month)));
  const cn = (id) => (categories.find((c) => c.id === id) || {}).name || 'Tanpa kategori';
  const list = budgets.filter((b) => b.amount > 0).slice(0, limit || 99);

  if (!list.length) return <div className="py-6 text-center muted">Belum ada anggaran. Atur di tab Anggaran.</div>;

  return (
    <div className="grid gap-2.5">
      {list.map((b) => {
        const s = spent[b.category] || 0;
        const p = s / b.amount;
        const state = p >= 1 ? ['bg-alarm', <b key="x" className="neg"> · lewat batas</b>]
          : p >= 0.8 ? ['bg-amber-500', <b key="x" className="text-amber-600 dark:text-amber-400"> · hampir habis</b>]
          : ['bg-income', null];
        return (
          <ProgressBar key={b.category} label={<>{cn(b.category)}{state[1]}</>} right={`${rp(s)} / ${rp(b.amount)}`} value={s} max={b.amount} color={state[0]} />
        );
      })}
    </div>
  );
}
