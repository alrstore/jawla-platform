/** مصدر رسائل شات TikTok — واجهة واحدة للاتصال الحقيقي والمحاكاة،
 *  فيقرأ محرك رقم الحظ من أي مصدر بنفس الطريقة. لا تسجيل دخول:
 *  الشات العام فقط. */

export interface TikTokChatMessage {
  /** معرّف TikTok (uniqueId) — بصيغة صغيرة للمطابقة */
  uniqueId: string;
  /** الاسم المعروض في TikTok */
  nickname: string;
  /** نص الرسالة كما كتبها المشاهد */
  comment: string;
  receivedAt: number;
}

export type ChatStatus =
  | 'off'
  | 'connecting'
  | 'live'
  | 'error'
  | 'simulated';

export interface ChatSource {
  /** حساب TikTok المتصل به (بدون @) */
  readonly username: string;
  readonly status: ChatStatus;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  onMessage(cb: (msg: TikTokChatMessage) => void): void;
  onStatus(cb: (status: ChatStatus) => void): void;
}
