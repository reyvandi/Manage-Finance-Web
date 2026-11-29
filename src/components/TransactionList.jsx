import { useData } from '../hooks/useData';
import { dateLabel, rp } from '../utils/format';

export default function TransactionList({ items, empty = 'Belum ada transaksi.' }) {
  const { wallets, categories, openForm } = useData();
  const wn = (id) => (wallets.find((w) => w.id === id) || {}).name || '?';
  const cn = (id) => (categories.find((c) => c.id === id) || {}).name || 'Tanpa kategori';

  if (!items.length) return <div className="py-8 text-center muted">{empty}</div>;

  return (
    <ul>
      {items.map((t) => {
        const transfer = t.type === 'transfer';
        const title = t.note || (transfer ? 'Transfer' : cn(t.category));
        const sub = transfer ? `${wn(t.wallet)} → ${wn(t.to)}` : `${cn(t.category)} · ${wn(t.wallet)}`;
        const amount = transfer ? rp(t.amount) : (t.type === 'in' ? '+' : '−') + rp(t.amount);
        const cls = transfer ? 'muted' : t.type === 'in' ? 'pos' : 'neg';
        return (
          <li key={t.id}>
            <button
              onClick={() => openForm({ tx: t })}
              className="grid w-full grid-cols-[3.4rem_minmax(0,1fr)_auto] items-center gap-3 border-t border-[#c9d0d6] px-1 py-2.5 text-left hover:bg-steel/30 dark:border-[#343a40] dark:hover:bg-steel-dark/50"
            >
              <span className="whitespace-nowrap text-sm muted">{dateLabel(t.date)}</span>
              <span className="min-w-0">
                <span className="block truncate">{title}</span>
                <span className="block truncate text-sm muted">{sub}</span>
              </span>
              <span className={`whitespace-nowrap text-right font-semibold ${cls}`}>{amount}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
