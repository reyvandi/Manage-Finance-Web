import { useData } from '../hooks/useData';
import { monthLabel, shiftMonth } from '../utils/format';

export default function Header({ tabs, route }) {
  const { month, setMonth } = useData();
  const navBtn = 'h-10 w-10 rounded-lg border border-white/30 text-lg hover:bg-white/10';
  return (
    <header className="bg-ink text-[#e9edf0]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <h1 className="mr-auto whitespace-nowrap text-lg sm:text-2xl">Rey Finance</h1>
        <div className="flex items-center gap-1">
          <button className={navBtn} aria-label="Bulan sebelumnya" onClick={() => setMonth(shiftMonth(month, -1))}>‹</button>
          <span className="min-w-[8rem] sm:min-w-[9.5rem] whitespace-nowrap text-center font-semibold">{monthLabel(month)}</span>
          <button className={navBtn} aria-label="Bulan berikutnya" onClick={() => setMonth(shiftMonth(month, 1))}>›</button>
        </div>
      </div>
      <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
        {tabs.map(([key, label]) => (
          <a
            key={key}
            href={`#${key}`}
            className={`flex-none border-b-[3px] px-3.5 py-2.5 font-medium ${key === route ? 'border-alarm opacity-100' : 'border-transparent opacity-70 hover:opacity-100'}`}
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
