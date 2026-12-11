/** لعبة رقم الحظ — المنطق المشترك بين الواجهة والخادم.
 *  كُتب من الصفر لمنصة جولة: دولاب حظ (ماكينة 3 بكرات) بين فريقين،
 *  كل فريق لاعبون أساسيون + احتياط بصورهم وأسمائهم وأرقامهم.
 *  القواعد كما أقرّها الستريمر: 7 تُقصي لاعباً أساسياً، 77 لاعبين،
 *  777 ثلاثة، وأي رقمان متشابهان (مثل 55) يجيبان لاعباً من الاحتياط.
 *  الاختيار للإقصاء من الشات برقم اللاعب، مع موقّت — ومن لا يختار
 *  في الوقت يُقصى هو نفسه. الحالة آلة حالات نقية: كل التغييرات
 *  تمر عبر luckyReducer. */
import type { BattleMode } from './battle-pictures';

export type LuckyPhase =
  | 'lobby'
  | 'play'
  | 'spin'
  | 'pick'
  | 'reveal'
  | 'finished';

export type LuckyPlayerStatus = 'main' | 'reserve' | 'out';

export interface LuckyPlayer {
  id: string;
  name: string;
  /** رقم اللاعب في الشات — 0 للاحتياط قبل دخوله اللعبة */
  number: number;
  color: string;
  status: LuckyPlayerStatus;
}

export interface LuckyTeamState {
  name: string;
  players: LuckyPlayer[];
}

export type LuckyOutcome =
  | { kind: 'eliminate'; count: number; sevens: number }
  | { kind: 'reserve'; playerId: string }
  | { kind: 'nothing' };

/* ---------------- إعدادات الستريمر ---------------- */

export interface LuckySettings {
  /** موقّت اختيار الإقصاء بالثواني */
  pickSeconds: number;
  /** لاعبون أساسيون لكل فريق */
  mainPerTeam: number;
  /** لاعبون احتياط لكل فريق */
  reservesPerTeam: number;
  teamNames: [string, string];
  /** كم لاعباً تُقصي 7 واحدة */
  elimSeven: number;
  /** كم لاعباً تُقصي 77 */
  elimDoubleSeven: number;
  /** كم لاعباً تُقصي 777 */
  elimTripleSeven: number;
  /** رقمان متشابهان يجيبان لاعباً من الاحتياط */
  pairBringsReserve: boolean;
}

export const DEFAULT_LUCKY_SETTINGS: LuckySettings = {
  pickSeconds: 20,
  mainPerTeam: 4,
  reservesPerTeam: 2,
  teamNames: ['فريق النار', 'فريق البحر'],
  elimSeven: 1,
  elimDoubleSeven: 2,
  elimTripleSeven: 3,
  pairBringsReserve: true,
};

/** دمج إعدادات جزئية مع الافتراضي، مع تقييد القيم بنطاقات آمنة. */
export function clampLuckySettings(
  partial: Partial<LuckySettings>,
): LuckySettings {
  const d = DEFAULT_LUCKY_SETTINGS;
  const n = (
    v: number | undefined,
    fallback: number,
    min: number,
    max: number,
  ): number =>
    Math.max(min, Math.min(max, Math.floor(Number.isFinite(v) ? (v as number) : fallback)));
  const name = (v: string | undefined, fallback: string): string =>
    (v ?? '').trim().slice(0, 24) || fallback;
  return {
    pickSeconds: n(partial.pickSeconds, d.pickSeconds, 5, 120),
    mainPerTeam: n(partial.mainPerTeam, d.mainPerTeam, 2, 8),
    reservesPerTeam: n(partial.reservesPerTeam, d.reservesPerTeam, 0, 4),
    teamNames: [
      name(partial.teamNames?.[0], d.teamNames[0]),
      name(partial.teamNames?.[1], d.teamNames[1]),
    ],
    elimSeven: n(partial.elimSeven, d.elimSeven, 1, 5),
    elimDoubleSeven: n(partial.elimDoubleSeven, d.elimDoubleSeven, 1, 5),
    elimTripleSeven: n(partial.elimTripleSeven, d.elimTripleSeven, 1, 5),
    pairBringsReserve: partial.pairBringsReserve ?? d.pairBringsReserve,
  };
}

