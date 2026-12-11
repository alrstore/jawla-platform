/** لعبة معركة الصور — المنطق المشترك بين الواجهة والخادم.
 *  كُتب من الصفر لمنصة جولة: نفس قواعد اللعبة (فريقان، 10 جولات،
 *  45 ثانية، كشف المربعات، تلميح، غارة 40، درع) لكن بكود جديد
 *  وبنك صور جديد كلياً — لا شيء منسوخ من أي نسخة سابقة.
 *  الحالة آلة حالات نقية: كل التغييرات تمر عبر battleReducer. */

/** وضع اللعب: بث (الهوست يحكّم) أو مباشر (كتابة الإجابة محلياً). */
export type BattleMode = 'stream' | 'direct';

export type BattlePhase =
  | 'lobby'
  | 'play'
  | 'steal'
  | 'raid-choice'
  | 'raid-decide'
  | 'reveal'
  | 'finished';

export interface BattlePictureItem {
  id: string;
  answer: string;
  aliases: string[];
  cat: string;
  /** تلميحان بالضبط لكل صورة */
  hints: [string, string];
}

export interface BattleTeamState {
  name: string;
  score: number;
  shields: number;
  raids: number;
  streak: number;
  correct: number;
  bestStreak: number;
  raidsWon: number;
}

export interface BattleGameState {
  /** رمز الغرفة — null في اللعب المباشر بدون غرفة */
  roomCode: string | null;
  mode: BattleMode;
  /** إعدادات الستريمر لهذه المباراة */
  settings: BattleSettings;
  teams: [BattleTeamState, BattleTeamState];
  /** معرّفات الصور لهذه المباراة (10 من أصل 18) */
  deck: string[];
  /** الجولة الحالية — فهرس من 0 داخل deck */
  round: number;
  /** الفريق صاحب الدور */
  turn: 0 | 1;
  phase: BattlePhase;
  /** الصورة الحالية */
  itemId: string | null;
  /** المربعات المكشوفة — فهارس من 0 إلى 11 */
  revealed: number[];
  hintsUsed: number;
  attempts: number;
  /** الوقت المتبقي بالثواني (قد يكون كسرياً) */
  timeLeft: number;
  /** مدة هذه المرحلة بالثواني (45 أو 15) */
  timeTotal: number;
  /** ثوانٍ منذ آخر كشف تلقائي */
  tileClock: number;
  paused: boolean;
  lastWinner: 0 | 1 | null;
  lastPts: number;
  log: string[];
  /** فريق كل لاعب في الغرفة (معرّف اللاعب ← 0 نار / 1 بحر) */
  playerTeams: Record<string, 0 | 1>;
}

/* ---------------- الثوابت ---------------- */

export const BATTLE_ROUNDS = 10;
export const BATTLE_ROUND_SECONDS = 45;
export const BATTLE_STEAL_SECONDS = 15;
export const BATTLE_TILES = 12;
export const BATTLE_TILE_COLS = 4;
export const BATTLE_AUTO_REVEAL_EVERY = 5;
export const BATTLE_AUTO_REVEAL_MAX = 10;
export const BATTLE_BASE_POINTS = 100;
export const BATTLE_REVEAL_PENALTY = 5;
export const BATTLE_HINT_PENALTY = 15;
export const BATTLE_MIN_POINTS = 20;
export const BATTLE_RAID_POINTS = 40;
export const BATTLE_START_SHIELDS = 1;
export const BATTLE_START_RAIDS = 2;
export const BATTLE_STREAK_FOR_SHIELD = 3;

/* ---------------- إعدادات الستريمر ---------------- */

/** إعدادات معركة الصور التي يختارها الستريمر — الافتراضي يساوي
 *  السلوك الحالي تماماً، فلا يتغير شيء للعب القائم. */
