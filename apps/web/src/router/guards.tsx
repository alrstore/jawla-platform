/** حراسة الصفحات بعد الدخول — المرحلة 1: جلسة تجريبية محلية.
 *  تُستبدل بتحقق حقيقي من الخادم في المرحلة 2. */
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getSession } from '../store/auth';

export function RequireAuth({ children }: { children: ReactNode }) {
  const session = getSession();
  const location = useLocation();
  if (!session) {
    return <Navigate to="/auth?mode=login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}