/* ---------------- الثوابت ---------------- */

/** مدة دوران الدولاب بالثواني قبل ظهور النتيجة */
export const LUCKY_SPIN_SECONDS = 2;

/** أسماء وهمية للتشكيلة الافتراضية — صورهم الحقيقية تأتي لاحقاً
 *  من ربط TikTok، أما الآن فأول حرف من الاسم هو الصورة. */
const FIRE_MAIN_NAMES = ['عمر', 'ليان', 'يوسف', 'مريم', 'سارة', 'أحمد', 'خالد', 'منى'];
const FIRE_RESERVE_NAMES = ['حسن', 'رنا', 'جود', 'لينا'];
const SEA_MAIN_NAMES = ['كريم', 'نور', 'طارق', 'جنى', 'سليم', 'دانا', 'هاني', 'ريم'];
const SEA_RESERVE_NAMES = ['فادي', 'آية', 'زياد', 'ندى'];
const PLAYER_COLORS = [
  '#FF9A3D',
  '#FFB020',
  '#FF6B6B',
  '#F783AC',
  '#4DD2FF',
  '#00E5FF',
  '#63E6BE',
  '#9775FA',
];

/* ---------------- الحالة ---------------- */

export interface LuckyGameState {
  /** رمز الغرفة — null في اللعب المباشر بدون غرفة */
  roomCode: string | null;
  mode: BattleMode;
  settings: LuckySettings;
  teams: [LuckyTeamState, LuckyTeamState];
  /** الفريق صاحب الدور */
  turnTeam: 0 | 1;
  /** اللاعب صاحب الدور (اللي بيكتب 1 أو 2 أو 3 في الشات) */
  turnPlayerId: string | null;
  /** آخر لاعب لعب من كل فريق — لتناوب الأدوار داخل الفريق */
  lastPlayedByTeam: [string | null, string | null];
  /** الرقم التالي الذي يُعطى للاعب احتياط يدخل اللعبة */
  nextNumber: number;
  phase: LuckyPhase;
  /** الماكينة المختارة (1 أو 2 أو 3) */
  machine: 1 | 2 | 3 | null;
  reels: [number, number, number] | null;
  outcome: LuckyOutcome | null;
  /** كم لاعباً بقي على المُقصي أن يختارهم في مرحلة الاختيار */
  pickRemaining: number;
  /** اللاعب الذي يختار من يُقصي */
  pickerId: string | null;
  /** الوقت المتبقي بالثواني (قد يكون كسرياً) */
  timeLeft: number;
  timeTotal: number;
  /** ثوانٍ منذ بدء دوران الدولاب */
  spinClock: number;
  /** عدد الأدوار منذ بداية اللعبة */
  round: number;
  /** الفائز — null قبل النهاية أو عند التعادل النادر */
  winner: 0 | 1 | null;
  /** إقصاءات حققها كل فريق */
  eliminations: [number, number];
  log: string[];
  /** فريق كل لاعب في الغرفة (معرّف اللاعب ← 0 نار / 1 بحر) */
  playerTeams: Record<string, 0 | 1>;
}

/* ---------------- مساعدات ---------------- */

export function aliveMains(team: LuckyTeamState): LuckyPlayer[] {
  return team.players.filter((p) => p.status === 'main');
}

export function aliveReserves(team: LuckyTeamState): LuckyPlayer[] {
  return team.players.filter((p) => p.status === 'reserve');
}

export function findLuckyPlayer(
  state: LuckyGameState,
  id: string | null,
): LuckyPlayer | undefined {
  if (!id) return undefined;
  return [...state.teams[0].players, ...state.teams[1].players].find(
    (p) => p.id === id,
  );
}

function pushLog(state: LuckyGameState, line: string): string[] {
  return [...state.log, line].slice(-30);
}