export interface BattleSettings {
  /** عدد الجولات */
  rounds: number;
  /** ثواني الجولة */
  roundSeconds: number;
  /** ثواني فرصة السرقة */
  stealSeconds: number;
  /** قيمة الصورة بالبداية */
  basePoints: number;
  /** كم نقطة ينقص كل مربع مكشوف */
  revealPenalty: number;
  /** كم نقطة ينقص كل تلميح */
  hintPenalty: number;
  /** أقل قيمة للصورة */
  minPoints: number;
  /** كم نقطة تسرق الغارة */
  raidPoints: number;
  /** دروع البداية لكل فريق */
  startShields: number;
  /** غارات البداية لكل فريق */
  startRaids: number;
  /** إجابات متتالية تكسب درعاً */
  streakForShield: number;
  /** السرقة بنصف النقاط (إلا فبالقيمة الكاملة) */
  stealHalf: boolean;
}

export const DEFAULT_BATTLE_SETTINGS: BattleSettings = {
  rounds: BATTLE_ROUNDS,
  roundSeconds: BATTLE_ROUND_SECONDS,
  stealSeconds: BATTLE_STEAL_SECONDS,
  basePoints: BATTLE_BASE_POINTS,
  revealPenalty: BATTLE_REVEAL_PENALTY,
  hintPenalty: BATTLE_HINT_PENALTY,
  minPoints: BATTLE_MIN_POINTS,
  raidPoints: BATTLE_RAID_POINTS,
  startShields: BATTLE_START_SHIELDS,
  startRaids: BATTLE_START_RAIDS,
  streakForShield: BATTLE_STREAK_FOR_SHIELD,
  stealHalf: true,
};

/** دمج إعدادات جزئية مع الافتراضي، مع تقييد القيم بنطاقات آمنة. */
export function clampBattleSettings(
  partial: Partial<BattleSettings>,
): BattleSettings {
  const d = DEFAULT_BATTLE_SETTINGS;
  const n = (
    v: number | undefined,
    fallback: number,
    min: number,
    max: number,
  ): number =>
    Math.max(min, Math.min(max, Math.floor(Number.isFinite(v) ? (v as number) : fallback)));
  return {
    rounds: n(partial.rounds, d.rounds, 1, 20),
    roundSeconds: n(partial.roundSeconds, d.roundSeconds, 10, 120),
    stealSeconds: n(partial.stealSeconds, d.stealSeconds, 5, 60),
    basePoints: n(partial.basePoints, d.basePoints, 10, 500),
    revealPenalty: n(partial.revealPenalty, d.revealPenalty, 0, 50),
    hintPenalty: n(partial.hintPenalty, d.hintPenalty, 0, 100),
    minPoints: n(partial.minPoints, d.minPoints, 0, 100),
    raidPoints: n(partial.raidPoints, d.raidPoints, 0, 200),
    startShields: n(partial.startShields, d.startShields, 0, 5),
    startRaids: n(partial.startRaids, d.startRaids, 0, 5),
    streakForShield: n(partial.streakForShield, d.streakForShield, 2, 10),
    stealHalf: partial.stealHalf ?? d.stealHalf,
  };
}

/* ---------------- بنك الصور (18 صورة أصلية جديدة) ---------------- */

