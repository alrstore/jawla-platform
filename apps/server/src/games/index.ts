/** سجل الألعاب على الخادم — المرحلة 1: هيكل فقط.
 *  منطق كل لعبة (نقاط، جولات، أحداث) يُضاف هنا لعبة ورا لعبة
 *  في المراحل 2 و 3، بالقالب الموحّد: ملف واحد لكل لعبة. */
import { GAMES } from '@jawla/shared';

export const GAME_SLUGS = GAMES.map((g) => g.slug);

/** في هذه المرحلة لا منطق لعب بعد — الغرف تُدار كحالات عامة فقط. */
export function isKnownGame(slug: string): boolean {
  return GAME_SLUGS.includes(slug);
}