function buildTeam(
  prefix: string,
  name: string,
  mainNames: string[],
  reserveNames: string[],
  mainCount: number,
  reserveCount: number,
  startNumber: number,
): { team: LuckyTeamState; nextNumber: number } {
  const players: LuckyPlayer[] = [];
  for (let i = 0; i < mainCount; i += 1) {
    players.push({
      id: `${prefix}${i}`,
      name: mainNames[i % mainNames.length],
      number: startNumber + i,
      color: PLAYER_COLORS[i % PLAYER_COLORS.length],
      status: 'main',
    });
  }
  for (let i = 0; i < reserveCount; i += 1) {
    players.push({
      id: `${prefix}r${i}`,
      name: reserveNames[i % reserveNames.length],
      number: 0,
      color: PLAYER_COLORS[(mainCount + i) % PLAYER_COLORS.length],
      status: 'reserve',
    });
  }
  return { team: { name, players }, nextNumber: startNumber + mainCount };
}

export function buildLuckyTeams(
  settings: LuckySettings,
): [LuckyTeamState, LuckyTeamState] {
  const fire = buildTeam(
    'f',
    settings.teamNames[0],
    FIRE_MAIN_NAMES,
    FIRE_RESERVE_NAMES,
    settings.mainPerTeam,
    settings.reservesPerTeam,
    1,
  );
  const sea = buildTeam(
    's',
    settings.teamNames[1],
    SEA_MAIN_NAMES,
    SEA_RESERVE_NAMES,
    settings.mainPerTeam,
    settings.reservesPerTeam,
    fire.nextNumber,
  );
  return [fire.team, sea.team];
}

export function createLuckyState(
  roomCode: string | null,
  mode: BattleMode,
  settings: LuckySettings = DEFAULT_LUCKY_SETTINGS,
): LuckyGameState {
  const teams = buildLuckyTeams(settings);
  const first = aliveMains(teams[0])[0];
  return {
    roomCode,
    mode,
    settings,
    teams,
    turnTeam: 0,
    turnPlayerId: first?.id ?? null,
    lastPlayedByTeam: [null, null],
    nextNumber: settings.mainPerTeam * 2 + 1,
    phase: 'lobby',
    machine: null,
    reels: null,
    outcome: null,
    pickRemaining: 0,
    pickerId: null,
    timeLeft: settings.pickSeconds,
    timeTotal: settings.pickSeconds,
    spinClock: 0,
    round: 1,
    winner: null,
    eliminations: [0, 0],
    log: [],
    playerTeams: {},
  };
}

/** الفائز حسب اللاعبين الأساسيين الأحياء — null إذا لم تنتهِ اللعبة. */
export function luckyWinner(state: LuckyGameState): 0 | 1 | null {
  const a = aliveMains(state.teams[0]).length;
  const b = aliveMains(state.teams[1]).length;
  if (a === 0 && b === 0) return null;
  if (a === 0) return 1;
  if (b === 0) return 0;
  return null;
}

/** اللاعب التالي في فريق — تناوب دائري بعد آخر من لعب من الفريق. */
function nextTurnPlayer(
  state: LuckyGameState,
  team: 0 | 1,
): LuckyPlayer | undefined {
  const alive = aliveMains(state.teams[team]);
  if (alive.length === 0) return undefined;
  const last = state.lastPlayedByTeam[team];
  const idx = last ? alive.findIndex((p) => p.id === last) : -1;
  return alive[(idx + 1) % alive.length];
}

function withPlayerStatus(
  teams: [LuckyTeamState, LuckyTeamState],
  teamIdx: 0 | 1,
  playerId: string,
  status: LuckyPlayerStatus,
  number?: number,
): [LuckyTeamState, LuckyTeamState] {
  const next: [LuckyTeamState, LuckyTeamState] = [
    { ...teams[0], players: teams[0].players.map((p) => ({ ...p })) },
    { ...teams[1], players: teams[1].players.map((p) => ({ ...p })) },
  ];
  const p = next[teamIdx].players.find((x) => x.id === playerId);
  if (p) {
    p.status = status;
    if (number !== undefined) p.number = number;
  }
  return next;
}

/* ---------------- آلة الحالات ---------------- */

