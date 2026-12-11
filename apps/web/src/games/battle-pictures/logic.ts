/** خطافات لعبة معركة الصور — وضعان بنفس الواجهة:
 *  محلي (لعب مباشر بدون غرفة — المنطق يعمل هنا) وغرفة بث
 *  (الحالة من الخادم عبر Socket.IO). */
import { useCallback, useEffect, useReducer, useState } from 'react';
import type { BattleAction, BattleGameState, Room } from '@jawla/shared';
import {
  battleAnswerMatches,
  battleReducer,
  createBattleState,
  getBattlePicture,
} from '@jawla/shared';
import { connectSocket, getSocket } from '../../socket';
import { getSession } from '../../store/auth';

export interface BattleController {
  state: BattleGameState | null;
  room: Room | null;
  isHost: boolean;
  /** فريق اللاعب الحالي في الغرفة (null قبل الاختيار) */
  myTeam: 0 | 1 | null;
  /** الإجابة الحالية — للهوست فقط (من الخادم) */
  hostAnswer: string | null;
  error: string | null;
  feedback: string | null;
  sendAction: (action: BattleAction) => void;
  sendAnswer: (text: string) => void;
  setTeam: (team: 0 | 1) => void;
  setFeedback: (msg: string | null) => void;
}

/** معرّف ثابت للاعب الضيف — يُحفظ في المتصفح حتى لا يتغير كل دخول. */
export function getPlayerId(): string {
  const session = getSession();
  if (session) return String(session.qId);
  try {
    let id = sessionStorage.getItem('jawla:guest-id');
    if (!id) {
      id = `guest-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem('jawla:guest-id', id);
    }
    return id;
  } catch {
    return `guest-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function getPlayerName(): string {
  return getSession()?.name ?? 'ضيف';
}

/* ---------------- اللعب المباشر (محلي) ---------------- */

export function useBattleLocal(teamNames: [string, string]): BattleController {
  const [state, dispatch] = useReducer(battleReducer, teamNames, (names) =>
    createBattleState(null, 'direct', names),
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (state.phase !== 'play' && state.phase !== 'steal') return;
    if (state.paused) return;
    const t = setInterval(() => dispatch({ type: 'tick', dt: 0.25 }), 250);
    return () => clearInterval(t);
  }, [state.phase, state.paused]);

  const sendAction = useCallback((action: BattleAction) => {
    setFeedback(null);
    dispatch(action);
  }, []);

  const sendAnswer = useCallback(
    (text: string) => {
      const item = getBattlePicture(state.itemId);
      if (!item) return;
      if (state.phase !== 'play' && state.phase !== 'steal') return;
      if (battleAnswerMatches(item, text)) {
        setFeedback('إجابة صحيحة!');
        dispatch({ type: 'correct', team: state.turn });
      } else {
        setFeedback('إجابة خاطئة — حاول مرة أخرى');
        dispatch({ type: 'wrong' });
      }
    },
    [state],
  );

  return {
    state,
    room: null,
    isHost: true,
    myTeam: null,
    hostAnswer: null,
    error: null,
    feedback,
    sendAction,
    sendAnswer,
    setTeam: () => undefined,
    setFeedback,
  };
}

/* ---------------- غرفة البث (Socket.IO) ---------------- */

export function useBattleRoom(
  code: string,
  userId: string,
  name: string,
): BattleController {
  const [room, setRoom] = useState<Room | null>(null);
  const [battle, setBattle] = useState<BattleGameState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hostAnswer, setHostAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const s = connectSocket();
    const onRoomState = (r: Room) => {
      setRoom(r);
      setError(null);
    };
    const onBattleState = (b: BattleGameState) => setBattle(b);
    const onRoomError = (e: { message: string }) => setError(e.message);
    const onBattleError = (e: { message: string }) => setError(e.message);
    const onAnswerResult = (r: { ok: boolean; message?: string }) => {
      if (!r.ok) setFeedback(r.message ?? 'إجابة خاطئة');
    };
    const onHostAnswer = (p: { answer: string; itemId: string }) =>
      setHostAnswer(p.answer);
    s.on('room:state', onRoomState);
    s.on('battle:state', onBattleState);
    s.on('room:error', onRoomError);
    s.on('battle:error', onBattleError);
    s.on('battle:answer-result', onAnswerResult);
    s.on('battle:answer', onHostAnswer);
    s.emit('room:join', { code, userId, name });
    return () => {
      s.off('room:state', onRoomState);
      s.off('battle:state', onBattleState);
      s.off('room:error', onRoomError);
      s.off('battle:error', onBattleError);
      s.off('battle:answer-result', onAnswerResult);
      s.off('battle:answer', onHostAnswer);
      s.emit('room:leave', code);
    };
  }, [code, userId, name]);

  const isHost = room?.hostId === userId;
  const myTeam = battle?.playerTeams[userId] ?? null;

  const sendAction = useCallback(
    (action: BattleAction) => {
      setFeedback(null);
      getSocket().emit('battle:action', { code, action });
    },
    [code],
  );

  const sendAnswer = useCallback(
    (text: string) => {
      setFeedback(null);
      getSocket().emit('battle:answer', { code, text });
    },
    [code],
  );

  const setTeam = useCallback(
    (team: 0 | 1) => {
      getSocket().emit('battle:action', {
        code,
        action: { type: 'set-team', userId, team },
      });
    },
    [code, userId],
  );

  // الهوست يطلب الإجابة كلما تغيّرت الصورة (لزر «الإجابة للمضيف»)
  useEffect(() => {
    if (!isHost || !battle?.itemId) return;
    setHostAnswer(null);
    getSocket().emit('battle:get-answer', { code });
  }, [isHost, battle?.itemId, code]);

  return {
    state: battle,
    room,
    isHost,
    myTeam,
    hostAnswer,
    error,
    feedback,
    sendAction,
    sendAnswer,
    setTeam,
    setFeedback,
  };
}
