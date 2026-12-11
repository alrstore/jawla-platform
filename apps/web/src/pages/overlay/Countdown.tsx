/** أوفرلاي العدّاد — صفحة عرض خفيفة لـ OBS (5 دقائق افتراضياً). */
import Timer from '../../components/ui/Timer';
import { useTimer } from '../../hooks/useTimer';

export default function OverlayCountdown() {
  const { seconds } = useTimer(5 * 60, true);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-night p-6">
      <h1 className="font-display text-2xl font-black text-muted">تبدأ الجولة بعد</h1>
      <div className="mt-6">
        <Timer seconds={seconds} />
      </div>
      <p className="mt-6 text-xs text-muted">أوفرلاي جولة</p>
    </div>
  );
}