export type LuckyAction =
  | { type: 'start'; mode: BattleMode; settings?: Partial<LuckySettings> }
  | { type: 'tick'; dt: number }
  | {
      type: 'spin';
      machine: 1 | 2 | 3;
      /** بكرات مفروضة — للاختبارات الآلية فقط؛ الواجهة لا ترسلها أبداً */
      reels?: [number, number, number];
    }
  | { type: 'pick'; number: number }
  | { type: 'next' }
  | { type: 'end' }
  | { type: 'update-settings'; settings: Partial<LuckySettings> }
  | { type: 'set-team'; userId: string; team: 0 | 1 };

function randomReels(): [number, number, number] {
  return [
    Math.floor(Math.random() * 10),
    Math.floor(Math.random() * 10),
    Math.floor(Math.random() * 10),
  ];
}

function validReels(
  r: [number, number, number] | undefined,
): [number, number, number] | null {
  if (!r || r.length !== 3) return null;
  if (!r.every((n) => Number.isInteger(n) && n >= 0 && n <= 9)) return null;
  return r;
}

/** نتيجة الدولاب: عدد السبعات أولاً، ثم أي رقمان متشابهان. */
function evaluateReels(reels: [number, number, number]): {
  sevens: number;
  hasPair: boolean;
} {
  const sevens = reels.filter((r) => r === 7).length;
  const hasPair =
    reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2];
  return { sevens, hasPair };
}

function toReveal(
  state: LuckyGameState,
  outcome: LuckyOutcome,
  logLine: string,
): LuckyGameState {
  return {
    ...state,
    phase: 'reveal',
    outcome,
    pickRemaining: 0,
    pickerId: null,
    log: pushLog(state, logLine),
  };
}

/** حلّ نتيجة الدولاب بعد انتهاء الدوران. */
function resolveSpin(state: LuckyGameState): LuckyGameState {
  const reels = state.reels ?? randomReels();
  const { sevens, hasPair } = evaluateReels(reels);
  const opp = (1 - state.turnTeam) as 0 | 1;
  const spinner = findLuckyPlayer(state, state.turnPlayerId);
  const spinnerName = spinner?.name ?? 'اللاعب';

  if (sevens > 0) {
    const count =
      sevens === 3
        ? state.settings.elimTripleSeven
        : sevens === 2
          ? state.settings.elimDoubleSeven
          : state.settings.elimSeven;
    const aliveOpp = aliveMains(state.teams[opp]);
    const outcome: LuckyOutcome = { kind: 'eliminate', count, sevens };
    // الإقصاء يشمل كل الأحياء إن كان العدد أكبر منهم — وينتهي القيم بفوز
    if (count >= aliveOpp.length) {
      let teams = state.teams;
      for (const p of aliveOpp) {
        teams = withPlayerStatus(teams, opp, p.id, 'out');
      }
      const eliminations: [number, number] = [...state.eliminations];
      eliminations[state.turnTeam] += aliveOpp.length;
      return {
        ...state,
        teams,
        eliminations,
        phase: 'finished',
        winner: state.turnTeam,
        outcome,
        log: pushLog(
          state,
          `${spinnerName} جاب ${'7'.repeat(sevens)} — أقصى كل لاعبي ${state.teams[opp].name} وفاز ${state.teams[state.turnTeam].name}!`,
        ),
      };
    }
    return {
      ...state,
      phase: 'pick',
      outcome,
      pickRemaining: count,
      pickerId: state.turnPlayerId,
      timeLeft: state.settings.pickSeconds,
      timeTotal: state.settings.pickSeconds,
      log: pushLog(
        state,
        `${spinnerName} جاب ${'7'.repeat(sevens)} — لازم يختار ${count} ${count === 1 ? 'لاعب' : 'لاعبين'} يقصيهم من ${state.teams[opp].name}.`,
      ),
    };
  }

  if (hasPair) {
    if (!state.settings.pairBringsReserve) {
      return toReveal(
        state,
        { kind: 'nothing' },
        `${spinnerName} جاب رقمين متشابهين (${reels.join('')}) — لكن إدخال الاحتياط مطفي بالإعدادات.`,
      );
    }
    const reserves = aliveReserves(state.teams[state.turnTeam]);
    if (reserves.length === 0) {
      return toReveal(
        state,
        { kind: 'nothing' },
        `${spinnerName} جاب رقمين متشابهين (${reels.join('')}) — لكن ما ضل احتياط عند ${state.teams[state.turnTeam].name}.`,
      );
    }
    const incoming = reserves[0];
    const teams = withPlayerStatus(
      state.teams,
      state.turnTeam,
      incoming.id,
      'main',
      state.nextNumber,
    );
    return {
      ...state,
      teams,
      nextNumber: state.nextNumber + 1,
      phase: 'reveal',
      outcome: { kind: 'reserve', playerId: incoming.id },
      pickRemaining: 0,
      pickerId: null,
      log: pushLog(
        state,
        `${spinnerName} جاب رقمين متشابهين (${reels.join('')}) — دخل ${incoming.name} من الاحتياط برقم ${state.nextNumber}!`,
      ),
    };
  }

  return toReveal(
    state,
    { kind: 'nothing' },
    `${spinnerName} جاب ${reels.join('')} — ما صار شي هالدور.`,
  );
}

