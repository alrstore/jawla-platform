/** خطافات لعبة رقم الحظ — وضعان بنفس الواجهة:
 *  محلي (لعب مباشر بدون غرفة — المنطق يعمل هنا) وغرفة بث
 *  (الحالة من الخادم عبر Socket.IO). */
import { useCallback, useEffect, useReducer, useState } from 'react';
import type {
  LuckyAction,
  LuckyGameState,
  LuckySettings,
  Room,
} from '@jawla/shared';
import { createLuckyState, luckyReducer } from '@jawla/shared';
import { connectSocket, getSocket } from '../../socket';
import { getPlayerId, getPlayerName } from '../battle-pictures/logic';

export { getPlayerId, getPlayerName };

export interface LuckyController {
  state: LuckyGameState | null;
  room: Room | null;
  isHost: boolean;
  /** فريق اللاعب الحالي في الغرفة (null قبل الاختيار) */
  myTeam: 0 | 1 | null;
  error: string | null;
  feedback: string | null;
  sendAction: (action: LuckyAction) => void;
  start: (settings: LuckySettings) => void;
  setTeam: (team: 0 | 1) => void;
  setFeedback: (msg: string | null) => void;
}

/* ---------------- اللعب المباشر (محلي) ---------------- */

export function useLuckyLocal(settings: LuckySettings): LuckyController {
  const [state, dispatch] = useReducer(
    luckyReducer,
    settings,
    (s) => createLuckyState(null, 'direct', s),
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (state.phase !== 'spin' && state.phase !== 'pick') return;
    const t = setInterval(() => dispatch({ type: 'tick', dt: 0.25 }), 250);
    return () => clearInterval(t);
  }, [state.phase]);

  const sendAction = useCallback((action: LuckyAction) => {
    setFeedback(null);
    dispatch(action);
  }, []);

  const start = useCallback((s: LuckySettings) => {
    setFeedback(null);
    dispatch({ type: 'start', mode: 'direct', settings: s });
  }, []);

  return {
    state,
    room: null,
    isHost: true,
    myTeam: null,
    error: null,
    feedback,
    sendAction,
    start,
    setTeam: () => undefined,
    setFeedback,
  };
}

/* ---------------- غرفة البث (Socket.IO) ---------------- */

export function useLuckyRoom(
  code: string,
  userId: string,
  name: string,
): LuckyController {
  const [room, setRoom] = useState<Room | null>(null);
  const [lucky, setLucky] = useState<LuckyGameState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const s = connectSocket();
    const onRoomState = (r: Room) => {
      setRoom(r);
      setError(null);
    };
    const onLuckyState = (st: LuckyGameState) => setLucky(st);
    const onRoomError = (e: { message: string }) => setError(e.message);
    const onLuckyError = (e: { message: string }) => setError(e.message);
    s.on('room:state', onRoomState);
    s.on('lucky:state', onLuckyState);
    s.on('room:error', onRoomError);
    s.on('lucky:error', onLuckyError);
    s.emit('room:join', { code, userId, name });
    return () => {
      s.off('room:state', onRoomState);
      s.off('lucky:state', onLuckyState);
      s.off('room:error', onRoomError);
      s.off('lucky:error', onLuckyError);
      s.emit('room:leave', code);
    };
  }, [code, userId, name]);

  const isHost = room?.hostId === userId;
  const myTeam = lucky?.playerTeams[userId] ?? null;

  const sendAction = useCallback(
    (action: LuckyAction) => {
      setFeedback(null);
      getSocket().emit('lucky:action', { code, action });
    },
    [code],
  );

  const start = useCallback(
    (settings: LuckySettings) => {
      setFeedback(null);
      getSocket().emit('lucky:action', {
        code,
        action: { type: 'start', mode: 'stream', settings },
      });
    },
    [code],
  );

  const setTeam = useCallback(
    (team: 0 | 1) => {
      getSocket().emit('lucky:action', {
        code,
        action: { type: 'set-team', userId, team },
      });
    },
    [code, userId],
  );

  return {
    state: lucky,
    room,
    isHost,
    myTeam,
    error,
    feedback,
    sendAction,
    start,
    setTeam,
    setFeedback,
  };
}
