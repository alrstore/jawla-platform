/** جلسة تجريبية محلية — المرحلة 1.
 *  لا حسابات حقيقية ولا خادم تحقق بعد: الجلسة تُحفظ بالمتصفح فقط
 *  لعرض شكل لوحة التحكم، وتُستبدل بالدخول الحقيقي في المرحلة 2. */

export interface MockSession {
  name: string;
  email: string;
  /** معرّف تجريبي محلي — ليس حساباً حقيقياً */
  qId: number;
  createdAt: string;
  mock: true;
}

const KEY = 'jawla:session';

export function getSession(): MockSession | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as MockSession;
  } catch {
    return null;
  }
}

export function setSession(name: string, email: string): MockSession {
  const session: MockSession = {
    name,
    email,
    qId: 100000 + Math.floor(Math.random() * 899999),
    createdAt: new Date().toISOString(),
    mock: true,
  };
  localStorage.setItem(KEY, JSON.stringify(session));
  return session;
}

export function clearSession(): void {
  localStorage.removeItem(KEY);
}
