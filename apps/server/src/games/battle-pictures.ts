/** محرك لعبة معركة الصور على الخادم — حالة الغرفة + المؤقّت + الأحداث.
 *  ذاكرة فقط (لا قاعدة بيانات): الألعاب تختفي عند إعادة تشغيل الخادم.
 *  الإجابة لا تُبث أبداً مع الحالة — الهوست يطلبها بحدث خاص
 *  (`battle:get-answer`) والخادم يرد عليه وحده. */
import type { Server, Socket } from 'socket.io';
import {
  battleAnswerMatches,
  battleReducer,
  buildBattleDeck,
  clampBattleSettings,
  createBattleState,
  getBattlePicture,
} from '@jawla/shared';
import type {
  BattleAction,
  BattleGameState,
  BattleMode,
  BattleSettings,
  Room,
} from '@jawla/shared';
import { getRoom } from '../socket/rooms';

const games = new Map<string, BattleGameState>();
const timers = new Map<string, NodeJS.Timeout>();

/** بث الحالة الحالية لكل من في الغرفة. */
export function emitBattleState(io: Server, code: string): void {
  const state = games.get(code);
  if (!state) return;
  io.to(code).emit('battle:state', state);
}

/** مؤقّت الجولة: نبضة كل 250ms تُنقّص الوقت وتكشف مربعاً كل 5 ثوانٍ.
 *  يتوقف وحده عندما تخرج اللعبة من مرحلتي اللعب والسرقة. */
function ensureTimer(io: Server, code: string): void {
  if (timers.has(code)) return;
  const timer = setInterval(() => {
    const state = games.get(code);
    if (!state || (state.phase !== 'play' && state.phase !== 'steal')) {
      clearInterval(timer);
      timers.delete(code);
      return;
    }
    if (state.paused) return;
    const next = battleReducer(state, { type: 'tick', dt: 0.25 });
    if (next !== state) {
      games.set(code, next);
      emitBattleState(io, code);
    }
  }, 250);
  timers.set(code, timer);
}

/** حالة «لوبي» للغرفة إن لم تكن موجودة — تُنشأ عند أول انضمام. */
export function ensureBattleGame(code: string): BattleGameState {
  let game = games.get(code);
  if (!game) {
    game = createBattleState(code, 'stream', ['فريق النار', 'فريق البحر']);
    games.set(code, game);
  }
  return game;
}

function isHost(socket: Socket, room: Room): boolean {
  return socket.data.userId === room.hostId;
}

function fail(socket: Socket, message: string): void {
  socket.emit('battle:error', { message });
}

/** الهوست يبدأ المباراة (وضع بث أو مباشر عبر الغرفة). */
export function handleBattleStart(
  io: Server,
  socket: Socket,
  payload: {
    code: string;
    mode: BattleMode;
    teamNames: [string, string];
    settings?: Partial<BattleSettings>;
  },
): void {
  const room = getRoom(payload.code);
  if (!room) return fail(socket, 'الغرفة غير موجودة');
  if (room.gameSlug !== 'battle-pictures') {
    return fail(socket, 'هذه الغرفة ليست لمعركة الصور');
  }
  if (!isHost(socket, room)) return fail(socket, 'فقط الهوست يبدأ اللعبة');
  const names: [string, string] = [
    payload.teamNames?.[0]?.trim() || 'فريق النار',
    payload.teamNames?.[1]?.trim() || 'فريق البحر',
  ];
  const settings = clampBattleSettings(payload.settings ?? {});
  const deck = buildBattleDeck(settings.rounds);
  let state = createBattleState(room.code, payload.mode, names, deck, settings);
  state = battleReducer(state, {
    type: 'start',
    mode: payload.mode,
    teamNames: names,
    deck,
    settings,
  });
  state.playerTeams = { ...(games.get(room.code)?.playerTeams ?? {}) };
  games.set(room.code, state);
  ensureTimer(io, room.code);
  emitBattleState(io, room.code);
}

/** أي إجراء تحكم: الهوست فقط (عدا اختيار الفريق — أي لاعب). */
export function handleBattleAction(
  io: Server,
  socket: Socket,
  payload: { code: string; action: BattleAction },
): void {
  const room = getRoom(payload.code);
  if (!room) return fail(socket, 'الغرفة غير موجودة');
  const game = games.get(room.code);
  if (!game) return fail(socket, 'اللعبة لم تبدأ بعد');
  if (payload.action.type === 'set-team') {
    const userId = String(socket.data.userId ?? '');
    if (!userId) return;
    const next = battleReducer(game, {
      type: 'set-team',
      userId,
      team: payload.action.team,
    });
    games.set(room.code, next);
    emitBattleState(io, room.code);
    return;
  }
  if (!isHost(socket, room)) return fail(socket, 'فقط الهوست يتحكم باللعبة');
  if (payload.action.type === 'update-settings') {
    if (game.phase !== 'lobby' && game.phase !== 'reveal') {
      return fail(socket, 'الإعدادات تُعدَّل قبل البدء أو بين الجولات فقط');
    }
  }
  const next = battleReducer(game, payload.action);
  games.set(room.code, next);
  if (next.phase === 'play' || next.phase === 'steal') {
    ensureTimer(io, room.code);
  }
  emitBattleState(io, room.code);
}

/** لاعب يكتب إجابة: صحيحة تُسجَّل لفريقه، خاطئة تُرد عليه فقط
 *  (في وضع البث لا تُحسب محاولات على الجمهور — الهوست هو الحكم). */
export function handleBattleAnswer(
  io: Server,
  socket: Socket,
  payload: { code: string; text: string },
): void {
  const room = getRoom(payload.code);
  if (!room) return fail(socket, 'الغرفة غير موجودة');
  const game = games.get(room.code);
  if (!game) return;
  if (game.phase !== 'play' && game.phase !== 'steal') return;
  const userId = String(socket.data.userId ?? '');
  const team = game.playerTeams[userId];
  if (team === undefined) {
    socket.emit('battle:answer-result', {
      ok: false,
      message: 'اختر فريقك أولاً',
    });
    return;
  }
  const item = getBattlePicture(game.itemId);
  if (!item) return;
  const ok = battleAnswerMatches(item, payload.text);
  if (ok) {
    const next = battleReducer(game, { type: 'correct', team });
    games.set(room.code, next);
    emitBattleState(io, room.code);
  } else {
    socket.emit('battle:answer-result', {
      ok: false,
      message: 'إجابة خاطئة — حاول مرة أخرى',
    });
  }
}

/** الهوست وحده يطلب الإجابة الحالية (لزر «الإجابة للمضيف»). */
export function handleBattleGetAnswer(
  socket: Socket,
  payload: { code: string },
): void {
  const room = getRoom(payload.code);
  if (!room) return;
  if (!isHost(socket, room)) return;
  const game = games.get(room.code);
  if (!game || !game.itemId) return;
  const item = getBattlePicture(game.itemId);
  if (!item) return;
  socket.emit('battle:answer', { answer: item.answer, itemId: item.id });
}
