/** Socket.IO — الاتصال اللحظي بين الهوست واللاعبين.
 *  المرحلة 1: انضمام الغرف وبث الحالة. أحداث اللعب نفسها
 *  (نقاط، مؤقّت، غارة/درع) تأتي مع كل لعبة في المرحلة 4. */
import type { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { env } from '../config/env';
import { getRoom, joinRoom } from './rooms';

export function attachSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: { origin: env.clientUrl, methods: ['GET', 'POST'] },
  });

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
        socket.join(room.code);
        socket.emit('room:state', room);
        socket.to(room.code).emit('room:state', room);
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

    socket.on('disconnect', () => {
      // لا حالة دائمة في هذه المرحلة — لا شيء لتنظيفه
    });
  });

  return io;
}
