/** مسارات اللعبة (REST) — المرحلة 1: إنشاء غرفة والانضمام إليها.
 *  مسارات الحسابات والفرق والبطولة والشركاء تأتي في مراحل لاحقة. */
import { Router } from 'express';
import { GAMES, getGame } from '@jawla/shared';
import { env } from '../config/env';
import { injectLuckyChat } from '../games/lucky-number';
import { HttpError } from '../middleware/errors';
import { createRoom, getRoom, joinRoom, listRooms } from '../socket/rooms';

export const gameRouter = Router();

/** حقن رسالة شات محاكاة في غرفة رقم الحظ — للتطوير والاختبار فقط.
 *  تُسجَّل فقط عندما يكون LUCKY_CHAT_SIMULATED=1؛ في الإنتاج
 *  (ومنها Railway) لا وجود لها أصلاً. */
if (env.luckyChatSimulated) {
  gameRouter.post('/dev/lucky-chat', (req, res) => {
    const { code, uniqueId, nickname, comment } = req.body ?? {};
    if (!code || !uniqueId || !comment) {
      throw new HttpError(400, 'code و uniqueId و comment مطلوبة');
    }
    const state = injectLuckyChat(String(code), {
      uniqueId: String(uniqueId),
      nickname: String(nickname ?? uniqueId),
      comment: String(comment),
      receivedAt: Date.now(),
    });
    if (!state) throw new HttpError(404, 'الغرفة غير موجودة أو الخادم غير جاهز');
    res.json({ success: true, data: state });
  });
}

/** قائمة الألعاب الـ 20 — نفس البيانات التي تعرضها الواجهة. */
gameRouter.get('/games', (_req, res) => {
  res.json({ success: true, data: GAMES });
});

/** إنشاء غرفة جديدة للعبة. */
gameRouter.post('/rooms', (req, res) => {
  const { gameSlug, hostId, hostName, settings } = req.body ?? {};
  if (!gameSlug || !getGame(String(gameSlug))) {
    throw new HttpError(400, 'لعبة غير معروفة');
  }
  if (!hostId || !hostName) {
    throw new HttpError(400, 'بيانات الهوست ناقصة');
  }
  const room = createRoom({ gameSlug, hostId, hostName, settings });
  res.status(201).json({ success: true, data: room });
});

/** حالة غرفة برمزها. */
gameRouter.get('/rooms/:code', (req, res) => {
  const room = getRoom(req.params.code);
  if (!room) throw new HttpError(404, 'الغرفة غير موجودة');
  res.json({ success: true, data: room });
});

/** الانضمام إلى غرفة. */
gameRouter.post('/rooms/:code/join', (req, res) => {
  const { userId, name, team } = req.body ?? {};
  if (!userId || !name) {
    throw new HttpError(400, 'بيانات اللاعب ناقصة');
  }
  const room = joinRoom({ code: req.params.code, userId, name, team });
  if (!room) {
    throw new HttpError(404, 'الغرفة غير موجودة أو منتهية');
  }
  res.json({ success: true, data: room });
});

/** الغرف النشطة حالياً (للمشرفين — لاحقاً تُقيّد بالصلاحيات). */
gameRouter.get('/rooms', (_req, res) => {
  res.json({ success: true, data: listRooms() });
});