export const BATTLE_PICTURE_BANK: BattlePictureItem[] = [
  { id: 'lion', answer: 'أسد', aliases: ['الأسد'], cat: 'حيوانات', hints: ['يُلقَّب بملك الغابة', 'صوته زئير يُسمع من بعيد'] },
  { id: 'fox', answer: 'ثعلب', aliases: ['الثعلب'], cat: 'حيوانات', hints: ['حيوان برتقالي ذكي وماكر', 'ذيله كثيف وكبير'] },
  { id: 'rabbit', answer: 'أرنب', aliases: ['الأرنب'], cat: 'حيوانات', hints: ['أذناه طويلتان ويقفز', 'يحب أكل الجزر'] },
  { id: 'bear', answer: 'دب', aliases: ['الدب'], cat: 'حيوانات', hints: ['حيوان بني كبير يعيش في الغابة', 'يحب العسل كثيراً'] },
  { id: 'apple', answer: 'تفاحة', aliases: ['التفاحة'], cat: 'أكل', hints: ['فاكهة حمراء تنمو على الشجرة', 'بيضاء من الداخل وبها بذور'] },
  { id: 'cake', answer: 'كعكة', aliases: ['الكعكة', 'كيك'], cat: 'أكل', hints: ['تُقطَّع في أعياد الميلاد', 'فوقها شموع تُطفأ بأمنية'] },
  { id: 'orange', answer: 'برتقالة', aliases: ['البرتقالة', 'برتقال'], cat: 'أكل', hints: ['فاكهة برتقالية اللون', 'عصيرها من أشهر العصائر'] },
  { id: 'castle', answer: 'قلعة', aliases: ['القلعة'], cat: 'أماكن', hints: ['بناء قديم بأبراج وحصون', 'كان يعيش فيها الملوك'] },
  { id: 'tower', answer: 'برج', aliases: ['البرج'], cat: 'أماكن', hints: ['مبنى شاهق يعلو فوق المدينة', 'من قمته ترى كل شيء'] },
  { id: 'beach', answer: 'شاطئ', aliases: ['الشاطئ'], cat: 'أماكن', hints: ['رمل أصفر وبحر أزرق', 'فيه مظلة شمسية وكرة'] },
  { id: 'airplane', answer: 'طائرة', aliases: ['الطائرة'], cat: 'أشياء', hints: ['تطير في السماء بين الغيوم', 'لها جناحان ومحركات'] },
  { id: 'train', answer: 'قطار', aliases: ['القطار'], cat: 'أشياء', hints: ['يسير على سكة من حديد', 'عربات كثيرة ورا بعضها'] },
  { id: 'umbrella', answer: 'مظلة', aliases: ['المظلة', 'شمسية'], cat: 'أشياء', hints: ['تحميك من المطر', 'تُفتح وتُغلق بيد واحدة'] },
  { id: 'clock', answer: 'ساعة', aliases: ['الساعة'], cat: 'أشياء', hints: ['لها عقربان يدوران', 'تقيس الوقت بالدقائق والساعات'] },
  { id: 'mountain', answer: 'جبل', aliases: ['الجبل'], cat: 'طبيعة', hints: ['قمته مغطاة بالثلج الأبيض', 'أعلى بكثير من التل'] },
  { id: 'rose', answer: 'وردة', aliases: ['الوردة'], cat: 'طبيعة', hints: ['زهرة حمراء جميلة', 'لها أشواك على ساقها'] },
  { id: 'tree', answer: 'شجرة', aliases: ['الشجرة'], cat: 'طبيعة', hints: ['لها جذع وأغصان خضراء', 'تعطينا الظل والثمار'] },
  { id: 'rainbow', answer: 'قوس قزح', aliases: ['قوس القزح'], cat: 'طبيعة', hints: ['يظهر في السماء بعد المطر', 'فيه سبعة ألوان'] },
];

export function getBattlePicture(id: string | null | undefined): BattlePictureItem | undefined {
  if (!id) return undefined;
  return BATTLE_PICTURE_BANK.find((p) => p.id === id);
}

/** 10 صور عشوائية من البنك لهذه المباراة. */
export function buildBattleDeck(
  count: number = BATTLE_ROUNDS,
  random: () => number = Math.random,
): string[] {
  const ids = BATTLE_PICTURE_BANK.map((p) => p.id);
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, Math.max(1, Math.min(BATTLE_PICTURE_BANK.length, count)));
}

/* ---------------- مطابقة الإجابة ---------------- */

/** تطبيع عربي بسيط: تشكيل، همزات، تاء مربوطة، ألف مقصورة، «ال» التعريف. */
export function normalizeArabic(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/[إأآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/^ال/, '')
    .replace(/\s+/g, ' ');
}

export function battleAnswerMatches(item: BattlePictureItem, text: string): boolean {
  const n = normalizeArabic(text);
  if (!n) return false;
  return [item.answer, ...item.aliases].some((a) => normalizeArabic(a) === n);
}

/* ---------------- النقاط ---------------- */

/** قيمة الصورة الآن: القيمة الابتدائية − خصم الكشف لكل مربع مكشوف
 *  − خصم التلميح لكل تلميح، بحد أدنى لقيمة الصورة.
 *  في مرحلة السرقة تُحسب نصف القيمة (إن كان ذلك مفعّلاً بالإعدادات). */
export function battleWorth(state: BattleGameState): number {
  const s = state.settings;
  const base =
    s.basePoints -
    state.revealed.length * s.revealPenalty -
    state.hintsUsed * s.hintPenalty;
  const halved =
    state.phase === 'steal' && s.stealHalf ? Math.floor(base / 2) : base;
  return Math.max(s.minPoints, halved);
}

