/** عميل Socket.IO — اتصال واحد مشترك لكل الصفحة. */
import { io, type Socket } from 'socket.io-client';
import type { Room } from '@jawla/shared';

const URL = import.meta.env.VITE_SOCKET_URL ?? '';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(URL, { autoConnect: false });
  }
  return socket;
}

export function connectSocket(): Socket {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
}

export function joinRoomSocket(
  code: string,
  userId: string,
  name: string,
  onState: (room: Room) => void,
  onError: (msg: string) => void,
): () => void {
  const s = connectSocket();
  const stateHandler = (room: Room) => onState(room);
  const errorHandler = (e: { message: string }) => onError(e.message);
  s.on('room:state', stateHandler);
  s.on('room:error', errorHandler);
  s.emit('room:join', { code, userId, name });
  return () => {
    s.off('room:state', stateHandler);
    s.off('room:error', errorHandler);
    s.emit('room:leave', code);
  };
}
