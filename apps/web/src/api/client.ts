/** عميل API — يتحدث مع خادم جولة (Vite يحوّل /api إلى الخادم محلياً). */
import type { GameInfo, Room } from '@jawla/shared';

const BASE = import.meta.env.VITE_API_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.success === false) {
    throw new Error(body.message ?? `خطأ بالخادم (${res.status})`);
  }
  return body.data as T;
}

export const api = {
  health: () => request<{ service: string; version: string }>('/health'),
  games: () => request<GameInfo[]>('/api/game/games'),
  createRoom: (payload: {
    gameSlug: string;
    hostId: string;
    hostName: string;
    settings?: Record<string, number>;
  }) =>
    request<Room>('/api/game/rooms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getRoom: (code: string) => request<Room>(`/api/game/rooms/${code}`),
  joinRoom: (code: string, payload: { userId: string; name: string; team?: string }) =>
    request<Room>(`/api/game/rooms/${code}/join`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
