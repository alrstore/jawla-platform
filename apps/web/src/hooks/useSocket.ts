/** خطاف الغرفة اللحظية — ينضم للغرفة ويستمع لتحديثاتها. */
import { useEffect, useState } from 'react';
import type { Room } from '@jawla/shared';
import { joinRoomSocket } from '../socket';

export function useRoom(
  code: string | undefined,
  userId: string,
  name: string,
) {
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) return;
    const cleanup = joinRoomSocket(
      code,
      userId,
      name,
      (r) => {
        setRoom(r);
        setError(null);
      },
      (msg) => setError(msg),
    );
    return cleanup;
  }, [code, userId, name]);

  return { room, error };
}
