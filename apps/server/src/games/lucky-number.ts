/** محرك لعبة رقم الحظ على الخادم — حالة الغرفة + المؤقّت + الأحداث
 *  + اتصال شات TikTok التلقائي.
 *  ذاكرة فقط (لا قاعدة بيانات): الألعاب تختفي عند إعادة تشغيل الخادم.
 *  كل شيء تلقائي من شات TikTok في وضع الشات: المشاهد يكتب كلمة
 *  الدخول فينضم، وصاحب الدور يكتب 1 أو 2 أو 3 فيدور الدولاب،
 *  والمُقصي يكتب رقم اللاعب فيُقصى — بلا أي ضغطة من الهوست أثناء
 *  اللعب. الهوست يبدأ ويوقف ويضبط الإعدادات فقط. إن تعذّر اتصال
 *  الشات، يرجع وضع رمز الغرفة ويضغط الهوست كاحتياط. */
import type { Server, Socket } from 'socket.io';
import {
  aliveMains,
  clampLuckySettings,
  createLuckyState,
  luckyReducer,
} from '@jawla/shared';
import type {
  BattleMode,
  LuckyAction,
  LuckyGameState,
  LuckySettings,
  Room,
} from '@jawla/shared';
import { env } from '../config/env';
import { getRoom } from '../socket/rooms';
import type { ChatSource, TikTokChatMessage } from '../tiktok/chat-source';
import { SimulatedChatSource } from '../tiktok/simulated-chat';
import { TikTokLiveChatSource } from '../tiktok/tiktok-live';
import { routeLuckyChatMessage } from './lucky-chat';

const games = new Map<string, LuckyGameState>();
const timers = new Map<string, NodeJS.Timeout>();
/** مصدر شات TikTok لكل غرفة (غرفة واحدة = بث واحد). */
const chatSources = new Map<string, { source: ChatSource; username: string }>();
/** مرجع الخادم لحقن رسائل التطوير — يُضبط عند ربط Socket.IO. */
let ioRef: Server | null = null;

export function setLuckySocket(io: Server): void {
  ioRef = io;
}

/** بث الحالة الحالية لكل من في الغرفة. */
export function emitLuckyState(io: Server, code: string): void {
  const state = games.get(code);
  if (!state) return;
  io.to(code).emit('lucky:state', state);
}

/** مؤقّت اللعبة: نبضة كل 250ms — دوران الدولاب وموقّت الاختيار،
 *  والانتقال التلقائي للدور التالي بين الجولات في وضع الشات.
 *  يتوقف وحده عندما تخرج اللعبة من هذه المراحل. */
function ensureTimer(io: Server, code: string): void {
  if (timers.has(code)) return;
  const timer = setInterval(() => {
    const state = games.get(code);
    const active =
      state &&
      (state.phase === 'spin' ||
        state.phase === 'pick' ||
        (state.phase === 'reveal' && state.chatEntry));
    if (!state || !active) {
      clearInterval(timer);
      timers.delete(code);
      return;
    }
    const next = luckyReducer(state, { type: 'tick', dt: 0.25 });
    if (next !== state) {
      games.set(code, next);
      emitLuckyState(io, code);
    }
  }, 250);
  timers.set(code, timer);
}

/** حالة «لوبي» للغرفة إن لم تكن موجودة — تُنشأ عند أول انضمام. */
export function ensureLuckyGame(code: string): LuckyGameState {
  let game = games.get(code);
  if (!game) {
    game = createLuckyState(code, 'stream');
    games.set(code, game);
  }
  return game;
}

function isHost(socket: Socket, room: Room): boolean {
  return socket.data.userId === room.hostId;
}

function fail(socket: Socket, message: string): void {
  socket.emit('lucky:error', { message });
}

/** طبّق إجراءً موجَّهاً من الشات على حالة الغرفة وبثّها. */
function applyChatAction(io: Server, code: string, action: LuckyAction): void {
  const state = games.get(code);
  if (!state) return;
  const next = luckyReducer(state, action);
  if (next === state) return;
  games.set(code, next);
  if (
    next.phase === 'spin' ||
    next.phase === 'pick' ||
    (next.phase === 'reveal' && next.chatEntry)
  ) {
    ensureTimer(io, code);
  }
  emitLuckyState(io, code);
}

