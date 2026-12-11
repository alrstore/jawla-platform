/** أدوات البث — عدّاد تنازلي وسحب عشوائي يعملان من المتصفح.
 *  روابط الأوفرلاي لـ OBS تأتي في المرحلة 5. */
import { useState } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Timer from '../../components/ui/Timer';
import { useTimer } from '../../hooks/useTimer';

export default function StreamTools() {
  const [minutes, setMinutes] = useState(5);
  const [running, setRunning] = useState(false);
  const { seconds } = useTimer(minutes * 60, running);
  const [names, setNames] = useState('');
  const [winner, setWinner] = useState<string | null>(null);

  const draw = () => {
    const list = names
      .split('\n')
      .map((n) => n.trim())
      .filter(Boolean);
    if (list.length === 0) return;
    setWinner(list[Math.floor(Math.random() * list.length)]);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-3xl font-black md:text-4xl">أدوات البث</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted">
        أدوات مساعدة للمقدّم أثناء البث: العدّاد قبل فقرة أو تحدٍ، والسحب
        العشوائي بين المشاركين. طبقات العرض (الأوفرلاي) لـ OBS تأتي في المرحلة 5.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Card>
          <h2 className="font-display text-xl font-black">العدّاد التنازلي</h2>
          <p className="mt-1 text-sm text-muted">الوقت المتبقي قبل الفقرة أو التحدي.</p>
          <div className="mt-5 text-center">
            <Timer seconds={seconds} />
          </div>
          <div className="mt-5 flex items-center gap-3">
            <label htmlFor="cd-minutes" className="text-sm font-black">الدقائق:</label>
            <input
              id="cd-minutes"
              type="number"
              min={1}
              max={60}
              value={minutes}
              onChange={(e) => setMinutes(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 rounded-xl border border-surface bg-brand-night px-3 py-2 text-center font-latin font-black focus:border-brand-blue focus:outline-none"
              dir="ltr"
            />
            <Button onClick={() => setRunning((v) => !v)}>
              {running ? 'إيقاف' : 'ابدأ العدّاد'}
            </Button>
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-xl font-black">السحب العشوائي</h2>
          <p className="mt-1 text-sm text-muted">
            اكتب اسماً في كل سطر، ثم اسحب فائزاً عشوائياً.
          </p>
          <textarea
            value={names}
            onChange={(e) => setNames(e.target.value)}
            rows={5}
            placeholder={'أحمد\nليلى\nعمر\nسارة'}
            className="mt-4 w-full rounded-xl border border-surface bg-brand-night px-4 py-3 text-white placeholder:text-muted focus:border-brand-blue focus:outline-none"
          />
          <Button onClick={draw} className="mt-3 w-full">
            اسحب فائزاً
          </Button>
          {winner && (
            <p className="mt-4 rounded-xl bg-brand-mint/15 px-4 py-3 text-center font-display text-lg font-black text-brand-mint">
              الفائز: {winner}
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
