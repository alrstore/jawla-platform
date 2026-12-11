/** خطاف الجلسة التجريبية — يقرأ الجلسة المحلية ويحدّثها. */
import { useCallback, useState } from 'react';
import {
  clearSession,
  getSession,
  setSession,
  type MockSession,
} from '../store/auth';

export function useAuth() {
  const [session, setSessionState] = useState<MockSession | null>(() =>
    getSession(),
  );

  const login = useCallback((name: string, email: string) => {
    const s = setSession(name, email);
    setSessionState(s);
    return s;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSessionState(null);
  }, []);

  return { session, login, logout, isLoggedIn: session !== null };
}
