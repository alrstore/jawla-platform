/** شاشة لعبة معركة الصور — لوحة النقاط + الصورة المخفية + لوحة التحكم.
 *  تعمل بوضعين بنفس الواجهة: غرفة بث (هوست + لاعبون عبر Socket.IO)
 *  ولعب مباشر (محلي بدون غرفة). هوية جولة فقط. */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DEFAULT_BATTLE_SETTINGS,
  battleWinner,
  battleWorth,
  getBattlePicture,
} from '@jawla/shared';
import type {
  BattleGameState,
  BattleSettings,
  BattleTeamState,
} from '@jawla/shared';
import type { BattleController } from './logic';
import { PictureScene } from './pictures';
import {
  StreamerSettingsPanel,
  StreamerSettingsSummary,
} from '../../components/game/StreamerSettingsPanel';
import type { SettingsField } from '../../components/game/StreamerSettingsPanel';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const FIRE = '#FF5A5F';
const SEA = '#00B7FF';

/* ---------------- حقول إعدادات الستريمر ---------------- */

function battleFields(
  settings: BattleSettings,
  patch: (p: Partial<BattleSettings>) => void,
  lockRounds = false,
): SettingsField[] {
  return [
    {
      key: 'rounds',
      label: 'عدد الجولات',
      kind: 'number',
      value: settings.rounds,
      min: 1,
      max: 20,
      hint: 'قبل البدء فقط',
      disabled: lockRounds,
      onChange: (v) => patch({ rounds: v as number }),
    },
    {
      key: 'roundSeconds',
      label: 'ثواني الجولة',
      kind: 'number',
      value: settings.roundSeconds,
      min: 10,
      max: 120,
      onChange: (v) => patch({ roundSeconds: v as number }),
    },
    {
      key: 'stealSeconds',
      label: 'ثواني فرصة السرقة',
      kind: 'number',
      value: settings.stealSeconds,
      min: 5,
      max: 60,
      onChange: (v) => patch({ stealSeconds: v as number }),
    },
    {
      key: 'basePoints',
      label: 'قيمة الصورة بالبداية',
      kind: 'number',
      value: settings.basePoints,
      min: 10,
      max: 500,
      step: 5,
      onChange: (v) => patch({ basePoints: v as number }),
    },
    {
      key: 'revealPenalty',
      label: 'كم نقطة ينقص كل مربع مكشوف',
      kind: 'number',
      value: settings.revealPenalty,
      min: 0,
      max: 50,
      onChange: (v) => patch({ revealPenalty: v as number }),
    },
    {
      key: 'hintPenalty',
      label: 'كم نقطة ينقص كل تلميح',
      kind: 'number',
      value: settings.hintPenalty,
      min: 0,
      max: 100,
      step: 5,
      onChange: (v) => patch({ hintPenalty: v as number }),
    },
    {
      key: 'minPoints',
      label: 'أقل قيمة للصورة',
      kind: 'number',
      value: settings.minPoints,
      min: 0,
      max: 100,
      step: 5,
      onChange: (v) => patch({ minPoints: v as number }),
    },
    {
      key: 'raidPoints',
      label: 'كم نقطة تسرق الغارة',
      kind: 'number',
      value: settings.raidPoints,
      min: 0,
      max: 200,
      step: 5,
      onChange: (v) => patch({ raidPoints: v as number }),
    },
    {
      key: 'startShields',
      label: 'دروع البداية لكل فريق',
      kind: 'number',
      value: settings.startShields,
      min: 0,
      max: 5,
      onChange: (v) => patch({ startShields: v as number }),
    },
    {
      key: 'startRaids',
      label: 'غارات البداية لكل فريق',
      kind: 'number',
      value: settings.startRaids,
      min: 0,
      max: 5,
      onChange: (v) => patch({ startRaids: v as number }),
    },
    {
      key: 'streakForShield',
      label: 'إجابات متتالية تكسب درعاً',
      kind: 'number',
      value: settings.streakForShield,
      min: 2,
      max: 10,
      onChange: (v) => patch({ streakForShield: v as number }),
    },
    {
      key: 'stealHalf',
      label: 'السرقة بنصف النقاط',
      kind: 'toggle',
      value: settings.stealHalf,
      hint: 'إذا طُفيت، السرقة بالقيمة الكاملة',
      onChange: (v) => patch({ stealHalf: v as boolean }),
    },
  ];
}