/** مزامنة مصدر الشات مع إعدادات الغرفة: اتصال عند ضبط حساب
 *  TikTok، وفصل عند مسحه، وإعادة اتصال عند تغييره أو عند فشل
 *  سابق وطلب الهوست صراحة (force). لا تفعل شيئاً إن كان المصدر
 *  الحالي لنفس الحساب. */
function syncLuckyChat(
  io: Server,
  code: string,
  state: LuckyGameState,
  force = false,
): void {
  const username = (state.settings.tiktokUsername ?? '').trim();
  const current = chatSources.get(code);
  if (!username) {
    if (current) {
      void current.source.disconnect();
      chatSources.delete(code);
    }
    if (state.chatStatus !== 'off') {
      const next = luckyReducer(state, {
        type: 'set-chat',
        status: 'off',
        username: null,
      });
      games.set(code, next);
      emitLuckyState(io, code);
    }
    return;
  }
  if (
    current &&
    current.username === username &&
    !(force && current.source.status === 'error')
  ) {
    // المصدر موجود أصلاً لنفس الحساب — زامِن حالة الشات في اللعبة
    // مع حالته الفعلية: بعد البدء تُبنى حالة جديدة بحالة «بيتصل»،
    // وبلا هذه المزامنة تبقى كذلك رغم اتصال المصدر، فيُسمح بضغطات
    // الهوست أثناء اللعب بالخطأ.
    if (state.chatStatus !== current.source.status) {
      const next = luckyReducer(state, {
        type: 'set-chat',
        status: current.source.status,
        username,
      });
      games.set(code, next);
      emitLuckyState(io, code);
    }
    return;
  }
  if (current) {
    void current.source.disconnect();
    chatSources.delete(code);
  }
  const source: ChatSource = env.luckyChatSimulated
    ? new SimulatedChatSource(username)
    : new TikTokLiveChatSource(username);
  chatSources.set(code, { source, username });
  source.onStatus((status) => {
    const s = games.get(code);
    if (!s) return;
    const next = luckyReducer(s, {
      type: 'set-chat',
      status,
      username: status === 'off' ? null : username,
    });
    games.set(code, next);
    emitLuckyState(io, code);
  });
  source.onMessage((msg) => {
    const s = games.get(code);
    if (!s) return;
    const action = routeLuckyChatMessage(s, msg);
    if (!action) return;
    applyChatAction(io, code, action);
  });
  const connecting = luckyReducer(state, {
    type: 'set-chat',
    status: 'connecting',
    username,
  });
  games.set(code, connecting);
  emitLuckyState(io, code);
  void source.connect();
}

/** مصدر الشات الحالي للغرفة — للاختبار (دفع رسائل محاكاة). */
export function getLuckyChatSource(code: string): ChatSource | null {
  return chatSources.get(code.toUpperCase())?.source ?? null;
}

/** حقن رسالة شات في غرفة — للتطوير والاختبار فقط (نقطة /api/dev).
 *  تمر بنفس توجيه رسائل الشات الحقيقية. */
export function injectLuckyChat(
  code: string,
  msg: TikTokChatMessage,
): LuckyGameState | null {
  const io = ioRef;
  const upper = code.toUpperCase();
  const state = games.get(upper);
  if (!state || !io) return null;
  const action = routeLuckyChatMessage(state, msg);
  if (!action) return state;
  const next = luckyReducer(state, action);
  if (next === state) return state;
  games.set(upper, next);
  if (
    next.phase === 'spin' ||
    next.phase === 'pick' ||
    (next.phase === 'reveal' && next.chatEntry)
  ) {
    ensureTimer(io, upper);
  }
  emitLuckyState(io, upper);
  return next;
}

/** الهوست يبدأ اللعبة (وضع بث أو مباشر عبر الغرفة) بإعداداته.
 *  في وضع الشات: لا بدء قبل انضمام أساسي واحد على الأقل لكل فريق
 *  من الشات — وإلا يبقى اللوبي مفتوحاً للدخول. */
