/** إعدادات لعبة معركة الصور — مبنية بالكامل داخل المنصة.
 *  شاشة اللعب: BattlePicturesGame.tsx (هوست + لاعبون + لعب مباشر).
 *  الصور: pictures.tsx (18 صورة أصلية جديدة).
 *  المنطق المشترك: packages/shared/src/battle-pictures.ts.
 *  الخادم: apps/server/src/games/battle-pictures.ts. */
import { DEFAULT_ROOM_SETTINGS, getGame } from '@jawla/shared';
import type { RoomSettings } from '@jawla/shared';

export const GAME = getGame('battle-pictures');

export const GAME_SETTINGS: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
};

export const GAME_STATUS = GAME?.status ?? 'soon';

/** مسارات اللعبة داخل المنصة. */
export const GAME_ROUTES = {
  page: '/games/battle-pictures',
  directPlay: '/games/battle-pictures/play',
  room: (code: string) => `/games/battle-pictures/room/${code}`,
} as const;
