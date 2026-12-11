/** اتصال حقيقي بشات بث TikTok مباشر — بدون تسجيل دخول: يقرأ الشات
 *  العام فقط باسم حساب الستريمر (tiktok-live-connector).
 *  إن لم يكن الحساب باثاً لحظتها يفشل الاتصال بحالة error،
 *  فيبقى وضع رمز الغرفة بديلاً والهوست يضغط كاحتياط.
 *  المكتبة تُستورد ديناميكياً عند الاتصال فقط (import لا require):
 *  حزمة tiktok-live-proto المرفقة لا تصدّر ./v3 إلا بشرط import،
 *  فيفشل require المباشر لها — والاستيراد الديناميكي يتجنب ذلك،
 *  كما يبقي الخادم شغالاً حتى لو تعذّر تحميل المكتبة. */
import type { TikTokLiveConnection } from 'tiktok-live-connector';
import type {
  ChatSource,
  ChatStatus,
  TikTokChatMessage,
} from './chat-source';

export class TikTokLiveChatSource implements ChatSource {
  readonly username: string;
  private connection: TikTokLiveConnection | null = null;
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
    if (this.connection) return;
    this.setStatus('connecting');
    let TikTokLiveConnection: typeof import('tiktok-live-connector').TikTokLiveConnection;
    let WebcastEvent: typeof import('tiktok-live-connector').WebcastEvent;
    let ControlEvent: typeof import('tiktok-live-connector').ControlEvent;
    try {
      ({ TikTokLiveConnection, WebcastEvent, ControlEvent } =
        await import('tiktok-live-connector'));
    } catch {
      // تعذّر تحميل مكتبة TikTok — حالة error، بلا استثناء
      this.setStatus('error');
      return;
    }
    const connection = new TikTokLiveConnection(this.username);
    this.connection = connection;
    connection.on(WebcastEvent.CHAT, (data) => {
      const uniqueId = String(data.uniqueId ?? '')
        .trim()
        .toLowerCase();
      const comment = String(data.comment ?? '');
      if (!uniqueId || !comment) return;
      const msg: TikTokChatMessage = {
        uniqueId,
        nickname: String(data.nickname ?? data.uniqueId ?? ''),
        comment,
        receivedAt: Date.now(),
      };
      for (const cb of this.messageCbs) cb(msg);
    });
    connection.on(ControlEvent.ERROR, () => this.setStatus('error'));
    connection.on(ControlEvent.DISCONNECTED, () => this.setStatus('error'));
    try {
      await connection.connect();
      this.setStatus('live');
    } catch {
      // الحساب غير باث أو تعذّر الوصول — حالة error، بلا استثناء
      this.connection = null;
      this.setStatus('error');
    }
  }

  async disconnect(): Promise<void> {
    const connection = this.connection;
    this.connection = null;
    if (connection) {
      try {
        await connection.disconnect();
      } catch {
        // تجاهل أخطاء الإغلاق
      }
    }
    this.setStatus('off');
  }
}