function battleSummaryItems(
  settings: BattleSettings,
): { label: string; value: string }[] {
  return [
    { label: 'الجولات', value: `${settings.rounds}` },
    { label: 'الجولة', value: `${settings.roundSeconds} ث` },
    { label: 'الغارة', value: `${settings.raidPoints}` },
    { label: 'التلميح', value: `−${settings.hintPenalty}` },
    { label: 'قيمة الصورة', value: `${settings.basePoints}` },
  ];
}

function FlameIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M12 2.5c.8 3.2-.6 5-2 6.6C8.7 10.6 7.5 12 7.5 14a4.6 4.6 0 0 0 9 0c0-1.6-.7-2.9-1.6-4.2-.3 1-.9 1.8-1.9 2.3.4-3.2-.2-6.6-1-9.6Z" />
    </svg>
  );
}

function WaveIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
      <path d="M2 8c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0 3.5-1.8 5-.6" />
      <path d="M2 13.5c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0 3.5-1.8 5-.6" />
      <path d="M2 19c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0 3.5-1.8 5-.6" />
    </svg>
  );
}

/* ---------------- لوحة النقاط ---------------- */

function TeamCard({
  team,
  color,
  icon,
  active,
}: {
  team: BattleTeamState;
  color: string;
  icon: React.ReactNode;
  active: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-surface bg-brand-surface p-3 md:p-4 ${
        active ? 'ring-2 ring-brand-gold' : ''
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white"
          style={{ background: color }}
        >
          {icon}
        </span>
        <span className="truncate font-display text-base font-black md:text-lg">
          {team.name}
        </span>
        {active && (
          <span className="mr-auto shrink-0 rounded-full bg-brand-gold px-2.5 py-0.5 text-[11px] font-black text-brand-night">
            دورهم
          </span>
        )}
      </div>
      <div className="font-latin mt-1 text-4xl font-black md:text-5xl" dir="ltr">
        {team.score}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-black text-muted">
        <span className="rounded-full bg-white/10 px-2 py-0.5">الدروع: {team.shields}</span>
        <span className="rounded-full bg-white/10 px-2 py-0.5">سلسلة: {team.streak}</span>
        <span className="rounded-full bg-white/10 px-2 py-0.5">غارات: {team.raids}</span>
      </div>
    </div>
  );
}

function Scoreboard({ state }: { state: BattleGameState }) {
  const item = getBattlePicture(state.itemId);
  const playing = state.phase === 'play' || state.phase === 'steal';
  return (
    <div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2 md:gap-3">
        <TeamCard team={state.teams[0]} color={FIRE} icon={<FlameIcon />} active={playing && state.turn === 0} />
        <div className="flex min-w-[92px] flex-col items-center justify-center rounded-2xl bg-brand-night2 px-3 py-2 text-center md:min-w-[140px]">
          <span className="text-xs font-black text-muted">
            الجولة {state.round + 1} من {state.deck.length}
          </span>
          <span
            className={`font-latin text-3xl font-black md:text-4xl ${
              state.timeLeft <= 10 && playing ? 'text-brand-red' : ''
            }`}
            dir="ltr"
          >
            {Math.ceil(state.timeLeft)}
          </span>
          <span className="mt-1 rounded-full bg-brand-gold/20 px-3 py-0.5 text-xs font-black text-brand-gold">
            {item?.cat ?? '—'}
          </span>
        </div>
        <TeamCard team={state.teams[1]} color={SEA} icon={<WaveIcon />} active={playing && state.turn === 1} />
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-[width] duration-200 ${
            state.timeLeft <= 10 && playing ? 'bg-brand-red' : 'bg-brand-gradient'
          }`}
          style={{ width: `${Math.max(0, Math.min(100, (state.timeLeft / state.timeTotal) * 100))}%` }}
        />
      </div>
    </div>
  );
}

/* ---------------- الصورة والمربعات ---------------- */

function Board({ state }: { state: BattleGameState }) {
  const item = getBattlePicture(state.itemId);
  const showAnswer =
    state.phase === 'reveal' ||
    state.phase === 'raid-choice' ||
    state.phase === 'raid-decide';
  const turnText =
    state.phase === 'steal'
      ? `فرصة السرقة لـ${state.teams[state.turn].name} — نصف النقاط`
      : state.phase === 'play'
        ? `الدور على ${state.teams[state.turn].name}`
        : '';
  return (
    <div className="overflow-hidden rounded-2xl border border-surface bg-brand-night2">
      <div className="relative aspect-[10/7]">
        {item && <PictureScene id={item.id} label="صورة مخفية للتخمين" />}
        <div className="absolute inset-0 grid grid-cols-4 grid-rows-3 gap-1.5 p-1.5">
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className={`flex items-center justify-center rounded-lg bg-[#223140]/95 text-2xl font-black text-white/50 transition-all duration-500 ${
                state.revealed.includes(i) ? 'scale-75 opacity-0' : ''
              }`}
            >
              ؟
            </div>
          ))}
        </div>
        {showAnswer && item && (
          <div className="absolute inset-x-3 bottom-3 rounded-xl bg-black/80 px-4 py-3 text-center backdrop-blur">
            <div className="font-display text-2xl font-black md:text-3xl">{item.answer}</div>
            <div className="text-sm font-black text-brand-gold">
              {state.lastWinner !== null
                ? `${state.teams[state.lastWinner].name} +${state.lastPts} نقطة`
                : 'ما حدا أخذ نقاط هالجولة'}
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
        <span className="rounded-full bg-brand-gold/20 px-3 py-1 font-black text-brand-gold">
          قيمة الصورة الآن: {battleWorth(state)} نقطة
        </span>
        <span className="font-black text-muted">{turnText}</span>
      </div>
    </div>
  );
}

/* ---------------- أدوات الهوست ---------------- */

function Tools({ controller }: { controller: BattleController }) {
  const { state, sendAction } = controller;
  const [confirmEnd, setConfirmEnd] = useState(false);
  if (!state) return null;
  const item = getBattlePicture(state.itemId);
  const hintsLeft = item ? item.hints.length - state.hintsUsed : 0;
  return (
    <div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => sendAction({ type: 'hint' })}
          disabled={hintsLeft <= 0}
          className="rounded-xl bg-white/10 px-3 py-2.5 text-sm font-black transition hover:bg-white/15 disabled:opacity-40"
        >
          تلميح (−{state.settings.hintPenalty}) · بقي {hintsLeft}
        </button>
        <button
          type="button"
          onClick={() => sendAction({ type: 'reveal' })}
          disabled={state.revealed.length >= 11}
          className="rounded-xl bg-white/10 px-3 py-2.5 text-sm font-black transition hover:bg-white/15 disabled:opacity-40"
        >
          اكشف مربعاً (−{state.settings.revealPenalty})
        </button>
        <button
          type="button"
          onClick={() => sendAction(state.paused ? { type: 'resume' } : { type: 'pause' })}
          className="rounded-xl bg-white/10 px-3 py-2.5 text-sm font-black transition hover:bg-white/15"
        >
          {state.paused ? 'استئناف' : 'إيقاف مؤقت'}
        </button>
        <button
          type="button"
          onClick={() => {
            if (confirmEnd) {
              setConfirmEnd(false);
              sendAction({ type: 'end' });
            } else {
              setConfirmEnd(true);
              setTimeout(() => setConfirmEnd(false), 4000);
            }
          }}
          className={`rounded-xl px-3 py-2.5 text-sm font-black transition ${
            confirmEnd ? 'bg-brand-red text-white' : 'bg-white/10 hover:bg-white/15'
          }`}
        >
          {confirmEnd ? 'أكيد؟ اضغط تاني للإنهاء' : 'إنهاء اللعبة'}
        </button>
      </div>
      {state.hintsUsed > 0 && item && (
        <div className="mt-3 rounded-xl border border-brand-gold/40 bg-brand-gold/10 px-4 py-3 text-sm leading-7">
          {item.hints.slice(0, state.hintsUsed).map((h, i) => (
            <div key={i}>
              <b className="text-brand-gold">تلميح {i + 1}:</b> {h}
            </div>
          ))}
        </div>
      )}
      {state.paused && (
        <p className="mt-3 rounded-xl bg-brand-gold/15 px-4 py-2 text-center text-sm font-black text-brand-gold">
          اللعبة متوقفة مؤقتاً
        </p>
      )}
    </div>
  );
}

/** زر «الإجابة للمضيف» — اضغط مطوّلاً لتشوف الإجابة (هوست البث فقط). */
function PeekButton({ controller }: { controller: BattleController }) {
  const [show, setShow] = useState(false);
  const answer = controller.hostAnswer;
  return (
    <button
      type="button"
      className="mt-4 w-full rounded-xl border border-dashed border-white/25 px-4 py-2.5 text-sm font-black text-muted transition hover:bg-white/5"
      onPointerDown={(e) => {
        e.preventDefault();
        setShow(true);
      }}
      onPointerUp={() => setShow(false)}
      onPointerLeave={() => setShow(false)}
      onPointerCancel={() => setShow(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {show ? `الإجابة: ${answer ?? '…'}` : 'اضغط مطوّلاً: الإجابة للمضيف'}
    </button>
  );
}

function AnswerForm({
  controller,
  label,
}: {
  controller: BattleController;
  label: string;
}) {
  const [value, setValue] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim()) return;
        controller.sendAnswer(value);
        setValue('');
      }}
    >
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="شو الصورة؟"
          autoComplete="off"
          maxLength={40}
          className="min-w-0 flex-1 rounded-xl border border-surface bg-brand-night px-4 py-3 text-base font-black text-white placeholder:text-muted focus:border-brand-blue focus:outline-none"
          aria-label={label}
        />
        <Button type="submit" className="shrink-0">
          تحقق
        </Button>
      </div>
      {controller.feedback && (
        <p className="mt-2 text-center text-sm font-black text-brand-red">
          {controller.feedback}
        </p>
      )}
    </form>
  );
}

/* ---------------- لوحة التحكم حسب المرحلة ---------------- */

function Panel({ controller }: { controller: BattleController }) {
  const { state, isHost, myTeam, sendAction } = controller;
  const [showSettings, setShowSettings] = useState(false);
  if (!state) return null;
  const item = getBattlePicture(state.itemId);
  const winner = state.lastWinner;
  const opp = winner === null ? null : ((1 - winner) as 0 | 1);
  const canRaid =
    winner !== null &&
    opp !== null &&
    state.teams[winner].raids > 0 &&
    state.teams[opp].score >= state.settings.raidPoints;
  const isDirect = state.roomCode === null;

  if (state.phase === 'play' || state.phase === 'steal') {
    const steal = state.phase === 'steal';
    if (isDirect) {
      return (
        <div>
          <h3 className="font-display text-xl font-black">
            {steal ? `فرصة سرقة لـ${state.teams[state.turn].name}` : `دور ${state.teams[state.turn].name}`}
          </h3>
          <p className="mt-1 text-sm leading-7 text-muted">
            {steal
              ? `محاولة واحدة خلال ${state.settings.stealSeconds} ثانية ${state.settings.stealHalf ? 'بنصف النقاط' : 'بالقيمة الكاملة'}.`
              : 'اكتبوا الإجابة. عندكم محاولتان — بعدها الفرصة بتنتقل للفريق الثاني.'}
          </p>
          <div className="mt-4">
            <AnswerForm controller={controller} label="إجابة الفريق" />
            <p className="mt-2 text-center text-xs font-black text-muted">
              محاولات خاطئة: {state.attempts} من 2
            </p>
          </div>
          <button
            type="button"
            onClick={() => sendAction({ type: 'give-up' })}
            className="mt-4 w-full rounded-xl bg-white/10 px-4 py-3 font-black transition hover:bg-white/15"
          >
            {steal ? 'استسلام — اكشف الإجابة' : 'تخطّي — أعطِ الفرصة للفريق الثاني'}
          </button>
          <Tools controller={controller} />
        </div>
      );
    }
    if (isHost) {
      return (
        <div>
          <h3 className="font-display text-xl font-black">
            {steal ? 'فرصة سرقة!' : 'مين بيخمّنها أول؟'}
          </h3>
          <p className="mt-1 text-sm leading-7 text-muted">
            {steal
              ? `انتهى دور الفريق الأول. إذا عرفها ${state.teams[state.turn].name} من الشات خلال ${state.settings.stealSeconds} ثانية بياخد ${state.settings.stealHalf ? 'نصف النقاط' : 'النقاط الكاملة'}.`
              : `المشاهدون يكتبون الإجابة في الشات. اضغط زر الفريق صاحب أول إجابة صحيحة — الدور الأساسي على ${state.teams[state.turn].name}، لكن أي فريق يسبق بياخد النقاط.`}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => sendAction({ type: 'correct', team: 0 })}
              className="rounded-xl px-3 py-4 font-display font-black text-white transition hover:opacity-90"
              style={{ background: FIRE }}
            >
              أجابها {state.teams[0].name}
            </button>
            <button
              type="button"
              onClick={() => sendAction({ type: 'correct', team: 1 })}
              className="rounded-xl px-3 py-4 font-display font-black text-white transition hover:opacity-90"
              style={{ background: SEA }}
            >
              أجابها {state.teams[1].name}
            </button>
          </div>
          <button
            type="button"
            onClick={() => sendAction({ type: 'give-up' })}
            className="mt-2 w-full rounded-xl bg-white/10 px-4 py-3 font-black transition hover:bg-white/15"
          >
            ما حدا عرفها — اكشف الإجابة
          </button>
          <Tools controller={controller} />
          <PeekButton controller={controller} />
        </div>
      );
    }
    // لاعب في غرفة بث
    if (myTeam === null) {
      return (
        <div>
          <h3 className="font-display text-xl font-black">اختر فريقك أولاً</h3>
          <p className="mt-1 text-sm leading-7 text-muted">
            إجابتك الصحيحة تعطي النقاط لفريقك. اختر فريقاً وابدأ التخمين.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => controller.setTeam(0)}
              className="rounded-xl px-3 py-4 font-display font-black text-white transition hover:opacity-90"
              style={{ background: FIRE }}
            >
              فريق {state.teams[0].name}
            </button>
            <button
              type="button"
              onClick={() => controller.setTeam(1)}
              className="rounded-xl px-3 py-4 font-display font-black text-white transition hover:opacity-90"
              style={{ background: SEA }}
            >
              فريق {state.teams[1].name}
            </button>
          </div>
        </div>
      );
    }
    return (
      <div>
        <h3 className="font-display text-xl font-black">
          خمّن مع {state.teams[myTeam].name}
        </h3>
        <p className="mt-1 text-sm leading-7 text-muted">
          {steal
            ? 'فرصة سرقة — إجابتك الصحيحة تعطي فريقك نصف النقاط.'
            : 'اكتب إجابتك. إذا صح، فريقك بياخد النقاط.'}
        </p>
        <div className="mt-4">
          <AnswerForm controller={controller} label="إجابتك" />
        </div>
      </div>
    );
  }

  if (state.phase === 'raid-choice') {
    if (!isHost && !isDirect) {
      return (
        <div>
          <h3 className="font-display text-xl font-black">إجابة صحيحة!</h3>
          <p className="mt-1 text-sm leading-7 text-muted">
            {winner !== null
              ? `${state.teams[winner].name} أخذ ${state.lastPts} نقطة. الفريق الفائز بيقرر: غارة ولا تثبيت؟`
              : ''}
          </p>
        </div>
      );
    }
    return (
      <div>
        <h3 className="font-display text-xl font-black">
          إجابة صحيحة، {winner !== null ? state.teams[winner].name : ''}!
        </h3>
        <p className="mt-1 text-sm leading-7 text-muted">
          الصورة كانت «<b className="text-white">{item?.answer ?? ''}</b>» وأخذتم{' '}
          {state.lastPts} نقطة.
        </p>
        {canRaid && opp !== null ? (
          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={() => sendAction({ type: 'raid' })}
              className="w-full rounded-xl bg-brand-gold px-4 py-3.5 font-display font-black text-brand-night transition hover:opacity-90"
            >
              غارة! اسرقوا {state.settings.raidPoints} نقطة من {state.teams[opp].name}
            </button>
            <button
              type="button"
              onClick={() => sendAction({ type: 'keep' })}
              className="w-full rounded-xl bg-white/10 px-4 py-3 font-black transition hover:bg-white/15"
            >
              تثبيت النقاط بدون غارة
            </button>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-sm leading-7 text-muted">
              {winner !== null && state.teams[winner].raids <= 0
                ? 'ما ضل عندكم غارات.'
                : `نقاط الخصم أقل من ${state.settings.raidPoints}، فما في غارة هالمرة.`}
            </p>
            <button
              type="button"
              onClick={() => sendAction({ type: 'keep' })}
              className="mt-3 w-full rounded-xl bg-brand-gradient px-4 py-3.5 font-display font-black text-white transition hover:opacity-90"
            >
              كمّلوا للجولة التالية
            </button>
          </div>
        )}
      </div>
    );
  }

  if (state.phase === 'raid-decide') {
    if (!isHost && !isDirect) {
      return (
        <div>
          <h3 className="font-display text-xl font-black">غارة!</h3>
          <p className="mt-1 text-sm leading-7 text-muted">
            {winner !== null && opp !== null
              ? `${state.teams[winner].name} بغزو ${state.teams[opp].name} — هل بيصدّها بالدرع؟`
              : ''}
          </p>
        </div>
      );
    }
    return (
      <div>
        <h3 className="font-display text-xl font-black">
          غارة على {opp !== null ? state.teams[opp].name : ''}!
        </h3>
        <p className="mt-1 text-sm leading-7 text-muted">
          {opp !== null
            ? `عندهم ${state.teams[opp].shields} درع. بيستخدموا درعاً ليصدّوا الغارة، ولا بيقبلوا خسارة ${state.settings.raidPoints} نقطة؟`
            : ''}
        </p>
        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={() => sendAction({ type: 'raid-shield' })}
            className="w-full rounded-xl bg-brand-gradient px-4 py-3.5 font-display font-black text-white transition hover:opacity-90"
          >
            استخدام الدرع والصدّ
          </button>
          <button
            type="button"
            onClick={() => sendAction({ type: 'raid-accept' })}
            className="w-full rounded-xl bg-white/10 px-4 py-3 font-black transition hover:bg-white/15"
          >
            قبول الغارة (−{state.settings.raidPoints})
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'reveal') {
    const last = state.round + 1 >= state.deck.length;
    if (!isHost && !isDirect) {
      return (
        <div>
          <h3 className="font-display text-xl font-black">انكشفت الصورة</h3>
          <p className="mt-1 text-sm leading-7 text-muted">
            الإجابة: «<b className="text-white">{item?.answer ?? ''}</b>» —{' '}
            {state.teams[0].name} {state.teams[0].score} × {state.teams[1].score}{' '}
            {state.teams[1].name}
          </p>
          <p className="mt-3 text-sm font-black text-muted">بانتظار الهوست يبدأ الجولة التالية…</p>
        </div>
      );
    }
    return (
      <div>
        <h3 className="font-display text-xl font-black">أحسنتم!</h3>
        <p className="mt-1 text-sm leading-7 text-muted">
          الإجابة: «<b className="text-white">{item?.answer ?? ''}</b>» —{' '}
          {state.teams[0].name} {state.teams[0].score} × {state.teams[1].score}{' '}
          {state.teams[1].name}
        </p>
        <button
          type="button"
          onClick={() => sendAction({ type: 'next' })}
          className="mt-4 w-full rounded-xl bg-brand-gradient px-4 py-3.5 font-display font-black text-white transition hover:opacity-90"
        >
          {last ? 'النتيجة النهائية' : 'الجولة التالية'}
        </button>
        <button
          type="button"
          onClick={() => setShowSettings((v) => !v)}
          className="mt-2 w-full rounded-xl bg-white/10 px-4 py-3 font-black transition hover:bg-white/15"
        >
          {showSettings ? 'إخفاء إعدادات الستريمر' : 'إعدادات الستريمر (بين الجولات)'}
        </button>
        {showSettings && (
          <div className="mt-4 rounded-xl border border-surface bg-brand-night px-4 py-3">
            <StreamerSettingsPanel
              fields={battleFields(
                state.settings,
                (p) => sendAction({ type: 'update-settings', settings: p }),
                true,
              )}
              note="عدد الجولات ثابت بعد البدء — باقي الإعدادات تُطبَّق من الجولة التالية."
            />
          </div>
        )}
      </div>
    );
  }

  return null;
}

/* ---------------- سجل المعركة ---------------- */

function BattleLog({ state }: { state: BattleGameState }) {
  const items = state.log.slice(-6).reverse();
  return (
    <Card className="mt-5">
      <h3 className="font-display text-lg font-black">سجل المعركة</h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-muted">لسا ما صار شي… أول جولة على الطريق.</p>
      ) : (
        <ul className="mt-2 space-y-2 text-sm leading-7 text-muted">
          {items.map((l, i) => (
            <li key={`${i}-${l}`} className="border-b border-dashed border-surface pb-2 last:border-0 last:pb-0">
              <span className="font-black text-brand-gold">•</span> {l}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ---------------- شاشة اللوبي ---------------- */

function LobbyView({
  controller,
  onExit,
}: {
  controller: BattleController;
  onExit?: () => void;
}) {
  const { state, room, isHost, myTeam, sendAction, setTeam } = controller;
  const [name0, setName0] = useState(state?.teams[0].name ?? 'فريق النار');
  const [name1, setName1] = useState(state?.teams[1].name ?? 'فريق البحر');
  const [settings, setSettings] = useState<BattleSettings>(
    state?.settings ?? DEFAULT_BATTLE_SETTINGS,
  );
  const isDirect = state?.roomCode === null;

  useEffect(() => {
    if (state?.phase === 'lobby' && state.settings) {
      setSettings(state.settings);
      setName0(state.teams[0].name);
      setName1(state.teams[1].name);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.settings]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-3xl font-black">معركة الصور</h1>
      <p className="mt-2 leading-8 text-muted">
        صورة مخفية ورا مربعات بتنكشف شوي شوي. الفريق اللي بيخمّنها أسرع بياخد نقاط
        أكثر — وبعدها بيقرر: يثبّت نقاطه ولا يغزو الفريق الثاني. {settings.rounds}{' '}
        جولات، {settings.roundSeconds} ثانية للجولة.
      </p>

      {room && (
        <Card className="mt-6 text-center">
          <p className="text-sm text-muted">رمز الغرفة — شاركه مع جمهورك</p>
          <p className="font-latin mt-2 text-5xl font-black tracking-[0.3em] text-brand-mint" dir="ltr">
            {room.code}
          </p>
          <p className="mt-3 text-sm text-muted">اللاعبون بالغرفة: {room.players.length}</p>
        </Card>
      )}

      {(isHost || isDirect) && (
        <Card className="mt-6">
          <h2 className="font-display text-lg font-black">أسماء الفريقين</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bp-name0" className="mb-1.5 block text-sm font-black">
                الفريق الأول (النار)
              </label>
              <input
                id="bp-name0"
                value={name0}
                onChange={(e) => setName0(e.target.value)}
                maxLength={24}
                className="w-full rounded-xl border border-surface bg-brand-night px-4 py-3 font-black text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bp-name1" className="mb-1.5 block text-sm font-black">
                الفريق الثاني (البحر)
              </label>
              <input
                id="bp-name1"
                value={name1}
                onChange={(e) => setName1(e.target.value)}
                maxLength={24}
                className="w-full rounded-xl border border-surface bg-brand-night px-4 py-3 font-black text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-6 border-t border-surface pt-5">
            <StreamerSettingsPanel
              fields={battleFields(settings, (p) =>
                setSettings((s) => ({ ...s, ...p })),
              )}
              note="إعدادات اللعبة — اختر ما يناسب بثك قبل البدء."
            />
          </div>
          <Button
            className="mt-6 w-full py-3.5 text-base"
            onClick={() =>
              sendAction({
                type: 'start',
                mode: isDirect ? 'direct' : 'stream',
                teamNames: [
                  name0.trim() || 'فريق النار',
                  name1.trim() || 'فريق البحر',
                ],
                settings,
              })
            }
          >
            ابدأ المعركة
          </Button>
        </Card>
      )}

      {!isHost && !isDirect && (
        <Card className="mt-6">
          <h2 className="font-display text-lg font-black">بانتظار الهوست يبدأ المعركة…</h2>
          <p className="mt-2 text-sm leading-7 text-muted">
            اختر فريقك من هلأ، حتى إذا عرفت الإجابة تنحسب نقاطها لفريقك.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTeam(0)}
              className={`rounded-xl px-3 py-4 font-display font-black text-white transition ${
                myTeam === 0 ? 'ring-2 ring-white' : 'opacity-90 hover:opacity-100'
              }`}
              style={{ background: FIRE }}
            >
              فريق {state?.teams[0].name ?? 'النار'}
            </button>
            <button
              type="button"
              onClick={() => setTeam(1)}
              className={`rounded-xl px-3 py-4 font-display font-black text-white transition ${
                myTeam === 1 ? 'ring-2 ring-white' : 'opacity-90 hover:opacity-100'
              }`}
              style={{ background: SEA }}
            >
              فريق {state?.teams[1].name ?? 'البحر'}
            </button>
          </div>
          {myTeam !== null && (
            <p className="mt-3 text-center text-sm font-black text-brand-mint">
              أنت مع {state?.teams[myTeam].name}
            </p>
          )}
          {state && (
            <div className="mt-4">
              <StreamerSettingsSummary items={battleSummaryItems(state.settings)} />
            </div>
          )}
        </Card>
      )}

      {onExit && (
        <div className="mt-6 text-center">
          <Link to="/stream-games" className="text-sm font-black text-muted hover:text-white">
            رجوع لقائمة الألعاب
          </Link>
        </div>
      )}
    </div>
  );
}

/* ---------------- شاشة الفائز ---------------- */

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 2.2 + Math.random() * 1.8,
        color: ['#FF5A5F', '#00B7FF', '#FFB020', '#00D9A6', '#FF4FA3'][i % 5],
      })),
    [],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <i
          key={i}
          className="bp-confetti-piece"
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

function WinnerView({
  controller,
  onExit,
}: {
  controller: BattleController;
  onExit?: () => void;
}) {
  const { state, isHost, sendAction } = controller;
  if (!state) return null;
  const w = battleWinner(state);
  const isDirect = state.roomCode === null;
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 text-center">
      {w !== null && <Confetti />}
      <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-brand-gold text-brand-night shadow-lg shadow-brand-gold/40">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-12 w-12" aria-hidden="true">
          <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
          <path d="M7 5H4a1 1 0 0 0-1 1c0 2.2 1.8 4 4 4M17 5h3a1 1 0 0 1 1 1c0 2.2-1.8 4-4 4" />
          <path d="M12 14v3M8.5 20.5h7M10 17h4l.7 3.5H9.3L10 17Z" />
        </svg>
      </div>
      <h1 className="font-display mt-5 text-4xl font-black">
        {w === null ? 'تعادل!' : `الفائز: ${state.teams[w].name}`}
      </h1>
      <p className="mt-2 text-muted">
        {w === null
          ? 'معركة متكافئة حتى آخر صورة.'
          : `حسم المعركة بفارق ${Math.abs(state.teams[0].score - state.teams[1].score)} نقطة.`}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {[0, 1].map((i) => (
          <div
            key={i}
            className={`min-w-[180px] rounded-2xl border border-surface bg-brand-surface px-6 py-4 ${
              w === i ? 'ring-2 ring-brand-gold' : ''
            }`}
          >
            <div className="font-black">{state.teams[i as 0 | 1].name}</div>
            <div className="font-latin text-5xl font-black" dir="ltr">
              {state.teams[i as 0 | 1].score}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 space-y-1 text-sm leading-8 text-muted">
        <p>
          إجابات صحيحة: {state.teams[0].name} {state.teams[0].correct} ×{' '}
          {state.teams[1].correct} {state.teams[1].name}
        </p>
        <p>
          أطول سلسلة: {state.teams[0].name} {state.teams[0].bestStreak} ×{' '}
          {state.teams[1].bestStreak} {state.teams[1].name}
        </p>
        <p>
          غارات ناجحة: {state.teams[0].name} {state.teams[0].raidsWon} ×{' '}
          {state.teams[1].raidsWon} {state.teams[1].name}
        </p>
      </div>
      {(isHost || isDirect) && (
        <Button
          className="mt-8 w-full max-w-sm py-3.5 text-base"
          onClick={() =>
            sendAction({
              type: 'start',
              mode: state.mode,
              teamNames: [state.teams[0].name, state.teams[1].name],
              settings: state.settings,
            })
          }
        >
          مباراة جديدة
        </Button>
      )}
      {onExit && (
        <div className="mt-4">
          <Link to="/stream-games" className="text-sm font-black text-muted hover:text-white">
            رجوع لقائمة الألعاب
          </Link>
        </div>
      )}
    </div>
  );
}

/* ---------------- الشاشة الرئيسية ---------------- */

export default function BattlePicturesGame({
  controller,
  onExit,
}: {
  controller: BattleController;
  onExit?: () => void;
}) {
  const { state, error } = controller;

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-black">معركة الصور</h1>
        <p className="mt-4 rounded-xl bg-brand-red/15 px-4 py-3 text-sm font-black text-brand-red">
          {error} — تأكد أن الخادم يعمل وأن الرمز صحيح.
        </p>
        <Link to="/stream-games" className="mt-6 inline-block">
          <Button>كل الألعاب</Button>
        </Link>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-black">معركة الصور</h1>
        <p className="mt-3 text-muted">جارٍ الاتصال بالغرفة…</p>
      </div>
    );
  }

  if (state.phase === 'lobby') {
    return <LobbyView controller={controller} onExit={onExit} />;
  }

  if (state.phase === 'finished') {
    return <WinnerView controller={controller} onExit={onExit} />;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-black md:text-3xl">معركة الصور</h1>
        {state.roomCode && (
          <span className="text-sm text-muted">
            رمز الغرفة:{' '}
            <span className="font-latin font-black tracking-[0.3em] text-brand-blue2" dir="ltr">
              {state.roomCode}
            </span>
          </span>
        )}
      </div>

      <Scoreboard state={state} />

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <Board state={state} />
        <Card>
          <Panel controller={controller} />
        </Card>
      </div>

      <BattleLog state={state} />
    </div>
  );
}
