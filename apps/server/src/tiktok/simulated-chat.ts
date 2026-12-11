/** شات محاكى — للاختبار والتطوير بدون بث TikTok حقيقي.
 *  الاختبار (أو نقطة التطوير) يدفع رسائل عبر push() فتصل
 *  للمستمعين فوراً كما لو جاءت من الشات. */
import type {
  ChatSource,
  ChatStatus,
  TikTokChatMessage,
} from './chat-source';

export class SimulatedChatSource implements ChatSource {
  readonly username: string;
  private messageCbs: Array<(msg: TikTokChatMessage) => void> = [];
  private statusCbs: Array<(s: ChatStatus) => void> = [];
  private _status: ChatStatus = 'off';

  constructor(username: string) {
    this.username = username.replace(/^@+/, '').trim();
  }

  get status(): ChatStatus {
    return this._status;
  }

  private setStatus(s: ChatStatus): void {
    if (this._status === s) return;
    this._status = s;
    for (const cb of this.statusCbs) cb(s);
  }

  onMessage(cb: (msg: TikTokChatMessage) => void): void {
    this.messageCbs.push(cb);
  }

  onStatus(cb: (s: ChatStatus) => void): void {
    this.statusCbs.push(cb);
  }

  async connect(): Promise<void> {
    this.setStatus('simulated');
  }

  async disconnect(): Promise<void> {
    this.setStatus('off');
  }

  /** ادفع رسالة شات محاكاة — كما لو كتبها مشاهد في TikTok. */
  push(msg: {
    uniqueId: string;
    nickname: string;
    comment: string;
  }): void {
    const full: TikTokChatMessage = {
      uniqueId: msg.uniqueId.trim().toLowerCase(),
      nickname: msg.nickname,
      comment: msg.comment,
      receivedAt: Date.now(),
    };
    for (const cb of this.messageCbs) cb(full);
  }
}
