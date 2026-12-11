/** الأنواع المشتركة بين واجهة جولة وخادمها — مصدر واحد للحقيقة. */

export type GameStatus = 'ready' | 'soon';
export type GameKind = 'broadcast' | 'gathering' | 'both';
export type RoomStatus = 'lobby' | 'playing' | 'finished';

/** طريقة دخول المتابعين للعبة — قاعدة المنصة:
 *  mode 1 «room-code»: دخول بدون تسجيل بالمنصة — برابط الغرفة أو رمزها،
 *  بالاسم فقط، بدون حساب. mode 2 «tiktok-keyword»: دخول عن طريق
 *  شات TikTok — المشاهد يكتب كلمة يحددها الستريمر، والهوست يضيفه
 *  للتشكيلة. رقم الحظ لعبة شات (mode 2)، وباقي الألعاب الجاهزة mode 1
 *  حتى يقرر الستريمر غير ذلك لكل لعبة. */
export type GameEntryMode = 'room-code' | 'tiktok-keyword';
export type UserRole = 'streamer' | 'player' | 'admin';
export type PlanId = 'free' | 'basic' | 'full';

export interface GameInfo {
  /** المعرف المختصر بالإنجليزي — يُستخدم في المسارات */
  slug: string;
  /** اسم اللعبة بالعربية */
  name: string;
  /** جملة وصفية قصيرة */
  tagline: string;
  /** وصف أطول قليلاً */
  description: string;
  /** نوع اللعبة: بث / تجمعات / كلاهما */
  kind: GameKind;
  /** طريقة دخول المتابعين: رمز غرفة أو كلمة من شات TikTok */
  entryMode: GameEntryMode;
  /** جاهزة أم قريباً */
  status: GameStatus;
  /** أقل عدد لاعبين */
  minPlayers: number;
  /** أكبر عدد لاعبين */
  maxPlayers: number;
  /** لون مميز للعبة (من لوحة هوية جولة) */
  accent: string;
}

export interface User {
  id: string;
  /** المعرّف الرقمي العام للاعب */
  qId: number;
  name: string;
  email: string;
  role: UserRole;
  level: number;
  xp: number;
  coins: number;
  plan: PlanId;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  captainId: string;
  memberIds: string[];
  reserveIds: string[];
  category?: string;
  locked: boolean;
}

export interface RoomPlayer {
  userId: string;
  name: string;
  team: string | null;
  score: number;
  eliminated: boolean;
}

export interface RoomSettings {
  durationMinutes: number;
  turnClockSeconds: number;
  raids: number;
  shields: number;
  perTeam: number;
  reserves: number;
  skipPenalty: number;
  pickTimeSeconds: number;
  shieldTimeSeconds: number;
  raidTimeSeconds: number;
  raidSkipSeconds: number;
}

export interface Room {
  /** رمز الغرفة — 4 أحرف */
  code: string;
  gameSlug: string;
  hostId: string;
  status: RoomStatus;
  settings: RoomSettings;
  players: RoomPlayer[];
  createdAt: string;
}

export interface TeamScore {
  teamId: string;
  teamName: string;
  points: number;
  eliminations: number;
}

export interface CreateRoomRequest {
  gameSlug: string;
  hostId: string;
  hostName: string;
  settings?: Partial<RoomSettings>;
}

export interface JoinRoomRequest {
  code: string;
  userId: string;
  name: string;
  team?: string;
}
