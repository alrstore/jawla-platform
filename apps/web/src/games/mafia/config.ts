/** إعدادات لعبة المافيا — ليلة القرية — المرحلة 1: هيكل فقط.
 *  شاشة اللعب (index.tsx + HostView.tsx + PlayerView.tsx) تُبنى
 *  في المرحلة 2 (للألعاب الجاهزة) أو 3 (للباقية). */
import { DEFAULT_ROOM_SETTINGS, getGame } from '@jawla/shared';
import type { RoomSettings } from '@jawla/shared';

export const GAME = getGame('mafia');

export const GAME_SETTINGS: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
};

export const GAME_STATUS = GAME?.status ?? 'soon';
