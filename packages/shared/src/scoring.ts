/** قواعد النقاط الموحدة لمنصة جولة — تُستخدم بالواجهة والخادم معاً. */
import type { RoomSettings, TeamScore } from './types';

/** نقاط الإجابة الصحيحة */
export const POINTS_CORRECT_ANSWER = 1;
/** نقاط الفوز بالمواجهة */
export const POINTS_DUEL_WIN = 2;
/** إقصاء واحد يُضاف عند الفوز بالمواجهة */
export const ELIMINATIONS_DUEL_WIN = 1;

export const DEFAULT_ROOM_SETTINGS: RoomSettings = {
  durationMinutes: 45,
  turnClockSeconds: 60,
  raids: 2,
  shields: 2,
  perTeam: 5,
  reserves: 5,
  skipPenalty: 3,
  pickTimeSeconds: 30,
  shieldTimeSeconds: 15,
  raidTimeSeconds: 60,
  raidSkipSeconds: 20,
};

/** ترتيب الفرق: بالنقاط أولاً، ثم بالإقصاءات. */
export function rankTeams(scores: TeamScore[]): TeamScore[] {
  return [...scores].sort(
    (a, b) => b.points - a.points || b.eliminations - a.eliminations,
  );
}

/** توليد رمز غرفة من 4 أحرف (بدون حروف ملتبسة مثل O و I و 0 و 1). */
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function generateRoomCode(random: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    code += CODE_CHARS[Math.floor(random() * CODE_CHARS.length)];
  }
  return code;
}
