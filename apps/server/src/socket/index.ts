/** Socket.IO — الاتصال اللحظي بين الهوست واللاعبين.
 *  الغرف العامة (انضمام/مغادرة/حالة) + أحداث معركة الصور ورقم الحظ. */
import type { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { getRoom, joinRoom } from './rooms';
import {
  ensureBattleGame,
  handleBattleAction,
  handleBattleAnswer,
  handleBattleGetAnswer,
  handleBattleStart,
} from '../games/battle-pictures';
import {
  ensureLuckyGame,
  handleLuckyAction,
  handleLuckyStart,
  setLuckySocket,
} from '../games/lucky-number';

export function attachSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    // الواجهة تُقدَّم من نفس الخادم في الإنتاج، فأصل الطلب هو أصل الصفحة.
    // نعكس أصل الطلب بدل تقييده بمضيف التطوير المحلي.
    cors: { origin: true, methods: ['GET', 'POST'] },
  });

  // رقم الحظ: حقن رسائل شات التطوير يحتاج مرجع الخادم
  setLuckySocket(io);

  io.on('connection', (socket) => {
    // الانضمام إلى غرفة برمزها
    socket.on(
      'room:join',
      (payload: { code: string; userId: string; name: string }) => {
        const room = joinRoom({
          code: payload.code,
          userId: payload.userId,
          name: payload.name,
        });
        if (!room) {
          socket.emit('room:error', { message: 'الغرفة غير موجودة' });
          return;
        }
        socket.data.userId = payload.userId;
        socket.data.code = room.code;
        socket.join(room.code);
        socket.emit('room:state', room);
        socket.to(room.code).emit('room:state', room);
        // غرف معركة الصور تجهّز حالة «لوبي» فور أول انضمام
        if (room.gameSlug === 'battle-pictures') {
          const game = ensureBattleGame(room.code);
          socket.emit('battle:state', game);
        }
        // غرف رقم الحظ تجهّز حالة «لوبي» فور أول انضمام
        if (room.gameSlug === 'lucky-number') {
          const game = ensureLuckyGame(room.code);
          socket.emit('lucky:state', game);
        }
      },
    );

    // مغادرة الغرفة
    socket.on('room:leave', (code: string) => {
      socket.leave(String(code).toUpperCase());
    });

    // طلب حالة الغرفة الحالية
    socket.on('room:get', (code: string) => {
      const room = getRoom(String(code));
      if (room) socket.emit('room:state', room);
      else socket.emit('room:error', { message: 'الغرفة غير موجودة' });
    });

    // ---- معركة الصور ----
    socket.on('battle:start', (payload) => handleBattleStart(io, socket, payload));
    socket.on('battle:action', (payload) => handleBattleAction(io, socket, payload));
    socket.on('battle:answer', (payload) => handleBattleAnswer(io, socket, payload));
    socket.on('battle:get-answer', (payload) => handleBattleGetAnswer(socket, payload));

    // ---- رقم الحظ ----
    socket.on('lucky:start', (payload) => handleLuckyStart(io, socket, payload));
    socket.on('lucky:action', (payload) => handleLuckyAction(io, socket, payload));

    socket.on('disconnect', () => {
      // لا حالة دائمة في هذه المرحلة — لا شيء لتنظيفه
    });
  });

  return io;
}