/** الفائز بالنقاط (null عند التعادل أو قبل النهاية). */
export function battleWinner(state: BattleGameState): 0 | 1 | null {
  if (state.teams[0].score === state.teams[1].score) return null;
  return state.teams[0].score > state.teams[1].score ? 0 : 1;
}

/* ---------------- آلة الحالات ---------------- */

export type BattleAction =
  | {
      type: 'start';
      mode: BattleMode;
      teamNames: [string, string];
      deck?: string[];
      settings?: Partial<BattleSettings>;
    }
  | { type: 'tick'; dt: number }
  | { type: 'reveal' }
  | { type: 'hint' }
  | { type: 'correct'; team: 0 | 1 }
  | { type: 'wrong' }
  | { type: 'give-up' }
  | { type: 'raid' }
  | { type: 'raid-shield' }
  | { type: 'raid-accept' }
  | { type: 'keep' }
  | { type: 'next' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'end' }
  | { type: 'update-settings'; settings: Partial<BattleSettings> }
  | { type: 'set-team'; userId: string; team: 0 | 1 };

const ALL_TILES: number[] = Array.from({ length: BATTLE_TILES }, (_, i) => i);

function freshTeam(name: string, settings: BattleSettings): BattleTeamState {
  return {
    name,
    score: 0,
    shields: settings.startShields,
    raids: settings.startRaids,
    streak: 0,
    correct: 0,
    bestStreak: 0,
    raidsWon: 0,
  };
}

export function createBattleState(
  roomCode: string | null,
  mode: BattleMode,
  teamNames: [string, string],
  deck: string[] = buildBattleDeck(),
  settings: BattleSettings = DEFAULT_BATTLE_SETTINGS,
): BattleGameState {
  return {
    roomCode,
    mode,
    settings,
    teams: [freshTeam(teamNames[0], settings), freshTeam(teamNames[1], settings)],
    deck,
    round: 0,
    turn: 0,
    phase: 'lobby',
    itemId: null,
    revealed: [],
    hintsUsed: 0,
    attempts: 0,
    timeLeft: settings.roundSeconds,
    timeTotal: settings.roundSeconds,
    tileClock: 0,
    paused: false,
    lastWinner: null,
    lastPts: 0,
    log: [],
    playerTeams: {},
  };
}

function pushLog(state: BattleGameState, line: string): string[] {
  return [...state.log, line].slice(-30);
}

function randomClosedTile(revealed: number[]): number | null {
  const closed = ALL_TILES.filter((i) => !revealed.includes(i));
  if (closed.length === 0) return null;
  return closed[Math.floor(Math.random() * closed.length)];
}

function revealOne(revealed: number[]): number[] {
  const t = randomClosedTile(revealed);
  return t === null ? revealed : [...revealed, t];
}

/** بدء جولة: تعيين الصورة والدور والمؤقّت وتصفير عدادات الجولة. */
function startRound(state: BattleGameState, round: number): BattleGameState {
  return {
    ...state,
    round,
    turn: (round % 2) as 0 | 1,
    phase: 'play',
    itemId: state.deck[round] ?? null,
    revealed: [],
    hintsUsed: 0,
    attempts: 0,
    timeLeft: state.settings.roundSeconds,
    timeTotal: state.settings.roundSeconds,
    tileClock: 0,
    paused: false,
    lastWinner: null,
    lastPts: 0,
  };
}

/** كشف الإجابة بدون نقاط (انتهى الوقت أو ما حدا عرفها). */
function revealNoPoints(state: BattleGameState, logLine: string): BattleGameState {
  return {
    ...state,
    phase: 'reveal',
    revealed: [...ALL_TILES],
    paused: false,
    log: pushLog(state, logLine),
  };
}

/** بدء فرصة السرقة للفريق الثاني: مدة السرقة من الإعدادات،
 *  نصف النقاط (إن كان مفعّلاً)، كشف مربعين إضافيين. */
