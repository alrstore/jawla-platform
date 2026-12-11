/** مخزن الغرف في الذاكرة — المرحلة 1.
 *  لا قاعدة بيانات بعد: الغرف تختفي عند إعادة تشغيل الخادم.
 *  PostgreSQL يأتي في مرحلة لاحقة (انظر src/db/schema.sql). */
import { DEFAULT_ROOM_SETTINGS, generateRoomCode } from '@jawla/shared';
import type {
  CreateRoomRequest,
  JoinRoomRequest,
  Room,
} from '@jawla/shared';

const rooms = new Map<string, Room>();

export function createRoom(req: CreateRoomRequest): Room {
  let code = generateRoomCode();
  while (rooms.has(code)) code = generateRoomCode();

  const room: Room = {
    code,
    gameSlug: req.gameSlug,
    hostId: req.hostId,
    status: 'lobby',
    settings: { ...DEFAULT_ROOM_SETTINGS, ...(req.settings ?? {}) },
    players: [
      {
        userId: req.hostId,
        name: req.hostName,
        team: null,
        score: 0,
        eliminated: false,
      },
    ],
    createdAt: new Date().toISOString(),
  };
  rooms.set(code, room);
  return room;
}

export function getRoom(code: string): Room | undefined {
  return rooms.get(code.toUpperCase());
}

export function joinRoom(req: JoinRoomRequest): Room | null {
  const room = getRoom(req.code);
  if (!room) return null;
  if (room.status === 'finished') return null;
  const existing = room.players.find((p) => p.userId === req.userId);
  if (!existing) {
    room.players.push({
      userId: req.userId,
      name: req.name,
      team: req.team ?? null,
      score: 0,
      eliminated: false,
    });
  }
  return room;
}

export function listRooms(): Room[] {
  return [...rooms.values()];
}

export function setRoomStatus(
  code: string,
  status: Room['status'],
): Room | null {
  const room = getRoom(code);
  if (!room) return null;
  room.status = status;
  return room;
}
