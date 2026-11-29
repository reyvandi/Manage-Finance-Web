export default function ProgressBar({ label, right, value, max, color = 'bg-ink dark:bg-[#eef1f3]' }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between gap-2 text-sm">
        <span className="truncate">{label}</span>
        <span className="whitespace-nowrap">{right}</span>
      </div>
      <div className="track">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
