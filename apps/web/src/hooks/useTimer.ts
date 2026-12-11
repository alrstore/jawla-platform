/** خطاف مؤقّت تنازلي — يعدّ من عدد ثوانٍ حتى الصفر. */
import { useEffect, useState } from 'react';

export function useTimer(initialSeconds: number, running = true) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    setSeconds(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (!running || seconds <= 0) return;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running, seconds]);

  return { seconds, reset: () => setSeconds(initialSeconds) };
}
