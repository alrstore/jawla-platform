/** توجيه رسائل شات TikTok إلى إجراءات لعبة رقم الحظ — تلقائي بالكامل.
 *  دالة نقية: تأخذ الحالة الحالية ورسالة شات، وترجع الإجراء أو null
 *  إن لم تكن الرسالة أمراً صالحاً في هذه المرحلة. يعمل فقط في وضع
 *  شات TikTok (chatEntry). الهوست لا يتدخل أبداً أثناء اللعب. */
import { findLuckyPlayer } from '@jawla/shared';
import type { LuckyAction, LuckyGameState } from '@jawla/shared';
import type { TikTokChatMessage } from '../tiktok/chat-source';

export function routeLuckyChatMessage(
  state: LuckyGameState,
  msg: TikTokChatMessage,
): LuckyAction | null {
  if (!state.chatEntry) return null;
  const text = (msg.comment ?? '').trim();
  if (!text) return null;
  const uid = (msg.uniqueId ?? '').trim().toLowerCase();
  if (!uid) return null;

  // كلمة الدخول → انضمام تلقائي (لوبي: أي مقعد؛ بين الجولات: احتياط)
  const keyword = state.settings.joinKeyword;
  if (
    text === keyword ||
    text.toLowerCase() === keyword.toLowerCase()
  ) {
    if (state.phase === 'lobby' || state.phase === 'reveal') {
      return { type: 'chat-join', tiktokId: uid, name: msg.nickname };
    }
    return null;
  }

  // صاحب الدور يكتب 1 أو 2 أو 3 → الدولاب يدور
  if (state.phase === 'play') {
    const turn = findLuckyPlayer(state, state.turnPlayerId);
    if (
      turn?.tiktokId &&
      turn.tiktokId === uid &&
      (text === '1' || text === '2' || text === '3')
    ) {
      return { type: 'spin', machine: Number(text) as 1 | 2 | 3 };
    }
    return null;
  }

  // المُقصي يكتب رقم اللاعب → إقصاء (المختزِل يتحقق من وجود الهدف)
  if (state.phase === 'pick') {
    const picker = findLuckyPlayer(state, state.pickerId);
    if (picker?.tiktokId && picker.tiktokId === uid) {
      const n = Number(text);
      if (Number.isInteger(n) && n > 0) {
        return { type: 'pick', number: n };
      }
    }
    return null;
  }

  return null;
}