/** انتهى موقّت الاختيار بدون اختيار — المُقصي نفسه يخرج من اللعبة. */
function timeoutPicker(state: LuckyGameState): LuckyGameState {
  const picker = findLuckyPlayer(state, state.pickerId);
  if (!picker) return { ...state, phase: 'reveal', pickRemaining: 0, pickerId: null };
  const teams = withPlayerStatus(state.teams, state.turnTeam, picker.id, 'out');
  const withPickerOut = { ...state, teams, pickRemaining: 0, pickerId: null };
  const w = luckyWinner(withPickerOut);
  const logLine = `انتهى الوقت و${picker.name} ما اختار — خرج هو نفسه من اللعبة!`;
  if (w !== null) {
    return {
      ...withPickerOut,
      phase: 'finished',
      winner: w,
      log: pushLog(withPickerOut, `${logLine} وفاز ${withPickerOut.teams[w].name}!`),
    };
  }
  return {
    ...withPickerOut,
    phase: 'reveal',
    log: pushLog(withPickerOut, logLine),
  };
}

/** الانتقال للدور التالي: الفريق الثاني، واللاعب التالي فيه بالتناوب. */
function advanceTurn(state: LuckyGameState): LuckyGameState {
  const nextTeam = (1 - state.turnTeam) as 0 | 1;
  const nextPlayer = nextTurnPlayer(state, nextTeam);
  if (!nextPlayer) {
    // لا لاعبين أحياء عند الفريق التالي — الفريق الحالي فاز
    return { ...state, phase: 'finished', winner: state.turnTeam };
  }
  return {
    ...state,
    turnTeam: nextTeam,
    turnPlayerId: nextPlayer.id,
    phase: 'play',
    machine: null,
    reels: null,
    outcome: null,
    pickRemaining: 0,
    pickerId: null,
    timeLeft: state.settings.pickSeconds,
    timeTotal: state.settings.pickSeconds,
    spinClock: 0,
    round: state.round + 1,
  };
}

