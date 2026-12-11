/** شاشة لعبة رقم الحظ — فريقان ودولاب حظ في المنتصف.
 *  تعمل بوضعين بنفس الواجهة: غرفة بث (هوست + لاعبون عبر Socket.IO)
 *  ولعب مباشر (محلي بدون غرفة). هوية جولة فقط.
 *  الصور الآن أوائل حروف وهمية — صور TikTok الحقيقية تأتي لاحقاً
 *  مع ربط TikTok بحسابات اللاعبين. */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DEFAULT_LUCKY_SETTINGS,
  LUCKY_REVEAL_AUTO_SECONDS,
  aliveMains,
  aliveReserves,
  findLuckyPlayer,
} from '@jawla/shared';
import type {
  LuckyChatStatus,
  LuckyGameState,
  LuckyPlayer,
  LuckySettings,
  LuckyTeamState,
} from '@jawla/shared';
import type { LuckyController } from './logic';
import {
  StreamerSettingsPanel,
  StreamerSettingsSummary,
} from '../../components/game/StreamerSettingsPanel';
import type { SettingsField } from '../../components/game/StreamerSettingsPanel';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const FIRE = '#FF7A18';
const SEA = '#00B7FF';

/* ---------------- حقول إعدادات الستريمر ---------------- */

/** حقول إعدادات رقم الحظ — مشتركة بين صفحة اللعبة وشاشة اللعب
 *  (اللوبي + بين الجولات). أول حقل: كلمة الدخول من شات TikTok. */
export function luckySettingsFields(
  settings: LuckySettings,
  patch: (p: Partial<LuckySettings>) => void,
  includeTeamNames = false,
): SettingsField[] {
  const fields: SettingsField[] = [
    {
      key: 'tiktokUsername',
      label: 'اسم حساب TikTok للستريمر',
      kind: 'text',
      value: settings.tiktokUsername,
      hint: 'بدون @ — الشات بيتربط مباشرة مع بثه، والدخول واللعب تلقائي من الشات',
      onChange: (v) => patch({ tiktokUsername: String(v) }),
    },
    {
      key: 'joinKeyword',
      label: 'كلمة الدخول من شات TikTok',
      kind: 'text',
      value: settings.joinKeyword,
      hint: 'المشاهدون يكتبونها في الشات وبينضموا تلقائياً — يحددها الستريمر',
      onChange: (v) => patch({ joinKeyword: String(v) }),
    },
  ];
  if (includeTeamNames) {
    fields.push(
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
    );
  }
  fields.push(
    {
      key: 'pickSeconds',
      label: 'موقّت اختيار الإقصاء (ثانية)',
      kind: 'number',
      value: settings.pickSeconds,
      min: 5,
      max: 120,
      hint: 'إذا انتهى الوقت بدون اختيار، المُقصي نفسه يخرج من اللعبة',
      onChange: (v) => patch({ pickSeconds: v as number }),
    },
    {
      key: 'mainPerTeam',
      label: 'لاعبون أساسيون لكل فريق',
      kind: 'number',
      value: settings.mainPerTeam,
      min: 2,
      max: 8,
      hint: 'تُطبَّق قبل البدء فقط',
      onChange: (v) => patch({ mainPerTeam: v as number }),
    },
    {
      key: 'reservesPerTeam',
      label: 'لاعبون احتياط لكل فريق',
      kind: 'number',
      value: settings.reservesPerTeam,
      min: 0,
      max: 4,
      hint: 'تُطبَّق قبل البدء فقط',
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
  );
  return fields;
}

function luckySummaryItems(settings: LuckySettings): { label: string; value: string }[] {
  return [
    { label: 'بث TikTok', value: settings.tiktokUsername ? `@${settings.tiktokUsername}` : 'بلا TikTok' },
    { label: 'كلمة الدخول', value: `«${settings.joinKeyword}»` },
    { label: 'موقّت الاختيار', value: `${settings.pickSeconds} ث` },
    { label: 'أساسيون', value: `${settings.mainPerTeam}` },
    { label: 'احتياط', value: `${settings.reservesPerTeam}` },
    {
      label: '7 / 77 / 777',
      value: `${settings.elimSeven} / ${settings.elimDoubleSeven} / ${settings.elimTripleSeven}`,
    },
    { label: 'الزوج يجيب احتياط', value: settings.pairBringsReserve ? 'نعم' : 'لا' },
  ];
}

/* ---------------- الصور والأسماء ---------------- */

function Avatar({
  player,
  size = 'md',
}: {
  player: LuckyPlayer;
  size?: 'sm' | 'md' | 'lg';
}) {
  const cls =
    size === 'lg'
      ? 'h-20 w-20 text-3xl'
      : size === 'sm'
        ? 'h-9 w-9 text-base'
        : 'h-12 w-12 text-xl';
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full border-2 border-white/85 font-display font-black text-white shadow ${cls}`}
      style={{ background: `linear-gradient(135deg, ${player.color}, ${player.color}99)` }}
      aria-label={`صورة ${player.name}`}
    >
      {player.name.charAt(0)}
    </span>
  );
}

function PlayerBox({
  player,
  isTurn,
}: {
  player: LuckyPlayer;
  isTurn: boolean;
}) {
  const out = player.status === 'out';
  return (
    <div
      className={`flex min-w-0 items-center gap-2 overflow-hidden rounded-2xl border bg-[#0B2A5E] p-2 ${
        out ? 'border-surface opacity-40' : 'border-surface'
      } ${isTurn ? 'ring-2 ring-brand-gold' : ''}`}
    >
      <Avatar player={player} />
      <span className="min-w-0 flex-1">
        <span
          className={`block truncate font-display text-base font-black ${
            out ? 'line-through' : ''
          }`}
        >
          {player.name}
        </span>
        <span className="block text-[11px] font-bold text-muted">
          ♪ TikTok{player.tiktokId ? ' • من الشات' : ''}
        </span>
      </span>
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-latin text-base font-black ${
          out ? 'bg-white/20 text-white/60' : 'bg-white text-brand-night'
        }`}
        dir="ltr"
      >
        {player.number || '–'}
      </span>
    </div>
  );
}

