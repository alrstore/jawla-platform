/** المتصدرون — المرحلة 1: شكل فقط ببيانات تجريبية. */
import Card from '../../components/ui/Card';

export default function Leaderboard() {
  const leaders = [
    { name: 'فريق النار', points: 310 },
    { name: 'فريق البحر', points: 245 },
    { name: 'فريق الصقر', points: 190 },
  ];
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-3xl font-black">المتصدرون</h1>
      <Card className="mt-6">
        <ol className="space-y-3">
          {leaders.map((t, i) => (
            <li
              key={t.name}
              className="flex items-center justify-between rounded-xl border border-surface bg-brand-night px-4 py-3"
            >
              <span className="flex items-center gap-3">
                <span className="font-latin text-lg font-black text-brand-blue2" dir="ltr">
                  #{i + 1}
                </span>
                <span className="font-display font-black">{t.name}</span>
              </span>
              <span className="font-latin font-black" dir="ltr">{t.points}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-muted">بيانات تجريبية للعرض فقط.</p>
      </Card>
    </div>
  );
}
