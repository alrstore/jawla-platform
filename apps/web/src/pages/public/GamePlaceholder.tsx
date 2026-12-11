/** صفحة لعبة واحدة — المرحلة 1: تعريف + رابط التشغيل.
 *  شاشة اللعب الكاملة تُبنى لكل لعبة في المراحل 2 و 3. */
import { Link, useParams } from 'react-router-dom';
import { getGame } from '@jawla/shared';
import GameArt from '../../components/game/GameArt';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

export default function GamePlaceholder() {
  const { slug } = useParams();
  const game = slug ? getGame(slug) : undefined;

  if (!game) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-black">اللعبة غير موجودة</h1>
        <p className="mt-3 text-muted">تأكد من الرابط، أو اختر لعبة من القائمة.</p>
        <Link to="/stream-games" className="mt-6 inline-block">
          <Button>كل الألعاب</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="overflow-hidden rounded-2xl border border-surface">
        <div className="aspect-[16/7]">
          <GameArt game={game} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-black md:text-4xl">{game.name}</h1>
        <span
          className={`rounded-full px-3 py-1 text-xs font-black ${
            game.status === 'ready' ? 'bg-brand-mint text-brand-night' : 'bg-white/10 text-muted'
          }`}
        >
          {game.status === 'ready' ? 'جاهزة' : 'قريباً'}
        </span>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black text-muted">
          {game.kind === 'gathering' ? 'ألعاب تجمعات' : 'ألعاب بث'}
        </span>
      </div>

      <p className="mt-4 max-w-2xl text-base leading-8 text-muted">{game.description}</p>

      <div className="mt-6 grid max-w-lg grid-cols-3 gap-3 text-center">
        <Card>
          <div className="font-latin text-2xl font-black text-brand-blue2" dir="ltr">
            {game.minPlayers}
          </div>
          <div className="text-xs text-muted">أقل عدد لاعبين</div>
        </Card>
        <Card>
          <div className="font-latin text-2xl font-black text-brand-blue2" dir="ltr">
            {game.maxPlayers}
          </div>
          <div className="text-xs text-muted">أكبر عدد لاعبين</div>
        </Card>
        <Card>
          <div className="font-latin text-2xl font-black text-brand-blue2" dir="ltr">
            {game.status === 'ready' ? '✓' : '…'}
          </div>
          <div className="text-xs text-muted">الحالة</div>
        </Card>
      </div>

      {game.status === 'ready' ? (
        <div className="mt-8">
          <Card className="border-brand-blue/40">
            <h2 className="font-display text-lg font-black">هذه اللعبة جاهزة</h2>
            <p className="mt-2 text-sm leading-7 text-muted">
              النسخة الكاملة من اللعبة (شاشة الهوست + شاشة الهاتف) تُنقل إلى هذا
              الهيكل في المرحلة 2. الآن تقدر تفتح غرفة تجريبية وتشوف رمز الغرفة
              والانضمام اللحظي يعملان.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to={`/games/launch?game=${game.slug}`}>
                <Button>افتح غرفة للعبة</Button>
              </Link>
              <Link to="/join">
                <Button variant="outline">ادخل غرفة بكود</Button>
              </Link>
            </div>
          </Card>
        </div>
      ) : (
        <div className="mt-8">
          <Card>
            <h2 className="font-display text-lg font-black">قريباً — تُبنى لعبة ورا لعبة</h2>
            <p className="mt-2 text-sm leading-7 text-muted">
              هذه اللعبة من المرحلة 3. الترتيب: الحرباء أولاً، ثم باقي الألعاب
              واحدة ورا واحدة، كل واحدة تُبنى وتُختبر وحدها قبل الانتقال للي
              بعدها.
            </p>
            <Link to="/stream-games" className="mt-4 inline-block">
              <Button variant="outline">رجوع لقائمة الألعاب</Button>
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}