function startSteal(state: BattleGameState): BattleGameState {
  let revealed = [...state.revealed];
  if (revealed.length < 8) {
    revealed = revealOne(revealOne(revealed));
  }
  return {
    ...state,
    phase: 'steal',
    turn: (1 - state.turn) as 0 | 1,
    attempts: 0,
    timeLeft: state.settings.stealSeconds,
    timeTotal: state.settings.stealSeconds,
    tileClock: 0,
    revealed,
  };
}

function timeoutTransition(state: BattleGameState): BattleGameState {
  if (state.phase === 'play' && state.mode === 'direct') return startSteal(state);
  const item = getBattlePicture(state.itemId);
  return revealNoPoints(
    state,
    `انتهى الوقت في الجولة ${state.round + 1} بدون إجابة${item ? ` — الصورة كانت «${item.answer}».` : '.'}`,
  );
}

function applyRaid(state: BattleGameState, team: 0 | 1): BattleGameState {
  const opp = (1 - team) as 0 | 1;
  const stolen = Math.min(state.settings.raidPoints, state.teams[opp].score);
  const teams: [BattleTeamState, BattleTeamState] = [
    { ...state.teams[0] },
    { ...state.teams[1] },
  ];
  teams[opp].score -= stolen;
  teams[team].score += stolen;
  teams[team].raidsWon += 1;
  return {
    ...state,
    teams,
    phase: 'reveal',
    log: pushLog(
      state,
      `غارة ناجحة! ${teams[team].name} سرق ${stolen} نقطة من ${teams[opp].name}.`,
    ),
  };
}

