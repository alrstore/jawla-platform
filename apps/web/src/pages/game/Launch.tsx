/** تشغيل لعبة — إعدادات + إنشاء غرفة حقيقية عبر الخادم (المرحلة 1).
 *  الغرفة تُحفظ بذاكرة الخادم المؤقتة؛ قاعدة البيانات لاحقاً. */
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DEFAULT_ROOM_SETTINGS, getGame } from '@jawla/shared';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { api } from '../../api/client';
import { getSession } from '../../store/auth';

export default function Launch() {
  const [params] = useSearchParams();
  const gameSlug = params.get('game') ?? 'battle-pictures';
  const game = getGame(gameSlug);
  const [duration, setDuration] = useState(DEFAULT_ROOM_SETTINGS.durationMinutes);
  const [perTeam, setPerTeam] = useState(DEFAULT_ROOM_SETTINGS.perTeam);
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!game) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-black">لعبة غير معروفة</h1>
        <Link to="/stream-games" className="mt-6 inline-block">
          <Button>كل الألعاب</Button>
        </Link>
      </div>
    );
  }

  const create = async () => {
    setLoading(true);
    setError(null);
    try {
      const session = getSession();
      const room = await api.createRoom({
        gameSlug: game.slug,
        hostId: session?.qId ? String(session.qId) : 'host-local',
        hostName: session?.name ?? 'الهوست',
        settings: { durationMinutes: duration, perTeam },
      });
      setCode(room.code);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'تعذّر إنشاء الغرفة — تأكد أن الخادم يعمل',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-3xl font-black">تشغيل: {game.name}</h1>
      <p className="mt-2 leading-8 text-muted">{game.description}</p>

      <Card className="mt-6">
        <h2 className="font-display text-lg font-black">إعدادات الجولة</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="duration" className="mb-1.5 block text-sm font-black">
              مدة الجولة (دقيقة): {duration}
            </label>
            <input
              id="duration"
              type="range"
              min={5}
              max={90}
              step={5}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full accent-[#0077FF]"
            />
          </div>
          <div>
            <label htmlFor="per-team" className="mb-1.5 block text-sm font-black">
              لاعبون أساسيون لكل فريق: {perTeam}
            </label>
            <input
              id="per-team"
              type="range"
              min={1}
              max={10}
              value={perTeam}
              onChange={(e) => setPerTeam(Number(e.target.value))}
              className="w-full accent-[#0077FF]"
            />
          </div>
        </div>
        {error && (
          <p className="mt-4 rounded-xl bg-brand-red/15 px-4 py-2.5 text-sm font-black text-brand-red">
            {error}
          </p>
        )}
        <Button onClick={create} disabled={loading} className="mt-6 w-full py-3.5">
          {loading ? 'جارٍ إنشاء الغرفة…' : 'إنشاء الغرفة'}
        </Button>
      </Card>

      {code && (
        <Card className="mt-6 border-brand-mint/50 text-center">
          <p className="text-sm text-muted">رمز الغرفة — شاركه مع جمهورك</p>
          <p className="font-latin mt-2 text-5xl font-black tracking-[0.3em] text-brand-mint" dir="ltr">
            {code}
          </p>
          <p className="mt-3 text-sm leading-7 text-muted">
            اللاعبون يدخلون من صفحة «دخول غرفة بكود» ويكتبون هذا الرمز.
          </p>
          <Link to={`/games/${game.slug}/room/${code}`} className="mt-4 inline-block">
            <Button>افتح شاشة الغرفة</Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