export function luckyReducer(
  state: LuckyGameState,
  action: LuckyAction,
): LuckyGameState {
  switch (action.type) {
    case 'start': {
      const settings = clampLuckySettings(action.settings ?? state.settings);
      const fresh = createLuckyState(state.roomCode, action.mode, settings);
      fresh.playerTeams = { ...state.playerTeams };
      return { ...fresh, phase: 'play' };
    }

    case 'tick': {
      if (state.phase === 'spin') {
        const spinClock = state.spinClock + action.dt;
        if (spinClock < LUCKY_SPIN_SECONDS) {
          return { ...state, spinClock };
        }
        return resolveSpin({ ...state, spinClock });
      }
      if (state.phase === 'pick') {
        const timeLeft = state.timeLeft - action.dt;
        if (timeLeft > 0) return { ...state, timeLeft };
        return timeoutPicker({ ...state, timeLeft: 0 });
      }
      return state;
    }

    case 'spin': {
      if (state.phase !== 'play') return state;
      if (!state.turnPlayerId) return state;
      if (action.machine !== 1 && action.machine !== 2 && action.machine !== 3) {
        return state;
      }
      const reels = validReels(action.reels) ?? randomReels();
      const lastPlayedByTeam: [string | null, string | null] = [
        ...state.lastPlayedByTeam,
      ];
      lastPlayedByTeam[state.turnTeam] = state.turnPlayerId;
      return {
        ...state,
        phase: 'spin',
        machine: action.machine,
        reels,
        outcome: null,
        spinClock: 0,
        lastPlayedByTeam,
      };
    }

    case 'pick': {
      if (state.phase !== 'pick') return state;
      if (!state.pickerId) return state;
      const opp = (1 - state.turnTeam) as 0 | 1;
      const target = aliveMains(state.teams[opp]).find(
        (p) => p.number === action.number,
      );
      if (!target) return state;
      const picker = findLuckyPlayer(state, state.pickerId);
      const teams = withPlayerStatus(state.teams, opp, target.id, 'out');
      const eliminations: [number, number] = [...state.eliminations];
      eliminations[state.turnTeam] += 1;
      const remaining = state.pickRemaining - 1;
      const logLine = `${picker?.name ?? 'اللاعب'} أقصى ${target.name} (${target.number}) من ${state.teams[opp].name}.`;
      if (remaining <= 0) {
        const withPick = {
          ...state,
          teams,
          eliminations,
          pickRemaining: 0,
          pickerId: null,
        };
        const w = luckyWinner(withPick);
        if (w !== null) {
          return {
            ...withPick,
            phase: 'finished',
            winner: w,
            log: pushLog(withPick, `${logLine} وفاز ${withPick.teams[w].name}!`),
          };
        }
        return {
          ...withPick,
          phase: 'reveal',
          log: pushLog(withPick, logLine),
        };
      }
      return {
        ...state,
        teams,
        eliminations,
        pickRemaining: remaining,
        log: pushLog(state, logLine),
      };
    }

    case 'next': {
      if (state.phase !== 'reveal') return state;
      return advanceTurn(state);
    }

    case 'end': {
      return { ...state, phase: 'finished' };
    }

    case 'update-settings': {
      // قبل البدء: كل الإعدادات + إعادة بناء التشكيلة.
      // بين الجولات (reveal): الإعدادات الآمنة فقط — عدد اللاعبين ثابت.
      if (state.phase === 'lobby') {
        const settings = clampLuckySettings({
          ...state.settings,
          ...action.settings,
        });
        const fresh = createLuckyState(state.roomCode, state.mode, settings);
        fresh.playerTeams = { ...state.playerTeams };
        fresh.log = state.log;
        return fresh;
      }
      if (state.phase === 'reveal') {
        const safe: Partial<LuckySettings> = {};
        if (action.settings.pickSeconds !== undefined) {
          safe.pickSeconds = action.settings.pickSeconds;
        }
        if (action.settings.elimSeven !== undefined) {
          safe.elimSeven = action.settings.elimSeven;
        }
        if (action.settings.elimDoubleSeven !== undefined) {
          safe.elimDoubleSeven = action.settings.elimDoubleSeven;
        }
        if (action.settings.elimTripleSeven !== undefined) {
          safe.elimTripleSeven = action.settings.elimTripleSeven;
        }
        if (action.settings.pairBringsReserve !== undefined) {
          safe.pairBringsReserve = action.settings.pairBringsReserve;
        }
        if (action.settings.teamNames !== undefined) {
          safe.teamNames = action.settings.teamNames;
        }
        const settings = clampLuckySettings({ ...state.settings, ...safe });
        const teams: [LuckyTeamState, LuckyTeamState] = [
          { ...state.teams[0], name: settings.teamNames[0] },
          { ...state.teams[1], name: settings.teamNames[1] },
        ];
        return { ...state, settings, teams };
      }
      return state;
    }

    case 'set-team': {
      return {
        ...state,
        playerTeams: { ...state.playerTeams, [action.userId]: action.team },
      };
    }

    default:
      return state;
  }
}