function ReserveBox({ player }: { player: LuckyPlayer }) {
  return (
    <div className="flex min-w-0 items-center gap-2 overflow-hidden rounded-2xl border border-dashed border-white/25 bg-[#0B2A5E]/60 p-2">
      <Avatar player={player} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-sm font-black">
          {player.name}
        </span>
        <span className="block text-[11px] font-bold text-muted">
          ♪ TikTok{player.tiktokId ? ' • من الشات' : ''}
        </span>
      </span>
      <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-black text-muted">
        احتياط
      </span>
    </div>
  );
}

function TeamPanel({
  team,
  color,
  active,
  turnPlayerId,
}: {
  team: LuckyTeamState;
  color: string;
  active: boolean;
  turnPlayerId: string | null;
}) {
  const mains = aliveMains(team);
  const outs = team.players.filter((p) => p.status === 'out');
  const reserves = aliveReserves(team);
  return (
    <div
      className={`rounded-2xl border-2 bg-brand-night2/90 p-3 md:p-4 ${
        active ? 'ring-2 ring-brand-gold' : ''
      }`}
      style={{ borderColor: color }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-display text-lg font-black md:text-xl">
          <span
            className="h-4 w-4 shrink-0 rounded-full"
            style={{ background: color }}
          />
          {team.name}
        </span>
        <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-black text-muted">
          {mains.length} لاعبين
        </span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {team.players
          .filter((p) => p.status !== 'reserve')
          .map((p) => (
            <PlayerBox key={p.id} player={p} isTurn={p.id === turnPlayerId} />
          ))}
      </div>
      {outs.length > 0 && (
        <p className="mt-2 text-xs font-black text-muted">
          أُقصي من الفريق: {outs.map((p) => p.name).join('، ')}
        </p>
      )}
      <div className="mt-3">
        <p className="mb-1.5 text-xs font-black text-muted">الاحتياط</p>
        {reserves.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/15 px-3 py-2 text-center text-xs font-black text-muted">
            لا احتياط متبقٍ
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {reserves.map((p) => (
              <ReserveBox key={p.id} player={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- الدولاب ---------------- */

function Reels({
  reels,
  spinning,
}: {
  reels: [number, number, number] | null;
  spinning: boolean;
}) {
  const [shown, setShown] = useState<[number, number, number]>(
    reels ?? [7, 7, 7],
  );
  useEffect(() => {
    if (!spinning) {
      if (reels) setShown(reels);
      return;
    }
    const t = setInterval(() => {
      setShown([
        Math.floor(Math.random() * 10),
        Math.floor(Math.random() * 10),
        Math.floor(Math.random() * 10),
      ]);
    }, 90);
    return () => clearInterval(t);
  }, [spinning, reels]);
  return (
    <div className="flex justify-center gap-2.5 md:gap-3" dir="ltr">
      {shown.map((n, i) => (
        <div
          key={i}
          className="grid h-24 w-20 place-items-center rounded-2xl bg-gradient-to-b from-white to-[#DCE8F8] font-latin text-6xl font-black text-brand-night shadow-[0_0_0_3px_#FFB020,0_8px_24px_rgba(0,0,0,0.45)] md:h-28 md:w-24 md:text-7xl"
        >
          {n}
        </div>
      ))}
    </div>
  );
}

function OutcomeBanner({ state }: { state: LuckyGameState }) {
  const o = state.outcome;
  if (!o) return null;
  const opp = state.teams[(1 - state.turnTeam) as 0 | 1];
  if (o.kind === 'eliminate') {
    return (
      <div className="rounded-xl bg-gradient-to-l from-[#FF5A1F] to-[#FFB020] px-4 py-3 text-center font-display text-xl font-black text-white md:text-2xl">
        {'7'.repeat(o.sevens)}! إقصاء {o.count} {o.count === 1 ? 'لاعب' : 'لاعبين'} من{' '}
        {opp.name}
      </div>
    );
  }
  if (o.kind === 'reserve') {
    const p = findLuckyPlayer(state, o.playerId);
    return (
      <div className="rounded-xl bg-brand-gradient px-4 py-3 text-center font-display text-xl font-black text-white md:text-2xl">
        رقمان متشابهان! دخل {p?.name ?? 'لاعب'} من الاحتياط برقم {p?.number ?? ''}
      </div>
    );
  }
  return (
    <div className="rounded-xl bg-white/10 px-4 py-3 text-center font-display text-xl font-black text-white md:text-2xl">
      ما صار شي هالدور — الدور الجاي أحلى
    </div>
  );
}

function Wheel({ state }: { state: LuckyGameState }) {
  const spinner = findLuckyPlayer(state, state.turnPlayerId);
  const spinning = state.phase === 'spin';
  return (
    <div className="rounded-2xl border-2 border-[#1E6FE8] bg-gradient-to-b from-[#0A2450] to-brand-night2 p-4 text-center md:p-5">
      <h2 className="font-display text-xl font-black text-[#BFE6FF] md:text-2xl">
        دولاب الحظ
      </h2>
      <div className="mt-3">
        <Reels reels={state.reels} spinning={spinning} />
      </div>
      <div className="mt-4">
        {state.phase === 'spin' ? (
          <div className="rounded-xl bg-white/10 px-4 py-3 text-center font-display text-xl font-black text-white">
            الدولاب بيدور…
          </div>
        ) : state.phase === 'play' ? (
          <div className="rounded-xl bg-white/10 px-4 py-3 text-center font-black text-muted">
            بانتظار {spinner?.name ?? 'اللاعب'} يختار ماكينة
          </div>
        ) : (
          <OutcomeBanner state={state} />
        )}
      </div>
      <p className="mt-3 text-sm leading-7 text-muted">
        الدور على <b className="text-[#FF9A3D]">{spinner?.name ?? '—'}</b> — اكتب{' '}
        <b className="text-white">1 أو 2 أو 3</b> في الشات لاختيار الماكينة
      </p>
      {state.machine !== null && (
        <p className="mt-1 text-xs font-black text-muted">
          الماكينة المختارة: <span className="text-white">{state.machine}</span>
        </p>
      )}
    </div>
  );
}

/* ---------------- سجل اللعبة ---------------- */

function LuckyLog({ state }: { state: LuckyGameState }) {
  const items = state.log.slice(-6).reverse();
  return (
    <Card className="mt-5">
      <h3 className="font-display text-lg font-black">سجل اللعبة</h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-muted">لسا ما صار شي… أول دور على الطريق.</p>
      ) : (
        <ul className="mt-2 space-y-2 text-sm leading-7 text-muted">
          {items.map((l, i) => (
            <li
              key={`${i}-${l}`}
              className="border-b border-dashed border-surface pb-2 last:border-0 last:pb-0"
            >
              <span className="font-black text-brand-gold">•</span> {l}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ---------------- شاشة اختيار الإقصاء ---------------- */

function PickView({ controller }: { controller: LuckyController }) {
  const { state, isHost, sendAction } = controller;
  if (!state) return null;
  const picker = findLuckyPlayer(state, state.pickerId);
  const oppTeam = state.teams[(1 - state.turnTeam) as 0 | 1];
  const opponents = aliveMains(oppTeam);
  /** في وضع الشات المتصل لا أحد يضغط — المُقصي يكتب الرقم في الشات.
   *  إن تعذّر الشات يرجع الضغط للهوست كاحتياط. */
  const chatAuto =
    state.chatEntry &&
    (state.chatStatus === 'live' || state.chatStatus === 'simulated');
  const interactive = chatAuto ? false : isHost || state.roomCode === null;
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const pct = Math.max(0, Math.min(100, (state.timeLeft / state.timeTotal) * 100));
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-black md:text-3xl">
          رقم الحظ — <span className="text-brand-blue2">اختيار الإقصاء</span>
        </h1>
        {state.roomCode && (
          <span className="text-sm text-muted">
            رمز الغرفة:{' '}
            <span className="font-latin font-black tracking-[0.3em] text-brand-blue2" dir="ltr">
              {state.roomCode}
            </span>
          </span>
        )}
      </div>

      <div className="rounded-2xl border-2 border-[#FF7A18] bg-brand-night2/90 p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-4">
          {picker && <Avatar player={picker} size="lg" />}
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-black md:text-3xl">
              <span className="text-[#FF9A3D]">{picker?.name ?? 'اللاعب'}</span> يختار من
              يقصي
            </h2>
            <p className="mt-1 text-sm leading-7 text-muted">
              {state.outcome?.kind === 'eliminate'
                ? `حصل على ${'7'.repeat(state.outcome.sevens)} — إقصاء ${state.outcome.count} ${state.outcome.count === 1 ? 'لاعب' : 'لاعبين'} من ${oppTeam.name} • اكتب رقم اللاعب في الشات`
                : 'اختر من يُقصى'}
              {state.pickRemaining > 1 && ` • بقي ${state.pickRemaining} للاختيار`}
            </p>
          </div>
          <div className="text-center">
            <div className="mx-auto grid h-24 w-24 place-items-center rounded-full border-[5px] border-[#FFB020] bg-[#0A2450] font-latin text-5xl font-black text-[#FFD166]">
              {secs}
            </div>
            <p className="mt-1 text-xs font-black text-[#FFD166]">ثانية متبقية</p>
          </div>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#FF5A1F] to-[#FFB020] transition-[width] duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-3 rounded-xl border border-[#FF5A5A]/40 bg-[#FF5A5A]/10 px-4 py-2.5 text-center font-black text-[#FF9A9A]">
          إذا انتهى الوقت بدون اختيار، {picker?.name ?? 'اللاعب'} نفسه يخرج من
          اللعبة
        </p>
      </div>

      <h3 className="mt-6 text-center font-display text-xl font-black text-[#BFE6FF]">
        من {oppTeam.name} — اختر{' '}
        {state.outcome?.kind === 'eliminate' ? state.outcome.count : ''} للاقصاء
      </h3>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {opponents.map((p) => (
          <button
            key={p.id}
            type="button"
            disabled={!interactive}
            onClick={() => sendAction({ type: 'pick', number: p.number })}
            className="relative rounded-2xl border-2 border-surface bg-[#0B2A5E] px-3 py-5 text-center transition hover:border-[#FFB020] hover:shadow-lg disabled:cursor-default disabled:hover:border-surface"
          >
            <span
              className="absolute top-3 left-3 grid h-8 w-8 place-items-center rounded-full bg-[#4DD2FF] font-latin text-base font-black text-brand-night"
              dir="ltr"
            >
              {p.number}
            </span>
            <span className="mx-auto block w-fit">
              <Avatar player={p} size="lg" />
            </span>
            <span className="mt-3 block font-display text-xl font-black">{p.name}</span>
            <span className="mt-1 block text-xs font-bold text-muted">♪ TikTok</span>
          </button>
        ))}
      </div>
      <p className="mt-5 text-center text-sm font-black text-muted">
        {chatAuto
          ? `بانتظار ${picker?.name ?? 'اللاعب'} يكتب رقم اللاعب في الشات…`
          : interactive
            ? 'اضغط بطاقة اللاعب — أو اكتب رقمه في الشات ويضغطه الهوست'
            : `بانتظار ${picker?.name ?? 'اللاعب'} يختار من الشات…`}
      </p>
    </div>
  );
}

/* ---------------- حالة شات TikTok (تلقائي — بلا إضافة يدوية) ---------------- */

/** بطاقة حالة الشات: الحساب المتصل، حالة الاتصال، كلمة الدخول،
 *  وعدد المنضمين تلقائياً. الدخول تلقائي بالكامل — لا إضافة يدوية. */
function ChatStatusCard({ state }: { state: LuckyGameState }) {
  const labels: Record<LuckyChatStatus, { text: string; cls: string }> = {
    off: { text: 'غير متصل', cls: 'bg-white/10 text-muted' },
    connecting: { text: 'بيتصل…', cls: 'bg-[#FFB020]/20 text-[#FFD166]' },
    live: { text: 'متصل بالبث', cls: 'bg-[#00D9A6]/20 text-[#00D9A6]' },
    error: { text: 'تعذّر الاتصال', cls: 'bg-brand-red/20 text-brand-red' },
    simulated: { text: 'محاكاة (تجريبي)', cls: 'bg-[#00B7FF]/20 text-[#4DD2FF]' },
  };
  const st = labels[state.chatStatus];
  const joined = state.addedPlayers.length;
  return (
    <div>
      {state.chatEntry ? (
        <div>
          <p className="flex flex-wrap items-center gap-2 text-sm leading-7">
            <span className="font-black text-white">
              TikTok: @{state.chatUsername}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-black ${st.cls}`}
            >
              {st.text}
            </span>
          </p>
          <p className="mt-2 text-sm leading-7 text-muted">
            المشاهد يكتب «<b className="text-white">{state.settings.joinKeyword}</b>» في
            الشات وبينضم تلقائياً — انضم حتى الآن{' '}
            <b className="text-white">{joined}</b>{' '}
            {joined === 1 ? 'لاعب' : 'لاعبين'}.
          </p>
          {state.chatStatus === 'error' && (
            <p className="mt-2 rounded-xl border border-brand-red/40 bg-brand-red/10 px-3 py-2 text-xs font-black text-brand-red">
              الشات غير متصل — تأكد أن الحساب باث لحظتها، أو امسح اسم الحساب
              لترجع لوضع رمز الغرفة.
            </p>
          )}
        </div>
      ) : (
        <p className="text-sm leading-7 text-muted">
          وضع رمز الغرفة — بدون TikTok: اللاعبون ينضمون برمز الغرفة من
          هواتفهم. اكتب اسم حساب TikTok في الإعدادات ليرتبط الشات تلقائياً.
        </p>
      )}
    </div>
  );
}

/* ---------------- أدوات الهوست ---------------- */

function HostTools({ controller }: { controller: LuckyController }) {
  const { state, sendAction } = controller;
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  if (!state) return null;
  const spinner = findLuckyPlayer(state, state.turnPlayerId);
  const isDirect = state.roomCode === null;
  /** الشات متصل ويقود اللعب تلقائياً — بلا ضغطات من الهوست */
  const chatAuto =
    state.chatEntry &&
    (state.chatStatus === 'live' || state.chatStatus === 'simulated');

  return (
    <div>
      {state.phase === 'play' && (
        <div>
          <h3 className="font-display text-xl font-black">
            دور {spinner?.name ?? 'اللاعب'} ({state.teams[state.turnTeam].name})
          </h3>
          <p className="mt-1 text-sm leading-7 text-muted">
            {isDirect
              ? 'اختر ماكينة — الدولاب بيدور والنتيجة بتظهر للكل.'
              : chatAuto
                ? `بانتظار ${spinner?.name ?? 'اللاعب'} يكتب 1 أو 2 أو 3 في الشات — الدولاب بيدور تلقائياً.`
                : 'اللاعب يكتب 1 أو 2 أو 3 في الشات. اضغط رقم الماكينة اللي كتبه.'}
          </p>
          {!chatAuto && (
            <>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[1, 2, 3].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => sendAction({ type: 'spin', machine: m as 1 | 2 | 3 })}
                    className="rounded-xl bg-brand-gradient px-3 py-4 font-latin text-2xl font-black text-white transition hover:opacity-90"
                    dir="ltr"
                  >
                    {m}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-center text-xs font-black text-muted">
                ماكينة 1 • ماكينة 2 • ماكينة 3
              </p>
            </>
          )}
        </div>
      )}

      {state.phase === 'spin' && (
        <div>
          <h3 className="font-display text-xl font-black">الدولاب بيدور…</h3>
          <p className="mt-1 text-sm leading-7 text-muted">
            ماكينة {state.machine} — النتيجة على الطريق.
          </p>
        </div>
      )}

      {state.phase === 'reveal' && (
        <div>
          <h3 className="font-display text-xl font-black">
            {state.outcome?.kind === 'eliminate'
              ? 'تم الإقصاء!'
              : state.outcome?.kind === 'reserve'
                ? 'دخل لاعب من الاحتياط!'
                : 'انتهى الدور'}
          </h3>
          <p className="mt-1 text-sm leading-7 text-muted">
            {state.teams[0].name} {aliveMains(state.teams[0]).length} لاعبين ×{' '}
            {aliveMains(state.teams[1]).length} {state.teams[1].name}
          </p>
          {chatAuto ? (
            <p className="mt-4 rounded-xl bg-white/10 px-4 py-3 text-center font-black text-muted">
              الدور التالي تلقائياً خلال{' '}
              {Math.max(
                0,
                Math.ceil(LUCKY_REVEAL_AUTO_SECONDS - state.revealClock),
              )}{' '}
              ثوانٍ
            </p>
          ) : (
            <button
              type="button"
              onClick={() => sendAction({ type: 'next' })}
              className="mt-4 w-full rounded-xl bg-brand-gradient px-4 py-3.5 font-display font-black text-white transition hover:opacity-90"
            >
              الدور التالي
            </button>
          )}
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
                fields={luckySettingsFields(state.settings, (p) =>
                  sendAction({ type: 'update-settings', settings: p }),
                )}
                note="عدد اللاعبين وأسماء الفرق تُعدَّل من هنا أيضاً — أما عدد الأساسيين والاحتياط فيُعدَّل قبل البدء فقط."
              />
            </div>
          )}
          <div className="mt-4 rounded-xl border border-surface bg-brand-night px-4 py-3">
            <h4 className="font-display text-base font-black">شات TikTok</h4>
            <div className="mt-2">
              <ChatStatusCard state={state} />
            </div>
          </div>
        </div>
      )}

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
        className={`mt-4 w-full rounded-xl px-3 py-2.5 text-sm font-black transition ${
          confirmEnd ? 'bg-brand-red text-white' : 'bg-white/10 hover:bg-white/15'
        }`}
      >
        {confirmEnd ? 'أكيد؟ اضغط تاني للإنهاء' : 'إنهاء اللعبة'}
      </button>
    </div>
  );
}

/* ---------------- شاشة اللوبي ---------------- */

function LobbyView({
  controller,
  onExit,
}: {
  controller: LuckyController;
  onExit?: () => void;
}) {
  const { state, room, isHost, myTeam, setTeam, start, sendAction } = controller;
  const [settings, setSettings] = useState<LuckySettings>(
    state?.settings ?? DEFAULT_LUCKY_SETTINGS,
  );
  const [name0, setName0] = useState(settings.teamNames[0]);
  const [name1, setName1] = useState(settings.teamNames[1]);
  const isDirect = state?.roomCode === null;

  useEffect(() => {
    if (state?.phase === 'lobby' && state.settings) {
      setSettings(state.settings);
      setName0(state.settings.teamNames[0]);
      setName1(state.settings.teamNames[1]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.settings]);

  const patchSettings = (p: Partial<LuckySettings>) => {
    const next = { ...settings, ...p };
    setSettings(next);
    if (p.teamNames) {
      setName0(next.teamNames[0]);
      setName1(next.teamNames[1]);
    }
  };

  const begin = () => {
    const s: LuckySettings = {
      ...settings,
      teamNames: [
        name0.trim() || 'فريق النار',
        name1.trim() || 'فريق البحر',
      ],
    };
    start(s);
  };

  /** ربط الشات في اللوبي (قبل البدء): يرسل اسم حساب TikTok وكلمة
   *  الدخول للخادم فيتصل بالبث، ويدخل المنضمون من الشات للتشكيلة. */
  const connectChat = () => {
    sendAction({
      type: 'update-settings',
      settings: {
        tiktokUsername: settings.tiktokUsername,
        joinKeyword: settings.joinKeyword,
      },
    });
  };

  /** لا بدء في وضع الشات قبل انضمام أساسي واحد على الأقل لكل فريق. */
  const canStart =
    !state?.chatEntry ||
    (aliveMains(state.teams[0]).length > 0 &&
      aliveMains(state.teams[1]).length > 0);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-3xl font-black">رقم الحظ</h1>
      <p className="mt-2 leading-8 text-muted">
        فريقان، كل فريق لاعبون أساسيون + احتياط بصورهم وأسمائهم. اللاعب يكتب 1
        أو 2 أو 3 في الشات، والدولاب بيدور: 7 تُقصي لاعباً، 77 لاعبين، 777
        ثلاثة، ورقمان متشابهان يجيبان لاعباً من الاحتياط — ومن لا يختار في
        الوقت يُقصى هو نفسه.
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

      <Card className="mt-6 border-2 border-brand-gold/60 bg-brand-gold/10 text-center">
        <p className="text-sm font-black text-muted">
          للدخول من TikTok — اكتب في الشات
        </p>
        <p className="mt-1 font-display text-4xl font-black text-brand-gold">
          «{settings.joinKeyword}»
        </p>
        <p className="mt-1 text-xs font-bold text-muted">
          كلمة الدخول يحددها الستريمر — واللي بيكتبها بينضم تلقائياً للفريق
        </p>
      </Card>

      {state && (
        <Card className="mt-6">
          <h2 className="font-display text-lg font-black">
            شات TikTok — الدخول تلقائي
          </h2>
          <div className="mt-3">
            <ChatStatusCard state={state} />
          </div>
          {(isHost || isDirect) && (
            <Button
              className="mt-4 w-full py-3"
              variant="outline"
              onClick={connectChat}
              disabled={!settings.tiktokUsername.trim()}
            >
              {state.chatStatus === 'live' || state.chatStatus === 'simulated'
                ? 'الشات متصل — اضغط لإعادة الربط'
                : 'اربط شات TikTok'}
            </Button>
          )}
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <TeamPanel
              team={state.teams[0]}
              color={FIRE}
              active={false}
              turnPlayerId={null}
            />
            <TeamPanel
              team={state.teams[1]}
              color={SEA}
              active={false}
              turnPlayerId={null}
            />
          </div>
          {state.chatEntry &&
            state.teams[0].players.length === 0 &&
            state.teams[1].players.length === 0 && (
              <p className="mt-3 text-center text-sm font-black text-muted">
                لسا ما انضم حدا — أول من يكتب «{state.settings.joinKeyword}» في
                الشات بينضم لفريق النار.
              </p>
            )}
        </Card>
      )}

      {(isHost || isDirect) && (
        <Card className="mt-6">
          <StreamerSettingsPanel
            fields={luckySettingsFields(settings, patchSettings, true)}
            note="إعدادات اللعبة — اختر ما يناسب بثك قبل البدء."
          />
          <Button
            className="mt-6 w-full py-3.5 text-base"
            onClick={begin}
            disabled={!canStart}
          >
            ابدأ اللعبة
          </Button>
          {!canStart && (
            <p className="mt-2 text-center text-xs font-black text-[#FFD166]">
              لازم لاعب أساسي واحد على الأقل بكل فريق من الشات قبل البدء
            </p>
          )}
        </Card>
      )}

      {!isHost && !isDirect && (
        <Card className="mt-6">
          <h2 className="font-display text-lg font-black">بانتظار الهوست يبدأ اللعبة…</h2>
          <p className="mt-2 text-sm leading-7 text-muted">
            اختر فريقك من هلأ لتتابع معه.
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
              <StreamerSettingsSummary items={luckySummaryItems(state.settings)} />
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
        color: ['#FF7A18', '#00B7FF', '#FFB020', '#00D9A6', '#FF4FA3'][i % 5],
      })),
    [],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <i
          key={i}
          className="ln-confetti-piece"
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
  controller: LuckyController;
  onExit?: () => void;
}) {
  const { state, isHost, start } = controller;
  if (!state) return null;
  const w = state.winner;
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
          ? 'انتهت اللعبة بدون فريق كامل.'
          : `أقصى كل لاعبي ${state.teams[(1 - w) as 0 | 1].name} الأساسيين.`}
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
              {aliveMains(state.teams[i as 0 | 1]).length}
            </div>
            <div className="text-xs text-muted">لاعبون أحياء</div>
          </div>
        ))}
      </div>
      <div className="mt-6 space-y-1 text-sm leading-8 text-muted">
        <p>
          إقصاءات: {state.teams[0].name} {state.eliminations[0]} ×{' '}
          {state.eliminations[1]} {state.teams[1].name}
        </p>
        <p>أدوار لُعبت: {state.round}</p>
      </div>
      {(isHost || isDirect) && (
        <Button
          className="mt-8 w-full max-w-sm py-3.5 text-base"
          onClick={() => start(state.settings)}
        >
          مباراة جديدة بنفس الإعدادات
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

export default function LuckyNumberGame({
  controller,
  onExit,
}: {
  controller: LuckyController;
  onExit?: () => void;
}) {
  const { state, error } = controller;

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-black">رقم الحظ</h1>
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
        <h1 className="font-display text-3xl font-black">رقم الحظ</h1>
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

  if (state.phase === 'pick') {
    return <PickView controller={controller} />;
  }

  const isHost = controller.isHost || state.roomCode === null;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-black md:text-3xl">رقم الحظ</h1>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black text-muted">
            الدخول: «{state.settings.joinKeyword}» في الشات
          </span>
          {state.chatEntry && (
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black text-muted">
              TikTok: @{state.chatUsername} •{' '}
              {state.chatStatus === 'live'
                ? 'متصل'
                : state.chatStatus === 'simulated'
                  ? 'محاكاة'
                  : state.chatStatus === 'connecting'
                    ? 'بيتصل…'
                    : state.chatStatus === 'error'
                      ? 'تعذّر الاتصال'
                      : 'غير متصل'}
            </span>
          )}
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black text-muted">
            الدور {state.round} • دور {state.teams[state.turnTeam].name}
          </span>
          {state.roomCode && (
            <span className="text-sm text-muted">
              رمز الغرفة:{' '}
              <span className="font-latin font-black tracking-[0.3em] text-brand-blue2" dir="ltr">
                {state.roomCode}
              </span>
            </span>
          )}
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_360px_1fr]">
        <TeamPanel
          team={state.teams[0]}
          color={FIRE}
          active={state.turnTeam === 0}
          turnPlayerId={state.turnPlayerId}
        />
        <Wheel state={state} />
        <TeamPanel
          team={state.teams[1]}
          color={SEA}
          active={state.turnTeam === 1}
          turnPlayerId={state.turnPlayerId}
        />
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <Card>
          <h3 className="font-display text-lg font-black">قواعد الدولاب</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-black">
              <b className="text-[#FFD166]">7</b> = إقصاء {state.settings.elimSeven}{' '}
              {state.settings.elimSeven === 1 ? 'لاعب' : 'لاعبين'}
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-black">
              <b className="text-[#FFD166]">77</b> = إقصاء {state.settings.elimDoubleSeven}{' '}
              لاعبين
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-black">
              <b className="text-[#FFD166]">777</b> = إقصاء {state.settings.elimTripleSeven}{' '}
              لاعبين
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-black">
              رقمان متشابهان (مثل <b className="text-[#FFD166]">55</b>) = لاعب من
              الاحتياط
            </span>
          </div>
          <div className="mt-4">
            <StreamerSettingsSummary items={luckySummaryItems(state.settings)} />
          </div>
        </Card>
        <Card>
          {isHost ? (
            <HostTools controller={controller} />
          ) : (
            <div>
              <h3 className="font-display text-xl font-black">اللعب تلقائي من الشات</h3>
              <p className="mt-1 text-sm leading-7 text-muted">
                اللاعبون يكتبون في شات TikTok واللعبة بتشتغل لحالها — تابع
                النتيجة هنا لحظة بلحظة.
              </p>
            </div>
          )}
        </Card>
      </div>

      <LuckyLog state={state} />
    </div>
  );
}