export function battleReducer(
  state: BattleGameState,
  action: BattleAction,
): BattleGameState {
  switch (action.type) {
    case 'start': {
      const settings = clampBattleSettings(action.settings ?? state.settings);
      const fresh = createBattleState(
        state.roomCode,
        action.mode,
        action.teamNames,
        action.deck ?? buildBattleDeck(settings.rounds),
        settings,
      );
      fresh.playerTeams = { ...state.playerTeams };
      return startRound(fresh, 0);
    }

    case 'tick': {
      if (state.paused) return state;
      if (state.phase !== 'play' && state.phase !== 'steal') return state;
      let next: BattleGameState = {
        ...state,
        timeLeft: state.timeLeft - action.dt,
        tileClock: state.tileClock + action.dt,
      };
      while (
        next.tileClock >= BATTLE_AUTO_REVEAL_EVERY &&
        next.revealed.length < BATTLE_AUTO_REVEAL_MAX
      ) {
        next = {
          ...next,
          tileClock: next.tileClock - BATTLE_AUTO_REVEAL_EVERY,
          revealed: revealOne(next.revealed),
        };
      }
      if (next.timeLeft <= 0) {
        next = { ...next, timeLeft: 0 };
        return timeoutTransition(next);
      }
      return next;
    }

    case 'reveal': {
      if (state.phase !== 'play' && state.phase !== 'steal') return state;
      if (state.revealed.length >= BATTLE_TILES - 1) return state;
      return { ...state, revealed: revealOne(state.revealed) };
    }

    case 'hint': {
      if (state.phase !== 'play' && state.phase !== 'steal') return state;
      const item = getBattlePicture(state.itemId);
      if (!item || state.hintsUsed >= item.hints.length) return state;
      return { ...state, hintsUsed: state.hintsUsed + 1 };
    }

    case 'correct': {
      if (state.phase !== 'play' && state.phase !== 'steal') return state;
      const item = getBattlePicture(state.itemId);
      if (!item) return state;
      const pts = battleWorth(state);
      const team = action.team;
      const opp = (1 - team) as 0 | 1;
      const teams: [BattleTeamState, BattleTeamState] = [
        { ...state.teams[0] },
        { ...state.teams[1] },
      ];
      teams[team].score += pts;
      teams[team].correct += 1;
      teams[team].streak += 1;
      teams[opp].streak = 0;
      teams[team].bestStreak = Math.max(
        teams[team].bestStreak,
        teams[team].streak,
      );
      let shieldMsg = '';
      if (teams[team].streak % state.settings.streakForShield === 0) {
        teams[team].shields += 1;
        shieldMsg = ` وكسب درعاً بسلسلة ${teams[team].streak}!`;
      }
      return {
        ...state,
        teams,
        phase: 'raid-choice',
        revealed: [...ALL_TILES],
        lastWinner: team,
        lastPts: pts,
        log: pushLog(
          state,
          `${teams[team].name} عرف «${item.answer}» وأخذ ${pts} نقطة.${shieldMsg}`,
        ),
      };
    }

    case 'wrong': {
      if (state.phase !== 'play' && state.phase !== 'steal') return state;
      if (state.phase === 'steal') {
        return revealNoPoints(
          state,
          `حاول ${state.teams[state.turn].name} السرقة وما زبطت.`,
        );
      }
      const attempts = state.attempts + 1;
      if (attempts >= 2) {
        const withAttempts = { ...state, attempts };
        return startSteal(withAttempts);
      }
      return { ...state, attempts };
    }

    case 'give-up': {
      if (state.phase === 'steal') {
        return revealNoPoints(state, `ما حدا عرف الصورة في الجولة ${state.round + 1}.`);
      }
      if (state.phase !== 'play') return state;
      if (state.mode === 'direct') return startSteal(state);
      return revealNoPoints(state, `ما حدا عرف الصورة في الجولة ${state.round + 1}.`);
    }

    case 'raid': {
      if (state.phase !== 'raid-choice' || state.lastWinner === null) return state;
      const team = state.lastWinner;
      const opp = (1 - team) as 0 | 1;
      if (state.teams[team].raids <= 0) return state;
      if (state.teams[opp].score < state.settings.raidPoints) return state;
      const teams: [BattleTeamState, BattleTeamState] = [
        { ...state.teams[0] },
        { ...state.teams[1] },
      ];
      teams[team].raids -= 1;
      const withRaid = { ...state, teams };
      if (state.teams[opp].shields > 0) {
        return { ...withRaid, phase: 'raid-decide' };
      }
      return applyRaid(withRaid, team);
    }

    case 'raid-shield': {
      if (state.phase !== 'raid-decide' || state.lastWinner === null) return state;
      const opp = (1 - state.lastWinner) as 0 | 1;
      if (state.teams[opp].shields <= 0) return state;
      const teams: [BattleTeamState, BattleTeamState] = [
        { ...state.teams[0] },
        { ...state.teams[1] },
      ];
      teams[opp].shields -= 1;
      return {
        ...state,
        teams,
        phase: 'reveal',
        log: pushLog(state, `${teams[opp].name} صدّ الغارة بالدرع.`),
      };
    }

    case 'raid-accept': {
      if (state.phase !== 'raid-decide' || state.lastWinner === null) return state;
      return applyRaid(state, state.lastWinner);
    }

    case 'keep': {
      if (state.phase !== 'raid-choice') return state;
      return { ...state, phase: 'reveal' };
    }

    case 'next': {
      if (state.phase !== 'reveal') return state;
      const nextRound = state.round + 1;
      if (nextRound >= state.deck.length) {
        return { ...state, phase: 'finished', paused: false };
      }
      return startRound(state, nextRound);
    }

    case 'pause': {
      if (state.phase !== 'play' && state.phase !== 'steal') return state;
      return { ...state, paused: true };
    }

    case 'resume': {
      return { ...state, paused: false };
    }

    case 'end': {
      return { ...state, phase: 'finished', paused: false };
    }

    case 'update-settings': {
      // قبل البدء: كل الإعدادات + إعادة بناء الرزمة إن تغيّر عدد الجولات.
      // بين الجولات (reveal): كل شيء عدا عدد الجولات — الرزمة ثابتة.
      if (state.phase === 'lobby') {
        const settings = clampBattleSettings({
          ...state.settings,
          ...action.settings,
        });
        const deck =
          action.settings.rounds !== undefined
            ? buildBattleDeck(settings.rounds)
            : state.deck;
        const fresh = createBattleState(
          state.roomCode,
          state.mode,
          [state.teams[0].name, state.teams[1].name],
          deck,
          settings,
        );
        fresh.playerTeams = { ...state.playerTeams };
        fresh.log = state.log;
        return fresh;
      }
      if (state.phase === 'reveal') {
        const { rounds: _rounds, ...safe } = action.settings;
        void _rounds;
        return {
          ...state,
          settings: clampBattleSettings({ ...state.settings, ...safe }),
        };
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
