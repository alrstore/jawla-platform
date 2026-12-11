/** مؤقّت تنازلي — يعرض الثواني المتبقية بشكل كبير. */
export default function Timer({ seconds }: { seconds: number }) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const label = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return (
    <div className="inline-flex flex-col items-center rounded-2xl border border-surface bg-brand-surface px-5 py-3">
      <span className="font-latin text-4xl font-black tabular-nums text-white" dir="ltr">
        {label}
      </span>
      <span className="mt-1 text-xs text-muted">الوقت المتبقي</span>
    </div>
  );
}
