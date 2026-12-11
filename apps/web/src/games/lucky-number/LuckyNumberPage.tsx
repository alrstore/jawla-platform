/** صفحة لعبة رقم الحظ — تعريف + إعدادات الستريمر + اختيار الوضع.
 *  وضع البث يفتح غرفة برمز (صفحة التشغيل)، واللعب المباشر يلعب
 *  محلياً بدون غرفة. */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DEFAULT_LUCKY_SETTINGS, getGame } from '@jawla/shared';
import type { LuckySettings } from '@jawla/shared';
import GameArt from '../../components/game/GameArt';
import {
  StreamerSettingsPanel,
} from '../../components/game/StreamerSettingsPanel';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

export default function LuckyNumberPage() {
  const game = getGame('lucky-number');
  const navigate = useNavigate();
  const [settings, setSettings] = useState<LuckySettings>({
    ...DEFAULT_LUCKY_SETTINGS,
  });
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

  const patch = (p: Partial<LuckySettings>) =>
    setSettings((s) => ({ ...s, ...p }));

  const start = () => {
    if (mode === 'direct') {
      navigate('/games/lucky-number/play', { state: { settings } });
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
            {settings.mainPerTeam}+{settings.reservesPerTeam}
          </div>
          <div className="text-xs text-muted">لاعبون لكل فريق</div>
        </Card>
        <Card>
          <div className="font-latin text-2xl font-black text-brand-blue2" dir="ltr">
            {settings.pickSeconds}s
          </div>
          <div className="text-xs text-muted">ثانية لاختيار الإقصاء</div>
        </Card>
        <Card>
          <div className="font-latin text-2xl font-black text-brand-blue2" dir="ltr">
            7/77/777
          </div>
          <div className="text-xs text-muted">تُقصي 1 / 2 / 3</div>
        </Card>
      </div>

      <Card className="mt-8">
        <h2 className="font-display text-lg font-black">كيف تلعب؟</h2>
        <ol className="mt-3 space-y-2 text-sm leading-8 text-muted">
          <li>
            <b className="text-white">1 — اختر ماكينة:</b> اللاعب صاحب الدور يكتب
            1 أو 2 أو 3 في الشات، والدولاب بيدور قدامه.
          </li>
          <li>
            <b className="text-white">2 — السبعات تُقصي:</b> 7 تُقصي لاعباً واحداً
            من الفريق الخصم، 77 لاعبين، 777 ثلاثة — والمُقصي يختار من يُقصي
            برقم اللاعب من الشات.
          </li>
          <li>
            <b className="text-white">3 — الزوج يجيب الاحتياط:</b> أي رقمان
            متشابهان (مثل 55) يدخّلان لاعباً من الاحتياط للفريق.
          </li>
          <li>
            <b className="text-white">4 — الوقت عدوّك:</b> إذا انتهى موقّت الاختيار
            بدون اختيار، المُقصي نفسه يخرج من اللعبة. الفائز هو الفريق اللي
            بيقصي كل أساسيي الخصم.
          </li>
        </ol>
      </Card>

      <Card className="mt-6">
        <StreamerSettingsPanel
          fields={[
            {
              key: 'team0',
              label: 'اسم الفريق الأول',
              kind: 'text',
              value: settings.teamNames[0],
              onChange: (v) =>
                patch({ teamNames: [String(v), settings.teamNames[1]] }),
            },
            {
              key: 'team1',
              label: 'اسم الفريق الثاني',
              kind: 'text',
              value: settings.teamNames[1],
              onChange: (v) =>
                patch({ teamNames: [settings.teamNames[0], String(v)] }),
            },
            {
              key: 'pickSeconds',
              label: 'موقّت اختيار الإقصاء (ثانية)',
              kind: 'number',
              value: settings.pickSeconds,
              min: 5,
              max: 120,
              onChange: (v) => patch({ pickSeconds: v as number }),
            },
            {
              key: 'mainPerTeam',
              label: 'لاعبون أساسيون لكل فريق',
              kind: 'number',
              value: settings.mainPerTeam,
              min: 2,
              max: 8,
              onChange: (v) => patch({ mainPerTeam: v as number }),
            },
            {
              key: 'reservesPerTeam',
              label: 'لاعبون احتياط لكل فريق',
              kind: 'number',
              value: settings.reservesPerTeam,
              min: 0,
              max: 4,
              onChange: (v) => patch({ reservesPerTeam: v as number }),
            },
            {
              key: 'elimSeven',
              label: 'كم لاعباً تُقصي 7',
              kind: 'number',
              value: settings.elimSeven,
              min: 1,
              max: 5,
              onChange: (v) => patch({ elimSeven: v as number }),
            },
            {
              key: 'elimDoubleSeven',
              label: 'كم لاعباً تُقصي 77',
              kind: 'number',
              value: settings.elimDoubleSeven,
              min: 1,
              max: 5,
              onChange: (v) => patch({ elimDoubleSeven: v as number }),
            },
            {
              key: 'elimTripleSeven',
              label: 'كم لاعباً تُقصي 777',
              kind: 'number',
              value: settings.elimTripleSeven,
              min: 1,
              max: 5,
              onChange: (v) => patch({ elimTripleSeven: v as number }),
            },
            {
              key: 'pairBringsReserve',
              label: 'رقمان متشابهان يجيبان لاعباً من الاحتياط',
              kind: 'toggle',
              value: settings.pairBringsReserve,
              onChange: (v) => patch({ pairBringsReserve: v as boolean }),
            },
          ]}
          note="إعداداتك بتتطبق على اللعبة — في وضع البث بتقدر تعدّلها قبل البدء وبين الجولات."
        />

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
              اللاعبون يكتبون في الشات، والهوست يضغط الأرقام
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
            لعب مباشر — على نفس الشاشة
            <span className="block text-xs font-bold text-muted">
              جرّب اللعبة محلياً بدون غرفة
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
