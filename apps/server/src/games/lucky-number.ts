/** محرك لعبة رقم الحظ على الخادم — حالة الغرفة + المؤقّت + الأحداث.
 *  ذاكرة فقط (لا قاعدة بيانات): الألعاب تختفي عند إعادة تشغيل الخادم.
 *  الهوست وحده يتحكم (عدا اختيار الفريق) — هو من يقرأ الشات ويضغط
 *  رقم الماكينة ورقم اللاعب المُقصى نيابة عن اللاعبين، لأن ربط
 *  TikTok بحسابات اللاعبين لم يُبنَ بعد. */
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
import { getRoom } from '../socket/rooms';

const games = new Map<string, LuckyGameState>();
const timers = new Map<string, NodeJS.Timeout>();

/** بث الحالة الحالية لكل من في الغرفة. */
export function emitLuckyState(io: Server, code: string): void {
  const state = games.get(code);
  if (!state) return;
  io.to(code).emit('lucky:state', state);
}

/** مؤقّت اللعبة: نبضة كل 250ms — دوران الدولاب وموقّت الاختيار.
 *  يتوقف وحده عندما تخرج اللعبة من مرحلتي الدوران والاختيار. */
function ensureTimer(io: Server, code: string): void {
  if (timers.has(code)) return;
  const timer = setInterval(() => {
    const state = games.get(code);
    if (!state || (state.phase !== 'spin' && state.phase !== 'pick')) {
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

/** الهوست يبدأ اللعبة (وضع بث أو مباشر عبر الغرفة) بإعداداته. */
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
  let state = createLuckyState(room.code, payload.mode, settings);
  state = luckyReducer(state, {
    type: 'start',
    mode: payload.mode,
    settings,
  });
  state.playerTeams = { ...(games.get(room.code)?.playerTeams ?? {}) };
  games.set(room.code, state);
  emitLuckyState(io, room.code);
}

/** أي إجراء تحكم: الهوست فقط (عدا اختيار الفريق — أي لاعب). */
export function handleLuckyAction(
  io: Server,
  socket: Socket,
  payload: { code: string; action: LuckyAction },
): void {
  const room = getRoom(payload.code);
  if (!room) return fail(socket, 'الغرفة غير موجودة');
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
  if (!isHost(socket, room)) return fail(socket, 'فقط الهوست يتحكم باللعبة');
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
  if (next.phase === 'spin' || next.phase === 'pick') {
    ensureTimer(io, room.code);
  }
  emitLuckyState(io, room.code);
}