export function handleLuckyStart(
  io: Server,
  socket: Socket,
  payload: {
    code: string;
    mode: BattleMode;
    settings?: Partial<LuckySettings>;
  },
): void {
  const room = getRoom(payload.code);
  if (!room) return fail(socket, 'الغرفة غير موجودة');
  if (room.gameSlug !== 'lucky-number') {
    return fail(socket, 'هذه الغرفة ليست لرقم الحظ');
  }
  if (!isHost(socket, room)) return fail(socket, 'فقط الهوست يبدأ اللعبة');
  const settings = clampLuckySettings(payload.settings ?? {});
  const prev = games.get(room.code);
  let state = createLuckyState(
    room.code,
    payload.mode,
    settings,
    prev?.addedPlayers ?? [],
  );
  state.customSeq = prev?.customSeq ?? 0;
  state = luckyReducer(state, {
    type: 'start',
    mode: payload.mode,
    settings,
  });
  state.playerTeams = { ...(prev?.playerTeams ?? {}) };
  if (
    state.chatEntry &&
    (aliveMains(state.teams[0]).length === 0 ||
      aliveMains(state.teams[1]).length === 0)
  ) {
    return fail(
      socket,
      `لازم لاعب أساسي واحد على الأقل بكل فريق — خلي المشاهدين يكتبوا «${settings.joinKeyword}» في الشات`,
    );
  }
  games.set(room.code, state);
  emitLuckyState(io, room.code);
  syncLuckyChat(io, room.code, state, true);
}

/** أي إجراء تحكم: الهوست فقط (عدا اختيار الفريق — أي لاعب).
 *  في وضع الشات المتصل: لا ضغطات من الهوست أثناء اللعب (spin /
 *  pick / next) — اللعب تلقائي من الشات. إن تعذّر الشات، يعود
 *  الضغط للهوست كاحتياط. أما chat-join و set-chat فمن الشات
 *  فقط — لا تُقبل من أي عميل. */
export function handleLuckyAction(
  io: Server,
  socket: Socket,
  payload: { code: string; action: LuckyAction },
): void {
  const room = getRoom(payload.code);
  if (!room) return fail(socket, 'الغرفة غير موجودة');
  if (payload.action.type === 'start') {
    return handleLuckyStart(io, socket, {
      code: payload.code,
      mode: payload.action.mode,
      settings: payload.action.settings,
    });
  }
  const game = games.get(room.code);
  if (!game) return fail(socket, 'اللعبة لم تبدأ بعد');
  if (payload.action.type === 'set-team') {
    const userId = String(socket.data.userId ?? '');
    if (!userId) return;
    const next = luckyReducer(game, {
      type: 'set-team',
      userId,
      team: payload.action.team,
    });
    games.set(room.code, next);
    emitLuckyState(io, room.code);
    return;
  }
  if (
    payload.action.type === 'chat-join' ||
    payload.action.type === 'set-chat'
  ) {
    return fail(socket, 'هذا الإجراء يأتي من الشات فقط');
  }
  if (!isHost(socket, room)) return fail(socket, 'فقط الهوست يتحكم باللعبة');
  const chatAuto =
    game.chatEntry &&
    (game.chatStatus === 'live' || game.chatStatus === 'simulated');
  if (
    chatAuto &&
    (payload.action.type === 'spin' ||
      payload.action.type === 'pick' ||
      payload.action.type === 'next')
  ) {
    return fail(
      socket,
      'اللعب تلقائي من الشات — الهوست ما بيضغط، اللاعب بيكتب بالشات',
    );
  }
  if (payload.action.type === 'pick') {
    const pickNumber = payload.action.number;
    const opp = (1 - game.turnTeam) as 0 | 1;
    const target = aliveMains(game.teams[opp]).find(
      (p) => p.number === pickNumber,
    );
    if (!target) {
      return fail(socket, 'لا يوجد لاعب حي بهذا الرقم عند الفريق الخصم');
    }
  }
  if (payload.action.type === 'update-settings') {
    if (game.phase !== 'lobby' && game.phase !== 'reveal') {
      return fail(socket, 'الإعدادات تُعدَّل قبل البدء أو بين الجولات فقط');
    }
  }
  const next = luckyReducer(game, payload.action);
  games.set(room.code, next);
  if (
    next.phase === 'spin' ||
    next.phase === 'pick' ||
    (next.phase === 'reveal' && next.chatEntry)
  ) {
    ensureTimer(io, room.code);
  }
  emitLuckyState(io, room.code);
  syncLuckyChat(io, room.code, next, payload.action.type === 'update-settings');
}
