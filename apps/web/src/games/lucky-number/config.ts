/** إعدادات لعبة رقم الحظ — مبنية بالكامل داخل المنصة.
 *  شاشة اللعب: LuckyNumberGame.tsx (هوست + لاعبون + لعب مباشر).
 *  المنطق المشترك: packages/shared/src/lucky-number.ts.
 *  الخادم: apps/server/src/games/lucky-number.ts. */
import { DEFAULT_LUCKY_SETTINGS, getGame } from '@jawla/shared';
import type { LuckySettings } from '@jawla/shared';

export const GAME = getGame('lucky-number');

export const GAME_SETTINGS: LuckySettings = {
  ...DEFAULT_LUCKY_SETTINGS,
};

export const GAME_STATUS = GAME?.status ?? 'soon';

/** مسارات اللعبة داخل المنصة. */
export const GAME_ROUTES = {
  page: '/games/lucky-number',
  directPlay: '/games/lucky-number/play',
  room: (code: string) => `/games/lucky-number/room/${code}`,
} as const;
