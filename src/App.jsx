import { useEffect, useState } from 'react';
import { DataContext, useLiveData } from './hooks/useData';
import { today, monthKey } from './utils/format';
import Header from './components/Header';
import TransactionForm from './components/TransactionForm';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Wallets from './pages/Wallets';
import Budgets from './pages/Budgets';
import Savings from './pages/Savings';
import Settings from './pages/Settings';

const readRoute = () => window.location.hash.slice(1) || 'ringkasan';

export default function App() {
  const data = useLiveData();
  const [route, setRoute] = useState(readRoute);
  const [month, setMonth] = useState(monthKey(today()));
  const [form, setForm] = useState(null); // null | { tx?, type? }

  useEffect(() => {
    const on = () => { setRoute(readRoute()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  if (!data) return <div className="p-10 text-center muted">Memuat…</div>;

  const tabs = [
    ['ringkasan', 'Ringkasan'],
    ['transaksi', 'Transaksi'],
    ['dompet', 'Dompet'],
    ...(data.settings.budget ? [['anggaran', 'Anggaran']] : []),
    ...(data.settings.savings ? [['tabungan', 'Tabungan']] : []),
    ['pengaturan', 'Pengaturan'],
  ];
  const current = tabs.some((t) => t[0] === route) ? route : 'ringkasan';

  const ctx = {
    ...data,
    month,
    setMonth,
    openForm: (opts = {}) => setForm(opts),
  };

  const Page = {
    ringkasan: Dashboard,
    transaksi: Transactions,
    dompet: Wallets,
    anggaran: Budgets,
    tabungan: Savings,
    pengaturan: Settings,
  }[current];

  return (
    <DataContext.Provider value={ctx}>
      <Header tabs={tabs} route={current} />
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6">
        <Page />
      </main>
      <button
        onClick={() => setForm({})}
        className="fixed bottom-5 right-5 z-10 h-14 rounded-full bg-alarm px-6 text-base font-bold text-white shadow-lg shadow-black/25 hover:bg-alarm/90"
      >
        + Catat
      </button>
      {form && (
        <TransactionForm
          tx={form.tx}
          initialType={form.type}
          onClose={() => setForm(null)}
          onSaved={(date) => { if (!form.tx) setMonth(monthKey(date)); }}
        />
      )}
    </DataContext.Provider>
  );
}
