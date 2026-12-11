/** صفحة لعبة معركة الصور — تعريف + إعداد الفريقين + اختيار الوضع.
 *  وضع البث يفتح غرفة برمز (صفحة التشغيل)، واللعب المباشر يلعب
 *  محلياً بدون غرفة. */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DEFAULT_BATTLE_SETTINGS, getGame } from '@jawla/shared';
import GameArt from '../../components/game/GameArt';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

export default function BattlePicturesPage() {
  const game = getGame('battle-pictures');
  const navigate = useNavigate();
  const [name0, setName0] = useState('فريق النار');
  const [name1, setName1] = useState('فريق البحر');
  const [mode, setMode] = useState<'stream' | 'direct'>('stream');

  if (!game) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-black">اللعبة غير موجودة</h1>
        <Link to="/stream-games" className="mt-6 inline-block">
          <Button>كل الألعاب</Button>
        </Link>
      </div>
    );
  }

  const start = () => {
    const names: [string, string] = [
      name0.trim() || 'فريق النار',
      name1.trim() || 'فريق البحر',
    ];
    if (mode === 'direct') {
      navigate('/games/battle-pictures/play', { state: { teamNames: names } });
    } else {
      navigate(`/games/launch?game=${game.slug}`);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="overflow-hidden rounded-2xl border border-surface">
        <div className="aspect-[16/7]">
          <GameArt game={game} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-black md:text-4xl">{game.name}</h1>
        <span className="rounded-full bg-brand-mint px-3 py-1 text-xs font-black text-brand-night">
          جاهزة
        </span>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black text-muted">
          ألعاب بث
        </span>
      </div>

      <p className="mt-4 max-w-2xl text-base leading-8 text-muted">{game.description}</p>

      <div className="mt-6 grid max-w-lg grid-cols-3 gap-3 text-center">
        <Card>
          <div className="font-latin text-2xl font-black text-brand-blue2" dir="ltr">
            {DEFAULT_BATTLE_SETTINGS.rounds}
          </div>
          <div className="text-xs text-muted">جولات</div>
        </Card>
        <Card>
          <div className="font-latin text-2xl font-black text-brand-blue2" dir="ltr">
            {DEFAULT_BATTLE_SETTINGS.roundSeconds}s
          </div>
          <div className="text-xs text-muted">ثانية للجولة</div>
        </Card>
        <Card>
          <div className="font-latin text-2xl font-black text-brand-blue2" dir="ltr">
            {DEFAULT_BATTLE_SETTINGS.raidPoints}
          </div>
          <div className="text-xs text-muted">نقطة تسرقها الغارة</div>
        </Card>
      </div>

      <Card className="mt-8">
        <h2 className="font-display text-lg font-black">كيف تلعب؟</h2>
        <ol className="mt-3 space-y-2 text-sm leading-8 text-muted">
          <li>
            <b className="text-white">1 — خمّن بسرعة:</b> كل مربع بينكشف بينقص من
            نقاط الصورة. الإجابة المبكرة تساوي أكثر (
            {DEFAULT_BATTLE_SETTINGS.basePoints} نقطة بالبداية، −
            {DEFAULT_BATTLE_SETTINGS.revealPenalty} لكل مربع، −
            {DEFAULT_BATTLE_SETTINGS.hintPenalty} لكل تلميح).
          </li>
          <li>
            <b className="text-white">2 — اغزُ أو ثبّت:</b> بعد الإجابة الصحيحة،
            غارة تسرق {DEFAULT_BATTLE_SETTINGS.raidPoints} نقطة من الخصم — إلا
            إذا صدّها بالدرع.
          </li>
          <li>
            <b className="text-white">3 — اكسب دروعاً:</b> كل فريق يبدأ بـ
            {DEFAULT_BATTLE_SETTINGS.startShields === 1
              ? 'درع واحد'
              : `${DEFAULT_BATTLE_SETTINGS.startShields} دروع`}
            ، و{DEFAULT_BATTLE_SETTINGS.streakForShield} إجابات صحيحة متتالية
            تكسبه درعاً إضافياً.
          </li>
        </ol>
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-lg font-black">أسماء الفريقين</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bp-page-name0" className="mb-1.5 block text-sm font-black">
              الفريق الأول (النار)
            </label>
            <input
              id="bp-page-name0"
              value={name0}
              onChange={(e) => setName0(e.target.value)}
              maxLength={24}
              className="w-full rounded-xl border border-surface bg-brand-night px-4 py-3 font-black text-white focus:border-brand-blue focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="bp-page-name1" className="mb-1.5 block text-sm font-black">
              الفريق الثاني (البحر)
            </label>
            <input
              id="bp-page-name1"
              value={name1}
              onChange={(e) => setName1(e.target.value)}
              maxLength={24}
              className="w-full rounded-xl border border-surface bg-brand-night px-4 py-3 font-black text-white focus:border-brand-blue focus:outline-none"
            />
          </div>
        </div>

        <h3 className="mt-6 font-display text-base font-black">طريقة اللعب</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setMode('stream')}
            className={`rounded-xl border-2 px-4 py-3 text-right font-black transition ${
              mode === 'stream'
                ? 'border-brand-blue bg-brand-blue/15 text-white'
                : 'border-surface bg-brand-night text-muted hover:text-white'
            }`}
          >
            وضع البث — المضيف يحكّم
            <span className="block text-xs font-bold text-muted">
              المشاهدون يجيبون في الشات، والهوست يضغط زر الفريق الصح
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMode('direct')}
            className={`rounded-xl border-2 px-4 py-3 text-right font-black transition ${
              mode === 'direct'
                ? 'border-brand-blue bg-brand-blue/15 text-white'
                : 'border-surface bg-brand-night text-muted hover:text-white'
            }`}
          >
            لعب مباشر — كتابة الإجابة
            <span className="block text-xs font-bold text-muted">
              الفريق صاحب الدور يكتب الإجابة هنا، بدون غرفة
            </span>
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={start} className="py-3.5 text-base">
            {mode === 'direct' ? 'ابدأ اللعب المباشر' : 'افتح غرفة بث'}
          </Button>
          <Link to="/join">
            <Button variant="outline" className="py-3.5">
              ادخل غرفة بكود
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
