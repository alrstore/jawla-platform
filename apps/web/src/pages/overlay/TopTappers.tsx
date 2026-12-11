/** أوفرلاي أكثر النقرات — صفحة عرض خفيفة تُضاف لـ OBS كمصدر متصفح.
 *  المرحلة 1: بيانات تجريبية. الربط الحي يأتي في المرحلة 5. */
export default function TopTappers() {
  const tappers = [
    { name: 'لاعب 1', taps: 1240 },
    { name: 'لاعب 2', taps: 980 },
    { name: 'لاعب 3', taps: 860 },
    { name: 'لاعب 4', taps: 720 },
    { name: 'لاعب 5', taps: 640 },
  ];
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-night p-6">
      <h1 className="font-display text-3xl font-black">أكثر النقّارين</h1>
      <ol className="mt-8 w-full max-w-md space-y-3">
        {tappers.map((t, i) => (
          <li
            key={t.name}
            className="flex items-center justify-between rounded-2xl border border-surface bg-brand-surface px-5 py-3"
          >
            <span className="flex items-center gap-3">
              <span className="font-latin text-xl font-black text-brand-blue2" dir="ltr">
                #{i + 1}
              </span>
              <span className="font-display font-black">{t.name}</span>
            </span>
            <span className="font-latin text-xl font-black" dir="ltr">{t.taps}</span>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-xs text-muted">أوفرلاي جولة — بيانات تجريبية</p>
    </div>
  );
}
