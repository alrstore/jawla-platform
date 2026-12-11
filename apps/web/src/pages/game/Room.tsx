/** غرفة اللعبة — حالة لحظية عبر Socket.IO + REST.
 *  المرحلة 1: عرض اللاعبين والحالة. منطق اللعب يأتي مع كل لعبة. */
import { useParams } from 'react-router-dom';
import { getGame } from '@jawla/shared';
import BattlePicturesRoom from '../../games/battle-pictures/BattlePicturesRoom';
import LuckyNumberRoom from '../../games/lucky-number/LuckyNumberRoom';
import Card from '../../components/ui/Card';
import { useRoom } from '../../hooks/useSocket';
import { getSession } from '../../store/auth';

export default function Room() {
  const { slug, code } = useParams();
  const game = slug ? getGame(slug) : undefined;

  // معركة الصور لها شاشة لعب كاملة — تُعرض بدل الغرفة العامة
  if (slug === 'battle-pictures' && code) {
    return <BattlePicturesRoom code={code} />;
  }

  // رقم الحظ لها شاشة لعب كاملة — تُعرض بدل الغرفة العامة
  if (slug === 'lucky-number' && code) {
    return <LuckyNumberRoom code={code} />;
  }

  return <GenericRoom slug={slug} code={code} game={game} />;
}

function GenericRoom({
  slug,
  code,
  game,
}: {
  slug: string | undefined;
  code: string | undefined;
  game: ReturnType<typeof getGame>;
}) {
  const session = getSession();
  const userId = session ? String(session.qId) : 'guest-local';
  const name = session?.name ?? 'ضيف';
  const { room, error } = useRoom(code, userId, name);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-3xl font-black">
        غرفة: {game?.name ?? slug}
      </h1>
      <p className="mt-2 text-muted">
        الرمز:{' '}
        <span className="font-latin font-black tracking-[0.3em] text-brand-blue2" dir="ltr">
          {code}
        </span>
      </p>

      {error && (
        <p className="mt-6 rounded-xl bg-brand-red/15 px-4 py-3 text-sm font-black text-brand-red">
          {error} — تأكد أن الخادم يعمل وأن الرمز صحيح.
        </p>
      )}

      {!room && !error && (
        <p className="mt-6 text-muted">جارٍ الاتصال بالغرفة…</p>
      )}

      {room && (
        <div className="mt-6 space-y-4">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-muted">الحالة</span>
              <span className="rounded-full bg-brand-blue/20 px-3 py-1 text-sm font-black text-brand-blue2">
                {room.status === 'lobby' ? 'بانتظار اللاعبين' : room.status === 'playing' ? 'جارية' : 'منتهية'}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-muted">المدة</span>
              <span className="font-latin font-black" dir="ltr">
                {room.settings.durationMinutes} min
              </span>
            </div>
          </Card>

          <Card>
            <h2 className="font-display text-lg font-black">
              اللاعبون ({room.players.length})
            </h2>
            {room.players.length === 0 ? (
              <p className="mt-2 text-sm text-muted">لا أحد بعد.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {room.players.map((p) => (
                  <li
                    key={p.userId}
                    className="flex items-center justify-between rounded-xl border border-surface bg-brand-night px-4 py-2.5"
                  >
                    <span className="font-black">{p.name}</span>
                    <span className="text-sm text-muted">
                      {p.eliminated ? 'مُقصى' : 'بالغرفة'} ·{' '}
                      <span className="font-latin font-black text-white" dir="ltr">
                        {p.score}
                      </span>{' '}
                      نقطة
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <p className="text-sm leading-7 text-muted">
              شاشة اللعب الكاملة (الأسئلة، المؤقّت، النقاط اللحظية) تُبنى لكل
              لعبة في المراحل 2 و 3. هذه الغرفة تثبت أن الإنشاء والانضمام
              والتحديث اللحظي يعملون.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
